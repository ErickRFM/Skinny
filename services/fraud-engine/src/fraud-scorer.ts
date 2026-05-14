import crypto from 'crypto';
import type { FraudAlert, WithdrawalRequest } from '@neon-ai/contracts';

export class FraudScorer {
  scoreWithdrawal(request: WithdrawalRequest): FraudAlert {
    const amount = Number(request.amount);
    const velocity = Math.min(1, amount / 10_000);
    const score = clamp(velocity * 0.35 + request.geoRiskScore * 0.28 + (1 - request.deviceTrustScore) * 0.27 + (request.rail === 'crypto' ? 0.1 : 0), 0, 1);
    const action = score > 0.82 ? 'block' : score > 0.58 ? 'review' : score > 0.38 ? 'cooldown' : 'allow';
    return {
      tenantId: request.tenantId,
      alertId: crypto.randomUUID(),
      subjectUserId: request.userId,
      trigger: 'withdrawal_anomaly',
      score: round(score),
      action,
      reasons: [
        `velocity=${velocity.toFixed(2)}`,
        `geo=${request.geoRiskScore.toFixed(2)}`,
        `device=${request.deviceTrustScore.toFixed(2)}`
      ],
      createdAt: new Date().toISOString()
    };
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
