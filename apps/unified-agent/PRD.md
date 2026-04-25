# PRD: Unified Agent

**PRD ID:** PRD-UA-01
**Version:** v1.0
**Owner:** Product Lead
**Status:** Draft
**Last Updated:** 2026-04-17

---

## 1. Executive Summary

The Unified Agent replaces the two or three siloed agents (Observability + ITSM/UEM, often plus a security agent) that enterprises run on every managed endpoint and server today. It delivers three capability pillars from one modular runtime: (a) OpenTelemetry-native observability (metrics, logs, traces), (b) IT operations (asset discovery, patch management, compliance, automation, remote assistance), and (c) AI-native employee experience (device-context-aware ticket deflection, a four-tier action model, and first-class AI tool governance). The agent ships across Endpoint, Server, and Kubernetes (DaemonSet) profiles with a thin core supervisor and independently-managed sub-agents that deliver true resource isolation and zero-cost module disable. It is built for the post-CrowdStrike-July-2024 procurement bar — canary and rolling upgrades with auto-halt, offline-capable TOTP tamper protection, sign-everything-verify-at-load, and outbound-only network posture — and it owns the emerging AI tool governance wedge (Claude Code / Copilot / Cursor / Codex visibility) that no productized competitor covers today.

---

## 2. Problem Statement

### The structural problem

Enterprises today operate two or three siloed agents on every managed endpoint and server — one observability agent (Datadog, Dynatrace, New Relic, Splunk), one endpoint-management / ITSM agent (ServiceNow Agent Client Collector, Tanium, Intune, BigFix), and often a separate security / EDR agent (CrowdStrike, SentinelOne, Defender). This creates four compounding problems:

1. **Resource sprawl.** Cumulative CPU, RAM, disk, and network overhead degrades user productivity on endpoints and consumes workload capacity on servers. "Agent bloat" is the single most-cited complaint across Gartner Peer Insights, G2, and TrustRadius for this category.
2. **Fragmented context.** Observability tools see telemetry but not tickets; ITSM sees tickets but not device telemetry; AI copilots like Moveworks and Aisera have neither at device level. Ticket resolution cycles require manual context assembly; AI-assisted IT support is limited to whatever the other tools feed the AI.
3. **Management and cost duplication.** Each agent has its own fleet management plane, policy model, upgrade cadence, privacy surface, and renewal contract. Ops teams operate 2-3 rollout pipelines, 2-3 audit trails, 2-3 license conversations.
4. **Ungoverned AI tool adoption.** Employees and engineers have adopted AI development tools (GitHub Copilot, Cursor, Claude Code, Codex CLI, Cline, Aider, Continue, Replit Agent, Windsurf, JetBrains AI Assistant) faster than enterprises can govern them. There is no productized tool in market that covers the desktop-and-server surface for AI-tool usage visibility.

### Why now

- Agent consolidation is actively converging across the industry (Datadog adding security, CrowdStrike adding observability, ServiceNow pushing deeper into endpoints), but no competitor has credibly unified all three pillars. The window to own the unified-agent category is open for 24-36 months.
- OpenTelemetry has reached industry-standard maturity; embedding the OTel Collector removes the historic barrier of "build your own pipeline."
- The CrowdStrike July-2024 incident reset procurement criteria — canary, rolling deployment, auto-halt, and per-agent auto-rollback are now table stakes, disproportionately hurting incumbents built on monolithic architectures.
- AI TRiSM (AI Trust / Risk / Security Management) has emerged as a 2025-2026 CIO top-five concern with no dedicated productized answer for the managed-device surface.
- Agentic ITSM is the dominant product narrative for IT service management, but without device-level access, AI assistants are structurally limited.

### Who is impacted

- **IT Admins** manage 2-3 agents per device with duplicated operations and audit surfaces.
- **SRE / DevOps** engineers see fragmented telemetry and pay repeated resource cost on every node.
- **Employees** receive slower IT support because AI assistants lack device context.
- **SecOps / Compliance** officers reconcile fragmented audit trails and variable tamper-protection postures.
- **Fleet Managers and CIOs** face compounded licensing cost and no single surface for AI tool governance.

---

## 3. Goals & Success Metrics

### G1: Consolidation & Footprint Reduction

Replace the stacked observability + ITSM/UEM (+ optionally security) agents enterprises run today with one modular runtime, reducing total resource footprint and management surface.

| Metric | Target | Measurement |
|---|---|---|
| Legacy agents replaced per typical deployment | 2-3 | Customer deployment reports; procurement replacement audit |
| Total agent RAM footprint reduction vs. stacked baseline | ≥ 40% | A/B benchmarks against reference stacked deployments |
| Total agent CPU footprint reduction vs. stacked baseline | ≥ 30% | A/B benchmarks against reference stacked deployments |
| Disabled modules that consume zero memory (process not resident) | 100% | Process-table sampling across disabled configurations |

### G2: AI-Native Employee Ticket Deflection

Resolve employee IT issues locally or via cloud AI before a human ticket is created, leveraging device + user + telemetry + ITSM context unique to this agent.

| Metric | Target | Measurement |
|---|---|---|
| First-contact deflection rate | ≥ 40% year 1; ≥ 60% at maturity | SaaS analytics — `deflected-resolved` events / total chat-initiated issues |
| Time to first AI response with device context assembled | p50 ≤ 5 seconds; p95 ≤ 15 seconds | End-to-end tracing of context-assembly latency |
| Tickets escalated from AI that carry complete device context auto-attached | 100% | Ticket audit — every AI-escalated ticket must carry sanction context payload |
| Trending-issue cross-org detection lead time | ≤ 1 hour from 10th deflection to fleet alert | SaaS analytics pipeline latency |

### G3: AI Tool Governance & Visibility

Provide enterprise-wide visibility into AI development tool usage on managed devices — a category with no productized competitor in 2025-2026.

| Metric | Target | Measurement |
|---|---|---|
| Managed Endpoint + Server devices with AI Tool Monitoring enabled | ≥ 95% where fleet permits | Fleet configuration audit |
| AI tool types detected at launch | ≥ 10 (Claude Code, GitHub Copilot, Cursor, Codex CLI, Cline, Aider, Continue, Replit Agent, Windsurf, JetBrains AI Assistant; extensible via SaaS-pushed detection rules) | Detection rule catalog |
| Time to insight on AI tool adoption | ≤ 24 hours (daily summary cadence) | Reporting pipeline |
| Privacy-boundary violations (metering accessing prompt / code / screen / clipboard content) | Zero — architecturally enforced | Architecture review + privilege audit |

Scope in v1 is **visibility / license ROI / adoption trending**. Policy enforcement (blocking unsanctioned tools, SSO gating) is deferred to v2.

### G4: Fleet-Grade Operational Safety

Meet and exceed the post-CrowdStrike-July-2024 procurement bar for fleet deployment discipline, preventing a single bad update from becoming a mass incident.

| Metric | Target | Measurement |
|---|---|---|
| Canary blast radius when a failing update is detected | ≤ 5% of targeted fleet | Rollout plan audit; auto-halt threshold in fleet config |
| Mean time to detect and halt a failing upgrade | ≤ 15 minutes | Post-deploy health-gate telemetry |
| Auto-rollback success rate on per-agent upgrade failure | ≥ 99% | Fleet rollout reports |
| Kill-switch propagation time fleet-wide | ≤ 2 minutes | Incident-drill measurements |
| Reconnection after disconnect (agent never abandons) | 100% (exponential backoff never gives up) | Connection-resilience audit |

