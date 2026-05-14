import crypto from 'crypto';
import type { BillingSubscription, TenantContext, TenantPlan } from '@neon-ai/contracts';

const planQuotas: Record<TenantPlan, TenantContext['quotas']> = {
  free: { apiRequestsPerMinute: 60, aiCreditsMonthly: 100, maxStrategies: 2, maxCopyAllocations: 1 },
  pro: { apiRequestsPerMinute: 600, aiCreditsMonthly: 2500, maxStrategies: 15, maxCopyAllocations: 5 },
  quant: { apiRequestsPerMinute: 3000, aiCreditsMonthly: 25000, maxStrategies: 100, maxCopyAllocations: 25 },
  institutional: { apiRequestsPerMinute: 20000, aiCreditsMonthly: 250000, maxStrategies: 1000, maxCopyAllocations: 250 }
};

export class TenantRegistry {
  private readonly tenants = new Map<string, TenantContext>();

  create(tenantId: string, plan: TenantPlan = 'free', region = 'us-east-1') {
    const tenant: TenantContext = {
      tenantId,
      plan,
      region,
      isolationKey: crypto.createHash('sha256').update(`${tenantId}:${region}`).digest('hex'),
      quotas: planQuotas[plan],
      featureFlags: {
        copyTrading: plan !== 'free',
        publicApi: plan === 'quant' || plan === 'institutional',
        institutionalControls: plan === 'institutional'
      }
    };
    this.tenants.set(tenantId, tenant);
    return tenant;
  }

  applySubscription(subscription: BillingSubscription) {
    const current = this.tenants.get(subscription.tenantId) ?? this.create(subscription.tenantId, subscription.plan);
    const updated = { ...current, plan: subscription.plan, quotas: planQuotas[subscription.plan] };
    this.tenants.set(subscription.tenantId, updated);
    return updated;
  }

  requireScope(tenantId: string, scope: 'copyTrading' | 'publicApi' | 'institutionalControls') {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) return false;
    return tenant.featureFlags[scope] === true;
  }
}
