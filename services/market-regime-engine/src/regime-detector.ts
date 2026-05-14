import type { MarketRegime, QuantSnapshot, SentimentScore } from '@neon-ai/contracts';

export class MarketRegimeDetector {
  private readonly sentiment = new Map<string, SentimentScore>();

  ingestSentiment(score: SentimentScore) {
    this.sentiment.set(score.symbol, score);
  }

  detect(snapshot: QuantSnapshot): MarketRegime {
    const sentiment = this.sentiment.get(snapshot.symbol);
    const momentum = snapshot.factorScores.momentum ?? 0;
    const manipulation = Math.max(sentiment?.manipulationRisk ?? 0, snapshot.correlationRisk);
    const regime =
      manipulation > 0.72 ? 'manipulation' :
      snapshot.volatilityCluster === 'extreme' && (sentiment?.weightedScore ?? 0) < -0.25 ? 'panic' :
      snapshot.volatilityCluster === 'extreme' || snapshot.volatilityCluster === 'elevated' ? 'high_volatility' :
      momentum > 0.28 ? 'bull' :
      momentum < -0.28 ? 'bear' :
      'sideways';

    return {
      symbol: snapshot.symbol,
      regime,
      confidence: round(Math.min(0.93, 0.48 + Math.abs(momentum) * 0.25 + snapshot.correlationRisk * 0.2 + (sentiment?.confidence ?? 0.2) * 0.18)),
      suggestedExposure: regime === 'panic' || regime === 'manipulation' ? 'none' : regime === 'high_volatility' || regime === 'bear' ? 'low' : regime === 'bull' ? 'medium' : 'low',
      strategyBias: regime === 'bull' ? 'trend_following' : regime === 'sideways' ? 'mean_reversion' : regime === 'high_volatility' ? 'breakout' : 'capital_preservation',
      reasons: [`volatility=${snapshot.volatilityCluster}`, `momentum=${momentum.toFixed(3)}`, `manipulation=${manipulation.toFixed(3)}`],
      timestamp: Date.now()
    };
  }
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
