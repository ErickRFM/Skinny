import { FeatureFlagStore } from './flag-store';

describe('FeatureFlagStore', () => {
  it('evaluates rollout percentages deterministically', () => {
    const store = new FeatureFlagStore();
    store.upsert({ key: 'test', enabled: true, rolloutPercentage: 50, audience: 'beta', metadata: {}, updatedAt: new Date().toISOString() });
    expect(store.evaluate('test', 25)).toBe(true);
    expect(store.evaluate('test', 75)).toBe(false);
  });
});
