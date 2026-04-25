# Elaboration Tracker — Unified Agent

**Last Updated:** 2026-04-17

## Summary

| Level | Total | Elaborated | Reviewed | Progress |
|-------|-------|------------|----------|----------|
| PRD | 1 | 1 | 0 | 100% |
| Epics | 16 | 0 | 0 | 0% |
| Features | 87 | 0 | 0 | 0% |
| Stories | 453 | 0 | 0 | 0% |

## Epic Progress

| Epic | Features | Stories (Elab/Total) | Progress |
|------|----------|---------------------|----------|
| EP-UA-01: Modular Agent Runtime & Pipeline | 0/7 | 0/50 | 0% |
| EP-UA-02: Device Installation & Identity | 0/7 | 0/42 | 0% |
| EP-UA-03: Metrics Collection | 0/4 | 0/19 | 0% |
| EP-UA-04: Log Collection | 0/5 | 0/21 | 0% |
| EP-UA-05: APM & Tracing | 0/4 | 0/15 | 0% |
| EP-UA-06: Asset Discovery | 0/5 | 0/26 | 0% |
| EP-UA-07: Patch Management | 0/6 | 0/26 | 0% |
| EP-UA-08: Compliance Management | 0/5 | 0/21 | 0% |
| EP-UA-09: Automation Engine | 0/6 | 0/36 | 0% |
| EP-UA-10: Remote Assistance | 0/5 | 0/22 | 0% |
| EP-UA-11: Agent App Experience | 0/5 | 0/28 | 0% |
| EP-UA-12: AI Ticket Deflection & Action Execution | 0/6 | 0/35 | 0% |
| EP-UA-13: Software Metering & AI Tool Governance | 0/6 | 0/28 | 0% |
| EP-UA-14: Configuration Model & Hot-Reload | 0/4 | 0/19 | 0% |
| EP-UA-15: Fleet Commands, Kill Switches & Upgrades | 0/6 | 0/30 | 0% |
| EP-UA-16: Tamper Protection & Audit Trail | 0/6 | 0/35 | 0% |

## Artifact Log

### PRD

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| PRD-UA-01 | Unified Agent | PRD | v1.0 | Elaborated | 2026-04-17 |

### EP-UA-01: Modular Agent Runtime & Pipeline

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-01 | Modular Agent Runtime & Pipeline | Epic | — | Pending | — |
| FE-UA-01.1 | Core Supervisor & Sub-Agent Lifecycle | Feature | — | Pending | — |
| US-UA-01.1.01 | Register and start sub-agents per profile in dependency order | Story | — | Pending | — |
| US-UA-01.1.02 | Monitor sub-agent heartbeats and mark unhealthy on missed beats | Story | — | Pending | — |
| US-UA-01.1.03 | Restart failed sub-agent on exponential backoff schedule | Story | — | Pending | — |
| US-UA-01.1.04 | Transition sub-agent to DISABLED after max retry exhaustion | Story | — | Pending | — |
| US-UA-01.1.05 | Alert fleet management when sub-agent enters DISABLED state | Story | — | Pending | — |
| US-UA-01.1.06 | Send graceful shutdown signal with configurable flush window | Story | — | Pending | — |
| US-UA-01.1.07 | Accept remote re-enable command for a DISABLED sub-agent | Story | — | Pending | — |
| FE-UA-01.2 | Resource Budget Enforcement & Adaptive Throttling | Feature | — | Pending | — |
| US-UA-01.2.01 | Apply per-sub-agent CPU and memory limits via cgroups on Linux | Story | — | Pending | — |
| US-UA-01.2.02 | Apply per-sub-agent CPU and memory limits via Job Objects on Windows | Story | — | Pending | — |
| US-UA-01.2.03 | Enforce global agent CPU, memory, and network caps | Story | — | Pending | — |
| US-UA-01.2.04 | Throttle sub-agent approaching budget before OS-kill | Story | — | Pending | — |
| US-UA-01.2.05 | Reduce collection intervals when host CPU > 80% for 30s | Story | — | Pending | — |
| US-UA-01.2.06 | Further reduce intervals when host CPU > 90% | Story | — | Pending | — |
| US-UA-01.2.07 | Restore normal intervals when host CPU < 70% for 60s | Story | — | Pending | — |
| US-UA-01.2.08 | Apply priority-based throttling order (low first, critical last) | Story | — | Pending | — |
| FE-UA-01.3 | Telemetry Data Pipeline | Feature | — | Pending | — |
| US-UA-01.3.01 | Receive OTLP metrics, logs, traces from sub-agents via IPC | Story | — | Pending | — |
| US-UA-01.3.02 | Receive JSON asset, compliance, fleet data from sub-agents | Story | — | Pending | — |
| US-UA-01.3.03 | Classify telemetry by priority for bandwidth allocation | Story | — | Pending | — |
| US-UA-01.3.04 | Batch telemetry within configurable size and interval thresholds | Story | — | Pending | — |
| US-UA-01.3.05 | Compress batches with gzip (default) or zstd | Story | — | Pending | — |
| US-UA-01.3.06 | Apply per-type and global bandwidth rate limits | Story | — | Pending | — |
| US-UA-01.3.07 | Back off on SaaS 429/503 without dropping data | Story | — | Pending | — |
| US-UA-01.3.08 | Ship over single outbound WebSocket with TLS | Story | — | Pending | — |
| FE-UA-01.4 | Offline Buffer & Replay | Feature | — | Pending | — |
| US-UA-01.4.01 | Initialize partitioned SQLite buffer on startup with configured caps | Story | — | Pending | — |
| US-UA-01.4.02 | Buffer telemetry to correct partition during disconnect | Story | — | Pending | — |
| US-UA-01.4.03 | Evict oldest data within partition when partition full | Story | — | Pending | — |
| US-UA-01.4.04 | Apply priority eviction (asset → traces → logs → metrics) at global cap | Story | — | Pending | — |
| US-UA-01.4.05 | Detect reconnection and initiate FIFO replay per partition | Story | — | Pending | — |
| US-UA-01.4.06 | Rate-limit replay to 2× normal throughput | Story | — | Pending | — |
| US-UA-01.4.07 | Respect SaaS backpressure signals during replay | Story | — | Pending | — |
| US-UA-01.4.08 | Detect SQLite corruption on startup and reset buffer with alert | Story | — | Pending | — |
| FE-UA-01.5 | Agent CLI | Feature | — | Pending | — |
| US-UA-01.5.01 | View agent status with module states, uptime, config version | Story | — | Pending | — |
| US-UA-01.5.02 | List enabled modules with version and resource usage | Story | — | Pending | — |
| US-UA-01.5.03 | Enable or disable a module respecting server locks | Story | — | Pending | — |
| US-UA-01.5.04 | Show effective config merged from all sources with source labels | Story | — | Pending | — |
| US-UA-01.5.05 | Set a local config value respecting server locks | Story | — | Pending | — |
| US-UA-01.5.06 | View or tail agent logs filterable by module and severity | Story | — | Pending | — |
| US-UA-01.5.07 | Restart entire agent or a specific module | Story | — | Pending | — |
| US-UA-01.5.08 | Run self-diagnose verifying connectivity, module health, cert expiry | Story | — | Pending | — |
| US-UA-01.5.09 | View execution history for runbooks, patches, packages | Story | — | Pending | — |
| US-UA-01.5.10 | Output any command in JSON format via `--json` flag | Story | — | Pending | — |
| FE-UA-01.6 | Agent API (Localhost + Network Mode) | Feature | — | Pending | — |
| US-UA-01.6.01 | Serve read endpoints for status, compliance, device info on localhost | Story | — | Pending | — |
| US-UA-01.6.02 | Serve write endpoints (scan, metrics, events) requiring authorization | Story | — | Pending | — |
| US-UA-01.6.03 | Refuse exposure of chat content, credentials, or employee personal data | Story | — | Pending | — |
| US-UA-01.6.04 | Enforce per-mode rate limits (100/min localhost, 30/min network) | Story | — | Pending | — |
| US-UA-01.6.05 | Enable network-mode binding only via fleet-side activation with API key | Story | — | Pending | — |
| US-UA-01.6.06 | Apply optional IP allowlist for network-mode requests | Story | — | Pending | — |
| FE-UA-01.7 | Self-Update Coordination | Feature | — | Pending | — |
| US-UA-01.7.01 | Receive upgrade command and download signed update package | Story | — | Pending | — |
| US-UA-01.7.02 | Verify package signature before staging | Story | — | Pending | — |
| US-UA-01.7.03 | Apply sub-agent update: stop, replace binary, verify checksum, start | Story | — | Pending | — |
| US-UA-01.7.04 | Apply Core update via OS service manager restart flow | Story | — | Pending | — |
| US-UA-01.7.05 | Auto-rollback to prior version on new-version startup failure | Story | — | Pending | — |
| US-UA-01.7.06 | Report per-sub-agent and Core update outcome to SaaS | Story | — | Pending | — |

