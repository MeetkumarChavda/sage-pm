# Epic → Feature → User Story Breakdown

**Parent PRD:** PRD-UA-01 (Unified Agent)
**Purpose:** Validate the full decomposition hierarchy before creating individual documents.
**Status:** Draft — Pending Review
**App Code:** `UA`
**Last Updated:** 2026-04-17

---

## Capability-to-Epic Mapping

| PRD Capability | Epic(s) | Rationale |
|---|---|---|
| **C1 Modular Agent Runtime** | **EP-UA-01 Modular Agent Runtime & Pipeline** | Foundational runtime — supervisor, sub-agent lifecycle, resource isolation, data pipeline, offline buffer, CLI, Agent API, self-update are tightly coupled |
| **C2 Device Identity & Lifecycle** | **EP-UA-02 Device Installation & Identity** | Install, register, profile selection, re-link, decommission all share the identity model |
| **C3 Observability Telemetry** | **EP-UA-03 Metrics Collection**, **EP-UA-04 Log Collection**, **EP-UA-05 APM & Tracing** | Three distinct sub-agents with independent delivery paths, different sources, different integration models |
| **C4 IT Operations** | **EP-UA-06 Asset Discovery**, **EP-UA-07 Patch Management**, **EP-UA-08 Compliance Management** | Three distinct sub-agents with different actors, different lifecycles, independent shippability |
| **C5 Automation & Remote Execution** | **EP-UA-09 Automation Engine**, **EP-UA-10 Remote Assistance** | Different execution lifecycles (resident queued vs. on-demand spawn), different actors, different governance |
| **C6 AI-Native Employee Experience** | **EP-UA-11 Agent App Experience**, **EP-UA-12 AI Ticket Deflection & Action Execution** | UI shell (Tauri app, role-based sections, tray, notifications, personalization) vs. AI intelligence (chat, deflection, four-tier actions) |
| **C7 AI Tool Governance & Software Metering** | **EP-UA-13 Software Metering & AI Tool Governance** | Shared architectural privacy boundary and detection rule framework |
| **C8 Fleet Management & Remote Configuration** | **EP-UA-14 Configuration Model & Hot-Reload**, **EP-UA-15 Fleet Commands, Kill Switches & Upgrades** | Config model vs. ongoing fleet operations are distinct deliverables |
| **C9 Security, Tamper Protection & Audit** | **EP-UA-16 Tamper Protection & Audit Trail** | Distinct epic owns TOTP + audit + hardened-settings refusal; other security concerns embed in other epics |

**Total:** 16 epics, 87 features, 453 user stories.

---

## Design Principles Applied

- **Capability-based epics only** — No UI-surface epics. Agent App (EP-UA-11) is a capability area with its own features; not a UI layer catch-all.
- **Message trigger ownership** — Proactive AI notifications live in EP-UA-12. Patch notifications live in EP-UA-07. Remote Assistance session requests live in EP-UA-10.
- **Seed data over admin dependency** — Profile defaults and AI tool detection catalog ship seeded; fleet-pushed customization arrives later without blocking initial value.
- **Cross-cutting security embedded** — TLS, code signing, and credential storage embed in EP-UA-01 / EP-UA-02. Seven-layer AI defense embeds in EP-UA-12. EP-UA-16 owns distinct TOTP + audit + hardened-settings artifacts.
- **Dependency minimization** — EP-UA-01 and EP-UA-02 foundational; telemetry epics (UA-03/04/05) parallelizable; IT Ops epics sequence after UA-06 Asset; AI experience (UA-12) depends on UA-11 shell.

---

## Module Boundary Validation (Summary)

All 16 epics pass cohesion test. Two flagged as "could be standalone" — both resolved in PRD:

- **EP-UA-10 Remote Assistance** — bundled with Automation & Remote Execution per OD-S3; session entities are somewhat independent but on-demand execution pattern keeps it in module.
- **EP-UA-13 Software Metering & AI Tool Governance** — bundled per OD-S1 scope (visibility-only); privacy boundary architecturally tied to Core's privilege model; differentiator positioning served by co-location.

---

## Build Order (Dependency Phases)

| Phase | Epics | Exit Criteria |
|---|---|---|
| **1. Foundation** | EP-UA-01, EP-UA-02 | Agent installs, registers, heartbeats, local CLI works |
| **2. Control Plane** | EP-UA-14, EP-UA-16 (parallel) | Config lock semantics work; TOTP-protected uninstall works offline; audit flows |
| **3. Fleet Operations** | EP-UA-15 | Signed fleet commands; canary → rolling → full upgrade with auto-halt and auto-rollback |
| **4. Observability Pillar** | EP-UA-03, EP-UA-04, EP-UA-05 (sequenced UA-05 after UA-04) | Metrics + logs + traces flowing; trace-log correlation works |
| **5. IT Operations Pillar** | EP-UA-06 → EP-UA-07 + EP-UA-08 (parallel after UA-06) | Asset inventory feeds patch + compliance; CIS / HIPAA / PCI evaluations work |
| **6. Automation Engine** | EP-UA-09 | Runbook + package + schedule + custom-check execution with output sanitization |
| **7. Employee Experience** | EP-UA-11 → EP-UA-12 | Agent App runs with role-based sections; AI deflection with four-tier actions |
| **8. Differentiator Wedge** | EP-UA-13 | AI Tool Governance with named 10-tool detection, privacy boundary enforced |
| **9. On-Demand** | EP-UA-10 | Remote Assistance sessions with WebRTC, consent on Endpoints |

---

## EP-UA-01: Modular Agent Runtime & Pipeline

**PRD Capability:** C1 (Modular Agent Runtime)
**Outcome:** A thin core supervisor hosting independently-managed sub-agents with OS-level resource isolation, a single outbound data pipeline, offline resilience, and local admin interfaces.
**Dependencies:** None (foundational).

### FE-UA-01.1: Core Supervisor & Sub-Agent Lifecycle

*Foundational process-management behaviors — start, monitor, restart, disable sub-agents.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.1.01 | Register and start sub-agents per profile in dependency order | Agent Core |
| US-UA-01.1.02 | Monitor sub-agent heartbeats and mark unhealthy on missed beats | Agent Core |
| US-UA-01.1.03 | Restart failed sub-agent on exponential backoff schedule | Agent Core |
| US-UA-01.1.04 | Transition sub-agent to DISABLED after max retry exhaustion | Agent Core |
| US-UA-01.1.05 | Alert fleet management when sub-agent enters DISABLED state | Agent Core |
| US-UA-01.1.06 | Send graceful shutdown signal with configurable flush window | Agent Core |
| US-UA-01.1.07 | Accept remote re-enable command for a DISABLED sub-agent | Agent Core |

### FE-UA-01.2: Resource Budget Enforcement & Adaptive Throttling

*Per-sub-agent and global resource caps with OS-level isolation and endpoint adaptive behavior.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.2.01 | Apply per-sub-agent CPU and memory limits via cgroups on Linux | Agent Core |
| US-UA-01.2.02 | Apply per-sub-agent CPU and memory limits via Job Objects on Windows | Agent Core |
| US-UA-01.2.03 | Enforce global agent CPU, memory, and network caps | Agent Core |
| US-UA-01.2.04 | Throttle sub-agent approaching budget before OS-kill | Agent Core |
| US-UA-01.2.05 | Reduce collection intervals when host CPU > 80% for 30s | Agent Core |
| US-UA-01.2.06 | Further reduce intervals when host CPU > 90% | Agent Core |
| US-UA-01.2.07 | Restore normal intervals when host CPU < 70% for 60s | Agent Core |
| US-UA-01.2.08 | Apply priority-based throttling order (low first, critical last) | Agent Core |

### FE-UA-01.3: Telemetry Data Pipeline

