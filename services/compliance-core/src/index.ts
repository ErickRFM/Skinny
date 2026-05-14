import 'dotenv/config';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { CompliancePolicy } from './compliance-policy';

const serviceName = 'compliance-core';
const logger = createLogger(serviceName);
const cases = counter('neon_compliance_cases_total', 'Compliance cases opened', ['type', 'severity']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.COMPLIANCE_CORE_METRICS_PORT ?? 9123));
  const policy = new CompliancePolicy();
  await bus.consume(QUEUES.complianceEvents, async (event) => {
    const complianceCase = policy.evaluate(event.payload);
    if (!complianceCase) return;
    await bus.publish('compliance.case.opened', complianceCase, { correlationId: event.correlationId, causationId: event.id, partitionKey: complianceCase.tenantId });
    cases.inc({ type: complianceCase.type, severity: complianceCase.severity });
  }, async (error, event) => {
    logger.error('compliance poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('compliance-core failed', { error });
  process.exit(1);
});
