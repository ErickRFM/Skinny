import crypto from 'crypto';
import Decimal from 'decimal.js';
import type { FinancialAuditReport, LedgerJournal } from '@neon-ai/contracts';

interface TenantAuditState {
  from: string;
  journalCount: number;
  entryCount: number;
  imbalanceCount: number;
}

export class FinancialAuditTrail {
  private readonly states = new Map<string, TenantAuditState>();

  constructor(private readonly hmacSecret = process.env.FINANCIAL_AUDIT_HMAC_SECRET ?? 'dev-audit-secret') {}

  recordJournal(journal: LedgerJournal): FinancialAuditReport {
    const state = this.state(journal.tenantId);
    state.journalCount += 1;
    state.entryCount += journal.entries.length;
    if (!isBalanced(journal)) state.imbalanceCount += 1;
    return this.report(journal.tenantId);
  }

  report(tenantId: string): FinancialAuditReport {
    const state = this.state(tenantId);
    const report: FinancialAuditReport = {
      tenantId,
      reportId: crypto.randomUUID(),
      from: state.from,
      to: new Date().toISOString(),
      journalCount: state.journalCount,
      entryCount: state.entryCount,
      imbalanceCount: state.imbalanceCount,
      generatedAt: new Date().toISOString()
    };
    return { ...report, integrityHash: this.sign(report) };
  }

  private state(tenantId: string) {
    const existing = this.states.get(tenantId);
    if (existing) return existing;
    const created = { from: new Date().toISOString(), journalCount: 0, entryCount: 0, imbalanceCount: 0 };
    this.states.set(tenantId, created);
    return created;
  }

  private sign(report: Omit<FinancialAuditReport, 'integrityHash'>) {
    return crypto.createHmac('sha256', this.hmacSecret).update(JSON.stringify(report)).digest('hex');
  }
}

function isBalanced(journal: LedgerJournal) {
  const totals = new Map<string, { debit: Decimal; credit: Decimal }>();
  for (const entry of journal.entries) {
    const current = totals.get(entry.asset) ?? { debit: new Decimal(0), credit: new Decimal(0) };
    current[entry.direction] = current[entry.direction].plus(entry.amount);
    totals.set(entry.asset, current);
  }
  return Array.from(totals.values()).every((total) => total.debit.equals(total.credit));
}
