# Unified Agent — Product Requirements Document

**Version:** 1.1 | **Date:** 2026-04-04

---

## 1. Overview

The organization operates separate ITSM and Observability platforms, each with its own agent. This creates resource contention, duplicate management overhead, and no shared context between IT operations and monitoring data.

The Unified Agent replaces both with a single modular agent that supports observability, IT operations, and AI-powered employee experience. Modules can be enabled or disabled based on device type and organizational need.

---

## 2. Agent Core

- The agent must have a lightweight core that handles orchestration, data forwarding, health monitoring, and configuration — with no domain-specific logic in the core itself
- All functional capabilities (metrics, logs, patching, etc.) must be delivered as independent modules that can be enabled or disabled without affecting other modules
- A module failure must not impact other running modules or the core
- Modules must be independently updatable without restarting the entire agent
- Each module must operate within a configurable resource budget (CPU, memory, network bandwidth)
- The overall agent must have a configurable global resource cap to ensure it never degrades the host machine
- The agent must buffer telemetry data locally during connectivity loss and replay it when connectivity is restored
- Buffered data must be prioritized — when storage is full, less critical data (asset snapshots) is evicted before critical data (metrics)
- The core must report agent health, module states, and resource usage to the SaaS platform at regular intervals
- If a module fails repeatedly, the agent must disable it and alert fleet management rather than retrying indefinitely

### Configuration Management
- The agent must support a YAML/JSON-based configuration file
- Configuration must be manageable from three sources: SaaS server (fleet management), Agent App UI, and local config file
- Configuration precedence (highest to lowest): SaaS server > Agent App UI > local config file > profile defaults
- SaaS must be able to lock specific settings so they cannot be overridden locally — used for security-critical settings (compliance enabled, audit logging on)
- SaaS must be able to mark settings as server-default-but-locally-overridable — used for operational settings (collection intervals, log paths)
- Some settings must be local-only and not managed by SaaS (proxy settings, local temp directory)
- Module selection and capabilities must be configurable from the same config — from SaaS, Agent App UI, and local config file
- Configuration changes must take effect without restarting the agent where possible (hot-reload)

### Agent CLI
- The agent must provide a local command-line interface for administration and troubleshooting
- Commands must include: status, module list, module enable/disable, config show (merged from all sources with source labels), config set, log viewing/tailing (filterable by module), restart (agent or specific module), diagnose (self-check), execution history, version, and uninstall
- The CLI is the primary local management interface on server and K8s profiles (where there is no Agent App)

### Agent API
- The agent must expose a local API for third-party integration
- **Localhost mode (default):** accessible only to processes on the same machine — for browser extensions, local scripts, or other applications that need to query agent status
- **Network mode (opt-in, disabled by default):** accessible from other machines with authentication required — for network access control systems, zero-trust solutions, or third-party management tools. Must be explicitly enabled via fleet management.
- Read-only endpoints: agent status, compliance posture, device identity, asset summary, custom attributes
- Optional write endpoints (with additional authorization): trigger a scan, submit a custom metric/event, request a runbook execution
- The API must not expose: chat history, credentials, full log data, or any employee-personal data

---

## 3. Device Profiles

The agent must support three deployment profiles. Profiles define which modules are enabled by default. Profiles are presets — administrators can override any module setting per device or device group via fleet management. Profile can be changed without reinstalling the agent.

### Endpoint (Employee Machine)
- Target: Windows/Mac desktops and laptops with a human user
- Includes Agent App for employee self-service and local administration
- Includes patch management with employee notification and deferral options
- Must implement adaptive throttling — reduce agent activity when the machine is under heavy user load
- Remote Assistance available on-demand
- Software Metering enabled by default

### Server (Infrastructure)
- Target: Windows/Linux servers (physical or VM) running services and databases
- No employee-facing UI — managed via CLI and fleet management
- APM (trace collection) enabled by default
- Patch deployment must respect configurable maintenance windows
- Must support pre/post patch scripts (e.g., drain connections before patching, verify health after)
- Software Metering disabled by default (enable per need)

