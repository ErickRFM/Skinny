import 'dotenv/config';
import type { EventEnvelope, ForensicsReplayRequest } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import { ForensicsLedger } from './forensics-ledger';

const serviceName = 'audit-forensics';
const logger = createLogger(serviceName);
const recorded = counter('neon_audit_events_recorded_total', 'Audit events recorded', ['action']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 500 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.AUDIT_FORENSICS_METRICS_PORT ?? 9124));
  const ledger = new ForensicsLedger();
  await bus.consume(QUEUES.auditEvents, async (event: EventEnvelope) => {
    if (event.name === 'forensics.replay.requested') {
      const request = event.payload as ForensicsReplayRequest;
      logger.info('forensics replay requested', { replayId: request.replayId, events: ledger.replay(request.correlationId).length });
      return;
    }
    const audit = ledger.record(event);
    await bus.publish('audit.event.recorded', audit, { correlationId: event.correlationId, causationId: event.id, partitionKey: audit.tenantId });
    recorded.inc({ action: audit.action });
  }, async (error, event) => {
    logger.error('audit poison event', { error, eventId: event?.id });
  });
}

bootstrap().catch((error) => {
  logger.error('audit-forensics failed', { error });
  process.exit(1);
});
