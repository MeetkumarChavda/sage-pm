# Story Quality Checklist — Detailed Evaluation Guide

This checklist is used during the **Quality Check** phase of story elaboration. For each item, evaluate the draft against the criteria below. Fix violations before outputting the final story.

---

## Item 1: Focuses on WHAT the system does, not HOW

**What to check:**
- All flows describe observable behavior ("System validates and displays result") — not implementation ("System calls the validateEmail API endpoint")
- No API endpoints, payloads, database schemas, event names, or architectural patterns
- No vendor/tool choices, library names, or infrastructure references
- No internal algorithms ("hash the OTP using SHA-256")

**Common violations:**
- "System stores the OTP in Redis with a 10-minute TTL" → should be "System generates an OTP with a 10-minute expiry"
- "System fires a `signup.completed` event" → should be "System records audit event"
- "System queries the user table by email" → should be "System checks for existing User record"

**How to fix:** Replace every technical phrase with its business-level equivalent. Ask: "What does the user or business see/know/gain?" — describe that instead.

---

## Item 2: Clear end-user or business value

**What to check:**
- User Story statement ("As a... I want... So that...") articulates genuine value
- "So that" clause describes a user outcome or business benefit — not a system state
- Success Definition is from the user's or business perspective

**Common violations:**
- "So that the database record is created" → should describe what the user can do as a result
- Missing or generic Success Definition ("The story is complete")
- "So that" restates the "I want" clause

**How to fix:** Ask "Why does this matter to the user or business?" — the answer belongs in the "So that" clause and Success Definition.

---

## Item 3: Actor can be user/system/agent/job and is stated clearly

**What to check:**
- Story Type is one of: User-Facing, System-Automation, Enabler
- Primary Actor is specific (not just "user" — which persona?)
- Secondary Actors listed if applicable
- "Applies To" stated if the story is tenant-type-specific

**Common violations:**
- Actor = "User" without specifying persona (Prospective Tenant Admin, MSP Admin, etc.)
- System-automation story listing a user as the primary actor
- Missing Secondary Actors when the system is also an actor in the flow

**How to fix:** Match the actor to the PRD personas. System-automation stories use "System" as primary actor. If both user and system act, list appropriately.

---

## Item 4: Out of scope listed if needed (scope boundaries only)

**What to check:**
- Section is present ONLY when there is genuine ambiguity about what this story covers vs. a closely related story
- Entries are scope boundaries between stories — not PRD decisions, platform invariants, or design decisions
- Section is omitted if the story scope is clear from the Functional Description alone

**Common violations:**
- Including platform decisions: "Passwordless only — no password support" (this is a platform invariant, not a scope boundary)
- Including design decisions: "No magic link" (already in design-decisions.md as D-TM-06)
- Including future features: "Join existing org not supported" (already documented at feature level)
- Section present but empty or with no genuine ambiguity

**How to fix:** Remove non-scope-boundary items. If every remaining entry is a decision captured elsewhere, omit the section entirely. Only keep entries where a reasonable reader might confuse which story handles a behavior.

---

## Item 5: Main, alternate, and failure flows defined

**What to check:**
- Main Flow covers the happy path end-to-end with numbered steps
- End State clearly defines what the user sees/knows at completion
- Alternate Flows cover valid variations (e.g., returning user vs new user)
- Failure & Recovery Flows cover expected failures with: Trigger Condition, System Behavior, User Experience, Recovery
- Degraded mode considered for external dependencies (slow service, not just down)
- Processing behavior described within flows (loading states, timing expectations) — not as standalone section

**Common violations:**
- Main Flow ends vaguely ("System processes the request")
- Missing failure flow for system errors, timeouts, or expired sessions
- Failure flows describe system response but not user recovery path
- Degraded mode (slow service) not considered for external dependencies
- Standalone "Processing States" or "UX During Processing" section

**How to fix:** Walk through the flow asking "What can go wrong at each step?" Add failure flows for each. Ensure every failure flow has a recovery path. Include processing behavior within the flow steps.

---

## Item 6: Business rules are explicit and unambiguous

**What to check:**
- All rules have specific values (not "a reasonable time" — state "10 minutes")
- Precedence rules stated when multiple rules could apply
- Limits, thresholds, and constraints are concrete
- Field constraints (min/max length, allowed characters) are explicit
- Permissions and role requirements stated if applicable

