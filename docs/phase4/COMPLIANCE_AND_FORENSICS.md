# Compliance and Forensics

## Compliance-Ready Hooks

`compliance-core` does not implement full KYC/AML yet. It creates the structure:

- compliance cases
- consent review hooks
- GDPR request hooks
- AML watch hooks
- risk override cases

## Audit Forensics

`audit-forensics` records:

- AI decisions
- execution chain
- copy-trading requests
- billing subscription changes
- signal lineage
- replay requests

Each audit event includes lineage identifiers and an HMAC signature for tamper-evidence.

## Replay

Replay is keyed by `correlationId`, allowing incident reconstruction across services.
