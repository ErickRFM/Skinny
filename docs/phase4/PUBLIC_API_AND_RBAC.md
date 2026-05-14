# Public API and RBAC

## API Keys

`public-api` issues scoped API keys with per-minute quotas. Scopes are strings such as:

- `market:read`
- `signals:read`
- `analytics:read`
- `portfolio:read`
- `strategies:write`

## RBAC Model

Recommended tenant roles:

- `owner`
- `admin`
- `quant`
- `trader`
- `viewer`
- `developer`
- `compliance`

Every request should resolve:

```txt
tenantId + userId + role + scopes + plan + feature flags
```

## Premium Gating

Feature access combines:

- plan quota
- feature flag
- role
- API scope
- compliance status
