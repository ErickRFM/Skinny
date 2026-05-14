import { AppendOnlyLedger, depositJournal } from '../../ledger-core/src/ledger';
import { WalletProjector } from './wallet-projector';

describe('WalletProjector', () => {
  it('derives wallet balances from ledger journals and holds', () => {
    const ledger = new AppendOnlyLedger();
    const journal = ledger.post(depositJournal('tenant', 'u1', 'USDT', '100', 'ext'));
    const projector = new WalletProjector();
    const [snapshot] = projector.applyJournal(journal);
    expect(snapshot.available).toBe('100');
    const hold = projector.placeHold('tenant', 'u1', 'USDT', '25', 'withdrawal');
    expect(projector.snapshot('tenant', 'u1', 'USDT').locked).toBe('25');
    projector.releaseHold(hold.holdId);
    expect(projector.snapshot('tenant', 'u1', 'USDT').locked).toBe('0');
  });
});
