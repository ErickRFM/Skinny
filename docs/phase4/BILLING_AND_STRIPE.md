# Billing and Stripe

## Plans

- Free
- Pro
- Quant
- Institutional

`billing-engine` maps each plan to included AI credits and expected Stripe price IDs:

- `STRIPE_PRICE_FREE`
- `STRIPE_PRICE_PRO`
- `STRIPE_PRICE_QUANT`
- `STRIPE_PRICE_INSTITUTIONAL`

## Integration Pattern

- Create Stripe Checkout Sessions server-side in `subscription` mode.
- Attach `tenantId` and `plan` as metadata.
- Use idempotency keys for checkout creation.
- Verify webhooks with the raw body, `Stripe-Signature`, and `STRIPE_WEBHOOK_SECRET`.
- Convert subscription lifecycle events into `billing.subscription.updated`.

## Usage Billing

Services publish `billing.usage.metered` for:

- API calls
- AI inference
- Market events
- Copy trades
- Backtests

Usage analytics are exposed through Prometheus as `neon_billing_usage_total` and estimated usage revenue.
