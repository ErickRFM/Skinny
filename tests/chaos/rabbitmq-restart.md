# Basic Chaos Scenario: RabbitMQ Restart

1. Start the stack with `docker compose up --build`.
2. Confirm events flow in Grafana.
3. Restart RabbitMQ: `docker compose restart rabbitmq`.
4. Expected behavior:
   - Producers log disconnects and retry through process restart policy.
   - Queues persist because they are durable.
   - Poison messages route to `q.neon.dlq`.
   - WebSocket Hub keeps existing client heartbeat behavior and resumes delivery when consumers recover.

Future automation should wrap this flow with assertions against Prometheus counters.
