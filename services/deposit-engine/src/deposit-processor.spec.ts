import { DepositProcessor } from './deposit-processor';

describe('DepositProcessor', () => {
  it('confirms deposits and detects duplicates', () => {
    const processor = new DepositProcessor();
    const deposit = { tenantId: 't', depositId: 'd', userId: 'u', asset: 'USDT', amount: '100', rail: 'crypto' as const, externalRef: 'tx', confirmations: 0, status: 'detected' as const };
    expect(processor.confirm(deposit).status).toBe('confirmed');
    expect(processor.confirm(deposit).status).toBe('duplicate');
  });
});
