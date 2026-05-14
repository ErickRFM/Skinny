import { QuantCalculator } from './quant-calculator';

describe('QuantCalculator', () => {
  it('creates quant snapshots and ensemble decisions from market history', () => {
    const calculator = new QuantCalculator();
    let snapshot = null;
    for (let index = 0; index < 12; index++) {
      snapshot = calculator.ingestMarket({
        exchange: 'mock',
        symbol: 'BTC/USDT',
        price: 100 + index,
        volume: 1000 + index * 20,
        timestamp: Date.now() + index,
        type: 'ticker',
        bid: 99.9 + index,
        ask: 100.1 + index
      });
    }
    expect(snapshot).not.toBeNull();
    const decision = calculator.toDecision(snapshot!);
    expect(decision.modelScores.length).toBeGreaterThan(4);
    expect(decision.confidence).toBeGreaterThan(0.4);
  });
});
