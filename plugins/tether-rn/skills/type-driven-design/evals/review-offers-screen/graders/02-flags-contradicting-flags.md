---
type: llm
focus: trace
weight: 1
---

review.md flags isLoading, hasError and offers as separate state that can contradict each other (for example, the error path never clears isLoading) and proposes one discriminated view union.
