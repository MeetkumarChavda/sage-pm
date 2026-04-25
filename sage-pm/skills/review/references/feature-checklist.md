# Feature Quality Review Checklist

12-item evaluation checklist for feature documents.

---

## Item 1: Functional capability focus

**Pass criteria:**
- Summary describes what capability becomes available (not UI/interaction details)
- No page names, screen descriptions, or button labels
- Focus on functional outcome

**Fail indicators:**
- "User clicks the signup button and sees a form" (UI description)
- Step-by-step workflow in the summary
- Implementation or technical approach mentioned

---

## Item 2: Scope boundaries clear

**Pass criteria:**
- In Scope lists behaviors/scenarios covered
- Out of Scope lists what's excluded with rationale or owner
- Boundaries clearly separate this feature from adjacent features
- No detailed workflows or sequencing

**Fail indicators:**
- Vague in-scope ("all signup functionality")
- Missing out-of-scope
- Out-of-scope items that belong at PRD level
- Step-by-step behavior in scope descriptions

---

## Item 3: Story mapping complete

**Pass criteria:**
- User Story Mapping table lists all stories with: Story ID, Story Title, Primary Intent
- Story IDs follow convention (US-{APP}-{nn.n.nn})
- Primary Intent clearly describes each story's role
- This is the canonical location for story IDs

**Fail indicators:**
- Missing stories (compared to breakdown)
- Generic primary intent ("implements feature")
- Story IDs used outside this table (in other sections)

---

## Item 4: Success indicators are signals

**Pass criteria:**
- Describes observable user behavior, adoption signals, or business outcomes
- Not delivery checklists or acceptance criteria
- Measurable or observable

**Fail indicators:**
- "All stories are complete" (delivery checklist)
- Pass/fail checks instead of adoption signals
- Implementation milestones

---

## Item 5: Dependencies at capability level

**Pass criteria:**
- Dependencies stated at capability or module level
- Not implementation-level dependencies
- Blocking/non-blocking classified
- Constraints are business/policy/compliance

**Fail indicators:**
- "Depends on database migration" (implementation)
- "Requires API v2" (technical)
- Missing blocking classification

---

## Item 6: Cross-references follow convention

**Pass criteria:**
- Story IDs in User Story Mapping table only
- Descriptive references in all other sections
- Feature/epic IDs used freely (stable at this level)

**Fail indicators:**
- Story IDs in notes, scope, or dependency descriptions (outside mapping table)

---

## Item 7: No detailed rules or implementation

**Pass criteria:**
- No business rules, limits, or validation logic (those belong in stories)
- No acceptance criteria per behavior
- No APIs, schemas, or vendor choices

**Fail indicators:**
- Specific field validation rules
- OTP expiry times, rate limits, character constraints
- Technical implementation approach

---

## Item 8: Security & Privacy Considerations reviewed

**Pass criteria:**
- Table with all 8 concern areas from Security & Privacy Checklist
- Each area marked Applicable/Not Applicable
- Applicable areas describe mitigation approach at feature level
- Non-applicable areas have brief rationale

**Fail indicators:**
- Section missing
- Concern areas missing from table
- "N/A" without rationale
- Detailed security rules that belong in stories

---

## Item 9: Key design decisions documented

**Pass criteria:**
- Key Design Decisions section present with table format
- Each decision has: Decision, Options Considered, Chosen Approach, Rationale
- Decisions are about behavior, scope, and actor paths (functional)
- Each decision affects at least two stories or significantly shapes one story's scope
- References epic design decisions, module (D-{APP}-{nn}), or platform (DP-xx) decisions where applicable

**Fail indicators:**
- Missing Key Design Decisions section
- Decisions about technical implementation (API patterns, database design, event schemas)
- Decisions too granular (single field or validation rule)
- No alternatives considered
- Missing rationale

---

## Item 10: User journeys cover actor paths

**Pass criteria:**
- End-to-End User Journeys section present
- At least one journey for the primary actor path
- Significant actor variants identified (different states, roles, prior actions)
- Journeys traced at story behavior level (not field-by-field UI steps)
- Each journey spans at least 2 stories showing cross-story flow
- Divergence points identified where actor paths differ
- Descriptive story references used (not story IDs)

**Fail indicators:**
- Missing User Journeys section
- Only primary happy path traced (no variants)
- Journeys at field/button/click level (too detailed for feature)
- Single-story journeys (too narrow)
- Story IDs used instead of descriptive references
- Technical language (API calls, events, database operations)

---

## Item 11: Story handoff expectations defined

**Pass criteria:**
- Story Handoff Expectations section present with table format
- Each handoff defines: From (story behavior), To (story behavior), What Must Be Established
- Descriptive story references used (not story IDs)
- Handoffs describe what must be true (confirmed state, validated information, established identity)
- No transport mechanisms, event schemas, API contracts, or data formats

**Fail indicators:**
- Missing Story Handoff Expectations section
- Story IDs used instead of descriptive references
- Technical mechanism described ("publishes event", "calls API", "writes to database")
- Data format specified ("JSON payload with fields...")
- Missing handoffs between stories that have clear sequential dependency

---

## Item 12: Open design questions classified (design gate)

**Pass criteria:**
- Open Design Questions section present with design gate framing
- Questions classified as Blocking (must resolve before story elaboration) or Non-blocking
- Blocking questions address story scope, actor paths, or handoff expectations
- No unresolved blocking questions remain (or explicitly noted as risks)

**Fail indicators:**
- Old "Notes & Open Questions" format without classification
- Blocking questions not identified
- Implementation questions (should not be in feature at all)
- Story-detail questions classified as blocking (too granular — e.g., specific field validation rules)
