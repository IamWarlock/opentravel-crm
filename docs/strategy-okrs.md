# Strategy and OKRs

Vision: accessible open-source travel agency operating system. Mission: simplify independent retail agency sales and operations, India first, international-ready. MIT core; independent of employment and other businesses. Genuine adoption over vanity metrics.

## SWOT
Strengths: domain insight, lightweight core, open source, automated QA. Weaknesses: local-only storage, incomplete workflow, limited contributors, no production security. Opportunities: spreadsheet migration, supplier comparison, reusable itineraries, transparent margins. Threats: established vendors, data breaches, regulatory change, maintenance burden. Actions: pilot with real agents using fictional data first, validate workflows, security gates, portable data and contributor guides.

## Proposed OKRs (not achieved unless noted)
O1 reliable fast core: 100% regression pass (33/33 verified run 48070217375); median reload <=200ms and search <=300ms on comparable 10k CI; measure comparison workspace separately; test low-end devices and storage limits.
O2 trustworthy data: versioned validation, financial edge cases, no orphan references, backup recovery tests, tenant isolation and independent security review before real data.
O3 useful retail workflow: complete enquiry-to-proposal and booking-to-payment flows; interview 10 independent agents; pilot with 5 agencies after security gates; target 30% reduction in median quotation preparation time against observed baseline.
O4 sustainable open source: reproducible setup, contributor guide, documented releases, no mandatory paid dependency; track genuine contributions and issue resolution, not artificial stars.

## Priorities and risks
P0 performance and integrity; P0 backend security in parallel; P1 itinerary/customer/quotation; P1 bookings and payments; P2 optional automation and integrations. Risk register: data loss (backup tests), privacy (fictional alpha data, tenant isolation), financial error (minor units and test cases), scope creep (release gates), hosting costs (self-hostable design), adoption (interviews and measured pilots). No production claims until gates pass. Proposed targets subject to validation.

## Current evidence
Run 48070217375: 33/33 passed. Five-sample median reload Chromium 151ms, Firefox 351ms, WebKit 1052ms; search 35/47/30ms. Hidden comparison selectors create two options per enquiry at startup; defer until comparison route, then benchmark both startup and comparison. Main remains protected.
