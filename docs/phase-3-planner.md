# Phase 3 performance completion planner

Scope: v0.4.2 alpha, development branch only. Estimated 12.5–21 engineering hours excluding external dependencies; not a delivery promise.

| ID | Work | Exit checkpoint |
|---|---|---|
| P3.01 | Regression verification | All 36 executions pass |
| P3.02 | Firefox profiling | Median reload/navigation <=200ms in comparable CI; separate harness overhead |
| P3.03 | Supplier comparison | Open/search <=300ms; bounded options, correct selection and empty states |
| P3.04 | Scalability | 1k/10k/25k/50k realistic synthetic records, document quota limits and graceful failure |
| P3.05 | Resource efficiency | Profile storage, DOM, memory and repeated navigation; no reproducible unbounded growth |
| P3.06 | Device compatibility | Mobile viewport and throttling, actual low-end device checks when available |
| P3.07 | CI safeguards | Repeated samples, median and tail latency, artifacts, calibrated regression thresholds |
| P3.08 | Final verification | Full suite, benchmark comparison, limitations, recovery commit and documented exit review |

## Sequence
Session 1 regression, comparison, Firefox profiling; session 2 Firefox and scalability; session 3 scalability, memory, devices; session 4 devices and CI; session 5 final verification. Revisit failed checkpoints. No merge to main or real customer data. Do not weaken targets silently; document any approved exception. Device tests and storage migration may require external work.

## Evidence at planning
Run 48073309785 in progress: Chromium 12/12, median reload/search 170/12ms, comparison open/search 142/21ms; Firefox 12/12, 249/16ms, comparison 82/26ms; WebKit pending. Comparison measurements are single samples. Previous verified run 48072730799 33/33. Latest feature commit 47eb9c423ed0bf8d6cf7a17c0ee9d4c8c79479e5; tests 6cd34324f0ef8205e06ab219979a664bec2f7589.
