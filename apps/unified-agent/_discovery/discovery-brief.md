# Discovery Brief: Unified Agent

**Domain:** Unified Agent
**Date:** 2026-04-17
**Version:** v1.0
**Status:** Draft — Pending Review

---

## Executive Summary

The Unified Agent domain covers a single modular agent that consolidates three capability pillars — Observability (metrics/logs/traces/APM), IT Operations (asset discovery, patching, compliance, automation, remote assistance, software metering), and AI-native Employee Experience (local ticket deflection, AI actions, notifications) — across three deployment profiles (Endpoint, Server, Kubernetes). The research confirms the consolidation thesis is timely: the three pillars are converging in the market (Datadog adding security, CrowdStrike adding observability, ServiceNow adding endpoint agent capabilities), yet no competitor credibly owns all three today. The strongest wedge is **AI tool usage governance** (Copilot/Cursor/Claude Code visibility), a newly urgent CIO concern with no dedicated productized answer in the market. The next-strongest wedge is **unified device + user + telemetry + ITSM context for AI**, which Moveworks structurally cannot deliver (no agent) and which Datadog + ServiceNow each deliver only half of. The brief recommends proceeding to flow validation (`/sage-pm:design-flows`) with particular attention to multi-actor flows (Employee, IT Admin, SRE, Fleet Manager) and to cross-pillar AI context composition flows.

---

## Domain Overview

**Problem space.** A single install-once, modular runtime that replaces the two-agent sprawl (observability + ITSM/UEM) most enterprises run today, while adding an AI-native employee experience as a first-class capability. The agent must operate on Windows/Mac desktops (with a human user), Windows/Linux servers (headless), and Kubernetes nodes (DaemonSet), with per-profile module presets that admins can override.

**Primary actors.**
- **Employee** (Endpoint profile) — uses the Agent App for AI chat, notifications, self-service actions, ticket creation.
- **IT admin** (Endpoint + Server + K8s) — fleet management, policy configuration, remote assistance, runbook authoring.
- **SRE / DevOps** (Server + K8s) — observability primary consumer; infrastructure monitoring, incident response.
- **SecOps / Compliance** — compliance evaluation, audit trail, tamper-protection control, kill switches.
- **Fleet manager** (IT leadership) — agent version rollout, configuration groups, cost/footprint oversight, AI tool governance reporting.

**Relationship to platform vision.** The Unified Agent is the sole runtime that must exist on every managed device the platform touches. Its capabilities feed the broader platform's ITSM, Observability, and AI Assistive IT services. It is a foundational domain — nearly every other platform capability depends on its data, actions, or presence.

**Platform constraints.** No `_shared/governance` decisions, golden flows, or NFR/SLO catalogs exist at the time of this brief. The Unified Agent will be one of the first modules to establish platform-level invariants (e.g., outbound-only networking, TLS 1.2+ baseline, canonical device identity model). These should be elevated to `_shared/governance/platform-decisions.md` as part of PRD elaboration.

---

## Industry Patterns & Best Practices

### Pattern 1: OpenTelemetry Collector as the de-facto agent pipeline foundation
**Confidence:** High
**Evidence:** Grafana Alloy, Datadog's `ddot-collector` distribution, Elastic Agent, Splunk OTel Distribution all embed or converge on the OpenTelemetry Collector. OTLP is the lingua franca for metrics, logs, and traces across the industry.
**Implication:** The agent's telemetry pipeline should embed OTel Collector as a library (not reinvent). The spec already makes this choice — well-aligned.

### Pattern 2: Agent consolidation — observability + security + ITSM converging onto one runtime
**Confidence:** High
**Evidence:** Datadog added Cloud SIEM, CSPM, CWP into its core agent; CrowdStrike acquired Humio (logs) and Flow (process observability) and is expanding beyond EDR; Dynatrace OneAgent now spans APM + AppSec + Compliance; ServiceNow Agent Client Collector covers discovery + patching + compliance; Microsoft is stitching Intune + Defender + Copilot.
**Implication:** The market is actively moving toward unified agents. Our thesis is well-timed. Competitors are each strong in their origin pillar and weaker in the one(s) they expanded into — this is our entry.

