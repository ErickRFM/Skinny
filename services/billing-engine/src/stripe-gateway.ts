import Stripe from 'stripe';
import type { TenantPlan } from '@neon-ai/contracts';
import { BillingCatalog } from './billing-catalog';

export class StripeBillingGateway {
  private readonly stripe?: Stripe;
  private readonly catalog = new BillingCatalog();

  constructor(secret = process.env.STRIPE_SECRET_KEY) {
    this.stripe = secret ? new Stripe(secret) : undefined;
  }

  async createSubscriptionCheckout(tenantId: string, plan: TenantPlan, successUrl: string, cancelUrl: string) {
    const price = this.catalog.priceId(plan);
    if (!this.stripe || !price) {
      return { mode: 'mock', url: `https://billing.local/checkout/${tenantId}/${plan}`, price };
    }
    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { tenantId, plan }
    }, { idempotencyKey: `checkout:${tenantId}:${plan}` });
    return { mode: 'stripe', url: session.url, sessionId: session.id };
  }

  constructWebhook(rawBody: Buffer, signature: string | string[] | undefined) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!this.stripe || !secret || !signature) return JSON.parse(rawBody.toString()) as Stripe.Event;
    return this.stripe.webhooks.constructEvent(rawBody, Array.isArray(signature) ? signature[0] : signature, secret);
  }
}
