---
name: writing-review-comments
description: Use when review findings are about to reach a person - a conventions-reviewer or code-reviewer table turned into pull request comments, a review of a colleague's PR on Azure DevOps or GitHub, a reply in a PR thread - and the wording, the tone or what to post is being decided.
---

# Writing review comments

Read `.claude/tether-web.md` first; where it differs from this file, it wins.

## Overview

A reviewer table is written for an agent: an id, a `path:line`, a verdict, no praise. A pull request comment is written for a person who spent days on the change. The finding stays exactly as precise. What changes is everything around it: the author hears what works, why the rule exists, and what to write instead, as a proposal from a colleague rather than a verdict.

Each comment has four parts, in this order:

1. **Warmth.** Thank or credit something real and specific in that part of the change. Skip it if nothing honest fits; never invent praise.
2. **The id and the line.** `CON-12` at `orders.store.ts:41`, so the author can look it up and nobody argues the rule in the thread.
3. **Why.** One sentence on what the rule protects, from [the constitution's reasons](../constitution/references/why.md) or the convention's own text. Never a lecture.
4. **The proposal.** Concrete code to write instead (a `suggestion` block on GitHub, a fenced block on Azure DevOps), asked as a question: "Could we…?", "What do you think about…?".

## From finding to comment

| Finding | Comment | Where |
|---|---|---|
| `conventions-reviewer` row, `fail` | The four parts. Make it clear the change is needed before merge, kindly: "this one we need before merging". | Inline, on `path:line` |
| `conventions-reviewer` row, `unverified` | A question, not a claim: "I couldn't tell whether… could you check?" | Inline |
| `code-reviewer` finding, `blocker` or `major` | The four parts, plus how to reproduce it (the path, the empty or failing case). Clear that it blocks merge. | Inline |
| `code-reviewer` finding, `minor` | Starts with `Optional:`. The author can say no. | Inline |
| `SPEC D<n> missing` | Names the decision and asks whether it moved to a follow-up. | Summary |
| `SPEC D<n> met`, `pass`, `n/a` rows | No comment. | — |
| An idea no rule id covers | Starts with `Idea:` and cites no id. It is never written as a violation. | Inline or summary |

## The summary comment

One comment on the pull request itself, posted with the inline ones:

- Thanks first, naming what the change does well, in one or two sentences.
- The count: how many comments need a change before merge, and how many are optional.
- An offer to pair or talk when there is a `blocker` or more than three needed changes.
- When the author fixes a comment, reply on that thread with thanks and resolve it. Never resolve it silently.

## Tone

- "We" and "could we", not "you should". The code is shared; the author is not on trial.
- One finding per comment. A comment with three asks gets one answer.
- No "just", "simply", "obviously", "clearly", "why didn't you". No sarcasm, no rhetorical questions.
- At most one emoji per comment, and only where the team's threads already use them.
- Write in the language the PR thread uses. The id, the code and the path stay as they are.
- Vary the warmth. The same "Great work!" on ten comments reads as a template.

## Posting

Show the owner every draft first: the summary and each inline comment with its `path:line`. A comment goes out under the owner's name, so nothing is posted until they say so. Then post through the host the rules file's `pr` key names: the Azure DevOps pull-request thread tools for `ado`, `gh api repos/{owner}/{repo}/pulls/{n}/reviews` with a `comments` array (one review, not one notification per comment) for `github`. Posting is a separate step the owner approves. Never post from inside a reviewer agent, which is read-only.

## Example

Reviewer row:

```markdown
| CON-12 | fail | `libs/orders/data-access/src/lib/store/orders.store.ts:41` — `orders.sort(byDate)` sorts the array the store holds in place |
```

Comment:

> Thanks for pulling the sorting into the store, the component reads so much cleaner now 🙏
>
> One for `CON-12` here: `sort` changes the array the store already holds, so the reference stays the same and the list doesn't re-render. Could we build a new array instead?
>
> ```suggestion
> patchState(store, (state) => ({ orders: state.orders.toSorted(byDate) }));
> ```

## Common mistakes

- **Pasting the table.** A `Rule | Verdict | Evidence` row in a PR thread reads as a bot.
- **Warmth with no finding.** Praise so long that the ask gets lost. The thanks is one sentence.
- **A finding with no why.** "CON-1, please fix" leaves the author guessing what the rule protects.
- **An idea dressed as a rule.** A preference cited with a made-up id, or an `Idea:` written as "must".
- **Posting before the owner reads.** Every comment speaks in their name.
