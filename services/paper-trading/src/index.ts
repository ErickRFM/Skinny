import 'dotenv/config';
import type { TradingSignal } from '@neon-ai/contracts';
import { QUEUES, RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { PaperTradingSimulator } from './simulator';

const serviceName = 'paper-trading';
const logger = createLogger(serviceName);
const trades = counter('neon_paper_trades_total', 'Paper trades executed', ['side']);
const equityGauge = gauge('neon_paper_equity', 'Paper account equity');

async function bootstrap() {
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 50
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.PAPER_TRADING_METRICS_PORT ?? 9104));

  const simulator = new PaperTradingSimulator();

  await bus.consume<TradingSignal>(QUEUES.paperSignals, async (event) => {
    const { trade, portfolio } = simulator.executeSignal(event.payload);
    equityGauge.set(portfolio.equity);

    if (trade) {
      await bus.publish('trade.executed', trade, {
        correlationId: event.correlationId,
        causationId: event.id,
        partitionKey: trade.symbol
      });
      trades.inc({ side: trade.side });
    }

    await bus.publish('portfolio.updated', portfolio, {
      correlationId: event.correlationId,
      causationId: event.id,
      partitionKey: portfolio.accountId
    });
  }, async (error, event) => {
    logger.error('paper trading poison event', { error, eventId: event?.id });
  });

  logger.info('paper trading engine consuming signals');
}

bootstrap().catch((error) => {
  logger.error('paper-trading failed', { error });
  process.exit(1);
});
