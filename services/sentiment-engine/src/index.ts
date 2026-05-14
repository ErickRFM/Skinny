import 'dotenv/config';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { SentimentScore } from '@neon-ai/contracts';
import { WeightedSentimentAnalyzer, mockDocuments } from './sentiment-analyzer';

const serviceName = 'sentiment-engine';
const logger = createLogger(serviceName);
const published = counter('neon_sentiment_updates_total', 'Sentiment updates published', ['symbol']);
const manipulationGauge = gauge('neon_sentiment_manipulation_risk', 'Manipulation risk by symbol', ['symbol']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.SENTIMENT_ENGINE_METRICS_PORT ?? 9108));
  const analyzer = new WeightedSentimentAnalyzer();

  const publish = async (symbol: string, correlationId?: string, causationId?: string) => {
    const score: SentimentScore = analyzer.analyze(symbol, mockDocuments(symbol));
    manipulationGauge.set({ symbol }, score.manipulationRisk);
    published.inc({ symbol });
    await bus.publish('sentiment.updated', score, { correlationId, causationId, partitionKey: symbol });
  };

  for (const symbol of (process.env.MARKET_SYMBOLS ?? 'BTC/USDT,ETH/USDT,SOL/USDT').split(',')) {
    setInterval(() => publish(symbol.trim()).catch((error) => logger.error('scheduled sentiment failed', { error })), 20_000);
  }

  await bus.consume(QUEUES.sentimentInputs, async (event) => {
    const payload = event.payload as { symbol?: string };
    if (payload.symbol) await publish(payload.symbol, event.correlationId, event.id);
  }, async (error, event) => {
    logger.error('sentiment poison event', { error, eventId: event?.id });
  });

  logger.info('sentiment engine active');
}

bootstrap().catch((error) => {
  logger.error('sentiment-engine failed', { error });
  process.exit(1);
});
