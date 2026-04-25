# Elaboration Tracker Template

This template is used by the breakdown skill to create `elaboration-tracker.md` in each module root.

---

## Structure

```markdown
# Elaboration Tracker — {Module Name}

**Last Updated:** {date}

## Summary

| Level | Total | Elaborated | Reviewed | Progress |
|-------|-------|------------|----------|----------|
| PRD | 1 | 0 | 0 | 0% |
| Epics | {count} | 0 | 0 | 0% |
| Features | {count} | 0 | 0 | 0% |
| Stories | {count} | 0 | 0 | 0% |

## Epic Progress

| Epic | Features | Stories (Elab/Total) | Progress |
|------|----------|---------------------|----------|
| EP-{APP}-{nn}: {Name} | 0/{n} | 0/{n} | 0% |

## Artifact Log

### PRD

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| PRD-{APP} | {Module Name} | PRD | — | Pending | — |

### EP-{APP}-{nn}: {Epic Name}

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-{APP}-{nn} | {Epic Name} | Epic | — | Pending | — |
| FE-{APP}-{nn.n} | {Feature Name} | Feature | — | Pending | — |
| US-{APP}-{nn.n.nn} | {Story Title} | Story | — | Pending | — |

{Repeat for each epic}
```

---

## Status Values

| Status | Meaning | Set By |
|--------|---------|--------|
| Pending | In breakdown, not yet elaborated | `/sage-pm:decompose` (initial) |
| Elaborated | Draft written | `/sage-pm:detail`, `/sage-pm:define-prd` |
| Reviewed | Passed quality review | `/sage-pm:review` |
| Revised | Updated after feedback | `/sage-pm:revise` |

---

## Update Rules

- **Creating an artifact:** Set Version → v1.0, Status → Elaborated, Updated → {date}
- **Revising an artifact:** Update Version → {new}, Updated → {date} (keep Status unchanged)
- **Reviewing an artifact:** Set Status → Reviewed (keep Version unchanged)
- **Always:** Update Summary counts and Epic Progress after any change
- **Always:** Update Last Updated date at the top
