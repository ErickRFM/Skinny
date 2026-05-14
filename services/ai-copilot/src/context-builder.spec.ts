import { MarketContextBuilder } from './context-builder';

describe('MarketContextBuilder', () => {
  it('builds a compact market context from recent events', () => {
    const builder = new MarketContextBuilder();
    builder.ingest({
      id: '1',
      name: 'sentiment.updated',
      version: 1,
      source: 'test',
      correlationId: 'c',
      partitionKey: 'BTC/USDT',
      occurredAt: new Date().toISOString(),
      payload: { symbol: 'BTC/USDT', weightedScore: 0.42 }
    });
    const context = builder.build();
    expect(context.summary).toContain('BTC/USDT');
    expect(context.riskTone).toBe('calm');
  });
});
