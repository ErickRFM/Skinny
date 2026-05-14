# Realtime Pipeline

## Flujo Objetivo

```txt
Exchange Streams
  -> market-stream
  -> neon.raw.market exchange
  -> market-normalizer
  -> neon.events exchange
  -> signal-engine
  -> paper-trading
  -> websocket-hub
  -> Flutter
```

## Servicios

- `market-stream`: consume WebSockets nativos de exchanges cuando sea posible. En desarrollo arranca con `MARKET_STREAM_MODE=mock` para no depender de conectividad externa.
- `market-normalizer`: valida, limpia, deduplica y convierte payloads heterogeneos a `NormalizedMarketEvent`.
- `signal-engine`: calcula agregacion multi-factor con RSI, MACD, EMA, volatilidad, sentimiento, AI prediction, imbalance y momentum.
- `paper-trading`: simula ejecuciones con spread, slippage, fees y latencia.
- `websocket-hub`: entrega eventos al frontend via rooms Socket.IO, Redis adapter y heartbeat.
- `monitoring`: consume el bus para metricas de throughput y confianza.

## Contrato Base

Todos los eventos viajan como `EventEnvelope<T>` con `id`, `correlationId`, `causationId`, `partitionKey`, version y payload.
