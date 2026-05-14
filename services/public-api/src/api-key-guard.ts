import crypto from 'crypto';
import type { PublicApiKey } from '@neon-ai/contracts';

export class ApiKeyGuard {
  private readonly keys = new Map<string, PublicApiKey>();
  private readonly buckets = new Map<string, { resetAt: number; count: number }>();

  issue(tenantId: string, name: string, scopes: string[], quotaPerMinute: number): PublicApiKey & { secret: string } {
    const secret = `nk_${crypto.randomBytes(24).toString('hex')}`;
    const keyId = crypto.createHash('sha256').update(secret).digest('hex').slice(0, 16);
    const key = { tenantId, keyId, name, scopes, quotaPerMinute, createdAt: new Date().toISOString() };
    this.keys.set(secret, key);
    return { ...key, secret };
  }

  authorize(secret: string | undefined, scope: string) {
    if (!secret) return { ok: false, reason: 'missing_key' };
    const key = this.keys.get(secret);
    if (!key || key.revokedAt) return { ok: false, reason: 'invalid_key' };
    if (!key.scopes.includes(scope)) return { ok: false, reason: 'scope_denied' };
    const bucket = this.buckets.get(key.keyId) ?? { resetAt: Date.now() + 60_000, count: 0 };
    if (bucket.resetAt < Date.now()) {
      bucket.resetAt = Date.now() + 60_000;
      bucket.count = 0;
    }
    bucket.count += 1;
    this.buckets.set(key.keyId, bucket);
    if (bucket.count > key.quotaPerMinute) return { ok: false, reason: 'quota_exceeded', key };
    return { ok: true, key };
  }
}