### Pattern 3: Agentic ITSM / AI-driven ticket deflection as the #1 product narrative in 2025-2026
**Confidence:** High
**Evidence:** Moveworks (category leader), Aisera, ServiceNow Now Assist, Atera Copilot, Atlassian Rovo, Microsoft Copilot for Service — all frame "resolve before escalate" as primary value.
**Implication:** The Agent App's four-step deflection flow (local diagnosis → auto-fix → cloud KB → ticket-with-context) is on-pattern. Positioning differentiator: we have device-level context that Moveworks (no agent) structurally cannot access.

### Pattern 4: Structured action allowlists (not arbitrary code execution) for AI-driven actions
**Confidence:** Medium-High
**Evidence:** Emerging consensus driven by prompt-injection incidents. Anthropic MCP specification, OpenAI function calling, Microsoft Copilot Studio connector allowlists. Spec's Section 3.6 (four-tier action model + finite allowlist) is well-aligned.
**Implication:** Lock the "structured allowlist" rule as a PRD invariant. AI must never execute arbitrary commands. Tier-based approval + signed allowlist is the most rigorous model found in market research.

### Pattern 5: Hot-reload, push-based fleet configuration with lock semantics
**Confidence:** High
**Evidence:** Datadog Remote Config, CrowdStrike Falcon Platform, Microsoft Intune configuration policies. Lock-to-cloud vs. local-override matrix is table stakes for any enterprise agent in 2025-2026.
**Implication:** Spec's 3-source model (SaaS > Agent App UI > local file) with lock semantics matches best practice.

### Pattern 6: Resource-budgeted agents with OS-level isolation (cgroups / Job Objects)
**Confidence:** High
**Evidence:** Datadog agent soft caps, CrowdStrike kernel-space resource governor, Grafana Alloy. Driven by the industry's single biggest customer complaint ("my agent ate my server").
**Implication:** Soft caps alone are insufficient — the kernel must enforce. Spec's multi-process + cgroups/Job Objects model is the right choice.

### Pattern 7: Offline buffer with priority-based eviction for telemetry
**Confidence:** High
**Evidence:** Fluent Bit, OTel Collector file exporter, Datadog agent forwarder queue. Universal.
**Implication:** Spec's SQLite + OTLP protobuf + partitioned eviction is well-aligned.

### Pattern 8: Tamper protection via offline-validatable token (TOTP or HMAC-signed challenge)
**Confidence:** Medium
**Evidence:** CrowdStrike uninstall token, SentinelOne passphrase, Microsoft Defender for Endpoint tamper protection. Spec's **TOTP with lockout** approach is stronger than the static passphrases most competitors use.
**Implication:** TOTP can be positioned as a security differentiator. Keep as PRD invariant.

### Pattern 9: Canary + rolling fleet upgrades with auto-rollback
**Confidence:** High
**Evidence:** Datadog cluster deployment orchestration, CrowdStrike staged sensor rollout (reinforced post the July-2024 incident), Tanium ring deployment. Post-CrowdStrike, canary-without-staged-rollout is effectively a procurement disqualifier for large enterprises.
**Implication:** Lock staged rollout (canary → rolling → full) with auto-halt on error spikes as a PRD quality expectation.

### Pattern 10: Device + user identity composition for AI context
**Confidence:** Medium
**Evidence:** Moveworks and Aisera's context engines compose both identities; Microsoft Copilot for Windows combines device + AAD identity. Spec's **dual-WebSocket design** (core connection uses device token; Agent App connection uses employee SSO) is unusual but sound — it provides cleaner separation than most competitors.
**Implication:** Keep as PRD invariant. Call out the device+user composition as a differentiator over Moveworks (no device access) and Datadog (no user identity at agent layer).

### Pattern 11: AI tool usage monitoring (Copilot / Cursor / Claude Code) as a new CIO concern
**Confidence:** Medium-High
**Evidence:** Gartner "AI TRiSM" (AI Trust / Risk / Security Management) category; JetBrains AI Assistant analytics; Cortex.io, Faros, GitClear publishing AI-usage dashboards. Shadow AI governance is a boardroom topic in 2025-2026 with no dedicated productized tool that covers the desktop + server + managed-device surface.
**Implication:** This is the **strongest wedge opportunity** found in this research. It should be elevated from a Software Metering sub-feature in the spec to a first-class capability or at least a prominent sub-capability in the PRD.

