import { SettlementBatcher } from './settlement-batcher';

describe('SettlementBatcher', () => {
  it('creates completed batches with source references', () => {
    const batch = new SettlementBatcher().create('trade.executed', { tenantId: 'tenant-a', tradeId: 'trade-1' });
    expect(batch.type).toBe('trade');
    expect(batch.state).toBe('completed');
    expect(batch.settlementRefs).toEqual(['trade-1']);
  });
});
