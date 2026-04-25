# Pipeline Phase Definitions

Defines the 6 phases of the sage-pm artifact pipeline. Each phase has entry criteria, exit criteria, output artifacts, and handoff rules.

---

## Phase Dependency Diagram

```
1-DISCOVER ──→ 2-DESIGN ──→ 3-DEFINE ──→ 4-DECOMPOSE ──→ 5-DETAIL ──→ 6-VALIDATE
     │              │            │                              ↑              │
     │              │            └──────────────────────────────┘              │
     │              └────────────────→ (flows feed PRD)                       │
     └───────────────────────────────→ (research feeds PRD)                   │
                                                                              │
     SUPPORT SKILLS (any time): review, revise, capture-decision,             │
                                capture-learning, status                      │
                                       ↑                                      │
                                       └──────────────────────────────────────┘
```

---

## Phase 1: DISCOVER

**Purpose:** Research modern B2B SaaS patterns, industry benchmarks, and competitor landscape for a domain before defining product requirements.

**Skill:** `discover`

**Entry Criteria:**
- Domain name or description provided
- Platform context available (`_shared/governance/platform-decisions.md`, `_shared/governance/golden-flows.md`)

**Exit Criteria:**
- Discovery Brief written with confidence-rated findings
- User has reviewed and approved findings
- Key research gaps identified (if any)

**Output Artifact:** `apps/{app-name}/discovery-brief.md`

**Mandatory Inputs:**
- Domain name

**Optional Inputs:**
- Existing PRDs (for cross-domain context)
- Approved/Applied learnings from `.learning/`

---

## Phase 2: DESIGN

**Purpose:** Validate end-to-end flows for all actor journeys before committing to a PRD. Catches flow gaps and persona coverage issues early.

**Skill:** `design-flows`

**Entry Criteria:**
- Discovery Brief exists (mandatory — run DISCOVER first)
- Platform golden flows available

**Exit Criteria:**
- All major actor journeys traced end-to-end
- Flow coverage matrix shows all personas covered
- Gap analysis complete
- User has reviewed and approved flows

**Output Artifact:** `apps/{app-name}/flow-validation.md`

**Mandatory Inputs:**
- Discovery Brief

**Optional Inputs:**
- Platform golden flows
- Platform decisions

---

## Phase 3: DEFINE

**Purpose:** Create a PRD grounded in research (DISCOVER) and validated flows (DESIGN). Defines capabilities, invariants, and domain lifecycle flows.

**Skill:** `define-prd`

**Entry Criteria:**
- Discovery Brief exists (mandatory)
- Flow Validation Doc exists (mandatory)
- Platform context available

**Exit Criteria:**
- PRD written with all sections per template
- All brainstorm rounds confirmed by user
- Structural open decisions classified (blocking vs deferrable)

**Output Artifact:** `apps/{app-name}/PRD.md`

**Mandatory Inputs:**
- Discovery Brief
- Flow Validation Doc
- Platform decisions and golden flows

---

## Phase 4: DECOMPOSE

**Purpose:** Break down the PRD into epics, features, and story titles with dependency graph and build order.

**Skill:** `decompose`

**Entry Criteria:**
- PRD exists (mandatory)
- All structural open decisions from PRD resolved

**Exit Criteria:**
- Capability-to-epic mapping with rationale
- Module boundary validation passed for all epics
- Features as shippable functional slices
- Story titles indicating specific testable behavior
- Dependency graph and build order confirmed

**Output Artifacts:**
- `apps/{app-name}/breakdown.md`
- `apps/{app-name}/elaboration-tracker.md`

**Mandatory Inputs:**
- PRD

**Optional Inputs:**
- Discovery Brief (for research-grounded decomposition)
- Flow Validation Doc (for flow-aware epic boundaries)

---

## Phase 5: DETAIL

**Purpose:** Elaborate individual artifacts (epics, features, stories) to spec-grade quality with integrated quality checks.

**Skill:** `detail`

**Entry Criteria:**
- Breakdown exists with the target artifact
- Parent artifacts elaborated (epic before features, feature before stories)
- Blocking design questions at parent level resolved

**Exit Criteria:**
- All sections per type-specific template filled
- Quality checklist passed (10 for epic, 12 for feature, 16 for story)
- Escalation check passed (no structural questions deferred)

**Output Artifact:** Individual `.md` file per artifact in correct directory structure

**Mandatory Inputs:**
- Artifact ID (EP-{APP}-{nn}, FE-{APP}-{nn.n}, or US-{APP}-{nn.n.nn})
- Breakdown entry
- Parent artifacts (PRD for epic, epic for feature, feature+epic for story)

---

## Phase 6: VALIDATE

**Purpose:** Cross-artifact validation for traceability, consistency, completeness, and spec rule compliance.

**Skill:** `validate`

**Entry Criteria:**
- At least some artifacts elaborated in the module

**Exit Criteria:**
- Validation report generated
- All FAIL items have recommended actions
- Recurring patterns flagged for learning capture

**Output:** Validation report (displayed, not written to file)

**Mandatory Inputs:**
- Module name or path

---

## Handoff Rules

| From Phase | To Phase | What Flows Forward |
|------------|----------|-------------------|
| DISCOVER → DESIGN | Research findings, confidence levels, competitive landscape, gap analysis |
| DISCOVER → DEFINE | Industry patterns, best practices, opportunity areas |
| DESIGN → DEFINE | Validated flows, persona coverage, flow gaps, design recommendations |
| DEFINE → DECOMPOSE | PRD capabilities, invariants, personas, domain lifecycle flows, scope |
| DECOMPOSE → DETAIL | Breakdown entry (title, actor, notes), hierarchy context |
| DETAIL → VALIDATE | Elaborated artifacts for cross-checking |
| VALIDATE → Support | Findings feed revise, capture-learning |

---

## Phase Skipping

Phases are designed to run in sequence. However, for modules where research is already complete (e.g., well-understood domains), the user may skip DISCOVER and/or DESIGN with explicit acknowledgment:

- Skipping DISCOVER: `define-prd` will warn that no Discovery Brief was found and suggest running `discover` first. User can proceed with explicit confirmation.
- Skipping DESIGN: `define-prd` will warn that no Flow Validation Doc was found. User can proceed with explicit confirmation.
- DEFINE, DECOMPOSE, DETAIL cannot be skipped — they produce mandatory artifacts.
- VALIDATE is always recommended but never mandatory.
