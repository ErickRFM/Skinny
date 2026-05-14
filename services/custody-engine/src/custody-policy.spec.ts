import { CustodyPolicy } from './custody-policy';

describe('CustodyPolicy', () => {
  it('routes large withdrawals to cold HSM custody', () => {
    const policy = new CustodyPolicy();
    const request = policy.requestForWithdrawal({
      tenantId: 'tenant-a',
      withdrawalId: 'withdrawal-1',
      userId: 'user-a',
      walletId: 'wallet:user-a:USDT',
      asset: 'USDT',
      amount: '125000',
      destination: '0xabc',
      rail: 'stablecoin',
      deviceTrustScore: 0.9,
      geoRiskScore: 0.1,
      status: 'approved',
      requestedAt: new Date().toISOString()
    });
    expect(request.walletTier).toBe('cold');
    expect(request.policy).toBe('hsm');
    expect(policy.sign(request).status).toBe('signed');
  });
});