**Common violations:**
- "System sends OTP within a reasonable time" → should specify expectations
- "Standard validation applies" without defining what "standard" means
- Missing precedence: "OAuth org name OR email domain inference" without specifying which takes priority
- Vague character constraints: "alphanumeric and special characters" → specify which characters exactly

**How to fix:** Replace every vague term with a specific value or rule. When multiple rules apply, state evaluation order explicitly.

---

## Item 7: User-facing error messages are defined

**What to check:**
- Every validation rule has an Error Message column with exact copy
- Failure flows specify the exact message shown to the user (or note it's defined in another story)
- Error messages are user-friendly — no system codes, no technical jargon
- Display location specified for each error (inline, banner, page-level)

**Common violations:**
- Validation rule with "Error" in the message column instead of actual copy
- Failure flow says "error displayed" without specifying what the user sees
- Technical error messages: "400 Bad Request" or "Database constraint violation"
- Missing Display column indicating where the error appears

**How to fix:** Write every error message exactly as the end user should see it. If copy is pending UX writing review, include a reasonable placeholder and note the owner.

---

## Item 8: Notifications contain full content + owner

**What to check:**
- If story introduces notifications: full plain text content included, HTML logical structure described, channel + trigger + recipient + purpose stated
- Content Ownership specified (Product, UX Writing, Support Ops, Engineering)
- If story has no notifications: "No notifications in this story" stated explicitly
- Cross-story notification references: "Notification defined in [descriptive reference]" — not duplicated

**Common violations:**
- "Email sent to user" without content, trigger, or channel
- Duplicating a notification already defined in another story
- Missing content ownership
- HTML section includes actual HTML/CSS instead of logical structure

**How to fix:** Either include full notification specification or state explicitly that no notifications are introduced. Reference other stories descriptively if they own the notification.

---

## Item 9: Acceptance criteria are testable

**What to check:**
- Functional AC: atomic, testable boolean statements in business language
- Non-Functional AC: user-observable qualities only (no infrastructure metrics)
- AC covers all flows (main, alternate, failure)
- AC does not duplicate validation rules or test scenarios — it summarizes verifiable outcomes
- No "Validation Acceptance Criteria" section (validation is covered by Validation Rules)

**Common violations:**
- "System handles errors properly" → not testable; specify which errors and how
- "Response time under 200ms at p95" → infrastructure metric; should be "completes within 2 seconds (user-perceived)"
- AC that restates validation rules verbatim
- Separate "Validation Acceptance Criteria" section

**How to fix:** Rewrite each criterion as a binary pass/fail statement. Move infrastructure metrics to NFR/SLO catalog. Remove duplicate validation-rule AC.

---

## Item 10: Test scenarios validate intent and edge cases

**What to check:**
- Test scenarios are numbered step-by-step flows (not paragraph summaries)
- Each scenario has: Precondition, numbered steps, Expected Result
- Coverage: happy path, each alternate flow, each failure flow, edge cases
- Scenarios are story-scoped (not integration or e2e tests)
- No scope note about test hierarchy (that's a structural convention in the guideline)

**Common violations:**
- "Test that the form submits correctly" → not a step-by-step scenario
- Missing preconditions
- Only happy path tested — no failure or edge case scenarios
- Includes cross-story integration test scenarios (those belong at feature level)
- Includes a "Test Scope" or "Test Hierarchy" note

**How to fix:** Write each test as numbered steps from a specific starting state. Ensure at least one scenario per flow type plus edge cases. Remove integration tests and hierarchy notes.

---

## Item 11: Cross-references use descriptive language (IDs only in Dependencies)

**What to check:**
- Dependencies section uses story IDs (US-{APP}-{nn.n.nn}) — this is the canonical location
- All other sections (flows, field definitions, validation rules, edge cases, test scenarios, notifications, notes) use descriptive references
- Examples: "per subdomain story" not "per US-TM-01.1.07"; "see anti-fraud screening rules" not "see US-TM-01.1.08"

**Common violations:**
- "See US-TM-01.1.03 for OTP characteristics" in a flow step → should be "per OTP send story"
- Story IDs scattered in validation rules, edge cases, or test scenarios
- Feature/epic IDs used where descriptive reference suffices (in flows)

**How to fix:** Search the draft for `US-`, `F-`, `EP-` patterns outside of Dependencies, Metadata, and Preconditions sections. Replace with descriptive references. IDs are permitted in Metadata (Epic, Feature fields) and Preconditions (real dependency context).

---

## Item 12: Audit events defined for all user-facing actions and state changes

**What to check:**
- Audit Events table present with columns: Action | Trigger | Captured Information | Privacy
- Every user-facing action and state change has an audit event
- Events describe WHAT business information is captured (actor, resource, outcome, context)
- Privacy column specifies PII protection requirements
- No technical details (field names, JSON structure, event naming convention)

**Common violations:**
- Missing audit event for a failure flow (e.g., creation failed — should be audited)
- "All fields logged" → specify which business information
- Missing Privacy column or generic "Standard" entry
- Including field names: `{ userId: ..., email: ... }` → business language only

**How to fix:** Walk through every flow and identify: "What action happened? What state changed?" — each gets an audit event. Describe captured info in business terms. Specify PII protection for each event.

---

## Item 13: Product analytics events defined for key user actions and decision points

**What to check:**
- Analytics Events table present with columns: Event | Trigger | Business Signal | Metrics It Feeds
- Key user actions (page views, form submissions, selections) have analytics events
- Key decision points (new vs returning user, plan selection, error encounters) have analytics events
- Events describe business signals — not technical tracking
- System-automation stories: "No user-facing analytics events — operational metrics defined by engineering" if applicable

**Common violations:**
- Missing analytics for funnel steps (user arrived at page, user completed action)
- "Click tracked" → should describe what the click signals for the business
- Missing "Metrics It Feeds" column — events should connect to product dashboards
- Analytics events duplicating audit events (they serve different purposes)

**How to fix:** Identify the key questions a PM would ask about this story's usage ("How many users reach this step?", "What % complete?", "Where do they drop off?") — each question maps to an analytics event.

---

## Item 14: Data lifecycle defined for PII/sensitive data elements

**What to check:**
- Data Lifecycle table present with columns: Data Element | PII | Retention | Deletion Trigger | Compliance Basis
- All PII and sensitive data elements created or modified by this story are listed
- Retention has a clear duration or rule
- Deletion triggers cover both normal lifecycle and right-to-erasure
- Compliance basis cites specific regulation/policy (GDPR Art. 5, SOC2 CC7.2, etc.)
- If no PII: "No PII or sensitive data created by this story" stated explicitly

**Common violations:**
- Missing PII element (e.g., email address not listed)
- "Standard retention" without specifying duration
- No right-to-erasure trigger mentioned
- Non-PII operational fields listed (status, flags — these don't need lifecycle)
- Missing compliance basis

**How to fix:** List every PII/sensitive field this story creates or modifies. For each: specific retention, deletion trigger (including erasure), and compliance citation.

---

## Item 15: Accessibility notes address focus management, screen reader, keyboard

**What to check:**
- Section present (even for system-automation stories — they note "No user-facing interaction")
- Focus management: where focus moves after every state change (errors, submissions, navigation)
- Screen reader announcements: dynamic content changes that need to be announced
- Keyboard interaction: story-specific patterns beyond standard tab/enter/escape
- Visual indicators: states that must not depend on color alone

**Common violations:**
- Section missing entirely
- Generic "Meets WCAG 2.1 AA" without story-specific behaviors
- Focus management missing for error states
- Screen reader announcements missing for loading states or dynamic messages
- Including implementation details: specific ARIA roles, HTML attributes

**How to fix:** Walk through every state change in the story and define: where does focus go? What is announced? Describe WHAT behaviors are needed, not HOW (no ARIA attributes or HTML).

---

## Item 16: No technical implementation details included

**What to check:**
- No API endpoints, HTTP methods, or request/response payloads
- No database table names, column names, or query patterns
- No event bus names, queue names, or message formats
- No specific technologies, libraries, or frameworks
- No infrastructure sizing, deployment topology, or scaling rules
- No algorithmic implementation (hash functions, sorting methods)
- No field naming conventions (camelCase, snake_case) — just business field names

**Common violations:**
- "POST /api/v1/tenants" → should be "System creates Tenant record"
- "Stored in PostgreSQL with RLS" → should be "Tenant data isolated"
- "Using BCrypt with cost factor 12" → should be "Password protected (not plaintext)"
- "Redis-backed rate limiting with sliding window lua script" → should be "Sliding window rate limiting"

**How to fix:** For every technical detail found, ask: "What business outcome does this serve?" — describe that outcome instead. Engineering decides the HOW; the story defines the WHAT.
