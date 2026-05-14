import { MultiFactorSignalEngine } from './signal-aggregator';

describe('MultiFactorSignalEngine', () => {
  it('emits a probabilistic signal after enough market ticks', () => {
    const engine = new MultiFactorSignalEngine();
    let signal = null;

    for (let index = 0; index < 20; index++) {
      signal = engine.ingest({
        exchange: 'mock',
        symbol: 'BTC/USDT',
        price: 100 + index * 1.2,
        volume: 1000 + index,
        timestamp: Date.now() + index,
        type: 'ticker',
        bid: 99 + index,
        ask: 101 + index
      });
    }

    expect(signal).not.toBeNull();
    expect(signal?.confidence).toBeGreaterThan(0.35);
    expect(signal?.factors).toHaveProperty('rsi');
  });
});
