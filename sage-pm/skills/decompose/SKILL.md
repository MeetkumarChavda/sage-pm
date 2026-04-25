---
name: decompose
description: This skill should be used when the user asks to "break down a PRD", "decompose a PRD", "split into epics and stories", "create a breakdown", or wants to decompose a PRD into epics, features, and user story titles with dependency graph and build order following sage-pm conventions.
argument-hint: "[path-to-prd]"
allowed-tools: Read, Grep, Glob, Write, Edit
disable-model-invocation: true
---

# Decompose PRD

Decompose a PRD into epics, features, and user story titles. This produces the `breakdown.md` document that serves as the master hierarchy for all downstream elaboration.

**Critical rules:**
- Capabilities map to epics; functional slices map to features; behavioral contracts map to stories
- Epics are capability-based, not UI-based or component-based
- Features are shippable functional slices, not technical layers
- Story titles indicate specific testable behavior (not placeholders)
- Brainstorm the decomposition with the user before finalizing

---

## Phase 1: Locate & Read

### Resolve PRD Path
If `$ARGUMENTS` is a file path, read it directly.
If `$ARGUMENTS` is a module name, use Glob: `**/{module}/PRD.md`

### Read Context
1. **PRD** — full document (capabilities, invariants, personas, scope, lifecycle flows)
2. **Discovery Brief** — Glob: `**/discovery-brief.md` (for research-grounded decomposition)
3. **Flow Validation Doc** — Glob: `**/flow-validation.md` (for flow-aware epic boundaries)
4. **Platform Decisions** — Glob: `**/_shared/governance/platform-decisions.md`
5. **Existing Breakdowns** — Glob: `**/breakdown.md` (for format reference)
6. **Plugin guide** — `references/breakdown-guide.md`
7. **Cross-cutting conventions** — Plugin-level `references/guideline.md`

---

## Phase 2: Derive Capability-to-Epic Mapping

For each PRD capability (C1, C2, ...):

1. **Evaluate scope:** Is this one epic or does it split?
   - Split when: distinct actors, independent delivery, different lifecycle
   - Keep together when: behaviors are tightly coupled, must ship together
2. **Name the epic:** Capability-oriented (not UI or component)
3. **Map PRD capability to epic(s)**
4. **Cross-reference discovery findings:** If Discovery Brief exists, validate that research patterns support the capability grouping

Build the mapping table:
```
| PRD Capability | Epic(s) | Rationale |
```

### Design Principles to Apply
- **Capability-based epics only** — no UI-surface epics ("Admin Portal Foundation")
- **Message trigger ownership** — event-triggered messages live in the epic that owns the event
- **Seed data over admin dependency** — use seeded data to remove hard dependencies on admin tools
- **Cross-cutting security/compliance** — embedded within each epic, not as standalone epic

### Module Boundary Validation (MANDATORY)

For each proposed epic, apply the 4-question module boundary test:

| Question | What a "Yes" Means |
|---|---|
| Does this epic share its primary actors with other epics in this module? | Cohesive — actors work across epics |
| Does this epic share core entities/information with other epics? | Cohesive — epics operate on same domain |
| Does this epic's lifecycle depend on other epics in this module? | Cohesive — epics form a connected lifecycle |
| Could this epic operate as an independent module with its own PRD? | Scope leak — may belong in a separate module |

**An epic that answers No/No/No/Yes is a strong candidate for extraction.** Flag it as a scope challenge. Present to user in brainstorm Round 1 with recommendation:
- **Extract:** Move to its own future module (record as PRD out-of-scope item)
- **Keep with justification:** Document why it belongs despite low cohesion
- **Discuss:** Need user input to decide

---

## Phase 3: Derive Features per Epic

For each epic:

1. **Identify functional slices** that must ship together to deliver usable value
2. **Name features** based on functional outcome (not technical component)
3. **Write brief descriptions** explaining what ships together and why
4. **Add feature-level context** (italicized description under each feature heading)

Rules:
- Each feature groups behaviors that **must ship together** for value
- Features include both user-facing and enabler stories if needed
- 2-5 features per epic is typical (too many = too granular; too few = too broad)

---

## Phase 4: Derive Story Titles per Feature

For each feature:

