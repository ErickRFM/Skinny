import { CompliancePolicy } from './compliance-policy';

describe('CompliancePolicy', () => {
  it('opens cases for large copy allocations', () => {
    const policy = new CompliancePolicy();
    const item = policy.evaluate({ tenantId: 't', followerUserId: 'f', leaderUserId: 'l', allocationPct: 0.5, maxNotionalUsd: 1000, maxDrawdownPct: 0.2, enabled: true });
    expect(item?.severity).toBe('high');
  });
});
