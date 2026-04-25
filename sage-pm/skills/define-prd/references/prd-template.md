# PRD: {Module Name}

**PRD ID:** PRD-{ID}
**Version:** v1.0
**Owner:** {Owner}
**Status:** Draft
**Last Updated:** {Date}

(Clear, outcome-oriented **module-level** name.
Avoid phase names like "Onboarding" unless the entire module is only that.)

---

## 1. Executive Summary

(One paragraph elevator pitch: what this module does, why it matters, and the primary outcomes it delivers. A busy stakeholder should get the essence in 30 seconds.)

---

## 2. Problem Statement

(Why this module exists.)

- What **structural user or business problem** are we solving?
- Why does this problem matter **now**?
- Who is impacted if this problem is not solved?

> Focus on root problems and system gaps, not missing features.

---

## 3. Goals & Success Metrics

(Each goal paired with its metric, target, and measurement approach. Goals describe **impact**, not implementation.)

**G1: {Goal Name}**
{One-line outcome description.}

| Metric | Target | Measurement |
|---|---|---|
| {Metric name} | {Target value} | {How it's measured} |

**G2: {Goal Name}**
{One-line outcome description.}

| Metric | Target | Measurement |
|---|---|---|
| {Metric name} | {Target value} | {How it's measured} |

**Guidelines:**
- Include **business metric targets** here (conversion rate, completion rate, TTFV)
- Do NOT include technical NFR targets (p95 latency, SLA uptime, throughput) — those belong in the **NFR/SLO Catalog**
- Metrics should measure **outcomes**, not internal activity or delivery progress

---

## 4. Scope (In / Out)

### In Scope

(Problem areas and responsibilities owned by this module.)

- **{Capability area}** — {One-line description of what's covered}
- ...

### Out of Scope

(All exclusions in one place — capabilities this module will not address, adjacent domains owned by other modules, and anything explicitly deferred.)

- {Exclusion} — {Brief rationale or owning module}
- ...

> This section is the single source of truth for what's in and what's out.
> Do NOT duplicate exclusions in a separate "Non-Goals" section — all exclusions live here.

---

## 5. Personas & Actors

(Who interacts with or is affected by this module.)

**Primary Personas**
- {Persona} — {One-line description of role and context}

**Secondary Personas**
- {Persona} — {One-line description}

**System Actors**
- {Actor} — {One-line description}

> Actors may be human or non-human.
> Do not describe permissions or workflows here.

---

## 6. High-Level Capabilities & Responsibilities

(What the module must be able to do — **not how**.)

**C1: {Capability Name}**

- {Sub-responsibility 1}
- {Sub-responsibility 2}
- {Sub-responsibility 3}
- {Sub-responsibility 4}
- ...

**C2: {Capability Name}**

- {Sub-responsibility 1}
- ...

**Guidelines:**
- Each capability should have **4–7 sub-responsibilities** — enough to convey scope and enable epic decomposition, not so much that it prescribes design
- Sub-responsibilities describe **what the system is responsible for**, not business rules, constraints, validation logic, or sequencing
- Each capability should be independently meaningful
- Capabilities should map cleanly to one or more epics
- Cross-cutting concerns (security, compliance, audit) should be covered in Quality Expectations (Section 9) rather than as a standalone capability — unless they represent a distinct, non-trivial body of work

> Do NOT include: numeric limits, retry logic, error codes, UI behavior, or implementation details.

---

## 7. Domain Lifecycle Flows (Tier 2)

(The 2-4 core lifecycle flows through this domain. Building blocks of Tier 1 platform flows.)

### DLF-{XX}01: {Flow Name}
{Brief description (1-2 sentences).}

**Key Phases:** {Phase 1} → {Phase 2} → {Phase 3} → ...
**Tier 1 Dependencies:** {Which Tier 1 flows depend on this lifecycle}
**Success Metric:** {What this flow contributes to}

**Actor Variants:**
- {Primary actor path — the default journey}
- {Variant 1 — e.g., different role, plan type, or prior state}: {How phases differ}
- {Variant 2}: {How phases differ}

### DLF-{XX}02: {Flow Name}
{Brief description.}

**Key Phases:** ...
**Tier 1 Dependencies:** ...
**Success Metric:** ...

**Actor Variants:**
- {Primary actor path}
- {Variant}: {How phases differ}

---

## 8. Product-Level Decisions & Invariants

(Long-lived product contracts that must remain true.)

This section defines decisions that:
- Apply across releases
- Affect multiple epics/features
- Should change rarely and only with explicit sign-off

**INV-1: {Invariant Name}**
{Description of the product truth.}

**INV-2: {Invariant Name}**
{Description of the product truth.}

**Examples of invariants (use only what applies):**
- Canonical domain terms and definitions (vocabulary table)
- Isolation boundaries (e.g., tenant vs account)
- Hierarchy limits (e.g., MSP Provider → Customer)
- Canonical URL / addressing contracts
- Immutability rules (e.g., region after activation)

> These are **product truths**, not implementation details.
> Avoid locking design decisions (specific states, transition rules, schemas) that should emerge from epic/story work.

---

## 9. Module Interfaces

(How this module interacts with the rest of the platform.)

**Upstream Dependencies (this module relies on):**

| Module / Service | Expectation |
|---|---|
| {Module} | {What this PRD expects from it — capability-level, not APIs} |

**Downstream Consumers (modules that rely on this):**

| Module | What it needs from this module |
|---|---|
| {Module} | {What it consumes — capability-level, not APIs} |

> Describe expectations at the capability level.
> Do NOT specify APIs, payloads, or integration protocols.

---

## 10. Quality Expectations

(User- and business-visible quality expectations only.)

> Numeric targets (p95 latencies, SLA percentages, throughput numbers) are maintained in the **NFR/SLO Catalog** and referenced from there. This section defines **directional expectations** only.

**Performance**
- {User-perceived performance expectation}

**Reliability & Availability**
- {Directional reliability expectation}

**Security**
- {High-level security expectation}

**Compliance**
- {High-level compliance expectation}

**Scalability**
- {Directional scalability expectation}

> Do NOT include numeric targets, SLAs, p95s, retries, or architecture constraints.

---

## 11. Constraints & Assumptions

(Conditions we must work within.)

### Constraints

- **{Constraint}:** {Description and rationale}
- ...

### Assumptions (Treat as Risks Until Validated)

- **A1:** {Assumption that must hold true for this PRD to succeed}
- **A2:** ...

> Assumptions should be treated as **risks until validated**.
> Include regulatory/compliance constraints here (e.g., baseline GDPR, SOC2 requirements).

---

## 12. Risks & Open Decisions

(What could block success or materially change downstream design.)

### Key Risks

| Risk | Impact | Mitigation |
|---|---|---|
| {Risk description} | {What happens if it materializes} | {How we reduce likelihood or impact} |

### Open Decisions

**Structural (must resolve before breakdown):**
These decisions affect epic boundaries, capability scope, or module ownership. Deferring them risks cascading rework across multiple epics and features.

| Decision | Options | What Changes if Resolved Differently |
|---|---|---|
| {Decision needing resolution} | {Available options} | {Which epics/features would be affected and how} |

**Deferrable (can resolve during epic/feature elaboration):**
These decisions affect detail within an epic but do not change epic boundaries or module scope.

| Decision | Options | When to Resolve |
|---|---|---|
| {Decision needing resolution} | {Available options} | {Which epic/feature elaboration will surface this} |

> **Structural decisions** must be resolved before running breakdown — they affect how many epics exist and what each epic owns.
> **Deferrable decisions** can wait — they affect detail within an already-scoped epic.
> If unsure, classify as structural. The cost of resolving early is low; the cost of discovering late is high.

---

## 13. Notes & Context

(Non-normative background information.)

- Related initiatives
- Historical context
- Strategic considerations
- Links to external documents (PRDs, vision decks, NFR/SLO catalogs, etc.)

---

## Governance & Sign-off

| Role | Name | Required? | Approval Criteria |
|---|---|---|---|
| {Role} | {Name} | Yes/No | {What this approver validates} |

| Role | Name | Date | Status |
|---|---|---|---|
| {Role} | {Name} | — | Pending |