### G5: Defense-in-Depth Security Posture

Prevent the agent itself from becoming an attack vector. Architect for a hostile environment — SolarWinds, Kaseya, and 3CX are precedent.

| Metric | Target | Measurement |
|---|---|---|
| Outbound communication encrypted with TLS 1.2+ | 100% — no plaintext fallback | Network audit |
| Binaries / updates / allowlists / packages / fleet commands signed and verified before use | 100% | Security review |
| Tamper-protected operations requiring offline-capable TOTP validation | 100% (uninstall, disable security module, change SaaS URL, purge data, disable tamper protection) | Protected-operation audit |
| AI-triggered actions audit-logged with full context | 100% of Tier 1+ actions | Audit-log completeness check |
| Plaintext credentials anywhere on device | 0 | Storage audit |
| Listening ports exposed beyond localhost without explicit admin opt-in | 0 | Port-scan audit |

### G6: Time-to-Onboard

Make first-device-ready the shortest possible arc — removing friction from the procurement-to-value journey.

| Metric | Target | Measurement |
|---|---|---|
| Interactive install to first heartbeat | ≤ 5 minutes | Timed install drills per profile |
| Silent install to first heartbeat | ≤ 90 seconds | Fleet rollout telemetry |
| Single-installer coverage across all three profiles + all supported package formats | 100% | Installer QA matrix |
| Post-install self-check pass rate | ≥ 99.5% | Post-install verification telemetry |

---

## 4. Scope (In / Out)

### In Scope

- **Three device profiles** — Endpoint (Windows / Mac desktops and laptops with a human user), Server (Windows / Linux physical or VM, headless), Kubernetes (DaemonSet, one per node).
- **Multi-platform coverage** — Windows 8+ and Server 2012+, macOS 10.15+, Ubuntu 18.04+, RHEL 7+ and equivalents, Kubernetes 1.24+.
- **Ten modules** — Metrics Collector, Log Collector, APM, Asset Discovery, Patch Management, Compliance, Automation Engine (runbooks + packages + schedules + custom checks), Software Metering (with AI Tool Monitoring extension), Remote Assistance (on-demand), Agent App (Endpoint only).
- **Modular Agent Runtime** — multi-process core supervisor + sub-agent architecture with OS-level resource isolation (cgroups / Job Objects); single outbound pipeline; offline SQLite buffer with priority eviction; local CLI + optional Agent API (localhost default, opt-in network mode).
- **Device Identity & Lifecycle** — profile selection, hardware-fingerprint-based device identity, registration handshake, re-link and clone-detection, multi-platform installation (MSI / EXE / PKG / DEB / RPM / Helm) with automation-tool support (Ansible, GPO, SCCM / MECM, Intune, Jamf, Terraform), clean decommission.
- **OpenTelemetry-native telemetry** — OTLP for metrics / logs / traces; JSON for asset / compliance / fleet data; backpressure-aware pipeline.
- **Ticket deflection** — local diagnosis → safe auto-remediation → cloud knowledge resolution → context-rich escalation with sanction context auto-attached.
- **AI tool governance (visibility-only)** — named minimum coverage of ten AI development tools with extensible detection rules.
- **Fleet management plane integration** — three-source configuration with per-setting lock semantics, hot-reload where possible, signed fleet-command protocol, canary → rolling → full upgrade orchestration, eight fleet kill switches, tagging for scoped operations.
- **Security foundation** — TLS 1.2+ with CA pinning, encrypted credential storage, code signing and self-integrity checks, offline-capable TOTP tamper protection, comprehensive audit trail with seven-day minimum local retention.
- **Connectivity modes** — direct-to-SaaS, via Remote Collector relay, via HTTP proxy; exponential-backoff reconnection that never gives up.
- **WebRTC-based Remote Assistance** — on-demand non-resident binary with mandatory endpoint consent, optional server unattended mode, recording per policy.

### Out of Scope

| Item | Rationale | Revisit |
|---|---|---|
| Kubernetes Cluster Deployment (K8s events, kube-state-metrics, cluster-wide inventory) | DaemonSet coverage ships in v1; cluster-level is a real parity gap vs. Datadog / Dynatrace but not blocking for target buyers | v2 |
| eBPF-based deep kernel observability | Table stakes emerging by 2027 for enterprise SRE; not required for v1 target segment | Open decision OD-D1 — revisit at v1.5 |
| On-device Small Language Model for offline AI | NPU hardware and SLM quality not aligned with 2026 demand | Future phase |
| AI-driven root-cause analysis for SRE (Dynatrace Davis-style) | Adjacent SaaS-side capability; belongs to Observability backend | SaaS Observability domain |
| Cost-attribution / FinOps surface | Adjacent Gartner FinOps category; tangential to the unified-agent thesis | Future platform capability |
| AI tool policy enforcement (blocking unsanctioned, SSO gating) | Broader scope and privacy implications; visibility-only is the v1 wedge | v2 |
| Agent-to-agent peer communication | All coordination routes through SaaS — architectural decision | Not revisiting |
| Full RDP protocol | WebRTC chosen for lightness and firewall traversal — architectural decision | Not revisiting |
| Remote Collector functionality | Separate product covered by a separate PRD | Separate PRD |
| AI chat offline mode | Requires local SLM (deferred) — v1 documents degraded offline UX | Future phase with local SLM |
| Cluster-level Helm orchestration beyond DaemonSet | DaemonSet is v1 K8s path | v2 |
| Active MDM integration (beyond silent co-existence) | Silent co-existence is v1 Constraint; active integration with Intune / Jamf / Workspace ONE APIs | v2 |

### Adjacent Domains (not owned by this module)

| Domain | What It Owns | Interface With This Module |
|---|---|---|
| SaaS Platform (AI Engine + Chat Service + ITSM + Fleet Management plane + Telemetry Ingestion + Deflection Analytics + AI Tool Governance Dashboard) | Server-side intelligence and control plane | WebSocket protocol, signed fleet commands, AI action allowlist, ticket creation, analytics feed |
| ITSM Domain | Ticket lifecycle, approval workflows, knowledge base | Receives context-rich ticket creation; provides ticket status queries; executes Tier 3 approval workflows |
| Remote Collector Product | On-premise relay, SNMP polling, credential-less discovery, connection aggregation | Optional relay for constrained networks |
| MDM Platforms (Intune / Jamf / Workspace ONE) | Device enrollment, hardware lifecycle, OS-level policy | Silent co-existence (no policy collision) — Constraint-level |

---

## 5. Personas & Actors

### Primary Personas

- **Employee** — End user of an Endpoint-profile device; consumer of Agent App chat, notifications, and self-service actions; consent authority for Tier 2 AI actions and Remote Assistance.
- **IT Admin** — Primary operator across all profiles; authors policy, deploys runbooks, triages tickets, acts as Remote Assistance technician; holds TOTP issuance authority in SaaS portal.
- **SRE / DevOps Engineer** — Primary consumer on Server / K8s profiles; APM and metrics lead use case; infrastructure-incident first responder.
- **SecOps / Compliance Officer** — Enforces compliance frameworks, reviews audit trails, triggers kill switches, governs tamper protection.
- **Fleet Manager / IT Leadership** — Oversight role; authors upgrade plans; consumes AI Tool Governance dashboard; sets fleet-wide policy; escalation point for agent-layer decisions.

