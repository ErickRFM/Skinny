import { WeightedSentimentAnalyzer, mockDocuments } from './sentiment-analyzer';

describe('WeightedSentimentAnalyzer', () => {
  it('produces multi-dimensional sentiment beyond positive and negative', () => {
    const score = new WeightedSentimentAnalyzer().analyze('BTC/USDT', mockDocuments('BTC/USDT'));
    expect(score.confidence).toBeGreaterThan(0.3);
    expect(score.hypeScore).toBeGreaterThan(0);
    expect(score.sourceAttribution.news).toBeGreaterThan(0);
  });
});
