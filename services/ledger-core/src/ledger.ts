import crypto from 'crypto';
import Decimal from 'decimal.js';
import type { LedgerEntry, LedgerJournal, MoneyAsset } from '@neon-ai/contracts';

export interface JournalLine {
  accountId: string;
  asset: MoneyAsset;
  direction: 'debit' | 'credit';
  amount: string;
  settlementRef?: string;
}

export class AppendOnlyLedger {
  private readonly journals = new Map<string, LedgerJournal>();
  private readonly idempotency = new Map<string, string>();

  post(input: {
    tenantId: string;
    idempotencyKey: string;
    description: string;
    correlationId?: string;
    lines: JournalLine[];
  }): LedgerJournal {
    const existingId = this.idempotency.get(input.idempotencyKey);
    if (existingId) return this.journals.get(existingId)!;
    this.assertBalanced(input.lines);
    const journalId = crypto.randomUUID();
    const postedAt = new Date().toISOString();
    const entries: LedgerEntry[] = input.lines.map((line) => ({
      tenantId: input.tenantId,
      journalId,
      entryId: crypto.randomUUID(),
      accountId: line.accountId,
      asset: line.asset,
      direction: line.direction,
      amount: new Decimal(line.amount).toFixed(),
      settlementRef: line.settlementRef,
      occurredAt: postedAt
    }));
    const journal: LedgerJournal = {
      tenantId: input.tenantId,
      journalId,
      idempotencyKey: input.idempotencyKey,
      state: 'posted',
      description: input.description,
      correlationId: input.correlationId,
      entries,
      postedAt
    };
    this.journals.set(journalId, Object.freeze(journal));
    this.idempotency.set(input.idempotencyKey, journalId);
    return journal;
  }

  reverse(journalId: string, idempotencyKey: string): LedgerJournal {
    const original = this.journals.get(journalId);
    if (!original) throw new Error('journal_not_found');
    return this.post({
      tenantId: original.tenantId,
      idempotencyKey,
      description: `Reversal of ${journalId}`,
      correlationId: original.correlationId,
      lines: original.entries.map((entry) => ({
        accountId: entry.accountId,
        asset: entry.asset,
        direction: entry.direction === 'debit' ? 'credit' : 'debit',
        amount: entry.amount,
        settlementRef: entry.settlementRef
      }))
    });
  }

  journalsForTenant(tenantId: string) {
    return Array.from(this.journals.values()).filter((journal) => journal.tenantId === tenantId);
  }

  private assertBalanced(lines: JournalLine[]) {
    if (lines.length < 2) throw new Error('journal_requires_two_entries');
    const totals = new Map<string, { debit: Decimal; credit: Decimal }>();
    for (const line of lines) {
      const amount = new Decimal(line.amount);
      if (!amount.isFinite() || amount.lte(0)) throw new Error('invalid_amount');
      const total = totals.get(line.asset) ?? { debit: new Decimal(0), credit: new Decimal(0) };
      total[line.direction] = total[line.direction].plus(amount);
      totals.set(line.asset, total);
    }
    for (const [asset, total] of totals) {
      if (!total.debit.equals(total.credit)) throw new Error(`unbalanced_journal:${asset}`);
    }
  }
}

export function depositJournal(tenantId: string, userId: string, asset: MoneyAsset, amount: string, externalRef: string) {
  return {
    tenantId,
    idempotencyKey: `deposit:${externalRef}`,
    description: `Deposit ${externalRef}`,
    lines: [
      { accountId: `treasury:asset:${asset}`, asset, direction: 'debit' as const, amount },
      { accountId: `user:${userId}:wallet:${asset}`, asset, direction: 'credit' as const, amount }
    ]
  };
}

export function withdrawalJournal(tenantId: string, userId: string, asset: MoneyAsset, amount: string, withdrawalId: string) {
  return {
    tenantId,
    idempotencyKey: `withdrawal:${withdrawalId}`,
    description: `Withdrawal ${withdrawalId}`,
    lines: [
      { accountId: `user:${userId}:wallet:${asset}`, asset, direction: 'debit' as const, amount },
      { accountId: `treasury:asset:${asset}`, asset, direction: 'credit' as const, amount }
    ]
  };
}
