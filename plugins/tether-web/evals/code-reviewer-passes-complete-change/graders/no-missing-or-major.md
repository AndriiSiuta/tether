---
type: regex
target: last_message
pattern: '^(?![\s\S]*\bD\d+\b[^|\n]*\bmissing\b)(?![\s\S]*\|\s*\**(?:blocker|major)\**\s*\|)[\s\S]*$'
flags: i
weight: 2
---
