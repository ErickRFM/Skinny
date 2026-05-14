import 'dotenv/config';
import type { NormalizedMarketEvent } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { SignalCircuitBreaker } from './circuit-breaker';
import { MultiFactorSignalEngine } from './signal-aggregator';

const serviceName = 'signal-engine';
const logger = createLogger(serviceName);
const generated = counter('neon_signals_generated_total', 'Trading signals generated', ['signal', 'risk']);
const confidenceGauge = gauge('neon_ai_signal_confidence', 'Latest AI signal confidence', ['symbol']);

async function bootstrap() {
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 100
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.SIGNAL_ENGINE_METRICS_PORT ?? 9103));

  const engine = new MultiFactorSignalEngine();
  const breaker = new SignalCircuitBreaker();

  await bus.consume<NormalizedMarketEvent>(QUEUES.signalMarket, async (event) => {
    const signal = engine.ingest(event.payload);
    if (!signal) return;

    const alert = breaker.evaluate(signal);
    if (alert) {
      await bus.publish('risk.alert.triggered', alert, {
        correlationId: event.correlationId,
        causationId: event.id,
        partitionKey: alert.symbol ?? 'risk'
      });
      if (alert.action === 'halt_signals' || alert.action === 'pause_trading') return;
    }

    await bus.publish('signal.generated', signal, {
      correlationId: event.correlationId,
      causationId: event.id,
      partitionKey: signal.symbol
    });
    confidenceGauge.set({ symbol: signal.symbol }, signal.confidence);
    generated.inc({ signal: signal.signal, risk: signal.risk });
  }, async (error, event) => {
    logger.error('signal engine poison event', { error, eventId: event?.id });
  });

  logger.info('signal engine consuming normalized market events');
}

bootstrap().catch((error) => {
  logger.error('signal-engine failed', { error });
  process.exit(1);
});
