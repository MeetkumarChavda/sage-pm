---
name: discover
description: This skill should be used when the user asks to "research a domain", "discover patterns", "analyze competitors", "start discovery", "domain research", "competitive analysis", or wants to produce a Discovery Brief with industry patterns, competitive landscape, and research-grounded findings for a product domain.
argument-hint: "[domain-name or description]"
allowed-tools: Read, Grep, Glob, Write, Edit, WebSearch, WebFetch
disable-model-invocation: true
---

# Discover Domain

Research modern B2B SaaS patterns, industry benchmarks, and competitive landscape for a product domain. Produce a Discovery Brief that grounds all downstream artifact creation in evidence.

**Critical rules:**
- Research first, opinions second — findings must cite sources or state confidence levels
- Claude is a co-researcher: find patterns, challenge assumptions, synthesize findings
- Human reviews and approves findings before they feed downstream phases
- Only read learnings with **Approved** or **Applied** status from `.learning/` files

---

## Phase 1: Parse & Prepare

### Parse $ARGUMENTS

`$ARGUMENTS` can be:
- **Domain name only:** `"Incident Management"` — will need to capture vision in Phase 3
- **Domain name + description:** `"Incident Management - lifecycle from detection through resolution"` — extract domain name and preserve description
- **Rich notes:** Longer text with context, questions, known competitors — extract domain name and preserve all notes

Extract the domain name. Preserve any additional text as `USER_NOTES` for Phase 3.

### Locate platform context
Use Glob to find:
- `**/_shared/governance/platform-decisions.md` — platform decisions
- `**/_shared/governance/golden-flows.md` — Tier 1 golden flows
- `**/_shared/governance/security-privacy-checklist.md` — security checklist

### Locate existing artifacts
Use Glob:
- `**/PRD.md` — existing PRDs (for cross-domain context)
- `**/discovery-brief.md` — existing discovery briefs

### Locate learnings
Use Glob: `**/.learning/*.md`

### Read plugin supporting files
- `references/research-framework.md` — research methodology and frameworks
- `references/discovery-brief-template.md` — output structure

---

## Phase 2: Read Context

### 2.1 — Platform Decisions
Read all DP-xx decisions. The discovery must respect platform constraints.

### 2.2 — Golden Flows
Read Tier 1 flows. Understand where this domain fits in platform's end-to-end journeys.

### 2.3 — Existing PRDs (if any)
Scan existing PRDs for cross-domain context and established patterns.

### 2.4 — Approved Learnings
Read `.learning/` files if they exist. **Filter for status Approved or Applied only.** Captured, Reviewed, and Rejected learnings are invisible to this skill.

---

## Phase 3: Capture User Vision (MANDATORY)

### If USER_NOTES is rich:

Summarize understanding back to the user:
```markdown
## Your Domain Vision — My Understanding

**Domain:** {domain-name}

### What I heard:
- {key point 1 from user's input}
- {key point 2}
- ...

### Initial observations:
- {how this maps to platform context — Tier 1 flows, existing modules}
- {adjacent domains I see connecting to this}

### Research direction:
- {what I plan to research — industry patterns, competitors, best practices}

### Before I research:
- {clarifying questions about scope, focus areas, known competitors}

**Is my understanding correct? Anything to add or correct before I research?**
```
**WAIT for user response.**

### If USER_NOTES is empty:

Ask the user for initial context:
```markdown
## What's your vision for {domain-name}?

Before I research, I need your initial thinking. Rough ideas are perfect.

**Please share any of the following:**
- What problem does this domain solve? Why does it matter for your platform?
- Key behaviors or patterns you expect
- Who are the primary users?
- Known competitors or reference products
- Any initial questions you want research to answer

Your input focuses my research direction.
```
**WAIT for user response.** Capture their input as USER_NOTES.

---

## Phase 4: Round 1 Brainstorm — Domain Research

Research and present findings organized by category. Apply the research framework from `references/research-framework.md`.