### EP-UA-02: Device Installation & Identity

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-02 | Device Installation & Identity | Epic | — | Pending | — |
| FE-UA-02.1 | Multi-Platform Installation Packaging | Feature | — | Pending | — |
| US-UA-02.1.01 | Install via MSI with silent and interactive parameter passing | Story | — | Pending | — |
| US-UA-02.1.02 | Install via PKG with pre/post scripts on macOS | Story | — | Pending | — |
| US-UA-02.1.03 | Install via DEB through apt repository | Story | — | Pending | — |
| US-UA-02.1.04 | Install via RPM through yum/dnf repository | Story | — | Pending | — |
| US-UA-02.1.05 | Install via Helm chart deploying DaemonSet on Kubernetes | Story | — | Pending | — |
| US-UA-02.1.06 | Provide EXE wrapper around MSI with interactive UI | Story | — | Pending | — |
| US-UA-02.1.07 | Detect existing legacy obs/ITSM/security agent and warn | Story | — | Pending | — |
| US-UA-02.1.08 | Create standard directory layout per OS during install | Story | — | Pending | — |
| FE-UA-02.2 | Installation Automation Tool Support | Feature | — | Pending | — |
| US-UA-02.2.01 | Provide Ansible role/collection for agent deployment | Story | — | Pending | — |
| US-UA-02.2.02 | Support GPO deployment via MSI transform file | Story | — | Pending | — |
| US-UA-02.2.03 | Support SCCM/MECM package with detection rules | Story | — | Pending | — |
| US-UA-02.2.04 | Support Intune Win32 app with configuration profile | Story | — | Pending | — |
| US-UA-02.2.05 | Support Jamf PKG with pre/post-install scripts | Story | — | Pending | — |
| US-UA-02.2.06 | Support Terraform provider for cloud VM bootstrap | Story | — | Pending | — |
| FE-UA-02.3 | Profile Selection & Module Defaults | Feature | — | Pending | — |
| US-UA-02.3.01 | Choose device profile at install (Endpoint / Server / Kubernetes) | Story | — | Pending | — |
| US-UA-02.3.02 | Apply per-profile module defaults at first start | Story | — | Pending | — |
| US-UA-02.3.03 | Override per-profile module selection at install via parameter | Story | — | Pending | — |
| US-UA-02.3.04 | Change device profile mid-lifecycle via fleet command without reinstall | Story | — | Pending | — |
| FE-UA-02.4 | Device Registration & Identity | Feature | — | Pending | — |
| US-UA-02.4.01 | Compute hardware fingerprint from motherboard serial + OS install ID (Windows) | Story | — | Pending | — |
| US-UA-02.4.02 | Compute hardware fingerprint from Hardware UUID (macOS) | Story | — | Pending | — |
| US-UA-02.4.03 | Compute hardware fingerprint from machine-id + DMI serial (Linux) | Story | — | Pending | — |
| US-UA-02.4.04 | Register device with SaaS and receive Device Token | Story | — | Pending | — |
| US-UA-02.4.05 | Receive and store TOTP shared secret in encrypted credential store | Story | — | Pending | — |
| US-UA-02.4.06 | Authenticate Endpoint install with employee SSO credentials | Story | — | Pending | — |
| US-UA-02.4.07 | Authenticate Server/K8s install with org access key | Story | — | Pending | — |
| US-UA-02.4.08 | Persist Device Token across reboots and user switches | Story | — | Pending | — |
| FE-UA-02.5 | Re-link, Clone-Detection & Profile Change | Feature | — | Pending | — |
| US-UA-02.5.01 | Detect partial fingerprint match on reimaged device and offer re-link | Story | — | Pending | — |
| US-UA-02.5.02 | Register VM clone as new device when fingerprint differs | Story | — | Pending | — |
| US-UA-02.5.03 | Preserve historical SaaS data after re-link confirmation | Story | — | Pending | — |
| US-UA-02.5.04 | Reject re-link attempt with unrelated fingerprint | Story | — | Pending | — |
| FE-UA-02.6 | Decommission & Cleanup | Feature | — | Pending | — |
| US-UA-02.6.01 | Validate TOTP token before proceeding with uninstall | Story | — | Pending | — |
| US-UA-02.6.02 | Stop all sub-agents gracefully during uninstall | Story | — | Pending | — |
| US-UA-02.6.03 | Flush remaining buffered data to SaaS on best-effort basis | Story | — | Pending | — |
| US-UA-02.6.04 | Wipe Device Token, credentials, offline buffer, cached allowlist | Story | — | Pending | — |
| US-UA-02.6.05 | Remove OS service registration and Agent App auto-start | Story | — | Pending | — |
| US-UA-02.6.06 | Notify SaaS of decommission and mark device as decommissioned | Story | — | Pending | — |
| US-UA-02.6.07 | Execute fleet-initiated decommission via signed command with TOTP | Story | — | Pending | — |
| FE-UA-02.7 | Post-Install Self-Verification | Feature | — | Pending | — |
| US-UA-02.7.01 | Verify Core started successfully | Story | — | Pending | — |
| US-UA-02.7.02 | Verify all enabled sub-agents reached healthy state | Story | — | Pending | — |
| US-UA-02.7.03 | Verify SaaS connection established and device registered | Story | — | Pending | — |
| US-UA-02.7.04 | Verify first heartbeat and first telemetry data point shipped | Story | — | Pending | — |
| US-UA-02.7.05 | Verify Agent App running on Endpoint profile | Story | — | Pending | — |
| US-UA-02.7.06 | Report self-check results to SaaS fleet dashboard | Story | — | Pending | — |

