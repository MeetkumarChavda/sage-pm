---
name: detail
description: This skill should be used when the user asks to "elaborate", "detail", "draft", "write", "spec out", "flesh out", or "write up" an artifact and provides an epic ID like EP-TM-01, a feature ID like FE-TM-01.1, or a story ID like US-TM-01.1.01, or asks to produce a spec-grade epic, feature, or user story document following sage-pm conventions.
argument-hint: "[EP-{APP}-{nn} | FE-{APP}-{nn.n} | US-{APP}-{nn.n.nn}]"
allowed-tools: Read, Grep, Glob, Write, Edit
disable-model-invocation: true
---

# Detail Artifact

Produce a spec-grade artifact document — epic, feature, or user story — matching the quality of existing elaborated artifacts in this project. Detects the artifact type from the ID format and follows type-specific process and template.

**Non-negotiable rules:**
- WHAT the system does, not HOW (no APIs, schemas, vendors, algorithms)
- Brainstorm first → user confirms → THEN draft
- Read all relevant context before brainstorming
- Escalation check: structural questions belong at parent level, not deferred into child artifacts

---

## Phase 1: Parse & Detect Type

Parse `$ARGUMENTS` to detect artifact type:

| Format | Type | Derives |
|---|---|---|
| `EP-{APP}-{nn}` (e.g., EP-TM-02) | **Epic** | — |
| `FE-{APP}-{nn.n}` (e.g., FE-TM-01.3) | **Feature** | EP-{APP}-{nn} from first segment |
| `US-{APP}-{nn.n.nn}` (e.g., US-TM-01.1.05) | **Story** | FE-{APP}-{nn.n} and EP-{APP}-{nn} from segments |

If format doesn't match any pattern:
```
Expected format: EP-{APP}-{nn}, FE-{APP}-{nn.n}, or US-{APP}-{nn.n.nn}
Examples: EP-TM-01, FE-TM-01.3, US-TM-01.1.05
Usage: /sage-pm:detail [artifact-id]
```

---

## Phase 2: Locate

Locate module root via Glob: `**/breakdown.md` → parent directory.

Resolve paths from module root (type-specific):

### Epic paths
```
BREAKDOWN       = {MODULE_ROOT}/breakdown.md
DECISIONS       = {MODULE_ROOT}/design-decisions.md
PRD             = {MODULE_ROOT}/PRD.md
MODULE_NFR      = {MODULE_ROOT}/nfr-slo-catalog.md
PLAT_DECISIONS  = **/_shared/governance/platform-decisions.md
EPIC_DIR        = {MODULE_ROOT}/epics/EP-{APP}-{nn}_*/
```

### Feature paths (extends Epic paths)
```
EPIC_DOC        = {EPIC_DIR}/EP-{APP}-{nn}_*.md
FEATURE_DIR     = {EPIC_DIR}/features/FE-{APP}-{nn.n}_*/
SECURITY_CHK    = **/_shared/governance/security-privacy-checklist.md
```

### Story paths (extends Feature paths)
```
FEATURE_DOC     = {FEATURE_DIR}/FE-{APP}-{nn.n}_*.md
STORY_DIR       = {FEATURE_DIR}/stories/
PRIOR_STORIES   = {STORY_DIR}/US-*.md
```

If a required file is missing, inform user and ask whether to proceed without it.

---

## Phase 3: Read Context

Read context files in the order specified in the type-specific elaboration guide:

- **Epic:** `references/epic-elaboration-guide.md`
- **Feature:** `references/feature-elaboration-guide.md`
- **Story:** `references/story-elaboration-guide.md`

---

## Phase 4: Brainstorm (MANDATORY — STOP AND WAIT)

**Do NOT proceed to drafting without explicit user confirmation.**

Present brainstorm following the type-specific pattern in the elaboration guide.

### Escalation Check (all types)

Before presenting the brainstorm, evaluate whether any design question surfaces that should be resolved at the parent level:

- **For stories:** Does a question affect multiple stories or change the feature's structure? If so, escalate to feature level.
- **For features:** Does a question affect multiple features or change the epic's structure? If so, escalate to epic level.
- **For epics:** Does a question affect the module's scope or epic boundaries? If so, escalate to PRD level.

Signs of escalation:
- A scope question that changes which child artifacts exist or what they cover
- An actor path question that the parent's user journeys should have resolved
- A handoff assumption between siblings not documented at the parent level
- A design decision that affects the parent's scope boundaries

If escalation detected, add to brainstorm:
```markdown
### Design Escalation Notice
A question was identified that should be resolved at {parent} level before elaborating this {type}:

**Question:** {the structural question}
**Why it matters:** {which artifacts are affected and how}
**Recommendation:** Resolve this in the {parent} doc first, then return to elaboration.

Proceed anyway (assumptions will be documented), or resolve at parent level first using `/sage-pm:revise {parent-path}`.
```

End with: `**Ready to proceed?** Please review and confirm, or provide feedback.`

**WAIT for user response before Phase 5.**

---

## Phase 5: Draft

Draft per the type-specific template and elaboration guide.

**Common to all types:**
- Every section filled or explicitly noted as not applicable
- Revision History: date, v1.0, "Product Lead", comprehensive summary
- Match the style and quality of existing elaborated artifacts

---

## Phase 6: Quality Check

Evaluate draft against the type-specific checklist in the elaboration guide. Fix violations before output.

---

## Phase 7: Write Output

Write to the type-specific path defined in the elaboration guide.

**All types:** If file exists, ask user — overwrite or revise?

After writing, confirm with type-appropriate details. See the elaboration guide for type-specific next step suggestions.

---

## Phase 8: Update Tracker

Update `{MODULE_ROOT}/elaboration-tracker.md`:

1. Find the row for this artifact ID in the Artifact Log
2. Update: Version → v1.0, Status → Elaborated, Updated → {date}
3. Update the Summary table: increment Elaborated count for the artifact type, recalculate Progress
4. Update the Epic Progress table (features and stories): increment count for this epic, recalculate Progress
5. Update the Last Updated date at the top

If tracker doesn't exist, inform user: "No tracker found. Run `/sage-pm:decompose` to initialize one."

---

## Error Handling

- **No arguments:** `Usage: /sage-pm:detail [artifact-id]` with examples for each type
- **Invalid format:** `Expected: EP-{APP}-{nn}, FE-{APP}-{nn.n}, or US-{APP}-{nn.n.nn}`
- **Not in breakdown:** List available artifacts of that type and ask which to elaborate
- **No module root:** `Could not find breakdown.md — verify project directory`

---

## Additional Resources

### Type-specific elaboration guides
- **`references/epic-elaboration-guide.md`** — Epic context, brainstorm, drafting, checklist, output
- **`references/feature-elaboration-guide.md`** — Feature context, brainstorm, drafting, checklist, output
- **`references/story-elaboration-guide.md`** — Story context, brainstorm, drafting, checklist, output

### Templates
- **`references/epic-template.md`** — 10-section epic structure
- **`references/feature-template.md`** — 12-section + security feature structure
- **`references/story-template.md`** — 16-section story structure

### Story-specific references
- **`references/story-conventions.md`** — Story-level conventions (fields, validation, audit, analytics, data lifecycle, accessibility)
- **`references/story-quality-checklist.md`** — 16-item quality checklist with pass/fail criteria

### Cross-cutting
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions and handoff rules
