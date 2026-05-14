import crypto from 'crypto';
import type { AuditEvent, EventEnvelope } from '@neon-ai/contracts';

export class ForensicsLedger {
  private readonly events: AuditEvent[] = [];

  record(event: EventEnvelope): AuditEvent {
    const audit: AuditEvent = {
      tenantId: tenantFrom(event),
      auditId: crypto.randomUUID(),
      actorId: event.source,
      action: event.name,
      resource: event.partitionKey,
      lineage: [event.causationId, event.correlationId, event.id].filter(Boolean) as string[],
      occurredAt: event.occurredAt,
      metadata: { signature: signEvent(event), version: event.version }
    };
    this.events.push(audit);
    return audit;
  }

  replay(correlationId: string) {
    return this.events.filter((event) => event.lineage.includes(correlationId));
  }
}

export function signEvent(event: EventEnvelope) {
  const secret = process.env.INTERNAL_EVENT_SIGNING_SECRET ?? 'dev-event-signing-secret';
  return crypto.createHmac('sha256', secret).update(JSON.stringify({ id: event.id, name: event.name, payload: event.payload })).digest('hex');
}

function tenantFrom(event: EventEnvelope) {
  const payload = event.payload as { tenantId?: string };
  return payload?.tenantId ?? 'demo-tenant';
}
