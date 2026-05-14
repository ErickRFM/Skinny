import type { RawMarketEvent } from '@neon-ai/contracts';

export function startMockMarketFeed(symbols: string[], onEvent: (event: RawMarketEvent) => Promise<void>) {
  const prices = new Map(symbols.map((symbol, index) => [symbol, 50_000 / (index + 1)]));
  return setInterval(async () => {
    for (const symbol of symbols) {
      const last = prices.get(symbol) ?? 100;
      const drift = (Math.random() - 0.48) * last * 0.002;
      const price = Math.max(0.01, last + drift);
      prices.set(symbol, price);
      await onEvent({
        exchange: 'mock',
        type: 'ticker',
        symbol,
        receivedAt: new Date().toISOString(),
        raw: {
          s: symbol.replace('/', ''),
          c: price.toFixed(2),
          v: (1000 + Math.random() * 5000).toFixed(4),
          b: (price * 0.9998).toFixed(2),
          a: (price * 1.0002).toFixed(2),
          P: ((Math.random() - 0.5) * 4).toFixed(2),
          h: (price * 1.03).toFixed(2),
          l: (price * 0.97).toFixed(2),
          E: Date.now()
        }
      });
    }
  }, 1000);
}
