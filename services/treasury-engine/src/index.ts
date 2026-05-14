import 'dotenv/config';
import type { LedgerJournal, WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { TreasuryMonitor } from './treasury-monitor';

const serviceName = 'treasury-engine';
const logger = createLogger(serviceName);
const snapshotsTotal = counter('neon_treasury_snapshots_total', 'Treasury snapshots emitted', ['risk']);
const reserveRatio = gauge('neon_treasury_reserve_ratio', 'Treasury reserve ratio', ['tenant', 'asset']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.TREASURY_ENGINE_METRICS_PORT ?? 9133));
  const monitor = new TreasuryMonitor();

  await bus.consume<LedgerJournal | WithdrawalRequest>(QUEUES.treasuryEvents, async (event) => {
    const snapshots = event.name === 'ledger.journal.posted'
      ? monitor.applyJournal(event.payload as LedgerJournal)
      : [monitor.recordWithdrawalPressure(event.payload as WithdrawalRequest)];
    for (const snapshot of snapshots) {
      await bus.publish('treasury.snapshot.generated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.tenantId });
      snapshotsTotal.inc({ risk: snapshot.liquidityRisk });
      reserveRatio.set({ tenant: snapshot.tenantId, asset: snapshot.asset }, snapshot.reserveRatio);
    }
  }, async (error, event) => {
    logger.error('treasury poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('treasury-engine failed', { error });
  process.exit(1);
});
