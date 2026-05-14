import { AppendOnlyLedger, depositJournal } from '../../ledger-core/src/ledger';
import { TreasuryMonitor } from './treasury-monitor';

describe('TreasuryMonitor', () => {
  it('projects reserves and liabilities from ledger journals', () => {
    const ledger = new AppendOnlyLedger();
    const journal = ledger.post(depositJournal('tenant-a', 'user-a', 'USDT', '100', 'dep-1'));
    const snapshots = new TreasuryMonitor().applyJournal(journal);
    expect(snapshots[0].hot).toBe('100');
    expect(snapshots[0].liabilities).toBe('100');
    expect(snapshots[0].reserveRatio).toBe(1);
  });
});
