import 'dotenv/config';
import type { QuantSnapshot, SentimentScore } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { MarketRegimeDetector } from './regime-detector';

const serviceName = 'market-regime-engine';
const logger = createLogger(serviceName);
const regimes = counter('neon_market_regimes_total', 'Detected market regimes', ['regime']);
const confidenceGauge = gauge('neon_market_regime_confidence', 'Regime confidence', ['symbol']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.MARKET_REGIME_METRICS_PORT ?? 9112));
  const detector = new MarketRegimeDetector();

  await bus.consume<QuantSnapshot | SentimentScore>(QUEUES.regimeQuant, async (event) => {
    const payload = event.payload as QuantSnapshot | SentimentScore;
    if ('weightedScore' in payload) {
      detector.ingestSentiment(payload);
      return;
    }
    const regime = detector.detect(payload);
    await bus.publish('regime.changed', regime, { correlationId: event.correlationId, causationId: event.id, partitionKey: regime.symbol });
    regimes.inc({ regime: regime.regime });
    confidenceGauge.set({ symbol: regime.symbol }, regime.confidence);
  }, async (error, event) => {
    logger.error('regime poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('market-regime-engine failed', { error });
  process.exit(1);
});