*Single outbound pipeline with classification, batching, compression, and rate limiting.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.3.01 | Receive OTLP metrics, logs, traces from sub-agents via IPC | Agent Core |
| US-UA-01.3.02 | Receive JSON asset, compliance, fleet data from sub-agents | Agent Core |
| US-UA-01.3.03 | Classify telemetry by priority for bandwidth allocation | Agent Core |
| US-UA-01.3.04 | Batch telemetry within configurable size and interval thresholds | Agent Core |
| US-UA-01.3.05 | Compress batches with gzip (default) or zstd | Agent Core |
| US-UA-01.3.06 | Apply per-type and global bandwidth rate limits | Agent Core |
| US-UA-01.3.07 | Back off on SaaS 429/503 without dropping data | Agent Core |
| US-UA-01.3.08 | Ship over single outbound WebSocket with TLS | Agent Core |

### FE-UA-01.4: Offline Buffer & Replay

*Partitioned SQLite buffer with priority-based eviction and rate-limited replay.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.4.01 | Initialize partitioned SQLite buffer on startup with configured caps | Agent Core |
| US-UA-01.4.02 | Buffer telemetry to correct partition during disconnect | Agent Core |
| US-UA-01.4.03 | Evict oldest data within partition when partition full | Agent Core |
| US-UA-01.4.04 | Apply priority eviction (asset → traces → logs → metrics) at global cap | Agent Core |
| US-UA-01.4.05 | Detect reconnection and initiate FIFO replay per partition | Agent Core |
| US-UA-01.4.06 | Rate-limit replay to 2× normal throughput | Agent Core |
| US-UA-01.4.07 | Respect SaaS backpressure signals during replay | Agent Core |
| US-UA-01.4.08 | Detect SQLite corruption on startup and reset buffer with alert | Agent Core |

### FE-UA-01.5: Agent CLI

*Local administrative surface — primary management interface on Server and K8s profiles.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.5.01 | View agent status with module states, uptime, config version | IT Admin |
| US-UA-01.5.02 | List enabled modules with version and resource usage | IT Admin |
| US-UA-01.5.03 | Enable or disable a module respecting server locks | IT Admin |
| US-UA-01.5.04 | Show effective config merged from all sources with source labels | IT Admin |
| US-UA-01.5.05 | Set a local config value respecting server locks | IT Admin |
| US-UA-01.5.06 | View or tail agent logs filterable by module and severity | IT Admin |
| US-UA-01.5.07 | Restart entire agent or a specific module | IT Admin |
| US-UA-01.5.08 | Run self-diagnose verifying connectivity, module health, cert expiry | IT Admin |
| US-UA-01.5.09 | View execution history for runbooks, patches, packages | IT Admin |
| US-UA-01.5.10 | Output any command in JSON format via `--json` flag | IT Admin |

### FE-UA-01.6: Agent API (Localhost + Network Mode)

*Local REST API for third-party integration with opt-in network exposure.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.6.01 | Serve read endpoints for status, compliance, device info on localhost | Agent Core |
| US-UA-01.6.02 | Serve write endpoints (scan, metrics, events) requiring authorization | Agent Core |
| US-UA-01.6.03 | Refuse exposure of chat content, credentials, or employee personal data | Agent Core |
| US-UA-01.6.04 | Enforce per-mode rate limits (100/min localhost, 30/min network) | Agent Core |
| US-UA-01.6.05 | Enable network-mode binding only via fleet-side activation with API key | Agent Core |
| US-UA-01.6.06 | Apply optional IP allowlist for network-mode requests | Agent Core |

### FE-UA-01.7: Self-Update Coordination

*Signed binary updates with staged replacement and per-agent auto-rollback.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-01.7.01 | Receive upgrade command and download signed update package | Agent Core |
| US-UA-01.7.02 | Verify package signature before staging | Agent Core |
| US-UA-01.7.03 | Apply sub-agent update: stop, replace binary, verify checksum, start | Agent Core |
| US-UA-01.7.04 | Apply Core update via OS service manager restart flow | Agent Core |
| US-UA-01.7.05 | Auto-rollback to prior version on new-version startup failure | Agent Core |
| US-UA-01.7.06 | Report per-sub-agent and Core update outcome to SaaS | Agent Core |

---

## EP-UA-02: Device Installation & Identity

**PRD Capability:** C2 (Device Identity & Lifecycle)
**Outcome:** A device can be installed across all profiles and platforms, register with SaaS, maintain a hardware-bound identity through user switches and reimage, and decommission cleanly.
**Dependencies:** EP-UA-01 (Core service lifecycle + IPC). Decommission phase (FE-UA-02.6) depends on EP-UA-16 (TOTP validation).

### FE-UA-02.1: Multi-Platform Installation Packaging

*MSI / EXE / PKG / DEB / RPM / Helm installer packaging with legacy-agent detection.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.1.01 | Install via MSI with silent and interactive parameter passing | IT Admin |
| US-UA-02.1.02 | Install via PKG with pre/post scripts on macOS | IT Admin |
| US-UA-02.1.03 | Install via DEB through apt repository | IT Admin |
| US-UA-02.1.04 | Install via RPM through yum/dnf repository | IT Admin |
| US-UA-02.1.05 | Install via Helm chart deploying DaemonSet on Kubernetes | IT Admin |
| US-UA-02.1.06 | Provide EXE wrapper around MSI with interactive UI | Employee |
| US-UA-02.1.07 | Detect existing legacy obs/ITSM/security agent and warn | System |
| US-UA-02.1.08 | Create standard directory layout per OS during install | System |

### FE-UA-02.2: Installation Automation Tool Support

*Deployment automation integrations for enterprise rollouts.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.2.01 | Provide Ansible role/collection for agent deployment | IT Admin |
| US-UA-02.2.02 | Support GPO deployment via MSI transform file | IT Admin |
| US-UA-02.2.03 | Support SCCM/MECM package with detection rules | IT Admin |
| US-UA-02.2.04 | Support Intune Win32 app with configuration profile | IT Admin |
| US-UA-02.2.05 | Support Jamf PKG with pre/post-install scripts | IT Admin |
| US-UA-02.2.06 | Support Terraform provider for cloud VM bootstrap | IT Admin |

### FE-UA-02.3: Profile Selection & Module Defaults

*Profile choice at install, module presets, mid-lifecycle profile change.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.3.01 | Choose device profile at install (Endpoint / Server / Kubernetes) | IT Admin |
| US-UA-02.3.02 | Apply per-profile module defaults at first start | System |
| US-UA-02.3.03 | Override per-profile module selection at install via parameter | IT Admin |
| US-UA-02.3.04 | Change device profile mid-lifecycle via fleet command without reinstall | IT Admin |

### FE-UA-02.4: Device Registration & Identity

*Hardware-fingerprint-bound device identity with SaaS registration handshake.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.4.01 | Compute hardware fingerprint from motherboard serial + OS install ID (Windows) | System |
| US-UA-02.4.02 | Compute hardware fingerprint from Hardware UUID (macOS) | System |
| US-UA-02.4.03 | Compute hardware fingerprint from machine-id + DMI serial (Linux) | System |
| US-UA-02.4.04 | Register device with SaaS and receive Device Token | System |
| US-UA-02.4.05 | Receive and store TOTP shared secret in encrypted credential store | System |
| US-UA-02.4.06 | Authenticate Endpoint install with employee SSO credentials | Employee |
| US-UA-02.4.07 | Authenticate Server/K8s install with org access key | IT Admin |
| US-UA-02.4.08 | Persist Device Token across reboots and user switches | System |

### FE-UA-02.5: Re-link, Clone-Detection & Profile Change

*Identity transitions for reimage, hardware change, and VM clone scenarios.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.5.01 | Detect partial fingerprint match on reimaged device and offer re-link | System |
| US-UA-02.5.02 | Register VM clone as new device when fingerprint differs | System |
| US-UA-02.5.03 | Preserve historical SaaS data after re-link confirmation | SaaS Platform |
| US-UA-02.5.04 | Reject re-link attempt with unrelated fingerprint | System |

### FE-UA-02.6: Decommission & Cleanup

