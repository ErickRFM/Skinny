import type { CopyFollow, CopyMirrorRequest, PaperTradeExecuted } from '@neon-ai/contracts';

export class CopyAllocator {
  private readonly follows: CopyFollow[] = [];

  addFollow(follow: CopyFollow) {
    this.follows.push(follow);
    return follow;
  }

  mirror(leaderUserId: string, trade: PaperTradeExecuted): CopyMirrorRequest[] {
    const leaderNotional = trade.executionPrice * trade.quantity;
    return this.follows
      .filter((follow) => follow.enabled && follow.leaderUserId === leaderUserId)
      .map((follow) => {
        const targetNotional = Math.min(leaderNotional * follow.allocationPct, follow.maxNotionalUsd);
        const riskScale = follow.maxDrawdownPct < 0.08 ? 0.5 : follow.maxDrawdownPct < 0.15 ? 0.75 : 1;
        return {
          tenantId: follow.tenantId,
          followerUserId: follow.followerUserId,
          leaderTradeId: trade.tradeId,
          symbol: trade.symbol,
          side: trade.side,
          leaderNotionalUsd: round(leaderNotional),
          followerNotionalUsd: round(targetNotional * riskScale),
          riskScale,
          dryRun: process.env.COPY_TRADING_LIVE_ENABLED !== 'true'
        };
      });
  }
}

export function demoFollow(): CopyFollow {
  return {
    tenantId: 'demo-tenant',
    followerUserId: 'follower-1',
    leaderUserId: 'leader-quant',
    allocationPct: 0.12,
    maxNotionalUsd: 500,
    maxDrawdownPct: 0.1,
    enabled: true
  };
}

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}
