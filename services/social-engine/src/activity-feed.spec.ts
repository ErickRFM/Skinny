import { ActivityFeed } from './activity-feed';

describe('ActivityFeed', () => {
  it('creates finance-focused activity from AI insights', () => {
    const activity = new ActivityFeed().fromInsight('tenant', { id: 'i', severity: 'info', title: 't', narrative: 'BTC risk controlled', confidence: 0.7, citations: [], generatedAt: new Date().toISOString(), symbol: 'BTC/USDT' });
    expect(activity.type).toBe('insight_shared');
    expect(activity.symbol).toBe('BTC/USDT');
  });
});
