import { MarketRegimeDetector } from './regime-detector';

describe('MarketRegimeDetector', () => {
  it('detects high-risk manipulation regimes', () => {
    const detector = new MarketRegimeDetector();
    detector.ingestSentiment({ symbol: 'BTC/USDT', weightedScore: 0.1, confidence: 0.8, hypeScore: 0.7, manipulationRisk: 0.9, socialMomentum: 0.8, sourceAttribution: {}, labels: [], sampledAt: Date.now() });
    const regime = detector.detect({ symbol: 'BTC/USDT', exchange: 'mock', vwap: 100, atr: 2, orderFlowImbalance: 0.2, liquidityScore: 0.5, volatilityCluster: 'normal', correlationRisk: 0.2, factorScores: { momentum: 0.1 }, timestamp: Date.now() });
    expect(regime.regime).toBe('manipulation');
    expect(regime.suggestedExposure).toBe('none');
  });
});
