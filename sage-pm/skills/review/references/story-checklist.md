# Story Quality Review Checklist

16-item evaluation checklist for user stories. Each item has pass/fail criteria.

---

## Item 1: WHAT not HOW

**Pass criteria:**
- All flows describe observable behavior, not implementation
- No API endpoints, payloads, database schemas, event names, architectural patterns
- No vendor/tool choices, library names, infrastructure references
- No internal algorithms

**Fail indicators:**
- Any mention of specific technologies (Redis, PostgreSQL, REST, GraphQL, etc.)
- Any API path (/api/v1/...), HTTP method, or status code
- Any database table/column name or query pattern
- Any event bus name, queue name, or message format

---

## Item 2: Clear business value

**Pass criteria:**
- "So that" clause describes user outcome or business benefit (not system state)
- Success Definition written from user/business perspective
- The story's purpose is immediately clear to a business stakeholder

**Fail indicators:**
- "So that the record is saved" or similar system-state phrasing
- Missing Success Definition
- "So that" restates the "I want" clause

---

## Item 3: Actor stated clearly

**Pass criteria:**
- Story Type is User-Facing, System-Automation, or Enabler
- Primary Actor is a specific persona (from PRD) or "System"
- Secondary Actors listed if applicable

**Fail indicators:**
- Generic "User" without persona specification
- System-automation story with user as primary actor
- Missing Story Type

---

## Item 4: Out of scope (if present)

**Pass criteria:**
- Section present only when genuine ambiguity exists
- Contains only scope boundaries and handoff points
- Does NOT contain: platform decisions, design decisions, feature-level exclusions

**Fail indicators:**
- Platform invariants listed (e.g., "passwordless only")
- Design decisions restated (e.g., "no magic link" — that's D-TM-06)
- Section present but items are not scope boundaries

---

## Item 5: All flow types defined

**Pass criteria:**
- Main Flow with numbered steps and End State
- At least one Alternate Flow (if valid variations exist)
- At least one Failure & Recovery Flow
- Processing behavior within flows (not standalone section)
- Degraded mode considered for external dependencies

**Fail indicators:**
- Missing End State
- No failure flows
- Failure flows without recovery path
- Standalone "Processing States" or "UX During Processing" section
- External dependency without degraded mode consideration

---

## Item 6: Business rules explicit

**Pass criteria:**
- All rules have specific values (numbers, lists, priorities)
- Precedence stated when multiple rules apply
- Field constraints explicit (min/max, allowed characters)
- No vague terms ("reasonable", "standard", "appropriate")

**Fail indicators:**
- "Within a reasonable time" without specific value
- "Standard validation" without definition
- Missing precedence for competing rules
- Vague character constraints ("alphanumeric and special characters")

---

## Item 7: Error messages defined

**Pass criteria:**
- Every validation rule has exact error message copy
- Every failure flow specifies the user-facing message
- Display location specified for each error
- Messages are user-friendly (no technical jargon)

**Fail indicators:**
- Validation rule with empty or placeholder message
- Failure flow says "error displayed" without specifying what
- Technical messages ("400 Bad Request", "Constraint violation")
- Missing Display column in validation rules

---

## Item 8: Notifications complete

**Pass criteria:**
- If notifications present: full plain text + HTML structure + channel + trigger + recipient + purpose + owner
- If no notifications: "No notifications in this story" stated
- No duplication of notifications from other stories

**Fail indicators:**
- "Email sent" without content or metadata
- Missing content ownership
- Duplicated notification already defined elsewhere
- HTML section with actual HTML/CSS tags

---

## Item 9: Acceptance criteria testable

**Pass criteria:**
- Functional AC: atomic boolean statements in business language
- Non-Functional AC: user-observable qualities only
- AC covers main, alternate, and failure flows
- No separate "Validation Acceptance Criteria" section

**Fail indicators:**
- "System handles errors properly" (not testable)
- Infrastructure metrics in Non-Functional AC (p95 latency, throughput)
- AC restating validation rules verbatim
- Separate validation AC section

---

## Item 10: Test scenarios complete

**Pass criteria:**
- Numbered step-by-step flows (not paragraph summaries)
- Each has: Precondition, numbered steps, Expected Result
- Coverage: happy path + alternate flows + failure flows + edge cases
- Story-scoped (no cross-story integration tests)
- No test hierarchy scope note

**Fail indicators:**
- Paragraph-style test descriptions
- Missing preconditions
- Only happy path covered
- Cross-story integration tests included
- Test hierarchy/scope note in the section

---

## Item 11: Cross-references follow convention

**Pass criteria:**
- Story IDs only in: Dependencies section, Metadata (Epic/Feature fields), Preconditions (feature/epic level)
- All other sections: descriptive references ("per subdomain story", "see anti-fraud rules")

**Fail indicators:**
- Story ID (US-{APP}-{nn.n.nn}) in flows, validation rules, edge cases, test scenarios, or notes
- Feature/epic ID in places where descriptive reference suffices

---

## Item 12: Audit events complete

**Pass criteria:**
- Table with columns: Action | Trigger | Captured Information | Privacy
- Event for every user-facing action and state change
- Business language for captured info (not field names or JSON)
- PII protection noted in Privacy column

**Fail indicators:**
- Missing audit event for a flow's action or state change
- Technical field names in captured info
- Missing Privacy column
- "Standard" or empty privacy entry

---

## Item 13: Analytics events defined

**Pass criteria:**
- Table with columns: Event | Trigger | Business Signal | Metrics It Feeds
- Key user actions and decision points covered
- Business signals (not tracking implementation)
- "No user-facing analytics events" stated for system-automation stories if applicable

**Fail indicators:**
- Missing analytics for key funnel steps
- "Click tracked" without business signal
- Missing Metrics It Feeds column
- Analytics duplicating audit events without distinction

---

## Item 14: Data lifecycle defined

**Pass criteria:**
- Table with columns: Data Element | PII | Retention | Deletion Trigger | Compliance Basis
- All PII/sensitive data listed
- Specific retention with compliance citation
- Both normal and right-to-erasure triggers
- "No PII or sensitive data" stated if applicable

**Fail indicators:**
- Missing PII element (email, name, IP address)
- "Standard retention" without specifics
- No right-to-erasure trigger
- Non-PII operational fields listed
- Missing compliance basis

---

## Item 15: Accessibility notes present

**Pass criteria:**
- Section present for all story types
- User-facing: focus management, screen reader, keyboard interaction defined
- System-automation: "No user-facing interaction" noted
- WHAT behaviors described (not HOW — no ARIA attributes)

**Fail indicators:**
- Section missing
- Generic "WCAG 2.1 AA" without story-specific behaviors
- Missing focus management for error states
- Implementation details (ARIA roles, HTML attributes)

---

## Item 16: No technical implementation

**Pass criteria:**
- No APIs, endpoints, payloads, schemas
- No database references
- No vendor/technology names
- No algorithmic details
- Business field names (not camelCase/snake_case naming)

**Fail indicators:**
- Same as Item 1 fail indicators (comprehensive final check)
