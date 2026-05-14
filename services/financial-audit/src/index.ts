import 'dotenv/config';
import type { LedgerJournal, ReconciliationResult, WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { FinancialAuditTrail } from './audit-trail';

const serviceName = 'financial-audit';
const logger = createLogger(serviceName);
const reports = counter('neon_financial_audit_reports_total', 'Financial audit reports emitted', ['tenant']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.FINANCIAL_AUDIT_METRICS_PORT ?? 9135));
  const audit = new FinancialAuditTrail();

  await bus.consume<LedgerJournal | ReconciliationResult | WithdrawalRequest>(QUEUES.financialAuditEvents, async (event) => {
    const tenantId = 'tenantId' in event.payload ? String(event.payload.tenantId) : 'system';
    const report = event.name === 'ledger.journal.posted'
      ? audit.recordJournal(event.payload as LedgerJournal)
      : audit.report(tenantId);
    await bus.publish('financial.audit.report.generated', report, { correlationId: event.correlationId, causationId: event.id, partitionKey: report.tenantId });
    reports.inc({ tenant: report.tenantId });
  }, async (error, event) => {
    logger.error('financial audit poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('financial-audit failed', { error });
  process.exit(1);
});
