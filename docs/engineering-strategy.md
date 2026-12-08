# Engineering strategy

Baseline run 48008169356: 30/30 browser executions; 10k reload Chromium 152ms, Firefox 462ms, WebKit 911ms; search 35/59/30ms respectively. Single CI samples are not guarantees.

## Performance
Profile before optimizing; reuse formatters, aggregate in one pass, avoid unrelated renders, batch DOM updates, lazily populate large selectors, index searches when justified. Measure cold/warm median and p95 across engines and low-end devices; 1k/10k/50k datasets subject to storage limits. Target 200ms reload and 300ms search in comparable CI, investigate variance rather than hide failures. Consider IndexedDB and workers only with migration and profiling evidence. Preserve accessibility.

## Reliability and security
Versioned schemas, referential integrity, integer minor units, property-based financial tests, backup rollback and recovery, XSS/CSV injection tests, dependency scanning, lockfiles, CI artifacts, threat model, OWASP ASVS and tenant isolation. No real customer data in local alpha. PostgreSQL and TypeScript modular monolith proposed; tenant-aware indexes, RLS and least privilege, idempotency, optimistic concurrency, API contracts and audit events. Avoid premature microservices.

## Product
Trip-centric workflow, customer master, supplier offer normalization, itinerary templates, revisioned quotes, booking/vouchers, payments, configurable tax/currency, import/export, accessibility WCAG 2.2 AA target, mobile-first, optional AI with human review and no sensitive data sent by default. Offline capability only after sync conflict and privacy design. No mandatory paid dependencies; hosting may cost money.

## Delivery
v0.4.2 performance; v0.4.3 integrity; v0.5 workspace; backend in parallel; beta only after security gates. Use feature branches, regression tests, measured comparisons, rollback and contributor documentation. Main remains unchanged. Sources: https://web.dev/articles/optimize-long-tasks and https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html and https://asvs.owasp.org/ .
