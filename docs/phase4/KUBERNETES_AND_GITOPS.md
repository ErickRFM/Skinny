# Kubernetes and GitOps

## Helm

Helm chart path:

```txt
infrastructure/helm/neon-ai-platform
```

Includes:

- deployments
- services
- HPA
- ingress for Public API
- readiness/liveness probes

## GitOps Roadmap

- ArgoCD watches chart + values.
- Blue/green deployments for API and WebSocket Hub.
- Canary releases for AI/quant workers.
- Separate secrets via external-secrets and cloud KMS.
- Service mesh mTLS for internal traffic.

## Multi-Region Future

- RabbitMQ/NATS regional clusters.
- Tenant routing by `region`.
- Read replicas for analytics.
- Dedicated institutional tenant namespaces.
