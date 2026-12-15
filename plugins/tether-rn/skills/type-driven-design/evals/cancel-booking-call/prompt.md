---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

our RN app (redux toolkit + rtk query, react navigation 7) needs a Cancel booking button on the booking details screen. endpoint is POST /bookings/{id}/cancel, backend answers 200 with { succeeded, errorMessage, data: { status } } and sometimes succeeded is false with a message we should show. the call can take up to 60s and sometimes times out. write the typescript for the api call, the types and the hook the screen uses (no need for the screen JSX). there's no repo here so stub what you need, put it all in one file cancel-booking.ts
