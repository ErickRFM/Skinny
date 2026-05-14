# API Inicial

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/2fa/verify`
- `GET /auth/sessions`

## Market Scanner

- `GET /market/assets`
- `GET /market/overview`
- `GET /market/heatmap`
- `GET /market/signals/:symbol`
- WebSocket namespace: `/market`

## Risk

- `GET /risk/profile`
- `POST /risk/evaluate`
- `POST /risk/emergency-shutdown`

## Trading

- `GET /trading/strategies`
- `POST /trading/strategies`
- `POST /trading/orders/simulate`
- `POST /trading/orders/execute`

## AI Engine

- `POST /ai/analyze`
- `POST /ai/sentiment`
- `POST /ai/backtest/score`
