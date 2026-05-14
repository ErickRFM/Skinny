import 'dotenv/config';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import type { EventEnvelope } from '@neon-ai/contracts';

const serviceName = 'monitoring';
const logger = createLogger(serviceName);
const throughput = counter('neon_event_throughput_total', 'Events observed by monitoring service', ['event']);
const latestConfidence = gauge('neon_latest_signal_confidence', 'Latest signal confidence observed', ['symbol']);

async function bootstrap() {
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 1000
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.MONITORING_METRICS_PORT ?? 9106));

  await bus.consume(QUEUES.monitoringEvents, async (event: EventEnvelope) => {
    throughput.inc({ event: event.name });
    if (event.name === 'signal.generated' && event.payload && typeof event.payload === 'object') {
      const payload = event.payload as { symbol?: string; confidence?: number };
      if (payload.symbol && typeof payload.confidence === 'number') {
        latestConfidence.set({ symbol: payload.symbol }, payload.confidence);
      }
    }
  }, async (error, event) => {
    logger.error('monitoring poison event', { error, eventId: event?.id });
  });

  logger.info('monitoring service consuming event stream');
}

bootstrap().catch((error) => {
  logger.error('monitoring failed', { error });
  process.exit(1);
});