*TOTP-gated uninstall with full local cleanup and SaaS notification. Depends on EP-UA-16.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.6.01 | Validate TOTP token before proceeding with uninstall | Agent Core |
| US-UA-02.6.02 | Stop all sub-agents gracefully during uninstall | Agent Core |
| US-UA-02.6.03 | Flush remaining buffered data to SaaS on best-effort basis | Agent Core |
| US-UA-02.6.04 | Wipe Device Token, credentials, offline buffer, cached allowlist | Agent Core |
| US-UA-02.6.05 | Remove OS service registration and Agent App auto-start | Agent Core |
| US-UA-02.6.06 | Notify SaaS of decommission and mark device as decommissioned | Agent Core |
| US-UA-02.6.07 | Execute fleet-initiated decommission via signed command with TOTP | Agent Core |

### FE-UA-02.7: Post-Install Self-Verification

*Automated validation that install reached healthy steady state.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-02.7.01 | Verify Core started successfully | System |
| US-UA-02.7.02 | Verify all enabled sub-agents reached healthy state | System |
| US-UA-02.7.03 | Verify SaaS connection established and device registered | System |
| US-UA-02.7.04 | Verify first heartbeat and first telemetry data point shipped | System |
| US-UA-02.7.05 | Verify Agent App running on Endpoint profile | System |
| US-UA-02.7.06 | Report self-check results to SaaS fleet dashboard | System |

---

## EP-UA-03: Metrics Collection

**PRD Capability:** C3 (Observability Telemetry) — metrics slice
**Outcome:** System, process, container, and application metrics collected at profile-appropriate cadence and shipped via OTLP.
**Dependencies:** EP-UA-01 pipeline, EP-UA-14 config.

### FE-UA-03.1: System & Process Metrics Collection

*System-level and process-level metrics with profile-appropriate cadence.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-03.1.01 | Collect CPU, memory, disk, network, uptime at configured interval | Metrics Collector |
| US-UA-03.1.02 | Collect battery state on Endpoint profile | Metrics Collector |
| US-UA-03.1.03 | Collect load-average on Server profile | Metrics Collector |
| US-UA-03.1.04 | Collect top-N processes by CPU and memory | Metrics Collector |
| US-UA-03.1.05 | Collect metrics for user-configured monitored process list | Metrics Collector |
| US-UA-03.1.06 | Support all-processes mode on Server with filter expressions | Metrics Collector |

### FE-UA-03.2: Container Metrics (Docker / Podman / K8s)

*Auto-detecting container runtimes on Server and K8s profiles.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-03.2.01 | Auto-detect Docker daemon and collect container metrics | Metrics Collector |
| US-UA-03.2.02 | Auto-detect Podman and collect container metrics | Metrics Collector |
| US-UA-03.2.03 | Collect K8s container metrics via kubelet and cAdvisor | Metrics Collector |
| US-UA-03.2.04 | Tag container metrics with pod, namespace, cluster identity | Metrics Collector |

### FE-UA-03.3: Application Integrations & Prometheus Scraping

*Pluggable app integrations (DBs, web servers, MQs) and custom Prometheus endpoints.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-03.3.01 | Enable MySQL integration with query, connection, replication metrics | Metrics Collector |
| US-UA-03.3.02 | Enable PostgreSQL integration with equivalent coverage | Metrics Collector |
| US-UA-03.3.03 | Enable Nginx integration via status endpoint | Metrics Collector |
| US-UA-03.3.04 | Extend integration catalog via fleet-pushed configuration | Metrics Collector |
| US-UA-03.3.05 | Scrape metrics from Prometheus endpoints at configured interval | Metrics Collector |
| US-UA-03.3.06 | Handle integration target failure with exponential backoff | Metrics Collector |

### FE-UA-03.4: Metric Tagging & OTLP Emission

*Consistent tagging and OTLP pipeline emission.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-03.4.01 | Tag every metric with device_id, profile, org_id | Metrics Collector |
| US-UA-03.4.02 | Apply custom tags from agent configuration | Metrics Collector |
| US-UA-03.4.03 | Emit metrics in OTLP protobuf format through Core pipeline | Metrics Collector |

---

## EP-UA-04: Log Collection

**PRD Capability:** C3 (Observability Telemetry) — logs slice
**Outcome:** Logs collected from OS event sources, app log files, and container stdout/stderr; parsed, filtered, scrubbed, and shipped via OTLP.
**Dependencies:** EP-UA-01 pipeline, EP-UA-14 config.

### FE-UA-04.1: OS Event & Application Log Sources

*Windows Event Log, macOS unified log, Linux syslog / journald, and file tailing.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-04.1.01 | Tail Windows Event Log channels with level filtering | Log Collector |
| US-UA-04.1.02 | Tail macOS unified log via native APIs | Log Collector |
| US-UA-04.1.03 | Tail Linux syslog, journald, and auth.log | Log Collector |
| US-UA-04.1.04 | Tail configured application log files with wildcard paths | Log Collector |
| US-UA-04.1.05 | Tail Windows Security channel with event-ID allowlist | Log Collector |

### FE-UA-04.2: Container Log Collection

*Container log ingestion on Docker and Kubernetes.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-04.2.01 | Collect Docker container logs via daemon API | Log Collector |
| US-UA-04.2.02 | Collect K8s container logs from /var/log/containers | Log Collector |
| US-UA-04.2.03 | Tag container logs with pod, namespace, container metadata | Log Collector |

### FE-UA-04.3: Log Parsing & Multi-Format Support

*JSON, regex, syslog, multiline, and Windows Event XML parsing.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-04.3.01 | Parse JSON-formatted logs with auto-detection | Log Collector |
| US-UA-04.3.02 | Parse regex-defined log patterns from configuration | Log Collector |
| US-UA-04.3.03 | Parse syslog formats RFC 3164 and RFC 5424 | Log Collector |
| US-UA-04.3.04 | Handle multiline logs (Java stack traces, tracebacks) with pattern | Log Collector |
| US-UA-04.3.05 | Parse Windows Event XML natively | Log Collector |

### FE-UA-04.4: Filtering, Enrichment & Sensitive-Data Scrubbing

*Noise reduction and privacy protection before logs leave the device.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-04.4.01 | Apply include/exclude filters by level, source, or pattern | Log Collector |
| US-UA-04.4.02 | Enrich logs with device_id, tags, source metadata | Log Collector |
| US-UA-04.4.03 | Scrub configurable PII regex patterns before ship | Log Collector |
| US-UA-04.4.04 | Scrub secret patterns (API keys, AWS keys, private keys) | Log Collector |

### FE-UA-04.5: Position Tracking & Rate Limiting

*Restart-resilient tailing with rate limits and OTLP emission.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-04.5.01 | Track file offset in local registry surviving agent restart | Log Collector |
| US-UA-04.5.02 | Apply configurable rate limit with slow-tailing backpressure | Log Collector |
| US-UA-04.5.03 | Enforce max-line-length truncation for oversized entries | Log Collector |
| US-UA-04.5.04 | Emit logs in OTLP format through Core pipeline | Log Collector |

---

## EP-UA-05: APM & Tracing

**PRD Capability:** C3 (Observability Telemetry) — APM slice
**Outcome:** OTLP trace reception from instrumented applications with tail-based sampling, service-stats derivation, and trace-log correlation.
**Dependencies:** EP-UA-01 pipeline, EP-UA-04 Log Collection (for trace-log correlation).

### FE-UA-05.1: OTLP Trace Reception

*Local trace receiver bound to localhost only.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-05.1.01 | Listen on localhost:4317 for OTLP gRPC traces | APM Sub-Agent |
| US-UA-05.1.02 | Listen on localhost:4318 for OTLP HTTP traces | APM Sub-Agent |
| US-UA-05.1.03 | Reject traces arriving on non-localhost binds | APM Sub-Agent |
| US-UA-05.1.04 | Enforce max traces-per-second rate limit | APM Sub-Agent |

### FE-UA-05.2: Tail-Based Sampling

*Error-preserving sampling with per-service and per-endpoint rules.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-05.2.01 | Keep 100% of error traces | APM Sub-Agent |
| US-UA-05.2.02 | Sample success traces at configurable default rate | APM Sub-Agent |
| US-UA-05.2.03 | Apply per-service sampling rules | APM Sub-Agent |
| US-UA-05.2.04 | Apply per-endpoint sampling rules (e.g., 0% for /health) | APM Sub-Agent |

