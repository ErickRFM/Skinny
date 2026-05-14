import 'dotenv/config';
import http from 'http';
import type { TenantContext, UsageMeter } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { BillingCatalog } from './billing-catalog';
import { StripeBillingGateway } from './stripe-gateway';

const serviceName = 'billing-engine';
const logger = createLogger(serviceName);
const usageCounter = counter('neon_billing_usage_total', 'Usage metered by metric', ['metric']);
const revenueGauge = gauge('neon_billing_usage_revenue_usd', 'Estimated usage revenue');

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.BILLING_ENGINE_METRICS_PORT ?? 9116));
  const catalog = new BillingCatalog();
  const stripe = new StripeBillingGateway();

  await bus.consume<TenantContext | UsageMeter>(QUEUES.billingEvents, async (event) => {
    if (event.name === 'tenant.created') {
      const tenant = event.payload as TenantContext;
      const subscription = catalog.subscriptionFor(tenant.tenantId, tenant.plan);
      await bus.publish('billing.subscription.updated', subscription, { correlationId: event.correlationId, causationId: event.id, partitionKey: tenant.tenantId });
      return;
    }
    const usage = event.payload as UsageMeter;
    usageCounter.inc({ metric: usage.metric }, usage.quantity);
    revenueGauge.inc(catalog.usageCost(usage));
  }, async (error, event) => {
    logger.error('billing poison event', { error, eventId: event?.id });
  });

  const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url?.startsWith('/checkout')) {
      void stripe.createSubscriptionCheckout('demo-tenant', 'pro', 'https://app.local/success', 'https://app.local/cancel').then((session) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(session));
      });
      return;
    }
    res.statusCode = 404;
    res.end();
  });
  server.listen(Number(process.env.BILLING_ENGINE_PORT ?? 3016));
}

bootstrap().catch((error) => {
  logger.error('billing-engine failed', { error });
  process.exit(1);
});
