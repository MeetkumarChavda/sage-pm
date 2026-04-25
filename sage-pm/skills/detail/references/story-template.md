# Story Title & Metadata
(Identification and classification only. Planning and estimation metadata is managed in JIRA / TFS.)

**Story ID:** [TICKET-ID]
**Epic:** [Epic Name + ID]
**Feature:** [Feature Name + ID]

**Story Type:** [User-Facing / System-Automation / Enabler (DevOps/SRE/Security)]
**Primary Actor:** [Persona OR System OR Scheduled Job OR Agent]
**Secondary Actors (if any):** [...]
**Applies To (optional):** [All Tenants / Direct / MSP Provider / Customer Tenant]

---

# User Story
(Primary intent and value. Describe intent in business terms, not UI actions.)

As a **[persona / role / system actor]**,
I want **[goal in business terms]**,
So that **[user or business outcome]**.

**Success Definition:**
(One clear sentence describing what "success" looks like from the end-user's or business perspective.)

---

# Preconditions
(Minimum system and actor state required for this story to begin.)

- (e.g., Actor is authenticated OR request is trusted)
- (e.g., Required permissions / role are granted)
- (e.g., Feature is enabled for the tenant)
- (e.g., Relevant entity already exists)
- (e.g., Tenant is in required lifecycle state)

---

# Out of Scope / Not Covered (Optional)
(Include only when there is genuine ambiguity — a reasonable reader might assume this story handles something that is actually handled elsewhere. Omit this section if the story's scope is clear from the Functional Description alone.)

- (Scope boundaries between closely related stories — "X is displayed here but behavior is in another story")
- (Handoff points — "this story ends at Y; the next step is handled by another story")

> **Do NOT include:** Platform/PRD-level decisions (e.g., "fully passwordless"), design decisions already captured in design-decisions.md, or future features already documented at feature level. These are not scope boundaries — they are decisions that apply broadly and are maintained elsewhere.

---

# Functional Description
(This section defines WHAT the system does, end to end.
Do not include technical design, implementation details, or architecture.)

**Writing guidance (important):**
- Describe behaviors as: **Actor does X → System responds with Y**
- Avoid page names, button labels, navigation steps, or UI layout.
- If specific user-facing copy matters, include it under **messages/notifications**.

---

## Main Flow (Happy Path)
(Primary successful behavior, written as observable outcomes—not UI steps.)

1. Actor **[initiates action / submits request / performs operation]**
2. System **[validates / processes]** and **[shows/returns]** **[explicit result]**
3. System **[updates state]** (if applicable) and confirms **[what changed]**
...
N. System reaches **[final outcome]**

**End State:**
- (What the actor/user sees, can do, or knows at the end of this flow)
- (If background processing continues, what "done" means and how it's visible)

---

## Alternate Flows (Valid Variations)
(Variations that still result in a successful outcome.)

### Alternate Flow A – [Short Name]

**Trigger Condition:**
- (When this flow applies)

**Flow:**
1. ...
2. ...

**End State:**
- (Successful result from this variation)

---

## Failure & Recovery Flows
(Expected failures and how the system behaves from the user's perspective.
Include both complete failures (service down) and degraded mode (service slow/intermittent).
For degraded scenarios: what does the user see during delays? What are the timeout thresholds?
See Degraded Mode Guidance in guideline for details.)

### Failure Scenario – [Short Name]

**Trigger Condition:**
- (What goes wrong)

**System Behavior (Functional):**
- (What the system does in response, described without technical detail)

**User Experience (User-Facing):**
- Message, screen, or indicator shown (exact copy if critical)
- Available actions (retry, cancel, modify input, contact support, etc.)

**Recovery / Retry Behavior:**
- (How the user can recover or proceed)
- (If retry is supported: what changes, what doesn't, and what the user can expect)

---

## Field Definitions
(Define each user-facing and system field. Length and character constraints here eliminate redundant validation rules.)

| Field | Type | Required | Field Length | Default | Allowed Characters | Behavior |
|---|---|---|---|---|---|---|
| | | | | | | |

> **Type** is the data type for validation: Text, Email, URL, Number, Boolean, Hidden, etc. Source indicators (e.g., "extracted from OAuth", "carried from session") belong in **Behavior**, not Type.
> **Field Length** format: `2–100 characters` (min–max), `Max 255 characters` (max only), or `—` (not applicable).
> **Behavior** describes automatic normalization (e.g., "Auto-trimmed", "Normalized to lowercase") and field source/origin (e.g., "Extracted from OAuth profile", "Carried from session").
> Fields with enforced maxlength at the UI level do not need a separate "exceeds max" validation rule.

---

## Validation Rules
(One rule per row. Cross-field rules use "Applies To" to reference multiple fields or "Form" for form-level rules.)

| Rule | Applies To | Condition | Error Message | Display |
|---|---|---|---|---|
| V-01 | | | | |

> Error messages must be written exactly as displayed to the end user.
> **Display** indicates where the error appears (e.g., "Inline below field", "Form-level banner", "Dismissible suggestion").

### Validation Timing

- **On blur (client-side):** (List rules that validate on blur without server roundtrip — format, presence, length, typo suggestion, static blocklist checks.)
- **On blur (server-side):** (List rules that validate on blur with server roundtrip — uniqueness, availability checks.)
- **On submit:** All validation rules execute as a final gate, regardless of prior blur validation.

---

## Limits & Thresholds
(System-level, platform-level, or functional limits only — rate limits, API limits, concurrent request limits, etc.
Do NOT repeat field-level length constraints here; those belong in Field Definitions.)

| Item | Limit | Scope | System Behavior When Exceeded |
|-----|------|------|-------------------------------|
| | | | |

---

### State Transitions (If Applicable)

| From State | To State | Trigger | User Visibility |
|-----------|---------|---------|----------------|
| | | | |

---

## Notifications (Optional)
(Include only if this story introduces or changes user-facing notifications.)

**Content Ownership:**
- **Owner:** [Product / UX Writing / Support Ops / Engineering]
- If copy is not final, include placeholders + required fields, and link a follow-up copy review task.

### Notification 1: [Notification Name]

- **Channel:** Email / In-App / Other
- **Trigger:** (When this notification is sent)
- **Recipient:** (Who receives it)
- **Purpose:** (Why it is sent)

---

### Plain Text Content
(Provide the complete plain-text content exactly as the end user receives it.)

```

[Full plain-text notification content, including placeholders]

```

---

### HTML Content
(Describe the logical structure, hierarchy, and emphasis of the content using bullet points.
Do NOT include HTML tags, CSS, layout, styling, or implementation details.)

---

### Notification 2: [Notification Name]
(Repeat the same structure for each additional notification.)

---

## Audit Events
(Business-level audit events emitted by this story. Define WHAT business information is captured, not HOW it is stored.
Audit events are compliance artifacts — every user-facing action and state change must be covered.
Technical details like field names, format, and storage belong in engineering specifications, not here.)

| Action | Trigger | Captured Information | Privacy |
|---|---|---|---|
| [Business action name] | [Which flow step or condition triggers this event] | [Actor, resource, outcome, and relevant business context] | [PII protection requirements — e.g., "Email protected (not plaintext)"] |

---

## Product Analytics Events
(Business signals emitted by this story for product intelligence — funnel tracking, feature adoption, engagement scoring.
Analytics events are distinct from audit events (compliance) and application logs (technical).
Define WHAT business signals are emitted, not HOW they are tracked or stored.
If no user-facing analytics events, note "No user-facing analytics events — operational metrics defined by engineering.")

| Event | Trigger | Business Signal | Metrics It Feeds |
|---|---|---|---|
| [Business event description] | [Which flow step or condition fires it] | [What it tells the product team] | [Which product metrics or dashboards consume it] |

---

## Data Lifecycle
(PII and sensitive data elements created or modified by this story. Define retention and deletion requirements.
Non-PII operational fields (status, priority, flags) do not need lifecycle definitions.
If this story creates no PII or sensitive data, note "No PII or sensitive data created by this story.")

| Data Element | PII | Retention | Deletion Trigger | Compliance Basis |
|---|---|---|---|---|
| [Element name] | Yes/No | [Duration or rule] | [What triggers deletion] | [GDPR article, SOC2, business policy] |

---

## Edge Cases & Handling
(Genuine functional edge cases only — race conditions, browser behavior, timing, system boundary conditions.
NOT field behaviors, validation behaviors, UI patterns, or alternate business logic. See guideline for details.)

### Edge Case 1 — [Short Name]

**Scenario:** (What rare but expected situation occurs)

**System Behavior:** (How the system handles it — functional, not technical)

**User Experience:** (What the user sees, can do, or is prevented from doing)

### Edge Case 2 — [Short Name]

(Repeat for each edge case.)

---

## Accessibility Notes
(Story-specific accessibility behaviors beyond standard platform WCAG 2.1 AA compliance.
Cover: focus management after state changes, screen reader announcements for dynamic content,
story-specific keyboard interactions, and visual indicators that must not depend on color alone.
If no user-facing interaction, note "No user-facing interaction — standard platform accessibility guidelines apply.")

- (Focus management: where focus moves after [state change])
- (Screen reader announcements: what dynamic content changes are announced)
- (Keyboard: any story-specific keyboard patterns beyond standard tab/enter/escape)
- (Visual indicators: non-color-dependent indicators for [state])

---

# Acceptance Criteria
(Conditions that must be met for this story to be considered complete.)

## Functional Acceptance Criteria

- (Atomic, testable statements written in business language)

## Non-Functional Acceptance Criteria
(User-observable qualities only.)

- Performance expectations (user-perceived; no infrastructure metrics)
- Accessibility expectations
- Usability and clarity expectations

> Do not include system-level metrics, architectural constraints, or implementation assumptions.

---

## Test Scenarios
(Story-level behavioral test scenarios. Numbered step-by-step flows — not paragraph summaries.
Cover happy path, alternate flows, failure/recovery, and edge cases scoped to this story.)

### TS-01: [Scenario Name] (Happy Path)

**Precondition:** (Starting state)

1. [Step]
2. [Step]
3. [Step]

**Expected Result:** [What the system does / user sees]

### TS-02: [Scenario Name] (Alternate / Failure / Edge Case)

**Precondition:** (Starting state)

1. [Step]
2. [Step]

**Expected Result:** [What the system does / user sees]

(Repeat for each scenario.)

---

# Dependencies & Constraints
(Anything that may affect delivery or functional completeness.
This is the canonical location for cross-story references. Use story IDs here; use descriptive references everywhere else.)

**Dependencies:**

| Dependency | What this story needs | Blocking |
|---|---|---|
| | | Yes / No |

**Constraints:**

- (Business, policy, or compliance constraints — if applicable)

---

# Story Quality Checklist
(Mandatory self-review before marking story as Ready.)

- [ ] Focuses on WHAT the system does, not HOW
- [ ] Clear end-user or business value
- [ ] Actor can be user/system/agent/job and is stated clearly
- [ ] Out of scope listed if needed (scope boundaries only — not decisions or platform invariants)
- [ ] Main, alternate, and failure flows defined
- [ ] Business rules are explicit and unambiguous (including permissions if applicable)
- [ ] User-facing error messages are defined
- [ ] Notifications (if included) contain full content + owner
- [ ] Acceptance criteria are testable
- [ ] Test scenarios validate intent and edge cases
- [ ] Cross-references use descriptive language (story IDs only in Dependencies section)
- [ ] Audit events defined for all user-facing actions and state changes (business-level, no technical details)
- [ ] Product analytics events defined for key user actions and decision points (business signals, not tracking implementation)
- [ ] Data lifecycle defined for PII/sensitive data elements (retention, deletion triggers, compliance basis) — or noted as not applicable
- [ ] Accessibility notes address focus management, screen reader announcements, and keyboard interaction for this story's flows
- [ ] No technical implementation details included

---

# Revision History

- **[Date] – v1.0 – [Author] –** Initial draft
- **[Date] – v1.1 – [Author] –** Summary of changes
