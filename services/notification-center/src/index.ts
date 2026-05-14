import 'dotenv/config';
import type { NotificationRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { NotificationRouter } from './notification-router';

const serviceName = 'notification-center';
const logger = createLogger(serviceName);
const dispatched = counter('neon_notifications_dispatched_total', 'Notifications dispatched', ['channel']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 100 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.NOTIFICATION_CENTER_METRICS_PORT ?? 9122));
  const router = new NotificationRouter();

  await bus.consume<NotificationRequest>(QUEUES.notificationEvents, async (event) => {
    const request = event.name === 'notification.requested'
      ? event.payload
      : { tenantId: 'demo-tenant', severity: 'info', title: event.name, body: 'Realtime platform update', channels: ['websocket'], dedupeKey: event.id } as NotificationRequest;
    for (const delivery of router.route(request)) {
      await bus.publish('notification.dispatched', delivery, { correlationId: event.correlationId, causationId: event.id, partitionKey: delivery.tenantId });
      dispatched.inc({ channel: delivery.channel });
    }
  }, async (error, event) => {
    logger.error('notification poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('notification-center failed', { error });
  process.exit(1);
});
