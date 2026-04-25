# Cross-Cutting Conventions Reference

Conventions shared across multiple skills (detail, review, revise, etc.). For story-specific conventions, see `skills/detail/references/story-conventions.md`.

---

## Artifact Hierarchy

```
_shared/governance → Cross-cutting decisions, golden flows, NFR baselines, security checklist
  PRD → App-level "Why & What" + locked invariants + domain lifecycle flows
    Epic → Major capability + key design decisions + user journeys
      Feature → Shippable functional slice + design decisions + user journeys + story handoffs
        User Story → Spec-grade scenario contract with rules + failure paths + acceptance criteria
```

---

## Artifact ID Convention

| Level | Format | Example | Components |
|---|---|---|---|
| Epic | `EP-{APP}-{nn}` | EP-TM-01, EP-INC-08 | Type prefix + app code + 2-digit epic number |
| Feature | `FE-{APP}-{nn.n}` | FE-TM-01.1, FE-INC-08.4 | Type prefix + app code + epic number + feature sequence |
| User Story | `US-{APP}-{nn.n.nn}` | US-TM-01.1.01, US-INC-08.4.05 | Type prefix + app code + epic + feature + 2-digit story sequence |
| Platform Decision | `DP-{nn}` | DP-01, DP-05 | Platform scope (no app code) |
| App Decision | `D-{APP}-{nn}` | D-TM-01, D-INC-03 | Type prefix + app code + sequence |
| Golden Flow (Platform) | `GF-PL-{nn}` | GF-PL-01, GF-PL-05 | Platform-level flow |
| Domain Lifecycle Flow | `DLF-{APP}-{nn}` | DLF-TM-01, DLF-INC-02 | App-level flow |

**Registered App Codes:**

| App | Code | Folder |
|-----|------|--------|
| Tenant Management | `TM` | `apps/tenant-management/` |
| Incident | `INC` | `apps/incident/` |
| Asset | `AST` | `apps/asset/` |
| CMDB | `CMDB` | `apps/cmdb/` |
| Marketplace | `MKT` | `apps/marketplace/` |

**Rules:**
- Hyphen separates each segment: type prefix, app code, numbers
- Epic and story sequences zero-padded to 2 digits; feature sequence single-digit
- Hierarchy encoded in ID: `US-TM-01.1.01` = Story 01 of Feature 1 of Epic 01 in Tenant Management
- Cross-app references always include the app code — never use bare `EP-01`
- Platform prefix `PL` is used for golden flows only, not as an app code

---

## Cross-Reference Convention

Each document level has a **canonical location** for IDs:

| Document Level | Canonical ID Location | Inline Reference Style |
|---|---|---|
| **Epic** | Feature Overview table (feature IDs); Dependencies (epic-level) | Feature/epic IDs freely. No story IDs in epic docs. |
| **Feature** | User Story Mapping table (story IDs); Dependencies (feature/epic) | Descriptive references for stories elsewhere. |
| **User Story** | Dependencies section (story IDs) | All other sections use descriptive references. |

**Where IDs always appropriate:** Metadata, Preconditions (feature/epic level), Canonical tables (Dependencies, Feature Overview, Story Mapping).

**Where descriptive references used (no IDs):** Flows, field definitions, validation rules, edge cases, test scenarios, notifications, notes.

**Cross-app references:** Always include the app code — `US-TM-01.1.01`, never bare `US-01.1.01`.

---

## Platform vs App Decision Convention

| Scope | Convention | Location | Example |
|---|---|---|---|
| Platform | `DP-{nn}` | `_shared/governance/platform-decisions.md` | i18n, API-first, feature flags |
| App | `D-{APP}-{nn}` | `apps/{app}/design-decisions.md` | Signup flow, plan tiers, subdomain timing |

**Rules:**
- Cross-app decisions → platform level
- App decisions cross-reference platform decisions; never duplicate
- When promoted: app retains cross-reference to platform decision

---

## Test Scenario Hierarchy

Tests live at the level matching their scope. Do not duplicate across levels.

