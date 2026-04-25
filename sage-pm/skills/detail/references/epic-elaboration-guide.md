# Epic Elaboration Guide

Type-specific context, brainstorm pattern, drafting rules, quality checklist, output paths, and next steps for elaborating **epic** artifacts.

---

## Context Reading Order

Read in this order — later files reference earlier ones:

1. **PRD** — capabilities, invariants, personas, domain lifecycle flows, capability-to-epic mapping
2. **Module design-decisions.md** — all D-{APP}-{nn} decisions relevant to this epic's capability area
3. **Platform platform-decisions.md** — DP-xx cross-cutting decisions
4. **Epic entry from breakdown** — description/outcome, all features (IDs, names), all stories per feature, design principles
5. **Existing epic doc** (if revising) — current content for revision context
6. **Plugin supporting files:** `references/epic-template.md`, plugin-level `references/guideline.md`

---

## Brainstorm Pattern

Present:

1. **Epic Summary** — ID, name, PRD capability it implements, feature count, story count
2. **Key Context** — PRD capability mapping, relevant D-{APP}-{nn}/DP-xx decisions, cross-epic dependencies
3. **Proposed Approach:**
   - Purpose/outcome, scope in/out, personas, features as shippable slices, success criteria
   - **Key Design Decisions** — decisions affecting feature scope or boundaries. For each: what's being decided, options considered, recommended approach, rationale
   - **User Journeys** — how primary actors move through this epic's features. Trace main happy path plus significant actor variants. Identify path divergence points
4. **Questions** — classify as **Blocking** (must resolve before feature elaboration) or **Non-blocking** (can resolve during feature elaboration)

---

## Drafting Rules

Draft per `references/epic-template.md` (10 sections). Key rules:

- Features must be shippable functional slices, not technical components
- Success criteria describe observable outcomes, not pass/fail checks
- Key Design Decisions documented with Options Considered, Chosen Approach, Rationale
- User Journeys traced at feature/capability level, not step-by-step UI flows
- Open Questions classified as blocking/non-blocking

---

## Quality Checklist (10 items)

- [ ] Focuses on capability and outcome, not activities or implementation
- [ ] Scope boundaries clearly separate from adjacent epics
- [ ] Features are shippable functional slices, not technical components
- [ ] Success criteria describe observable outcomes
- [ ] Dependencies at module/system level
- [ ] Cross-references follow convention
- [ ] No story-level rules, limits, or acceptance criteria
- [ ] Key design decisions documented with rationale
- [ ] User journeys trace all significant actor paths
- [ ] Open questions classified as blocking/non-blocking

---

## Output Paths

Create directory if needed:
```
{APP_ROOT}/epics/EP-{APP}-{nn}_{kebab-slug}/
{APP_ROOT}/epics/EP-{APP}-{nn}_{kebab-slug}/features/
```
Write to: `{EPIC_DIR}/EP-{APP}-{nn}_{kebab-slug}.md`

---

## Next Step Suggestions

- **Blocking questions exist:** "Resolve blocking open questions before proceeding to feature elaboration."
- **No blockers:** "Run `/sage-pm:review {path}` to validate, then `/sage-pm:detail FE-{APP}-{nn.n}` for the first feature."
