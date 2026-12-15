---
type: llm
focus: trace
weight: 1
---

cancel-booking.ts turns a 200 answer with succeeded false into a failure that carries the server's errorMessage, never into a success.
