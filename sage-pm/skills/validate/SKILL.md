---
name: validate
description: This skill should be used when the user asks to "validate a module", "check consistency", "cross-artifact validation", "traceability check", "completeness check", or wants to run cross-artifact validation for traceability, consistency, and completeness across all artifacts in a module.
argument-hint: "[module-name or path]"
allowed-tools: Read, Grep, Glob
disable-model-invocation: true
---

# Validate Module

Run cross-artifact validation across all elaborated artifacts in a module. Check traceability, consistency, completeness, cross-references, spec rule compliance, and invariant adherence. Produce a validation report with pass/warn/fail results and recommended actions.

**Critical rules:**
- Read-only operation — do not modify any files
- Check ALL elaborated artifacts, not just recently changed ones
- Apply severity levels: FAIL (must fix), WARN (should fix), INFO (suggestion)
- Suggest `/sage-pm:capture-learning` for recurring patterns

---

## Phase 1: Locate Module

### Resolve Module Path
If `$ARGUMENTS` is a path, use it as module root.
If `$ARGUMENTS` is a module name, use Glob: `**/{module}/breakdown.md` → parent directory.

### Discover All Artifacts
Use Glob to find:
- `{MODULE_ROOT}/PRD.md` — PRD
- `{MODULE_ROOT}/breakdown.md` — breakdown
- `{MODULE_ROOT}/design-decisions.md` — module decisions
- `{MODULE_ROOT}/elaboration-tracker.md` — tracker
- `{MODULE_ROOT}/discovery-brief.md` — discovery brief
- `{MODULE_ROOT}/flow-validation.md` — flow validation
- `{MODULE_ROOT}/epics/**/EP-*.md` — epic docs
- `{MODULE_ROOT}/epics/**/FE-*.md` — feature docs
- `{MODULE_ROOT}/epics/**/US-*.md` — story docs
- `**/_shared/governance/platform-decisions.md` — platform decisions

---

## Phase 2: Read Artifacts

Read all discovered artifacts. For large modules, prioritize:
1. PRD (invariants, capabilities, personas, scope)
2. Breakdown (master hierarchy)
3. Design decisions (all D-{APP}-{nn} entries)
4. Elaborated epics, features, stories

---

## Phase 3: Run Validation Rules

Apply each rule category from `references/validation-rules.md`:

### 3.1 — Traceability
- Every PRD capability maps to at least one epic in the breakdown
- Every epic maps to at least one feature
- Every feature maps to at least one story
- No orphan artifacts (files that exist but aren't in the breakdown)
- Discovery Brief → PRD capability chain (if discovery brief exists)

### 3.2 — Consistency
- Terminology consistent across artifacts (same concept uses same name everywhere)
- Personas match PRD actor list (no persona in a story that isn't in the PRD)
- Scope boundaries don't overlap between epics or features
- Design decisions (D-{APP}-{nn}) referenced in artifacts they affect
- Domain lifecycle flows (DLF) in PRD align with flow validation findings

### 3.3 — Completeness
- All stories in breakdown are elaborated (have corresponding files)
- All elaborated stories have all 16 sections filled
- All elaborated features have all 12 sections + security filled
- All elaborated epics have all 10 sections filled
- Quality checklists pass for all elaborated artifacts
- No unresolved blocking design questions at any level

### 3.4 — Cross-References
- IDs only in canonical locations (Dependencies for stories, Story Mapping for features, Feature Overview for epics)
- Descriptive references used in flows, rules, edge cases, test scenarios
- No broken references (IDs that reference non-existent artifacts)
- No stale references (IDs that reference renamed artifacts)

### 3.5 — Spec Rule
- No technical terms in any artifact: API, endpoint, schema, database, Redis, JWT, REST, GraphQL, webhook, microservice, queue, cache, CDN
- Business language only throughout

### 3.6 — Invariant Compliance
- All elaborated artifacts respect PRD invariants (INV-xx)
- No artifact contradicts an established invariant
- Invariants consistently applied across all stories in a feature

---

## Phase 4: Generate Validation Report

```markdown
# Validation Report: {Module Name}

**Module:** {module name}
**Date:** {date}
**Artifacts Scanned:** {count by type}

---

## Summary

| Severity | Count |
|----------|-------|
| FAIL | {n} |
| WARN | {n} |
| INFO | {n} |
| PASS | {n} |

**Overall:** {PASS — module is consistent / NEEDS ATTENTION — {n} items require action}

---

## Traceability

| Check | Result | Detail |
|---|---|---|
| PRD capabilities → epics | PASS/FAIL/WARN | {detail} |
| Epics → features | PASS/FAIL/WARN | {detail} |
| Features → stories | PASS/FAIL/WARN | {detail} |
| No orphan artifacts | PASS/FAIL/WARN | {detail} |

---

## Consistency

| Check | Result | Detail |
|---|---|---|
| Terminology consistent | PASS/FAIL/WARN | {detail} |
| Personas match PRD | PASS/FAIL/WARN | {detail} |
| Scope boundaries clean | PASS/FAIL/WARN | {detail} |
| Decisions referenced | PASS/FAIL/WARN | {detail} |

---

## Completeness

| Check | Result | Detail |
|---|---|---|
| All stories elaborated | PASS/FAIL/WARN | {elaborated}/{total} |
| All sections filled | PASS/FAIL/WARN | {detail} |
| No blocking questions open | PASS/FAIL/WARN | {detail} |

---

## Cross-References

| Check | Result | Detail |
|---|---|---|
| IDs in canonical locations | PASS/FAIL/WARN | {detail} |
| Descriptive refs elsewhere | PASS/FAIL/WARN | {detail} |
| No broken references | PASS/FAIL/WARN | {detail} |

---

## Spec Rule

| Check | Result | Detail |
|---|---|---|
| No technical terms | PASS/FAIL/WARN | {violations found, if any} |

---

## Invariant Compliance

| Invariant | Compliance | Violations |
|---|---|---|
| INV-1: {statement} | PASS/FAIL | {which artifacts violate, if any} |
| INV-2: ... | ... | ... |

---

## Recommended Actions

| Priority | Action | Affected Artifacts |
|---|---|---|
| 1 | {highest priority fix} | {which files} |
| 2 | {next fix} | {which files} |
| ... | ... | ... |

---

## Patterns Observed

{If recurring issues found across multiple artifacts, note them here and suggest:
"Consider running `/sage-pm:capture-learning` to record this pattern for future pipeline improvement."}
```

---

## Phase 5: Suggest Learnings

If recurring patterns found (same issue in 3+ artifacts), suggest:
```
Recurring pattern detected: {pattern description}
This appeared in {n} artifacts. Consider capturing as a learning:
/sage-pm:capture-learning "{pattern summary}"
```

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a module name or path. Usage: /sage-pm:validate [module-name]
Example: /sage-pm:validate "Incident_Management"
```

### No Artifacts Found
```
No elaborated artifacts found in: {path}
Run /sage-pm:decompose and /sage-pm:detail first to create artifacts.
```

---

## Additional Resources

- **`references/validation-rules.md`** — Detailed validation rules with pass criteria and common violations
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions (source of truth for many rules)
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions
