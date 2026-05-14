import type { MarketplaceStrategy, RankingEntry } from '@neon-ai/contracts';

export class RiskAdjustedRanker {
  rankStrategies(strategies: MarketplaceStrategy[]): RankingEntry[] {
    return strategies
      .map((strategy) => ({
        tenantId: strategy.tenantId,
        subjectId: strategy.strategyId,
        subjectType: 'strategy' as const,
        sharpe: strategy.performance.sharpe,
        consistency: strategy.performance.consistency,
        maxDrawdown: strategy.performance.maxDrawdown,
        score: round(strategy.performance.sharpe * 0.45 + strategy.performance.consistency * 0.35 - strategy.performance.maxDrawdown * 1.2),
        rank: 0
      }))
      .sort((a, b) => b.score - a.score)
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