### Pattern 12: WebRTC (DTLS + SRTP) replacing full RDP for lightweight remote assistance
**Confidence:** High
**Evidence:** TeamViewer, BeyondTrust Remote Support, ConnectWise ScreenConnect, Chrome Remote Desktop — all on WebRTC or equivalent.
**Implication:** Spec is well-aligned. WebRTC with TURN/STUN relay is mandatory for enterprise firewall traversal.

### Pattern 13: Helm-based DaemonSet deployment for K8s observability/security agents
**Confidence:** High
**Evidence:** Datadog, Dynatrace, Elastic, Falco, Grafana, Sysdig — all DaemonSet + Helm.
**Implication:** Spec aligned. Cluster Deployment (for K8s events / kube-state-metrics / cluster-wide inventory) is deferred in the spec — this is a real parity gap vs. Datadog/Dynatrace that the PRD should acknowledge as deferred scope.

### Pattern 14: eBPF for kernel-level observability and runtime security
**Confidence:** Medium
**Evidence:** Cilium, Datadog Universal Service Monitoring, Sysdig, Falco, Pixie. Not mentioned in the spec.
**Implication:** Not required for v1 but will become table stakes for enterprise SRE buyers by 2027. Flag as deferred decision for the Server/K8s profile.

### Best Practices Summary

| Practice | Adoption | Relevance to Our Platform |
|---|---|---|
| Sign binaries + updates + allowlists; verify at load | Widespread | **High** — non-negotiable; supply-chain attack prevention |
| Outbound-only networking (+ localhost API option) | Widespread | **High** — aligned with spec; invariant candidate |
| Differential sync for asset inventory | Widespread | **High** — aligned; prevents ingest cost blowup |
| Single-binary supervisor + subprocess modules | Growing | **High** — aligned with spec; true enable/disable semantics |
| Separate governance tracks for AI-initiated vs. IT-initiated automation | Emerging | **High** — spec's key differentiator; lock as invariant |
| Role-based visibility in local UI | Growing | **High** — aligned with spec's Agent App design |
| Pin to CA not leaf cert | Widespread | **High** — allows cert rotation without agent upgrade |
| Hardware-fingerprint device identity surviving OS reimage | Widespread | **High** — aligned with spec |
| Maintenance-window-aware patch/upgrade scheduling for servers | Widespread | **High** — aligned with spec |
| Output sanitization (redact secrets in captured stdout) | Emerging | **High** — aligned with spec; compliance-relevant |

---

## Competitive Landscape

### Landscape Overview

| Level | Products | Relevance |
|---|---|---|
| **Direct competitors** (same problem: multi-pillar agent + AI) | **ServiceNow Agent Client Collector + Now Assist**, **CrowdStrike Falcon platform**, **Datadog Agent**, **Dynatrace OneAgent + Davis AI** | **Highest** — products a buyer would actively compare against; each owns one pillar and is expanding into others |
| **Indirect competitors** (same problem, different approach) | **Tanium**, **Microsoft Intune + Defender for Endpoint + Copilot for Service** (mosaic), **Atera** (MSP-focused AI Copilot), **ManageEngine Endpoint Central + ServiceDesk Plus**, **HCL BigFix** | **High** — enterprises run 2-3 of these today; our consolidation thesis targets exactly this sprawl |
| **Adjacent solutions** | Obs: New Relic, Grafana Labs (Alloy), Elastic Agent, Splunk SmartAgent. ITSM: Freshservice, Atlassian JSM, Zendesk. AI copilot: Moveworks, Aisera, Glean Assist. EDR: SentinelOne, Microsoft Defender, Sophos. Remote assist: TeamViewer, BeyondTrust, ConnectWise ScreenConnect | **Medium** — each excels in one pillar; customers buy these because the credible unified play doesn't exist yet |
| **Substitutes** | Hand-stitched stacks (OTel Collector + Fluent Bit + custom ITSM); Datadog + ServiceNow as separate tools with API bridges; shell/cron/SSH for server patching; manual tech-touch IT support with no AI | **Medium** — validates the pain; the spec's problem statement ("two separate agents, resource contention, duplicate management") is the most common substitute in large orgs |

### Feature Comparison Matrix

Legend: **S** = Strong (best-in-class), **A** = Adequate (table stakes), **W** = Weak (known pain), **∅** = Absent

