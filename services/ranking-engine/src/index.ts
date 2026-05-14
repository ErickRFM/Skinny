import 'dotenv/config';
import type { MarketplaceStrategy } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { RiskAdjustedRanker } from './ranker';

const serviceName = 'ranking-engine';
const logger = createLogger(serviceName);
const updates = counter('neon_rankings_updated_total', 'Ranking updates');
const topScore = gauge('neon_ranking_top_score', 'Top ranking score');

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.RANKING_ENGINE_METRICS_PORT ?? 9121));
  const ranker = new RiskAdjustedRanker();
  const strategies: MarketplaceStrategy[] = [];

  await bus.consume<MarketplaceStrategy>(QUEUES.rankingEvents, async (event) => {
    if (event.name === 'marketplace.strategy.published') strategies.push(event.payload);
    const rankings = ranker.rankStrategies(strategies);
    if (rankings[0]) {
      await bus.publish('ranking.updated', rankings[0], { correlationId: event.correlationId, causationId: event.id, partitionKey: rankings[0].tenantId });
      topScore.set(rankings[0].score);
      updates.inc();
    }
  }, async (error, event) => {
    logger.error('ranking poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('ranking-engine failed', { error });
  process.exit(1);
});