### EP-UA-03: Metrics Collection

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-03 | Metrics Collection | Epic | — | Pending | — |
| FE-UA-03.1 | System & Process Metrics Collection | Feature | — | Pending | — |
| US-UA-03.1.01 | Collect CPU, memory, disk, network, uptime at configured interval | Story | — | Pending | — |
| US-UA-03.1.02 | Collect battery state on Endpoint profile | Story | — | Pending | — |
| US-UA-03.1.03 | Collect load-average on Server profile | Story | — | Pending | — |
| US-UA-03.1.04 | Collect top-N processes by CPU and memory | Story | — | Pending | — |
| US-UA-03.1.05 | Collect metrics for user-configured monitored process list | Story | — | Pending | — |
| US-UA-03.1.06 | Support all-processes mode on Server with filter expressions | Story | — | Pending | — |
| FE-UA-03.2 | Container Metrics (Docker/Podman/K8s) | Feature | — | Pending | — |
| US-UA-03.2.01 | Auto-detect Docker daemon and collect container metrics | Story | — | Pending | — |
| US-UA-03.2.02 | Auto-detect Podman and collect container metrics | Story | — | Pending | — |
| US-UA-03.2.03 | Collect K8s container metrics via kubelet and cAdvisor | Story | — | Pending | — |
| US-UA-03.2.04 | Tag container metrics with pod, namespace, cluster identity | Story | — | Pending | — |
| FE-UA-03.3 | Application Integrations & Prometheus Scraping | Feature | — | Pending | — |
| US-UA-03.3.01 | Enable MySQL integration with query, connection, replication metrics | Story | — | Pending | — |
| US-UA-03.3.02 | Enable PostgreSQL integration with equivalent coverage | Story | — | Pending | — |
| US-UA-03.3.03 | Enable Nginx integration via status endpoint | Story | — | Pending | — |
| US-UA-03.3.04 | Extend integration catalog via fleet-pushed configuration | Story | — | Pending | — |
| US-UA-03.3.05 | Scrape metrics from Prometheus endpoints at configured interval | Story | — | Pending | — |
| US-UA-03.3.06 | Handle integration target failure with exponential backoff | Story | — | Pending | — |
| FE-UA-03.4 | Metric Tagging & OTLP Emission | Feature | — | Pending | — |
| US-UA-03.4.01 | Tag every metric with device_id, profile, org_id | Story | — | Pending | — |
| US-UA-03.4.02 | Apply custom tags from agent configuration | Story | — | Pending | — |
| US-UA-03.4.03 | Emit metrics in OTLP protobuf format through Core pipeline | Story | — | Pending | — |

### EP-UA-04: Log Collection

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-04 | Log Collection | Epic | — | Pending | — |
| FE-UA-04.1 | OS Event & Application Log Sources | Feature | — | Pending | — |
| US-UA-04.1.01 | Tail Windows Event Log channels with level filtering | Story | — | Pending | — |
| US-UA-04.1.02 | Tail macOS unified log via native APIs | Story | — | Pending | — |
| US-UA-04.1.03 | Tail Linux syslog, journald, and auth.log | Story | — | Pending | — |
| US-UA-04.1.04 | Tail configured application log files with wildcard paths | Story | — | Pending | — |
| US-UA-04.1.05 | Tail Windows Security channel with event-ID allowlist | Story | — | Pending | — |
| FE-UA-04.2 | Container Log Collection | Feature | — | Pending | — |
| US-UA-04.2.01 | Collect Docker container logs via daemon API | Story | — | Pending | — |
| US-UA-04.2.02 | Collect K8s container logs from /var/log/containers | Story | — | Pending | — |
| US-UA-04.2.03 | Tag container logs with pod, namespace, container metadata | Story | — | Pending | — |
| FE-UA-04.3 | Log Parsing & Multi-Format Support | Feature | — | Pending | — |
| US-UA-04.3.01 | Parse JSON-formatted logs with auto-detection | Story | — | Pending | — |
| US-UA-04.3.02 | Parse regex-defined log patterns from configuration | Story | — | Pending | — |
| US-UA-04.3.03 | Parse syslog formats RFC 3164 and RFC 5424 | Story | — | Pending | — |
| US-UA-04.3.04 | Handle multiline logs (Java stack traces, tracebacks) with pattern | Story | — | Pending | — |
| US-UA-04.3.05 | Parse Windows Event XML natively | Story | — | Pending | — |
| FE-UA-04.4 | Filtering, Enrichment & Sensitive-Data Scrubbing | Feature | — | Pending | — |
| US-UA-04.4.01 | Apply include/exclude filters by level, source, or pattern | Story | — | Pending | — |
| US-UA-04.4.02 | Enrich logs with device_id, tags, source metadata | Story | — | Pending | — |
| US-UA-04.4.03 | Scrub configurable PII regex patterns before ship | Story | — | Pending | — |
| US-UA-04.4.04 | Scrub secret patterns (API keys, AWS keys, private keys) | Story | — | Pending | — |
| FE-UA-04.5 | Position Tracking & Rate Limiting | Feature | — | Pending | — |
| US-UA-04.5.01 | Track file offset in local registry surviving agent restart | Story | — | Pending | — |
| US-UA-04.5.02 | Apply configurable rate limit with slow-tailing backpressure | Story | — | Pending | — |
| US-UA-04.5.03 | Enforce max-line-length truncation for oversized entries | Story | — | Pending | — |
| US-UA-04.5.04 | Emit logs in OTLP format through Core pipeline | Story | — | Pending | — |

### EP-UA-05: APM & Tracing

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-05 | APM & Tracing | Epic | — | Pending | — |
| FE-UA-05.1 | OTLP Trace Reception | Feature | — | Pending | — |
| US-UA-05.1.01 | Listen on localhost:4317 for OTLP gRPC traces | Story | — | Pending | — |
| US-UA-05.1.02 | Listen on localhost:4318 for OTLP HTTP traces | Story | — | Pending | — |
| US-UA-05.1.03 | Reject traces arriving on non-localhost binds | Story | — | Pending | — |
| US-UA-05.1.04 | Enforce max traces-per-second rate limit | Story | — | Pending | — |
| FE-UA-05.2 | Tail-Based Sampling | Feature | — | Pending | — |
| US-UA-05.2.01 | Keep 100% of error traces | Story | — | Pending | — |
| US-UA-05.2.02 | Sample success traces at configurable default rate | Story | — | Pending | — |
| US-UA-05.2.03 | Apply per-service sampling rules | Story | — | Pending | — |
| US-UA-05.2.04 | Apply per-endpoint sampling rules (e.g., 0% for /health) | Story | — | Pending | — |
| FE-UA-05.3 | Service Statistics Derivation | Feature | — | Pending | — |
| US-UA-05.3.01 | Compute request rate per service from incoming traces | Story | — | Pending | — |
| US-UA-05.3.02 | Compute error rate per service | Story | — | Pending | — |
| US-UA-05.3.03 | Compute latency percentiles per service | Story | — | Pending | — |
| US-UA-05.3.04 | Emit computed stats as metrics through Core pipeline | Story | — | Pending | — |
| FE-UA-05.4 | Context Enrichment & Trace-Log Correlation | Feature | — | Pending | — |
| US-UA-05.4.01 | Add device_id, host tags, infrastructure metadata to spans | Story | — | Pending | — |
| US-UA-05.4.02 | Correlate trace IDs with log collector entries sharing trace | Story | — | Pending | — |
| US-UA-05.4.03 | Forward enriched traces through Core pipeline | Story | — | Pending | — |

