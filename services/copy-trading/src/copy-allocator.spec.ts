import { CopyAllocator, demoFollow } from './copy-allocator';

describe('CopyAllocator', () => {
  it('caps follower allocation and marks dry-run by default', () => {
    const allocator = new CopyAllocator();
    allocator.addFollow(demoFollow());
    const requests = allocator.mirror('leader-quant', { tradeId: 't1', strategyId: 's', symbol: 'BTC/USDT', side: 'buy', quantity: 1, requestedPrice: 68000, executionPrice: 68000, slippage: 1, spread: 1, fee: 1, latencyMs: 10, timestamp: Date.now() });
    expect(requests[0].followerNotionalUsd).toBeLessThanOrEqual(500);
    expect(requests[0].dryRun).toBe(true);
  });
});
