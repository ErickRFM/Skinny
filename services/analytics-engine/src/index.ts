import 'dotenv/config';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { AnalyticsAggregator } from './analytics-aggregator';

const serviceName = 'analytics-engine';
const logger = createLogger(serviceName);
const snapshots = counter('neon_analytics_snapshots_total', 'Analytics snapshots generated');
const healthGauge = gauge('neon_portfolio_health', 'Portfolio health score', ['account']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.ANALYTICS_ENGINE_METRICS_PORT ?? 9113));
  const aggregator = new AnalyticsAggregator();

  await bus.consume(QUEUES.analyticsEvents, async (event) => {
    const snapshot = aggregator.ingest(event.payload);
    await bus.publish('analytics.snapshot.generated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.accountId });
    snapshots.inc();
    healthGauge.set({ account: snapshot.accountId }, snapshot.portfolioHealth);
  }, async (error, event) => {
    logger.error('analytics poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('analytics-engine failed', { error });
  process.exit(1);
});
