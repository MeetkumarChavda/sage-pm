# Flow Validation Document Template

Output structure for the DESIGN phase. Each section has inline guidance.

---

```markdown
# Flow Validation: {Domain Name}

**Domain:** {domain name}
**Discovery Brief:** {reference to discovery brief file}
**Date:** {date}
**Version:** v1.0
**Status:** Draft — Pending Review

---

## Overview

<!-- 3-5 sentences summarizing: what flows were validated, how many personas covered, key findings, alignment with discovery research. -->

---

## Personas & Actors Summary

<!-- List all personas involved in this domain's flows. Sourced from Discovery Brief.

| Persona | Role | Primary Flows | Notes |
|---|---|---|---|
| {persona} | {role description} | {which flows they participate in} | {any special considerations} |
-->

---

## End-to-End Flows

<!-- One subsection per flow. Use structured text, not diagrams.

### Flow 1: {Flow Name}

**Primary Actor:** {persona}
**Trigger:** {what initiates this flow}

#### Entry Point
{How the actor enters — what state they're in, what they're trying to accomplish}

#### Phases

**Phase 1: {Phase Name}**
- Step 1: {description}
- Step 2: {description}
- Outcome: {what's true when this phase completes}

**Phase 2: {Phase Name}**
- Step 1: {description}
- ...

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| {decision} | {option A, option B} | {which path/phase follows} |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | {condition} | {what's true on success} |
| Failure | {condition} | {what's true on failure, recovery path} |
| Abandon | {condition} | {what happens to partial state} |

#### Alternate Paths

**Variant: {variant name}**
- When: {condition that triggers this variant}
- Differs from primary: {how the path changes}
- Rejoins at: {where it connects back, or doesn't}

---

### Flow 2: {Flow Name}
...

-->

---

## Flow Coverage Matrix

<!-- Map personas to flows. Every persona should appear in at least one flow.

| Persona | {Flow 1} | {Flow 2} | {Flow 3} | Coverage |
|---|---|---|---|---|
| {persona 1} | Primary | — | Secondary | Full |
| {persona 2} | — | Primary | — | Partial |

**Coverage Legend:** Primary = main actor, Secondary = involved but not primary, — = not involved
-->

---

## Gap Analysis

<!-- Identified gaps in flow coverage or design:

| Gap | Type | Impact | Recommendation |
|---|---|---|---|
| {gap description} | Coverage/Consistency/Edge Case | {what could go wrong} | {how to address in PRD} |
-->

---

## Design Recommendations

<!-- Recommendations that should inform the PRD:
- Which capabilities should be prioritized based on flow analysis
- Where complexity is highest and may need careful scope management
- Flow patterns that suggest specific design decisions
- Integration points with other domains or platform services
-->

---

## Open Questions

<!-- Questions surfaced during flow design that need resolution in the DEFINE phase:

| Question | Impact | Recommended Resolution |
|---|---|---|
| {question} | {which flows/personas affected} | {resolve during PRD, escalate to platform, defer} |
-->

---

## Revision History

- **{date} – v1.0 – Product Lead –** Initial Flow Validation for {domain name}. {flow count} flows, {persona count} personas.
```