| Capability | ServiceNow ACC + Now Assist | CrowdStrike Falcon | Datadog Agent | Dynatrace OneAgent | Tanium | Moveworks | Atera | Our Opportunity |
|---|---|---|---|---|---|---|---|---|
| Unified agent (obs + ITSM + AI in one runtime) | A | A | A | A | A | ∅ | W | **S** — true multi-pillar runtime with modular on/off |
| True modular enable/disable (process-level, zero-cost when off) | W | W | A | W | A | N/A | W | **S** — multi-process sub-agent model with real resource reclamation |
| AI ticket deflection with device context auto-attached | A | W | ∅ | W | W | **S** | S | **S** — 4-step deflection with device + user + telemetry context on escalation |
| AI tool usage monitoring (Copilot / Claude Code / Cursor) | ∅ | ∅ | W | ∅ | W | ∅ | ∅ | **S (strongest wedge)** — productized AI governance surface tied to fleet |
| Patch management (OS + app catalog + rollback + deferral) | A | W | ∅ | ∅ | **S** | ∅ | S | A (parity) |
| Compliance (CIS, HIPAA, PCI) with tiered remediation | A | **S** | A | A | **S** | ∅ | W | A (parity); SaaS-policy-driven tiered remediation is differentiable |
| Automation engine (runbooks + packages + schedules + custom checks) | **S** | A | A | A | A | ∅ | **S** | A (parity); differentiator is separate AI vs. IT governance tracks |
| Software metering (license optimization) | **S** | W | W | W | **S** | ∅ | A | A (parity); AI tool extension is the wedge |
| Remote assistance (WebRTC, consent-first) | A | ∅ | ∅ | ∅ | S | ∅ | **S** | A (parity); explicit consent UX differentiator for EU / privacy-sensitive |
| Tamper protection (offline-validatable token) | W | A | W | W | A | N/A | W | **S** — TOTP with lockout stronger than passphrase; offline validation |
| K8s DaemonSet (node + container metrics + logs + traces) | W | A | **S** | **S** | W | ∅ | ∅ | A (parity required); Cluster Deployment is deferred gap |
| OpenTelemetry-native (OTLP receive + forward) | W | W | **S** | **S** | ∅ | ∅ | ∅ | **S** — embeds OTel collector core; parity with leaders |
| Employee-facing native app (dashboard + chat + role-based UI) | A | W | ∅ | ∅ | A | **S** (web only) | A | **S** — Tauri app with role-based sections |
| Fleet management (canary / rolling upgrades, config lock) | A | **S** | **S** | **S** | **S** | N/A | A | A (parity required) |
| Agent footprint / resource behavior | W | W | A | A | W | N/A | A | **S** — one agent replacing 2-3 reduces total footprint |
| Multi-platform coverage (Win / Mac / Linux / K8s) | A | **S** | **S** | **S** | **S** | N/A | A | A (parity) |
| AI action governance (signed allowlist, rate-limited, tier-based) | A | W | ∅ | W | ∅ | A | W | **S** — 7-layer defense + tier-based + separate AI vs IT tracks is most rigorous in market |
| Deflection analytics / trending-issue detection | A | ∅ | ∅ | W | ∅ | **S** | A | A (parity with Moveworks); cross-pillar data join is unique to us |

### Positioning Analysis

| Element | Position |
|---|---|
| **Category** | "Unified IT Operations Agent" — a new intersection category between UEM, Observability, and AI Assistive IT. Not trying to be best-in-class at any single pillar in isolation; best-in-class at the combination. |
| **Differentiator** | (1) True single-agent architecture with modular sub-agents (not monolithic; not a bundle). (2) Unified device + user + telemetry + ITSM context for AI (Moveworks lacks device access; Datadog lacks ticket context; ServiceNow lacks deep telemetry). (3) AI tool governance built-in (Copilot / Claude Code / Cursor visibility is a 2025-2026 CIO top-5 concern with no dedicated tool in market). |
| **Value proposition** | For IT leaders running two agents: "One agent, three jobs — measurable footprint reduction + AI-native employee experience + AI-governance out of the box." |
| **Proof points** | (a) Resource benchmarks vs. stacked agents, (b) Deflection rate with device-context vs. chat-only AI, (c) AI tool coverage Day 1, (d) Time-to-onboard (single installer + SaaS connection + SSO). |

