import crypto from 'crypto';
import type { ComplianceCase, CopyFollow, ExecutionReport } from '@neon-ai/contracts';

export class CompliancePolicy {
  evaluate(payload: unknown): ComplianceCase | null {
    if (isExecution(payload) && payload.status === 'submitted') {
      return this.case('demo-tenant', 'risk_override', 'medium', 'Execution submitted requires audit trail review');
    }
    if (isCopyFollow(payload) && payload.allocationPct > 0.4) {
      return this.case(payload.tenantId, 'aml_watch', 'high', 'Large copy allocation requires suitability review');
    }
    return null;
  }

  private case(tenantId: string, type: ComplianceCase['type'], severity: ComplianceCase['severity'], reason: string): ComplianceCase {
    return { tenantId, caseId: crypto.randomUUID(), type, severity, status: 'open', openedAt: new Date().toISOString(), subjectUserId: reason };
  }
}

function isExecution(value: unknown): value is ExecutionReport {
  return !!value && typeof value === 'object' && 'requestId' in value && 'status' in value;
}

function isCopyFollow(value: unknown): value is CopyFollow {
  return !!value && typeof value === 'object' && 'allocationPct' in value && 'followerUserId' in value;
}
