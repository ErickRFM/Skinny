# Testing Strategy

## Unit Tests

- Normalizacion de mercado corrupto/duplicado.
- Agregacion multi-factor.
- Simulacion paper con slippage, spread, fees y PnL.

## Integration Tests

- RabbitMQ topology.
- Retry y DLQ.
- Consumer idempotency.
- WebSocket subscription rooms.

## Load Tests

`tests/load/websocket-k6.js` contiene un escenario inicial para conexiones Socket.IO. Requiere k6 instalado.

## Chaos Tests

`tests/chaos/rabbitmq-restart.md` describe un reinicio de RabbitMQ y los resultados esperados. El siguiente paso es automatizarlo con asserts Prometheus.