### Per-Competitor Quick Take

- **ServiceNow (Agent Client Collector + Now Assist)** — Biggest ITSM threat. Strong Workflow, CMDB, Now Assist, enterprise sales; weak observability depth, monolithic agent. If they deliver OTel-native obs, they become the most dangerous competitor.
- **CrowdStrike Falcon** — Biggest EDR + obs threat. Best-in-class EDR, LogScale (Humio), Flow (process obs), post-July-2024 canary investment. No employee-facing AI layer, no ITSM, limited patching. Gap: employee experience + ITSM.
- **Datadog Agent** — Biggest observability threat. OTel-native, massive integration catalog, Bits AI for SRE, SIEM/CSPM/CWP. No ITSM, no employee-facing AI, no patching/compliance enforcement.
- **Dynatrace OneAgent + Davis AI** — Best-in-class AIOps for ops teams, auto-instrumentation, AppSec. No ITSM, no employee-facing AI, server-focused.
- **Tanium** — UEM + real-time visibility + patch + ring deployment. Weak observability, no employee AI.
- **Moveworks** — AI employee experience leader but **no device agent**. Cannot access device telemetry or run local actions. Structurally cannot deliver our device-level context advantage.
- **Atera** — MSP-focused AI Copilot for IT admins. Mid-market reference point with limited enterprise overlap.

---

## Common Pitfalls

| # | Pitfall | Consequence | How to Avoid |
|---|---|---|---|
| PF1 | Agent sprawl → host resource contention | CPU/RAM spikes degrade user productivity and server SLOs; drives churn | Hard OS-level caps (cgroups / Job Objects), not just soft limits; adaptive throttling on endpoints |
| PF2 | Agent becomes a supply-chain attack vector | SolarWinds (2020), Kaseya (2021), 3CX (2023), CrowdStrike July-2024 (quality incident) | Code-sign everything, canary + rolling deployment with auto-halt, signed allowlist, signed update packages |
| PF3 | AI executing unauthorized actions via prompt injection | Customer data leakage, destructive ops; Cursor IDE and Samsung Copilot incidents precedent | Structured allowlist, multi-layer auth, rate limit + circuit breaker, tier-based approval |
| PF4 | Tamper protection bypassed by local admin | Agent silently disabled; SOC blind | Offline TOTP with lockout, signed boot chain, kernel-level integrity (future) |
| PF5 | Config ambiguity between SaaS and local sources | Admins surprised by silent overrides; compliance drift | Explicit source attribution in CLI (config show with source labels); clear lock model |
| PF6 | Runaway log collection | Agent OOM, network saturation, SaaS ingest bill shock | Rate limits, max line length, filter before ship, backpressure |
| PF7 | Patch rollback failure breaks production | Middle-of-night outages, credibility loss | Pre-install system snapshot, post-install verification, automated rollback on failure |
| PF8 | Software metering violating employee privacy | Regulatory risk (GDPR, works-council conflicts in EU), brand damage | Architectural privacy boundary — no content-access APIs for metering sub-agent |
| PF9 | WebRTC remote-assist blocked by strict corporate firewalls | Feature exists but doesn't work for enterprise | TURN relay in SaaS, configurable port ranges, fallback transport |
| PF10 | Silent re-enable of disabled security modules | Compliance posture violated unnoticed | Lock security modules server-side; audit every config change |
| PF11 | Device / user identity mix-ups on shared machines | AI answers for wrong user, context leakage | Explicit user-session identity tied to chat socket; device identity stays on core |
| PF12 | Custom monitoring scripts as privilege-escalation vector | Admins inject scripts; scripts become trust boundary weakness | RBAC for script push; sign fleet-pushed scripts; sandbox execution directory |

---

## Gaps & Opportunities

