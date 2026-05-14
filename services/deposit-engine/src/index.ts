import 'dotenv/config';
import type { DepositIntent } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { DepositProcessor } from './deposit-processor';

const serviceName = 'deposit-engine';
const logger = createLogger(serviceName);
const confirmed = counter('neon_deposits_confirmed_total', 'Deposits confirmed', ['rail']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.DEPOSIT_ENGINE_METRICS_PORT ?? 9128));
  const processor = new DepositProcessor();
  await bus.consume<DepositIntent>(QUEUES.depositEvents, async (event) => {
    const result = processor.confirm(event.payload);
    if (result.status === 'confirmed') {
      await bus.publish('deposit.confirmed', result, { correlationId: event.correlationId, causationId: event.id, partitionKey: result.tenantId });
      confirmed.inc({ rail: result.rail });
    }
  }, async (error, event) => {
    logger.error('deposit poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('deposit-engine failed', { error });
  process.exit(1);
});
