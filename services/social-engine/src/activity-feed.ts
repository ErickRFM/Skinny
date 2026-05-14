import crypto from 'crypto';
import type { CopilotInsight, MarketplaceStrategy, SocialActivity } from '@neon-ai/contracts';

export class ActivityFeed {
  fromInsight(tenantId: string, insight: CopilotInsight): SocialActivity {
    return {
      tenantId,
      activityId: crypto.randomUUID(),
      actorUserId: 'ai-copilot',
      type: 'insight_shared',
      body: insight.narrative,
      symbol: insight.symbol,
      createdAt: insight.generatedAt
    };
  }

  fromStrategy(strategy: MarketplaceStrategy): SocialActivity {
    return {
      tenantId: strategy.tenantId,
      activityId: crypto.randomUUID(),
      actorUserId: strategy.creatorUserId,
      type: 'strategy_published',
      body: `${strategy.name} published with Sharpe ${strategy.performance.sharpe}`,
      strategyId: strategy.strategyId,
      createdAt: new Date().toISOString()
    };
  }
}