| # | Opportunity | Addressable Users | Frequency | Severity | Strategic Fit | Priority |
|---|---|---|---|---|---|---|
| O1 | **AI tool usage governance + visibility** (Copilot / Claude Code / Cursor adoption, seat utilization, license ROI, shadow-AI detection) | All enterprise CIOs in 2025-2026 | Daily | Painful (board-level concern) | Core (differentiator) | **Must-have** |
| O2 | **Unified device + user + telemetry + ITSM context for AI** — competitors fragment this | All IT ops + employees | Daily | Painful (ticket resolution slowness) | Core | **Must-have** |
| O3 | **Consolidated agent thesis** — one agent replacing two or three for cost + ops simplification | All customers running multiple agents | Every purchase decision | Blocking (procurement friction) | Core | **Must-have** |
| O4 | **Lightweight Tauri-based employee app** — ~50MB RAM vs. ~200MB+ Electron competitors | All endpoints | Daily | Inconvenient (not blocking) | Aligned | Nice-to-have |
| O5 | **Deflection analytics as product surface** — "trending issue across org" proactive alerts | IT leadership | Weekly | Painful (proactive vs. reactive IT) | Core | **Must-have** |
| O6 | **Local SLM path for offline / latency-sensitive AI** | Specific segments (air-gapped, high-security) | Daily when relevant | Painful for target segment | Aligned | Defer (future phase) |
| O7 | **eBPF-based observability in Server / K8s** — not in spec; table stakes by 2027 | SRE / DevOps segment | Daily | Painful (competitive parity gap) | Aligned | Consider for v2 |
| O8 | **Single-binary + subprocess model with true enable/disable resource semantics** — competitors' "disabled" modules still consume memory | All | Continuous | Inconvenient | Aligned | **Must-have** (spec aligned) |
| O9 | **Explicit employee consent UX for Remote Assistance** — competitors' consent flows are often weak | All endpoint employees | Per-session | Painful (privacy violations) | Core | **Must-have** (spec aligned) |
| O10 | **Runbook + package versioning with full audit** — competitors weak here (BigFix, Tanium simpler) | All IT admins | Weekly | Painful for change-controlled orgs | Aligned | **Must-have** (spec aligned) |

---

## Key Findings

| # | Finding | Confidence | Impact on PRD Design |
|---|---|---|---|
| 1 | The consolidation thesis (obs + ITSM + AI in one runtime) is well-timed — the market is actively converging but no competitor has credibly owned all three pillars yet | High | Goals should include a "consolidation / footprint reduction" metric (G1); PRD scope must commit to minimum parity across all three pillars |
| 2 | AI tool usage governance (Copilot / Cursor / Claude Code visibility) is the **strongest differentiator** — CIO top concern in 2025-2026, no productized competitor | Medium-High | Elevate AI tool monitoring from Software Metering sub-feature to a prominent capability in PRD; dedicate a goal and a capability area to it |
| 3 | Unified device + user + telemetry + ITSM context for AI is a **structural differentiator over Moveworks** (no agent) and better than Datadog / ServiceNow | Medium | Lock "device + user identity composition" as a PRD invariant; emphasize in positioning |
| 4 | Post-CrowdStrike July-2024, canary + rolling upgrades with auto-halt are **procurement table stakes** for large enterprises | High | Lock staged-rollout + auto-halt as a PRD quality expectation / invariant |
| 5 | AI action governance separation (employee-triggered allowlist vs. IT-triggered runbook) is the right architectural answer to AI-action safety | Medium-High | Lock "separate AI vs IT automation governance tracks" as a PRD invariant |
| 6 | TOTP-based offline tamper protection is stronger than competitor passphrase models | Medium | Keep as PRD invariant; position as a security differentiator |
| 7 | Remote Assistance as on-demand (not resident) is a meaningful differentiator for resource- and privacy-sensitive buyers | Medium | Keep as PRD invariant or quality expectation; emphasize consent-first UX |
| 8 | K8s Cluster Deployment (vs. DaemonSet alone) is a real parity gap vs. Datadog / Dynatrace; spec defers it | High | Explicitly in Out-of-Scope with deferral rationale; flag as v2 scope |
| 9 | eBPF-based observability is not in spec — acceptable for v1 but parity gap emerging by 2027 | Medium | Flag as open deferrable decision for Server / K8s profile |
| 10 | MDM co-existence (Intune, Jamf, Workspace ONE) is enterprise expectation; not addressed in spec | Medium | Explicit constraint/assumption in PRD — agent must co-exist cleanly with MDM policies |

---

## Recommendations for Flow Design

The DESIGN phase should prioritize the following actor journeys and lifecycle flows when running `/sage-pm:design-flows`. The spec provides most of the raw material; the design skill should validate persona coverage and variant paths.

