import 'dotenv/config';
import type { WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { PaymentRailRouter } from './payment-rail-router';

const serviceName = 'payment-rails';
const logger = createLogger(serviceName);
const dispatches = counter('neon_payment_rail_dispatches_total', 'Payment rail dispatches', ['rail', 'status']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.PAYMENT_RAILS_METRICS_PORT ?? 9131));
  const router = new PaymentRailRouter();
  const livePaymentsEnabled = process.env.PAYMENT_RAILS_LIVE_ENABLED === 'true';

  await bus.consume<WithdrawalRequest>(QUEUES.paymentRailEvents, async (event) => {
    if (event.name !== 'withdrawal.processing') return;
    const { withdrawal, dispatch } = router.dispatchWithdrawal(event.payload, livePaymentsEnabled);
    dispatches.inc({ rail: dispatch.rail, status: dispatch.status });
    if (dispatch.status !== 'duplicate') {
      await bus.publish('withdrawal.completed', withdrawal, { correlationId: event.correlationId, causationId: event.id, partitionKey: withdrawal.tenantId });
    }
  }, async (error, event) => {
    logger.error('payment rail poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('payment-rails failed', { error });
  process.exit(1);
});
