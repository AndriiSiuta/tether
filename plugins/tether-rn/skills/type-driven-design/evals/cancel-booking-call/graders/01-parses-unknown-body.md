---
type: llm
focus: trace
weight: 1
---

cancel-booking.ts reads the response body as unknown and parses it in or next to the api function; the body is never cast to the success type with as.
