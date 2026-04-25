---
name: capture-decision
description: This skill should be used when the user asks to "capture a decision", "record a design decision", "add a D-{APP}-{nn} entry", "document a DP-xx decision", or wants to append a new design decision with context, rationale, and impact to the module (D-{APP}-{nn}) or platform (DP-xx) decisions document.
argument-hint: "[decision-summary]"
allowed-tools: Read, Grep, Glob, Edit
disable-model-invocation: true
---

# Capture Design Decision

Capture a new design decision into the appropriate decisions document. Decisions are appended using Edit (not Write) to preserve existing content.

**Critical rules:**
- Determine scope: module (D-{APP}-{nn}) or platform (DP-xx)
- Assign the next sequential ID
- Brainstorm the decision with the user before appending
- Use Edit to append — never overwrite the decisions file

---

## Phase 1: Determine Scope & Locate

### Parse the Decision Summary
Extract from `$ARGUMENTS` a brief description of the decision to capture.

### Determine Scope
Ask the user if not obvious:
- **Module-level (D-{APP}-{nn}):** Affects one module only (signup flow, plan tiers, subdomain timing)
- **Platform-level (DP-xx):** Affects multiple modules (i18n, API-first, feature flags, data export)

### Locate Decisions File

**Module decisions:**
Use Glob: `**/design-decisions.md` (in the module directory, not platform)

**Platform decisions:**
Use Glob: `**/_shared/governance/platform-decisions.md`

### Read Existing Decisions
Read the target file to:
- Understand the format and style of existing decisions
- Find the last decision ID to determine the next sequential ID
- Check for duplicates or overlapping decisions

---

## Phase 2: Brainstorm (MANDATORY)

Present to the user:

```markdown
## New Decision: {scope} — {summary}

### Proposed Decision
- **ID:** {D-{APP}-{nn} or DP-xx} (next sequential)
- **Scope:** Module ({module name}) / Platform
- **Title:** {decision title}

### Context
- Why this decision is needed
- What alternatives were considered (if known)
- What this decision affects downstream

### Decision Statement
{Clear statement of what was decided}

### Rationale
{Why this option was chosen}

### Impact
- Which epics/features/stories are affected
- Any cross-references needed

### Questions
- {Any clarifications needed}

---
**Ready to append this decision?** Please review and confirm, or provide feedback.
```

**WAIT for user response.**

---

## Phase 3: Append Decision

After user confirmation:

1. **Read the decisions file** one more time to get the exact content for Edit
2. **Find the insertion point** — after the last decision entry
3. **Use Edit tool** to append the new decision, matching the existing format

### Decision Format

Match the existing format in the file. Typical format:

```markdown
### D-{APP}-{nn}: {Decision Title}

**Context:** {Why this decision was needed}

**Decision:** {What was decided}

**Rationale:** {Why this option was chosen}

**Alternatives Considered:**
- {Alternative 1} — {why not chosen}
- {Alternative 2} — {why not chosen}

**Impact:** {What this affects — epics, features, stories}

**Status:** Accepted
**Date:** {current date}
```

### Cross-References
If the decision affects existing artifacts, inform the user:
```
This decision may affect the following artifacts:
- {list of potentially affected stories/features/epics}
Consider running `/sage-pm:revise` on affected artifacts to incorporate this decision.
```

---

## Phase 4: Confirm

Report to user:
- Decision ID assigned
- File updated
- Cross-reference impacts identified

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a decision summary. Usage: /sage-pm:capture-decision [decision-summary]
Example: /sage-pm:capture-decision "Use sliding window for all rate limits"
```

### No Decisions File Found
```
Could not find a decisions file.
- For module decisions: {module}/design-decisions.md
- For platform decisions: _shared/governance/platform-decisions.md

Would you like to create one?
```

### Scope Unclear
```
This decision could be module-level or platform-level:
- **Module (D-{APP}-{nn}):** If it affects only {module name}
- **Platform (DP-xx):** If it affects multiple modules

Which scope applies?
```
