import crypto from 'crypto';
import type { DepositIntent, WithdrawalRequest } from '@neon-ai/contracts';

export interface RailDispatch {
  dispatchId: string;
  tenantId: string;
  rail: WithdrawalRequest['rail'] | DepositIntent['rail'];
  reference: string;
  status: 'simulated' | 'submitted' | 'duplicate';
  completedAt: string;
}

export class PaymentRailRouter {
  private readonly dispatched = new Set<string>();

  dispatchWithdrawal(request: WithdrawalRequest, livePaymentsEnabled = false): { withdrawal: WithdrawalRequest; dispatch: RailDispatch } {
    const key = `withdrawal:${request.withdrawalId}`;
    const duplicate = this.dispatched.has(key);
    this.dispatched.add(key);
    const dispatch: RailDispatch = {
      dispatchId: crypto.randomUUID(),
      tenantId: request.tenantId,
      rail: request.rail,
      reference: key,
      status: duplicate ? 'duplicate' : livePaymentsEnabled ? 'submitted' : 'simulated',
      completedAt: new Date().toISOString()
    };
    return { withdrawal: { ...request, status: duplicate ? request.status : 'completed' }, dispatch };
  }

  verifyWebhook(rawBody: string, signature: string, secret: string) {
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    if (expected.length !== signature.length) return false;
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  }
}