### FE-UA-05.3: Service Statistics Derivation

*Local stats computation emitted as metrics.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-05.3.01 | Compute request rate per service from incoming traces | APM Sub-Agent |
| US-UA-05.3.02 | Compute error rate per service | APM Sub-Agent |
| US-UA-05.3.03 | Compute latency percentiles per service | APM Sub-Agent |
| US-UA-05.3.04 | Emit computed stats as metrics through Core pipeline | APM Sub-Agent |

### FE-UA-05.4: Context Enrichment & Trace-Log Correlation

*Infrastructure context on spans and correlation with logs.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-05.4.01 | Add device_id, host tags, infrastructure metadata to spans | APM Sub-Agent |
| US-UA-05.4.02 | Correlate trace IDs with log collector entries sharing trace | APM Sub-Agent |
| US-UA-05.4.03 | Forward enriched traces through Core pipeline | APM Sub-Agent |

---

## EP-UA-06: Asset Discovery

**PRD Capability:** C4 (IT Operations) — asset inventory slice
**Outcome:** Hardware, software, services, certificates, and network assets discovered with pattern-based application detection and differential sync.
**Dependencies:** EP-UA-01 pipeline, EP-UA-14 config. Feeds EP-UA-07 Patch and EP-UA-08 Compliance.

### FE-UA-06.1: Hardware, OS & Network Inventory

*Hardware specifications and network identity.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-06.1.01 | Collect CPU, RAM, disk, GPU specifications | Asset Discovery |
| US-UA-06.1.02 | Collect BIOS, serial numbers, motherboard info | Asset Discovery |
| US-UA-06.1.03 | Collect peripherals (printers, USB, monitors) on Endpoints | Asset Discovery |
| US-UA-06.1.04 | Collect OS version, build, edition, architecture, locale | Asset Discovery |
| US-UA-06.1.05 | Collect kernel version and applied patches on Server | Asset Discovery |
| US-UA-06.1.06 | Collect IP, MAC, hostname, domain membership | Asset Discovery |
| US-UA-06.1.07 | Collect WiFi SSID on Endpoints | Asset Discovery |
| US-UA-06.1.08 | Collect pod IPs, services, ingress on K8s DaemonSet | Asset Discovery |

### FE-UA-06.2: Software, Services & Certificates Inventory

*Application, service, user, and certificate enumeration across platforms.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-06.2.01 | Enumerate installed apps via Registry and WMI on Windows | Asset Discovery |
| US-UA-06.2.02 | Enumerate installed apps via system_profiler on macOS | Asset Discovery |
| US-UA-06.2.03 | Enumerate packages via dpkg, rpm, snap, flatpak on Linux | Asset Discovery |
| US-UA-06.2.04 | Enumerate running services with status | Asset Discovery |
| US-UA-06.2.05 | Enumerate local user accounts and group membership | Asset Discovery |
| US-UA-06.2.06 | Enumerate installed certificates with expiry dates | Asset Discovery |
| US-UA-06.2.07 | Enumerate TLS secrets on K8s with expiry | Asset Discovery |

### FE-UA-06.3: Pattern-Based Application Detection

*ServiceNow-style rule-based application fingerprinting.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-06.3.01 | Detect application by process, service, port, file indicators | Asset Discovery |
| US-UA-06.3.02 | Collect version output from predefined version command | Asset Discovery |
| US-UA-06.3.03 | Collect configuration from predefined config file path | Asset Discovery |
| US-UA-06.3.04 | Push custom patterns from fleet management without agent update | Asset Discovery |

### FE-UA-06.4: Differential Sync & Snapshot

*Hash-based delta detection to minimize bandwidth and ingest cost.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-06.4.01 | Perform full scan on first run and ship complete inventory | Asset Discovery |
| US-UA-06.4.02 | Compute per-category hash and store local snapshot | Asset Discovery |
| US-UA-06.4.03 | Ship only added / removed / updated items on subsequent scans | Asset Discovery |
| US-UA-06.4.04 | Trigger on-demand full scan from fleet management | Asset Discovery |

### FE-UA-06.5: Scheduled Scanning

*Recurring scan cadence with throttle respect.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-06.5.01 | Run scheduled full scan at configured interval (default 6h) | Asset Discovery |
| US-UA-06.5.02 | Adjust scan frequency per fleet configuration | Asset Discovery |
| US-UA-06.5.03 | Pause scans during adaptive-throttling on Endpoint | Asset Discovery |

---

## EP-UA-07: Patch Management

**PRD Capability:** C4 (IT Operations) — patch slice
**Outcome:** Missing-patch detection, policy-driven deployment, integrity verification, snapshot + rollback, endpoint deferral, server maintenance windows, and application catalog delivery.
**Dependencies:** EP-UA-06 Asset Discovery (for installed-version detection), EP-UA-01 pipeline.

### FE-UA-07.1: Patch Scan & Catalog Comparison

*Missing-patch detection against WSUS, repositories, and SaaS catalog.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.1.01 | Scan installed versions against Windows patch catalog | Patch Management |
| US-UA-07.1.02 | Scan against WSUS server when configured | Patch Management |
| US-UA-07.1.03 | Scan against Linux package repositories | Patch Management |
| US-UA-07.1.04 | Scan against application package catalog from SaaS | Patch Management |
| US-UA-07.1.05 | Report missing-patch delta to SaaS | Patch Management |

### FE-UA-07.2: Download & Integrity Verification

*Priority-sourced download with resumption and hash verification.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.2.01 | Download from priority sources (cache → Remote Collector → SaaS) | Patch Management |
| US-UA-07.2.02 | Resume interrupted downloads | Patch Management |
| US-UA-07.2.03 | Apply bandwidth rate limit to patch downloads | Patch Management |
| US-UA-07.2.04 | Verify patch integrity via hash before install | Patch Management |

### FE-UA-07.3: Install, Snapshot & Rollback

*Pre-install snapshot, install execution, post-verify, and auto-rollback.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.3.01 | Create pre-install system restore point | Patch Management |
| US-UA-07.3.02 | Execute OS-native install mechanism for patch | Patch Management |
| US-UA-07.3.03 | Stream live status (downloading → installing → rebooting → verifying) | Patch Management |
| US-UA-07.3.04 | Run post-install verification checks | Patch Management |
| US-UA-07.3.05 | Auto-rollback to snapshot on install failure | Patch Management |
| US-UA-07.3.06 | Alert fleet when snapshot restore itself fails | Patch Management |

### FE-UA-07.4: Endpoint Employee Deferral

*Employee notification and controlled deferral with deadline enforcement.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.4.01 | Notify employee via Agent App when patches ready | Patch Management |
| US-UA-07.4.02 | Allow employee to defer up to max count / days | Employee |
| US-UA-07.4.03 | Enforce install past deferral deadline | Patch Management |
| US-UA-07.4.04 | Coordinate reboot timing with logged-in employee | Patch Management |

### FE-UA-07.5: Server Maintenance Window & Pre/Post Scripts

*Maintenance-window-gated execution with drain and verify scripts.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.5.01 | Hold patch execution until configured maintenance window | Patch Management |
| US-UA-07.5.02 | Run pre-install script (drain connections, quiesce services) | Patch Management |
| US-UA-07.5.03 | Run post-install script (verify service health) | Patch Management |
| US-UA-07.5.04 | Rollback when post-install health check fails | Patch Management |

### FE-UA-07.6: Application Catalog Package Deployment

*Software catalog delivery using the patch pipeline.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-07.6.01 | Accept application package from SaaS catalog | Patch Management |
| US-UA-07.6.02 | Verify package signature and hash | Patch Management |
| US-UA-07.6.03 | Install application and report status | Patch Management |

---

## EP-UA-08: Compliance Management

**PRD Capability:** C4 (IT Operations) — compliance slice
**Outcome:** Evaluation of devices against CIS / HIPAA / PCI / custom policies with tiered remediation, continuous critical-check monitoring, and detailed reporting.
**Dependencies:** EP-UA-06 Asset Discovery (for software policy checks), EP-UA-01 pipeline.

