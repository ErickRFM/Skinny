import 'dotenv/config';
import type { BacktestResult, StrategyLicense } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { StrategyMarketplace } from './marketplace';

const serviceName = 'strategy-marketplace';
const logger = createLogger(serviceName);
const published = counter('neon_marketplace_strategies_published_total', 'Marketplace strategies published', ['verified']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.STRATEGY_MARKETPLACE_METRICS_PORT ?? 9118));
  const marketplace = new StrategyMarketplace();

  await bus.consume<BacktestResult | StrategyLicense>(QUEUES.marketplaceEvents, async (event) => {
    if (event.name === 'strategy.backtest.completed') {
      const strategy = marketplace.publishFromBacktest('demo-tenant', 'creator-quant', event.payload as BacktestResult);
      await bus.publish('marketplace.strategy.published', strategy, { correlationId: event.correlationId, causationId: event.id, partitionKey: strategy.tenantId });
      published.inc({ verified: String(strategy.verified) });
    }
  }, async (error, event) => {
    logger.error('marketplace poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('strategy-marketplace failed', { error });
  process.exit(1);
});
