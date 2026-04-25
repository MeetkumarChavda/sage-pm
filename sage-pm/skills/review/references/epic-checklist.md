# Epic Quality Review Checklist

10-item evaluation checklist for epic documents.

---

## Item 1: Capability and outcome focus

**Pass criteria:**
- Purpose describes a capability and its outcome (not activities or tasks)
- Outcome is meaningful and ideally measurable
- Links to PRD goals/capabilities

**Fail indicators:**
- "Build the signup page" (activity-based)
- "Implement tenant creation" (task-based)
- No link to PRD capability
- Outcome is vague or unmeasurable

---

## Item 2: Scope boundaries clear

**Pass criteria:**
- In Scope lists capabilities and functional areas
- Out of Scope lists excluded capabilities with ownership
- Clearly separates this epic from adjacent epics
- No workflows, step-by-step behavior, or story-level rules

**Fail indicators:**
- UI-based scope ("all pages in the signup wizard")
- Missing out-of-scope
- Story-level details (OTP expiry, field validation)
- Adjacent epic responsibilities not mentioned

---

## Item 3: Features are shippable functional slices

**Pass criteria:**
- Feature Overview table lists features with: Feature ID, Feature Name, Brief Description
- Features are functional groupings (not technical components)
- Each feature represents a shippable unit of value
- This is the canonical location for feature IDs

**Fail indicators:**
- Features named after technical components ("API Layer", "Database Setup")
- Features too granular (single story scope)
- Features too broad (should be separate epics)
- Feature IDs used outside this table in other sections

---

## Item 4: Success criteria are outcomes

**Pass criteria:**
- Observable user outcomes
- Observable business or platform outcomes
- Not acceptance criteria or pass/fail checks
- Ideally measurable

**Fail indicators:**
- "All features are implemented" (delivery metric)
- Pass/fail checklist items
- Technical metrics (p95, uptime)

---

## Item 5: Dependencies at system level

**Pass criteria:**
- Dependencies at module/system level (not implementation)
- Cross-epic dependencies identified
- Organizational constraints noted
- Blocking/non-blocking classified

**Fail indicators:**
- "Depends on PostgreSQL 14+" (implementation)
- Missing blocking classification
- Story-level dependencies

---

## Item 6: Cross-references follow convention

**Pass criteria:**
- Feature IDs in Feature Overview table only
- Descriptive references in other sections
- No story IDs anywhere in the epic document
- Epic-level IDs used freely

**Fail indicators:**
- Story IDs (US-{APP}-{nn.n.nn}) anywhere in the document
- Feature IDs scattered outside Feature Overview table

---

## Item 7: No story-level details

**Pass criteria:**
- No story-level rules, limits, or acceptance criteria
- No detailed workflows or step sequences
- No NFR numbers
- No implementation/architecture details

**Fail indicators:**
- OTP expiry times, rate limits, field constraints
- Step-by-step user flows
- Specific error messages
- API or schema details

---

## Item 8: Key design decisions documented

**Pass criteria:**
- Key Design Decisions section present with table format
- Each decision has: Decision, Options Considered, Chosen Approach, Rationale
- Decisions are about scope, boundaries, and behavior (functional)
- Each decision affects at least two features or significantly shapes one feature's scope
- References module (D-{APP}-{nn}) or platform (DP-xx) decisions where applicable

**Fail indicators:**
- Missing Key Design Decisions section
- Decisions about technical implementation (database, API, infrastructure)
- Decisions too granular (story-level choices)
- No alternatives considered (suggests not a real decision)
- Missing rationale

---

## Item 9: User journeys cover actor paths

**Pass criteria:**
- Epic-Level User Journeys section present
- At least one journey for the primary actor path
- Significant actor variants identified (different roles, plan types, prior states)
- Journeys traced at feature/capability level (not step-by-step UI flows)
- Each journey spans at least 2 features showing cross-feature flow
- Divergence points identified where actor paths differ

**Fail indicators:**
- Missing User Journeys section
- Only primary happy path traced (no variants)
- Journeys at field/button level (too detailed for epic)
- Single-feature journeys (too narrow)
- Technical language in journey descriptions (API calls, events, database operations)

---

## Item 10: Open questions classified (design gate)

**Pass criteria:**
- Open Questions section present with design gate framing
- Questions classified as Blocking (must resolve before feature elaboration) or Non-blocking
- Blocking questions address feature scope, actor paths, or cross-feature boundaries
- No unresolved blocking questions remain (or explicitly noted as risks)

**Fail indicators:**
- Old "Notes & Open Questions" format without classification
- Blocking questions not identified
- Story-level questions classified as blocking (too granular)
- Implementation questions (should not be in epic at all)