### FE-UA-08.1: Policy Catalog & Evaluation Engine

*Policy loading and per-category check evaluation.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-08.1.01 | Load policy definition from SaaS (CIS, HIPAA, PCI, custom) | Compliance |
| US-UA-08.1.02 | Evaluate OS hardening checks (firewall, screen lock, password policy) | Compliance |
| US-UA-08.1.03 | Evaluate encryption checks (BitLocker, FileVault, LUKS) | Compliance |
| US-UA-08.1.04 | Evaluate software policy checks (required/prohibited, AV active) | Compliance |
| US-UA-08.1.05 | Evaluate network security checks (open ports, unauthorized listening) | Compliance |
| US-UA-08.1.06 | Evaluate user account checks (unauthorized admins, guest disabled) | Compliance |
| US-UA-08.1.07 | Evaluate configuration checks (registry keys, system settings) | Compliance |

### FE-UA-08.2: Tiered Remediation

*Policy-driven Safe / Moderate / High remediation behavior.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-08.2.01 | Auto-fix Safe-tier violation with log entry | Compliance |
| US-UA-08.2.02 | Fix Moderate-tier violation and emit employee notification | Compliance |
| US-UA-08.2.03 | Report High-tier violation without modifying system | Compliance |
| US-UA-08.2.04 | Queue remediate-with-approval request for IT consent | Compliance |

### FE-UA-08.3: Continuous Critical-Check Monitoring

*Real-time monitoring for critical compliance state.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-08.3.01 | Monitor firewall state transitions in real time | Compliance |
| US-UA-08.3.02 | Monitor file integrity for critical paths | Compliance |
| US-UA-08.3.03 | Fire immediate alert on critical-check failure | Compliance |

### FE-UA-08.4: Scheduled & On-Demand Scans

*Full scans at cadence with fleet-triggered on-demand path.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-08.4.01 | Run full compliance scan daily at configurable time | Compliance |
| US-UA-08.4.02 | Accept on-demand scan trigger from fleet management | Compliance |
| US-UA-08.4.03 | Pause non-critical scans under resource pressure | Compliance |

### FE-UA-08.5: Compliance Reporting

*Report emission including K8s-limited mode.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-08.5.01 | Emit compliance report with pass/fail per check | Compliance |
| US-UA-08.5.02 | Include expected vs. actual values for failed checks | Compliance |
| US-UA-08.5.03 | Record remediation action taken per violation | Compliance |
| US-UA-08.5.04 | Emit K8s pod security and image policy results (limited profile) | Compliance |

---

## EP-UA-09: Automation Engine

**PRD Capability:** C5 (Automation & Remote Execution) — automation slice
**Outcome:** Runbook execution, signed package deployment, offline-capable scheduler, custom monitoring scripts, and comprehensive execution history with output sanitization.
**Dependencies:** EP-UA-01 runtime, EP-UA-15 signed commands, EP-UA-16 output sanitization.

### FE-UA-09.1: Runbook Execution

*Multi-step runbook state machine with rollback strategies.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.1.01 | Receive signed runbook from SaaS via fleet command | Automation Engine |
| US-UA-09.1.02 | Validate signature, nonce, timestamp before execution | Automation Engine |
| US-UA-09.1.03 | Queue runbook respecting max_concurrent_tasks | Automation Engine |
| US-UA-09.1.04 | Execute steps sequentially with live status per step | Automation Engine |
| US-UA-09.1.05 | Apply per-step on_failure behavior (rollback / stop / continue) | Automation Engine |
| US-UA-09.1.06 | Execute rollback actions in reverse order on failure | Automation Engine |
| US-UA-09.1.07 | Record runbook version in execution history | Automation Engine |

### FE-UA-09.2: Step Type Execution

*Concrete step types available within runbooks and packages.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.2.01 | Execute PowerShell, Bash, Batch, Python scripts | Automation Engine |
| US-UA-09.2.02 | Install MSI, DEB, RPM packages | Automation Engine |
| US-UA-09.2.03 | Restart a system service by name | Automation Engine |
| US-UA-09.2.04 | Modify configuration files (key-value, line replacement) | Automation Engine |
| US-UA-09.2.05 | Copy, move, or delete files and directories | Automation Engine |
| US-UA-09.2.06 | Read, write, or delete Windows registry keys | Automation Engine |
| US-UA-09.2.07 | Wait and verify service running, port listening, HTTP response | Automation Engine |

### FE-UA-09.3: Signed Package Deployment

*Standalone package deployment using shared execution machinery.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.3.01 | Download package from priority sources | Automation Engine |
| US-UA-09.3.02 | Verify package signature with org verification key | Automation Engine |
| US-UA-09.3.03 | Verify package hash (SHA-256) | Automation Engine |
| US-UA-09.3.04 | Extract archive and read manifest for entry point | Automation Engine |
| US-UA-09.3.05 | Execute entry point with configured interpreter | Automation Engine |
| US-UA-09.3.06 | Capture stdout/stderr up to max output size | Automation Engine |

### FE-UA-09.4: Local Scheduler

*Offline-capable cron scheduler with missed-task policy.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.4.01 | Persist scheduled task definitions locally | Automation Engine |
| US-UA-09.4.02 | Execute scheduled tasks on cron-compatible schedule | Automation Engine |
| US-UA-09.4.03 | Continue execution during SaaS disconnection | Automation Engine |
| US-UA-09.4.04 | Apply missed-execution policy (run_on_next_start / skip) | Automation Engine |
| US-UA-09.4.05 | Replace local schedule set atomically on fleet push | Automation Engine |

### FE-UA-09.5: Custom Monitoring Scripts

*Extensible check framework emitting telemetry.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.5.01 | Run custom check script at configured interval | Automation Engine |
| US-UA-09.5.02 | Parse pipe-delimited metric output | Automation Engine |
| US-UA-09.5.03 | Parse JSON event output | Automation Engine |
| US-UA-09.5.04 | Treat exit code as service check (0=OK, 1=Warn, 2=Crit) | Automation Engine |
| US-UA-09.5.05 | Report script timeout as failed service check | Automation Engine |
| US-UA-09.5.06 | Override local scripts with fleet-pushed ones by ID | Automation Engine |

### FE-UA-09.6: Execution History & Output Sanitization

*Retention and secret redaction before ship.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-09.6.01 | Retain local execution history for 30 days (configurable) | Automation Engine |
| US-UA-09.6.02 | Sanitize stdout/stderr for secret patterns before shipping | Automation Engine |
| US-UA-09.6.03 | Redact matched patterns with [REDACTED] marker | Automation Engine |
| US-UA-09.6.04 | Ship execution events through Core pipeline | Automation Engine |
| US-UA-09.6.05 | Allow custom sanitization patterns from fleet config | Automation Engine |

---

## EP-UA-10: Remote Assistance

**PRD Capability:** C5 (Automation & Remote Execution) — remote assistance slice
**Outcome:** On-demand WebRTC-based Remote Assistance sessions with mandatory employee consent on Endpoints, optional server unattended access, and session recording per policy.
**Dependencies:** EP-UA-01 on-demand spawn, EP-UA-11 Agent App consent UI.

### FE-UA-10.1: Session Initiation & Consent

*Request receipt, employee consent on Endpoint, unattended policy on Server.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-10.1.01 | Receive session request from SaaS with session_token | Remote Assistance |
| US-UA-10.1.02 | Present consent prompt in Agent App on Endpoint | Employee |
| US-UA-10.1.03 | Reject session if employee denies or timeout expires | Employee |
| US-UA-10.1.04 | Apply configured unattended-access policy on Server profile | Remote Assistance |
| US-UA-10.1.05 | Respect Remote Assistance kill switch at fleet/group/device scope | Remote Assistance |

### FE-UA-10.2: On-Demand Spawn & Cleanup

*Non-resident binary model ensuring zero cost outside sessions.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-10.2.01 | Spawn Remote Assistance binary on-demand from Core | Agent Core |
| US-UA-10.2.02 | Exit binary cleanly when session ends | Remote Assistance |
| US-UA-10.2.03 | Ensure zero resource usage outside active sessions | Agent Core |

