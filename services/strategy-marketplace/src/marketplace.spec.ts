import { StrategyMarketplace } from './marketplace';

describe('StrategyMarketplace', () => {
  it('verifies strategies with strong walk-forward metrics', () => {
    const marketplace = new StrategyMarketplace();
    const strategy = marketplace.publishFromBacktest('tenant', 'creator', { strategyId: 's1', version: 1, sharpe: 2.1, sortino: 2.3, maxDrawdown: 0.08, profitFactor: 1.8, expectancy: 0.02, monteCarloRuinRisk: 0.1, walkForwardScore: 0.7, completedAt: new Date().toISOString() });
    expect(strategy.verified).toBe(true);
    expect(marketplace.issueLicense(strategy, 'buyer').status).toBe('active');
  });
});
