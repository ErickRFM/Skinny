# UX/UI Dark Neon

## Dirección Visual

- Fondo negro profundo con superficies glass discretas.
- Cyan para datos positivos y foco.
- Magenta/violeta para IA, señales y energía visual.
- Riesgo: verde, ámbar, rojo con glow moderado.
- Evitar saturación: pocos acentos por pantalla.

## Pantallas Iniciales

```mermaid
flowchart TD
  Login["Login premium\n2FA + biometría"] --> Dashboard["Command Center"]
  Dashboard --> Scanner["Market Scanner"]
  Dashboard --> Risk["Risk Core"]
  Dashboard --> Copilot["AI Copilot"]
  Dashboard --> Portfolio["Portfolio Intelligence"]
```

## Wireframe: Command Center

```txt
┌──────────────────────────────────────────────────────────┐
│ NeonFin AI      Scanner  Portfolio  Bots  Risk  Copilot  │
├───────────────┬────────────────────────────┬─────────────┤
│ AI Brief      │ Live Market Pulse          │ Risk Core   │
│ 78% momentum  │ BTC  ETH  SOL heat strips  │ Moderate    │
│ exposure mod. │ chart + websocket feed     │ breaker OK  │
├───────────────┴───────────────┬────────────┴─────────────┤
│ Top Signals                    │ AI Copilot               │
│ Probabilidad, riesgo, razón    │ Explicación humana       │
└────────────────────────────────┴──────────────────────────┘
```
