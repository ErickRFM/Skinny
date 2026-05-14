import 'dotenv/config';
import http from 'http';
import { RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { ApiKeyGuard } from './api-key-guard';

const serviceName = 'public-api';
const logger = createLogger(serviceName);
const requests = counter('neon_public_api_requests_total', 'Public API requests', ['scope', 'status']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.PUBLIC_API_METRICS_PORT ?? 9119));
  const guard = new ApiKeyGuard();
  const demo = guard.issue('demo-tenant', 'demo-sdk', ['market:read', 'signals:read', 'analytics:read'], 600);
  logger.info('demo public api key issued', { keyId: demo.keyId });

  const server = http.createServer((req, res) => {
    const scope = req.url?.startsWith('/signals') ? 'signals:read' : req.url?.startsWith('/analytics') ? 'analytics:read' : 'market:read';
    const auth = guard.authorize(req.headers.authorization?.replace('Bearer ', ''), scope);
    requests.inc({ scope, status: auth.ok ? 'ok' : String(auth.reason) });
    if (!auth.ok) {
      res.statusCode = 401;
      res.end(JSON.stringify({ error: auth.reason }));
      return;
    }
    void bus.publish('billing.usage.metered', { tenantId: auth.key!.tenantId, metric: 'api_call', quantity: 1, unitCostUsd: 0.0002, occurredAt: new Date().toISOString() }, { partitionKey: auth.key!.tenantId });
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ data: [], scope, tenantId: auth.key!.tenantId }));
  });
  server.listen(Number(process.env.PUBLIC_API_PORT ?? 3020));
}

bootstrap().catch((error) => {
  logger.error('public-api failed', { error });
  process.exit(1);
});