### FE-UA-10.3: WebRTC Session Execution

*Screen share, remote control, file transfer, and text chat over WebRTC.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-10.3.01 | Establish WebRTC peer connection via TURN/STUN relay | Remote Assistance |
| US-UA-10.3.02 | Support view-only screen share | Remote Assistance |
| US-UA-10.3.03 | Support remote control with employee-override capability | Remote Assistance |
| US-UA-10.3.04 | Support bidirectional file transfer with size/type limits | Remote Assistance |
| US-UA-10.3.05 | Support in-session text chat | Remote Assistance |

### FE-UA-10.4: Employee Session Controls

*Pause, revoke, end, and privacy mode during active session.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-10.4.01 | Pause screen share temporarily blacking out | Employee |
| US-UA-10.4.02 | Revoke remote control taking back mouse and keyboard | Employee |
| US-UA-10.4.03 | End session immediately at any time | Employee |
| US-UA-10.4.04 | Toggle privacy mode hiding notifications during session | Employee |

### FE-UA-10.5: Session Recording & Audit

*Optional recording, timeout, and audit event emission.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-10.5.01 | Record session when policy mandates | Remote Assistance |
| US-UA-10.5.02 | Refuse session start when mandatory recording unavailable | Remote Assistance |
| US-UA-10.5.03 | Store recording reference with session metadata in SaaS | Remote Assistance |
| US-UA-10.5.04 | Enforce session max-duration timeout (default 2h) | Remote Assistance |
| US-UA-10.5.05 | Emit session audit event with consent status and outcome | Remote Assistance |

---

## EP-UA-11: Agent App Experience

**PRD Capability:** C6 (AI-Native Employee Experience) — UI shell slice
**Outcome:** Tauri-based Agent App running in the user session with role-based sections, native OS notifications, personalization, and offline degraded-mode behavior.
**Dependencies:** EP-UA-01 IPC.

### FE-UA-11.1: Tauri App Shell & System Tray

*Tauri application, tray icon, IPC with Core.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-11.1.01 | Auto-start Agent App with user login | Agent App |
| US-UA-11.1.02 | Show tray icon with status color (green / yellow / red) | Agent App |
| US-UA-11.1.03 | Display tray hover/click menu with quick actions | Agent App |
| US-UA-11.1.04 | Render Tauri window as Rust backend + web frontend | Agent App |
| US-UA-11.1.05 | Establish IPC with Core via named pipe or unix socket | Agent App |

### FE-UA-11.2: Role-Based Sections

*Dashboard, Chat, Notifications, Settings, Logs, Activity with role gating.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-11.2.01 | Render Dashboard with agent status, module health, device info | Agent App |
| US-UA-11.2.02 | Render Chat section when AI module enabled | Agent App |
| US-UA-11.2.03 | Render Notifications section with alerts and ticket updates | Agent App |
| US-UA-11.2.04 | Render Settings section with role-based admin gating | Agent App |
| US-UA-11.2.05 | Render Logs section filterable by module (admin only) | Agent App |
| US-UA-11.2.06 | Render Activity section with runbook/patch/package history (admin only) | Agent App |
| US-UA-11.2.07 | Determine role from local admin status or SaaS-pushed role | Agent App |

### FE-UA-11.3: Native OS Notifications

*Cross-platform notification delivery respecting OS behavior.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-11.3.01 | Deliver notification via Windows toast | Agent App |
| US-UA-11.3.02 | Deliver notification via macOS notification center | Agent App |
| US-UA-11.3.03 | Deliver notification via Linux desktop notification | Agent App |
| US-UA-11.3.04 | Respect OS Do-Not-Disturb and Focus mode | Agent App |
| US-UA-11.3.05 | Enforce fleet-configurable max notifications per hour | Agent App |
| US-UA-11.3.06 | Categorize notifications (Critical / Normal / Low) with priority behavior | Agent App |

### FE-UA-11.4: Personalization & Optional SaaS Sync

*Per-user preferences with opt-in sync.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-11.4.01 | Save per-user notification preferences locally | Employee |
| US-UA-11.4.02 | Save chat preferences (language, quick actions) locally | Employee |
| US-UA-11.4.03 | Save DND schedule and quiet hours locally | Employee |
| US-UA-11.4.04 | Opt in to SaaS sync of preferences across machines | Employee |
| US-UA-11.4.05 | Restore synced preferences on new machine when opted in | Agent App |

### FE-UA-11.5: Offline Degraded-Mode Experience

*Behavior when Core is disconnected from SaaS.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-11.5.01 | Show "Offline — reconnecting…" status in Agent App | Agent App |
| US-UA-11.5.02 | Disable Chat section gracefully when Core disconnected | Agent App |
| US-UA-11.5.03 | Keep Dashboard, Notifications, Logs, Activity functional offline | Agent App |
| US-UA-11.5.04 | Continue showing cached device status in Dashboard | Agent App |
| US-UA-11.5.05 | Queue employee feedback for later shipping on reconnect | Agent App |

---

## EP-UA-12: AI Ticket Deflection & Action Execution

**PRD Capability:** C6 (AI-Native Employee Experience) — AI intelligence slice
**Outcome:** Device-context-rich ticket deflection with four-tier AI action model, seven-layer AI action defense, proactive detection, and trending-issue feed.
**Dependencies:** EP-UA-11 Chat section, EP-UA-14 allowlist config, EP-UA-16 audit.

### FE-UA-12.1: Device Context Assembly

*Context snapshot composition for AI decisions.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.1.01 | Assemble device context snapshot from device context cache | Agent Core |
| US-UA-12.1.02 | Combine device_id and user_id identities in context | Agent Core |
| US-UA-12.1.03 | Ship context snapshot to SaaS AI on chat initiation | Agent App |
| US-UA-12.1.04 | Update context cache with fresh telemetry on-demand | Agent Core |
| US-UA-12.1.05 | Prevent context leakage across user sessions | Agent Core |

### FE-UA-12.2: Chat Session & Intent Capture

*Employee chat WebSocket and conversation UX.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.2.01 | Open employee-authenticated WebSocket session to SaaS | Agent App |
| US-UA-12.2.02 | Capture employee intent from chat text or quick action | Employee |
| US-UA-12.2.03 | Display multi-turn conversation with context | Agent App |
| US-UA-12.2.04 | Show action execution progress in real time | Agent App |
| US-UA-12.2.05 | Prompt for resolution feedback after AI response | Agent App |

### FE-UA-12.3: Four-Tier AI Action Execution

*Tier 0-3 handling with consent gates and denial UX.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.3.01 | Handle Tier 0 info-only query against device context cache | Agent Core |
| US-UA-12.3.02 | Handle Tier 1 safe self-service action auto-executed | Agent Core |
| US-UA-12.3.03 | Handle Tier 2 elevated action with on-screen employee consent | Employee |
| US-UA-12.3.04 | Handle Tier 3 IT-approved action via ITSM approval workflow | IT Admin |
| US-UA-12.3.05 | Report action outcome back to employee in chat | Agent App |
| US-UA-12.3.06 | Allow employee to decline Tier 2 action gracefully | Employee |

### FE-UA-12.4: AI Action Defense (7-Layer)

*Structured allowlist, signature, rate limits, circuit breaker, privilege separation.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.4.01 | Verify AI action signature with embedded verification key | Agent Core |
| US-UA-12.4.02 | Verify nonce and timestamp for replay protection | Agent Core |
| US-UA-12.4.03 | Check action against cached signed allowlist | Agent Core |
| US-UA-12.4.04 | Enforce per-minute and per-hour rate limits | Agent Core |
| US-UA-12.4.05 | Trip circuit breaker after 3 consecutive failures | Agent Core |
| US-UA-12.4.06 | Execute action at minimum required privilege | Agent Core |
| US-UA-12.4.07 | Ship full audit trail of action with session ID | Agent Core |
| US-UA-12.4.08 | Refresh cached allowlist at configured interval | Agent Core |
| US-UA-12.4.09 | Reject all Tier 1+ actions when AI kill switch active | Agent Core |

