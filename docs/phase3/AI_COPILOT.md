# AI Copilot

## Providers

- `AI_COPILOT_PROVIDER=mock`: default seguro para desarrollo.
- `AI_COPILOT_PROVIDER=openai`: usa OpenAI Responses API con `OPENAI_API_KEY`.
- `AI_COPILOT_PROVIDER=ollama`: usa endpoint local `OLLAMA_URL`.

## Context Builder

El servicio consume:

- `signal.generated`
- `sentiment.updated`
- `regime.changed`
- `risk.alert.triggered`
- `analytics.snapshot.generated`

Genera:

- `copilot.insight.generated`

## Prompt Policy

El copiloto debe explicar incertidumbre, riesgo y probabilidades. Nunca debe prometer prediccion perfecta ni presentar las respuestas como asesoria financiera.
