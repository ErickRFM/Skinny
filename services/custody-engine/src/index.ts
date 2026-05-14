import 'dotenv/config';
import type { CustodySigningRequest, WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { CustodyPolicy } from './custody-policy';

const serviceName = 'custody-engine';
const logger = createLogger(serviceName);
const signing = counter('neon_custody_signing_requests_total', 'Custody signing transitions', ['status', 'tier']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.CUSTODY_ENGINE_METRICS_PORT ?? 9130));
  const policy = new CustodyPolicy();
  const liveSigningEnabled = process.env.CUSTODY_SIGNING_LIVE_ENABLED === 'true';

  await bus.consume<WithdrawalRequest | CustodySigningRequest>(QUEUES.custodyEvents, async (event) => {
    if (event.name === 'withdrawal.approved') {
      const request = policy.requestForWithdrawal(event.payload as WithdrawalRequest);
      await bus.publish('custody.signing.requested', request, { correlationId: event.correlationId, causationId: event.id, partitionKey: request.tenantId });
      signing.inc({ status: request.status, tier: request.walletTier });
      return;
    }
    if (event.name === 'custody.signing.requested') {
      const signed = policy.sign(event.payload as CustodySigningRequest, liveSigningEnabled);
      await bus.publish('custody.signing.completed', signed, { correlationId: event.correlationId, causationId: event.id, partitionKey: signed.tenantId });
      signing.inc({ status: signed.status, tier: signed.walletTier });
    }
  }, async (error, event) => {
    logger.error('custody poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('custody-engine failed', { error });
  process.exit(1);
});
