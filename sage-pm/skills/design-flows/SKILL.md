---
name: design-flows
description: This skill should be used when the user asks to "design flows", "validate flows", "create user journeys", "map end-to-end flows", "trace actor paths", or wants to produce a Flow Validation Document with end-to-end actor journeys, coverage matrix, and gap analysis for a product domain.
argument-hint: "[domain-name]"
allowed-tools: Read, Grep, Glob, Write, Edit
disable-model-invocation: true
---

# Design Flows

Validate end-to-end flows for all actor journeys in a domain before committing to a PRD. Catches persona coverage gaps, missing paths, and flow inconsistencies early — before they cascade into rework during elaboration.

**Critical rules:**
- Discovery Brief is a mandatory input — run `/sage-pm:discover` first if it doesn't exist
- Flows use structured text format (not Mermaid diagrams)
- Every persona from the Discovery Brief must appear in at least one flow
- Human reviews and approves flows before they feed the DEFINE phase

---

## Phase 1: Parse & Locate

### Parse $ARGUMENTS
Extract the domain name from `$ARGUMENTS`.

### Locate Discovery Brief (MANDATORY)
Use Glob: `**/discovery-brief.md`

If no Discovery Brief found:
```markdown
No Discovery Brief found for this domain.

The DESIGN phase requires research findings from the DISCOVER phase.
Run `/sage-pm:discover {domain}` first, then return to flow design.
```
**STOP — do not proceed without a Discovery Brief.**

### Locate platform context
Use Glob to find:
- `**/_shared/governance/golden-flows.md` — Tier 1 golden flows
- `**/_shared/governance/platform-decisions.md` — platform decisions

---

## Phase 2: Read Context

Read in this order:

1. **Discovery Brief** — findings, personas, industry patterns, gaps, recommendations for flow design
2. **Platform Golden Flows** — Tier 1 end-to-end journeys (where this domain fits)
3. **Platform Decisions** — DP-xx constraints

---

## Phase 3: Brainstorm — Flow Design

For each major actor journey identified in the Discovery Brief, design the end-to-end flow.

```markdown
## Flow Design Brainstorm

**Domain:** {domain-name}
**Personas (from Discovery Brief):** {list all personas}
**Tier 1 Flows this domain participates in:** {relevant GF-PL-{nn} flows}

### Flow 1: {Flow Name}

**Actor:** {primary persona}
**Entry Point:** {how/when the actor enters this flow}

**Phases:**
1. {Phase name} — {key steps in this phase}
2. {Phase name} — {key steps}
3. ...

**Decision Points:**
- At {point}: {what decision, what determines the path}
- At {point}: ...

**Exit Points:**
- Success: {end state on success}
- Failure: {end state on failure}
- Abandon: {end state if user leaves}

**Alternate Paths:**
- {variant 1}: {when this path is taken, how it differs}
- {variant 2}: ...

---

### Flow 2: {Flow Name}
...

{Repeat for all major flows}

---

### Flow Coverage Matrix

| Persona | Flow 1 | Flow 2 | Flow 3 | ... | Coverage |
|---|---|---|---|---|---|
| {persona 1} | Primary | — | Secondary | ... | {full/partial/none} |
| {persona 2} | — | Primary | — | ... | {full/partial/none} |

### Gaps Identified
- {persona or scenario not covered by any flow}
- {flow that needs additional alternate paths}

**Please review these flows. Are any personas missing? Any paths not covered?**
```
**WAIT for user response.** Incorporate feedback.

---

## Phase 4: Validate Flows

After user confirms the flow design, run validation checks:

### Coverage Checks
- All personas from Discovery Brief appear in at least one flow
- All entry points have corresponding exit points
- All decision points have branches for each possible outcome

### Consistency Checks
- Flows align with Discovery Brief findings (patterns observed in research)
- Flows respect platform decisions (DP-xx)
- Flows connect to Tier 1 golden flows where applicable
- Terminology is consistent across flows

### Gap Analysis
- Identify scenarios not covered by any flow
- Identify edge cases at flow boundaries
- Identify handoff points between flows that may need clarification

Present validation results:
```markdown
## Flow Validation Results

### Coverage
| Check | Result |
|---|---|
| All personas covered | PASS/FAIL — {detail} |
| All entry/exit paths matched | PASS/FAIL — {detail} |
| Decision points fully branched | PASS/FAIL — {detail} |

### Consistency
| Check | Result |
|---|---|
| Aligns with discovery findings | PASS/FAIL — {detail} |
| Respects platform decisions | PASS/FAIL — {detail} |
| Connects to Tier 1 flows | PASS/FAIL — {detail} |

### Gaps
- {gap 1}: {recommendation}
- {gap 2}: {recommendation}

**Ready to finalize the Flow Validation Document?**
```
**WAIT for user response.**

---

## Phase 5: Draft Flow Validation Doc

After validation confirmed, draft the full document following `references/flow-validation-template.md`.

**Process-level rules:**
- Incorporate all confirmed flows from brainstorm
- Include validation results
- Cross-reference Discovery Brief findings where flows are grounded in research
- Flag unresolved gaps as open questions for the DEFINE phase

---

## Phase 6: Write Output

### File Path
```
{MODULE_ROOT}/_discovery/flow-validation.md
```
Create the module directory if needed.

### Write and Confirm
Report: file path, domain name, flow count, persona coverage, gap count.

Suggest: "Run `/sage-pm:define-prd {domain}` to create the PRD grounded in these validated flows."

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a domain name. Usage: /sage-pm:design-flows [domain-name]
Example: /sage-pm:design-flows "Incident Management"
```

### Discovery Brief Not Found
```
No Discovery Brief found. Run /sage-pm:discover first.
The DESIGN phase requires research findings to validate flows against.
```

---

## Additional Resources

- **`references/flow-validation-template.md`** — Flow Validation Document output structure
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions and handoff rules
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions
