---
name: revise
description: This skill should be used when the user asks to "revise an artifact", "fix review issues", "update a story", "amend a feature", "apply feedback", or wants to apply targeted edits to a sage-pm artifact with version bump and revision history update.
argument-hint: "[path-to-artifact]"
allowed-tools: Read, Grep, Glob, Edit
disable-model-invocation: true
---

# Revise Artifact

Apply revisions to an existing artifact. Revisions use Edit (not Write) to make targeted changes, bump the version, and update the revision history.

**Critical rules:**
- Brainstorm changes with user before applying
- Use Edit for targeted changes — don't rewrite entire files
- Always bump version and add revision history entry
- Check for cross-reference impacts after revision

---

## Phase 1: Locate & Read

### Resolve Artifact Path
If `$ARGUMENTS` is a file path, use it directly.
If `$ARGUMENTS` is an artifact ID, use Glob to find the file (same resolution as review skill).

### Read the Artifact
Read the full current content.

### Detect Artifact Type
Same detection as review skill:
- User Story: `**Story ID:**` + `# User Story`
- Feature: `**Feature ID:**` + `## User Story Mapping`
- Epic: `**Epic ID:**` + `## Feature Overview`
- PRD: `**PRD ID:**` + `## High-Level Capabilities`

### Read Context
Based on type, read relevant context files:
- **Story:** Feature doc, prior stories, conventions
- **Feature:** Epic doc, PRD, security checklist
- **Epic:** PRD, breakdown
- **PRD:** Platform decisions, golden flows

---

## Phase 2: Gather Feedback

If the user provided feedback alongside the command, use that.

If no feedback provided, ask:
```
What changes should be made to {artifact ID} — {title}?

You can provide:
- Specific changes ("Add a failure flow for timeout")
- Review feedback ("Fix the issues identified in the review")
- General direction ("Align with the new D-TM-23 decision")
```

**WAIT for user input if needed.**

---

## Phase 3: Brainstorm Changes (MANDATORY)

Present to the user:

```markdown
## Proposed Revisions: {Artifact ID} — {Title}

### Current Version: v{x.y}

### Planned Changes
1. {Change 1} — {what and why}
2. {Change 2} — {what and why}
...

### Sections Affected
- {Section 1}: {what changes}
- {Section 2}: {what changes}

### Cross-Reference Impact
- {Any other artifacts that reference this one and may need updates}

### New Version: v{x.y+1}

---
**Ready to apply these changes?** Please review and confirm.
```

**WAIT for user confirmation.**

---

## Phase 4: Apply Changes

### Version Bump Rules
- **Minor content changes** (wording, clarification, additions): bump minor version (v1.0 → v1.1)
- **Structural changes** (new sections, flow restructuring, scope changes): bump major version (v1.1 → v2.0)
- Use the current version from the Revision History section

### Apply Edits
For each planned change:
1. Use the **Edit tool** to make the specific change
2. Use `old_string` / `new_string` to target exact content
3. Make multiple Edit calls if changes span different sections

### Update Revision History
Append a new entry at the end of the Revision History section:

```markdown
- **{date} – v{new version} – Product Lead –** {Summary of changes}
```

The summary should be specific:
- List what was changed and why
- Reference any decisions that drove the change
- Note any items added, removed, or modified

### Update Version in Metadata (if present)
If the artifact has a `**Version:**` field in metadata, update it to match.

---

## Phase 5: Verify & Report

After all edits applied:

### Cross-Reference Check
Use Grep to find other artifacts that reference this one:
- Search for the artifact ID in other files
- Search for descriptive references to this artifact's key concepts

### Report to User
```markdown
## Revision Complete: {Artifact ID}

**Version:** v{old} → v{new}
**Changes Applied:** {count}

### Summary
{Brief summary of what changed}

### Cross-Reference Impact
{List of other artifacts that may need updates, or "No cross-reference impacts identified"}

### Next Steps
- Run `/sage-pm:review {path}` to verify the revised artifact
- {If cross-references affected: "Consider revising: {list}"}
```

---

## Phase 6: Update Tracker

Update `{MODULE_ROOT}/elaboration-tracker.md`:

1. Find the row for this artifact ID in the Artifact Log
2. Update: Version → {new version}, Updated → {date}
3. Update the Last Updated date at the top

If tracker doesn't exist, skip this step.

---

## Error Handling

### Missing $ARGUMENTS
```
Provide an artifact path or ID. Usage: /sage-pm:revise [path-to-artifact]
Example: /sage-pm:revise US-TM-01.1.05
```

### File Not Found
```
Could not find artifact: {argument}
Please provide a valid file path or artifact ID.
```

### No Revision History Section
```
This artifact does not have a Revision History section.
Adding one at the end of the document.
```
