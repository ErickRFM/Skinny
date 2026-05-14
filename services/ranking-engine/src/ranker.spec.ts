import { RiskAdjustedRanker } from './ranker';

describe('RiskAdjustedRanker', () => {
  it('ranks strategies by risk-adjusted performance', () => {
    const [first] = new RiskAdjustedRanker().rankStrategies([
      { tenantId: 't', strategyId: 'a', creatorUserId: 'u', name: 'A', version: 1, priceUsdMonthly: 10, verified: true, tags: [], performance: { sharpe: 1, maxDrawdown: 0.2, consistency: 0.5 } },
      { tenantId: 't', strategyId: 'b', creatorUserId: 'u', name: 'B', version: 1, priceUsdMonthly: 10, verified: true, tags: [], performance: { sharpe: 2, maxDrawdown: 0.05, consistency: 0.8 } }
    ]);
    expect(first.subjectId).toBe('b');
  });
});
