# Validation Rules Reference

Detailed rules for cross-artifact validation in the VALIDATE phase. Each rule has: description, how to check, pass criteria, common violations, and severity level.

---

## Severity Levels

| Level | Meaning | Action |
|---|---|---|
| **FAIL** | Must fix — artifact quality or consistency is compromised | Fix before proceeding with downstream work |
| **WARN** | Should fix — issue exists but doesn't block quality | Fix when convenient, before module completion |
| **INFO** | Suggestion — improvement opportunity, not a defect | Consider for future revision |

---

## Category 1: Traceability

### Rule T-1: PRD Capability Coverage
**Description:** Every PRD capability (C1, C2, ...) must map to at least one epic in the breakdown.
**How to check:** Read PRD capabilities list. Cross-reference with breakdown's Capability-to-Epic Mapping table.
**Pass:** All capabilities appear in the mapping table.
**Common violations:** Capability added to PRD during revision but not reflected in breakdown. Capability removed from PRD but epic still references it.
**Severity:** FAIL

### Rule T-2: Epic-to-Feature Coverage
**Description:** Every epic in the breakdown must have at least one feature.
**How to check:** Read breakdown. Each epic section should list features.
**Pass:** All epics have 1+ features.
**Common violations:** Placeholder epic with no features defined. Epic merged during revision.
**Severity:** FAIL

### Rule T-3: Feature-to-Story Coverage
**Description:** Every feature in the breakdown must have at least one story.
**How to check:** Read breakdown. Each feature section should list stories.
**Pass:** All features have 1+ stories.
**Common violations:** Feature with "TBD" stories. Feature split during elaboration.
**Severity:** FAIL

### Rule T-4: No Orphan Artifacts
**Description:** Every elaborated artifact file must correspond to an entry in the breakdown.
**How to check:** Glob for all EP-*.md, FE-*.md, US-*.md files. Cross-reference each with breakdown entries.
**Pass:** All files have corresponding breakdown entries.
**Common violations:** File created manually outside breakdown. File renamed but breakdown not updated. Old version of file not cleaned up.
**Severity:** WARN

### Rule T-5: Discovery-to-PRD Chain
**Description:** If a Discovery Brief exists, PRD capabilities should trace to discovery findings.
**How to check:** Compare Discovery Brief key findings with PRD capabilities. Check if capabilities are grounded in research or purely user-originated.
**Pass:** Major capabilities reference or align with discovery findings.
**Common violations:** PRD written without consulting discovery brief. Capability added that contradicts discovery findings.
**Severity:** INFO

---

## Category 2: Consistency

### Rule C-1: Terminology Consistency
**Description:** The same concept must use the same term across all artifacts.
**How to check:** Identify key domain terms in PRD. Search for variants in all artifacts (e.g., "incident" vs "ticket" vs "issue" for the same concept).
**Pass:** No conflicting terms for the same concept.
**Common violations:** PRD uses "tenant" but stories use "organization." Feature says "workspace" but story says "account."
**Severity:** WARN

### Rule C-2: Persona Consistency
**Description:** Personas referenced in stories and features must match the PRD's actor list.
**How to check:** Extract persona names from PRD. Search all artifacts for actor references. Flag any actor not in the PRD list.
**Pass:** All actor references exist in PRD persona list.
**Common violations:** Story introduces a new actor role not in PRD. Persona renamed in PRD but stories still use old name.
**Severity:** FAIL

### Rule C-3: Scope Boundary Integrity
**Description:** Scope boundaries between sibling epics and between sibling features must not overlap.
**How to check:** Compare scope-in/scope-out sections of adjacent epics and features. Look for behaviors claimed by multiple artifacts.
**Pass:** No behavior appears in the scope-in of two sibling artifacts.
**Common violations:** Two features both claim responsibility for the same behavior. Epic scope overlaps with another epic.
**Severity:** FAIL

### Rule C-4: Decision Reference Completeness
**Description:** Design decisions (D-{APP}-{nn}) should be referenced in the artifacts they affect.
**How to check:** Read each D-{APP}-{nn} decision's Impact section. Search affected artifacts for the decision reference.
**Pass:** Affected artifacts reference or comply with the decision.
**Common violations:** Decision captured but not propagated to affected stories. Story contradicts a design decision.
**Severity:** WARN

