# Development checkpoint — 2026-12-08

## Recovery points
Live main remains v0.2.0 (f98cda95dda32879170d4d8ef83fe808ac0bf1cc). Verified development baseline d862b72693ebd644fde0fb83b245364219780836, workflow 48072361469, 33/33 passed. Latest experimental optimization a57216b73831e8acb23a4b953a27863ddab79ef5, workflow 48072730799 not complete at checkpoint. Do not merge or label production-ready.

## Verified evidence
10k synthetic enquiries, five samples, median reload/search ms: Chromium 50/37, Firefox 254/18, WebKit 83/21. Prior medians 151/35, 351/47, 1052/30. CI variation means these are observations, not guarantees. Latest experimental run partial: Chromium 168/11 and Firefox 284/20, both 11/11; WebKit pending. Latest change has not demonstrated a reload improvement; compare repeated runs before retaining it.

## Product direction
Independent retail travel agencies, India first, international-ready, MIT core, no mandatory paid dependencies, separate from employment and other businesses. Trip-centric enquiry, supplier RFQ/comparison, itinerary, quote, booking, payment, vouchers and post-trip workflow. See product-roadmap.md, engineering-strategy.md, backend-architecture.md and strategy-okrs.md for governing decisions.

## Resume sequence
1. Verify experimental run and compare against verified baseline; revert experimental change if evidence warrants. 2. Profile Firefox and comparison route; avoid shifting latency to another module. 3. Add comparison-route benchmark and lazy-loading regression, larger dataset and real-device tests. 4. Implement v0.4.3 data integrity, versioned schemas, referential integrity, financial and storage failure tests. 5. Build structured itinerary, customer master, quotation revisions and secure backend in staged increments. 6. Pilot only after security and privacy gates. No real customer data in alpha.

## Acceptance gates
100% regression pass; median reload <=200ms and search <=300ms in comparable CI; measure comparison route independently; security, accessibility, recovery and pilot gates remain open. No production readiness claim. Hosting may cost money. No artificial adoption metrics.
