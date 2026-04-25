---
name: define-prd
description: This skill should be used when the user asks to "create a PRD", "write a PRD", "define a module", "start a new module", "define module capabilities", or wants to create a Product Requirements Document grounded in discovery research and validated flows, defining capabilities, invariants, and domain lifecycle flows following sage-pm conventions.
argument-hint: "[module-name or description]"
allowed-tools: Read, Grep, Glob, Write, Edit
disable-model-invocation: true
---

# Define PRD

Create a Product Requirements Document for a new module, grounded in research from the DISCOVER phase and validated flows from the DESIGN phase. PRDs are module-level "Why & What" documents — they lock invariants without prescribing design. Follow the process below exactly.

**Critical rules:**
- PRD defines the durable product contract for a module
- WHAT capabilities and invariants, not HOW to implement
- No step-by-step workflows, UI flows, APIs, schemas, or vendor choices
- Multi-round brainstorm with user before drafting
- Discovery Brief and Flow Validation Doc are mandatory inputs — if missing, suggest running the upstream phases first
- Only read learnings with **Approved** or **Applied** status from `.learning/` files

---

## Phase 1: Parse & Prepare

### Parse $ARGUMENTS

`$ARGUMENTS` can be:
- **Module name only:** `"Incident Management"` — will need to capture vision in Phase 3
- **Module name + description:** `"Incident Management - lifecycle from detection through resolution and post-incident review"` — extract module name and note the description as initial input
- **Rich notes:** Longer text with bullet points, rough ideas, capabilities the user is thinking about — extract module name and preserve all notes as the user's initial vision

Extract the module name. Preserve any additional text as `USER_VISION` for Phase 3.

### Locate upstream phase artifacts (MANDATORY CHECK)

Use Glob to find:
- `**/discovery-brief.md` — Discovery Brief from DISCOVER phase
- `**/flow-validation.md` — Flow Validation Doc from DESIGN phase

**If Discovery Brief is missing:**
```markdown
No Discovery Brief found for this domain.

The DEFINE phase works best with research grounding from the DISCOVER phase.
Recommendation: Run `/sage-pm:discover {module}` first.

Proceed without Discovery Brief? (Research gaps may lead to rework later.)
```
**WAIT for user response.** If user says proceed, continue with a note about missing research.

**If Flow Validation Doc is missing:**
```markdown
No Flow Validation Document found for this domain.

The DEFINE phase works best with validated flows from the DESIGN phase.
Recommendation: Run `/sage-pm:design-flows {module}` first.

Proceed without Flow Validation? (Flow gaps may surface during breakdown.)
```
**WAIT for user response.** If user says proceed, continue with a note about missing flow validation.

### Locate platform context
Use Glob to find:
- `**/_shared/governance/platform-decisions.md` — platform decisions
- `**/_shared/governance/golden-flows.md` — Tier 1 golden flows
- `**/_shared/governance/security-privacy-checklist.md` — security checklist
- `**/_shared/governance/nfr-slo-catalog.md` — platform NFR baselines

### Locate existing PRDs (for format reference)
Use Glob: `**/PRD.md`

### Locate learnings
Use Glob: `**/.learning/*.md`

### Read plugin supporting files
- `references/prd-template.md` — PRD output structure (13 sections + Governance)
- Plugin-level `references/guideline.md` — cross-cutting conventions

---

## Phase 2: Read Context

### 2.1 — Discovery Brief (if exists)
Read the full Discovery Brief. Extract: industry patterns, competitive landscape, gaps & opportunities, key findings, recommendations for flow design.

### 2.2 — Flow Validation Doc (if exists)
Read the full Flow Validation Doc. Extract: validated flows, persona coverage, gap analysis, design recommendations, open questions.

### 2.3 — Platform Decisions
Read all DP-xx decisions. The PRD must respect these.

### 2.4 — Golden Flows
Read Tier 1 flows. Understand where this module fits in the platform's end-to-end journeys.

### 2.5 — Security & Privacy Checklist
Familiarize with the 8 concern areas for later reference in capability design.

### 2.6 — Existing PRDs (if any)
Read one existing PRD as a format and quality reference.

### 2.7 — Approved Learnings
Read `.learning/` files if they exist. **Filter for status Approved or Applied only.**

---

## Phase 3: Capture User Vision (MANDATORY)

The user's initial idea is the foundation for the PRD. Expand and structure their vision — do not invent the product vision.

### If USER_VISION is rich:

Summarize understanding back to the user:
```markdown
## Your Vision — My Understanding

**Module:** {module-name}
**Building on:** Discovery Brief findings + Flow Validation results

### What I heard:
- {key point 1 from user's input}
- {key point 2}
- ...

### Research alignment:
- {how discovery findings support or challenge the vision}
- {how validated flows map to stated capabilities}

### Initial observations:
- {how this might map to platform context — Tier 1 flows, existing decisions}
- {potential capability areas I see from research + user input}

### Before I expand on this:
- {clarifying questions about scope, boundaries, or priorities}

**Is my understanding correct? Anything to add or correct before I brainstorm?**
```
**WAIT for user response.**

### If USER_VISION is empty:

Ask the user for their initial thinking:
```markdown
## What's your vision for {module-name}?

Before I brainstorm the PRD, I need your initial thinking. This doesn't have to be polished — rough ideas are perfect.

**Research context available:** {summary of discovery findings and validated flows}

**Please share any of the following:**
- What problem does this module solve? Why does it matter?
- Key capabilities or behaviors you have in mind
- Who are the primary users?
- Any boundaries — what's in vs out?
- Rough ideas, bullet points, or notes

Your input becomes the foundation — I'll expand, structure, and fill gaps using the research findings.
```
**WAIT for user response.** Capture their input as USER_VISION.