---

## Category 3: Completeness

### Rule K-1: Elaboration Coverage
**Description:** All stories in the breakdown should have corresponding elaborated files.
**How to check:** Count stories in breakdown. Count elaborated story files. Compare.
**Pass:** All stories have elaborated files. Partial pass: report coverage percentage.
**Common violations:** Stories listed in breakdown but never elaborated. New stories added to breakdown after initial elaboration pass.
**Severity:** WARN (report percentage)

### Rule K-2: Section Completeness
**Description:** Elaborated artifacts must have all sections per their template filled.
**How to check:** For each elaborated artifact, verify expected section headers exist and have content (not just the header).
**Pass:** All sections present with content or explicitly marked N/A.
**Common violations:** Missing "Data Lifecycle" section. Empty "Accessibility Notes" section. Missing "Audit Events" section.
**Severity:** FAIL (missing sections) / WARN (thin sections)

### Rule K-3: Blocking Questions Resolved
**Description:** No elaborated artifact should have unresolved blocking design questions.
**How to check:** Search for "Blocking" in Open Questions / Open Design Questions sections. Check if they have resolution notes.
**Pass:** No unresolved blocking questions in any elaborated artifact.
**Common violations:** Epic has blocking questions but features were elaborated anyway. Feature has unresolved blocking question affecting story scope.
**Severity:** FAIL

---

## Category 4: Cross-References

### Rule X-1: IDs in Canonical Locations Only
**Description:** Artifact IDs (US-{APP}-{nn.n.nn}, FE-{APP}-{nn.n}, EP-{APP}-{nn}) should appear only in designated canonical locations.
**How to check:** Search each artifact for ID patterns. Verify they appear only in: Dependencies (stories), User Story Mapping (features), Feature Overview (epics), Metadata fields.
**Pass:** No IDs found outside canonical locations.
**Common violations:** Story ID used in a flow description. Feature ID in a validation rule. Epic ID in a test scenario.
**Severity:** WARN

### Rule X-2: Descriptive References in Flows
**Description:** Flows, validation rules, edge cases, and test scenarios must use descriptive references, not IDs.
**How to check:** Search flow sections for ID patterns (US-, FE-, EP-).
**Pass:** No IDs in flow text. Descriptive references used instead.
**Common violations:** "As defined in US-TM-01.1.03" instead of "as defined in the email verification story."
**Severity:** WARN

### Rule X-3: No Broken References
**Description:** All artifact IDs referenced in canonical locations must correspond to existing artifacts.
**How to check:** Extract all referenced IDs. Verify each exists in the breakdown.
**Pass:** All referenced IDs exist.
**Common violations:** Story references a dependency that was removed or renumbered. Feature references a story that was merged.
**Severity:** FAIL

---

## Category 5: Spec Rule

### Rule S-1: No Technical Terms
**Description:** No artifact should contain technical implementation terms.
**How to check:** Search all artifacts for: API, endpoint, schema, database, Redis, JWT, REST, GraphQL, webhook, microservice, queue, cache, CDN, SQL, JSON, XML, HTTP, HTTPS (as implementation terms), OAuth (as implementation — "OAuth provider" is OK at PRD level), SDK, library, framework, server, client-side, server-side, middleware, container, Docker, Kubernetes.
**Pass:** No technical terms found (or used appropriately at PRD level for category reference only).
**Common violations:** Story says "API call" instead of "system request." Feature mentions "database" instead of "data store" or avoids the term entirely. Story references "Redis cache" instead of describing caching behavior functionally.
**Severity:** FAIL

---

## Category 6: Invariant Compliance

### Rule I-1: PRD Invariants Respected
**Description:** All elaborated artifacts must comply with PRD invariants (INV-xx).
**How to check:** Read each PRD invariant. Search all artifacts for behaviors that could violate the invariant.
**Pass:** No artifact contradicts any invariant.
**Common violations:** Invariant says "one workspace per entry" but a story describes creating multiple workspaces. Invariant says "email required" but a flow allows skip.
**Severity:** FAIL