### Secondary Personas

- **Local Admin (non-IT)** — Device-level administrator in small-team or mid-market deployments where the "IT admin" is not centralized; uses the Agent App admin surface on endpoints.

### System Actors

- **Agent Core** — Thin supervisor process; never owns domain logic.
- **Sub-agents** — Metrics Collector, Log Collector, APM, Asset Discovery, Patch Management, Compliance, Automation Engine, Software Metering, Remote Assistance (on-demand).
- **Agent App** — Tauri user-session process (Endpoint only).
- **SaaS Platform** — Telemetry ingestion, fleet management, AI engine, ITSM services, deflection analytics, AI tool governance dashboard.
- **Remote Collector** — Optional on-premise relay (separate product).
- **OS Service Manager** — Windows Services, macOS launchd, Linux systemd (owns Core process lifecycle).
- **MDM Platform** — Intune, Jamf, Workspace ONE (co-existing management plane).
- **Identity Provider** — SSO / AD / OIDC (authenticates employees on Endpoint profile).

---

## 6. High-Level Capabilities & Responsibilities

### C1: Modular Agent Runtime

The foundational runtime that hosts every other capability. Thin supervisor with independently-managed sub-agents delivering real resource isolation.

- Core supervisor with process lifecycle management — start, stop, restart with exponential backoff, maximum retry threshold with disabled-state transition.
- Sub-agent health monitoring, heartbeat checks, and automatic isolation of failed modules from others.
- OS-level per-sub-agent and global resource budget enforcement (cgroups on Linux, Job Objects on Windows) with zero-footprint semantics for disabled modules.
- Single outbound data pipeline from sub-agents through Core to SaaS; bidirectional IPC over unix domain socket or named pipe.
- Offline buffer with partitioned priority-based eviction during connectivity loss; FIFO replay with rate limiting and backpressure awareness on reconnect.
- Local administrative interfaces — CLI (primary on Server / K8s) and optional Agent API (localhost default, opt-in network mode with API key).
- Self-update coordination with signature verification, staged binary replacement, and automatic rollback on failure.

### C2: Device Identity & Lifecycle

The registration, identity, and onboarding lifecycle that binds a device to the SaaS fleet — including re-link, clone detection, and clean decommission.

- Device profile selection and propagation (Endpoint / Server / Kubernetes) with per-profile module defaults that admins can override.
- Hardware-fingerprint-derived device identity that survives user switches, reboots, and OS updates.
- Device registration handshake with SaaS including Device Token issuance and TOTP shared-secret provisioning.
- Re-link and clone-detection paths for OS reimage, hardware swap, and VM-clone scenarios.
- Installation workflows across Windows / macOS / Linux / Kubernetes with interactive and silent variants and automation-tool support (Ansible, GPO, SCCM / MECM, Intune, Jamf, Terraform, Helm).
- Clean decommission with local sensitive-data wipe and SaaS-side historical preservation.
- Post-install and post-profile-change self-verification with results reported to the fleet dashboard.

### C3: Observability Telemetry

OpenTelemetry-native metrics, logs, and traces — the observability pillar.

- System, process, and container metrics collection with profile-appropriate frequency and adaptive throttling on endpoints when the machine is under user load.
- Log tailing, parsing (JSON, regex, syslog, Windows Event XML, multiline), filtering, enrichment, and sensitive-data scrubbing for OS, application, container, and security sources.
- APM trace reception over OTLP, tail-based sampling (100% error traces, configurable success-rate sampling), service statistics, and trace-to-log correlation.
- Pluggable application integrations (databases, web servers, message queues) and Prometheus endpoint scraping for custom application metrics.
- Position-tracking log tailing that survives agent restart without duplicates or gaps.
- Backpressure-aware local rate limiting that protects both host and SaaS ingest.
- Agent self-telemetry on core and sub-agent health reported through the same pipeline.

### C4: IT Operations

Asset discovery, patch management, and compliance — the IT operations pillar. Shared device-context intelligence across all three.

- Hardware, software, service, network, user, certificate, and peripheral discovery with pattern-based application detection.
- Differential inventory sync after the initial full scan — only changes shipped; custom discovery patterns pushable via fleet management.
- OS and application patch detection, policy-driven deployment, and pre-install snapshots with auto-rollback on failure.
- Endpoint patch deferral with configurable limits; server maintenance-window enforcement with pre- and post-scripts (drain connections, verify health).
- Compliance evaluation against policy frameworks (CIS, HIPAA, PCI, custom) with SaaS-policy-driven tiered remediation (report-only / auto-remediate / remediate-with-approval).
- Continuous monitoring for critical compliance checks (firewall state, file integrity) alongside scheduled full scans.
- Application-catalog package deployment with signature and hash verification before execution.

### C5: Automation & Remote Execution

All on-device execution paths triggered by IT admins or platform automation — including Remote Assistance — governed separately from AI-triggered actions.

- Multi-step runbook execution with per-step live status, configurable failure handling (rollback / stop / continue), and version-tracked execution history.
- Signed package deployment covering scripts (PowerShell, Bash, Batch, Python, Node), executables, and archives (ZIP, RAR) with output sanitization.
- Local cron-compatible scheduler that executes tasks during SaaS disconnection with configurable missed-execution policy.
- Custom monitoring script framework producing structured output (metrics, events, service checks).
- On-demand Remote Assistance via WebRTC with TURN / STUN relay — mandatory employee consent on Endpoints, configurable unattended access on Servers, recording per policy.
- RBAC-enforced separation of runbook author, deployer, and approver roles (enforced in SaaS; honored by agent).
- Output sanitization (secret pattern redaction) before execution output leaves the device.

### C6: AI-Native Employee Experience

The employee-facing chat, notifications, and action-execution surface — including the four-tier AI action model and ticket deflection.

- Tauri-based Agent App with role-based sections (Dashboard, Chat, Notifications, Settings, Logs, Activity) honoring employee-vs-admin visibility.
- Employee-authenticated WebSocket session for chat — architecturally separate from the device-level telemetry channel.
- Four-tier AI action model — information, safe self-service, elevated-with-consent, IT-approved — with tier-specific approval gates.
- Ticket deflection flow — local diagnosis, safe auto-remediation, cloud knowledge resolution, and context-rich escalation as a last resort.
- Proactive notifications delivered via native OS notification system with Do-Not-Disturb / Focus-mode respect and configurable rate limits; proactive-triggered actions classified as Tier 2 consent-gated.
- Trending-issue cross-org detection feeding fleet-level proactive alerts only — never individual employees.
- Per-user personalization storage (notification preferences, chat preferences, DND schedule) with optional opt-in SaaS sync.

### C7: AI Tool Governance & Software Metering

Application usage tracking with a first-class AI tool monitoring surface — the single strongest differentiator wedge.

