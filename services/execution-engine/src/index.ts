import 'dotenv/config';
import type { EnsembleDecision, ExecutionOrderRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, histogram, startMetricsServer } from '@neon-ai/event-bus';
import { OrderGuard, simulateExecution } from './order-guard';

const serviceName = 'execution-engine';
const logger = createLogger(serviceName);
const reports = counter('neon_execution_reports_total', 'Execution reports by status', ['status']);
const latency = histogram('neon_execution_latency_ms', 'Execution latency', ['exchange'], [10, 25, 50, 100, 250, 500, 1000]);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.EXECUTION_ENGINE_METRICS_PORT ?? 9110));
  const guard = new OrderGuard();

  await bus.consume<EnsembleDecision | ExecutionOrderRequest>(QUEUES.executionOrders, async (event) => {
    const payload = event.payload as EnsembleDecision | ExecutionOrderRequest;
    const order = 'requestId' in payload ? payload : guard.toOrder(payload);
    if (!order) return;
    const validation = guard.validate(order);
    await bus.publish(validation.status === 'rejected' ? 'execution.order.rejected' : 'execution.order.validated', validation, { correlationId: event.correlationId, causationId: event.id, partitionKey: order.symbol });
    reports.inc({ status: validation.status });
    if (validation.status === 'rejected') return;
    const report = simulateExecution(order);
    await bus.publish(report.status === 'filled' ? 'execution.order.filled' : 'execution.order.submitted', report, { correlationId: event.correlationId, causationId: event.id, partitionKey: order.symbol });
    if (report.latencyMs) latency.observe({ exchange: report.exchange }, report.latencyMs);
    reports.inc({ status: report.status });
  }, async (error, event) => {
    logger.error('execution poison event', { error, eventId: event?.id });
  });

  logger.info('execution engine armed in protected mode');
}

bootstrap().catch((error) => {
  logger.error('execution-engine failed', { error });
  process.exit(1);
});
