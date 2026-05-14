import express from 'express';
import client from 'prom-client';

export function startMetricsServer(service: string, port: number) {
  client.collectDefaultMetrics({ prefix: 'neon_' });
  const app = express();
  app.get('/health', (_req, res) => res.json({ service, status: 'ok' }));
  app.get('/metrics', async (_req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  });
  return app.listen(port);
}

export function counter(name: string, help: string, labelNames: string[] = []) {
  return new client.Counter({ name, help, labelNames });
}

export function gauge(name: string, help: string, labelNames: string[] = []) {
  return new client.Gauge({ name, help, labelNames });
}

export function histogram(name: string, help: string, labelNames: string[] = [], buckets?: number[]) {
  return new client.Histogram({ name, help, labelNames, buckets });
}
