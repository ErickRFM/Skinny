import 'dotenv/config';
import http from 'http';
import Redis from 'ioredis';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { EventEnvelope } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, histogram, startMetricsServer } from '@neon-ai/event-bus';

const serviceName = 'websocket-hub';
const logger = createLogger(serviceName);
const delivered = counter('neon_websocket_events_delivered_total', 'Events delivered to frontend', ['event']);
const connectedGauge = gauge('neon_websocket_connections', 'Active websocket connections');
const latency = histogram('neon_websocket_delivery_latency_ms', 'Delivery latency from event occurrence', ['event'], [5, 10, 25, 50, 100, 250, 500, 1000]);

async function bootstrap() {
  const port = Number(process.env.WEBSOCKET_HUB_PORT ?? 3001);
  const server = http.createServer();
  const io = new Server(server, {
    cors: { origin: true, credentials: true },
    transports: ['websocket', 'polling'],
    pingInterval: 20_000,
    pingTimeout: 10_000
  });

  const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
  const pubClient = new Redis(redisUrl);
  const subClient = pubClient.duplicate();
  io.adapter(createAdapter(pubClient, subClient));

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token ?? socket.handshake.headers.authorization;
    if (process.env.WEBSOCKET_AUTH_DISABLED === 'true' || token) return next();
    return next(new Error('websocket auth required'));
  });

  io.on('connection', (socket) => {
    connectedGauge.inc();
    socket.join('market:global');
    socket.join('portfolio:paper-main');
    socket.on('subscribe', (room: string) => {
      if (/^(market|symbol|portfolio|risk):[A-Za-z0-9/_:-]+$/.test(room)) socket.join(room);
    });
    socket.on('disconnect', () => connectedGauge.dec());
  });

  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 500
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.WEBSOCKET_HUB_METRICS_PORT ?? 9105));

  await bus.consume(QUEUES.websocketRealtime, async (event: EventEnvelope) => {
    const symbol = payloadSymbol(event.payload);
    const rooms = ['market:global'];
    if (symbol) rooms.push(`symbol:${symbol}`);
    if (event.name === 'portfolio.updated') rooms.push('portfolio:paper-main');
    if (event.name === 'risk.alert.triggered') rooms.push('risk:global');
    if (event.name === 'copilot.insight.generated') rooms.push('ai:insights');
    if (event.name.startsWith('execution.order.')) rooms.push('execution:live');
    if (event.name === 'analytics.snapshot.generated') rooms.push('analytics:global');
    if (event.name.startsWith('social.')) rooms.push('social:global');
    if (event.name.startsWith('marketplace.')) rooms.push('marketplace:global');
    if (event.name.startsWith('copy.')) rooms.push('copy:global');
    if (event.name.startsWith('ranking.')) rooms.push('rankings:global');
    if (event.name.startsWith('notification.')) rooms.push('notifications:global');

    for (const room of rooms) {
      io.to(room).emit(event.name, event);
    }
    delivered.inc({ event: event.name });
    latency.observe({ event: event.name }, Date.now() - Date.parse(event.occurredAt));
  }, async (error, event) => {
    logger.error('websocket hub poison event', { error, eventId: event?.id });
  });

  server.listen(port, () => logger.info('websocket hub listening', { port }));
}

function payloadSymbol(payload: unknown): string | undefined {
  if (payload && typeof payload === 'object' && 'symbol' in payload) {
    return String((payload as { symbol: unknown }).symbol);
  }
  return undefined;
}

bootstrap().catch((error) => {
  logger.error('websocket-hub failed', { error });
  process.exit(1);
});
