import { PaperTradingSimulator } from './simulator';

describe('PaperTradingSimulator', () => {
  it('executes confident paper buy signals with slippage and fees', () => {
    const simulator = new PaperTradingSimulator();
    const result = simulator.executeSignal({
      exchange: 'mock',
      symbol: 'BTC/USDT',
      signal: 'buy',
      confidence: 0.82,
      risk: 'moderate',
      reasons: ['test'],
      factors: {
        rsi: 0.2,
        macd: 0.2,
        ema: 0.2,
        volatility: 0.1,
        sentiment: 0.1,
        aiPrediction: 0.2,
        orderbookImbalance: 0.1,
        momentum: 0.2
      },
      timestamp: Date.now()
    });

    expect(result.trade).not.toBeNull();
    expect(result.trade?.fee).toBeGreaterThan(0);
    expect(result.portfolio.equity).toBeGreaterThan(0);
  });
});
