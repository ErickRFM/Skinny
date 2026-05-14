import Decimal from 'decimal.js';
import type { LedgerJournal, MoneyAsset, TreasurySnapshot, WithdrawalRequest } from '@neon-ai/contracts';

interface TreasuryBook {
  hot: Decimal;
  warm: Decimal;
  cold: Decimal;
  liabilities: Decimal;
  withdrawalPressure: Decimal;
}

export class TreasuryMonitor {
  private readonly books = new Map<string, TreasuryBook>();

  applyJournal(journal: LedgerJournal): TreasurySnapshot[] {
    const touched = new Set<string>();
    for (const entry of journal.entries) {
      const book = this.book(journal.tenantId, entry.asset);
      const amount = new Decimal(entry.amount);
      if (entry.accountId.startsWith('treasury:')) {
        book.hot = entry.direction === 'debit' ? book.hot.plus(amount) : book.hot.minus(amount);
        touched.add(this.key(journal.tenantId, entry.asset));
      }
      if (entry.accountId.startsWith('user:')) {
        book.liabilities = entry.direction === 'credit' ? book.liabilities.plus(amount) : book.liabilities.minus(amount);
        touched.add(this.key(journal.tenantId, entry.asset));
      }
    }
    return Array.from(touched).map((key) => {
      const [tenantId, asset] = key.split(':');
      return this.snapshot(tenantId, asset);
    });
  }

  recordWithdrawalPressure(request: WithdrawalRequest): TreasurySnapshot {
    const book = this.book(request.tenantId, request.asset);
    book.withdrawalPressure = book.withdrawalPressure.plus(request.amount);
    return this.snapshot(request.tenantId, request.asset);
  }

  snapshot(tenantId: string, asset: MoneyAsset): TreasurySnapshot {
    const book = this.book(tenantId, asset);
    const reserves = book.hot.plus(book.warm).plus(book.cold);
    const liabilities = Decimal.max(book.liabilities, 0);
    const reserveRatio = liabilities.eq(0) ? 1 : reserves.div(liabilities).toNumber();
    return {
      tenantId,
      asset,
      hot: book.hot.toFixed(),
      warm: book.warm.toFixed(),
      cold: book.cold.toFixed(),
      liabilities: liabilities.toFixed(),
      reserveRatio,
      liquidityRisk: riskFromRatio(reserveRatio, book.withdrawalPressure, reserves),
      capturedAt: new Date().toISOString()
    };
  }

  private book(tenantId: string, asset: MoneyAsset) {
    const key = this.key(tenantId, asset);
    const existing = this.books.get(key);
    if (existing) return existing;
    const created = { hot: new Decimal(0), warm: new Decimal(0), cold: new Decimal(0), liabilities: new Decimal(0), withdrawalPressure: new Decimal(0) };
    this.books.set(key, created);
    return created;
  }

  private key(tenantId: string, asset: MoneyAsset) {
    return `${tenantId}:${asset}`;
  }
}

function riskFromRatio(ratio: number, pressure: Decimal, reserves: Decimal): TreasurySnapshot['liquidityRisk'] {
  const pressureRatio = reserves.eq(0) ? 0 : pressure.div(reserves).toNumber();
  if (ratio < 1 || pressureRatio > 0.35) return 'critical';
  if (ratio < 1.05 || pressureRatio > 0.2) return 'high';
  if (ratio < 1.2 || pressureRatio > 0.1) return 'medium';
  return 'low';
}
