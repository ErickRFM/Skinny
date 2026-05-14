# Fase 5 Production Readiness

## Security hardening

- Mover API keys, HMAC secrets y custody credentials a vault externo.
- Usar HSM o KMS para signing de retiros.
- Firmar eventos internos criticos con rotacion de claves.
- Exigir approvals multi-step para retiros grandes.
- Activar anti-replay con nonce, timestamp y idempotency key por rail.
- Separar permisos de depositos, retiros, treasury y soporte.

## Financial controls

- Bloquear cualquier path de balance mutable directo.
- Probar que cada journal esta balanceado por asset antes de persistir.
- Retener reversals como journals nuevos; no editar journals posteados.
- Reconciliar por rail, exchange y treasury wallet con tolerancias por asset.
- Pausar retiros si `reserveRatio < 1` o si `reconciliation.failed` se repite.

## Scalability

- Particionar queues por tenant y asset para alto throughput.
- Usar consumer groups por dominio: ledger, wallet, treasury, audit.
- Persistir outbox antes de publicar eventos financieros.
- Usar snapshots periodicos para wallet/treasury y replay incremental para recuperacion.
- Mantener ledger writes serializados por account pair o idempotency key.

## Testing

- Ledger consistency tests.
- Reversal and compensation tests.
- Duplicate deposit tests.
- Withdrawal fraud simulation tests.
- Custody policy tests.
- Payment rail idempotency tests.
- Reconciliation mismatch tests.
- Replay tests desde event store.
- Chaos tests: RabbitMQ reconnect, duplicate delivery, delayed custody signing.

## Deployment guardrails

- `PAYMENT_RAILS_LIVE_ENABLED=false` por defecto.
- `CUSTODY_SIGNING_LIVE_ENABLED=false` por defecto.
- Kill switch global antes de habilitar retiros reales.
- Canary por tenant antes de rollout global.
- Alertas de Prometheus para liquidity risk, fraud spikes y reconciliation failures.

## Next production steps

1. Persistir ledger y projections con transacciones ACID.
2. Implementar outbox/inbox idempotente en cada servicio financiero.
3. Integrar Stripe webhooks firmados y rail crypto real.
4. Agregar policy engine para approvals humanos.
5. Construir admin console para treasury, fraud, reconciliation y audit reports.
