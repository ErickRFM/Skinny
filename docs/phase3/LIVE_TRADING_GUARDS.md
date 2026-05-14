# Live Trading Guards

## Seguridad por Defecto

El execution engine arranca bloqueado:

```txt
LIVE_TRADING_ENABLED=false
EXECUTION_KILL_SWITCH=true
```

Esto permite probar el pipeline sin enviar ordenes reales.

## API Vault

`services/execution-engine/src/api-vault.ts` implementa AES-256-GCM para cifrar secretos. En produccion:

- usar KMS/Vault
- separar permisos por exchange
- prohibir withdrawals
- auditar decrypt y uso de claves
- rotar secretos

## Reglas de Validacion

- max notional por orden
- max slippage bps
- confidence threshold desde ensemble
- no ejecutar riesgo `critical`
- dry-run si live trading no esta habilitado

## Kill Switch

El kill switch tiene prioridad absoluta sobre cualquier decision IA.
