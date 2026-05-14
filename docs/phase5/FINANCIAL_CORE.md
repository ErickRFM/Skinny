# Fase 5 Financial Core

Este modulo convierte Neon AI Fintech en una base financiera auditable. La regla principal es simple y estricta: ningun balance operativo es fuente de verdad. El ledger append-only conserva journals double-entry y los demas servicios proyectan estados derivados.

## Servicios

```txt
deposit-engine / withdrawal-engine / settlement-engine
        |
        v
ledger-core  ---> wallet-engine ---> websocket-hub
        |
        +----> treasury-engine ---> reconciliation-engine
        |
        +----> financial-audit

fraud-engine ---> withdrawal-engine ---> custody-engine ---> payment-rails
```

## Ledger design

- `ledger-core` solo postea journals balanceados por asset.
- Cada journal tiene `idempotencyKey`.
- Cada operacion genera al menos dos entries.
- Las correcciones se hacen con reversal journals, nunca con update/delete historico.
- Ejemplo de deposito:

```txt
treasury:asset:USDT       debit   100
user:user-a:wallet:USDT   credit  100
```

Ejemplo de retiro aprobado:

```txt
user:user-a:wallet:USDT   debit   100
treasury:asset:USDT       credit  100
```

## Wallet engine

`wallet-engine` proyecta snapshots desde ledger journals y eventos de hold:

- `wallet.hold.placed`: mueve disponibilidad proyectada a locked.
- `wallet.hold.released`: libera locked a available.
- `ledger.journal.posted`: actualiza available segun entries contables.

En produccion, esta proyeccion debe persistirse con versionado optimista y particion por `tenantId:userId:asset`.

## Withdrawal pipeline

```txt
withdrawal.requested
  -> wallet.hold.placed
  -> fraud-engine scoring
  -> withdrawal.approved | withdrawal.flagged
  -> custody.signing.requested
  -> custody.signing.completed
  -> withdrawal.processing
  -> payment-rails dispatch
  -> withdrawal.completed
  -> ledger-core posts withdrawal journal
```

Estados soportados: `pending`, `under_review`, `approved`, `processing`, `completed`, `rejected`, `reversed`.

## Deposit pipeline

```txt
deposit.detected
  -> duplicate detection
  -> confirmation policy by rail
  -> deposit.confirmed
  -> ledger-core posts deposit journal
  -> wallet/treasury/reconciliation/audit projections
```

Crypto usa confirmaciones minimas simuladas. Stripe, SPEI, ACH y wire quedan detras de `payment-rails` para verificacion de webhook y reconciliacion.

## Treasury and reserve accounting

`treasury-engine` proyecta:

- hot/warm/cold reserves
- user liabilities
- reserve ratio
- withdrawal pressure
- liquidity risk

La separacion hot/warm/cold es una abstraccion inicial. En produccion debe mapearse a cuentas bancarias, direcciones on-chain, custodios e inventario por exchange.

## Reconciliation

`reconciliation-engine` compara expected vs observed por fuente:

- ledger
- treasury
- blockchain
- exchange
- Stripe
- bank

Los resultados fallidos publican `reconciliation.failed` y alimentan `financial-audit`.

## Custody foundation

`custody-engine` clasifica retiros por importe:

- hot/single para retiros pequenos
- warm/multisig para importes medios
- cold/HSM para importes grandes

No almacena secretos reales. `CUSTODY_SIGNING_LIVE_ENABLED=false` mantiene la firma en modo simulado.

## Event contracts

Eventos Fase 5 principales:

```txt
ledger.journal.posted
ledger.entry.created
wallet.balance.updated
wallet.hold.placed
wallet.hold.released
deposit.detected
deposit.confirmed
withdrawal.requested
withdrawal.flagged
withdrawal.approved
withdrawal.processing
withdrawal.completed
settlement.batch.created
settlement.completed
fraud.alert.triggered
custody.signing.requested
custody.signing.completed
treasury.snapshot.generated
reconciliation.failed
reconciliation.passed
financial.audit.report.generated
```

## Storage strategy

El codigo actual es una base ejecutable en memoria para desarrollo. Produccion debe usar:

- Ledger append-only en Postgres/TimescaleDB con particion por `tenantId`, `asset` y mes.
- Unique indexes sobre `idempotencyKey`.
- Proyecciones materializadas de wallet y treasury reconstruibles desde journals.
- Event store inmutable para envelopes RabbitMQ.
- Object storage WORM para reportes financieros y forenses.

## Observability

Metricas nuevas:

- `neon_ledger_journals_posted_total`
- `neon_wallet_balance_updates_total`
- `neon_fraud_alerts_total`
- `neon_payment_rail_dispatches_total`
- `neon_settlement_batches_total`
- `neon_treasury_reserve_ratio`
- `neon_reconciliations_total`
- `neon_financial_audit_reports_total`

Grafana incluye paneles para ledger, treasury reserve ratio, fraud alerts y reconciliacion.
