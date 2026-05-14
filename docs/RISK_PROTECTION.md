# Risk Protection

## Circuit Breakers Iniciales

- `extreme_volatility`: pausa trading y bloquea senales por cooldown.
- `low_ai_confidence`: reduce exposicion en senales direccionales de baja confianza.
- `market_anomaly`: mantiene el sistema en cooldown si hay riesgo activo.

## Acciones

- `halt_signals`
- `pause_trading`
- `reduce_exposure`
- `emergency_mode`

## Reglas Productivas Recomendadas

- Usar ventanas rolling por simbolo y exchange.
- Separar breakers de data quality, exchange connectivity, risk exposure y strategy health.
- Persistir estado de breaker en Redis para replicas horizontales.
- Hacer que `paper-trading` y trading real respeten siempre eventos `risk.alert.triggered`.
