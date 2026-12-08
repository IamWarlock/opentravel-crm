# Proposed backend architecture (not implemented)

Use a self-hostable PostgreSQL database and a modular TypeScript API. Keep the static alpha separate. Use established authentication libraries or an OIDC provider, secure HttpOnly cookies, CSRF protection, rate limiting and server-side validation. Never store credentials in browser localStorage.

## Data model
Agency, user, membership (owner/admin/agent/read-only), customer, trip, supplier, supplier_offer, proposal, proposal_revision, itinerary_day, booking, payment, audit_event. Every business record carries agency_id; composite foreign keys enforce same-agency relationships. Monetary amounts use integer minor units and ISO currency codes; taxes are explicit and versioned.

## Isolation
Default-deny authorization on every API endpoint. PostgreSQL row-level security with non-owner runtime role, transaction-scoped verified tenant context, no bypass privileges. Test cross-tenant reads, writes and foreign keys. No real data until isolation tests pass.

## Reliability
Transactional writes, optimistic version checks, immutable proposal revisions, encrypted backups, tested recovery, retention/deletion policy, redacted logs. Migration from local JSON requires validation and explicit confirmation. Do not import sensitive documents into alpha.

## Delivery gates
Threat model, schema migrations, integration tests, tenant isolation tests, authentication and recovery tests, deployment guide, independent security review. No paid service required by design; hosting costs may apply. Architecture is proposed, not a deployed backend.
