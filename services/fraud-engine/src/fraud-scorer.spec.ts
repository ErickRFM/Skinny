import { FraudScorer } from './fraud-scorer';

describe('FraudScorer', () => {
  it('flags risky withdrawals for review or block', () => {
    const alert = new FraudScorer().scoreWithdrawal({ tenantId: 't', withdrawalId: 'w', userId: 'u', walletId: 'wallet', asset: 'USDT', amount: '25000', destination: 'addr', rail: 'crypto', deviceTrustScore: 0.1, geoRiskScore: 0.9, status: 'pending', requestedAt: new Date().toISOString() });
    expect(['review', 'block']).toContain(alert.action);
  });
});
