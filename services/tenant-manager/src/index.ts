import 'dotenv/config';
import type { BillingSubscription } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { TenantRegistry } from './tenant-registry';

const serviceName = 'tenant-manager';
const logger = createLogger(serviceName);
const tenantsCreated = counter('neon_tenants_created_total', 'Tenants created', ['plan']);
const quotaGauge = gauge('neon_tenant_api_quota', 'Tenant API quota by tenant', ['tenant']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.TENANT_MANAGER_METRICS_PORT ?? 9115));
  const registry = new TenantRegistry();
  const defaultTenant = registry.create(process.env.DEFAULT_TENANT_ID ?? 'demo-tenant', 'quant');
  await bus.publish('tenant.created', defaultTenant, { partitionKey: defaultTenant.tenantId });
  tenantsCreated.inc({ plan: defaultTenant.plan });
  quotaGauge.set({ tenant: defaultTenant.tenantId }, defaultTenant.quotas.apiRequestsPerMinute);

  await bus.consume<BillingSubscription>(QUEUES.tenantEvents, async (event) => {
    if (event.name !== 'billing.subscription.updated') return;
    const tenant = registry.applySubscription(event.payload);
    await bus.publish('tenant.quota.updated', tenant, { correlationId: event.correlationId, causationId: event.id, partitionKey: tenant.tenantId });
    quotaGauge.set({ tenant: tenant.tenantId }, tenant.quotas.apiRequestsPerMinute);
  }, async (error, event) => {
    logger.error('tenant manager poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('tenant-manager failed', { error });
  process.exit(1);
});