1. **Identify behavioral contracts** — specific testable behaviors
2. **Write story titles** that indicate exact behavior (not placeholders)
3. **Assign actor** for each story (persona, System, Pipeline, etc.)
4. **Determine story type:** User-Facing, System-Automation, or Enabler

Rules:
- Story titles should be specific enough to scope elaboration: "Enter work email to begin signup" not "Handle email input"
- Each story represents one independently testable behavior
- 3-9 stories per feature is typical
- Include any notes that affect elaboration (e.g., "Cross-cutting — may span steps")

---

## Phase 5: Brainstorm (MANDATORY — Multi-Round)

### Round 1 — Epic Mapping
```markdown
## Decomposition Brainstorm — Round 1: Epic Mapping

**PRD:** {PRD name}
**Capabilities:** {count}
**Research grounding:** {Discovery Brief available? Flow Validation available?}

### Capability-to-Epic Mapping
| PRD Capability | Epic(s) | Rationale |
|---|---|---|
| C1: ... | EP-{APP}-{nn}: ... | ... |

### Module Boundary Validation
| Epic | Shared Actors? | Shared Entities? | Lifecycle Depends on Others? | Could Be Separate Module? | Verdict |
|---|---|---|---|---|---|
| EP-{APP}-{nn}: ... | Yes/No | Yes/No | Yes/No | Yes/No | Cohesive / Flag / Extract |

### Scope Challenges (if any)
- {Epic that failed boundary test}: **Recommendation** — {Extract to future module / Keep with justification / Need discussion}
  - {Rationale: which actors are unique, which entities are independent, why it could be standalone}

### Design Principles Applied
- {list principles and how they were applied}

**Please review epic boundaries and scope challenges carefully. Scope challenges caught here prevent cascading rework later.**
```
**WAIT for user response.**

### Round 2 — Features & Stories
```markdown
## Decomposition Brainstorm — Round 2: Features & Stories

### EP-{APP}-{nn}: {Epic Name}

**FE-{APP}-{nn.n}: {Feature Name}**
*{Brief description of what ships together}*

| Story ID | Story Title | Actor |
|---|---|---|
| US-{APP}-{nn.n.nn} | {title} | {actor} |

{Repeat for all features and epics}

### Story Count Summary
| Epic | Features | Stories |
|---|---|---|
| EP-{APP}-{nn} | {n} | {n} |
| **Total** | {n} | {n} |

**Please review. Are stories scoped correctly?**
```
**WAIT for user response.**

### Round 3 — Dependencies & Build Order
```markdown
## Decomposition Brainstorm — Round 3: Dependencies & Build Order

### Dependency Graph
{Epic and feature dependencies}

### Recommended Build Order
1. {first epic/feature and why}
2. {second}
...

**Please review. Does the build order make sense?**
```
**WAIT for user response.**

---

## Phase 6: Write Output

### File Path
```
{MODULE_ROOT}/breakdown.md
```

### Document Structure

Match the existing breakdown format per `references/breakdown-guide.md`.

### Handle Existing File
If file exists: inform user, ask overwrite or revise.

### Write and Confirm
Report: epic count, feature count, story count, recommended build order.

Suggest: "Start elaboration with `/sage-pm:detail EP-{APP}-{first}` or `/sage-pm:detail FE-{APP}-{first}`."

---

## Phase 7: Create Tracker

Create `{MODULE_ROOT}/elaboration-tracker.md` following `references/tracker-template.md`:

1. Set module name from directory name
2. Fill Summary table with total counts from breakdown (all 0 Elaborated, 0 Reviewed, 0%)
3. Fill Epic Progress table with per-epic feature and story counts (all 0%)
4. Create Artifact Log sections — one section per epic, with rows for: PRD, each epic, each feature, each story — all Status → Pending
5. If PRD was already elaborated (file exists at `{MODULE_ROOT}/PRD.md`), set its row to Elaborated with version from revision history

Report tracker creation alongside the breakdown confirmation.

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a PRD path or module name. Usage: /sage-pm:decompose [path-to-prd]
Example: /sage-pm:decompose apps/incident-management/PRD.md
```

### PRD Not Found
```
Could not find PRD at: {path}
Available PRDs:
{list from Glob}
```

---

## Additional Resources

- **`references/breakdown-guide.md`** — Decomposition guide with format and rules
- **`references/tracker-template.md`** — Elaboration tracker template
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions and handoff rules
