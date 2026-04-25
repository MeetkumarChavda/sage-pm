---
name: capture-learning
description: This skill should be used when the user asks to "capture a learning", "record a learning", "log what we learned", "pipeline feedback", "record a lesson", or wants to capture an insight from pipeline experience with an approval-gated lifecycle for future pipeline improvement.
argument-hint: "[learning-summary]"
allowed-tools: Read, Grep, Glob, Write, Edit
disable-model-invocation: true
---

# Capture Learning

Record a learning from pipeline experience. Learnings capture insights about what worked, what didn't, and what should change. An approval gate ensures only curated learnings influence the pipeline.

**Critical rules:**
- New learnings start as **Captured** — they are NOT visible to pipeline skills until approved
- Only learnings with **Approved** or **Applied** status are read by `discover` and `define-prd`
- Never skip the approval gate — it exists to prevent uncurated learnings from silently influencing artifact quality

---

## Learning Lifecycle

```
Captured → Reviewed → Approved → Applied
                  ↘ Rejected (dead end, with rationale)
```

| Status | Meaning | Visible to Pipeline Skills? |
|---|---|---|
| **Captured** | Raw learning recorded by any team member | No |
| **Reviewed** | PM Lead has read and assessed validity | No |
| **Approved** | PM Lead marks as approved for pipeline use | **Yes** |
| **Applied** | Pipeline skill or convention updated based on this learning | **Yes** |
| **Rejected** | Assessed as incorrect or not applicable | No |

---

## Phase 1: Parse Input

Extract the learning summary from `$ARGUMENTS`. This can be:
- **Brief summary:** `"D-TM-26 cascade taught us to research before PRD"`
- **Detailed observation:** Longer text describing what happened, why, and what to change
- **Reference to recent work:** `"The scope leak in EP-TM-05"` — will need more detail in brainstorm

---

## Phase 2: Determine Scope

### Platform vs Module

Ask the user if not obvious:
- **Platform learning (L-PLT-xxx):** Applies across all modules (pipeline process, convention gaps, template improvements)
- **Module learning (L-{MOD}-xxx):** Specific to one module (domain-specific patterns, module-specific pitfalls)

### Locate Learning File

**Platform learnings:** `.learning/platform.md`
**Module learnings:** `.learning/{module-name}.md`

Use Glob: `**/.learning/*.md`

If no `.learning/` directory exists, it will be created in Phase 4.

### Read Existing Learnings (if file exists)
Read to:
- Find the last learning ID for sequential numbering
- Check for duplicate or overlapping learnings
- Understand the existing format

---

## Phase 3: Brainstorm Entry (MANDATORY)

Present the structured learning to the user:

```markdown
## New Learning: {scope}

### Proposed Entry
- **ID:** {L-PLT-xxx or L-{MOD}-xxx} (next sequential)
- **Date:** {current date}
- **Status:** Captured
- **Phase Discovered:** {which pipeline phase — DISCOVER/DESIGN/DEFINE/DECOMPOSE/DETAIL/VALIDATE/Support}

### Observation
{What happened — the event or pattern that triggered this learning}

### Root Cause
{Why it happened — structural cause, not symptoms}

### Impact
{What was the consequence — rework, missed quality, cascade, etc.}

### Action Taken (if any)
{What was done to address it — fix applied, decision captured, convention added}

### Lesson for Future
{What should change — pipeline process, template, convention, checklist}

### Questions
- {Any clarifications needed}

---
**Ready to capture this learning?** Please review and confirm, or provide feedback.
```

**WAIT for user response.**

---

## Phase 4: Append to Learning File

### Create Directory and File if Needed

If `.learning/` directory doesn't exist, create it.
If the learning file doesn't exist, create it with header:

```markdown
# Learnings: {Platform / Module Name}

Captured learnings from pipeline experience. Status lifecycle: Captured → Reviewed → Approved → Applied (or Rejected).

**Important:** Only learnings with status **Approved** or **Applied** are visible to pipeline skills (discover, define-prd). Captured and Reviewed learnings are for human review only.

---
```

### Append Entry

Use Edit (or Write for new file) to append the learning entry per `references/learning-entry-template.md`:

```markdown
## L-{scope}-{xxx}: {Brief Title}

| Field | Value |
|---|---|
| **ID** | L-{scope}-{xxx} |
| **Date** | {date} |
| **Status** | Captured |
| **Phase Discovered** | {phase} |

**Observation:** {what happened}

**Root Cause:** {why it happened}

**Impact:** {consequence}

**Action Taken:** {what was done, or "None yet"}

**Lesson:** {what should change}

---
```

---

## Phase 5: Confirm

Report to user:
```markdown
## Learning Captured

- **ID:** {learning ID}
- **File:** {file path}
- **Status:** Captured

### Reminder
This learning has **Captured** status. It is NOT yet visible to pipeline skills.

To make it influence future pipeline runs:
1. Review the learning (change status to **Reviewed**)
2. Approve the learning (change status to **Approved**)

Only **Approved** and **Applied** learnings are read by `discover` and `define-prd`.

To update learning status, edit the learning file directly or use `/sage-pm:revise {learning-file-path}`.
```

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a learning summary. Usage: /sage-pm:capture-learning [learning-summary]
Example: /sage-pm:capture-learning "D-TM-26 cascade — research domain best practices before writing PRD"
```

---

## Additional Resources

- **`references/learning-entry-template.md`** — Learning entry format
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions (for Phase Discovered field)
