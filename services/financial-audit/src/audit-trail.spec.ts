import { AppendOnlyLedger, depositJournal } from '../../ledger-core/src/ledger';
import { FinancialAuditTrail } from './audit-trail';

describe('FinancialAuditTrail', () => {
  it('reports balanced ledger journals without imbalances', () => {
    const journal = new AppendOnlyLedger().post(depositJournal('tenant-a', 'user-a', 'USDT', '50', 'dep-1'));
    const report = new FinancialAuditTrail().recordJournal(journal);
    expect(report.journalCount).toBe(1);
    expect(report.entryCount).toBe(2);
    expect(report.imbalanceCount).toBe(0);
    expect(report.integrityHash).toHaveLength(64);
  });
});
