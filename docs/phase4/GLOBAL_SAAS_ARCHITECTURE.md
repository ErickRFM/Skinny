# Fase 4: Global Fintech AI SaaS

## Target Architecture

```txt
Tenant Context
  -> Billing / Feature Access
  -> Public API / WebSocket Hub
  -> Quant + AI Services
  -> Copy Trading + Marketplace
  -> Social + Ranking
  -> Compliance + Audit Forensics
```

## Multi-Tenant Strategy

- Every tenant receives a `TenantContext` with `tenantId`, `region`, `plan`, `isolationKey`, quotas and feature flags.
- Application queries must include `tenantId` and should use compound indexes such as `{ tenantId, createdAt }`.
- Public API keys carry tenant scope and per-minute quotas.
- Enterprise tenants can map to dedicated database clusters or isolated namespaces later.

## Service Layer

- `tenant-manager`: tenant isolation, quotas and plan-derived feature access.
- `billing-engine`: Stripe Checkout subscriptions, usage metering and billing analytics.
- `copy-trading`: allocation caps, mirrored execution requests and dry-run default.
- `strategy-marketplace`: publication, verification, licensing and revenue-share base.
- `public-api`: API keys, scopes, quotas and usage billing events.
- `social-engine`: professional finance activity feed.
- `ranking-engine`: risk-adjusted rankings for strategies and traders.
- `notification-center`: push/email/websocket/Telegram/Discord routing foundation.
- `compliance-core`: KYC/AML/GDPR hooks and case generation.
- `audit-forensics`: signed event lineage, replay and incident reconstruction.

## Default Safety

Copy/live trading remains dry-run unless explicitly enabled by environment, tenant permissions, feature flags and execution kill-switch state.
