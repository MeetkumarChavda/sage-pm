# Story-Level Conventions Reference

All conventions that apply when elaborating user stories. Extracted from `templates/guideline.md` for skill use.

---

## Field Type Convention

In Field Definitions, the **Type** column specifies the data type for validation purposes:

| Type Value | Meaning |
|---|---|
| Text | Free-form text input |
| Email | Email format (RFC 5322) |
| URL | Valid URL format |
| Number | Numeric value |
| Boolean | True/false |
| Hidden | Not displayed to user (system-managed) |

Source indicators ("System-Extracted", "Session", "OAuth profile") belong in the **Behavior** column, not Type.

**Field Length format:** `2–100 characters` (min–max with unit), `Max 255 characters` (max only), or `—` (not applicable). Never bare numbers.

**Behavior column:** Describes automatic normalization (e.g., "Auto-trimmed", "Normalized to lowercase") and field source/origin (e.g., "Extracted from OAuth profile", "Carried from session").

---

## Field Definitions vs Validation Rules

These are two distinct sections with different purposes:

- **Field Definitions** define the field spec — type, length, default, allowed characters, and normalization behavior
- **Validation Rules** define checks that produce error messages — one rule per row with condition, message, and display location

Separating them supports:
- Cross-field validation (a rule can reference multiple fields via "Applies To")
- No redundancy (a field with enforced maxlength at UI level does not need a separate "exceeds max" validation rule)

---

## Validation Timing

Every story with user input must specify when each validation rule fires:

- **On blur (client-side):** Format, presence, length, static blocklist checks — no server roundtrip
- **On blur (server-side):** Uniqueness, availability, external lookups — requires server
- **On submit:** All rules execute as a final gate, regardless of prior blur validation

---

## Limits & Thresholds

System-level, platform-level, or functional limits only. **Do NOT repeat field-level length constraints** — those belong in Field Definitions.

Examples of what belongs here: rate limits, API limits, concurrent request limits, metering enforcement.

---

## Audit Event Convention

Audit events are **business-level records** of what happened — compliance artifacts (SOC 2, GDPR). They are NOT application logs.

**Table format:** Action | Trigger | Captured Information | Privacy

**What belongs (WHAT):**
- Which business actions produce audit events
- What business information each event captures (actor, action, resource, outcome, relevant context)
- Privacy requirements (PII must be protected — not stored in plaintext)
- Immutability requirement (audit records cannot be modified or deleted)

**What does NOT belong (HOW):**
- Hash algorithm, timestamp format, event naming convention
- Field names, JSON structure, correlation/trace IDs
- Log levels, storage mechanism, retention infrastructure

**Rules:**
- Every user-facing action and every state change must have an audit event
- PII protection is a business requirement; the protection method is engineering's decision
- Audit events are distinct from application logs — stories do not define debug/performance/operational logs

---

## Product Analytics Events Convention

Analytics events are **business signals** for product intelligence — distinct from audit events (compliance) and application logs (technical).

**Table format:** Event | Trigger | Business Signal | Metrics It Feeds

**What belongs (WHAT):**
- Which business events this story emits for product intelligence
- What each event signals about user behavior or product health
- Which product metrics or dashboards consume the event

**What does NOT belong (HOW):**
- Event naming convention, property schema, or tracking library
- Sampling rates, data pipeline, or analytics infrastructure

**Key distinction from audit:**
- **Audit** = compliance (immutable, who did what for legal/security). Cannot be sampled.
- **Analytics** = product signals (aggregatable, how users behave). Can be sampled/aggregated.

**Rules:**
- Every user-facing story should define analytics events for key user actions and decision points
- System/automation stories without user-facing behavior: "No user-facing analytics events — operational metrics defined by engineering"

---

## Data Lifecycle Convention

PII and sensitive data elements created or modified by this story. Define retention and deletion requirements.

**Table format:** Data Element | PII | Retention | Deletion Trigger | Compliance Basis

**What belongs:**
- Which PII/sensitive data elements this story creates or modifies
- Retention period (duration or rule-based)
- Deletion triggers (expiry, user action, lifecycle transition, erasure request)
- Compliance basis (GDPR article, SOC 2 control, business policy)

**What does NOT belong:**
- Non-PII operational fields (status, priority, timestamps, flags)
- Technical storage mechanism (encryption, hashing, storage location)
- Full data mapping or data flow diagrams
- Retention infrastructure (archival, backup, purge schedules)

**Rules:**
- Stories creating no PII: "No PII or sensitive data created by this story"
- Deletion triggers must cover both normal lifecycle AND right-to-erasure scenarios

---

## Edge Case Guidance

Edge cases must be **genuine functional edge cases** — rare but expected scenarios requiring explicit system behavior.

**What qualifies:**
- Race conditions (double-click submit, concurrent requests)
- Browser/client behavior (back button after submission, session timeout during flow)
- Timing and expiration (pending action expires during active session)
- System boundary conditions (exactly at rate limit threshold)