### EP-UA-06: Asset Discovery

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-06 | Asset Discovery | Epic | — | Pending | — |
| FE-UA-06.1 | Hardware, OS & Network Inventory | Feature | — | Pending | — |
| US-UA-06.1.01 | Collect CPU, RAM, disk, GPU specifications | Story | — | Pending | — |
| US-UA-06.1.02 | Collect BIOS, serial numbers, motherboard info | Story | — | Pending | — |
| US-UA-06.1.03 | Collect peripherals (printers, USB, monitors) on Endpoints | Story | — | Pending | — |
| US-UA-06.1.04 | Collect OS version, build, edition, architecture, locale | Story | — | Pending | — |
| US-UA-06.1.05 | Collect kernel version and applied patches on Server | Story | — | Pending | — |
| US-UA-06.1.06 | Collect IP, MAC, hostname, domain membership | Story | — | Pending | — |
| US-UA-06.1.07 | Collect WiFi SSID on Endpoints | Story | — | Pending | — |
| US-UA-06.1.08 | Collect pod IPs, services, ingress on K8s DaemonSet | Story | — | Pending | — |
| FE-UA-06.2 | Software, Services & Certificates Inventory | Feature | — | Pending | — |
| US-UA-06.2.01 | Enumerate installed apps via Registry and WMI on Windows | Story | — | Pending | — |
| US-UA-06.2.02 | Enumerate installed apps via system_profiler on macOS | Story | — | Pending | — |
| US-UA-06.2.03 | Enumerate packages via dpkg, rpm, snap, flatpak on Linux | Story | — | Pending | — |
| US-UA-06.2.04 | Enumerate running services with status | Story | — | Pending | — |
| US-UA-06.2.05 | Enumerate local user accounts and group membership | Story | — | Pending | — |
| US-UA-06.2.06 | Enumerate installed certificates with expiry dates | Story | — | Pending | — |
| US-UA-06.2.07 | Enumerate TLS secrets on K8s with expiry | Story | — | Pending | — |
| FE-UA-06.3 | Pattern-Based Application Detection | Feature | — | Pending | — |
| US-UA-06.3.01 | Detect application by process, service, port, file indicators | Story | — | Pending | — |
| US-UA-06.3.02 | Collect version output from predefined version command | Story | — | Pending | — |
| US-UA-06.3.03 | Collect configuration from predefined config file path | Story | — | Pending | — |
| US-UA-06.3.04 | Push custom patterns from fleet management without agent update | Story | — | Pending | — |
| FE-UA-06.4 | Differential Sync & Snapshot | Feature | — | Pending | — |
| US-UA-06.4.01 | Perform full scan on first run and ship complete inventory | Story | — | Pending | — |
| US-UA-06.4.02 | Compute per-category hash and store local snapshot | Story | — | Pending | — |
| US-UA-06.4.03 | Ship only added/removed/updated items on subsequent scans | Story | — | Pending | — |
| US-UA-06.4.04 | Trigger on-demand full scan from fleet management | Story | — | Pending | — |
| FE-UA-06.5 | Scheduled Scanning | Feature | — | Pending | — |
| US-UA-06.5.01 | Run scheduled full scan at configured interval (default 6h) | Story | — | Pending | — |
| US-UA-06.5.02 | Adjust scan frequency per fleet configuration | Story | — | Pending | — |
| US-UA-06.5.03 | Pause scans during adaptive-throttling on Endpoint | Story | — | Pending | — |

### EP-UA-07: Patch Management

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-07 | Patch Management | Epic | — | Pending | — |
| FE-UA-07.1 | Patch Scan & Catalog Comparison | Feature | — | Pending | — |
| US-UA-07.1.01 | Scan installed versions against Windows patch catalog | Story | — | Pending | — |
| US-UA-07.1.02 | Scan against WSUS server when configured | Story | — | Pending | — |
| US-UA-07.1.03 | Scan against Linux package repositories | Story | — | Pending | — |
| US-UA-07.1.04 | Scan against application package catalog from SaaS | Story | — | Pending | — |
| US-UA-07.1.05 | Report missing-patch delta to SaaS | Story | — | Pending | — |
| FE-UA-07.2 | Download & Integrity Verification | Feature | — | Pending | — |
| US-UA-07.2.01 | Download from priority sources (cache → Remote Collector → SaaS) | Story | — | Pending | — |
| US-UA-07.2.02 | Resume interrupted downloads | Story | — | Pending | — |
| US-UA-07.2.03 | Apply bandwidth rate limit to patch downloads | Story | — | Pending | — |
| US-UA-07.2.04 | Verify patch integrity via hash before install | Story | — | Pending | — |
| FE-UA-07.3 | Install, Snapshot & Rollback | Feature | — | Pending | — |
| US-UA-07.3.01 | Create pre-install system restore point | Story | — | Pending | — |
| US-UA-07.3.02 | Execute OS-native install mechanism for patch | Story | — | Pending | — |
| US-UA-07.3.03 | Stream live status (downloading → installing → rebooting → verifying) | Story | — | Pending | — |
| US-UA-07.3.04 | Run post-install verification checks | Story | — | Pending | — |
| US-UA-07.3.05 | Auto-rollback to snapshot on install failure | Story | — | Pending | — |
| US-UA-07.3.06 | Alert fleet when snapshot restore itself fails | Story | — | Pending | — |
| FE-UA-07.4 | Endpoint Employee Deferral | Feature | — | Pending | — |
| US-UA-07.4.01 | Notify employee via Agent App when patches ready | Story | — | Pending | — |
| US-UA-07.4.02 | Allow employee to defer up to max count/days | Story | — | Pending | — |
| US-UA-07.4.03 | Enforce install past deferral deadline | Story | — | Pending | — |
| US-UA-07.4.04 | Coordinate reboot timing with logged-in employee | Story | — | Pending | — |
| FE-UA-07.5 | Server Maintenance Window & Pre/Post Scripts | Feature | — | Pending | — |
| US-UA-07.5.01 | Hold patch execution until configured maintenance window | Story | — | Pending | — |
| US-UA-07.5.02 | Run pre-install script (drain connections, quiesce services) | Story | — | Pending | — |
| US-UA-07.5.03 | Run post-install script (verify service health) | Story | — | Pending | — |
| US-UA-07.5.04 | Rollback when post-install health check fails | Story | — | Pending | — |
| FE-UA-07.6 | Application Catalog Package Deployment | Feature | — | Pending | — |
| US-UA-07.6.01 | Accept application package from SaaS catalog | Story | — | Pending | — |
| US-UA-07.6.02 | Verify package signature and hash | Story | — | Pending | — |
| US-UA-07.6.03 | Install application and report status | Story | — | Pending | — |

### EP-UA-08: Compliance Management

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-08 | Compliance Management | Epic | — | Pending | — |
| FE-UA-08.1 | Policy Catalog & Evaluation Engine | Feature | — | Pending | — |
| US-UA-08.1.01 | Load policy definition from SaaS (CIS, HIPAA, PCI, custom) | Story | — | Pending | — |
| US-UA-08.1.02 | Evaluate OS hardening checks (firewall, screen lock, password policy) | Story | — | Pending | — |
| US-UA-08.1.03 | Evaluate encryption checks (BitLocker, FileVault, LUKS) | Story | — | Pending | — |
| US-UA-08.1.04 | Evaluate software policy checks (required/prohibited, AV active) | Story | — | Pending | — |
| US-UA-08.1.05 | Evaluate network security checks (open ports, unauthorized listening) | Story | — | Pending | — |
| US-UA-08.1.06 | Evaluate user account checks (unauthorized admins, guest disabled) | Story | — | Pending | — |
| US-UA-08.1.07 | Evaluate configuration checks (registry keys, system settings) | Story | — | Pending | — |
| FE-UA-08.2 | Tiered Remediation | Feature | — | Pending | — |
| US-UA-08.2.01 | Auto-fix Safe-tier violation with log entry | Story | — | Pending | — |
| US-UA-08.2.02 | Fix Moderate-tier violation and emit employee notification | Story | — | Pending | — |
| US-UA-08.2.03 | Report High-tier violation without modifying system | Story | — | Pending | — |
| US-UA-08.2.04 | Queue remediate-with-approval request for IT consent | Story | — | Pending | — |
| FE-UA-08.3 | Continuous Critical-Check Monitoring | Feature | — | Pending | — |
| US-UA-08.3.01 | Monitor firewall state transitions in real time | Story | — | Pending | — |
| US-UA-08.3.02 | Monitor file integrity for critical paths | Story | — | Pending | — |
| US-UA-08.3.03 | Fire immediate alert on critical-check failure | Story | — | Pending | — |
| FE-UA-08.4 | Scheduled & On-Demand Scans | Feature | — | Pending | — |
| US-UA-08.4.01 | Run full compliance scan daily at configurable time | Story | — | Pending | — |
| US-UA-08.4.02 | Accept on-demand scan trigger from fleet management | Story | — | Pending | — |
| US-UA-08.4.03 | Pause non-critical scans under resource pressure | Story | — | Pending | — |
| FE-UA-08.5 | Compliance Reporting | Feature | — | Pending | — |
| US-UA-08.5.01 | Emit compliance report with pass/fail per check | Story | — | Pending | — |
| US-UA-08.5.02 | Include expected vs. actual values for failed checks | Story | — | Pending | — |
| US-UA-08.5.03 | Record remediation action taken per violation | Story | — | Pending | — |
| US-UA-08.5.04 | Emit K8s pod security and image policy results (limited profile) | Story | — | Pending | — |