### Kubernetes
- Deployed as a DaemonSet (one per node)
- Collects node metrics, container metrics, and container logs
- APM in receiver mode (application pods send traces to the local agent)
- Asset discovery limited to pod/container inventory
- Compliance limited to pod security standards and image policies
- No patch management, no Remote Assistance, no Agent App, no Software Metering
- Cluster-level observability (K8s events, cluster metrics, namespace/service inventory) planned as a follow-on

### Profile Capability Matrix

| Capability | Endpoint | Server | K8s |
|------------|----------|--------|-----|
| Metrics Collection | Yes | Yes | Yes |
| Log Collection | Yes | Yes (aggressive) | Yes (container) |
| APM / Traces | Off by default | Yes | Yes (receiver) |
| Asset Discovery | Full | Full | Pod/container only |
| Patch Management | Yes | Yes | No |
| Compliance | Yes | Yes | Limited |
| Automation Engine | Yes | Yes | Limited |
| Software Metering | Yes | Off by default | No |
| Remote Assistance | On-demand | On-demand | No |
| Agent App | Yes | No | No |

---

## 4. AI & Employee Experience

### Agent App (Employee + Admin Interface)
The Agent App is the local application on endpoint devices. It serves both employees and IT admins through a single app with role-based visibility.

- **Dashboard** — agent status, module health, device info (always visible)
- **Chat** — AI conversation, quick actions, ticket management (visible when AI module is enabled)
- **Notifications** — patch alerts, compliance issues, announcements, ticket updates (always visible)
- **Settings** — module configuration, connection settings, personalization (admin-restricted sections require elevated access)
- **Logs** — view agent logs filtered by module (admin only)
- **Activity** — runbook execution history, patch history, action history (admin only)
- System tray icon showing agent status and notification badges (always present)
- Notifications delivered through native OS notification system
- Runs in the user session with user-level privileges — never as SYSTEM/root
- Never executes actions directly — all actions route through the core
- Available on endpoint profile only

**Access control within the app:**
- Regular employee sees: basic Dashboard, Chat, Notifications, personalization Settings
- IT admin / local admin sees: full Dashboard, Settings, Logs, Activity, all configuration options
- Role determined by user's local admin status or a role pushed from SaaS

**Personalization:**
- Notification preferences (which to show, DND schedule)
- Chat preferences (language, quick action shortcuts)
- Stored per-user locally, optionally synced to SaaS (follows user to a new machine)

**When AI chat module is not enabled:**
- The Chat section is hidden, but the app still provides value — Dashboard, Notifications, Settings, Logs, Activity remain available
- The tray icon continues to show status and notification badges

### Ticket Deflection
The AI's primary goal is to resolve issues without creating a ticket:
1. **Local diagnosis** — agent gathers device context (CPU, memory, errors, installed software) before considering escalation
2. **Local resolution** — agent attempts safe auto-fixes (clear cache, restart application)
3. **Knowledge resolution** — SaaS AI searches knowledge base and similar past incidents
4. **Escalation (last resort)** — with employee confirmation, creates a ticket with full device context auto-attached

Even deflected issues must be logged in SaaS for analytics. If the same issue is deflected repeatedly across the organization, a proactive alert must fire to IT (trending issue detection).

### Action Execution
The AI can instruct the agent to perform actions on the device. Actions are categorized by risk:

| Tier | Name | Approval | Examples |
|------|------|----------|----------|
| 0 | Information only | None | Device status, IP, disk space, ticket status |
| 1 | Safe self-service | None (logged) | Clear cache, restart app, flush DNS |
| 2 | Elevated | Employee confirms | Install catalog software, apply patch |
| 3 | IT-approved | IT admin approval | Temp admin access, firewall changes |

