import 'dotenv/config';
import type { CustodySigningRequest, FraudAlert, WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { WithdrawalStateMachine } from './withdrawal-state';

const serviceName = 'withdrawal-engine';
const logger = createLogger(serviceName);
const transitions = counter('neon_withdrawal_transitions_total', 'Withdrawal state transitions', ['status']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.WITHDRAWAL_ENGINE_METRICS_PORT ?? 9129));
  const machine = new WithdrawalStateMachine();

  await bus.consume<WithdrawalRequest | FraudAlert | CustodySigningRequest>(QUEUES.withdrawalEvents, async (event) => {
    if (event.name === 'withdrawal.requested') {
      const result = machine.request(event.payload as WithdrawalRequest);
      await bus.publish('wallet.hold.placed', result.hold, { correlationId: event.correlationId, causationId: event.id, partitionKey: result.hold.walletId });
      transitions.inc({ status: result.request.status });
      if (result.autoApprove) {
        const approved = machine.approve(result.request.withdrawalId);
        await bus.publish('withdrawal.approved', approved, { correlationId: event.correlationId, causationId: event.id, partitionKey: approved.tenantId });
        transitions.inc({ status: approved.status });
      }
      return;
    }

    if (event.name === 'fraud.alert.triggered') {
      const flagged = machine.flag(event.payload as FraudAlert);
      if (flagged.request) {
        await bus.publish('withdrawal.flagged', flagged.request, { correlationId: event.correlationId, causationId: event.id, partitionKey: flagged.request.tenantId });
        transitions.inc({ status: flagged.request.status });
      }
      if (flagged.releasedHold) {
        await bus.publish('wallet.hold.released', flagged.releasedHold, { correlationId: event.correlationId, causationId: event.id, partitionKey: flagged.releasedHold.walletId });
      }
      return;
    }

    if (event.name === 'custody.signing.completed') {
      const processing = machine.processingFromSigning(event.payload as CustodySigningRequest);
      if (processing) {
        await bus.publish('withdrawal.processing', processing, { correlationId: event.correlationId, causationId: event.id, partitionKey: processing.tenantId });
        transitions.inc({ status: processing.status });
      }
    }
  }, async (error, event) => {
    logger.error('withdrawal poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('withdrawal-engine failed', { error });
  process.exit(1);
});