---

## Phase 4: Multi-Round Brainstorm (MANDATORY)

PRD creation requires multiple brainstorm rounds. Each round **builds on the user's vision and research findings** — expanding, structuring, and filling gaps.

### Round 1 — Problem & Goals
Present to user:
```markdown
## PRD Brainstorm — Round 1: Problem & Goals

**Module:** {module-name}
**Building on your input + Discovery Brief findings**

### Problem Statement (expanded from your input + research)
- What structural problem: {derived from user's vision + discovery findings}
- Why now: {context from platform goals, Tier 1 flows, industry patterns from research}
- Who is impacted: {derived from user's description + persona coverage from flow validation}

### Goals (derived from your vision + research)
- G1: {goal derived from user's stated objectives} — metric: {metric}
- G2: {goal informed by competitive gaps from discovery} — metric: {metric}
- ...

### What I added beyond your input
- {gaps Claude filled from discovery research, with rationale}

### Questions
- {clarifications needed}

**Please review and provide feedback.**
```
**WAIT for user response.** Incorporate feedback.

### Round 2 — Capabilities & Scope
```markdown
## PRD Brainstorm — Round 2: Capabilities & Scope

**Building on your input + Round 1 feedback + Discovery research**

### Capabilities (structured from your vision + research findings)
- C1: {name — derived from user + validated by industry patterns} — {sub-responsibilities (4-7)}
- C2: {name — informed by competitive gaps} — {sub-responsibilities}
- ...

### Capability Cohesion Check
For each capability, validate:
| Capability | Shared Actors? | Shared Entities? | Lifecycle Depends on Others? | Could Be Separate Module? |
|---|---|---|---|---|
| C1: ... | Yes/No — {which actors} | Yes/No — {which entities} | Yes/No — {how} | No |
| C2: ... | ... | ... | ... | ... |

**Scope challenges identified:**
- {Any capability that has unique actors, independent entities, or could be a standalone module — with recommendation: keep, extract, or discuss}

### Scope (derived from your boundaries + flow validation coverage)
- **In:** {what's included — from user's vision + Claude's expansion + flow coverage}
- **Out:** {what's excluded — from user's stated boundaries + Claude's recommendations, with rationale}

### Personas & Actors (from your description + flow validation)
- Primary: {personas}
- Secondary: {personas}
- System: {actors}

### What I added beyond your input
- {capabilities or scope items Claude inferred from research, with rationale}

**Please review the capability cohesion check carefully — it catches scope leaks early.**
```
**WAIT for user response.** Incorporate feedback.

### Round 3 — Invariants & Domain Flows
```markdown
## PRD Brainstorm — Round 3: Invariants & Domain Lifecycle Flows

**Building on Rounds 1-2 + your vision + validated flows**

### Product Invariants (derived from confirmed capabilities)
- INV-1: {invariant}
- INV-2: {invariant}
- ...

### Domain Lifecycle Flows (Tier 2)
- DLF-{APP}-01: {flow name — informed by validated flows from DESIGN phase} — {key phases}
  - **Primary path:** {default actor journey}
  - **Actor variants:** {variant 1: how path differs}, {variant 2: how path differs}
- DLF-{APP}-02: {flow name} — {key phases}
  - **Primary path:** ...
  - **Actor variants:** ...

### Actor Variant Coverage Check
For each DLF, validate:
| DLF | Primary Path | Variants Traced | Missing Variants? |
|---|---|---|---|
| DLF-{APP}-01 | {actor + journey} | {variants covered} | {any significant variants not traced} |
| DLF-{APP}-02 | ... | ... | ... |

### Module Interfaces
- Upstream: {dependencies}
- Downstream: {consumers}

### Open Decisions (classified)
**Structural (must resolve before breakdown):**
- {decisions that affect epic boundaries or module scope}

**Deferrable (can resolve during elaboration):**
- {decisions that affect detail within an epic}

**Please review — especially the actor variant coverage and open decision classification.**
```
**WAIT for user response.** Incorporate feedback.

---

## Phase 5: Draft

After all rounds confirmed, draft the full PRD following `references/prd-template.md`. Each section in the template has inline guidance — follow it.

**Process-level rules (not in the template):**
- Match the style, precision, and structure of existing elaborated PRDs in this project
- Every section filled or explicitly noted as not applicable
- Incorporate all confirmed brainstorm content from Rounds 1-3
- Cross-reference Discovery Brief findings where capabilities are research-grounded
- Revision History: date, v1.0, "Product Lead", comprehensive summary

---

## Phase 6: Write Output

### File Path
```
apps/{app-name}/PRD.md
```

Create the module directory if needed.

### Write and Confirm
Report: file path, module name, capability count, goal count, invariant count, domain flow count.

Suggest: "Run `/sage-pm:decompose {path}` to decompose into epics, features, and stories."

---

## Phase 7: Update Tracker

If `{MODULE_ROOT}/elaboration-tracker.md` exists:

1. Find the PRD row in the Artifact Log
2. Update: Version → v1.0, Status → Elaborated, Updated → {date}
3. Update the Summary table: set PRD Elaborated to 1, Progress to 100%
4. Update the Last Updated date at the top

If tracker doesn't exist, skip — the decompose skill will create it.

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a module name. Usage: /sage-pm:define-prd [module-name]
Example: /sage-pm:define-prd "Incident Management"
```

---

## Additional Resources

- **`references/prd-template.md`** — PRD output structure with inline section guidance
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions (artifact IDs, cross-references, spec rule, design gates)
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions and handoff rules