### Action Governance
- Actions must be from a defined allowlist — the agent must never execute arbitrary commands from the AI
- The allowlist must be managed centrally in SaaS and synced to agents
- Every action must be audit-logged (who, what, when, result)
- Rate limits must be enforced per tier
- The AI must never be able to modify the agent's own configuration or disable security modules
- Different employees may have different action permissions based on their role
- Fleet management must be able to disable all AI actions instantly (globally, per group, or per device)

### Authentication
- On endpoints, the employee logs in with corporate credentials (SSO/AD). This registers both the device and the user.
- The device receives a persistent identity tied to its hardware — survives user switch, logout, or different user login
- The user identity is tied to the active login session — switches when a different user logs in
- The AI must always have the correct context for the current user on the current device
- On servers/K8s (no human user), an access key is used for registration

### Notifications to Employees
- Patch available (install now or defer)
- Compliance violation (auto-fix option or details)
- Low disk space (cleanup option)
- Known outage announcements
- Scheduled maintenance warnings
- Ticket status updates
- Remote assistance requests (Allow / Deny)
- Proactive issue detection ("VPN keeps disconnecting — want me to fix it?")
- ITOM data (alerts, logs, infrastructure metrics) must never be shown to employees — only employee-impacting announcements

### AI Intelligence
- Initial release: all AI inference in the SaaS platform (cloud)
- Future: local small language model (SLM) for offline AI capability

---

## 5. Module Capabilities

### 5.1 Metrics Collector
- Collect system metrics: CPU, memory, disk, network, uptime (+ battery on endpoints)
- Monitor processes: top N by resource usage, plus a configurable watch list
- Auto-detect and collect container metrics (Docker/Podman) when present
- Support pluggable integrations for databases (MySQL, PostgreSQL, SQL Server, Oracle), web servers, message queues, and custom applications
- Support Prometheus endpoint scraping for custom application metrics
- Collection frequency must be configurable and fleet-manageable
- On endpoints, must reduce collection frequency automatically when the machine is under heavy user load

### 5.2 Log Collector
- Collect OS event logs (Windows Event Log, Mac unified log, Linux syslog/journald)
- Tail application log files with configurable paths and wildcard support
- Collect container logs (Docker, K8s container stdout/stderr)
- Collect security-specific logs (Windows Security, auth.log, audit.log)
- Support multiple log formats: JSON, regex-based, syslog, multiline (stack traces)
- Support include/exclude filtering rules to reduce noise before data leaves the agent
- Support configurable sensitive data scrubbing (PII, credentials) before data is shipped
- Survive agent restarts without duplicate or missed logs
- Configurable rate limit to prevent runaway log collection

### 5.3 APM (Application Performance Monitoring)
- Act as a local trace receiver — applications instrumented with OpenTelemetry SDKs send traces to the agent
- Sample traces intelligently: keep all error/slow traces, sample normal traces at a configurable rate, support per-service sampling rules
- Compute service statistics locally (request rate, error rate, latency) and ship as metrics
- Enrich traces with device/host context for infrastructure correlation
- Correlate traces with log entries for unified debugging
- The agent does not instrument applications — it receives and forwards

### 5.4 Asset Discovery
- Discover and inventory hardware assets: CPU, RAM, disk, GPU, peripherals, serial numbers, BIOS
- Discover software assets: all installed applications with versions, running services
- Discover network configuration: IP, MAC, hostname, domain membership
- Discover user accounts, installed certificates (with expiry), and connected peripherals
- After the initial full scan, send only changes (added/removed/updated) to SaaS — not the full inventory every cycle
- Support pattern-based discovery: detect application types automatically by indicators (running process, listening port, config file) without per-device manual configuration
- Custom discovery patterns must be pushable via fleet management
- Support on-demand scan triggered by fleet management
- Scan frequency must be configurable

