import { OrderGuard } from './order-guard';

describe('OrderGuard', () => {
  it('rejects orders while kill switch is enabled', () => {
    process.env.EXECUTION_KILL_SWITCH = 'true';
    const guard = new OrderGuard();
    const order = guard.toOrder({ symbol: 'BTC/USDT', action: 'buy', confidence: 0.82, risk: 'moderate', modelScores: [], rationale: [], timestamp: Date.now() })!;
    expect(guard.validate(order).status).toBe('rejected');
  });
});
