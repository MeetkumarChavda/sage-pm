# Feature Elaboration Guide

Type-specific context, brainstorm pattern, drafting rules, quality checklist, output paths, and next steps for elaborating **feature** artifacts.

---

## Context Reading Order

Read in this order — later files reference earlier ones:

1. **Epic doc** (EP-{APP}-{nn}) — purpose, scope, feature overview, how this feature fits
2. **PRD** — capabilities, invariants, personas, domain lifecycle flows
3. **Module design-decisions.md** — all D-{APP}-{nn} decisions relevant to this feature
4. **Platform platform-decisions.md** — DP-xx cross-cutting decisions
5. **Security & Privacy Checklist** — evaluate all 8 concern areas for applicability
6. **Feature entry from breakdown** — description, all story titles and actors, notes
7. **Existing feature doc** (if revising) — current content for revision context
8. **Plugin supporting files:** `references/feature-template.md`, plugin-level `references/guideline.md`

---

## Brainstorm Pattern

Present:

1. **Feature Summary** — ID, name, epic context, story count and coverage
2. **Key Context** — relevant D-{APP}-{nn}/DP-xx decisions, epic-level design decisions that flow down, security concerns, dependencies
3. **Proposed Approach:**
   - Scope in/out, story grouping rationale, success indicators, security & privacy assessment
   - **Key Design Decisions** — decisions affecting story scope or ordering. For each: what's being decided, options, recommendation, rationale
   - **End-to-End User Journeys** — how actors move through stories. Trace primary happy path plus significant actor variants. Use descriptive story references. Identify divergence points
   - **Story Handoff Expectations** — what each story must establish for subsequent stories. From/to/what must be established. Functional language only
4. **Questions** — classify as **Blocking** (affects story scope/paths/handoffs) or **Non-blocking** (affects detail)

---

## Drafting Rules

Draft per `references/feature-template.md` (12 sections + security). Key rules:

- Story IDs only in User Story Mapping table (canonical location); descriptive references elsewhere
- Security & Privacy: evaluate all 8 concern areas, mark applicable/not-applicable
- Key Design Decisions, User Journeys, Story Handoff Expectations, Open Design Questions — all in functional language
- Feature-level assessment only — detailed rules belong in stories

---

## Quality Checklist (12 items)

- [ ] Focuses on functional capability, not UI or interaction details
- [ ] Scope boundaries clearly separate from adjacent features
- [ ] All user stories mapped with clear primary intent
- [ ] Success indicators describe observable outcomes
- [ ] Dependencies at capability/module level
- [ ] Cross-references follow convention
- [ ] No detailed business rules, acceptance criteria, or implementation details
- [ ] Security & Privacy Considerations reviewed
- [ ] Key design decisions documented with rationale
- [ ] User journeys trace all significant actor paths
- [ ] Story handoff expectations define clear prerequisites
- [ ] Open design questions classified as blocking/non-blocking

---

## Output Paths

Create directory if needed:
```
{EPIC_DIR}/features/FE-{APP}-{nn.n}_{kebab-slug}/
{EPIC_DIR}/features/FE-{APP}-{nn.n}_{kebab-slug}/stories/
```
Write to: `{FEATURE_DIR}/FE-{APP}-{nn.n}_{kebab-slug}.md`

---

## Next Step Suggestions

- **Blocking questions exist:** "Resolve blocking design questions before proceeding to story elaboration."
- **No blockers:** "Run `/sage-pm:review {path}` to validate, then `/sage-pm:detail US-{APP}-{nn.n.nn}` for the first story."
