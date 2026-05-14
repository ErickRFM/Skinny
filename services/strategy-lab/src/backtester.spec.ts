import { StrategyBacktester, defaultStrategy } from './backtester';

describe('StrategyBacktester', () => {
  it('computes institutional strategy metrics', () => {
    const result = new StrategyBacktester().run(defaultStrategy);
    expect(result.profitFactor).toBeGreaterThan(0);
    expect(result.walkForwardScore).toBeGreaterThanOrEqual(0);
  });
});