- Application usage tracking (launch count, foreground time, last-used date) for license compliance and cost optimization.
- Configurable detection rules (SaaS-pushed) covering AI development tools — minimum launch set includes Claude Code, GitHub Copilot, Cursor, Codex CLI, Cline, Aider, Continue, Replit Agent, Windsurf, and JetBrains AI Assistant; extensible without agent update.
- Architectural privacy boundary — process-lifecycle and foreground-window monitoring only; no API surface for prompt, response, file-content, clipboard, or screen content inspection.
- Daily per-tool per-user aggregated summaries shipped as JSON (non-telemetry).
- Regional opt-in and consent controls for jurisdictions requiring them (EU works-council, other localities).
- Profile-differentiated defaults — Endpoint on, Server off, not applicable on Kubernetes.
- Fleet-manageable process exclusion lists to avoid tracking system processes.

### C8: Fleet Management & Remote Configuration

SaaS-to-agent control plane — configuration, commands, upgrades, tagging, and kill switches.

- Three-source configuration model (SaaS > Agent App UI > local file > profile defaults) with per-setting lock semantics (server-locked, server-default-but-locally-overridable, local-only).
- Hot-reload of settings where possible; explicit restart-required flagging for settings that cannot hot-reload.
- Signed fleet-command protocol with nonce and timestamp replay protection for all SaaS → agent directives.
- Canary → rolling → full upgrade orchestration with auto-halt on health-threshold breach and per-agent auto-rollback on upgrade failure.
- Tagging (auto-detected + admin-defined + custom) enabling scoped fleet operations.
- Fleet kill switches at fleet / group / device scope — disable AI actions, disable Automation Engine, disable Remote Assistance, force data purge, force disconnect, emergency config override, revoke Device Token, quarantine mode.
- Heartbeat and connection-health reporting to the fleet dashboard.

### C9: Security, Tamper Protection & Audit

Cross-cutting security contract — assume the agent is an attractive attack target.

- Encrypted transport (TLS 1.2+ with CA pinning; optional mTLS for high-security deployments) with outbound-only posture and opt-in network-mode Agent API.
- OS-native encrypted credential storage (DPAPI on Windows, Keychain on Mac, root-only file on Linux) with rotation support; zero plaintext secrets anywhere on device.
- Code-signed and integrity-verified binaries, updates, AI action allowlists, fleet commands, and deployment packages — verified before use.
- Offline-capable TOTP-based tamper protection with five-strike-in-one-hour lockout; protects uninstall, security-module disable, SaaS URL change, data purge, and tamper-protection-disable.
- Defense-in-depth for AI actions across seven layers — SaaS role check, signed command, agent signature validation, allowlist check, rate limits and circuit breaker, minimum-privilege execution, audit.
- Per-component minimum-privilege model with architectural separation — Agent App as logged-in user, sub-agents as SYSTEM / root only where required, Software Metering with no content-access APIs (architectural, not policy).
- Comprehensive audit trail of security-relevant events with minimum seven-day local retention and reliable SaaS shipping.

---

## 7. Domain Lifecycle Flows (Tier 2)

### DLF-UA-01: Device Lifecycle

The birth-to-death arc of a managed device — install, register, operate, upgrade, decommission.

**Key Phases:** Acquire installer → Configure profile + modules → Authenticate (SSO or access key) → Register (fingerprint + Device Token + TOTP secret) → Launch Core + sub-agents + Agent App → First sync + heartbeat → Operate (with mid-lifecycle configuration changes and upgrades) → Decommission (TOTP-protected).

**Tier 1 Dependencies:** Nominated Tier 1 golden flow candidate when platform governance is established — underpins "Device joins fleet → produces telemetry → serves AI employee experience."

**Success Metric:** G1 (consolidation replaces 2-3 legacy agents), G4 (fleet-grade deployment with canary + auto-rollback), G6 (time-to-onboard ≤ 5 minutes interactive, ≤ 90 seconds silent).

**Actor Variants:**
- Primary — IT Admin on Server / K8s with silent install and access key.
- Variant — Employee-interactive Endpoint install with SSO login and Agent App auto-provision.
- Variant — Enterprise silent push via GPO / SCCM / Intune / Jamf / Helm; registration completes at first login (Endpoint) or first service start (Server).
- Variant — Re-link after OS reimage (partial fingerprint match preserves historical data).
- Variant — VM clone registers as a new device (correct behavior per identity invariant).
- Variant — Mid-lifecycle agent upgrade via canary → rolling → full with per-agent auto-rollback.
- Variant — Mid-lifecycle module enable / disable via fleet config push.
- Variant — Fleet-triggered decommission (SaaS sends `decommission` command carrying TOTP).

### DLF-UA-02: AI-Assisted Employee Support

The employee-driven arc from intent through resolution or context-rich escalation.

**Key Phases:** Intent capture → Local diagnosis (device context assembled) → Local resolution attempt (Tier 1 from allowlist) → Cloud knowledge resolution (Tier 2 with consent, if needed) → Resolution check → If unresolved, escalation to ticket with sanction context auto-attached.

**Tier 1 Dependencies:** Nominated Tier 1 golden flow candidate — the core deflection promise ("employee resolves IT issue without ticket").

**Success Metric:** G2 (≥ 40% year-1 deflection, ≥ 60% at maturity) and G3 (AI governance — AI tool usage context feeds the same surface).

