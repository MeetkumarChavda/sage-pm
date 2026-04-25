---
name: review
description: This skill should be used when the user asks to "review an artifact", "check quality", "validate a story", "audit an epic", "review a feature", or wants to quality-review a sage-pm artifact against its type-specific checklist and produce a PASS/FAIL/ADVISORY report.
argument-hint: "[path-to-artifact]"
allowed-tools: Read, Grep, Glob, Edit
context: fork
disable-model-invocation: true
---

# Review Artifact

Evaluate a product artifact against its type-specific checklist. This is a **read-only** operation — do not modify artifact files.

---

## Phase 1: Locate & Read Artifact

### Resolve the artifact path

**If $ARGUMENTS is a file path:** Read it directly.

**If $ARGUMENTS is an artifact ID (US-{APP}-{nn.n.nn}, FE-{APP}-{nn.n}, EP-{APP}-{nn}):** Use Glob to find the file:
- Story: `**/US-{id}_*.md`
- Feature: `**/FE-{id}_*.md`
- Epic: `**/EP-{id}_*.md`

**If $ARGUMENTS is empty:** Ask the user to provide a path or artifact ID.

### Read the artifact
Read the full content of the artifact file.

---

## Phase 2: Detect Artifact Type

Determine the artifact type from content markers:

| Type | Detection Markers |
|------|------------------|
| **User Story** | Contains `**Story ID:**` AND `# User Story` AND `As a **` |
| **Feature** | Contains `**Feature ID:**` AND `## User Story Mapping` |
| **Epic** | Contains `**Epic ID:**` AND `## Feature Overview` |
| **PRD** | Contains `**PRD ID:**` AND `## High-Level Capabilities` |

If type cannot be determined:
```
Could not determine artifact type for: {path}
Expected one of: User Story, Feature, Epic, or PRD.
Please verify the file is a sage-pm artifact.
```

---

## Phase 3: Load Checklist

Based on detected type, read the appropriate checklist:

- **User Story:** `references/story-checklist.md`
- **Feature:** `references/feature-checklist.md`
- **Epic:** `references/epic-checklist.md`
- **PRD:** Not yet implemented — inform user.

Also read the conventions reference for the artifact type:
- **User Story:** Plugin-level `references/conventions.md`
- **Feature/Epic:** Plugin-level `references/guideline.md`

---

## Phase 4: Evaluate

For each checklist item, evaluate the artifact:

1. **Read the criterion** from the checklist
2. **Search the artifact** for the relevant content
3. **Assess** against the pass/fail criteria
4. **Classify** the result:
   - **PASS** — Criterion fully met
   - **FAIL** — Criterion not met or has violations
   - **ADVISORY** — Minor issue or suggestion for improvement (does not block quality)

For each non-PASS item, note:
- What specifically is wrong or missing
- Where in the document the issue is
- How to fix it (brief guidance)

---

## Phase 5: Output Report

```markdown
# Quality Review: {Artifact ID} — {Artifact Title}

**Artifact Type:** {Story / Feature / Epic}
**File:** {path}
**Reviewed:** {date}

---

## Summary

| Result | Count |
|--------|-------|
| PASS | {n} |
| FAIL | {n} |
| ADVISORY | {n} |

**Overall:** {PASS — ready for use / NEEDS REVISION — {n} items require attention}

---

## Checklist Results

### {Item 1 name}
**Result:** PASS / FAIL / ADVISORY
{If FAIL/ADVISORY: explanation of what's wrong and how to fix it}

### {Item 2 name}
**Result:** PASS
{Brief note confirming what was checked}

... (all items)

---

## Suggestions for Improvement
{Optional — additional observations beyond the checklist}

---

## Next Steps
{If FAIL items: "Run `/sage-pm:revise {path}` to address the issues above."}
{If all PASS: "Artifact meets quality standards. No action needed."}
```

---

## Review Principles

- **Be specific.** Don't say "flows need improvement" — say "Failure Flow for session expiry is missing a recovery path."
- **Quote the artifact.** When citing an issue, quote the relevant text.
- **Suggest fixes.** Every FAIL should include actionable guidance.
- **Don't be pedantic.** ADVISORY for style preferences; FAIL only for genuine quality gaps.
- **Calibrate to existing artifacts.** If an artifact matches the quality of existing elaborated artifacts, it passes.
- **Check cross-references.** Verify descriptive references are used in flows (not story IDs). Verify IDs appear only in canonical locations.

---

## Phase 6: Update Tracker

After outputting the review report, update `{MODULE_ROOT}/elaboration-tracker.md`:

1. Find the row for the reviewed artifact ID in the Artifact Log
2. If overall result is PASS: Update Status → Reviewed
3. Update the Summary table: increment Reviewed count for this artifact type
4. Update the Last Updated date at the top

If tracker doesn't exist, skip this step.
