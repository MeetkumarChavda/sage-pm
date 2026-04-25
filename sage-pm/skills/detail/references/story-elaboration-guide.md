# Story Elaboration Guide

Type-specific context, brainstorm pattern, drafting rules, quality checklist, output paths, and next steps for elaborating **user story** artifacts.

---

## Context Reading Order

Read in this order — later files reference earlier ones:

1. **Feature doc** (FE-{APP}-{nn.n}) — scope, story mapping, security concerns, dependencies
2. **Epic doc** (EP-{APP}-{nn}) — purpose, feature overview, epic scope
3. **PRD** — capabilities, invariants, personas, domain lifecycle flows
4. **Module design-decisions.md** — all D-{APP}-{nn} decisions affecting this story
5. **Platform platform-decisions.md** — DP-xx cross-cutting decisions
6. **ALL prior stories in the same feature** — critical for continuity: session state, records, scope handoffs, established patterns
7. **Story entry from breakdown** — title, actor, notes
8. **Plugin supporting files:** `references/story-template.md`, `references/story-conventions.md`, `references/story-quality-checklist.md`

---

## Brainstorm Pattern

Present:

1. **Story Summary** — ID, title, type, actor, where it fits in the flow
2. **Key Context** — relevant D-{APP}-{nn}/DP-xx decisions, scope boundaries with adjacent stories, data from prior steps, applicable security concerns
3. **Proposed Approach** — main flow, alternate flows, failure flows, key fields, scope boundaries, story-specific considerations
4. **Questions** — ambiguities, decisions needing input, scope boundary clarifications

---

## Drafting Rules

Draft all 16 sections per `references/story-template.md`. Apply all conventions from `references/story-conventions.md`. Key rules:

- Match style, precision, and structure of existing elaborated stories
- Specific values, not vague terms ("10 minutes" not "a reasonable time")
- Descriptive cross-references in flows; story IDs only in Dependencies section

---

## Quality Checklist (16 items)

Evaluate against all 16 items in `references/story-quality-checklist.md`.

**Critical verification pass — search the draft for:**
- Technical terms (API, database, endpoint, schema, Redis, etc.) → replace with business language
- Story IDs outside Dependencies and Metadata → replace with descriptive references
- Missing End State on any flow
- Missing Recovery path on any failure flow
- Missing audit event for any user-facing action or state change

Mark all checklist items [x] in output.

---

## Output Paths

Write to: `{STORY_DIR}/US-{APP}-{nn.n.nn}_{kebab-slug}.md`

---

## Next Step Suggestions

- "Run `/sage-pm:review {path}` to validate."