```markdown
## Discovery Brainstorm — Round 1: Domain Research

**Domain:** {domain-name}
**Building on your input:** {brief summary}

### Industry Patterns
- {pattern 1} — Confidence: {High/Medium/Low}. {evidence/source}
- {pattern 2} — ...

### Best Practices (B2B SaaS)
- {practice 1} — {why it matters, who does it well}
- {practice 2} — ...

### Common Pitfalls
- {pitfall 1} — {consequences, how to avoid}
- {pitfall 2} — ...

### Gaps & Opportunities
- {gap 1} — {opportunity for differentiation}
- {gap 2} — ...

### Confidence Assessment
| Finding Category | Confidence | Evidence Basis |
|---|---|---|
| Industry Patterns | {High/Medium/Low} | {basis} |
| Best Practices | {High/Medium/Low} | {basis} |
| Pitfalls | {High/Medium/Low} | {basis} |
| Gaps | {High/Medium/Low} | {basis} |

**Please review. Any patterns missing? Areas to dig deeper?**
```
**WAIT for user response.** Incorporate feedback.

---

## Phase 5: Round 2 Brainstorm — Competitive Scan (OPTIONAL)

Before starting, ask: **"Does this domain have competitors or reference products to analyze?"**

If the user says yes or provides competitor names, proceed. If no, skip to Phase 6.

```markdown
## Discovery Brainstorm — Round 2: Competitive Landscape

### Landscape Overview

| Level | Products | Relevance |
|---|---|---|
| **Direct competitors** | {same problem, same buyer} | {relevance} |
| **Indirect competitors** | {same problem, different approach} | {relevance} |
| **Adjacent solutions** | {related problem, potential overlap} | {relevance} |
| **Substitutes** | {workarounds users use today} | {relevance} |

### Feature Comparison Matrix

| Capability | {Product A} | {Product B} | {Product C} | Opportunity |
|---|---|---|---|---|
| {capability 1} | Strong/Adequate/Weak/Absent | ... | ... | {where to differentiate} |
| {capability 2} | ... | ... | ... | ... |

### Positioning Analysis
- **Category:** {where this domain plays}
- **Differentiator:** {what makes our approach unique — ties to platform vision}
- **Value proposition:** {primary value for target user}
- **Proof points:** {evidence supporting the positioning}

### Strategic Implications
- {implication 1 for PRD design}
- {implication 2}

### Signal vs Noise
| Finding | Signal (Act On) or Noise (Ignore) | Rationale |
|---|---|---|
| {finding} | {Signal/Noise} | {why} |

**Please review the competitive landscape. Anything to add or adjust?**
```
**WAIT for user response.** Incorporate feedback.

---

## Phase 6: Draft Discovery Brief

After all rounds confirmed, draft the full Discovery Brief following `references/discovery-brief-template.md`. Each section in the template has inline guidance — follow it.

**Process-level rules:**
- Incorporate all confirmed brainstorm content from Rounds 1-2
- Assign confidence levels (High/Medium/Low) to all key findings
- Cross-reference platform decisions where applicable
- Tag research gaps explicitly for follow-up

---

## Phase 7: Write Output

### Derive Module Root
If a module directory exists for this domain, write there. Otherwise, create:
```
apps/{app-name}/_discovery/discovery-brief.md
```

### Write and Confirm
Report: file path, domain name, finding count, confidence distribution, research gaps count.

Suggest: "Run `/sage-pm:design-flows {domain}` to validate end-to-end flows based on these findings."

---

## Error Handling

### Missing $ARGUMENTS
```
Provide a domain name. Usage: /sage-pm:discover [domain-name]
Example: /sage-pm:discover "Incident Management"
```

---

## Additional Resources

- **`references/research-framework.md`** — Research methodology: thematic analysis, triangulation, confidence levels, competitive frameworks, positioning analysis
- **`references/discovery-brief-template.md`** — Discovery Brief output structure with inline section guidance
- **Plugin-level `references/pipeline-phases.md`** — Phase definitions and handoff rules
- **Plugin-level `references/guideline.md`** — Cross-cutting conventions
