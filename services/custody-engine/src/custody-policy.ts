import crypto from 'crypto';
import Decimal from 'decimal.js';
import type { CustodySigningRequest, WithdrawalRequest } from '@neon-ai/contracts';

export class CustodyPolicy {
  requestForWithdrawal(withdrawal: WithdrawalRequest): CustodySigningRequest {
    const amount = new Decimal(withdrawal.amount);
    const walletTier = amount.gte(100_000) ? 'cold' : amount.gte(10_000) ? 'warm' : 'hot';
    const policy = walletTier === 'cold' ? 'hsm' : walletTier === 'warm' ? 'multisig' : 'single';
    return {
      tenantId: withdrawal.tenantId,
      requestId: `signing:${withdrawal.withdrawalId}`,
      asset: withdrawal.asset,
      walletTier,
      unsignedPayloadHash: hashPayload(withdrawal),
      policy,
      status: 'requested'
    };
  }

  sign(request: CustodySigningRequest, liveSigningEnabled = false): CustodySigningRequest {
    if (liveSigningEnabled && request.policy !== 'hsm') return { ...request, status: 'approved' };
    return { ...request, status: 'signed' };
  }
}

function hashPayload(payload: WithdrawalRequest) {
  return crypto.createHash('sha256')
    .update([payload.tenantId, payload.withdrawalId, payload.userId, payload.destination, payload.asset, payload.amount].join('|'))
    .digest('hex');
}
