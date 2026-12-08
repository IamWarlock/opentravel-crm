# Phase 3 verification report — 2026-12-08

Status: substantial engineering work verified; Phase 3 exit not yet approved. Development only, fictional data. Main unchanged.

## Verified recovery point
Commit 84bdb05b586f6711ef67754ab9d6f37209ccb310, run https://github.com/IamWarlock/opentravel-crm/actions/runs/48074069003, all 48/48 browser executions passed (16 each Chromium, Firefox, WebKit). Latest CI report/heap sampling commits 6152ae7aa2f86b5c3090a0c46fdf73e228e241fc and 3a6bbc3f65e13c19efcc2b528c50f34827f93b1b, runs 48074135525 and 48074209156 pending full verification at report time.

## Repeated benchmark medians (ms, five samples, same verified run)
| Engine | Reload/navigation | Enquiry search | Comparison open | Comparison search |
|---|---:|---:|---:|---:|
| Chromium | 170 | 15 | 130 | 12 |
| Firefox | 241 | 24 | 74 | 18 |
| WebKit | 71 | 24 | 59 | 18 |
Targets unchanged: 200 reload, 300 search and comparison. Firefox misses reload. Firefox instrumented data load 6–10ms, overview 1–3ms, rows 2–3ms, navigation duration 149–172ms; end-to-end repeated profile median 257ms. Browser/test overhead and unmeasured work contribute; not proven exclusive cause. Later run 48074135525 Firefox reload 360ms; runner variance material. Do not certify target or change it silently.

## Realistic capacity
All three engines stored and edited 1k and 10k records, with 10k JSON 3,007,781 characters. 25k (7,552,781 chars) and 50k (15,127,781 chars) exceeded localStorage quota in every engine; previous stored data unchanged. Simulated app-level write failure also passed across all engines. Not a universal record limit. Need IndexedDB or planned PostgreSQL for larger datasets; no production capacity claim. Large-dataset delete/backup benchmarks remain pending.

## Resource/device
Six repeated navigation cycles in 360x800 viewport: 1085 DOM elements and four bounded timing measures in all three engines, no horizontal overflow; Chromium 4x CPU throttle. This is a short DOM/resource test, not proof of absence of leaks. Latest heap sampling pending. Actual phone/laptop and manual usability checks remain required.

## CI
JSON reporter and artifact upload added. Five-sample medians and nearest-rank p95 for profile; five-sample p95 equals maximum, not robust tail estimate. Target warnings at original 200/300ms; provisional severe regression guard 1000ms, not an acceptance target. Missing results fail guard. Need calibrate tighter regression guard across comparable runners.

## Work package status
P3.01 verified 48/48 at recovery point; latest changes pending.
P3.02 profiled, target unmet Firefox.
P3.03 repeated comparison timing targets met in verified run; large offer list benchmark remains.
P3.04 tested requested dataset sizes and quota handling; capacity beyond 10k not supported in local alpha with realistic fixture; delete/backup measurements pending.
P3.05 DOM/measure stability verified; heap sampling pending and longer-run tests required.
P3.06 emulated mobile and Chromium CPU throttling verified; real devices pending.
P3.07 reporting/guard implemented, verification and threshold calibration pending.
P3.08 this report and recovery point saved; exit remains open until unmet requirements resolved or explicitly approved as exceptions.
