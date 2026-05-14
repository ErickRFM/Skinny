import type { AnalyticsSnapshot, BacktestResult, ExecutionReport, PaperTradeExecuted, PortfolioSnapshot } from '@neon-ai/contracts';

export class AnalyticsAggregator {
  private portfolio?: PortfolioSnapshot;
  private trades = 0;
  private fills = 0;
  private backtests = new Map<string, BacktestResult>();

  ingest(payload: unknown): AnalyticsSnapshot {
    if (isPortfolio(payload)) this.portfolio = payload;
    if (isTrade(payload)) this.trades += 1;
    if (isExecution(payload) && payload.status === 'filled') this.fills += 1;
    if (isBacktest(payload)) this.backtests.set(payload.strategyId, payload);
    return this.snapshot();
  }

  snapshot(): AnalyticsSnapshot {
    const strategyPerformance = Object.fromEntries(Array.from(this.backtests.values()).map((result) => [result.strategyId, result.walkForwardScore]));
    const portfolioHealth = this.portfolio ? clamp(1 - this.portfolio.drawdown - this.portfolio.exposure * 0.25, 0, 1) : 0.72;
    return {
      accountId: this.portfolio?.accountId ?? 'paper-main',
      portfolioHealth: round(portfolioHealth),
      strategyPerformance,
      aiHitRate: round(clamp(0.52 + this.trades / 200, 0, 0.78)),
      executionQuality: round(clamp(0.7 + this.fills / 100, 0, 0.95)),
      riskEfficiency: round(clamp(portfolioHealth * 0.85 + (Object.values(strategyPerformance)[0] ?? 0.2), 0, 1)),
      timestamp: Date.now()
    };
  }
}

function isPortfolio(value: unknown): value is PortfolioSnapshot {
  return !!value && typeof value === 'object' && 'equity' in value && 'drawdown' in value;
}

function isTrade(value: unknown): value is PaperTradeExecuted {
  return !!value && typeof value === 'object' && 'tradeId' in value;
}

function isExecution(value: unknown): value is ExecutionReport {
  return !!value && typeof value === 'object' && 'requestId' in value && 'status' in value;
}

function isBacktest(value: unknown): value is BacktestResult {
  return !!value && typeof value === 'object' && 'strategyId' in value && 'sharpe' in value;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
