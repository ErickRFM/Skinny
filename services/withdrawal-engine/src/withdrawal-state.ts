import crypto from 'crypto';
import Decimal from 'decimal.js';
import type { CustodySigningRequest, FraudAlert, MoneyAsset, WalletHold, WithdrawalRequest } from '@neon-ai/contracts';

export class WithdrawalStateMachine {
  private readonly requests = new Map<string, WithdrawalRequest>();
  private readonly holdsByWithdrawal = new Map<string, WalletHold>();

  request(input: WithdrawalRequest): { request: WithdrawalRequest; hold: WalletHold; autoApprove: boolean } {
    const amount = new Decimal(input.amount);
    if (!amount.isFinite() || amount.lte(0)) throw new Error('invalid_withdrawal_amount');
    const request = { ...input, status: 'pending' as const };
    const hold: WalletHold = {
      tenantId: input.tenantId,
      holdId: `hold:${input.withdrawalId}`,
      walletId: input.walletId,
      userId: input.userId,
      asset: input.asset,
      amount: amount.toFixed(),
      reason: 'withdrawal',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.requests.set(input.withdrawalId, request);
    this.holdsByWithdrawal.set(input.withdrawalId, hold);
    return { request, hold, autoApprove: this.isLowRisk(input, amount) };
  }

  approve(withdrawalId: string): WithdrawalRequest {
    const request = this.required(withdrawalId);
    if (request.status === 'rejected' || request.status === 'completed') return request;
    const approved = { ...request, status: 'approved' as const };
    this.requests.set(withdrawalId, approved);
    return approved;
  }

  flag(alert: FraudAlert): { request?: WithdrawalRequest; releasedHold?: WalletHold } {
    const request = Array.from(this.requests.values())
      .reverse()
      .find((item) => item.tenantId === alert.tenantId && item.userId === alert.subjectUserId && item.status !== 'completed');
    if (!request) return {};
    if (alert.action === 'block') {
      const rejected = { ...request, status: 'rejected' as const };
      this.requests.set(request.withdrawalId, rejected);
      return { request: rejected, releasedHold: this.releaseHold(request.withdrawalId) };
    }
    if (alert.action === 'review' || alert.action === 'cooldown') {
      const reviewed = { ...request, status: 'under_review' as const };
      this.requests.set(request.withdrawalId, reviewed);
      return { request: reviewed };
    }
    return { request };
  }

  processingFromSigning(signing: CustodySigningRequest): WithdrawalRequest | null {
    if (signing.status !== 'signed') return null;
    const withdrawalId = signing.requestId.replace(/^signing:/, '');
    const request = this.requests.get(withdrawalId);
    if (!request || request.status !== 'approved') return null;
    const processing = { ...request, status: 'processing' as const };
    this.requests.set(withdrawalId, processing);
    return processing;
  }

  complete(withdrawalId: string): WithdrawalRequest {
    const request = this.required(withdrawalId);
    const completed = { ...request, status: 'completed' as const };
    this.requests.set(withdrawalId, completed);
    return completed;
  }

  private releaseHold(withdrawalId: string) {
    const hold = this.holdsByWithdrawal.get(withdrawalId);
    if (!hold) return undefined;
    const released = { ...hold, status: 'released' as const };
    this.holdsByWithdrawal.set(withdrawalId, released);
    return released;
  }

  private required(withdrawalId: string) {
    const request = this.requests.get(withdrawalId);
    if (!request) throw new Error('withdrawal_not_found');
    return request;
  }

  private isLowRisk(request: WithdrawalRequest, amount: Decimal) {
    return request.deviceTrustScore >= 0.65 && request.geoRiskScore <= 0.35 && amount.lte(25_000);
  }
}

export function withdrawalFixture(overrides: Partial<WithdrawalRequest> = {}): WithdrawalRequest {
  const asset: MoneyAsset = overrides.asset ?? 'USDT';
  return {
    tenantId: 'tenant-a',
    withdrawalId: crypto.randomUUID(),
    userId: 'user-a',
    walletId: `wallet:user-a:${asset}`,
    asset,
    amount: '1000',
    destination: '0xabc',
    rail: 'stablecoin',
    deviceTrustScore: 0.9,
    geoRiskScore: 0.1,
    status: 'pending',
    requestedAt: new Date().toISOString(),
    ...overrides
  };
}