### FE-UA-12.5: Ticket Deflection Flow

*Local diagnosis → auto-fix → cloud KB → escalation with sanction context.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.5.01 | Attempt local Tier 1 resolution from allowlist | Agent Core |
| US-UA-12.5.02 | Request cloud knowledge base search when local fails | SaaS Platform |
| US-UA-12.5.03 | Propose Tier 2 resolution with employee confirm | Agent App |
| US-UA-12.5.04 | Escalate to ticket with sanction context auto-attached | Agent Core |
| US-UA-12.5.05 | Log every deflection outcome (resolved / unresolved / abandoned) | Agent Core |

### FE-UA-12.6: Proactive Detection & Trending-Issue Feed

*Proactive notifications classified as Tier 2 and cross-org trending signal.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-12.6.01 | Detect recurring issue patterns on device | Agent Core |
| US-UA-12.6.02 | Emit proactive notification with suggested fix | Agent App |
| US-UA-12.6.03 | Classify proactive action as Tier 2 consent-gated | Agent Core |
| US-UA-12.6.04 | Ship deflection telemetry to SaaS analytics | Agent Core |
| US-UA-12.6.05 | Receive trending-issue fleet alert for IT (never employees) | SaaS Platform |

---

## EP-UA-13: Software Metering & AI Tool Governance

**PRD Capability:** C7 (AI Tool Governance & Software Metering)
**Outcome:** Application usage tracking with a first-class AI tool monitoring surface covering the named 10-tool minimum, privacy-boundary-by-architecture, regional opt-in, and daily summary reporting.
**Dependencies:** EP-UA-01 pipeline, EP-UA-06 Asset Discovery (for enrichment — non-blocking).

### FE-UA-13.1: Process Lifecycle & Foreground Tracking

*OS-native process and active-window monitoring with reduced privileges.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.1.01 | Observe process creation / termination via ETW on Windows | Software Metering |
| US-UA-13.1.02 | Observe process events via Endpoint Security framework on macOS | Software Metering |
| US-UA-13.1.03 | Observe process lifecycle via /proc monitoring on Linux | Software Metering |
| US-UA-13.1.04 | Track foreground window via Win32 GetForegroundWindow polling (5s) | Software Metering |
| US-UA-13.1.05 | Track active app via NSWorkspace on macOS | Software Metering |
| US-UA-13.1.06 | Track active window via X11/Wayland on Linux desktop | Software Metering |

### FE-UA-13.2: Generic Application Usage Aggregation

*Daily aggregation with exclusion controls.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.2.01 | Aggregate launch count per app per user per day | Software Metering |
| US-UA-13.2.02 | Aggregate foreground time per app per user per day | Software Metering |
| US-UA-13.2.03 | Track last-launched and last-active timestamps | Software Metering |
| US-UA-13.2.04 | Apply fleet-managed process exclusion list | Software Metering |

### FE-UA-13.3: AI Tool Detection Rules & Catalog

*Named 10-tool minimum with fleet-extensible rules.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.3.01 | Detect Claude Code via process name and CLI binary | Software Metering |
| US-UA-13.3.02 | Detect GitHub Copilot via process and VSCode extension | Software Metering |
| US-UA-13.3.03 | Detect Cursor via process name | Software Metering |
| US-UA-13.3.04 | Detect Codex CLI via binary and process | Software Metering |
| US-UA-13.3.05 | Detect Cline via VSCode extension identifier | Software Metering |
| US-UA-13.3.06 | Detect Aider via CLI binary | Software Metering |
| US-UA-13.3.07 | Detect Continue, Replit Agent, Windsurf, JetBrains AI Assistant | Software Metering |
| US-UA-13.3.08 | Accept fleet-pushed detection rules for new tools without agent update | Software Metering |

### FE-UA-13.4: Privacy-Boundary Architecture

*Architectural prohibition on content access APIs.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.4.01 | Run Software Metering at reduced privilege with no content APIs | Software Metering |
| US-UA-13.4.02 | Refuse any request exposing prompt, response, or code content | Software Metering |
| US-UA-13.4.03 | Refuse any request exposing clipboard or screen content | Software Metering |
| US-UA-13.4.04 | Audit any privilege-escalation attempt against the boundary | Software Metering |

### FE-UA-13.5: Regional Opt-In & Consent

*Jurisdictional compliance controls.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.5.01 | Apply fleet-configured regional opt-in gate | Software Metering |
| US-UA-13.5.02 | Support per-jurisdiction enable / disable toggles | Software Metering |
| US-UA-13.5.03 | Emit employee transparency notice when local policy requires | Software Metering |

### FE-UA-13.6: Daily Summary Reporting

*Daily per-tool per-user JSON summaries via Core pipeline.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-13.6.01 | Emit daily per-tool per-user summary as JSON | Software Metering |
| US-UA-13.6.02 | Ship summary through Core pipeline as non-telemetry data | Software Metering |
| US-UA-13.6.03 | Apply profile default — Endpoint on, Server off | Software Metering |

---

## EP-UA-14: Configuration Model & Hot-Reload

**PRD Capability:** C8 (Fleet Management & Remote Configuration) — config model slice
**Outcome:** Three-source configuration merge with per-setting lock semantics, hot-reload where possible, and a tagging system for scoped fleet operations.
**Dependencies:** EP-UA-01 IPC, EP-UA-02 agent.yaml.

### FE-UA-14.1: Three-Source Configuration Merge

*SaaS > Agent App UI > local file > profile defaults precedence.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-14.1.01 | Load profile defaults from agent binary | Agent Core |
| US-UA-14.1.02 | Overlay config file (agent.yaml) with local values | Agent Core |
| US-UA-14.1.03 | Overlay Agent App UI local settings | Agent Core |
| US-UA-14.1.04 | Overlay SaaS-pushed settings per lock metadata | Agent Core |
| US-UA-14.1.05 | Validate merged config against schema before applying | Agent Core |
| US-UA-14.1.06 | Emit effective config with source attribution for CLI display | Agent Core |

### FE-UA-14.2: Lock Semantics & Per-Setting Metadata

*Server-locked, server-default, local-only semantics.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-14.2.01 | Honor server_locked setting — reject local override | Agent Core |
| US-UA-14.2.02 | Honor server_default setting — allow local override | Agent Core |
| US-UA-14.2.03 | Honor local_only setting — ignore server push for it | Agent Core |
| US-UA-14.2.04 | Preserve source and lock metadata per setting through reload | Agent Core |

### FE-UA-14.3: Hot-Reload Mechanism

*File watcher + delta application without restart where possible.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-14.3.01 | Watch agent.yaml for changes via file watcher | Agent Core |
| US-UA-14.3.02 | Apply delta from SaaS push immediately | Agent Core |
| US-UA-14.3.03 | Flag restart-required settings per schema | Agent Core |
| US-UA-14.3.04 | Restart affected sub-agent when restart flagged | Agent Core |
| US-UA-14.3.05 | Report per-sub-agent apply outcome to SaaS | Agent Core |

### FE-UA-14.4: Tagging System

*Auto + admin-defined + custom tags for scoped operations.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-14.4.01 | Auto-detect OS, architecture, hostname, domain, profile, agent version | Agent Core |
| US-UA-14.4.02 | Accept admin-defined tags pushed via fleet | Agent Core |
| US-UA-14.4.03 | Accept custom tags from agent config | Agent Core |
| US-UA-14.4.04 | Scope fleet operations by tag expression | SaaS Platform |

---

## EP-UA-15: Fleet Commands, Kill Switches & Upgrades

**PRD Capability:** C8 (Fleet Management & Remote Configuration) — fleet operations slice
**Outcome:** Signed fleet-command protocol, canary → rolling → full upgrade orchestration with auto-halt and auto-rollback, module-level updates, eight kill switches, and heartbeat reporting.
**Dependencies:** EP-UA-01 WebSocket, EP-UA-14 config, EP-UA-16 signature verification.

### FE-UA-15.1: Signed Fleet Command Protocol

