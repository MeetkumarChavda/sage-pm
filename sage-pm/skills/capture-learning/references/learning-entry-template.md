# Learning Entry Template

Format for individual learning entries in `.learning/` files.

---

## Entry Format

```markdown
## L-{SCOPE}-{xxx}: {Brief Title}

| Field | Value |
|---|---|
| **ID** | L-{SCOPE}-{xxx} |
| **Date** | {YYYY-MM-DD} |
| **Status** | Captured / Reviewed / Approved / Applied / Rejected |
| **Phase Discovered** | DISCOVER / DESIGN / DEFINE / DECOMPOSE / DETAIL / VALIDATE / Support |

**Observation:** {What happened — the event or pattern that triggered this learning. Be specific: which artifact, which phase, what went wrong or was discovered.}

**Root Cause:** {Why it happened — structural cause, not symptoms. What about the pipeline, template, or convention allowed this to happen?}

**Impact:** {What was the consequence — number of files affected, hours of rework, quality gap introduced, cascade scope.}

**Action Taken:** {What was done to address it immediately. "None yet" if the learning is forward-looking.}

**Lesson:** {What should change going forward — specific pipeline process change, template update, convention addition, checklist item.}

**Rejection Rationale:** {Only if Status = Rejected. Why this learning was assessed as incorrect or not applicable.}

---
```

## Field Guidance

### ID Format
- **Platform:** `L-PLT-001`, `L-PLT-002`, ...
- **Module:** `L-TM-001` (Tenant Management), `L-IM-001` (Incident Management), ...
- Sequential within scope

### Status Values
| Status | Who Sets It | Meaning |
|---|---|---|
| **Captured** | Any team member via `/sage-pm:capture-learning` | Raw observation recorded |
| **Reviewed** | PM Lead (manual edit) | Assessed for validity |
| **Approved** | PM Lead (manual edit) | Confirmed valid, ready for pipeline use |
| **Applied** | Pipeline skill or PM Lead | Convention/template/checklist updated |
| **Rejected** | PM Lead (manual edit) | Not applicable, requires rationale |

### Phase Discovered
Which pipeline phase was active when the learning was identified:
- **DISCOVER** — during domain research
- **DESIGN** — during flow validation
- **DEFINE** — during PRD creation
- **DECOMPOSE** — during breakdown
- **DETAIL** — during elaboration
- **VALIDATE** — during cross-artifact validation
- **Support** — during review, revise, or other support activities

### Root Cause Categories
Common root cause patterns:
- **Missing research** — domain best practices not consulted before defining
- **Late design decision** — structural decision discovered at leaf level
- **Scope leak** — capability that belongs in another module
- **Convention gap** — rule or pattern not documented, leading to inconsistency
- **Template gap** — template missing a section or gate that would have caught the issue
- **Process skip** — phase skipped, leading to downstream rework
