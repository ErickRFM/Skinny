import type { DepositIntent } from '@neon-ai/contracts';

export class DepositProcessor {
  private readonly seen = new Set<string>();

  confirm(intent: DepositIntent): DepositIntent {
    if (this.seen.has(intent.externalRef)) return { ...intent, status: 'duplicate' };
    this.seen.add(intent.externalRef);
    const required = intent.rail === 'crypto' ? 3 : 1;
    return { ...intent, confirmations: Math.max(intent.confirmations, required), status: 'confirmed' };
  }
}
