# Data Engineering

## Time-Series Store

Docker Compose incluye TimescaleDB para historicos, replay y entrenamiento IA a largo plazo.

Tablas recomendadas:

- `market_ticks`
- `candles`
- `sentiment_scores`
- `quant_snapshots`
- `ensemble_decisions`
- `execution_reports`
- `portfolio_snapshots`

## Retention

- ticks: compresion y retention por exchange/simbolo
- candles: largo plazo
- quant/sentiment: largo plazo para evaluacion de modelos

## Training Pipeline

RabbitMQ entrega el realtime. TimescaleDB conserva el historico. El AI Engine puede consumir ventanas historicas para entrenamiento offline y backtests reproducibles.
