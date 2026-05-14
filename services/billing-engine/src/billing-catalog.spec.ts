import { BillingCatalog } from './billing-catalog';

describe('BillingCatalog', () => {
  it('maps plans to included AI credits and usage costs', () => {
    const catalog = new BillingCatalog();
    expect(catalog.subscriptionFor('tenant', 'quant').aiCreditsIncluded).toBeGreaterThan(1000);
    expect(catalog.usageCost({ tenantId: 'tenant', metric: 'ai_inference', quantity: 10, unitCostUsd: 0.02, occurredAt: new Date().toISOString() })).toBe(0.2);
  });
});
