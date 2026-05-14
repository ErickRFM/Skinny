import type { EnsembleDecision, EnsembleModelScore, NormalizedMarketEvent, QuantSnapshot, SentimentScore } from '@neon-ai/contracts';

export class QuantCalculator {
  private readonly ticks = new Map<string, NormalizedMarketEvent[]>();
  private readonly sentiment = new Map<string, SentimentScore>();

  ingestMarket(event: NormalizedMarketEvent): QuantSnapshot | null {
    const history = this.ticks.get(event.symbol) ?? [];
    history.push(event);
    if (history.length > 240) history.shift();
    this.ticks.set(event.symbol, history);
    if (history.length < 8) return null;
    return this.snapshot(event.symbol, event.exchange);
  }

  ingestSentiment(score: SentimentScore) {
    this.sentiment.set(score.symbol, score);
    const last = this.ticks.get(score.symbol)?.at(-1);
    return last ? this.snapshot(score.symbol, last.exchange) : null;
  }

  toDecision(snapshot: QuantSnapshot): EnsembleDecision {
    const sentiment = this.sentiment.get(snapshot.symbol);
    const trendScore = clamp((snapshot.factorScores.momentum ?? 0) + (snapshot.factorScores.vwapDistance ?? 0), -1, 1);
    const volatilityScore = snapshot.volatilityCluster === 'extreme' ? -0.8 : snapshot.volatilityCluster === 'elevated' ? -0.35 : 0.18;
    const liquidityScore = snapshot.liquidityScore * 2 - 1;
    const sentimentScore = sentiment?.weightedScore ?? 0;
    const riskScore = -Math.max(snapshot.correlationRisk, sentiment?.manipulationRisk ?? 0);
    const modelScores: EnsembleModelScore[] = [
      { model: 'trend', score: round(trendScore), confidence: 0.72, metadata: { vwap: snapshot.vwap } },
      { model: 'momentum', score: round(snapshot.factorScores.momentum ?? 0), confidence: 0.68, metadata: {} },
      { model: 'sentiment', score: round(sentimentScore), confidence: sentiment?.confidence ?? 0.3, metadata: { labels: sentiment?.labels ?? [] } },
      { model: 'volatility', score: round(volatilityScore), confidence: 0.74, metadata: { cluster: snapshot.volatilityCluster } },
      { model: 'risk', score: round(riskScore), confidence: 0.8, metadata: { manipulationRisk: sentiment?.manipulationRisk ?? 0 } },
      { model: 'liquidity', score: round(liquidityScore), confidence: 0.65, metadata: { liquidityScore: snapshot.liquidityScore } }
    ];
    const master = weightedAverage(modelScores);
    const risk = snapshot.volatilityCluster === 'extreme' || (sentiment?.manipulationRisk ?? 0) > 0.65 ? 'critical' : snapshot.volatilityCluster === 'elevated' ? 'high' : 'moderate';
    const action = risk === 'critical' ? 'halt' : master > 0.22 ? 'buy' : master < -0.22 ? 'sell' : 'hold';
    return {
      symbol: snapshot.symbol,
      action,
      confidence: round(Math.min(0.94, 0.42 + Math.abs(master) * 0.75 + modelScores.reduce((sum, model) => sum + model.confidence, 0) / modelScores.length * 0.18)),
      risk,
      modelScores,
      rationale: [
        `VWAP ${snapshot.vwap.toFixed(2)}`,
        `ATR ${snapshot.atr.toFixed(4)}`,
        `Liquidity ${(snapshot.liquidityScore * 100).toFixed(0)}%`,
        `Volatility ${snapshot.volatilityCluster}`
      ],
      timestamp: Date.now()
    };
  }

  private snapshot(symbol: string, exchange: string): QuantSnapshot {
    const history = this.ticks.get(symbol) ?? [];
    const prices = history.map((tick) => tick.price);
    const volumes = history.map((tick) => tick.volume);
    const last = history.at(-1)!;
    const vwap = sum(history.map((tick) => tick.price * tick.volume)) / Math.max(sum(volumes), 1e-9);
    const atr = average(history.slice(1).map((tick, index) => Math.abs(tick.price - history[index].price)));
    const returns = prices.slice(1).map((price, index) => (price - prices[index]) / prices[index]);
    const vol = std(returns);
    const spread = last.ask && last.bid ? (last.ask - last.bid) / last.price : 0.001;
    const momentum = (last.price - prices[0]) / prices[0];
    const orderFlowImbalance = clamp((last.change24h ?? momentum * 100) / 10, -1, 1);

    return {
      symbol,
      exchange,
      vwap: round(vwap),
      atr: round(atr),
      orderFlowImbalance: round(orderFlowImbalance),
      liquidityScore: round(clamp(1 - spread * 350 - vol * 8, 0, 1)),
      volatilityCluster: vol > 0.035 ? 'extreme' : vol > 0.018 ? 'elevated' : vol > 0.008 ? 'normal' : 'quiet',
      correlationRisk: round(clamp(vol * 15, 0, 1)),
      factorScores: {
        momentum: round(Math.tanh(momentum * 10)),
        vwapDistance: round(Math.tanh((last.price - vwap) / last.price * 80)),
        volumePressure: round(Math.tanh(last.volume / Math.max(average(volumes), 1e-9) - 1)),
        orderFlowImbalance: round(orderFlowImbalance)
      },
      timestamp: last.timestamp
    };
  }
}

function weightedAverage(scores: EnsembleModelScore[]) {
  const weights: Record<string, number> = { trend: 0.2, momentum: 0.18, sentiment: 0.14, volatility: 0.16, risk: 0.18, liquidity: 0.14 };
  const total = scores.reduce((sum, item) => sum + item.score * item.confidence * (weights[item.model] ?? 0.1), 0);
  const denominator = scores.reduce((sum, item) => sum + item.confidence * (weights[item.model] ?? 0.1), 0);
  return total / Math.max(denominator, 1e-9);
}

function average(values: number[]) {
  return sum(values) / Math.max(values.length, 1);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function std(values: number[]) {
  const avg = average(values);
  return Math.sqrt(average(values.map((value) => (value - avg) ** 2)));
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}
