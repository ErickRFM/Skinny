# Production Readiness Checklist

## Security

- Replace all `.env` secrets.
- Enable JWT validation for WebSocket Hub.
- Use Stripe webhook signature verification only with raw body.
- Move API key and exchange key material to KMS/Vault.
- Enable event signing with rotated `INTERNAL_EVENT_SIGNING_SECRET`.
- Add WAF rules in front of Public API.

## Reliability

- Run RabbitMQ quorum queues for production.
- Move idempotency cache from memory to Redis.
- Add DLQ alerting.
- Add tenant isolation tests.
- Add chaos tests for RabbitMQ, Redis and WebSocket Hub.

## Data

- Create tenant-aware MongoDB indexes.
- Partition TimescaleDB hypertables by time and symbol.
- Add retention policies by plan.
- Export audit streams to immutable storage.

## Billing

- Configure Stripe price IDs.
- Test subscription webhooks.
- Add failed-payment downgrade workflow.
- Reconcile usage events nightly.

## Compliance

- Add consent table.
- Add GDPR export/delete workflows.
- Add KYC provider adapter.
- Add AML screening adapter.
