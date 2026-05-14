import { AppendOnlyLedger, depositJournal } from './ledger';

describe('AppendOnlyLedger', () => {
  it('posts balanced double-entry journals idempotently', () => {
    const ledger = new AppendOnlyLedger();
    const first = ledger.post(depositJournal('tenant', 'u1', 'USDT', '100.00', 'ext-1'));
    const second = ledger.post(depositJournal('tenant', 'u1', 'USDT', '100.00', 'ext-1'));
    expect(first.journalId).toBe(second.journalId);
    expect(first.entries).toHaveLength(2);
  });

  it('rejects unbalanced journals', () => {
    const ledger = new AppendOnlyLedger();
    expect(() => ledger.post({ tenantId: 't', idempotencyKey: 'bad', description: 'bad', lines: [
      { accountId: 'a', asset: 'USD', direction: 'debit', amount: '10' },
      { accountId: 'b', asset: 'USD', direction: 'credit', amount: '9' }
    ] })).toThrow(/unbalanced/);
  });

  it('reverses through compensating entries', () => {
    const ledger = new AppendOnlyLedger();
    const journal = ledger.post(depositJournal('tenant', 'u1', 'USDT', '25', 'ext-2'));
    const reversal = ledger.reverse(journal.journalId, 'reverse-ext-2');
    expect(reversal.entries[0].direction).toBe('credit');
  });
});
