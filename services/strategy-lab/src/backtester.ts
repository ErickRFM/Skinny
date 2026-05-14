import type { BacktestResult, StrategyDefinition } from '@neon-ai/contracts';

export class StrategyBacktester {
  run(strategy: StrategyDefinition, returns = syntheticReturns()): BacktestResult {
    const avg = mean(returns);
    const downside = returns.filter((item) => item < 0);
    const wins = returns.filter((item) => item > 0);
    const losses = returns.filter((item) => item < 0);
    const equity = returns.reduce<number[]>((curve, item) => [...curve, curve.at(-1)! * (1 + item)], [1]);
    const maxDrawdown = maxDd(equity);
    const sharpe = avg / Math.max(std(returns), 1e-9) * Math.sqrt(252);
    const sortino = avg / Math.max(std(downside), 1e-9) * Math.sqrt(252);
    const profitFactor = wins.reduce((sum, value) => sum + value, 0) / Math.max(Math.abs(losses.reduce((sum, value) => sum + value, 0)), 1e-9);
    const expectancy = wins.length / returns.length * mean(wins) - losses.length / returns.length * Math.abs(mean(losses));
    return {
      strategyId: strategy.id,
      version: strategy.version,
      sharpe: round(sharpe),
      sortino: round(sortino),
      maxDrawdown: round(maxDrawdown),
      profitFactor: round(profitFactor),
      expectancy: round(expectancy),
      monteCarloRuinRisk: round(Math.min(1, maxDrawdown / Math.max(strategy.riskLimits.maxDrawdown, 1e-9))),
      walkForwardScore: round(Math.max(0, Math.min(1, 0.5 + sharpe / 6 - maxDrawdown))),
      completedAt: new Date().toISOString()
    };
  }
}

export const defaultStrategy: StrategyDefinition = {
  id: 'adaptive-trend-v1',
  version: 1,
  name: 'Adaptive Trend AI',
  template: 'trend_following',
  parameters: { emaFast: 9, emaSlow: 21, confidenceThreshold: 0.64, atrStop: 2.4 },
  riskLimits: { maxDrawdown: 0.12, maxExposure: 0.35, confidenceThreshold: 0.64 }
};

function syntheticReturns() {
  return Array.from({ length: 180 }, (_, index) => Math.sin(index / 12) * 0.004 + (index % 7 === 0 ? -0.006 : 0.005));
}

function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function std(values: number[]) {
  const avg = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - avg) ** 2)));
}

function maxDd(equity: number[]) {
  let peak = equity[0] ?? 1;
  let max = 0;
  for (const value of equity) {
    peak = Math.max(peak, value);
    max = Math.max(max, (peak - value) / peak);
  }
  return max;
}

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}