### EP-UA-09: Automation Engine

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-09 | Automation Engine | Epic | — | Pending | — |
| FE-UA-09.1 | Runbook Execution | Feature | — | Pending | — |
| US-UA-09.1.01 | Receive signed runbook from SaaS via fleet command | Story | — | Pending | — |
| US-UA-09.1.02 | Validate signature, nonce, timestamp before execution | Story | — | Pending | — |
| US-UA-09.1.03 | Queue runbook respecting max_concurrent_tasks | Story | — | Pending | — |
| US-UA-09.1.04 | Execute steps sequentially with live status per step | Story | — | Pending | — |
| US-UA-09.1.05 | Apply per-step on_failure behavior (rollback / stop / continue) | Story | — | Pending | — |
| US-UA-09.1.06 | Execute rollback actions in reverse order on failure | Story | — | Pending | — |
| US-UA-09.1.07 | Record runbook version in execution history | Story | — | Pending | — |
| FE-UA-09.2 | Step Type Execution | Feature | — | Pending | — |
| US-UA-09.2.01 | Execute PowerShell, Bash, Batch, Python scripts | Story | — | Pending | — |
| US-UA-09.2.02 | Install MSI, DEB, RPM packages | Story | — | Pending | — |
| US-UA-09.2.03 | Restart a system service by name | Story | — | Pending | — |
| US-UA-09.2.04 | Modify configuration files (key-value, line replacement) | Story | — | Pending | — |
| US-UA-09.2.05 | Copy, move, or delete files and directories | Story | — | Pending | — |
| US-UA-09.2.06 | Read, write, or delete Windows registry keys | Story | — | Pending | — |
| US-UA-09.2.07 | Wait and verify service running, port listening, HTTP response | Story | — | Pending | — |
| FE-UA-09.3 | Signed Package Deployment | Feature | — | Pending | — |
| US-UA-09.3.01 | Download package from priority sources | Story | — | Pending | — |
| US-UA-09.3.02 | Verify package signature with org verification key | Story | — | Pending | — |
| US-UA-09.3.03 | Verify package hash (SHA-256) | Story | — | Pending | — |
| US-UA-09.3.04 | Extract archive and read manifest for entry point | Story | — | Pending | — |
| US-UA-09.3.05 | Execute entry point with configured interpreter | Story | — | Pending | — |
| US-UA-09.3.06 | Capture stdout/stderr up to max output size | Story | — | Pending | — |
| FE-UA-09.4 | Local Scheduler | Feature | — | Pending | — |
| US-UA-09.4.01 | Persist scheduled task definitions locally | Story | — | Pending | — |
| US-UA-09.4.02 | Execute scheduled tasks on cron-compatible schedule | Story | — | Pending | — |
| US-UA-09.4.03 | Continue execution during SaaS disconnection | Story | — | Pending | — |
| US-UA-09.4.04 | Apply missed-execution policy (run_on_next_start / skip) | Story | — | Pending | — |
| US-UA-09.4.05 | Replace local schedule set atomically on fleet push | Story | — | Pending | — |
| FE-UA-09.5 | Custom Monitoring Scripts | Feature | — | Pending | — |
| US-UA-09.5.01 | Run custom check script at configured interval | Story | — | Pending | — |
| US-UA-09.5.02 | Parse pipe-delimited metric output | Story | — | Pending | — |
| US-UA-09.5.03 | Parse JSON event output | Story | — | Pending | — |
| US-UA-09.5.04 | Treat exit code as service check (0=OK, 1=Warn, 2=Crit) | Story | — | Pending | — |
| US-UA-09.5.05 | Report script timeout as failed service check | Story | — | Pending | — |
| US-UA-09.5.06 | Override local scripts with fleet-pushed ones by ID | Story | — | Pending | — |
| FE-UA-09.6 | Execution History & Output Sanitization | Feature | — | Pending | — |
| US-UA-09.6.01 | Retain local execution history for 30 days (configurable) | Story | — | Pending | — |
| US-UA-09.6.02 | Sanitize stdout/stderr for secret patterns before shipping | Story | — | Pending | — |
| US-UA-09.6.03 | Redact matched patterns with [REDACTED] marker | Story | — | Pending | — |
| US-UA-09.6.04 | Ship execution events through Core pipeline | Story | — | Pending | — |
| US-UA-09.6.05 | Allow custom sanitization patterns from fleet config | Story | — | Pending | — |

### EP-UA-10: Remote Assistance

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-10 | Remote Assistance | Epic | — | Pending | — |
| FE-UA-10.1 | Session Initiation & Consent | Feature | — | Pending | — |
| US-UA-10.1.01 | Receive session request from SaaS with session_token | Story | — | Pending | — |
| US-UA-10.1.02 | Present consent prompt in Agent App on Endpoint | Story | — | Pending | — |
| US-UA-10.1.03 | Reject session if employee denies or timeout expires | Story | — | Pending | — |
| US-UA-10.1.04 | Apply configured unattended-access policy on Server profile | Story | — | Pending | — |
| US-UA-10.1.05 | Respect Remote Assistance kill switch at fleet/group/device scope | Story | — | Pending | — |
| FE-UA-10.2 | On-Demand Spawn & Cleanup | Feature | — | Pending | — |
| US-UA-10.2.01 | Spawn Remote Assistance binary on-demand from Core | Story | — | Pending | — |
| US-UA-10.2.02 | Exit binary cleanly when session ends | Story | — | Pending | — |
| US-UA-10.2.03 | Ensure zero resource usage outside active sessions | Story | — | Pending | — |
| FE-UA-10.3 | WebRTC Session Execution | Feature | — | Pending | — |
| US-UA-10.3.01 | Establish WebRTC peer connection via TURN/STUN relay | Story | — | Pending | — |
| US-UA-10.3.02 | Support view-only screen share | Story | — | Pending | — |
| US-UA-10.3.03 | Support remote control with employee-override capability | Story | — | Pending | — |
| US-UA-10.3.04 | Support bidirectional file transfer with size/type limits | Story | — | Pending | — |
| US-UA-10.3.05 | Support in-session text chat | Story | — | Pending | — |
| FE-UA-10.4 | Employee Session Controls | Feature | — | Pending | — |
| US-UA-10.4.01 | Pause screen share temporarily blacking out | Story | — | Pending | — |
| US-UA-10.4.02 | Revoke remote control taking back mouse and keyboard | Story | — | Pending | — |
| US-UA-10.4.03 | End session immediately at any time | Story | — | Pending | — |
| US-UA-10.4.04 | Toggle privacy mode hiding notifications during session | Story | — | Pending | — |
| FE-UA-10.5 | Session Recording & Audit | Feature | — | Pending | — |
| US-UA-10.5.01 | Record session when policy mandates | Story | — | Pending | — |
| US-UA-10.5.02 | Refuse session start when mandatory recording unavailable | Story | — | Pending | — |
| US-UA-10.5.03 | Store recording reference with session metadata in SaaS | Story | — | Pending | — |
| US-UA-10.5.04 | Enforce session max-duration timeout (default 2h) | Story | — | Pending | — |
| US-UA-10.5.05 | Emit session audit event with consent status and outcome | Story | — | Pending | — |

