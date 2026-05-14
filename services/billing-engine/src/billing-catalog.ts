import type { BillingSubscription, TenantPlan, UsageMeter } from '@neon-ai/contracts';

export const planPrices: Record<TenantPlan, { monthlyUsd: number; aiCredits: number; stripePriceEnv: string }> = {
  free: { monthlyUsd: 0, aiCredits: 100, stripePriceEnv: 'STRIPE_PRICE_FREE' },
  pro: { monthlyUsd: 49, aiCredits: 2500, stripePriceEnv: 'STRIPE_PRICE_PRO' },
  quant: { monthlyUsd: 299, aiCredits: 25000, stripePriceEnv: 'STRIPE_PRICE_QUANT' },
  institutional: { monthlyUsd: 2500, aiCredits: 250000, stripePriceEnv: 'STRIPE_PRICE_INSTITUTIONAL' }
};

export class BillingCatalog {
  subscriptionFor(tenantId: string, plan: TenantPlan, status: BillingSubscription['status'] = 'active'): BillingSubscription {
    return {
      tenantId,
      plan,
      status,
      aiCreditsIncluded: planPrices[plan].aiCredits,
      currentPeriodEnd: new Date(Date.now() + 30 * 86400_000).toISOString()
    };
  }

  priceId(plan: TenantPlan) {
    return process.env[planPrices[plan].stripePriceEnv] ?? '';
  }

  usageCost(usage: UsageMeter) {
    return Math.round(usage.quantity * usage.unitCostUsd * 100) / 100;
  }
}
