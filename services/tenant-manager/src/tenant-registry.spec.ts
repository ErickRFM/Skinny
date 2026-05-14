import { TenantRegistry } from './tenant-registry';

describe('TenantRegistry', () => {
  it('isolates tenants with plan-specific quotas', () => {
    const registry = new TenantRegistry();
    const free = registry.create('tenant-free', 'free');
    const quant = registry.create('tenant-quant', 'quant');
    expect(free.isolationKey).not.toBe(quant.isolationKey);
    expect(quant.quotas.apiRequestsPerMinute).toBeGreaterThan(free.quotas.apiRequestsPerMinute);
  });
});
