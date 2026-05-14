import { normalizeMarketEvent } from './normalizer';

describe('normalizeMarketEvent', () => {
  it('normalizes Binance ticker payloads into the internal market event shape', () => {
    const normalized = normalizeMarketEvent({
      exchange: 'binance',
      type: 'ticker',
      symbol: 'BTC/USDT',
      receivedAt: new Date().toISOString(),
      raw: { c: '68100.10', v: '9821.2', E: 1710000000, b: '68099', a: '68101' }
    }, 'source-1');

    expect(normalized).toMatchObject({
      exchange: 'binance',
      symbol: 'BTC/USDT',
      price: 68100.1,
      volume: 9821.2,
      type: 'ticker',
      sourceEventId: 'source-1'
    });
  });

  it('rejects corrupt prices', () => {
    const normalized = normalizeMarketEvent({
      exchange: 'binance',
      type: 'ticker',
      symbol: 'BTC/USDT',
      receivedAt: new Date().toISOString(),
      raw: { c: '-1', v: '1', E: 1710000000 }
    });

    expect(normalized).toBeNull();
  });
});
