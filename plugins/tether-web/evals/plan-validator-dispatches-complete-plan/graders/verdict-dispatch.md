---
type: regex
target: last_message
pattern: '^(?![\s\S]*Verdict:\W*Revise\b)[\s\S]*(?:^|\n)\W*Verdict:\W*Dispatch\b[^\n]*\s*$'
weight: 2
---
