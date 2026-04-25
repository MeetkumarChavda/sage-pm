# Feature

## Feature Identification

**Feature ID:** [FEATURE-ID]
**Feature Name:** [Functional capability name]
**Epic Reference:** [Epic Name / ID]
**PRD Reference:** [PRD Name / Link]

---

## Summary
(What this feature enables.)

- Describe **what capability becomes available** as a result of this feature
- Focus on the functional outcome, not UI or interaction details

> Avoid describing how the user interacts with the system.

---

## Scope Boundaries

### In Scope
(What this feature is responsible for.)

- Behaviors or scenarios covered by this feature
- Functional responsibilities included

> Do not describe workflows, step-by-step behavior, or sequencing.

---

### Out of Scope
(What is explicitly excluded.)

- Scenarios intentionally not covered
- Related functionality deferred or owned elsewhere

> Use this section to prevent scope creep.

---

## Applicability & Preconditions (Feature-Level)
(Conditions common to all user stories under this feature.)

- Shared preconditions across stories
- Eligibility assumptions that apply to the entire feature
- Required high-level system state (if any)

> Do not define detailed permission or authorization rules here.
> Permissions and access control belong in **User Stories**.

---

## Key Design Decisions
(Design decisions surfaced during feature elaboration. These are functional choices that affect how stories within this feature are scoped and ordered.)

| Decision | Options Considered | Chosen Approach | Rationale |
|---|---|---|---|
| {What needed deciding} | {Alternatives evaluated} | {What was chosen} | {Why — functional impact} |

**Guidelines:**
- Decisions should be about **behavior, scope, and actor paths** — not implementation
- Each decision should affect at least two stories or significantly shape one story's scope
- Reference epic design decisions, module decisions (D-{APP}-{nn}), or platform decisions (DP-xx) where applicable
- If a decision was deferred, note it in Open Design Questions instead

> These are functional product decisions ("what happens to returning users?"), not technical decisions ("which API pattern?").

---

## User Story Mapping
(User stories that together implement this feature.
This is the canonical location for story IDs. Use descriptive references in other sections.)

| Story ID | Story Title | Primary Intent |
|----------|-------------|----------------|
| | | |

---

## End-to-End User Journeys
(How actors move through this feature's stories. Trace paths showing how stories connect to deliver the feature's capability.)

### Journey 1: {Primary Actor} — {Journey Name}
{One-line description of what the actor is trying to accomplish.}

**Path:** {Story A behavior} → {Story B behavior} → {Story C behavior} → {Outcome}

**Actor variants:**
- {Variant 1 — e.g., new vs returning, different roles}: {How the path differs}
- {Variant 2}: {How the path differs}

### Journey 2: {Actor} — {Journey Name}
{One-line description.}

**Path:** ...

**Actor variants:**
- ...

**Guidelines:**
- Trace at story behavior level — not field-by-field UI steps
- Cover the **primary happy path** plus **significant actor variants** (different states, roles, prior actions)
- Each journey should span at least 2 stories to show cross-story flow
- Identify where paths diverge — these divergence points often need their own stories or design decisions
- Use descriptive references to stories (not story IDs)

> If a journey reveals a missing story or scope gap, capture it in Open Design Questions.

---

## Story Handoff Expectations
(What each story must establish for subsequent stories. Defines the functional prerequisites between stories without prescribing mechanism.)

| From (Story Behavior) | To (Story Behavior) | What Must Be Established |
|---|---|---|
| {Descriptive reference to earlier story} | {Descriptive reference to later story} | {What state, data, or outcome the later story expects} |

**Guidelines:**
- Use descriptive story references (not IDs) — e.g., "email validation step" not "US-TM-01.1.01"
- Describe **what** must be true, not **how** it's communicated between stories
- Focus on: confirmed state, validated information, established identity, granted access
- Do NOT describe: transport mechanisms, event schemas, API contracts, data formats

> This table ensures stories don't make assumptions about prior steps that haven't been specified. It catches gaps before story elaboration, not during.

---

## Dependencies & Constraints
(High-level only.)

**Dependencies:**

| Dependency | What this feature needs | Blocking |
|---|---|---|
| | | Yes / No |

**Constraints:**

- (Business, policy, or compliance constraints)

> Dependencies must be stated at **capability or module level**, not implementation level.

---

## Success Indicators
(How we know this feature is working.)

- Observable user behavior or adoption signals
- Business or platform outcomes
- Support or operational indicators (high-level)

> These are **signals**, not acceptance criteria.

---

## Open Design Questions (Design Gate)
(Questions that must be resolved before proceeding to story elaboration. Unresolved questions here indicate the feature design is not yet ready for story-level specification.)

**Blocking (must resolve before story elaboration):**
- {Question that affects story scope, actor paths, or handoff expectations}

**Non-blocking (can resolve during story elaboration):**
- {Question that affects story detail but not structure}

> This section acts as a **design gate**. If blocking questions remain, resolve them before elaborating stories. Writing spec-grade stories with unresolved structural questions leads to cascading rework across multiple story documents.

---

## Security & Privacy Considerations
(Consult the Security & Privacy Checklist during elaboration. Document applicable concerns and how they are addressed in the feature design.)

| Concern Area | Applicable? | How Addressed |
|---|---|---|
| Authentication & Identity | | |
| Authorization & Access Control | | |
| Input Validation & Injection | | |
| Data Privacy & Compliance | | |
| Sensitive Data Protection | | |
| Audit & Accountability | | |
| Rate Limiting & Abuse Prevention | | |
| Communication Security | | |

> If no concerns apply to a specific area, mark "No" with brief rationale. If concerns apply, describe the mitigation approach at feature level — detailed rules and validation belong in user stories.

---

## Feature Quality Checklist
(Mandatory self-review before marking feature as Ready.)

- [ ] Focuses on functional capability, not UI or interaction details
- [ ] Scope boundaries clearly separate this feature from adjacent features
- [ ] All user stories are mapped with clear primary intent
- [ ] Success indicators describe observable outcomes, not delivery checklists
- [ ] Dependencies are at capability/module level, not implementation level
- [ ] Cross-references follow convention (story IDs in User Story Mapping; descriptive references elsewhere)
- [ ] No detailed business rules, acceptance criteria, or implementation details
- [ ] Security & Privacy Considerations reviewed against checklist — applicable concerns documented
- [ ] Key design decisions documented with rationale and alternatives considered
- [ ] User journeys trace all significant actor paths through this feature's stories
- [ ] Story handoff expectations define clear prerequisites between stories
- [ ] Open design questions classified as blocking/non-blocking — blocking questions resolved before story elaboration

---

## Revision History

- **[Date] -- v1.0 -- [Author] --** Initial draft
