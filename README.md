# Neon AI Fintech

Plataforma fintech IA de trading automatizado con estética dark neon cyberpunk, arquitectura modular y base preparada para escalar a microservicios.

## Stack

- Frontend: Flutter, Riverpod, clean architecture, responsive web/mobile/desktop.
- Backend: NestJS, JWT, WebSockets, MongoDB, Redis, Swagger, rate limiting y logging.
- IA: FastAPI Python con NumPy/Pandas/Scikit-learn y espacio listo para PyTorch/TensorFlow.
- Infra: Docker Compose, GitHub Actions, contratos compartidos TypeScript.

## Primer arranque

1. Copia `.env.example` a `.env` y cambia secretos.
2. Instala dependencias Node: `npm install`.
3. Instala dependencias IA: `python -m pip install -r services/ai-engine/requirements.txt`.
4. Levanta infraestructura: `docker compose up --build`.
5. API: `http://localhost:3000/docs`.
6. AI Engine: `http://localhost:8000/docs`.
7. WebSocket Hub: `http://localhost:3001`.
8. RabbitMQ Management: `http://localhost:15672`.
9. Prometheus: `http://localhost:9090`.
10. Grafana: `http://localhost:3002`.

## Estructura

```txt
apps/mobile               Flutter app dark neon
services/api-gateway      NestJS API gateway modular
services/market-stream    Exchange websocket ingestion
services/market-normalizer Market data validation and normalization
services/event-bus        RabbitMQ topology and event helpers
services/signal-engine    Multi-factor signal engine
services/paper-trading    Realistic paper trading simulator
services/websocket-hub    Frontend realtime delivery
services/monitoring       Event throughput and confidence metrics
services/ai-copilot       AI explanation and market insight orchestration
services/sentiment-engine Weighted social sentiment and manipulation detection
services/quant-engine     Advanced quantitative factors and ensemble decisions
services/execution-engine Protected live trading execution foundation
services/strategy-lab     Strategy templates, backtesting and optimization base
services/market-regime-engine Market regime detection
services/analytics-engine Portfolio, AI, strategy and execution analytics
services/feature-flags    Staged rollout and AI model switching
services/tenant-manager   Multi-tenant context, quotas and feature access
services/billing-engine   Stripe subscriptions and usage metering
services/copy-trading     Copy trading allocation and mirror pipeline
services/strategy-marketplace Strategy publication, licensing and ranking hooks
services/public-api       API keys, scopes, quotas and usage billing
services/social-engine    Finance-focused social activity feed
services/ranking-engine   Risk-adjusted trader and strategy rankings
services/notification-center Global notification routing
services/compliance-core  KYC/AML/GDPR-ready compliance hooks
services/audit-forensics  Signed lineage, replay and incident forensics
services/ledger-core      Append-only double-entry financial ledger
services/wallet-engine    Wallet projections, holds and balance snapshots
services/treasury-engine  Reserve accounting and liquidity risk monitoring
services/deposit-engine   Deposit confirmation and duplicate detection
services/withdrawal-engine Withdrawal state machine and review workflow
services/custody-engine   Hot/warm/cold signing policy foundation
services/payment-rails    Stripe/crypto/bank rail dispatch abstraction
services/settlement-engine Trade, fee and marketplace settlement batches
services/reconciliation-engine Internal vs external balance reconciliation
services/fraud-engine     Withdrawal anomaly and velocity scoring
services/financial-audit  Ledger lineage and audit report generation
services/ai-engine        Python AI microservice
packages/contracts        DTOs/eventos compartidos
infrastructure            Docker, proxy y despliegue
docs                      Arquitectura, roadmap, API y UX
```

## Fase 5 financial core

La infraestructura financiera usa ledger double-entry append-only. Los balances de wallet son proyecciones derivadas de journals y holds; no son la fuente de verdad. Ver `docs/phase5/FINANCIAL_CORE.md` y `docs/phase5/PRODUCTION_READINESS.md`.

## Principios

El sistema no promete predicción perfecta. Todas las señales se expresan como probabilidades, confianza, riesgo y explicación auditable.
