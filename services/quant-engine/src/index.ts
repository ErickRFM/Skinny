import 'dotenv/config';
import type { NormalizedMarketEvent, SentimentScore } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { QuantCalculator } from './quant-calculator';

const serviceName = 'quant-engine';
const logger = createLogger(serviceName);
const snapshots = counter('neon_quant_snapshots_total', 'Quant snapshots generated', ['symbol']);
const decisions = counter('neon_ensemble_decisions_total', 'Ensemble decisions generated', ['action']);
const liquidityGauge = gauge('neon_quant_liquidity_score', 'Liquidity score', ['symbol']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 200 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.QUANT_ENGINE_METRICS_PORT ?? 9109));
  const calculator = new QuantCalculator();

  await bus.consume<NormalizedMarketEvent | SentimentScore>(QUEUES.quantMarket, async (event) => {
    const payload = event.payload as NormalizedMarketEvent | SentimentScore;
    const snapshot = 'weightedScore' in payload ? calculator.ingestSentiment(payload) : calculator.ingestMarket(payload);
    if (!snapshot) return;
    const decision = calculator.toDecision(snapshot);
    await bus.publish('quant.snapshot.generated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.symbol });
    await bus.publish('ensemble.decision.generated', decision, { correlationId: event.correlationId, causationId: event.id, partitionKey: decision.symbol });
    liquidityGauge.set({ symbol: snapshot.symbol }, snapshot.liquidityScore);
    snapshots.inc({ symbol: snapshot.symbol });
    decisions.inc({ action: decision.action });
  }, async (error, event) => {
    logger.error('quant poison event', { error, eventId: event?.id });
  });

  logger.info('quant engine consuming market and sentiment stream');
}

bootstrap().catch((error) => {
  logger.error('quant-engine failed', { error });
  process.exit(1);
});
