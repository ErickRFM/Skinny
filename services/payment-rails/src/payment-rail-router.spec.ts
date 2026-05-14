import { PaymentRailRouter } from './payment-rail-router';

describe('PaymentRailRouter', () => {
  it('dispatches withdrawals idempotently', () => {
    const router = new PaymentRailRouter();
    const withdrawal = {
      tenantId: 'tenant-a',
      withdrawalId: 'withdrawal-1',
      userId: 'user-a',
      walletId: 'wallet:user-a:USDT',
      asset: 'USDT',
      amount: '10',
      destination: '0xabc',
      rail: 'stablecoin' as const,
      deviceTrustScore: 1,
      geoRiskScore: 0,
      status: 'processing' as const,
      requestedAt: new Date().toISOString()
    };
    expect(router.dispatchWithdrawal(withdrawal).dispatch.status).toBe('simulated');
    expect(router.dispatchWithdrawal(withdrawal).dispatch.status).toBe('duplicate');
  });
});
