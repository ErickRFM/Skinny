import 'dotenv/config';
import type { CopyFollow, PaperTradeExecuted } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { CopyAllocator, demoFollow } from './copy-allocator';

const serviceName = 'copy-trading';
const logger = createLogger(serviceName);
const mirrors = counter('neon_copy_mirror_requests_total', 'Copy mirror requests', ['dryRun']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.COPY_TRADING_METRICS_PORT ?? 9117));
  const allocator = new CopyAllocator();
  allocator.addFollow(demoFollow());

  await bus.consume<PaperTradeExecuted | CopyFollow>(QUEUES.copyTradingEvents, async (event) => {
    if (event.name === 'copy.follow.created') {
      allocator.addFollow(event.payload as CopyFollow);
      return;
    }
    const trade = event.payload as PaperTradeExecuted;
    const requests = allocator.mirror('leader-quant', trade);
    for (const request of requests) {
      await bus.publish('copy.mirror.requested', request, { correlationId: event.correlationId, causationId: event.id, partitionKey: request.tenantId });
      await bus.publish('copy.mirror.executed', { ...request, status: 'simulated' }, { correlationId: event.correlationId, causationId: event.id, partitionKey: request.tenantId });
      mirrors.inc({ dryRun: String(request.dryRun) });
    }
  }, async (error, event) => {
    logger.error('copy-trading poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('copy-trading failed', { error });
  process.exit(1);
});
