import crypto from 'crypto';
import Decimal from 'decimal.js';
import type { LedgerJournal, MoneyAsset, WalletBalanceSnapshot, WalletHold } from '@neon-ai/contracts';

export class WalletProjector {
  private readonly balances = new Map<string, { available: Decimal; locked: Decimal; pendingSettlement: Decimal }>();
  private readonly holds = new Map<string, WalletHold>();

  applyJournal(journal: LedgerJournal): WalletBalanceSnapshot[] {
    const snapshots: WalletBalanceSnapshot[] = [];
    for (const entry of journal.entries) {
      const parsed = parseUserWallet(entry.accountId);
      if (!parsed) continue;
      const key = this.key(journal.tenantId, parsed.userId, parsed.asset);
      const balance = this.balances.get(key) ?? zeroBalance();
      const signed = entry.direction === 'credit' ? new Decimal(entry.amount) : new Decimal(entry.amount).negated();
      balance.available = balance.available.plus(signed);
      this.balances.set(key, balance);
      snapshots.push(this.snapshot(journal.tenantId, parsed.userId, parsed.asset));
    }
    return snapshots;
  }

  placeHold(tenantId: string, userId: string, asset: MoneyAsset, amount: string, reason: WalletHold['reason']): WalletHold {
    const hold: WalletHold = {
      tenantId,
      holdId: crypto.randomUUID(),
      walletId: this.walletId(userId, asset),
      userId,
      asset,
      amount,
      reason,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    const key = this.key(tenantId, userId, asset);
    const balance = this.balances.get(key) ?? zeroBalance();
    const value = new Decimal(amount);
    balance.available = balance.available.minus(value);
    balance.locked = balance.locked.plus(value);
    this.balances.set(key, balance);
    this.holds.set(hold.holdId, hold);
    return hold;
  }

  applyHold(hold: WalletHold) {
    if (this.holds.has(hold.holdId)) return this.snapshot(hold.tenantId, hold.userId, hold.asset);
    const key = this.key(hold.tenantId, hold.userId, hold.asset);
    const balance = this.balances.get(key) ?? zeroBalance();
    const value = new Decimal(hold.amount);
    balance.available = balance.available.minus(value);
    balance.locked = balance.locked.plus(value);
    this.balances.set(key, balance);
    this.holds.set(hold.holdId, { ...hold, status: 'active' });
    return this.snapshot(hold.tenantId, hold.userId, hold.asset);
  }

  releaseHold(holdId: string) {
    const hold = this.holds.get(holdId);
    if (!hold || hold.status !== 'active') return null;
    const key = this.key(hold.tenantId, hold.userId, hold.asset);
    const balance = this.balances.get(key) ?? zeroBalance();
    const value = new Decimal(hold.amount);
    balance.available = balance.available.plus(value);
    balance.locked = balance.locked.minus(value);
    this.balances.set(key, balance);
    hold.status = 'released';
    return hold;
  }

  snapshot(tenantId: string, userId: string, asset: MoneyAsset): WalletBalanceSnapshot {
    const balance = this.balances.get(this.key(tenantId, userId, asset)) ?? zeroBalance();
    return {
      tenantId,
      userId,
      walletId: this.walletId(userId, asset),
      asset,
      available: balance.available.toFixed(),
      locked: balance.locked.toFixed(),
      pendingSettlement: balance.pendingSettlement.toFixed(),
      updatedAt: new Date().toISOString()
    };
  }

  private key(tenantId: string, userId: string, asset: MoneyAsset) {
    return `${tenantId}:${userId}:${asset}`;
  }

  private walletId(userId: string, asset: MoneyAsset) {
    return `wallet:${userId}:${asset}`;
  }
}

function zeroBalance() {
  return { available: new Decimal(0), locked: new Decimal(0), pendingSettlement: new Decimal(0) };
}

function parseUserWallet(accountId: string): { userId: string; asset: MoneyAsset } | null {
  const match = accountId.match(/^user:([^:]+):wallet:(.+)$/);
  return match ? { userId: match[1], asset: match[2] } : null;
}
