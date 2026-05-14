import 'dotenv/config';
import type { RawMarketEvent } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { normalizeMarketEvent } from './normalizer';

const serviceName = 'market-normalizer';
const logger = createLogger(serviceName);
const normalized = counter('neon_market_normalized_total', 'Normalized market events', ['type']);
const rejected = counter('neon_market_rejected_total', 'Rejected corrupt or duplicate market events', ['reason']);

async function bootstrap() {
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 250
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.MARKET_NORMALIZER_METRICS_PORT ?? 9102));

  await bus.consume<RawMarketEvent>(QUEUES.normalizerRaw, async (event) => {
    const payload = normalizeMarketEvent(event.payload, event.id);
    if (!payload) {
      rejected.inc({ reason: 'invalid_or_duplicate' });
      return;
    }

    await bus.publish('market.ticker.updated', payload, {
      correlationId: event.correlationId,
      causationId: event.id,
      partitionKey: `${payload.exchange}:${payload.symbol}`
    });
    normalized.inc({ type: payload.type });
  }, async (error, event) => {
    logger.error('normalizer poison event', { error, eventId: event?.id });
  });

  logger.info('market normalizer consuming raw market stream');
}

bootstrap().catch((error) => {
  logger.error('market-normalizer failed', { error });
  process.exit(1);
});
