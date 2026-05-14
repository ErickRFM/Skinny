import { AnalyticsAggregator } from './analytics-aggregator';

describe('AnalyticsAggregator', () => {
  it('produces portfolio and strategy analytics snapshots', () => {
    const aggregator = new AnalyticsAggregator();
    const snapshot = aggregator.ingest({ accountId: 'paper-main', equity: 100000, cash: 90000, unrealizedPnl: 100, realizedPnl: 200, drawdown: 0.04, exposure: 0.2, timestamp: Date.now() });
    expect(snapshot.portfolioHealth).toBeGreaterThan(0.8);
  });
});