**Actor Variants:**
- Primary — Employee happy path with Tier 1 resolution and positive feedback.
- Variant — Tier 0 information-only query against device context cache.
- Variant — Tier 2 elevated action with on-screen employee consent.
- Variant — Tier 3 IT-approved action with ITSM approval workflow.
- Variant — Proactive detection with pre-assembled context ("VPN keeps disconnecting — fix?").
- Variant — Trending-issue cross-org detection with fleet-level alerting (never employee-facing).
- Variant — Escalation to ticket when resolution fails.
- Variant — Escalation to Remote Assistance when AI suggests visual troubleshooting (hands off to DLF-UA-03).
- Variant — AI module disabled on the device; chat hidden, manual ticket path only.
- Variant — Kill switch active for AI actions (Tier 0 survives, Tier 1-3 rejected with clear denial UX).
- Variant — Employee offline from SaaS (chat unavailable; Dashboard / Notifications / Activity still functional in degraded offline mode).
- Variant — User switch mid-session (prior Agent App exits, new user's session starts fresh per identity invariant).

### DLF-UA-03: IT Operations & Automation Execution

The IT-driven arc — policy authored in SaaS, dispatched to devices, executed, reported, rolled back if needed. Covers every non-AI-triggered on-device execution including Remote Assistance sessions.

**Key Phases:** Policy authorship in SaaS → SaaS validates and signs → Fleet command dispatched → Agent validates signature + nonce + timestamp + scope → Execute with pre-steps / snapshots as applicable → Stream live status → Post-steps / verification → Report success, failure, or rollback → Audit.

**Tier 1 Dependencies:** Feeds "IT resolves fleet-wide issue" and "Security team remediates compliance violation" journeys.

**Success Metric:** G1 (consolidation — patch, runbook, remote assist in one agent), G4 (operational safety on per-device execution), G5 (signed packages, sanctioned output, complete audit).

**Actor Variants:**
- Primary — IT Admin policy-driven deployment to a device group.
- Variant — Endpoint patch with employee deferral (max count + days, enforced past deadline).
- Variant — Server patch with maintenance window, pre-script (drain), post-script (verify).
- Variant — Vulnerability-platform-auto-triggered runbook (CVE rule → runbook → matching devices).
- Variant — Event-driven condition runbook (SaaS alerting fires → runbook dispatched).
- Variant — Scheduled task via local cron (executes even during SaaS disconnection).
- Variant — Compliance auto-remediation (Safe tier → auto-fix; Moderate → with notification; High → report only).
- Variant — Compliance remediate-with-approval (waits for admin approval).
- Variant — Software catalog package deployment (download → verify signature + hash → extract → execute entry point).
- Variant — Custom monitoring script (interval execution, structured metric / event / service_check output).
- Variant — Remote Assistance session initiated by technician with mandatory endpoint consent.
- Variant — Remote Assistance session suggested by AI during deflection (consent captured in chat).
- Variant — K8s profile limited (scheduled tasks + custom checks only; no patches, runbooks with package install, or RA).
- Variant — Kill switch active for Automation Engine or Remote Assistance (new execution rejected).

### DLF-UA-04: Fleet Control & Data Plane

The bidirectional SaaS ↔ Agent plumbing. Outbound: telemetry, audit, heartbeat, execution status. Inbound: config changes, fleet commands, kill switches, TOTP-protected operations, upgrade orchestration.

**Key Phases (outbound data):** Sub-agent emits event → IPC to Core → classify / prioritize / batch / compress → ship (or buffer to SQLite on disconnect) → FIFO replay with rate limit and backpressure on reconnect.
**Key Phases (inbound control):** Admin action in SaaS → signed command → Core validates (signature + nonce + timestamp) → merge or apply per lock precedence → distribute to affected sub-agents → report per-sub-agent status.

**Tier 1 Dependencies:** Underpins every cross-domain journey; the fleet-upgrade arc is a nominated Tier 1 golden flow candidate ("Fleet-wide agent upgrade with operational safety").

**Success Metric:** G4 (canary ≤ 5%, MTTD ≤ 15 minutes, auto-rollback ≥ 99%, kill-switch propagation ≤ 2 minutes), G1 (single outbound pipeline supporting consolidation), G5 (signed commands, audit).

**Actor Variants:**
- Primary — IT Admin config push per device / group / fleet; hot-reload where possible; restart-required flagged.
- Variant — Config group inheritance with per-device override (precedence merge).
- Variant — Emergency config override bypassing maintenance windows.
- Variant — Locked-setting override attempt from local CLI (rejected with "locked by SaaS").
- Variant — Hardened setting push attempt (refused by Core regardless of source; critical alert to SecOps).
- Variant — TOTP-protected operation (uninstall, disable security module, change SaaS URL, purge data, disable tamper protection) — offline-capable validation with five-strike lockout.
- Variant — Fleet kill switch activation (any of eight) at fleet / group / device scope.
- Variant — Offline → reconnect → FIFO replay with rate limit and backpressure.
- Variant — Extended outage with buffer pressure (priority eviction: asset → traces → logs → metrics).
- Variant — Fleet upgrade orchestration canary → rolling → full with health gates and auto-halt.
- Variant — Module-level update (smaller blast radius; no Core restart).
- Variant — Emergency fleet rollback post-incident.

---

## 8. Product-Level Decisions & Invariants

### INV-1: Separate AI vs. IT Automation Governance Tracks

AI-triggered actions (employee-initiated, from the signed allowlist) and IT-triggered automation (admin or platform-initiated via runbooks, packages, schedules) are distinct execution channels with distinct trust models, approval workflows, rate limits, and audit trails. They must never share governance pipelines.

### INV-2: Structured Allowlist Only for AI Actions

The agent never executes arbitrary code from AI channels. All AI-triggered actions reference pre-defined action IDs from a cryptographically-signed allowlist whose signature verification key is embedded in the agent at build time and is not remotely changeable.

### INV-3: Device + User Identity Composition

Every AI interaction and every fleet operation resolves two identifiers: a **device_id** (hardware-fingerprint-bound, permanent, user-independent) and, where relevant, a **user_id** (employee SSO identity, session-bound). Device identity survives user switches, reboots, and reimages (via partial-fingerprint re-link). User identity is re-established per login. The two never cross each other's trust boundary.

### INV-4: Outbound-Only Network Posture

The agent never listens on externally accessible network ports. Two documented exceptions exist by design — APM trace receiver binds `127.0.0.1` only, and Agent API defaults to `127.0.0.1` and may be opt-in-exposed only via explicit fleet-side enablement with API key authentication and optional IP allowlist. Agent-to-agent peer communication is not permitted.

### INV-5: Offline-First Posture

All time-critical operations function without SaaS connectivity — scheduled tasks execute on their defined schedules, TOTP validation works offline, telemetry buffers locally with priority-based eviction, reconnection uses exponential backoff that never gives up. An agent that cannot reach SaaS is a degraded agent, never a failed one.

### INV-6: Sign-Everything-Verify-At-Load

All agent binaries, update packages, AI action allowlists, fleet commands, and deployment packages are cryptographically signed. Signatures are verified before the signed artifact is used. Verification keys that protect the supply chain are embedded at build time and cannot be remotely replaced.

### INV-7: TLS 1.2+ with CA Pinning

All network connections use TLS 1.2+ (TLS 1.3 preferred). There is no fallback to plaintext. Certificate pinning is at the CA level (not the leaf certificate) to allow rotation without agent updates. Mutual TLS is offered as a customer option for high-security deployments.

### INV-8: Privilege Separation with Agent App at User Level

The Agent App runs as the logged-in user with no elevated privileges. It never executes privileged actions directly — all such actions route through the Core via local IPC. Sub-agents operate at the minimum privilege level required for their function; Software Metering has no API surface for prompt, code, screen, clipboard, or file-content inspection (architectural, not policy).

### INV-9: On-Demand Remote Assistance with Explicit Employee Consent on Endpoints

Remote Assistance is a non-resident process spawned on demand and exits cleanly when the session ends (zero resource usage when inactive). On Endpoint profile, sessions require explicit employee "Allow" — no silent access under any policy. On Server profile, unattended access is configurable per policy.

### INV-10: Modular Sub-Agent Architecture with True Resource Isolation

Capabilities are delivered as independent sub-agent processes with OS-level resource enforcement (cgroups on Linux, Job Objects on Windows). A disabled module does not run, does not consume memory, and does not contribute to agent footprint. Failure of one sub-agent never cascades to the Core or to other sub-agents.

### INV-11: Hardened Settings Are Not Remotely Changeable

A defined set of security-critical settings cannot be modified through any remote channel, regardless of who signs the command. This set includes the AI allowlist signature verification key, TLS certificate pinning configuration, core binary integrity check configuration, and audit logging enable-state. Any SaaS push attempting to change these is refused by Core and raises a critical alert.

### INV-12: Audit Every Security-Relevant Event

Every security-relevant event is logged locally (minimum seven-day retention) and shipped to SaaS when connectivity allows. The defined event set includes agent lifecycle, AI actions (executed and denied), runbook and package executions, scheduled task results, Remote Assistance sessions, configuration changes, authentication events, compliance scans, patch operations, and tamper-protection token usage.

### INV-13: Canonical Vocabulary

Term usage is locked across all downstream artifacts (epics, features, stories).

| Term | Meaning |
|---|---|
| Agent Core | Thin supervisor process |
| Sub-agent | Independent sub-process hosting a capability |
| Agent App | User-session Tauri app (Endpoint only) |
| Profile | One of Endpoint / Server / Kubernetes |
| Device Token | Hardware-bound, permanent credential for Core ↔ SaaS |
| Employee Identity | SSO / AD identity for Agent App ↔ SaaS |
| Device ID (`device_id`) | SaaS-assigned identifier tied to hardware fingerprint |
| User ID (`user_id`) | SSO-resolved identifier for the logged-in employee |
| TOTP Shared Secret | 160-bit secret for offline tamper-protection validation |
| Fleet Command | Signed SaaS → Agent directive |
| Remote Collector | Optional on-premise relay (separate product) |
| Sanction Context | Device + user + telemetry payload attached to AI-escalated tickets |

---

## 9. Module Interfaces

### Upstream Dependencies (this module relies on)

| Module / Service | Expectation |
|---|---|
| SaaS — Telemetry Ingestion | Accepts OTLP (metrics / logs / traces) and JSON (asset / compliance / fleet) at documented rate limits; signals backpressure via 429 / 503 |
| SaaS — Fleet Management plane | Issues signed fleet commands with nonce + timestamp; maintains device registry, config versions, upgrade plans, tag hierarchy |
| SaaS — AI Engine + Chat Service | Produces structured AI action requests from signed allowlist; authenticates employee-identity WebSocket; hosts cloud knowledge base and deflection intelligence |
| SaaS — ITSM Services | Accepts context-rich ticket creation; provides ticket status queries; executes approval workflows for Tier 3 AI actions and compliance remediations |
| SaaS — Deflection Analytics | Consumes interaction outcomes; triggers trending-issue alerts back to fleet dashboard |
| SaaS — AI Tool Governance Dashboard | Consumes daily per-tool per-user summaries; surfaces adoption and license-ROI data to the CIO-level audience |
| Identity Provider (SSO / AD / OIDC) | Authenticates employees on Endpoint profile; issues tokens validated by SaaS |
| OS Service Manager (Windows Services / launchd / systemd) | Owns Core process lifecycle; restarts Core on crash |
| Remote Collector (optional) | Relays WebSocket connection for constrained networks |
| Patch catalog, WSUS, OS package repositories | Provide patch and application package sources |

### Downstream Consumers (modules that rely on this)

| Module | What It Consumes |
|---|---|
| SaaS Observability Backend | Raw telemetry for ingestion, indexing, query, dashboards |
| SaaS ITSM | Sanction context on ticket creation; AI action audit events |
| SaaS Fleet Dashboard | Heartbeats, per-device config versions, upgrade status, module states, resource usage |
| SaaS Compliance / Security Dashboards | Compliance scan results, violations, remediations, policy coverage |
| SaaS AI Tool Governance Dashboard | Daily AI tool usage summaries |
| SaaS Deflection Analytics | Chat interaction outcomes |
| SaaS Audit Trail | All security-relevant events with integrity guarantees |
| SaaS Incident Response plane | Kill-switch acknowledgments; quarantine-mode reports |

---

## 10. Quality Expectations

### Performance

- Employee-perceived agent chat responsiveness on Endpoint remains fast under normal conditions — context assembly and AI response arrive well within seconds, not tens of seconds.
- Endpoint agent must never degrade the employee's perceived workstation performance; adaptive throttling reduces collection when the host is under user load and returns to normal when pressure eases.
- Server and Kubernetes telemetry cadence is tighter than Endpoint (higher-frequency collection) without overshooting configured resource budgets.
- Offline buffer replay on reconnect catches up within a reasonable window without crowding live telemetry.

### Reliability & Availability

- Agent continues operating in a degraded-but-functional mode when SaaS is unreachable — collection, scheduled tasks, and TOTP validation proceed locally.
- Sub-agent failure never cascades to the Core or other sub-agents; a disabled module never contributes to resource footprint.
- Reconnection never gives up; exponential backoff indefinitely retries.
- Fleet upgrade failures on a single device auto-rollback reliably; fleet-wide upgrades auto-halt on health-threshold breach.

### Security

- The agent is architected assuming hostile environments and privileged adversaries. TLS 1.2+ baseline, CA pinning, optional mTLS.
- Zero plaintext secrets on device; OS-native encrypted credential storage with rotation.
- Sign-everything-verify-at-load across binaries, updates, allowlists, packages, and fleet commands.
- Offline-capable TOTP tamper protection on security-critical operations.
- AI action execution protected by seven layers of defense including structured signed allowlist and rate-limit circuit breaker.
- Per-component minimum privilege; Agent App runs as the logged-in user, never SYSTEM / root.
- Remote Assistance sessions on Endpoint require explicit employee consent; server unattended access is explicitly policy-gated.

### Compliance

- Audit trail with minimum seven-day local retention and reliable SaaS shipping covers every security-relevant event.
- Regional privacy posture respected — Software Metering and AI Tool Monitoring support regional opt-in and consent controls for jurisdictions requiring them (EU works-council, specific localities).
- Compliance policy frameworks supported natively in v1 include CIS benchmarks, HIPAA, PCI-DSS, with custom policy extensibility.
- Data at rest encrypted using device-derived key; data in transit always TLS 1.2+.
- Customer-configurable data residency — agent connects to customer-configured SaaS region; no cross-region data flow.

### Scalability

- Agent footprint remains within documented per-profile budgets (e.g., full-module Endpoint steady state ≤ 500MB RAM, ≤ 10% CPU).
- Fleet scale supports large deployments (tens of thousands of devices per customer) without degradation of config-push, upgrade-orchestration, or kill-switch propagation performance.
- Differential inventory sync keeps per-cycle payload small after initial full scan.
- Offline buffer size is configurable with sensible defaults and hard caps, preventing runaway disk usage.

### Maintainability

- Modules are independently updatable without restarting the entire agent.
- Core supervisor is small and stable; feature work happens in sub-agents.
- Detection rules for AI tools, custom monitoring scripts, and discovery patterns are pushable via fleet management without agent update.

---

## 11. Constraints & Assumptions

### Constraints

- **MDM co-existence.** The agent must co-exist silently with MDM platforms (Intune, Jamf, Workspace ONE) without policy collision. Active integration with MDM APIs is out of scope for v1. The agent respects OS-level policies pushed by MDM and does not duplicate or override them.
- **OpenTelemetry wire format.** Telemetry (metrics, logs, traces) ships in OTLP protobuf. Non-telemetry (asset, compliance, fleet) ships in JSON. Custom proprietary formats are not supported.
- **WebRTC-only Remote Assistance.** Full RDP and VNC are not in scope. WebRTC via TURN / STUN relay is the only remote-access protocol.
- **Outbound-only networking.** Agent makes only outbound connections (with the documented localhost and opt-in network-API exceptions).
- **Hardware-fingerprint identity.** Device identity is tied to hardware fingerprint (motherboard serial + OS installation ID on Windows, hardware UUID on Mac, machine-id + DMI serial on Linux). No alternative identity model is in scope.
- **Single-installer-per-OS packaging.** One installer per OS covers all profiles and module selections; no per-module installers.
- **Regulatory baseline.** The agent must meet GDPR, SOC 2, and ISO 27001 baseline requirements from day one. HIPAA and PCI-DSS compliance achievable per-policy for qualifying deployments.
- **OS coverage floor.** Windows 8+, Server 2012+, macOS 10.15+, Ubuntu 18.04+, RHEL 7+, Kubernetes 1.24+. Older OS versions are not supported in v1.

### Assumptions (treated as risks until validated)

- **A1.** Target customers are willing to replace their existing observability + ITSM (+ security) agents with this unified agent. If consolidation churn is unacceptable, G1 targets are unreachable.
- **A2.** AI development tool adoption continues its 2025-2026 trajectory, keeping G3 (AI Tool Governance) a strategic wedge.
- **A3.** Post-CrowdStrike-July-2024 procurement criteria (canary, rolling, auto-halt) remain critical in enterprise purchase decisions.
- **A4.** OpenTelemetry remains the industry-standard telemetry format through the v1 lifetime. A format shift would cascade into the Observability pillar.
- **A5.** Enterprise customers have functional SSO / AD infrastructure that the Agent App can rely on for employee authentication.
- **A6.** Customers accept the "Tauri app for the employee UI" choice; an unexpected ecosystem shift to another framework would not invalidate the positioning.
- **A7.** Customer AI tool adoption is heterogeneous enough that the named 10-tool detection catalog covers ≥ 80% of deployed AI tools by category at launch.
- **A8.** The fleet-wide canary blast radius target (≤ 5%) is achievable at customer fleet sizes without undue orchestration latency.
- **A9.** Customers accept the seven-day minimum local audit retention without requiring longer local retention.
- **A10.** Kubernetes adoption in the target customer segment justifies DaemonSet coverage in v1 (cluster-level deferred).

---

## 12. Risks & Open Decisions

### Key Risks

| Risk | Impact | Mitigation |
|---|---|---|
| **Agent becomes a supply-chain attack vector** (SolarWinds / Kaseya / 3CX precedent) | Mass compromise of customer fleets; brand-ending incident | INV-6 (sign everything, verify at load), INV-10 (modular isolation), canary + rolling upgrade, offline tamper protection, signed fleet commands, hardened settings not remotely changeable |
| **CrowdStrike-July-2024-style bad update reaches full fleet** | Mass operational incident across customers | G4 canary blast radius ≤ 5%, auto-halt on health-threshold breach, per-agent auto-rollback, module-level updates smaller blast radius |
| **Prompt injection or compromised AI tricks agent into unauthorized action** | Destructive actions, data exfiltration | INV-2 (structured allowlist), INV-1 (separate AI vs. IT governance), seven-layer AI action defense, role-based permission check, rate limits + circuit breaker, kill switch |
| **Agent footprint exceeds customer tolerance** | Churn; G1 consolidation thesis fails | Per-sub-agent and global resource budgets with OS-level enforcement; adaptive throttling on Endpoint; zero-cost semantics for disabled modules |
| **AI tool monitoring causes privacy incident or regulatory violation** (GDPR, EU works-council) | Regulatory fines; brand damage | INV-8 architectural privacy boundary (no content-access APIs); regional opt-in and consent controls; customer-configurable enablement |
| **MDM policy conflict with Intune / Jamf / Workspace ONE** | Customer escalation; deployment failures | Silent co-existence Constraint; no override of OS-level MDM policies; deferral of active integration to v2 |
| **AI deflection quality gap vs. Moveworks** | G2 deflection targets missed; AI-native positioning fails | Device + user + telemetry context as structural differentiator (INV-3); continuous learning from feedback loop; analyst/customer-validated target ranges |
| **Consolidation thesis fails — customers keep legacy agents** | G1 missed; pricing and positioning must re-shape | Deep feature parity minimum across all three pillars; clear procurement-ready benchmarks (footprint, TCO); migration tooling |
| **Fleet Manager does not adopt AI tool governance dashboard** | G3 unused; differentiator lost | Early customer-discovery on dashboard design; clear value storylines (license ROI, shadow-AI risk) |
| **Offline buffer corruption or extended-outage data loss** | Telemetry gaps; customer trust erosion | SQLite integrity check on startup; priority eviction preserves critical data; clear documentation of data-loss guarantees |
| **TOTP clock-skew disputes in real deployments** | Legitimate admins locked out of tamper-protected operations | ±30-second tolerance (±1 window); generic error message; defense-in-depth operator recovery via fleet decommission command |
| **Enterprise customers demand eBPF-based observability earlier than v2** | Parity gap with Datadog / Dynatrace costs procurement cycles | OD-D1 deferrable decision; v1.5 re-evaluation trigger |

### Open Decisions

**Structural (must resolve before breakdown) — all confirmed resolutions:**

| Decision | Resolution | Rationale |
|---|---|---|
| AI tool monitoring scope | Visibility-only in v1 | Policy enforcement broadens scope and privacy implications; visibility is the v1 wedge |
| K8s deployment mode | DaemonSet only in v1 | Cluster Deployment deferred to v2; parity gap accepted for initial release |
| Remote Assistance grouping | Bundled in C5 (Automation & Remote Execution) in v1 | Shared on-demand execution pattern; revisit if v2 scope expands |
| Canary blast radius policy | ≤ 5% | Aggressive but achievable post-CrowdStrike; matches G4 |
| MDM co-existence posture | Silent co-existence as Constraint in v1 | Active integration deferred to v2; agent respects MDM OS-level policies |
| Proactive notification AI action tier | Tier 2 (consent-gated) | Safer procurement posture; aligned with INV-2 spirit |
| Positioning lead | Balanced — consolidation + AI-native co-primary | Target CIO-adjacent buyer values both; G1 and G2 as co-lead goals |

**Deferrable (can resolve during epic / feature elaboration):**

| Decision | Options | When to Resolve |
|---|---|---|
| OD-D1 — eBPF for Server / K8s observability | In-v1.5 / Deferred to v2 / Partial (security-only) | During C3 Observability epic elaboration |
| OD-D2 — Full AI tool detection catalog at launch | Named 10 tools / Expanded list / Auto-discovery mode | During C7 epic elaboration |
| OD-D3 — Regional opt-in / consent UI for Software Metering | Single fleet-wide toggle / Per-jurisdiction configurable | During C7 feature elaboration |
| OD-D4 — Offline Agent App chat UX | Silent-hide / Informational hint / Queue-and-replay | During C6 feature elaboration |
| OD-D5 — Session recording retention policy | Per-customer configurable / Platform default | During C5 Remote Assistance feature elaboration |
| OD-D6 — Approval workflow timeout for Tier 3 AI actions | 1h / 4h / 24h / configurable | During C6 feature elaboration |
| OD-D7 — Adaptive throttling thresholds | Fixed defaults / Configurable per-fleet / Configurable per-device | During C3 Endpoint-throttling feature elaboration |
| OD-D8 — Personalization SaaS-sync scope | Full sync / Selective / Metadata-only | During C6 personalization feature elaboration |
| OD-D9 — Offline buffer default size | 500MB default, 2GB cap / Other defaults | During C1 Offline Buffer feature elaboration |
| OD-D10 — Data residency / cross-region transitions | Prevent / Manual migration / Automated | During broader platform data-residency policy (may escalate out of module) |

---

## 13. Notes & Context

### Related Artifacts

- **Source spec:** `idea/unified-agent-spec.md` v1.1 (2026-04-04) — provides detailed architectural decisions and rationale used as the basis for capability design.
- **Example PRD:** `example_prd/unified-agent-prd.md` v1.1 — format and language reference.
- **Discovery Brief:** `apps/unified-agent/_discovery/discovery-brief.md` v1.0 — competitive landscape, industry patterns, gaps and opportunities, strategic implications.
- **Flow Validation:** `apps/unified-agent/_discovery/flow-validation.md` v1.0 — 10 validated Tier-2 domain flows + 4 secondary flows, all five personas full coverage, 12 gaps documented.

### Platform Governance

At the time of this PRD, no `_shared/governance/platform-decisions.md`, `golden-flows.md`, `security-privacy-checklist.md`, or `nfr-slo-catalog.md` exists. The Unified Agent will be one of the first modules to establish platform-level invariants — particularly outbound-only networking (INV-4), TLS 1.2+ with CA pinning (INV-7), device + user identity composition (INV-3), and separate AI vs. IT automation governance tracks (INV-1) — which should be elevated to `_shared/governance/platform-decisions.md` during platform elaboration.

### Tier 1 Golden Flow Nominations

When `_shared/governance/golden-flows.md` is established, the following should be considered for Tier 1:

- **DLF-UA-01 Device Lifecycle** → "Device joins fleet → produces telemetry → serves AI employee experience" — cross-domain lifecycle touching Identity, Observability, Fleet Management, and AI Engine.
- **DLF-UA-02 AI-Assisted Employee Support** → "Employee resolves IT issue without ticket" — the core deflection promise spanning Agent, AI Engine, KB, ITSM, and Deflection Analytics.
- **DLF-UA-04 Fleet Control & Data Plane** (fleet-upgrade arc specifically) → "Fleet-wide agent upgrade with operational safety" — critical operational flow post-CrowdStrike-July-2024.

### Strategic Context

The Unified Agent sits at the intersection of three market categories (observability, UEM / ITSM, AI employee experience) that are actively converging. The 24-36-month window to own the unified-agent category is a first-mover opportunity. Positioning leads with balanced consolidation (CIO cost play) and AI-native employee experience (Chief Digital Officer / productivity play) — both resonate with the target CIO-adjacent buyer.

The strongest single differentiator wedge is AI Tool Governance (G3 / C7) — no productized competitor covers it, it's a 2025-2026 CIO top-five concern, and the architectural privacy boundary (INV-8) differentiates against less-rigorous metering approaches.

The most dangerous competitors are CrowdStrike Falcon (expanding obs into EDR) and ServiceNow (Agent Client Collector + Now Assist, expanding endpoint footprint from ITSM). Moveworks is structurally handicapped — no device agent, no device-level context — and represents our largest AI-deflection differentiator opportunity.

### Research Source Base

- Competitor product documentation: ServiceNow ACC + Now Assist, CrowdStrike Falcon platform, Datadog Agent, Dynatrace OneAgent + Davis AI, Tanium, Moveworks, Atera, BigFix, ManageEngine.
- Analyst: Gartner EDR MQ (2024-2025), Forrester Observability Wave (2024), Gartner AI TRiSM Hype Cycle, Gartner Future of Endpoint Management.
- Incident post-mortems: SolarWinds SUNBURST, Kaseya VSA, 3CX, CrowdStrike July-2024, Samsung Copilot, Cursor IDE agent incidents.
- Standards: OpenTelemetry Collector, Anthropic Model Context Protocol, OpenAI function-calling.
- Customer review themes: G2, TrustRadius, Gartner Peer Insights.

---

## Governance & Sign-off

### Approvers

| Role | Name | Required? | Approval Criteria |
|---|---|---|---|
| Product Lead | — | Yes | Problem, goals, scope, capabilities, invariants, and domain flows accurately represent product strategy |
| Engineering Lead | — | Yes | Capabilities and invariants are implementable within architectural constraints; resource budgets achievable |
| Security Lead | — | Yes | Security invariants (INV-4, INV-6, INV-7, INV-8, INV-9, INV-11, INV-12) and threat mitigations are sufficient |
| SRE / Operations Lead | — | Yes | Fleet-grade operational safety (G4, DLF-UA-04) and offline posture (INV-5) are practical at customer scale |
| AI / ML Lead | — | Yes | AI action governance (INV-1, INV-2), deflection targets (G2), and AI tool detection scope (G3) are technically sound |
| Legal / Compliance | Yes | Yes | Regional opt-in / consent controls, audit retention, regulatory baseline (GDPR / SOC 2 / ISO 27001) are adequate |
| Design Lead | No | No | Employee UX expectations, notification posture, and consent flows are user-appropriate |
| PMO / Delivery | No | No | Capability set and structural decisions are decomposable into a realistic v1 release |

### Sign-off Log

| Role | Name | Date | Status |
|---|---|---|---|
| Product Lead | — | — | Pending |
| Engineering Lead | — | — | Pending |
| Security Lead | — | — | Pending |
| SRE / Operations Lead | — | — | Pending |
| AI / ML Lead | — | — | Pending |
| Legal / Compliance | — | — | Pending |
| Design Lead | — | — | Pending |
| PMO / Delivery | — | — | Pending |

---

## Revision History

- **2026-04-17 – v1.0 – Product Lead –** Initial PRD for the Unified Agent domain. Module consolidates Observability (metrics / logs / APM), IT Operations (asset / patch / compliance), and AI-native Employee Experience (Agent App / deflection / action governance) plus AI Tool Governance (strongest differentiator wedge) into a single modular agent across Endpoint / Server / Kubernetes profiles. Six goals (G1 Consolidation ≥ 40% RAM reduction, G2 Deflection ≥ 40% year-1, G3 AI Tool Governance ≥ 10 named tools, G4 Fleet Safety canary ≤ 5% blast radius, G5 Defense-in-Depth with TOTP + signed-everything + audit, G6 Time-to-Onboard ≤ 5 min interactive). Nine capabilities (C1 Modular Agent Runtime, C2 Device Identity & Lifecycle, C3 Observability Telemetry, C4 IT Operations, C5 Automation & Remote Execution, C6 AI-Native Employee Experience, C7 AI Tool Governance & Software Metering, C8 Fleet Management & Remote Configuration, C9 Security, Tamper Protection & Audit). Thirteen product invariants locking separate AI vs. IT governance tracks, structured allowlist, device + user identity composition, outbound-only networking, offline-first posture, sign-everything, TLS 1.2+ with CA pinning, privilege separation, on-demand Remote Assistance with consent, modular resource isolation, hardened settings not remotely changeable, audit everything, and canonical vocabulary. Four Tier-2 Domain Lifecycle Flows (DLF-UA-01 Device Lifecycle, DLF-UA-02 AI-Assisted Employee Support, DLF-UA-03 IT Operations & Automation Execution, DLF-UA-04 Fleet Control & Data Plane) with three nominated as Tier 1 platform golden flow candidates. Seven structural decisions resolved (visibility-only AI tool scope, DaemonSet-only K8s, bundled Remote Assistance, ≤ 5% canary blast radius, silent MDM co-existence, Tier 2 proactive notifications, balanced positioning). Ten deferrable decisions classified for epic / feature elaboration. Grounded in Discovery Brief findings (14 industry patterns, 10-opportunity competitive analysis) and Flow Validation Doc (10 critical + 4 secondary flows, 5 personas at full coverage, 12 gaps resolved or scoped). Ready to decompose via `/sage-pm:decompose apps/unified-agent/PRD.md`.
