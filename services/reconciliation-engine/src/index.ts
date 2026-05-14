import 'dotenv/config';
import type { DepositIntent, TreasurySnapshot } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { Reconciler } from './reconciler';

const serviceName = 'reconciliation-engine';
const logger = createLogger(serviceName);
const reconciliations = counter('neon_reconciliations_total', 'Financial reconciliations', ['source', 'status']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.RECONCILIATION_ENGINE_METRICS_PORT ?? 9134));
  const reconciler = new Reconciler();

  await bus.consume<TreasurySnapshot | DepositIntent>(QUEUES.reconciliationEvents, async (event) => {
    if (event.name === 'ledger.journal.posted') return;
    const result = event.name === 'treasury.snapshot.generated'
      ? reconciler.reconcileTreasury(event.payload as TreasurySnapshot)
      : reconciler.reconcileDeposit(event.payload as DepositIntent);
    await bus.publish(result.status === 'passed' ? 'reconciliation.passed' : 'reconciliation.failed', result, {
      correlationId: event.correlationId,
      causationId: event.id,
      partitionKey: result.tenantId
    });
    reconciliations.inc({ source: result.source, status: result.status });
  }, async (error, event) => {
    logger.error('reconciliation poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('reconciliation-engine failed', { error });
  process.exit(1);
});