*Signed command envelope with replay protection.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.1.01 | Receive fleet command over WebSocket with envelope fields | Agent Core |
| US-UA-15.1.02 | Verify signature with embedded verification key | Agent Core |
| US-UA-15.1.03 | Verify nonce and timestamp against replay window | Agent Core |
| US-UA-15.1.04 | Route command to appropriate handler | Agent Core |
| US-UA-15.1.05 | Emit command_response with per-handler status and details | Agent Core |

### FE-UA-15.2: Canary → Rolling → Full Upgrade Orchestration

*Ring-based rollout with health gates and auto-halt.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.2.01 | Apply canary batch rollout to configured % of fleet | SaaS Platform |
| US-UA-15.2.02 | Monitor canary batch health within bake period | SaaS Platform |
| US-UA-15.2.03 | Auto-halt rollout when error threshold breached | SaaS Platform |
| US-UA-15.2.04 | Proceed to rolling batches with health gate between | SaaS Platform |
| US-UA-15.2.05 | Proceed to full rollout when rolling batches healthy | SaaS Platform |
| US-UA-15.2.06 | Respect maintenance windows for upgrade application | SaaS Platform |

### FE-UA-15.3: Per-Agent Upgrade & Auto-Rollback

*Individual agent upgrade with verify and rollback.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.3.01 | Download and verify signed upgrade package per agent | Agent Core |
| US-UA-15.3.02 | Apply sub-agent upgrade (stop, replace, verify, start) | Agent Core |
| US-UA-15.3.03 | Apply Core upgrade via OS service manager restart | Agent Core |
| US-UA-15.3.04 | Rollback to prior version on startup failure | Agent Core |
| US-UA-15.3.05 | Report upgrade outcome with version and error detail | Agent Core |

### FE-UA-15.4: Module-Level Updates

*Subset update without full agent restart.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.4.01 | Apply module-only update without touching other sub-agents or Core | Agent Core |
| US-UA-15.4.02 | Verify integrity of new module binary | Agent Core |
| US-UA-15.4.03 | Report module-update outcome per module | Agent Core |

### FE-UA-15.5: Kill Switch Activation

*Eight kill switches at fleet / group / device scope.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.5.01 | Disable AI actions globally, per group, or per device | Agent Core |
| US-UA-15.5.02 | Disable Automation Engine globally, per group, or per device | Agent Core |
| US-UA-15.5.03 | Disable Remote Assistance globally, per group, or per device | Agent Core |
| US-UA-15.5.04 | Force data purge on a device via signed command | Agent Core |
| US-UA-15.5.05 | Force disconnect into isolated mode | Agent Core |
| US-UA-15.5.06 | Apply emergency config override bypassing locks where authorized | Agent Core |
| US-UA-15.5.07 | Revoke Device Token decommissioning the device | Agent Core |
| US-UA-15.5.08 | Activate quarantine mode (continue telemetry, stop outbound actions) | Agent Core |

### FE-UA-15.6: Heartbeat & Connection Health Reporting

*Per-agent health signal to fleet dashboard.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-15.6.01 | Emit heartbeat every 60s with version, modules, resources, connectivity | Agent Core |
| US-UA-15.6.02 | Report connection latency and uptime percentage | Agent Core |
| US-UA-15.6.03 | Report per-sub-agent version and status | Agent Core |
| US-UA-15.6.04 | Report active-task counts and pending-item counts | Agent Core |

---

## EP-UA-16: Tamper Protection & Audit Trail

**PRD Capability:** C9 (Security, Tamper Protection & Audit)
**Outcome:** Offline-capable TOTP tamper protection on security-critical operations, comprehensive audit trail with 7-day local retention, and INV-11 hardened-settings refusal.
**Dependencies:** EP-UA-01 credential store + pipeline, EP-UA-02 TOTP secret issuance at registration.

### FE-UA-16.1: TOTP Secret Provisioning & Rotation

*Secret lifecycle from registration through rotation.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.1.01 | Generate 160-bit TOTP shared secret on registration | SaaS Platform |
| US-UA-16.1.02 | Deliver secret to agent over TLS during registration | SaaS Platform |
| US-UA-16.1.03 | Store secret in encrypted credential store | Agent Core |
| US-UA-16.1.04 | Rotate secret via signed fleet command | Agent Core |
| US-UA-16.1.05 | Invalidate prior tokens after rotation | Agent Core |

### FE-UA-16.2: Offline-Capable TOTP Validation

*Local-only validation with 5-strike lockout.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.2.01 | Compute expected TOTP from secret and current time (HMAC-SHA-256, 30s, 6 digits) | Agent Core |
| US-UA-16.2.02 | Accept tokens from previous, current, next window (±1 tolerance) | Agent Core |
| US-UA-16.2.03 | Validate entirely locally without SaaS connectivity | Agent Core |
| US-UA-16.2.04 | Increment fail counter on mismatch | Agent Core |
| US-UA-16.2.05 | Enter 1h lockout after 5 failed attempts within 1h | Agent Core |
| US-UA-16.2.06 | Queue lockout alert for SaaS even when offline | Agent Core |

### FE-UA-16.3: Protected Operations Enforcement

*TOTP gate on security-critical operations.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.3.01 | Require TOTP for agent uninstall | Agent Core |
| US-UA-16.3.02 | Require TOTP for disabling a security module | Agent Core |
| US-UA-16.3.03 | Require TOTP for changing SaaS URL | Agent Core |
| US-UA-16.3.04 | Require TOTP for clearing agent data | Agent Core |
| US-UA-16.3.05 | Require TOTP for disabling tamper protection itself | Agent Core |
| US-UA-16.3.06 | Permit non-security setting changes without TOTP | Agent Core |

### FE-UA-16.4: Audit Event Catalog

*Defined event set covering security-relevant activity.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.4.01 | Log agent lifecycle events (start, stop, reason, initiator) | Agent Core |
| US-UA-16.4.02 | Log AI action executions and denials with full context | Agent Core |
| US-UA-16.4.03 | Log runbook, package, scheduled task, custom-check executions | Agent Core |
| US-UA-16.4.04 | Log Remote Assistance sessions with consent and recording reference | Agent Core |
| US-UA-16.4.05 | Log configuration changes with old / new values and pusher identity | Agent Core |
| US-UA-16.4.06 | Log authentication events including token refresh and failures | Agent Core |
| US-UA-16.4.07 | Log compliance scan summaries and remediation actions | Agent Core |
| US-UA-16.4.08 | Log patch operations including rollback events | Agent Core |
| US-UA-16.4.09 | Log TOTP token usage including lockouts | Agent Core |

### FE-UA-16.5: Audit Retention & Shipping

*Local retention and reliable SaaS shipping.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.5.01 | Retain audit events locally for minimum 7 days | Agent Core |
| US-UA-16.5.02 | Rotate local audit log to prevent disk exhaustion | Agent Core |
| US-UA-16.5.03 | Ship audit events through Core pipeline reliably | Agent Core |
| US-UA-16.5.04 | Preserve audit ordering at ingestion | Agent Core |

### FE-UA-16.6: Hardened Settings Refusal

*INV-11 enforcement — refuse remote change of specific settings.*

| Story ID | User Story | Actor |
|---|---|---|
| US-UA-16.6.01 | Refuse remote change of allowlist signature verification key | Agent Core |
| US-UA-16.6.02 | Refuse remote change of certificate pinning configuration | Agent Core |
| US-UA-16.6.03 | Refuse remote change of core binary integrity checks | Agent Core |
| US-UA-16.6.04 | Refuse remote change of audit logging enable-state | Agent Core |
| US-UA-16.6.05 | Alert fleet on any attempt to push hardened settings | Agent Core |

---

## Summary

| Metric | Count |
|---|---|
| Epics | 16 |
| Features | 87 |
| User Stories | 453 |
| Tier 2 Domain Flows (from PRD) | 4 |
| Tier 1 Golden Flow Candidates | 3 (DLF-UA-01, DLF-UA-02, DLF-UA-04) |

**Ready for elaboration.** Start with `/sage-pm:detail EP-UA-01` to elaborate the foundational runtime epic, then proceed per the build order above.
