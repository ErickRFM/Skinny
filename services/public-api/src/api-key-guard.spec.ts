import { ApiKeyGuard } from './api-key-guard';

describe('ApiKeyGuard', () => {
  it('enforces scopes and quotas', () => {
    const guard = new ApiKeyGuard();
    const key = guard.issue('tenant', 'sdk', ['signals:read'], 1);
    expect(guard.authorize(key.secret, 'signals:read').ok).toBe(true);
    expect(guard.authorize(key.secret, 'signals:read').ok).toBe(false);
    expect(guard.authorize(key.secret, 'portfolio:read').reason).toBe('scope_denied');
  });
});
