import 'dotenv/config';
import type { CopilotInsight, MarketplaceStrategy } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { ActivityFeed } from './activity-feed';

const serviceName = 'social-engine';
const logger = createLogger(serviceName);
const activities = counter('neon_social_activities_total', 'Social activities created', ['type']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.SOCIAL_ENGINE_METRICS_PORT ?? 9120));
  const feed = new ActivityFeed();
  await bus.consume<CopilotInsight | MarketplaceStrategy>(QUEUES.socialEvents, async (event) => {
    const activity = event.name === 'copilot.insight.generated'
      ? feed.fromInsight('demo-tenant', event.payload as CopilotInsight)
      : feed.fromStrategy(event.payload as MarketplaceStrategy);
    await bus.publish('social.activity.created', activity, { correlationId: event.correlationId, causationId: event.id, partitionKey: activity.tenantId });
    activities.inc({ type: activity.type });
  }, async (error, event) => {
    logger.error('social poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('social-engine failed', { error });
  process.exit(1);
});
