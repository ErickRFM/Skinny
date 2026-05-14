# Arquitectura

## Vista General

```mermaid
flowchart LR
  Flutter["Flutter App\nMobile/Desktop/Web"] --> API["NestJS API Gateway"]
  API --> Mongo[(MongoDB)]
  API --> Redis[(Redis Streams/Cache)]
  Stream["Market Stream"] --> Normalizer["Market Normalizer"]
  Normalizer --> Rabbit[(RabbitMQ Topic Bus)]
  Rabbit --> Signals["Signal Engine"]
  Rabbit --> Sentiment["Sentiment Engine"]
  Rabbit --> Quant["Quant Engine"]
  Quant --> Regime["Market Regime Engine"]
  Quant --> Execution["Execution Engine"]
  Rabbit --> Copilot["AI Copilot"]
  Rabbit --> Analytics["Analytics Engine"]
  Signals --> Paper["Paper Trading"]
  Rabbit --> Hub["WebSocket Hub"]
  Hub --> Flutter
  API --> AI["Python AI Engine"]
  API --> Exchanges["CCXT / Binance / Bybit / Kraken / Coinbase"]
  API --> MarketApis["CoinGecko / Yahoo / Alpha Vantage"]
  AI --> Redis
```

## Bounded Contexts

- Identity: usuarios, sesiones, 2FA, biometría cliente, actividad sospechosa.
- Market Intelligence: precios live, volumen, momentum, heatmaps, scanners.
- AI Analysis: señales probabilísticas, anomalías, explicación y confianza.
- Trading Automation: estrategias, órdenes, grid, DCA, trailing stops, auditoría.
- Risk Core: exposure manager, volatility breaker, emergency shutdown.
- Portfolio Intelligence: PnL, rendimiento, drawdown, métricas y comparativas.
- Notifications: push, email, WebSocket y Telegram.

## Eventos

- `market.tick.received`
- `market.ticker.updated`
- `market.candle.closed`
- `ai.signal.generated`
- `signal.generated`
- `risk.breaker.triggered`
- `risk.alert.triggered`
- `trade.order.requested`
- `trade.order.executed`
- `portfolio.updated`
- `notification.dispatched`
- `audit.security.logged`

## Escalabilidad

El API Gateway inicia como monolito modular NestJS. Los módulos de market, trading, risk y notifications pueden extraerse a microservicios NestJS usando Redis Streams o NATS sin romper contratos.