**What does NOT belong:**
- **Field behaviors** (normalization, trimming, case conversion) → Field Definitions
- **Validation behaviors** (invalid input, typo suggestions) → Validation Rules
- **UI patterns** (loading states, progress indicators) → Main/Failure Flows
- **Alternate business logic** (invalid parameter, missing data) → Alternate Flows

**Format:** Each edge case has: **Scenario**, **System Behavior**, **User Experience**.

---

## Accessibility Notes Convention

Story-specific accessibility behaviors beyond standard WCAG 2.1 AA compliance.

**What belongs (story-specific):**
- **Focus management** — Where focus moves after key state changes
- **Screen reader announcements** — Dynamic content changes that need announcing
- **Keyboard interaction** — Story-specific patterns beyond standard tab/enter/escape
- **Visual indicators** — Cases where information must not depend on color alone

**What does NOT belong (platform-level):**
- Generic WCAG 2.1 AA compliance requirements
- Standard form accessibility (labels, ARIA attributes, contrast ratios)
- Full VPAT documentation

**Rules:**
- Every user-facing story must include Accessibility Notes
- System/automation stories: "No user-facing interaction — standard platform accessibility guidelines apply"
- Focus management must be defined for every state change that modifies visible content
- Describe WHAT behaviors are needed — not HOW (no ARIA roles, HTML attributes, CSS)

---

## Cross-Reference Convention

**Canonical ID location in stories:** Dependencies section — this is where story IDs (US-{APP}-xx.y.zz) belong.

**Everywhere else:** Use descriptive references:
- "per subdomain validation story" — not "per US-TM-01.1.07"
- "see anti-fraud screening rules" — not "see US-TM-01.1.08"

**Where IDs are always appropriate:**
- Metadata (Epic, Feature fields) — structural identity
- Preconditions — real dependency context (feature/epic level)
- Dependencies table — canonical cross-story references

**Cross-app references:** Always include the app code — `US-TM-01.1.01`, never bare `US-01.1.01`.

**Rationale:** If a story ID changes, only the canonical location needs updating.

---

## Out of Scope Convention

The "Out of Scope / Not Covered" section is **optional**. Include only when there is genuine ambiguity.

**What belongs:**
- Scope boundaries between closely related stories
- Handoff points

**What does NOT belong:**
- Platform/PRD-level decisions (platform invariants)
- Design decisions already in design-decisions.md
- Future features documented at feature level

---

## Notification Convention

Include Notifications section only if this story introduces or changes user-facing notifications.

**If notifications present:**
- Full plain-text content + HTML logical structure (no actual HTML/CSS)
- Channel, trigger, recipient, purpose
- Content Ownership (Product, UX Writing, etc.)

**If no notifications:** "No notifications in this story" — don't cross-reference other stories' notifications.

---

## Test Scenario Convention

Story-level test scenarios are **numbered step-by-step flows** — not paragraph summaries.

Each scenario includes:
- Precondition (starting state)
- Numbered steps
- Expected Result

**Coverage:** Happy path, each alternate flow, each failure flow, edge cases.

**Do NOT include:**
- Test scope note about test hierarchy (structural convention in guideline, not per-story)
- Cross-story integration tests (feature level)
- Business journey tests (epic level)

---

## Processing Behavior Convention

Loading states, progress indicators, button states, and time expectations during processing are described **within Main Flow and Failure Flows** — not as a standalone section.

This keeps the user experience description co-located with the behavior it accompanies.

---

## Degraded Mode in Failure Flows

Failure & Recovery Flows should consider both **complete failures** (service down) and **degraded mode** (service slow/intermittent).

Common degraded scenarios:
- External dependency is slow
- Email delivery is delayed
- Server response is intermittent
- System is under load

Degraded scenarios are written within Failure & Recovery Flows — not as a separate section.

---

## Empty State Convention

Stories that introduce a new list view, dashboard, or data display should define the **first-use empty state** in the flow.

Types: First-use, Filtered-to-zero, Permission-restricted.

Empty state messaging belongs in Main Flow or Alternate Flow — not as a separate section.

---

## Usage Metering

Stories that create countable resources should reference the relevant metering dimension in Limits & Thresholds. Platform metering model is in DP-03.

**What belongs:** Which dimension, limit approach, enforcement behavior.
**What does NOT belong:** Infrastructure, pricing, the model itself.

---

## Story Quality Checklist (16 items)

1. Focuses on WHAT the system does, not HOW
2. Clear end-user or business value
3. Actor can be user/system/agent/job and is stated clearly
4. Out of scope listed if needed (scope boundaries only)
5. Main, alternate, and failure flows defined
6. Business rules are explicit and unambiguous
7. User-facing error messages are defined
8. Notifications (if included) contain full content + owner
9. Acceptance criteria are testable
10. Test scenarios validate intent and edge cases
11. Cross-references use descriptive language (story IDs only in Dependencies)
12. Audit events defined for all user-facing actions and state changes
13. Product analytics events defined for key user actions and decision points
14. Data lifecycle defined for PII/sensitive data elements
15. Accessibility notes address focus management, screen reader, keyboard
16. No technical implementation details included
