import 'dotenv/config';
import { RabbitEventBus, counter, createLogger, gauge, startMetricsServer } from '@neon-ai/event-bus';
import { StrategyBacktester, defaultStrategy } from './backtester';

const serviceName = 'strategy-lab';
const logger = createLogger(serviceName);
const backtests = counter('neon_strategy_backtests_total', 'Strategy backtests completed', ['strategy']);
const sharpeGauge = gauge('neon_strategy_sharpe', 'Latest strategy sharpe', ['strategy']);

async function bootstrap() {
  const bus = new RabbitEventBus({ url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672', serviceName });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.STRATEGY_LAB_METRICS_PORT ?? 9111));
  const backtester = new StrategyBacktester();

  const run = async () => {
    const result = backtester.run(defaultStrategy);
    await bus.publish('strategy.backtest.completed', result, { partitionKey: result.strategyId });
    backtests.inc({ strategy: result.strategyId });
    sharpeGauge.set({ strategy: result.strategyId }, result.sharpe);
  };
  await run();
  setInterval(() => run().catch((error) => logger.error('scheduled backtest failed', { error })), 60_000);
  logger.info('strategy lab active');
}

bootstrap().catch((error) => {
  logger.error('strategy-lab failed', { error });
  process.exit(1);
});
