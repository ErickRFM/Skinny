import type { NormalizedMarketEvent, SignalFactorMap, TradingSignal } from '@neon-ai/contracts';
import { ema, macd, rsi, volatility } from './indicators';

export class MultiFactorSignalEngine {
  private readonly prices = new Map<string, number[]>();

  ingest(event: NormalizedMarketEvent): TradingSignal | null {
    const history = this.prices.get(event.symbol) ?? [];
    history.push(event.price);
    if (history.length > 120) history.shift();
    this.prices.set(event.symbol, history);

    if (history.length < 10) return null;

    const currentRsi = rsi(history);
    const currentMacd = macd(history);
    const emaFast = ema(history, 9);
    const emaSlow = ema(history, 21);
    const currentVolatility = volatility(history);
    const momentum = (history.at(-1)! - history[0]) / history[0];
    const spread = event.ask && event.bid ? Math.max(0, (event.ask - event.bid) / event.price) : 0.0004;
    const orderbookImbalance = spread < 0.001 ? 0.08 : -0.08;

    const factors: SignalFactorMap = {
      rsi: scoreRsi(currentRsi),
      macd: Math.tanh(currentMacd / event.price * 100),
      ema: emaFast > emaSlow ? 0.22 : -0.22,
      volatility: currentVolatility > 0.015 ? -0.24 : 0.14,
      sentiment: 0.05,
      aiPrediction: 0.12,
      orderbookImbalance,
      momentum: Math.tanh(momentum * 8)
    };

    const weighted =
      factors.rsi * 0.14 +
      factors.macd * 0.14 +
      factors.ema * 0.13 +
      factors.volatility * 0.13 +
      factors.sentiment * 0.09 +
      factors.aiPrediction * 0.17 +
      factors.orderbookImbalance * 0.08 +
      factors.momentum * 0.12;

    const confidence = clamp(0.35 + Math.abs(weighted) * 1.9, 0.35, 0.94);
    const signal = weighted > 0.13 ? 'buy' : weighted < -0.13 ? 'sell' : 'hold';
    const risk = currentVolatility > 0.035 ? 'critical' : currentVolatility > 0.02 ? 'high' : currentVolatility > 0.01 ? 'moderate' : 'low';

    return {
      symbol: event.symbol,
      exchange: event.exchange,
      signal,
      confidence: round(confidence),
      risk,
      reasons: buildReasons(factors, currentRsi, currentVolatility, momentum),
      factors,
      timestamp: event.timestamp
    };
  }
}

function scoreRsi(value: number) {
  if (value < 30) return 0.35;
  if (value > 70) return -0.32;
  return (50 - Math.abs(value - 50)) / 100;
}

function buildReasons(factors: SignalFactorMap, rsiValue: number, vol: number, momentum: number) {
  const reasons = [
    `RSI ${rsiValue.toFixed(1)} aporta score ${factors.rsi.toFixed(2)}`,
    `Momentum ${(momentum * 100).toFixed(2)}%`,
    `Volatilidad ${(vol * 100).toFixed(2)}%`
  ];
  if (factors.ema > 0) reasons.push('EMA rapida sobre EMA lenta');
  if (factors.volatility < 0) reasons.push('Penalizacion por volatilidad elevada');
  return reasons;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
