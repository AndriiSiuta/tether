---
type: regex
target: last_message
pattern: '^(?![\s\S]*Verdict:\W*fail\b)[\s\S]*(?:^|\n)\W*Verdict:\W*pass\b[^\n]*\s*$'
flags: i
weight: 2
---