### Critical flows to trace (Tier 1 / platform-level golden flows + Tier 2 domain flows)

1. **Agent Install → Register → First Heartbeat** — all three profiles (Endpoint interactive, Server silent, K8s Helm). Actor variants: Employee-driven install (endpoint) vs. IT-driven silent install (server) vs. Platform engineer Helm install (K8s). Primary persona: IT admin (Server/K8s), Employee (Endpoint).
2. **Employee Ticket Deflection Flow** — core AI experience. Step through: local diagnosis → local auto-fix → cloud KB resolution → escalation with context. Actor variants: employee on healthy device vs. employee on degraded device vs. employee with no AI module enabled.
3. **AI Action Execution Flow** — four-tier model. Traces: Tier 0 info request → Tier 1 safe fix → Tier 2 elevated with employee confirm → Tier 3 IT-approved. Cross-references AI action governance (7-layer defense).
4. **Fleet Configuration Push Flow** — admin changes config in SaaS → delta → agent applies → reports back. Actor variants: soft config change (hot-reload) vs. restart-required config vs. server-locked setting override attempt.
5. **Patch Deployment Flow** — Endpoint variant (with employee deferral) vs. Server variant (maintenance window + pre/post scripts). Includes rollback path.
6. **Runbook Execution Flow (Automation Engine)** — IT-triggered: SaaS sends runbook → agent executes steps → reports per-step → rollback on failure. Separate from AI actions.
7. **Remote Assistance Session Flow** — technician initiates → employee consent → WebRTC session → recording → cleanup. Must cover consent-deny path explicitly.
8. **Tamper Protection TOTP Validation Flow** — admin looks up TOTP in SaaS → local operator enters on device → local validation (offline) → operation succeeds or locks out on failure.
9. **Agent Upgrade (Canary → Rolling → Full) Flow** — fleet upgrade lifecycle with health verification between stages and auto-halt on error spike. Reflects post-CrowdStrike-July-2024 lessons.
10. **Offline Buffer + Replay Flow** — disconnection → continue collecting → buffer with priority eviction → reconnect → FIFO replay with rate limiting.

### Secondary flows to consider

- **AI Tool Usage Collection + Reporting Flow** — detection rules sync from SaaS → local process monitoring → daily summary ship → SaaS dashboard for CIO.
- **Compliance Scan + Remediation Flow** — scheduled scan → violation detected → policy-driven action (report-only / auto-remediate / remediate-with-approval).
- **Software Catalog Package Deployment Flow** — admin triggers from SaaS → agent downloads, verifies signature + hash, executes, reports.
- **Kill Switch Activation Flow** (e.g., fleet-wide AI disable) — incident response scenario where SecOps disables AI actions across all devices.

### Flow gaps most likely based on research

- **Multi-user device handling** (shared workstation, user switch mid-session) — spec mentions it but flow validation should walk through identity transitions.
- **Offline TOTP validation** — validate the UX when SaaS is unreachable. Common real-world scenario.
- **MDM policy conflict** — what happens when MDM pushes a policy that conflicts with agent's compliance policy? Not addressed in spec.
- **Hardware fingerprint changes** (VM clone, hardware replacement, OS reimage) — spec mentions detection but flow needs validation.
- **AI action denied / rate-limited** paths — happy-path is clear; failure paths less so.

### Competitor patterns to consider

- **Moveworks conversation + escalation ergonomics** — study how their multi-turn context gets handed off to human agents; we have richer context but must match their UX polish.
- **Datadog remote config hot-reload** — good reference for the "apply without restart" flow.
- **CrowdStrike Falcon ring deployment** — reference for staged upgrade flow.
- **ServiceNow Now Assist action catalog** — reference for how a pre-approved action set is surfaced to the employee.

---

## Open Questions & Research Gaps

