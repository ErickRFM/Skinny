# Fase 3: Autonomous Quant AI

## Arquitectura

```txt
Market + Sentiment Streams
  -> sentiment-engine
  -> quant-engine
  -> market-regime-engine
  -> ai-copilot
  -> execution-engine
  -> analytics-engine
  -> websocket-hub
  -> Flutter AI Command Center
```

## Servicios Nuevos

- `ai-copilot`: orquesta contexto de mercado y genera explicaciones con OpenAI, Ollama o mock local.
- `sentiment-engine`: weighted sentiment, hype detection, manipulation risk, source attribution y social momentum.
- `quant-engine`: VWAP, ATR, order flow imbalance, liquidity score, volatility clustering y ensemble decision.
- `execution-engine`: convierte decisiones ensemble en ordenes protegidas por kill switch, caps, throttling y dry-run.
- `strategy-lab`: backtesting base con Sharpe, Sortino, drawdown, profit factor, expectancy, Monte Carlo ruin risk y walk-forward score.
- `market-regime-engine`: detecta bull, bear, sideways, high volatility, manipulation y panic.
- `analytics-engine`: portfolio health, AI hit rate, execution quality, risk efficiency y performance por estrategia.
- `feature-flags`: staged rollout, beta features, live trading guard y model switching.

## Decision Master

```txt
Trend Model
+ Momentum Model
+ Sentiment Model
+ Volatility Model
+ Risk Model
+ Liquidity Model
= EnsembleDecision
```

La decision final puede ser `buy`, `sell`, `hold`, `reduce` o `halt`. En produccion, `execution-engine` solo debe aceptar `buy/sell` si:

- `LIVE_TRADING_ENABLED=true`
- `EXECUTION_KILL_SWITCH=false`
- API keys cifradas existen
- caps de exposicion y slippage pasan
- risk engine no esta en emergency mode

Por defecto, el repo queda en modo protegido.
