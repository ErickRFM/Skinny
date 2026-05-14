import 'dotenv/config';
import type { WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { FraudScorer } from './fraud-scorer';

const serviceName = 'fraud-engine';
const logger = createLogger(serviceName);
const alerts = counter('neon_fraud_alerts_total', 'Fraud alerts generated', ['action']);
const scoreGauge = gauge('neon_fraud_score', 'Latest fraud score', ['tenant']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.FRAUD_ENGINE_METRICS_PORT ?? 9127));
  const scorer = new FraudScorer();
  await bus.consume<WithdrawalRequest>(QUEUES.fraudEvents, async (event) => {
    if (event.name !== 'withdrawal.requested') return;
    const alert = scorer.scoreWithdrawal(event.payload);
    scoreGauge.set({ tenant: alert.tenantId }, alert.score);
    if (alert.action !== 'allow') {
      await bus.publish('fraud.alert.triggered', alert, { correlationId: event.correlationId, causationId: event.id, partitionKey: alert.tenantId });
      alerts.inc({ action: alert.action });
    }
  }, async (error, event) => {
    logger.error('fraud poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('fraud-engine failed', { error });
  process.exit(1);
});
