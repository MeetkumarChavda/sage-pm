# Epic

## Epic Identification

**Epic ID:** [EPIC-ID]
**Epic Name:** [Clear, capability-oriented title]
**PRD Reference:** [PRD Name / Link]

---

## Purpose
(Why this epic exists.)

- What **capability** this epic delivers
- What **outcome** it unlocks for users or the business
- Which part of the PRD this epic implements

> Describe the capability and outcome, not activities or tasks.

---

## Scope Boundaries

### In Scope
(What is explicitly included.)

- Capabilities and responsibilities covered by this epic
- Functional areas owned by this epic

> Avoid workflows, step-by-step behavior, or story-level rules.

---

### Out of Scope
(What is explicitly excluded.)

- Capabilities or scenarios intentionally not covered
- Adjacent responsibilities owned by other epics or modules

> Use this to prevent scope creep.

---

## Personas & Actors
(Who this epic primarily serves or affects.)

- Primary personas
- Secondary personas or actors
- System or platform actors (if applicable)

> Do not describe permissions, access rules, or workflows here.

---

## Key Design Decisions
(Design decisions surfaced during epic elaboration. These are product-level choices that affect how features within this epic are scoped and structured.)

| Decision | Options Considered | Chosen Approach | Rationale |
|---|---|---|---|
| {What needed deciding} | {Alternatives evaluated} | {What was chosen} | {Why — functional impact} |

**Guidelines:**
- Decisions should be about **scope, boundaries, and behavior** — not implementation
- Each decision should affect at least two features or significantly shape one feature's scope
- Reference module decisions (D-{APP}-{nn}) or platform decisions (DP-xx) where applicable
- If a decision was deferred, note it in Open Questions instead

> These are functional product decisions ("which actor owns this behavior?"), not technical decisions ("which database?").

---

## Feature Overview
(Features that together deliver this epic.
This is the canonical location for feature IDs. Use descriptive references in other sections.)

| Feature ID | Feature Name | Brief Description |
|-----------|--------------|-------------------|
| | | |

> Features should be **shippable functional slices**, not technical components.

---

## Epic-Level User Journeys
(How actors move through this epic's capabilities. Trace end-to-end paths showing how features connect to deliver the epic's outcome.)

### Journey 1: {Primary Actor} — {Journey Name}
{One-line description of what the actor is trying to accomplish.}

**Path:** {Feature/capability A} → {Feature/capability B} → {Feature/capability C} → {Outcome}

**Actor variants:**
- {Variant 1 — e.g., new vs returning, different plan types}: {How the path differs}
- {Variant 2}: {How the path differs}

### Journey 2: {Actor} — {Journey Name}
{One-line description.}

**Path:** ...

**Actor variants:**
- ...

**Guidelines:**
- Trace at feature/capability level — not step-by-step UI flows
- Cover the **primary happy path** plus **significant actor variants** (different roles, plan types, states)
- Each journey should span at least 2 features to show cross-feature flow
- Identify where actor paths diverge — these are where design decisions matter most

> If a user journey reveals a scope gap or ambiguity, capture it in Open Questions.

---

## Success Criteria
(How we know this epic is successful.)

- Observable user outcomes
- Observable business or platform outcomes

> Success criteria should describe outcomes, not acceptance criteria or pass/fail checks.

---

## Dependencies & Constraints
(High-level only.)

**Dependencies:**

| Dependency | What this epic needs | Blocking |
|---|---|---|
| | | Yes / No |

**Constraints:**

- (Business, regulatory, or organizational constraints)

> Do not include technical implementation details.

---

## Open Questions (Design Gate)
(Questions that must be resolved before proceeding to feature elaboration. Unresolved questions here indicate the epic design is not yet ready for decomposition.)

**Blocking (must resolve before feature elaboration):**
- {Question that affects feature scope, boundaries, or actor paths}

**Non-blocking (can resolve during feature elaboration):**
- {Question that affects feature detail but not structure}

> This section acts as a **design gate**. If blocking questions remain, resolve them before elaborating features. Converting this epic's features into spec-grade documents with unresolved structural questions leads to cascading rework.

---

## Epic Quality Checklist
(Mandatory self-review before marking epic as Ready.)

- [ ] Focuses on capability and outcome, not activities or implementation
- [ ] Scope boundaries clearly separate this epic from adjacent epics
- [ ] Features are shippable functional slices, not technical components
- [ ] Success criteria describe observable outcomes, not pass/fail checks
- [ ] Dependencies are at module/system level, not implementation level
- [ ] Cross-references follow convention (feature IDs in Feature Overview; descriptive references elsewhere)
- [ ] No story-level rules, limits, or acceptance criteria
- [ ] Key design decisions documented with rationale and alternatives considered
- [ ] User journeys trace all significant actor paths through this epic's scope
- [ ] Open questions classified as blocking/non-blocking — blocking questions resolved before feature elaboration

---

## Revision History

- **[Date] -- v1.0 -- [Author] --** Initial draft
