# RabbitMQ Event Bus

## Exchanges

- `neon.raw.market`: topic exchange para eventos crudos de exchanges.
- `neon.events`: topic exchange principal para eventos internos normalizados.
- `neon.dlx`: fanout exchange para dead letters.

## Queues

- `q.market-normalizer.raw`: consume `market.raw.*`.
- `q.signal-engine.market`: consume `market.ticker.updated` y `market.candle.closed`.
- `q.paper-trading.signals`: consume `signal.generated`.
- `q.websocket-hub.realtime`: consume eventos frontend-safe.
- `q.monitoring.events`: consume `#` desde `neon.events`.
- `q.neon.dlq`: cola final para poison messages.
- `q.sentiment-engine.inputs`: dispara analisis social por simbolo.
- `q.quant-engine.market`: consume mercado normalizado y sentimiento.
- `q.market-regime-engine.quant`: consume snapshots cuant y sentimiento.
- `q.ai-copilot.context`: arma contexto explicable.
- `q.execution-engine.orders`: consume decisiones ensemble y ordenes solicitadas.
- `q.analytics-engine.events`: consolida portfolio, trade, execution y strategy events.
- `q.feature-flags.events`: propaga cambios de flags.
- `q.tenant-manager.events`: actualiza cuotas y contexto por tenant.
- `q.billing-engine.events`: subscriptions y usage metering.
- `q.copy-trading.events`: follow/copy/mirror pipeline.
- `q.strategy-marketplace.events`: publication/licensing.
- `q.public-api.events`: usage analytics para APIs públicas.
- `q.social-engine.events`: feed profesional financiero.
- `q.ranking-engine.events`: rankings risk-adjusted.
- `q.notification-center.events`: dispatch multicanal.
- `q.compliance-core.events`: KYC/AML/GDPR hooks.
- `q.audit-forensics.events`: lineage, firmas y replay.

## Retry y DLQ

Los consumidores usan `ack/nack`. Un mensaje que falla se reencola hasta 3 intentos. Despues se enruta a `neon.dlx` y queda en `q.neon.dlq` para inspeccion.

## Idempotencia

Cada consumidor usa `event.id` con cache TTL en memoria. En produccion, mover esto a Redis con TTL para soportar replicas horizontales.

## Partition Key

Para datos de mercado se usa `exchange:symbol`. Para portfolio se usa `accountId`. Esta clave permite ordenar, sharding y batching por entidad financiera.
