import amqp, { Channel, ChannelModel, ConsumeMessage } from 'amqplib';
import type { EventEnvelope, EventName } from '@neon-ai/contracts';
import { randomUUID } from 'crypto';
import { EXCHANGES, assertTopology } from './topology';

export interface EventBusOptions {
  url: string;
  serviceName: string;
  prefetch?: number;
  connectRetries?: number;
}

export interface PublishOptions {
  exchange?: string;
  routingKey?: string;
  correlationId?: string;
  causationId?: string;
  partitionKey?: string;
}

export class MemoryIdempotencyStore {
  private readonly seen = new Map<string, number>();

  constructor(private readonly ttlMs = 10 * 60_000) {}

  has(id: string) {
    this.gc();
    return this.seen.has(id);
  }

  mark(id: string) {
    this.seen.set(id, Date.now() + this.ttlMs);
  }

  private gc() {
    const now = Date.now();
    for (const [id, expiresAt] of this.seen.entries()) {
      if (expiresAt <= now) this.seen.delete(id);
    }
  }
}

export class RabbitEventBus {
  private connection?: ChannelModel;
  private channel?: Channel;
  private readonly processed = new MemoryIdempotencyStore();

  constructor(private readonly options: EventBusOptions) {}

  async connect() {
    const maxAttempts = this.options.connectRetries ?? 30;
    let attempt = 0;
    while (true) {
      try {
        this.connection = await amqp.connect(this.options.url);
        this.channel = await this.connection.createChannel();
        await this.channel.prefetch(this.options.prefetch ?? 50);
        await assertTopology(this.channel);
        return;
      } catch (error) {
        attempt += 1;
        if (attempt >= maxAttempts) throw error;
        await delay(Math.min(30_000, 500 * 2 ** attempt));
      }
    }
  }

  async close() {
    await this.channel?.close();
    await this.connection?.close();
  }

  async publish<TPayload>(
    name: EventName,
    payload: TPayload,
    options: PublishOptions = {}
  ): Promise<EventEnvelope<TPayload>> {
    const envelope: EventEnvelope<TPayload> = {
      id: randomUUID(),
      name,
      version: 1,
      source: this.options.serviceName,
      correlationId: options.correlationId ?? randomUUID(),
      causationId: options.causationId,
      partitionKey: options.partitionKey ?? inferPartitionKey(payload),
      occurredAt: new Date().toISOString(),
      payload
    };

    const channel = this.getChannel();
    const exchange = options.exchange ?? EXCHANGES.events;
    const routingKey = options.routingKey ?? name;
    channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(envelope)), {
      contentType: 'application/json',
      persistent: true,
      messageId: envelope.id,
      correlationId: envelope.correlationId,
      timestamp: Date.now()
    });
    return envelope;
  }

  async consume<TPayload>(
    queue: string,
    handler: (event: EventEnvelope<TPayload>, raw: ConsumeMessage) => Promise<void>,
    onPoison?: (error: unknown, event?: EventEnvelope<TPayload>) => Promise<void>
  ) {
    const channel = this.getChannel();
    await channel.consume(queue, async (message) => {
      if (!message) return;
      let event: EventEnvelope<TPayload> | undefined;
      try {
        event = JSON.parse(message.content.toString()) as EventEnvelope<TPayload>;
        if (this.processed.has(event.id)) {
          channel.ack(message);
          return;
        }
        await handler(event, message);
        this.processed.mark(event.id);
        channel.ack(message);
      } catch (error) {
        await onPoison?.(error, event);
        const retryCount = Number(message.properties.headers?.['x-retry-count'] ?? 0);
        if (retryCount < 3) {
          channel.sendToQueue(queue, message.content, {
            contentType: message.properties.contentType,
            persistent: true,
            messageId: message.properties.messageId,
            correlationId: message.properties.correlationId,
            timestamp: Date.now(),
            headers: {
              ...message.properties.headers,
              'x-retry-count': retryCount + 1
            }
          });
          channel.ack(message);
          return;
        }
        channel.nack(message, false, false);
      }
    });
  }

  private getChannel() {
    if (!this.channel) throw new Error('RabbitEventBus is not connected');
    return this.channel;
  }
}

function inferPartitionKey(payload: unknown): string {
  if (payload && typeof payload === 'object' && 'symbol' in payload) {
    return String((payload as { symbol: unknown }).symbol);
  }
  return 'system';
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