### 5.5 Patch Management
- Scan for missing OS and application patches
- Deploy patches based on policies defined in SaaS (auto-approve, manual approve, severity-based)
- Support configurable network bandwidth limits for patch downloads
- Resume interrupted downloads
- Verify patch integrity before installation
- Create a system restore point before patching for rollback capability
- Report live patch status to SaaS (downloading, installing, rebooting, verifying, complete, failed)
- Auto-rollback on failure with error reporting
- On endpoints: notify employee via Agent App, support configurable deferral (max count, max days, enforce after deadline)
- On servers: enforce maintenance windows, support pre/post scripts
- Support software package deployment from a company catalog with the same status tracking and policy controls

### 5.6 Compliance Management
- Evaluate devices against compliance policies: CIS benchmarks, ISO 27001, HIPAA, PCI-DSS, and custom policies
- Check categories: OS hardening, encryption, software policy, network security, user accounts, patch compliance, configuration settings
- Remediation behavior must be controlled by policy in SaaS (not hardcoded): report-only, auto-remediate, or remediate-with-approval — per check
- Continuous monitoring for critical checks (e.g., firewall state change, file integrity)
- Scheduled full scans (daily default, configurable) and on-demand scans
- Compliance reports must include: total checks, pass/fail, individual failure details with expected vs. actual, remediation actions taken
- On K8s: limited to pod security standards and container image policies

### 5.7 Automation Engine
The Automation Engine handles all task execution capabilities — runbooks, package deployment, scheduled tasks, and custom monitoring scripts.

#### Runbook Execution
- Execute multi-step runbooks for vulnerability remediation, standard procedures, and custom IT operations
- Support pre-defined runbooks from the platform (e.g., auto-generated vulnerability remediation steps)
- Support custom runbooks authored by IT admins with proper RBAC permissions
- Runbook steps may include: execute script, modify configuration, restart service, install package, file operation, wait/verify
- Execute steps sequentially with per-step status reporting to SaaS
- On step failure: configurable behavior — stop and rollback, skip, or continue
- Runbooks must be version-controlled — modifications preserve previous versions for audit and rollback
- Full execution history: who triggered, which runbook version, on which devices, step-by-step results, duration, outcome

#### Package Deployment
- Download packages from SaaS, cache server, or Remote Collector
- Supported package types: scripts (PowerShell, Bash, Shell, Batch), language scripts (Python, Go, JavaScript), executables, archives (ZIP, RAR — extract then execute)
- Verify package integrity (signature + hash) before execution — refuse unsigned packages
- Report real-time deployment status: downloading, extracting, executing, complete, failed
- Capture execution output (stdout/stderr) and exit code, report to SaaS
- Configurable execution timeout (default 30 minutes)
- Configurable execution user (SYSTEM, service account, or current user)
- Support configurable network bandwidth limits for downloads