### EP-UA-11: Agent App Experience

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-11 | Agent App Experience | Epic | — | Pending | — |
| FE-UA-11.1 | Tauri App Shell & System Tray | Feature | — | Pending | — |
| US-UA-11.1.01 | Auto-start Agent App with user login | Story | — | Pending | — |
| US-UA-11.1.02 | Show tray icon with status color (green/yellow/red) | Story | — | Pending | — |
| US-UA-11.1.03 | Display tray hover/click menu with quick actions | Story | — | Pending | — |
| US-UA-11.1.04 | Render Tauri window as Rust backend + web frontend | Story | — | Pending | — |
| US-UA-11.1.05 | Establish IPC with Core via named pipe or unix socket | Story | — | Pending | — |
| FE-UA-11.2 | Role-Based Sections | Feature | — | Pending | — |
| US-UA-11.2.01 | Render Dashboard with agent status, module health, device info | Story | — | Pending | — |
| US-UA-11.2.02 | Render Chat section when AI module enabled | Story | — | Pending | — |
| US-UA-11.2.03 | Render Notifications section with alerts and ticket updates | Story | — | Pending | — |
| US-UA-11.2.04 | Render Settings section with role-based admin gating | Story | — | Pending | — |
| US-UA-11.2.05 | Render Logs section filterable by module (admin only) | Story | — | Pending | — |
| US-UA-11.2.06 | Render Activity section with runbook/patch/package history (admin only) | Story | — | Pending | — |
| US-UA-11.2.07 | Determine role from local admin status or SaaS-pushed role | Story | — | Pending | — |
| FE-UA-11.3 | Native OS Notifications | Feature | — | Pending | — |
| US-UA-11.3.01 | Deliver notification via Windows toast | Story | — | Pending | — |
| US-UA-11.3.02 | Deliver notification via macOS notification center | Story | — | Pending | — |
| US-UA-11.3.03 | Deliver notification via Linux desktop notification | Story | — | Pending | — |
| US-UA-11.3.04 | Respect OS Do-Not-Disturb and Focus mode | Story | — | Pending | — |
| US-UA-11.3.05 | Enforce fleet-configurable max notifications per hour | Story | — | Pending | — |
| US-UA-11.3.06 | Categorize notifications (Critical / Normal / Low) with priority behavior | Story | — | Pending | — |
| FE-UA-11.4 | Personalization & Optional SaaS Sync | Feature | — | Pending | — |
| US-UA-11.4.01 | Save per-user notification preferences locally | Story | — | Pending | — |
| US-UA-11.4.02 | Save chat preferences (language, quick actions) locally | Story | — | Pending | — |
| US-UA-11.4.03 | Save DND schedule and quiet hours locally | Story | — | Pending | — |
| US-UA-11.4.04 | Opt in to SaaS sync of preferences across machines | Story | — | Pending | — |
| US-UA-11.4.05 | Restore synced preferences on new machine when opted in | Story | — | Pending | — |
| FE-UA-11.5 | Offline Degraded-Mode Experience | Feature | — | Pending | — |
| US-UA-11.5.01 | Show "Offline — reconnecting…" status in Agent App | Story | — | Pending | — |
| US-UA-11.5.02 | Disable Chat section gracefully when Core disconnected | Story | — | Pending | — |
| US-UA-11.5.03 | Keep Dashboard, Notifications, Logs, Activity functional offline | Story | — | Pending | — |
| US-UA-11.5.04 | Continue showing cached device status in Dashboard | Story | — | Pending | — |
| US-UA-11.5.05 | Queue employee feedback for later shipping on reconnect | Story | — | Pending | — |

### EP-UA-12: AI Ticket Deflection & Action Execution

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-12 | AI Ticket Deflection & Action Execution | Epic | — | Pending | — |
| FE-UA-12.1 | Device Context Assembly | Feature | — | Pending | — |
| US-UA-12.1.01 | Assemble device context snapshot from device context cache | Story | — | Pending | — |
| US-UA-12.1.02 | Combine device_id and user_id identities in context | Story | — | Pending | — |
| US-UA-12.1.03 | Ship context snapshot to SaaS AI on chat initiation | Story | — | Pending | — |
| US-UA-12.1.04 | Update context cache with fresh telemetry on-demand | Story | — | Pending | — |
| US-UA-12.1.05 | Prevent context leakage across user sessions | Story | — | Pending | — |
| FE-UA-12.2 | Chat Session & Intent Capture | Feature | — | Pending | — |
| US-UA-12.2.01 | Open employee-authenticated WebSocket session to SaaS | Story | — | Pending | — |
| US-UA-12.2.02 | Capture employee intent from chat text or quick action | Story | — | Pending | — |
| US-UA-12.2.03 | Display multi-turn conversation with context | Story | — | Pending | — |
| US-UA-12.2.04 | Show action execution progress in real time | Story | — | Pending | — |
| US-UA-12.2.05 | Prompt for resolution feedback after AI response | Story | — | Pending | — |
| FE-UA-12.3 | Four-Tier AI Action Execution | Feature | — | Pending | — |
| US-UA-12.3.01 | Handle Tier 0 info-only query against device context cache | Story | — | Pending | — |
| US-UA-12.3.02 | Handle Tier 1 safe self-service action auto-executed | Story | — | Pending | — |
| US-UA-12.3.03 | Handle Tier 2 elevated action with on-screen employee consent | Story | — | Pending | — |
| US-UA-12.3.04 | Handle Tier 3 IT-approved action via ITSM approval workflow | Story | — | Pending | — |
| US-UA-12.3.05 | Report action outcome back to employee in chat | Story | — | Pending | — |
| US-UA-12.3.06 | Allow employee to decline Tier 2 action gracefully | Story | — | Pending | — |
| FE-UA-12.4 | AI Action Defense (7-Layer) | Feature | — | Pending | — |
| US-UA-12.4.01 | Verify AI action signature with embedded verification key | Story | — | Pending | — |
| US-UA-12.4.02 | Verify nonce and timestamp for replay protection | Story | — | Pending | — |
| US-UA-12.4.03 | Check action against cached signed allowlist | Story | — | Pending | — |
| US-UA-12.4.04 | Enforce per-minute and per-hour rate limits | Story | — | Pending | — |
| US-UA-12.4.05 | Trip circuit breaker after 3 consecutive failures | Story | — | Pending | — |
| US-UA-12.4.06 | Execute action at minimum required privilege | Story | — | Pending | — |
| US-UA-12.4.07 | Ship full audit trail of action with session ID | Story | — | Pending | — |
| US-UA-12.4.08 | Refresh cached allowlist at configured interval | Story | — | Pending | — |
| US-UA-12.4.09 | Reject all Tier 1+ actions when AI kill switch active | Story | — | Pending | — |
| FE-UA-12.5 | Ticket Deflection Flow | Feature | — | Pending | — |
| US-UA-12.5.01 | Attempt local Tier 1 resolution from allowlist | Story | — | Pending | — |
| US-UA-12.5.02 | Request cloud knowledge base search when local fails | Story | — | Pending | — |
| US-UA-12.5.03 | Propose Tier 2 resolution with employee confirm | Story | — | Pending | — |
| US-UA-12.5.04 | Escalate to ticket with sanction context auto-attached | Story | — | Pending | — |
| US-UA-12.5.05 | Log every deflection outcome (resolved/unresolved/abandoned) | Story | — | Pending | — |
| FE-UA-12.6 | Proactive Detection & Trending-Issue Feed | Feature | — | Pending | — |
| US-UA-12.6.01 | Detect recurring issue patterns on device | Story | — | Pending | — |
| US-UA-12.6.02 | Emit proactive notification with suggested fix | Story | — | Pending | — |
| US-UA-12.6.03 | Classify proactive action as Tier 2 consent-gated | Story | — | Pending | — |
| US-UA-12.6.04 | Ship deflection telemetry to SaaS analytics | Story | — | Pending | — |
| US-UA-12.6.05 | Receive trending-issue fleet alert for IT (never employees) | Story | — | Pending | — |

