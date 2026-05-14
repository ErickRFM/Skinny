import crypto from 'crypto';
import type { EventName, SettlementBatch } from '@neon-ai/contracts';

export class SettlementBatcher {
  create(eventName: EventName, payload: Record<string, unknown>): SettlementBatch {
    const tenantId = String(payload.tenantId ?? payload.accountId ?? 'system');
    const type: SettlementBatch['type'] = eventName === 'marketplace.license.issued'
      ? 'marketplace'
      : eventName === 'trade.executed' || eventName === 'copy.mirror.executed'
        ? 'trade'
        : 'fee';
    const ref = String(payload.tradeId ?? payload.leaderTradeId ?? payload.licenseId ?? payload.requestId ?? crypto.randomUUID());
    return {
      tenantId,
      batchId: crypto.randomUUID(),
      type,
      state: 'completed',
      settlementRefs: [ref],
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString()
    };
  }
}