#### Scheduled Tasks
- Agent must have a local scheduler engine for recurring task execution
- Schedules are defined in SaaS and pushed to the agent
- The scheduler must execute tasks locally at the defined times — including during connectivity loss (tasks don't depend on SaaS being reachable at execution time)
- Examples: clean recycle bin weekly, run disk cleanup monthly, collect diagnostic data daily
- Task execution results reported to SaaS on next connection

#### Custom Monitoring Scripts
- Run custom check scripts on a configurable schedule and report results as metrics or events
- Scripts can be pushed from SaaS (fleet management) or defined locally
- Agent must parse script output in a predefined format (similar to Datadog custom checks)
- Timeout and resource limits per script
- If a check script hangs or crashes, report it as a failed check and continue running other checks

#### Event-Driven Automation
- SaaS evaluates conditions based on telemetry data (e.g., "disk usage > 90% for 10 minutes") and triggers task execution on the agent
- The agent receives and executes the task via the Automation Engine
- The triggering logic and condition evaluation lives in SaaS, not in the agent

### 5.8 Software Metering
- Track application usage: which applications are launched, usage duration (foreground time), launch frequency, and which user
- Track last-used date per application to identify stale installations
- Report usage data to SaaS for software license compliance and cost optimization (e.g., "500 licenses purchased, 120 actively used")
- Must be configurable — enabled or disabled per device or device group via fleet management
- Default enabled on endpoint profile, default disabled on server profile, not applicable on K8s

#### AI Tool Monitoring (extension)
- Track usage of AI development tools: Claude Code, Copilot, Cursor, Codex, and other configurable tools
- Track: tool name and version, active usage time, session frequency
- Detection by process name, CLI binary, or IDE extension identifier
- **Privacy boundary:** must track usage metrics only (time, frequency). Must never track prompt content, generated code, files being edited, or screen content. This boundary must be explicit and enforced.

### 5.9 Remote Assistance
- Screen share (view only) and remote control for IT technicians
- Bidirectional file transfer (size and file-type limits per policy)
- In-session text chat and session recording for audit
- Must be on-demand only — zero resource usage when no session is active
- On endpoints, employee must explicitly consent before a session starts — no silent access
- Employee can pause sharing, revoke control, or end the session at any time
- Unattended access on servers must be configurable per policy
- Session timeout must be configurable (default 2 hours)
- The AI may suggest a remote assistance session when it determines visual troubleshooting is needed

---

## 6. Security & Governance

### Communication
- All connections must be encrypted (TLS 1.2+ minimum), no plaintext fallback
- Must support certificate pinning to prevent man-in-the-middle attacks
- Must support mutual TLS (mTLS) as an option for high-security customers

### Secrets
- No secret (tokens, credentials, keys) may be stored in plaintext — all must use OS-native encrypted storage
- Employee session tokens must be in-memory only, never written to disk
- Locally cached data (offline buffer, allowlist) must be encrypted at rest

### Agent Integrity
- All agent binaries must be code-signed
- The agent must verify integrity of its own module binaries before launching them
- Update packages must be signed and verified before installation
- The installation directory must be write-protected (only SYSTEM/root can modify)

### Tamper Protection
- Agent uninstallation must require a TOTP-based token — admin generates from SaaS portal, enters on device, agent validates locally without server connectivity (like authenticator apps)
- Protected admin settings changes (disabling security modules, changing SaaS URL, clearing agent data) must also require a TOTP token
- The TOTP shared secret is established during agent registration and stored in the agent's encrypted credential store
- Token validation must work offline — no SaaS connectivity required at the time of validation
- Non-security settings (collection intervals, log levels, personalization) must not require a token — local admin access is sufficient

### AI Action Security
- The agent must never execute arbitrary commands from the AI — only structured actions from a signed allowlist
- The allowlist must be cryptographically signed; the verification key must not be remotely changeable
- Action commands must include replay protection (nonce + timestamp)
- Role-based permissions must be enforced — employees can only trigger actions matching their role
- Rate limits and a circuit breaker must prevent runaway action execution

### Automation Engine Security
- Runbook execution and package deployment are a separate governance track from AI actions — they are triggered by IT admins or platform automation, not by employees via AI chat
- All packages must be signed — the agent must refuse to execute unsigned packages
- Custom runbooks must require proper RBAC permissions to create, modify, and deploy
- Runbook execution must be fully audit-logged with version tracking

### Privilege Model
- The Agent App must run with user-level privileges, not SYSTEM/root
- Actions requested through the Agent App must route through the core for privileged execution
- Modules should run at the minimum privilege level required for their function

### Network
- The agent must use outbound-only connections — no externally accessible listening ports (except the opt-in Agent API in network mode)
- Agents must not communicate peer-to-peer — all coordination through SaaS

### Audit
- Every security-relevant event must be logged: agent lifecycle, AI actions (executed and denied), runbook executions, package deployments, remote assistance sessions, config changes, authentication events, compliance scans, patch operations, tamper protection token usage
- Audit logs must be retained locally (minimum 7 days) in addition to being shipped to SaaS

### Fleet Kill Switches
- Disable AI actions (global / group / device)
- Disable Automation Engine (global / group / device)
- Disable Remote Assistance (global / group / device)
- Force data purge on a device
- Force disconnect (agent enters isolated mode)
- Emergency config override across the fleet
- Revoke device identity (decommission)
- Quarantine mode (continue monitoring, stop all actions and automation)

---

## 7. Communication & Fleet Management

### Connectivity
- The agent must support three connection modes: direct to SaaS, via an on-premise Remote Collector (relay), and via HTTP proxy
- The agent must reconnect automatically on connectivity loss and never stop trying
- During disconnection, all data collection and scheduled tasks must continue; data must buffer locally
- The agent must report connection health (uptime, latency) to SaaS

### Data Pipeline
- All telemetry data must flow through the core to SaaS via a single outbound connection (except Agent App chat, which has its own user-session connection)
- Data must be batched and compressed before shipping
- Bandwidth must be configurable globally and per data type
- When bandwidth is constrained, higher-priority data (metrics) must ship before lower-priority data (asset snapshots)
- If SaaS signals overload, the agent must back off and buffer locally rather than dropping data

### Fleet Configuration
- Push configuration changes remotely — per device, per group, or fleet-wide
- Support config groups with inheritance (device inherits from group, can override)
- Track config versions per agent
- Support config rollback to a previous version
- Most config changes must take effect without restarting the agent
- Security-critical settings must be lockable by SaaS (cannot be overridden locally)
- Certain hardened settings must not be remotely changeable (allowlist signing key, certificate pinning, audit logging, TOTP secret)

### Fleet Upgrades
- Push agent upgrades remotely
- Support rolling upgrades (batch-by-batch with health verification between batches)
- Support canary upgrades (small test group first, auto-halt if errors spike)
- Support module-level updates without touching other modules
- Automatic rollback to previous version on upgrade failure
- Support maintenance window scheduling for upgrades
- Configurable bandwidth limit for update downloads

### Fleet Troubleshooting
- Pull agent logs from specific devices on demand
- View real-time agent health, module states, and resource usage
- Remotely enable/disable modules
- Remotely restart agent or specific modules
- Remotely trigger on-demand scans (asset, compliance, patch)
- Remotely trigger runbook execution on target devices
- Remotely trigger clean uninstall (with TOTP token)

### Tagging & Grouping
- Auto-detected tags: OS, hostname, domain, profile, agent version
- Admin-defined tags pushed via fleet management: department, location, environment
- Custom tags in agent config
- All fleet operations must be scopeable by tags

---

## 8. Installation & Deployment

### Supported Platforms
- Windows (8+, Server 12+): MSI and EXE
- Mac (10.15+): PKG
- Linux (Debian-based): DEB via apt
- Linux (RHEL-based): RPM via yum/dnf
- Kubernetes (1.24+): Helm chart

### Installation
- Endpoint: interactive installer with profile/module selection, SSO login, or silent install via CLI/GPO/SCCM/Intune
- Server: silent install via package manager or CLI with access key
- K8s: Helm chart with values for profile, access key, and module configuration
- The SaaS UI must provide an install command generator — admin selects profile, OS, modules, and tags; UI generates the ready-to-use install command
- QR code option for endpoint installs — scan to auto-configure SaaS URL and settings
- The installer must detect existing old ITSM or Observability agents and warn before proceeding — never run both simultaneously

### Automation Support
- Official support for: Ansible, GPO, SCCM/MECM, Intune, Jamb, Terraform
- Community support for: Chef, Puppet (based on demand)

### Uninstall
- Uninstall must require a TOTP token (see Security — Tamper Protection)
- Clean uninstall must remove all binaries, configuration, local data, and service registrations
- All local sensitive data must be wiped
- Buffered data should be flushed to SaaS on best-effort before shutdown
- SaaS preserves historical data after device decommission
- Uninstall must be triggerable locally (with TOTP token) or remotely (via fleet management)

### Post-Install
- Agent must run an automated self-check: core running, modules healthy, SaaS connected, device registered, first data shipped
- Results must be reported to SaaS for fleet visibility