### EP-UA-13: Software Metering & AI Tool Governance

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-13 | Software Metering & AI Tool Governance | Epic | — | Pending | — |
| FE-UA-13.1 | Process Lifecycle & Foreground Tracking | Feature | — | Pending | — |
| US-UA-13.1.01 | Observe process creation/termination via ETW on Windows | Story | — | Pending | — |
| US-UA-13.1.02 | Observe process events via Endpoint Security framework on macOS | Story | — | Pending | — |
| US-UA-13.1.03 | Observe process lifecycle via /proc monitoring on Linux | Story | — | Pending | — |
| US-UA-13.1.04 | Track foreground window via Win32 GetForegroundWindow polling (5s) | Story | — | Pending | — |
| US-UA-13.1.05 | Track active app via NSWorkspace on macOS | Story | — | Pending | — |
| US-UA-13.1.06 | Track active window via X11/Wayland on Linux desktop | Story | — | Pending | — |
| FE-UA-13.2 | Generic Application Usage Aggregation | Feature | — | Pending | — |
| US-UA-13.2.01 | Aggregate launch count per app per user per day | Story | — | Pending | — |
| US-UA-13.2.02 | Aggregate foreground time per app per user per day | Story | — | Pending | — |
| US-UA-13.2.03 | Track last-launched and last-active timestamps | Story | — | Pending | — |
| US-UA-13.2.04 | Apply fleet-managed process exclusion list | Story | — | Pending | — |
| FE-UA-13.3 | AI Tool Detection Rules & Catalog | Feature | — | Pending | — |
| US-UA-13.3.01 | Detect Claude Code via process name and CLI binary | Story | — | Pending | — |
| US-UA-13.3.02 | Detect GitHub Copilot via process and VSCode extension | Story | — | Pending | — |
| US-UA-13.3.03 | Detect Cursor via process name | Story | — | Pending | — |
| US-UA-13.3.04 | Detect Codex CLI via binary and process | Story | — | Pending | — |
| US-UA-13.3.05 | Detect Cline via VSCode extension identifier | Story | — | Pending | — |
| US-UA-13.3.06 | Detect Aider via CLI binary | Story | — | Pending | — |
| US-UA-13.3.07 | Detect Continue, Replit Agent, Windsurf, JetBrains AI Assistant | Story | — | Pending | — |
| US-UA-13.3.08 | Accept fleet-pushed detection rules for new tools without agent update | Story | — | Pending | — |
| FE-UA-13.4 | Privacy-Boundary Architecture | Feature | — | Pending | — |
| US-UA-13.4.01 | Run Software Metering at reduced privilege with no content APIs | Story | — | Pending | — |
| US-UA-13.4.02 | Refuse any request exposing prompt, response, or code content | Story | — | Pending | — |
| US-UA-13.4.03 | Refuse any request exposing clipboard or screen content | Story | — | Pending | — |
| US-UA-13.4.04 | Audit any privilege-escalation attempt against the boundary | Story | — | Pending | — |
| FE-UA-13.5 | Regional Opt-In & Consent | Feature | — | Pending | — |
| US-UA-13.5.01 | Apply fleet-configured regional opt-in gate | Story | — | Pending | — |
| US-UA-13.5.02 | Support per-jurisdiction enable/disable toggles | Story | — | Pending | — |
| US-UA-13.5.03 | Emit employee transparency notice when local policy requires | Story | — | Pending | — |
| FE-UA-13.6 | Daily Summary Reporting | Feature | — | Pending | — |
| US-UA-13.6.01 | Emit daily per-tool per-user summary as JSON | Story | — | Pending | — |
| US-UA-13.6.02 | Ship summary through Core pipeline as non-telemetry data | Story | — | Pending | — |
| US-UA-13.6.03 | Apply profile default — Endpoint on, Server off | Story | — | Pending | — |

### EP-UA-14: Configuration Model & Hot-Reload

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-14 | Configuration Model & Hot-Reload | Epic | — | Pending | — |
| FE-UA-14.1 | Three-Source Configuration Merge | Feature | — | Pending | — |
| US-UA-14.1.01 | Load profile defaults from agent binary | Story | — | Pending | — |
| US-UA-14.1.02 | Overlay config file (agent.yaml) with local values | Story | — | Pending | — |
| US-UA-14.1.03 | Overlay Agent App UI local settings | Story | — | Pending | — |
| US-UA-14.1.04 | Overlay SaaS-pushed settings per lock metadata | Story | — | Pending | — |
| US-UA-14.1.05 | Validate merged config against schema before applying | Story | — | Pending | — |
| US-UA-14.1.06 | Emit effective config with source attribution for CLI display | Story | — | Pending | — |
| FE-UA-14.2 | Lock Semantics & Per-Setting Metadata | Feature | — | Pending | — |
| US-UA-14.2.01 | Honor server_locked setting — reject local override | Story | — | Pending | — |
| US-UA-14.2.02 | Honor server_default setting — allow local override | Story | — | Pending | — |
| US-UA-14.2.03 | Honor local_only setting — ignore server push for it | Story | — | Pending | — |
| US-UA-14.2.04 | Preserve source and lock metadata per setting through reload | Story | — | Pending | — |
| FE-UA-14.3 | Hot-Reload Mechanism | Feature | — | Pending | — |
| US-UA-14.3.01 | Watch agent.yaml for changes via file watcher | Story | — | Pending | — |
| US-UA-14.3.02 | Apply delta from SaaS push immediately | Story | — | Pending | — |
| US-UA-14.3.03 | Flag restart-required settings per schema | Story | — | Pending | — |
| US-UA-14.3.04 | Restart affected sub-agent when restart flagged | Story | — | Pending | — |
| US-UA-14.3.05 | Report per-sub-agent apply outcome to SaaS | Story | — | Pending | — |
| FE-UA-14.4 | Tagging System | Feature | — | Pending | — |
| US-UA-14.4.01 | Auto-detect OS, architecture, hostname, domain, profile, agent version | Story | — | Pending | — |
| US-UA-14.4.02 | Accept admin-defined tags pushed via fleet | Story | — | Pending | — |
| US-UA-14.4.03 | Accept custom tags from agent config | Story | — | Pending | — |
| US-UA-14.4.04 | Scope fleet operations by tag expression | Story | — | Pending | — |

