# WebSocket Hub

## Responsabilidad

El frontend no consume RabbitMQ. Solo habla con API Gateway para REST/Swagger y WebSocket Hub para realtime.

## Rooms

- `market:global`
- `symbol:BTC/USDT`
- `portfolio:paper-main`
- `risk:global`

## Escalado Horizontal

El hub usa `@socket.io/redis-adapter`, por lo que varias replicas pueden compartir rooms y entregar eventos de forma coordinada.

## Seguridad

El middleware de Socket.IO exige token salvo `WEBSOCKET_AUTH_DISABLED=true` en desarrollo. En produccion, validar JWT, device session, anti replay y scopes de canal antes de aceptar `subscribe`.
