# Modelos de Datos

## Colecciones MongoDB

- `users`: perfil, email, roles, 2FA, flags de seguridad.
- `wallets`: balances, exchange links, claves cifradas.
- `strategies`: configuración, parámetros, owner, estado.
- `market_data`: snapshots OHLCV, volatilidad, momentum.
- `ai_predictions`: señal, probabilidad, confianza, explicación, modelo.
- `trades`: intención, orden, ejecución, fees, slippage.
- `risk_logs`: breaker, exposure, drawdown, decisión.
- `notifications`: canal, payload, estado.
- `sessions`: device fingerprint, refresh token hash, IP, user agent.
- `sentiment_logs`: fuente, score, confianza, tendencia.
- `audit_logs`: actor, acción, recurso, metadata, severidad.

## Regla clave

Las claves API de exchanges nunca se guardan en texto plano. Se cifran con AES-GCM y se limita su uso a permisos de trading estrictamente necesarios.
