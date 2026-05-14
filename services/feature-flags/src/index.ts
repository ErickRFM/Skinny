import 'dotenv/config';
import http from 'http';
import { RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { FeatureFlagStore } from './flag-store';

const serviceName = 'feature-flags';
const logger = createLogger(serviceName);
const updates = counter('neon_feature_flag_updates_total', 'Feature flag updates published', ['flag']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.FEATURE_FLAGS_METRICS_PORT ?? 9114));
  const store = new FeatureFlagStore();

  for (const flag of store.list()) {
    await bus.publish('feature.flag.updated', flag, { partitionKey: flag.key });
    updates.inc({ flag: flag.key });
  }

  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/health') return res.end(JSON.stringify({ status: 'ok' }));
    if (req.url === '/flags') return res.end(JSON.stringify(store.list()));
    const match = req.url?.match(/^\/flags\/([a-z0-9-]+)/);
    if (match) return res.end(JSON.stringify(store.get(match[1]) ?? null));
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'not_found' }));
  });
  server.listen(Number(process.env.FEATURE_FLAGS_PORT ?? 3014), () => logger.info('feature flags http endpoint listening'));
}

bootstrap().catch((error) => {
  logger.error('feature-flags failed', { error });
  process.exit(1);
});