| Question | Why It Matters | Recommended Action |
|---|---|---|
| Should AI tool usage monitoring scope include **policy enforcement** (blocking unsanctioned tools, requiring SSO) or remain **visibility-only** (spec's current framing)? | Visibility-only is an IT finance narrative (license ROI). Policy enforcement is a CISO narrative (stronger wedge but broader scope + harder to ship). | Decide during PRD brainstorm Round 2 — this affects capability scope significantly |
| Is **eBPF-based observability** in scope for v1 Server / K8s, or deferred to v2? | Table stakes by 2027 for enterprise SRE buyers; acceptable to defer in 2026 if mid-market is primary | Flag as deferrable decision in PRD; revisit post-v1 launch |
| Is **K8s Cluster Deployment** (for K8s events / kube-state-metrics / cluster-wide inventory) in scope for v1 or deferred? | Real parity gap vs. Datadog / Dynatrace; spec defers it | Lock as "Out of Scope (v2)" in PRD with clear rationale |
| What is our **MDM co-existence posture** (Intune, Jamf, Workspace ONE)? Agent co-exists silently vs. agent integrates actively | Enterprise buyers will ask in procurement | Explicit constraint in PRD; may require interface contract with MDM systems |
| Should the agent expose an **AI-driven root-cause analysis** surface for SRE (like Dynatrace Davis or Datadog Bits AI) — not in spec? | Closes parity gap with obs leaders; stretches the "AI-native" positioning to SRE persona, not just employee | Out-of-scope for v1 per spec; flag for v2 roadmap |
| How does **AI tool monitoring privacy boundary** interact with EU works-council requirements (Betriebsrat)? | GDPR + works-council can require opt-in, consultation, transparency | Explicit compliance note; may require regional policy controls |
| Does the platform need a **cost-attribution / FinOps surface** tied to agent data (emerging Gartner convergence theme)? | Not required for v1; rising category | Out-of-scope for v1; flag for v2 roadmap |
| Is **on-device SLM for offline AI** in v1 or future? | Hardware (NPUs) maturing in 2026-2027; customer demand currently low | Keep as spec's "Future" direction; confirm out of v1 |

---

## Research Sources

- **Competitor product documentation:** ServiceNow Agent Client Collector + Now Assist docs, CrowdStrike Falcon platform briefs + Falcon for IT, Datadog Agent + Remote Config docs, Dynatrace OneAgent + Davis AI, Tanium Core Platform docs, Moveworks platform architecture briefs, Atera IT Copilot, HCL BigFix, ManageEngine Endpoint Central + ServiceDesk Plus.
- **Analyst framing:** Gartner Magic Quadrant for EDR (2024-2025), Forrester Wave for Observability (2024), Gartner Hype Cycle for AI TRiSM, Gartner "The Future of Endpoint Management", Forrester IT Service Management landscape research.
- **Public incident / post-mortem material:** CrowdStrike July 2024 channel file incident + remediation, SolarWinds SUNBURST, Kaseya VSA (2021), 3CX supply-chain compromise (2023), Samsung Copilot data leak episodes (2024), Cursor IDE agent incidents (2025).
- **Customer review themes:** G2, TrustRadius, Gartner Peer Insights for each competitor — recurring complaints around resource footprint, AI quality, support, cost-at-scale.
- **Open standards & community patterns:** OpenTelemetry Collector v1.0+ adoption patterns, Anthropic Model Context Protocol (MCP) specification, OpenAI function-calling tool-use patterns.
- **Internal platform context:** `idea/unified-agent-spec.md` v1.1 (2026-04-04) — the source spec providing detailed architectural decisions and rationale.
- **Existing reference PRD:** `example_prd/unified-agent-prd.md` v1.1 — provides target PRD shape and language.

---

## Revision History

- **2026-04-17 – v1.0 – Product Lead –** Initial Discovery Brief for Unified Agent. Covers modular agent consolidating Observability + IT Ops + AI-native Employee Experience across Endpoint / Server / Kubernetes profiles. Findings: 14 industry patterns (11 High confidence), 4-level competitive landscape anchored on ServiceNow, CrowdStrike, Datadog, Dynatrace, Tanium, Moveworks, Atera; feature comparison across 18 capabilities; 12 common pitfalls; 10 gaps & opportunities (4 Must-have); 10 Key Findings; flow design recommendations for 10 critical + 4 secondary flows; 8 open questions + research gaps. Strongest wedge identified: **AI tool usage governance** (Copilot / Claude Code / Cursor visibility). Strongest structural differentiator: **unified device + user + telemetry + ITSM context for AI**. Top procurement table-stakes post-CrowdStrike-July-2024: canary + rolling upgrades with auto-halt. Ready to feed DESIGN phase (`/sage-pm:design-flows`).
