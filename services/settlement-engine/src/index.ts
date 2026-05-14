import 'dotenv/config';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { SettlementBatcher } from './settlement-batcher';

const serviceName = 'settlement-engine';
const logger = createLogger(serviceName);
const batches = counter('neon_settlement_batches_total', 'Settlement batches created', ['type', 'state']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.SETTLEMENT_ENGINE_METRICS_PORT ?? 9132));
  const batcher = new SettlementBatcher();

  await bus.consume<Record<string, unknown>>(QUEUES.settlementEvents, async (event) => {
    const batch = batcher.create(event.name, event.payload);
    await bus.publish('settlement.batch.created', batch, { correlationId: event.correlationId, causationId: event.id, partitionKey: batch.tenantId });
    await bus.publish('settlement.completed', batch, { correlationId: event.correlationId, causationId: event.id, partitionKey: batch.tenantId });
    batches.inc({ type: batch.type, state: batch.state });
  }, async (error, event) => {
    logger.error('settlement poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('settlement-engine failed', { error });
  process.exit(1);
});
