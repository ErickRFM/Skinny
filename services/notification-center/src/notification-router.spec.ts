import { NotificationRouter } from './notification-router';

describe('NotificationRouter', () => {
  it('respects severity preferences', () => {
    const routed = new NotificationRouter().route({ tenantId: 't', severity: 'info', title: 'x', body: 'y', channels: ['email'], dedupeKey: 'd' }, { tenantId: 't', userId: 'u', channels: ['email'], minSeverity: 'warning', digest: 'daily' });
    expect(routed).toHaveLength(0);
  });
});
