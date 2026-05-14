import 'dotenv/config';
import { randomUUID } from 'crypto';
import { CopilotInsight } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, histogram, startMetricsServer } from '@neon-ai/event-bus';
import { MarketContextBuilder } from './context-builder';
import { createCopilotProvider } from './openai-provider';

const serviceName = 'ai-copilot';
const logger = createLogger(serviceName);
const insights = counter('neon_copilot_insights_total', 'Copilot insights generated', ['severity']);
const inferenceLatency = histogram('neon_copilot_inference_latency_ms', 'AI copilot inference latency', ['provider'], [50, 100, 250, 500, 1000, 2500, 5000]);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName, prefetch: 50 });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.AI_COPILOT_METRICS_PORT ?? 9107));
  const builder = new MarketContextBuilder();
  const provider = createCopilotProvider();

  await bus.consume(QUEUES.copilotContext, async (event) => {
    builder.ingest(event);
    const context = builder.build();
    const start = Date.now();
    const narrative = await provider.complete(`Context: ${context.summary}. Tone: ${context.riskTone}. Explain what matters and why.`);
    inferenceLatency.observe({ provider: process.env.AI_COPILOT_PROVIDER ?? 'mock' }, Date.now() - start);
    const insight: CopilotInsight = {
      id: randomUUID(),
      symbol: context.symbol,
      severity: context.riskTone === 'danger' ? 'critical' : context.riskTone === 'caution' ? 'warning' : 'info',
      title: context.symbol ? `AI insight ${context.symbol}` : 'AI market insight',
      narrative,
      confidence: context.riskTone === 'danger' ? 0.78 : 0.68,
      citations: context.citations,
      generatedAt: new Date().toISOString()
    };
    await bus.publish('copilot.insight.generated', insight, { correlationId: event.correlationId, causationId: event.id, partitionKey: context.symbol ?? 'global' });
    insights.inc({ severity: insight.severity });
  }, async (error, event) => {
    logger.error('copilot poison event', { error, eventId: event?.id });
  });

  logger.info('ai copilot consuming market context');
}

bootstrap().catch((error) => {
  logger.error('ai-copilot failed', { error });
  process.exit(1);
});
