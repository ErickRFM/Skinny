import 'dotenv/config';
import type { LedgerJournal, WalletHold } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { WalletProjector } from './wallet-projector';

const serviceName = 'wallet-engine';
const logger = createLogger(serviceName);
const balanceUpdates = counter('neon_wallet_balance_updates_total', 'Wallet balance snapshots emitted', ['asset']);
const holds = counter('neon_wallet_holds_total', 'Wallet holds processed', ['status']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.WALLET_ENGINE_METRICS_PORT ?? 9126));
  const projector = new WalletProjector();

  await bus.consume<LedgerJournal | WalletHold>(QUEUES.walletEvents, async (event) => {
    if (event.name === 'ledger.journal.posted') {
      for (const snapshot of projector.applyJournal(event.payload as LedgerJournal)) {
        await bus.publish('wallet.balance.updated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.walletId });
        balanceUpdates.inc({ asset: snapshot.asset });
      }
      return;
    }
    const hold = event.payload as WalletHold;
    if (event.name === 'wallet.hold.placed') {
      const snapshot = projector.applyHold(hold);
      await bus.publish('wallet.balance.updated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.walletId });
    }
    if (event.name === 'wallet.hold.released') {
      const released = projector.releaseHold(hold.holdId);
      if (released) {
        const snapshot = projector.snapshot(released.tenantId, released.userId, released.asset);
        await bus.publish('wallet.balance.updated', snapshot, { correlationId: event.correlationId, causationId: event.id, partitionKey: snapshot.walletId });
      }
    }
    holds.inc({ status: hold.status });
  }, async (error, event) => {
    logger.error('wallet poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('wallet-engine failed', { error });
  process.exit(1);
});
