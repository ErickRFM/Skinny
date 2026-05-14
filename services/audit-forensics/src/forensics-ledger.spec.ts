import { ForensicsLedger } from './forensics-ledger';

describe('ForensicsLedger', () => {
  it('records lineage for replay', () => {
    const ledger = new ForensicsLedger();
    ledger.record({ id: 'e1', name: 'ensemble.decision.generated', version: 1, source: 'quant', correlationId: 'corr', partitionKey: 'BTC/USDT', occurredAt: new Date().toISOString(), payload: {} });
    expect(ledger.replay('corr')).toHaveLength(1);
  });
});
