# Breakdown Decomposition Guide

Rules and patterns for decomposing a PRD into epics, features, and story titles.

---

## Decomposition Hierarchy

```
PRD Capability (C1, C2, ...) → 1 or more Epics (EP-{APP}-{nn})
  Epic → 2-5 Features (FE-{APP}-{nn.n})
    Feature → 3-9 User Stories (US-{APP}-{nn.n.nn})
```

---

## Epic Decomposition Rules

### When to Split a Capability into Multiple Epics
- **Different primary actors** (self-service admin vs enterprise sales)
- **Independent delivery** (can ship one without the other)
- **Different lifecycle** (one-time setup vs ongoing management)
- **Significantly different workflows** (approval-based vs self-service)

### When to Keep as One Epic
- **Tightly coupled behaviors** (must ship together for value)
- **Same actor and workflow** (variations of the same journey)
- **Shared state machine** (one lifecycle governs all)

### Epic Naming
- Capability-oriented: "Self-Service Tenant Provisioning"
- NOT UI-oriented: "Signup Wizard Pages"
- NOT component-oriented: "API Layer Setup"
- NOT activity-oriented: "Build Tenant Creation"

---

## Feature Decomposition Rules

### What Makes a Good Feature
- **Shippable functional slice** — delivers usable value when all stories are complete
- **Functional grouping** — behaviors that must ship together for the slice to work
- **Planning unit** — natural scope for sprint/release planning and QA

### Feature Sizing
- **Too small** (1-2 stories): Probably should be merged with an adjacent feature
- **Right size** (3-9 stories): Manageable planning and delivery scope
- **Too large** (10+ stories): Consider splitting into sub-features

### Feature Naming
- Functional: "Signup & Identity Validation"
- NOT technical: "Authentication Service"
- NOT UI: "Signup Page"

### Common Feature Patterns
- **Bootstrap/Seed Data** — configuration that must exist before user-facing features work
- **Core Flow** — the primary happy-path journey
- **Failure & Recovery** — error handling, rollback, retry for the core flow
- **Administrative** — admin tools, configuration management
- **Monitoring & Observability** — dashboards, alerts, health signals

---

## Story Title Rules

### Good Story Titles
- **Specific and behavioral:** "Enter work email to begin signup"
- **Indicates testable scope:** "Verify email address via OTP code"
- **Actor is clear from context:** Title + Actor column together tell the full picture

### Bad Story Titles
- **Too vague:** "Handle email" (what about email?)
- **Too broad:** "Signup flow" (that's a feature, not a story)
- **Implementation-focused:** "Create email validation API endpoint"
- **Placeholder:** "TBD — email stuff"

### Story Actors
Use specific personas from the PRD, or:
- **System** — automated processes without user interaction
- **Provisioning Pipeline** — infrastructure automation
- **Scheduled Job** — time-triggered processes
- Persona names from PRD (e.g., "Prospective Tenant Admin", "MSP Admin")

---

## Design Principles for Breakdown

### 1. Capability-Based Epics Only
No UI-surface epics. Each capability epic delivers its own user-facing and admin-facing features. An admin portal "materializes" when the first admin-facing epic is built.

### 2. Message Trigger Ownership
Event-triggered messages (verification email, suspension notice, welcome email) live in the epic that owns the triggering event. A communication platform epic (if any) owns only infrastructure and proactive/scheduled messaging.

### 3. Seed Data Over Admin Dependency
Use seeded plans, templates, and configuration to remove hard dependencies on admin tools. Dynamic management comes in later epics.

### 4. Cross-Cutting Security/Compliance
Embed security and compliance within each epic's features and stories. Don't create a standalone "Security Epic" unless it represents a distinct, non-trivial body of work.

### 5. Dependency Minimization
Order epics and features to minimize blocking dependencies. Prefer seed data and stubs over hard dependencies between epics.

---

## ID Assignment Rules

### Epic IDs
- Format: EP-{APP}-{nn} (e.g., EP-TM-01, EP-INC-03)
- `{APP}` = registered app code (TM, INC, AST, CMDB, MKT, etc.)
- `{nn}` = zero-padded 2-digit sequential
- Stable once assigned (don't renumber)

### Feature IDs
- Format: FE-{APP}-{nn.n} (e.g., FE-TM-01.0, FE-TM-01.1)
- `.0` for bootstrap/enabler features
- `.1` onward for functional features
- Single digit for feature sequence within epic

### Story IDs
- Format: US-{APP}-{nn.n.nn} (e.g., US-TM-01.1.01)
- Zero-padded 2 digits for story sequence
- Sequential within feature

---

## Build Order Recommendations

### General Priority
1. **Seed data / bootstrap** — enables everything else
2. **Core self-service flow** — primary value path
3. **Failure handling** — robustness for the core flow
4. **Lifecycle management** — ongoing operations
5. **Administrative tools** — configuration and support
6. **Monitoring & analytics** — observability
7. **Advanced flows** — enterprise, MSP, specialized

### Dependency Graph Format
Document which epics/features block which:
```
EP-TM-01 (Provisioning) → blocks EP-TM-03 (Lifecycle) — tenants must exist
EP-TM-01 (Provisioning) → blocks EP-TM-04 (Subscription) — plans must be active
EP-TM-04 (Subscription) → MSP Product Module (future, separate — D-TM-25)
```

---

## Output Format Reference

The breakdown document follows this structure:

```markdown
# Epic → Feature → User Story Breakdown

**Parent PRD:** PRD-{APP} ({Module Name})
**Purpose:** Validate the full decomposition hierarchy before creating individual documents.
**Status:** Draft — Pending Review

---

## Capability-to-Epic Mapping

| PRD Capability | Epic(s) | Rationale |
|---|---|---|

**Design principles applied:**
- (bulleted list)

---

## EP-{APP}-{nn}: {Epic Name}

**PRD Capability:** C{n} ({capability name})
**Outcome:** (one sentence describing what this epic delivers)

### FE-{APP}-{nn.n}: {Feature Name}

*(italicized description of what ships together)*

| Story ID | User Story | Actor |
|---|---|---|
| US-{APP}-{nn.n.nn} | {story title} | {actor} |

> (optional notes — future features, design considerations)
```

Repeat for all features within each epic, and all epics.
