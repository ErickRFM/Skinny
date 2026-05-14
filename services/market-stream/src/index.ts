import 'dotenv/config';
import { EXCHANGES, ROUTING, RabbitEventBus, counter, createLogger, startMetricsServer } from '@neon-ai/event-bus';
import type { RawMarketEvent } from '@neon-ai/contracts';
import { BinanceTickerStream } from './adapters/binance-ws';
import { startMockMarketFeed } from './mock-feed';

const serviceName = 'market-stream';
const logger = createLogger(serviceName);
const published = counter('neon_market_stream_events_total', 'Raw market events published', ['exchange', 'type']);
const disconnects = counter('neon_market_stream_disconnects_total', 'Exchange websocket disconnects', ['exchange']);

async function bootstrap() {
  const bus = new RabbitEventBus({
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    serviceName,
    prefetch: 100
  });
  await bus.connect();
  startMetricsServer(serviceName, Number(process.env.MARKET_STREAM_METRICS_PORT ?? 9101));

  const symbols = (process.env.MARKET_SYMBOLS ?? 'BTC/USDT,ETH/USDT,SOL/USDT')
    .split(',')
    .map((symbol) => symbol.trim())
    .filter(Boolean);

  const publishRaw = async (event: RawMarketEvent) => {
    await bus.publish(eventNameFor(event.type), event, {
      exchange: EXCHANGES.rawMarket,
      routingKey: eventNameFor(event.type),
      partitionKey: `${event.exchange}:${event.symbol}`
    });
    published.inc({ exchange: event.exchange, type: event.type });
  };

  if ((process.env.MARKET_STREAM_MODE ?? 'mock') === 'live') {
    new BinanceTickerStream(symbols, publishRaw, (reason) => {
      disconnects.inc({ exchange: 'binance' });
      logger.warn('exchange websocket disconnected', { reason });
    }).start();
    logger.info('live Binance websocket stream started', { symbols });
  } else {
    startMockMarketFeed(symbols, publishRaw);
    logger.info('mock market stream started', { symbols });
  }
}

function eventNameFor(type: RawMarketEvent['type']) {
  if (type === 'ticker') return ROUTING.rawTicker;
  if (type === 'orderbook') return ROUTING.rawOrderbook;
  if (type === 'candle') return ROUTING.rawCandle;
  if (type === 'trade') return ROUTING.rawTrade;
  return ROUTING.rawFunding;
}

bootstrap().catch((error) => {
  logger.error('market-stream failed', { error });
  process.exit(1);
});
