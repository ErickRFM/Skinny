import crypto from 'crypto';
import type { BacktestResult, MarketplaceStrategy, StrategyLicense } from '@neon-ai/contracts';

export class StrategyMarketplace {
  publishFromBacktest(tenantId: string, creatorUserId: string, result: BacktestResult): MarketplaceStrategy {
    return {
      strategyId: result.strategyId,
      tenantId,
      creatorUserId,
      name: `Verified ${result.strategyId}`,
      version: result.version,
      priceUsdMonthly: result.sharpe > 2 ? 299 : 99,
      verified: result.walkForwardScore > 0.55 && result.maxDrawdown < 0.18,
      tags: ['ai', 'quant', result.sharpe > 1 ? 'risk-adjusted' : 'experimental'],
      performance: {
        sharpe: result.sharpe,
        maxDrawdown: result.maxDrawdown,
        consistency: result.walkForwardScore
      }
    };
  }

  issueLicense(strategy: MarketplaceStrategy, buyerUserId: string): StrategyLicense {
    return {
      licenseId: crypto.randomUUID(),
      tenantId: strategy.tenantId,
      strategyId: strategy.strategyId,
      buyerUserId,
      status: 'active',
      revenueSharePct: strategy.verified ? 0.7 : 0.55,
      issuedAt: new Date().toISOString()
    };
  }
}
