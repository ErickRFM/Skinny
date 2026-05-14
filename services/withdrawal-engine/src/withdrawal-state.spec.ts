import { WithdrawalStateMachine, withdrawalFixture } from './withdrawal-state';

describe('WithdrawalStateMachine', () => {
  it('places an immutable hold and auto-approves low risk requests', () => {
    const machine = new WithdrawalStateMachine();
    const result = machine.request(withdrawalFixture({ amount: '2500' }));
    expect(result.hold.status).toBe('active');
    expect(result.autoApprove).toBe(true);
    expect(machine.approve(result.request.withdrawalId).status).toBe('approved');
  });

  it('moves blocked fraud alerts into rejected status and releases the hold', () => {
    const machine = new WithdrawalStateMachine();
    const { request } = machine.request(withdrawalFixture({ deviceTrustScore: 0.1, geoRiskScore: 0.9 }));
    const flagged = machine.flag({
      tenantId: request.tenantId,
      alertId: 'alert-1',
      subjectUserId: request.userId,
      trigger: 'withdrawal_anomaly',
      score: 0.97,
      action: 'block',
      reasons: ['device trust collapsed'],
      createdAt: new Date().toISOString()
    });
    expect(flagged.request?.status).toBe('rejected');
    expect(flagged.releasedHold?.status).toBe('released');
  });
});
