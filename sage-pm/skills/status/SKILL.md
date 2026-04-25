---
name: status
description: This skill should be used when the user asks "what's done", "what's the status", "show progress", "what should I work on next", "show dashboard", "pipeline status", or wants to see an elaboration status dashboard with pipeline phase progress, learning summary, and per-module artifact counts.
allowed-tools: Read, Grep, Glob
context: fork
disable-model-invocation: true
---

# Status Dashboard

Read-only operation — read tracker files, pipeline artifacts, and learning files to output a comprehensive status dashboard. Do NOT scan individual artifact files for version info.

---

## Phase 1: Discover Modules

### Find Tracker Files
Use Glob to find all `**/elaboration-tracker.md` files. Each one represents a module with tracking enabled.

For each tracker, derive:
- Module name (from parent directory name)
- Module root path

### Find Modules Without Tracker
Use Glob to find `**/breakdown.md` files. If any breakdown exists without a corresponding tracker, note it for the dashboard.

### Find Platform Artifacts
Check for:
- `_shared/governance/platform-decisions.md` — use Grep to count `### DP-` headers
- `_shared/governance/golden-flows.md` — exists?
- `_shared/governance/security-privacy-checklist.md` — exists?
- `_shared/governance/nfr-slo-catalog.md` — exists?

---

## Phase 2: Read Trackers

### Overview Mode (no arguments or `$ARGUMENTS` is empty)

For each module, read its `elaboration-tracker.md` and extract:
- **Summary table** — counts by level (PRD, Epics, Features, Stories)
- **Epic Progress table** — per-epic feature and story counts

Do NOT read the full Artifact Log — the Summary and Epic Progress tables have all the data needed for overview.

### Module Detail Mode (`$ARGUMENTS` is a module name)

Read the full `elaboration-tracker.md` for that module, including the Artifact Log sections.

### Feature Detail Mode (`$ARGUMENTS` is FE-{APP}-{nn.n})

Read the tracker and extract only the Artifact Log section for the epic containing that feature. Show story-level detail.

---

## Phase 3: Pipeline Phase Progress

For each module, check which pipeline phases have been completed:

| Phase | Check | Artifact |
|---|---|---|
| DISCOVER | `{MODULE_ROOT}/discovery-brief.md` exists? | Discovery Brief |
| DESIGN | `{MODULE_ROOT}/flow-validation.md` exists? | Flow Validation Doc |
| DEFINE | `{MODULE_ROOT}/PRD.md` exists? | PRD |
| DECOMPOSE | `{MODULE_ROOT}/breakdown.md` exists? | Breakdown |
| DETAIL | Any elaborated artifacts exist? (from tracker) | Individual docs |
| VALIDATE | Not tracked by file — report as "Run `/sage-pm:validate` to check" | — |

Use Glob for each check.

---

## Phase 4: Read Design Decisions

### Module Decisions
For each module, use Grep on `{MODULE_ROOT}/design-decisions.md` to count `### D-` headers and find the highest ID.

### Platform Decisions
Use Grep on `_shared/governance/platform-decisions.md` to count `### DP-` headers and find the highest ID.

---

## Phase 5: Read Learnings

Use Glob: `**/.learning/*.md`

For each learning file found:
- Count learnings by status (Captured, Reviewed, Approved, Applied, Rejected)
- Note the scope (Platform or Module name)

---

## Phase 6: Generate Dashboard

```markdown
# Sage PM Pipeline Status Dashboard

**Generated:** {date}

---

## Platform Artifacts

| Artifact | Status |
|----------|--------|
| Platform Decisions (DP-xx) | {count} decisions (DP-01 through DP-{xx}) |
| Golden Flows | {exists/missing} |
| Security & Privacy Checklist | {exists/missing} |
| NFR/SLO Catalog | {exists/missing} |

---

## {Module Name}

### Pipeline Phase Progress

| Phase | Status | Artifact |
|-------|--------|----------|
| 1-DISCOVER | {Complete/Not started} | {file name or "—"} |
| 2-DESIGN | {Complete/Not started} | {file name or "—"} |
| 3-DEFINE | {Complete/Not started} | {file name or "—"} |
| 4-DECOMPOSE | {Complete/Not started} | {file name or "—"} |
| 5-DETAIL | {In progress: x/y elaborated / Not started} | — |
| 6-VALIDATE | Run `/sage-pm:validate` to check | — |

### Elaboration Summary (from tracker)

| Level | Total | Elaborated | Reviewed | Progress |
|-------|-------|------------|----------|----------|
{Copy directly from tracker Summary table}

### Design Decisions
{count} decisions (D-{APP}-01 through D-{APP}-{nn})

### Epic Progress (from tracker)

| Epic | Features | Stories (Elab/Total) | Progress |
|------|----------|---------------------|----------|
{Copy directly from tracker Epic Progress table}

### Next Priorities

| Priority | Action | Rationale |
|----------|--------|-----------|
| 1 | {Next story/feature to elaborate} | {Why — complete in-progress feature, follow build order} |
| 2 | {Next action} | {Why} |

{If module detail mode: include full Artifact Log}

---

{Repeat for additional modules}

---

## Learnings Summary

| Scope | Captured | Reviewed | Approved | Applied | Rejected | Total |
|-------|----------|----------|----------|---------|----------|-------|
| Platform | {n} | {n} | {n} | {n} | {n} | {n} |
| {Module} | {n} | {n} | {n} | {n} | {n} | {n} |

{If no learnings: "No learnings captured yet. Use `/sage-pm:capture-learning` to record insights."}

---

## Modules Without Tracker

{List any modules that have a breakdown but no tracker}
- {Module name}: Run `/sage-pm:decompose` to create tracker, or create manually.

---

## Recommended Next Actions

1. {Next story to elaborate and why}
2. {Next feature/epic to elaborate and why}
3. {Any pending decisions or open questions}
4. {Any learnings needing review/approval}
```

---

## Priority Recommendations

When recommending next actions:

1. **Complete in-progress features first** — finish features that have some stories elaborated
2. **Follow build order** — prioritize epics/features that unblock others
3. **One feature at a time** — complete all stories in a feature before starting another
4. **Review before moving on** — suggest `/sage-pm:review` for recently completed features
5. **Review learnings** — if Captured learnings exist, suggest reviewing them

---

## Error Handling

### No Modules Found
```
No modules found (no elaboration-tracker.md or breakdown.md files).

To get started:
1. Research the domain: /sage-pm:discover [domain-name]
2. Validate flows: /sage-pm:design-flows [domain-name]
3. Create a PRD: /sage-pm:define-prd [module-name]
4. Break it down: /sage-pm:decompose [path-to-prd]
```

### Module Not Found
```
Module "{name}" not found. Available modules:
{list}
```
