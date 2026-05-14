import 'dotenv/config';
import type { DepositIntent, WithdrawalRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { AppendOnlyLedger, depositJournal, withdrawalJournal } from './ledger';

const serviceName = 'ledger-core';
const logger = createLogger(serviceName);
const journals = counter('neon_ledger_journals_posted_total', 'Ledger journals posted', ['type']);
const entries = counter('neon_ledger_entries_created_total', 'Ledger entries created', ['asset', 'direction']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.LEDGER_CORE_METRICS_PORT ?? 9125));
  const ledger = new AppendOnlyLedger();

  await bus.consume<DepositIntent | WithdrawalRequest>(QUEUES.ledgerCommands, async (event) => {
    const payload = event.payload as DepositIntent | WithdrawalRequest;
    if (event.name !== 'deposit.confirmed' && event.name !== 'withdrawal.approved') return;
    const journal = event.name === 'deposit.confirmed'
      ? ledger.post(depositJournal(payload.tenantId, payload.userId, payload.asset, payload.amount, (payload as DepositIntent).externalRef))
      : ledger.post(withdrawalJournal(payload.tenantId, payload.userId, payload.asset, payload.amount, (payload as WithdrawalRequest).withdrawalId));
    await bus.publish('ledger.journal.posted', journal, { correlationId: event.correlationId, causationId: event.id, partitionKey: journal.tenantId });
    journals.inc({ type: event.name });
    for (const entry of journal.entries) {
      await bus.publish('ledger.entry.created', entry, { correlationId: event.correlationId, causationId: event.id, partitionKey: entry.accountId });
      entries.inc({ asset: entry.asset, direction: entry.direction });
    }
  }, async (error, event) => {
    logger.error('ledger poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('ledger-core failed', { error });
  process.exit(1);
});
