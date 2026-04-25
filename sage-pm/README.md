# Sage PM — Intelligent Artifact Pipeline

A 6-phase PM artifact pipeline for spec-grade SaaS product management. Research-first, human-verified, learning-enabled.

---

## Pipeline Phases

```
DISCOVER → DESIGN → DEFINE → DECOMPOSE → DETAIL → VALIDATE
   │          │         │         │          │          │
   │          │         │         │          │          └─ Cross-artifact consistency
   │          │         │         │          └─ Spec-grade elaboration
   │          │         │         └─ Epics → Features → Stories
   │          │         └─ PRD (grounded in research)
   │          └─ End-to-end flow validation
   └─ Domain research & competitive analysis
```

Each phase produces artifacts that feed the next. Human approval gates between phases prevent cascade rework.

---

## Skill Map

| Skill | Trigger | Phase | Description |
|-------|---------|-------|-------------|
| `discover` | `/sage-pm:discover` | 1-DISCOVER | Domain research, competitive analysis, discovery brief |
| `design-flows` | `/sage-pm:design-flows` | 2-DESIGN | End-to-end flow validation, persona coverage |
| `define-prd` | `/sage-pm:define-prd` | 3-DEFINE | PRD creation grounded in discovery + flows |
| `decompose` | `/sage-pm:decompose` | 4-DECOMPOSE | Epic/feature/story decomposition |
| `detail` | `/sage-pm:detail` | 5-DETAIL | Elaborate EP-{APP}-{nn}, FE-{APP}-{nn.n}, or US-{APP}-{nn.n.nn} |
| `validate` | `/sage-pm:validate` | 6-VALIDATE | Traceability, consistency, completeness |
| `review` | `/sage-pm:review` | Support | Quality review against type-specific checklist |
| `revise` | `/sage-pm:revise` | Support | Targeted edits with version bump |
| `capture-decision` | `/sage-pm:capture-decision` | Support | Design decision capture (D-{APP}-{nn} / DP-xx) |
| `capture-learning` | `/sage-pm:capture-learning` | Support | Learning capture with approval gate |
| `status` | `/sage-pm:status` | Support | Pipeline + elaboration dashboard |

---

## Phase Flow & Handoffs

### Phase 1: DISCOVER
- **Input:** Domain name, platform context, approved learnings
- **Output:** `{MODULE_ROOT}/discovery-brief.md`
- **Handoff:** Discovery Brief feeds DESIGN and DEFINE phases

### Phase 2: DESIGN
- **Input:** Discovery Brief (mandatory), platform golden flows
- **Output:** `{MODULE_ROOT}/flow-validation.md`
- **Handoff:** Flow Validation Doc feeds DEFINE phase

### Phase 3: DEFINE
- **Input:** Discovery Brief + Flow Validation Doc (mandatory), platform context
- **Output:** `{MODULE_ROOT}/PRD.md`
- **Handoff:** PRD feeds DECOMPOSE phase

### Phase 4: DECOMPOSE
- **Input:** PRD (mandatory), platform context, discovery findings
- **Output:** `{MODULE_ROOT}/breakdown.md` + `elaboration-tracker.md`
- **Handoff:** Breakdown feeds DETAIL phase

### Phase 5: DETAIL
- **Input:** Breakdown entry + parent artifacts (mandatory)
- **Output:** Individual epic/feature/story documents
- **Handoff:** Elaborated artifacts feed VALIDATE phase

### Phase 6: VALIDATE
- **Input:** All module artifacts
- **Output:** Validation report (pass/warn/fail)
- **Handoff:** Findings feed REVISE or CAPTURE-LEARNING

---

## Quick Start

```bash
# 1. Research the domain
/sage-pm:discover "Incident Management"

# 2. Validate end-to-end flows
/sage-pm:design-flows "Incident Management"

# 3. Create the PRD (grounded in research)
/sage-pm:define-prd "Incident Management"

# 4. Decompose into epics/features/stories
/sage-pm:decompose "apps/incident-management/PRD.md"

# 5. Elaborate individual artifacts
/sage-pm:detail EP-INC-01
/sage-pm:detail FE-INC-01.1
/sage-pm:detail US-INC-01.1.01

# 6. Validate cross-artifact consistency
/sage-pm:validate "incident-management"

# Support skills (use anytime)
/sage-pm:review US-INC-01.1.01
/sage-pm:revise US-INC-01.1.01
/sage-pm:capture-decision "Use sliding window for rate limits"
/sage-pm:capture-learning "D-INC-26 cascade taught us to research before PRD"
/sage-pm:status
```

---

## Learning System

Learnings capture insights from pipeline experience. An approval gate prevents uncurated learnings from influencing artifact quality.

```
Captured → Reviewed → Approved → Applied
                  ↘ Rejected (with rationale)
```

- **Captured/Reviewed:** Visible only to humans. Pipeline skills cannot see them.
- **Approved:** Now visible to `discover` and `define-prd` skills.
- **Applied:** Learning has been absorbed into conventions or templates.

Storage: `.learning/platform.md` or `.learning/{module-name}.md`

---

## Conventions

All artifacts follow the conventions in `references/guideline.md`. Key rules:

- **WHAT not HOW** — spec-grade functional contracts, no APIs/schemas/vendors
- **Brainstorm first** — human confirms before drafting
- **Design gates** — structural questions resolved at the right level before decomposing further
- **Cross-references** — IDs in canonical locations only; descriptive references elsewhere
