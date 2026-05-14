import 'dotenv/config';
import { RabbitEventBus } from './rabbit';
import { createLogger } from './logger';
import { startMetricsServer } from './metrics';

export * from './rabbit';
export * from './topology';
export * from './logger';
export * from './metrics';

if (require.main === module) {
  const logger = createLogger('event-bus');
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName: 'event-bus'
  });

  bus.connect()
    .then(() => {
      startMetricsServer('event-bus', Number(process.env.EVENT_BUS_METRICS_PORT ?? 9100));
      logger.info('RabbitMQ topology asserted and metrics endpoint started');
    })
    .catch((error) => {
      logger.error('event-bus failed to start', { error });
      process.exit(1);
    });
}