| Level | Document | Test Type | What It Covers |
|---|---|---|---|
| **User Story** | Story doc | Behavioral (story-specific) | Happy, alternate, failure, edge — scoped to this story |
| **Feature** | Feature doc | Integration (cross-story) | Interactions between stories within same feature |
| **Epic** | Epic doc | End-to-end (business journey) | Full journeys spanning multiple features |
| **Dedicated doc** | Separate doc | Cross-cutting (perf, security) | Non-functional spanning multiple epics |

---

## Security & Privacy Review Convention

A dedicated checklist defines 8 concern areas. Integration:

| Level | Responsibility |
|---|---|
| Checklist document | Reference catalog — 8 concern areas |
| Design Decision | Consult checklist when introducing data stores/flows/actors |
| Feature | "Security & Privacy Considerations" section — applicable concerns + mitigation |
| User Story | Mitigations in validation rules, flows, AC, test scenarios |

---

## Golden Flow Convention

**Tier 1 — Business Outcome Flows (Platform):** 3-5 critical end-to-end journeys across apps/domains. Location: `_shared/governance/golden-flows.md`.

**Tier 2 — Domain Lifecycle Flows (Per PRD):** 2-4 core lifecycle flows within a domain. Building blocks of Tier 1. Location: section within PRD.

---

## Directory Naming Conventions

```
apps/{app-name}/
  PRD.md
  breakdown.md
  design-decisions.md
  elaboration-tracker.md
  nfr-slo-catalog.md
  discovery-brief.md
  flow-validation.md
  epics/
    EP-{APP}-{nn}_{kebab-slug}/                    # e.g., EP-TM-01_self-service-provisioning/
      EP-{APP}-{nn}_{kebab-slug}.md                # e.g., EP-TM-01_self-service-provisioning.md
      features/
        FE-{APP}-{nn.n}_{kebab-slug}/              # e.g., FE-TM-01.1_identity-entry-validation/
          FE-{APP}-{nn.n}_{kebab-slug}.md           # e.g., FE-TM-01.1_identity-entry-validation.md
          stories/
            US-{APP}-{nn.n.nn}_{kebab-slug}.md     # e.g., US-TM-01.1.01_enter-work-email.md
```

**Kebab-slug rules:**
1. Lowercase only — no uppercase letters
2. Hyphens between words — no underscores within the slug
3. Derived from the artifact title — e.g., "Identity Entry & Validation" → `identity-entry-validation`
4. Keep concise — 3-5 words, drop articles (a, the, an)
5. No special characters — only `a-z`, `0-9`, `-`

**File name pattern:** `{ID}_{kebab-slug}.md` — the ID prefix plus underscore plus kebab-slug.

---

## Spec Rule

All artifacts define **WHAT** the system does, not **HOW** it is implemented:
- No API endpoints, schemas, or technical design
- No vendor/tool choices or infrastructure details
- No internal algorithms or implementation mechanics
- Business language only — engineering decides the HOW

---

## Design Gate Convention

Design gates prevent cascading rework by ensuring structural questions are resolved at the right level before decomposing further.

### How Gates Work

| Level | Gate Section | What Must Be Resolved | Before Proceeding To |
|---|---|---|---|
| **PRD** | Open Decisions (Structural) | App scope, epic boundaries, capability ownership | Breakdown |
| **Epic** | Open Questions (Blocking) | Feature scope, actor paths, cross-feature boundaries | Feature elaboration |
| **Feature** | Open Design Questions (Blocking) | Story scope, actor paths, story handoff expectations | Story elaboration |
| **Story** | Escalation Check | Structural questions pushed up to feature level | N/A (leaf level) |

### Gate Classification

Each gate has two categories:

- **Blocking / Structural:** Must resolve before proceeding. These affect the structure, scope, or boundaries of the next level down. Deferring leads to cascading rework.
- **Non-blocking / Deferrable:** Can resolve during next-level elaboration. These affect detail within an already-scoped artifact.

### Escalation (Story → Feature)

During story elaboration, if a design question surfaces that would affect multiple stories or change the feature's structure, it should be escalated to feature level. Signs:
- A scope question that changes which stories exist
- An actor path that the feature's user journeys should have covered
- A handoff assumption not documented in Story Handoff Expectations
- A design decision that affects the feature's scope boundaries
