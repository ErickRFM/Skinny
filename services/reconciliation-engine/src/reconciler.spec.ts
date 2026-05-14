import { Reconciler } from './reconciler';

describe('Reconciler', () => {
  it('fails treasury reconciliation when observed reserves diverge', () => {
    const result = new Reconciler().reconcileTreasury({
      tenantId: 'tenant-a',
      asset: 'USDT',
      hot: '90',
      warm: '0',
      cold: '0',
      liabilities: '100',
      reserveRatio: 0.9,
      liquidityRisk: 'critical',
      capturedAt: new Date().toISOString()
    });
    expect(result.status).toBe('failed');
    expect(result.mismatch).toBe('-10');
  });
});
