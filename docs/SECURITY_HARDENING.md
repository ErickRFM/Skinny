# Security Hardening

## Claves y Secretos

- Cifrar API keys de exchanges con AES-256-GCM.
- Separar permisos read-only, trade-only y withdrawal-disabled.
- Rotar secretos y usar un vault en produccion.

## WebSockets

- JWT obligatorio.
- Device fingerprint validado contra sesion activa.
- Anti replay con nonce y timestamp corto.
- Scopes por room: portfolio privado nunca debe compartirse por `market:global`.

## Event Bus

- RabbitMQ solo en red privada.
- Usuarios por servicio con permisos minimos.
- TLS para conexiones entre servicios.
- DLQ monitoreada con alertas.

## Auditoria

Auditar login, refresh token, alta/modificacion de exchange API keys, cambios de estrategia, emergency shutdown y ordenes paper/reales.
