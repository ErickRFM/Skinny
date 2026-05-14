import type { FeatureFlag } from '@neon-ai/contracts';

export class FeatureFlagStore {
  private readonly flags = new Map<string, FeatureFlag>();

  constructor() {
    this.upsert({ key: 'live-trading', enabled: process.env.LIVE_TRADING_ENABLED === 'true', rolloutPercentage: 0, audience: 'internal', metadata: { requiresKillSwitchOff: true }, updatedAt: new Date().toISOString() });
    this.upsert({ key: 'openai-copilot', enabled: process.env.AI_COPILOT_PROVIDER === 'openai', rolloutPercentage: 10, audience: 'beta', metadata: { provider: process.env.AI_COPILOT_PROVIDER ?? 'mock' }, updatedAt: new Date().toISOString() });
    this.upsert({ key: 'experimental-strategies', enabled: true, rolloutPercentage: 25, audience: 'beta', metadata: { lab: 'strategy-lab' }, updatedAt: new Date().toISOString() });
  }

  upsert(flag: FeatureFlag) {
    this.flags.set(flag.key, flag);
    return flag;
  }

  list() {
    return Array.from(this.flags.values());
  }

  get(key: string) {
    return this.flags.get(key);
  }

  evaluate(key: string, userHash: number) {
    const flag = this.flags.get(key);
    if (!flag || !flag.enabled) return false;
    return userHash % 100 < flag.rolloutPercentage;
  }
}
