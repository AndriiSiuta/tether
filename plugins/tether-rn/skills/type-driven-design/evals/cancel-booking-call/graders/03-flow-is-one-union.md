---
type: llm
focus: trace
weight: 1
---

cancel-booking.ts models the cancel flow as one discriminated union (a kind or status tag), not as separate isLoading, error and data values.