### EP-UA-15: Fleet Commands, Kill Switches & Upgrades

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-15 | Fleet Commands, Kill Switches & Upgrades | Epic | — | Pending | — |
| FE-UA-15.1 | Signed Fleet Command Protocol | Feature | — | Pending | — |
| US-UA-15.1.01 | Receive fleet command over WebSocket with envelope fields | Story | — | Pending | — |
| US-UA-15.1.02 | Verify signature with embedded verification key | Story | — | Pending | — |
| US-UA-15.1.03 | Verify nonce and timestamp against replay window | Story | — | Pending | — |
| US-UA-15.1.04 | Route command to appropriate handler | Story | — | Pending | — |
| US-UA-15.1.05 | Emit command_response with per-handler status and details | Story | — | Pending | — |
| FE-UA-15.2 | Canary → Rolling → Full Upgrade Orchestration | Feature | — | Pending | — |
| US-UA-15.2.01 | Apply canary batch rollout to configured % of fleet | Story | — | Pending | — |
| US-UA-15.2.02 | Monitor canary batch health within bake period | Story | — | Pending | — |
| US-UA-15.2.03 | Auto-halt rollout when error threshold breached | Story | — | Pending | — |
| US-UA-15.2.04 | Proceed to rolling batches with health gate between | Story | — | Pending | — |
| US-UA-15.2.05 | Proceed to full rollout when rolling batches healthy | Story | — | Pending | — |
| US-UA-15.2.06 | Respect maintenance windows for upgrade application | Story | — | Pending | — |
| FE-UA-15.3 | Per-Agent Upgrade & Auto-Rollback | Feature | — | Pending | — |
| US-UA-15.3.01 | Download and verify signed upgrade package per agent | Story | — | Pending | — |
| US-UA-15.3.02 | Apply sub-agent upgrade (stop, replace, verify, start) | Story | — | Pending | — |
| US-UA-15.3.03 | Apply Core upgrade via OS service manager restart | Story | — | Pending | — |
| US-UA-15.3.04 | Rollback to prior version on startup failure | Story | — | Pending | — |
| US-UA-15.3.05 | Report upgrade outcome with version and error detail | Story | — | Pending | — |
| FE-UA-15.4 | Module-Level Updates | Feature | — | Pending | — |
| US-UA-15.4.01 | Apply module-only update without touching other sub-agents or Core | Story | — | Pending | — |
| US-UA-15.4.02 | Verify integrity of new module binary | Story | — | Pending | — |
| US-UA-15.4.03 | Report module-update outcome per module | Story | — | Pending | — |
| FE-UA-15.5 | Kill Switch Activation | Feature | — | Pending | — |
| US-UA-15.5.01 | Disable AI actions globally, per group, or per device | Story | — | Pending | — |
| US-UA-15.5.02 | Disable Automation Engine globally, per group, or per device | Story | — | Pending | — |
| US-UA-15.5.03 | Disable Remote Assistance globally, per group, or per device | Story | — | Pending | — |
| US-UA-15.5.04 | Force data purge on a device via signed command | Story | — | Pending | — |
| US-UA-15.5.05 | Force disconnect into isolated mode | Story | — | Pending | — |
| US-UA-15.5.06 | Apply emergency config override bypassing locks where authorized | Story | — | Pending | — |
| US-UA-15.5.07 | Revoke Device Token decommissioning the device | Story | — | Pending | — |
| US-UA-15.5.08 | Activate quarantine mode (continue telemetry, stop outbound actions) | Story | — | Pending | — |
| FE-UA-15.6 | Heartbeat & Connection Health Reporting | Feature | — | Pending | — |
| US-UA-15.6.01 | Emit heartbeat every 60s with version, modules, resources, connectivity | Story | — | Pending | — |
| US-UA-15.6.02 | Report connection latency and uptime percentage | Story | — | Pending | — |
| US-UA-15.6.03 | Report per-sub-agent version and status | Story | — | Pending | — |
| US-UA-15.6.04 | Report active-task counts and pending-item counts | Story | — | Pending | — |

### EP-UA-16: Tamper Protection & Audit Trail

| Artifact ID | Title | Type | Version | Status | Updated |
|-------------|-------|------|---------|--------|---------|
| EP-UA-16 | Tamper Protection & Audit Trail | Epic | — | Pending | — |
| FE-UA-16.1 | TOTP Secret Provisioning & Rotation | Feature | — | Pending | — |
| US-UA-16.1.01 | Generate 160-bit TOTP shared secret on registration | Story | — | Pending | — |
| US-UA-16.1.02 | Deliver secret to agent over TLS during registration | Story | — | Pending | — |
| US-UA-16.1.03 | Store secret in encrypted credential store | Story | — | Pending | — |
| US-UA-16.1.04 | Rotate secret via signed fleet command | Story | — | Pending | — |
| US-UA-16.1.05 | Invalidate prior tokens after rotation | Story | — | Pending | — |
| FE-UA-16.2 | Offline-Capable TOTP Validation | Feature | — | Pending | — |
| US-UA-16.2.01 | Compute expected TOTP from secret and current time (HMAC-SHA-256, 30s, 6 digits) | Story | — | Pending | — |
| US-UA-16.2.02 | Accept tokens from previous, current, next window (±1 tolerance) | Story | — | Pending | — |
| US-UA-16.2.03 | Validate entirely locally without SaaS connectivity | Story | — | Pending | — |
| US-UA-16.2.04 | Increment fail counter on mismatch | Story | — | Pending | — |
| US-UA-16.2.05 | Enter 1h lockout after 5 failed attempts within 1h | Story | — | Pending | — |
| US-UA-16.2.06 | Queue lockout alert for SaaS even when offline | Story | — | Pending | — |
| FE-UA-16.3 | Protected Operations Enforcement | Feature | — | Pending | — |
| US-UA-16.3.01 | Require TOTP for agent uninstall | Story | — | Pending | — |
| US-UA-16.3.02 | Require TOTP for disabling a security module | Story | — | Pending | — |
| US-UA-16.3.03 | Require TOTP for changing SaaS URL | Story | — | Pending | — |
| US-UA-16.3.04 | Require TOTP for clearing agent data | Story | — | Pending | — |
| US-UA-16.3.05 | Require TOTP for disabling tamper protection itself | Story | — | Pending | — |
| US-UA-16.3.06 | Permit non-security setting changes without TOTP | Story | — | Pending | — |
| FE-UA-16.4 | Audit Event Catalog | Feature | — | Pending | — |
| US-UA-16.4.01 | Log agent lifecycle events (start, stop, reason, initiator) | Story | — | Pending | — |
| US-UA-16.4.02 | Log AI action executions and denials with full context | Story | — | Pending | — |
| US-UA-16.4.03 | Log runbook, package, scheduled task, custom-check executions | Story | — | Pending | — |
| US-UA-16.4.04 | Log Remote Assistance sessions with consent and recording reference | Story | — | Pending | — |
| US-UA-16.4.05 | Log configuration changes with old/new values and pusher identity | Story | — | Pending | — |
| US-UA-16.4.06 | Log authentication events including token refresh and failures | Story | — | Pending | — |
| US-UA-16.4.07 | Log compliance scan summaries and remediation actions | Story | — | Pending | — |
| US-UA-16.4.08 | Log patch operations including rollback events | Story | — | Pending | — |
| US-UA-16.4.09 | Log TOTP token usage including lockouts | Story | — | Pending | — |
| FE-UA-16.5 | Audit Retention & Shipping | Feature | — | Pending | — |
| US-UA-16.5.01 | Retain audit events locally for minimum 7 days | Story | — | Pending | — |
| US-UA-16.5.02 | Rotate local audit log to prevent disk exhaustion | Story | — | Pending | — |
| US-UA-16.5.03 | Ship audit events through Core pipeline reliably | Story | — | Pending | — |
| US-UA-16.5.04 | Preserve audit ordering at ingestion | Story | — | Pending | — |
| FE-UA-16.6 | Hardened Settings Refusal | Feature | — | Pending | — |
| US-UA-16.6.01 | Refuse remote change of allowlist signature verification key | Story | — | Pending | — |
| US-UA-16.6.02 | Refuse remote change of certificate pinning configuration | Story | — | Pending | — |
| US-UA-16.6.03 | Refuse remote change of core binary integrity checks | Story | — | Pending | — |
| US-UA-16.6.04 | Refuse remote change of audit logging enable-state | Story | — | Pending | — |
| US-UA-16.6.05 | Alert fleet on any attempt to push hardened settings | Story | — | Pending | — |
