# Unified Agent — Architecture & Capability Specification

## Document Status
- **Version:** 1.1
- **Last Updated:** 2026-04-04
- **Status:** All 7 sections validated and documented

---

## Table of Contents
1. [Agent Core Architecture](#1-agent-core-architecture)
2. [Device Profiles](#2-device-profiles)
3. [AI & Employee Experience](#3-ai--employee-experience)
4. [Module-by-Module Capabilities](#4-module-by-module-capabilities)
5. [Security & Governance Model](#5-security--governance-model)
6. [Communication & Fleet Management](#6-communication--fleet-management)
7. [Installation & Deployment](#7-installation--deployment)

---

## Context

The organization operates two separate platforms — ITSM and Observability — each with its own agent. This spec defines a **unified agent** that consolidates both into a single, modular agent supporting IT operations, observability, and employee experience through an AI-powered interface.

A separate **Remote Collector** product exists independently for: SNMP polling, credential-less discovery (nmap), and acting as a connection aggregation relay from on-premise agents to SaaS. The Remote Collector is out of scope for this document.

---

## 1. Agent Core Architecture

### 1.1 Process Model

**Decision: Multi-process architecture — lightweight core supervisor + separate sub-agent processes.**

Rationale:
- Process-level crash isolation — one sub-agent failure doesn't affect others
- OS-level resource isolation via cgroups (Linux) and Job Objects (Windows)
- Independent module updates — update and restart only the affected sub-agent
- Privilege separation — sub-agents can run at different privilege levels
- True enable/disable modularity — don't start a process, don't use resources

### 1.2 Core Supervisor

The core is a **thin orchestrator**. It never contains domain-specific logic.

**Core responsibilities:**
- Process lifecycle manager (start, stop, restart sub-agents with backoff)
- Health monitor (heartbeat checks on each sub-agent)
- Configuration manager (reads master config, distributes relevant sections to sub-agents)
- Uplink manager (single persistent connection to SaaS/remote collector for telemetry data + fleet management commands)
- Registration & authentication with SaaS
- Local data pipeline (receive data from sub-agents → buffer → batch → ship)
- Resource budget enforcer (monitor sub-agent resource usage, throttle/kill if exceeded)
- Self-update coordinator
- Local offline buffer (SQLite-based, for connectivity loss scenarios)
- Device context cache (assembles current device state from all sub-agents)

**NOT in core:**
- Any telemetry collection logic
- Any ITSM logic
- AI inference
- UI serving
- Any domain-specific functionality

The core should be small and stable enough that it rarely needs updating. All feature development happens in sub-agents.

### 1.3 Recommended Technology

- **Language:** Go (recommended — industry standard for agents; Datadog, Telegraf, and OpenTelemetry Collector are all Go)
- **IPC:** gRPC over local transport (unix domain sockets on Linux/Mac, named pipes on Windows) — recommended with rationale:
  - Structured contracts via protobuf
  - Bidirectional streaming (core pushes config, sub-agents stream telemetry)
  - Well-supported in Go and all major languages
  - Same protocol can extend to remote communication if needed
- **Final technology choices are at developer discretion**, but the above are strongly recommended.

### 1.4 Sub-Agent Lifecycle

Each sub-agent follows this state machine:

```
REGISTERED → STARTING → RUNNING → HEALTHY
                                     ↓ (failure)
                           UNHEALTHY → RESTARTING (with backoff)
                                     ↓ (max attempts exceeded)
                                   DISABLED (alert sent to fleet management)
```

**Restart policy — exponential backoff, max 5 attempts:**

| Attempt | Wait Time | Action |
|---------|-----------|--------|
| 1 | Immediate | Restart |
| 2 | 5 seconds | Restart |
| 3 | 15 seconds | Restart |
| 4 | 30 seconds | Restart |
| 5 | 60 seconds | Restart |
| 6 | — | Mark DISABLED, alert fleet management, stop retrying |

After DISABLED state, fleet management can remotely re-enable the sub-agent without requiring a full agent restart.

**Lifecycle rules:**
- Graceful shutdown: Core sends shutdown signal, sub-agent has configurable time to flush buffers, then force-kill
- Dependency ordering: Core maintains a simple dependency graph for startup ordering (e.g., asset discovery starts before compliance)
- On-demand sub-agents: Remote Assistance is not resident — Core launches it on request, binary exits when session ends

### 1.5 Data Pipeline

All telemetry data flows through the core:

```
Sub-agents → IPC (gRPC) → Core Data Pipeline → Buffer/Batch → Single WebSocket → SaaS
```

The core owns the single outbound data connection. Sub-agents never connect to SaaS directly (except the Agent App, which has its own user-session WebSocket — see Section 3).

### 1.6 Resource Isolation & Budgets

**Enforcement mechanism:**
- Linux: cgroups v2 per sub-agent (hard kernel-level limits)
- Windows: Job Objects per sub-agent (hard OS-level limits)
- Core monitors as a second layer — throttles sub-agents approaching limits before the OS kills them

**Per sub-agent resource budget (example — all values fleet-configurable):**

```yaml
sub_agents:
  metrics_collector:
    cpu_limit: 5%
    memory_limit: 100MB
    priority: critical        # never killed for budget
  log_collector:
    cpu_limit: 10%
    memory_limit: 150MB
    priority: critical
  apm:
    cpu_limit: 10%
    memory_limit: 200MB
    priority: normal
  asset_discovery:
    cpu_limit: 15%
    memory_limit: 200MB
    priority: normal
  patch_management:
    cpu_limit: 20%
    memory_limit: 300MB
    network_bandwidth: 5Mbps
    priority: normal
  compliance:
    cpu_limit: 10%
    memory_limit: 150MB
    priority: normal
  automation_engine:
    cpu_limit: 20%
    memory_limit: 300MB
    network_bandwidth: 5Mbps
    priority: normal
  software_metering:
    cpu_limit: 3%
    memory_limit: 80MB
    priority: low
  remote_assistance:
    cpu_limit: 15%
    memory_limit: 200MB
    priority: low             # on-demand, first to throttle
  agent_app:
    cpu_limit: 5%
    memory_limit: 200MB
    priority: low
```

**Global agent budget:**

```yaml
agent:
  total_cpu_limit: 30%
  total_memory_limit: 512MB
  network_rate_limit: 10Mbps
```

**Target resource footprint:**

| Profile | RAM (Steady State) | CPU (Steady State) | RAM (Peak) | CPU (Peak) |
|---------|-------------------|--------------------|------------|------------|
| Core only | 30-50 MB | <0.5% | 80 MB | 1% |
| Core + Metrics + Logs | 150-200 MB | 2-3% | 300 MB | 5% |
| Core + Full Observability | 200-300 MB | 3-5% | 400 MB | 8% |
| Full agent (all modules) | 400-500 MB | 5-8% | 700 MB | 15% |
| Agent App (user session) | 80-120 MB | <1% (idle) | 200 MB | 3% |

Default full-agent footprint must not exceed 500MB RAM and 10% CPU in steady state. Individual module budgets are configurable via fleet management.

### 1.7 Offline Buffer & Local Storage

When connectivity to SaaS is lost, the core buffers data locally.

- **Storage engine:** SQLite (single file, zero config, battle-tested, cross-platform)
- **Data format:** OTLP protobuf (metrics, logs, traces stored in native format for seamless replay)
- **Buffer size:** Configurable with hard cap (default 500MB, max 2GB)

**Buffer partitioning by data type:**

```yaml
offline_buffer:
  total_size: 500MB
  partitions:
    metrics: 30%       # 150MB — small payloads, many data points
    logs: 40%          # 200MB — medium payloads
    traces: 20%        # 100MB — large payloads, fewer stored
    other: 10%         # 50MB — asset, compliance, etc.
  eviction: oldest_first_within_partition
```

**Eviction priority (when partition is full, drop in this order):**
1. Asset/compliance data (Priority 4) — can be re-collected on reconnect
2. Traces (Priority 3) — large, useful but reconstructable
3. Logs (Priority 2) — important for incident investigation
4. Metrics (Priority 1) — small, critical for alerting continuity

**Replay on reconnect:**
- FIFO within each partition
- Rate-limited to 2x normal throughput (don't flood server)
- Backpressure-aware (respect server push-back)

### 1.8 Configuration Management

**Decision: 3-source config model with lock semantics — SaaS server push > Agent App UI > local config file (agent.yaml) > profile defaults.**

Configuration precedence, highest to lowest:
1. **SaaS server push** — fleet management pushes config, can lock settings
2. **Agent App UI** — local admin changes via the Agent App settings panel
3. **Local config file** — `agent.yaml` (or `agent.json` as alternative)
4. **Profile defaults** — built-in defaults per profile (endpoint/server/k8s)

**Config file format:** YAML is primary. JSON supported as an alternative for environments that prefer structured config management. The core auto-detects format by file extension.

**Lock model implementation:**

Each setting carries metadata tracking its source and lock status:

```yaml
# Each setting has a source and lock status
settings_metadata:
  compliance.enabled:
    value: true
    source: server        # server | local_ui | config_file | profile_default
    locked: true           # server-locked, cannot be overridden locally
  metrics_collector.interval:
    value: 30s
    source: server
    locked: false          # server-default, locally overridable
  proxy.url:
    value: "http://proxy.internal:3128"
    source: config_file
    locked: false          # local-only
```

**Lock categories:**

| Lock Type | Behavior | Use Case |
|-----------|----------|----------|
| `server_locked` | Cannot be overridden locally — Agent App UI shows as read-only, config file changes ignored | Security-critical: compliance enabled, audit logging, tamper protection |
| `server_default` | Server provides value, but local override allowed | Operational: collection intervals, log paths, bandwidth limits |
| `local_only` | Not managed by SaaS, purely local | Environment-specific: proxy settings, local temp directory |

**Config merge logic:**

On startup, core executes the following merge sequence:

```
1. Load profile defaults (built into binary per profile type)
2. Overlay config file (agent.yaml) — local values override profile defaults
3. Overlay local UI settings (stored in local UI preferences store)
4. Overlay server-pushed settings — locked settings always win, unlocked overlay
5. Validate merged config against schema
6. Distribute relevant sections to sub-agents via IPC
```

**Hot-reload:**

- Core watches `agent.yaml` for changes using `fsnotify` (cross-platform file watcher)
- Server push triggers immediate reload (config delta arrives via WebSocket)
- Most settings are hot-reloadable without sub-agent restart:
  - Collection intervals, log paths, filter rules, tags, bandwidth limits
- Settings requiring sub-agent restart are flagged in schema:
  - Listen addresses (APM ports), IPC transport changes, credential store changes
- Core handles hot-reload: validates new config → distributes to affected sub-agents → sub-agents apply or request restart → core reports result to SaaS

**Configuration schema:**

```yaml
# agent.yaml — master config file
agent:
  profile: endpoint
  saas_url: "wss://ingest.pmg-platform.com"
  
  modules:
    metrics_collector:
      enabled: true
      interval: 30s
    log_collector:
      enabled: true
    # ... (all modules configurable here)

  proxy:
    url: "http://proxy.internal:3128"
    no_proxy: ["localhost", "127.0.0.1"]

  local:
    temp_directory: "/var/tmp/pmg-agent"
    log_level: info
```

**CLI integration:**

`pmg-agent config show` outputs the effective merged config with source labels per setting:

```
$ pmg-agent config show
compliance.enabled          = true           [server, locked]
metrics_collector.interval  = 30s            [server]
metrics_collector.enabled   = true           [profile_default]
proxy.url                   = http://proxy.internal:3128  [config_file]
log_collector.rate_limit    = 10MB/min       [local_ui]
```

### 1.9 Agent CLI

**Decision: Single binary with subcommand mode — `pmg-agent` serves as both the core daemon and the CLI tool.**

When invoked without the `service` subcommand (or when a management subcommand is used), the binary operates in CLI mode — connecting to the running core via local IPC (gRPC over named pipe on Windows, unix domain socket on Linux/Mac).

**Binary:** `pmg-agent` (same binary as core supervisor)

**Commands:**

| Command | Description |
|---------|-------------|
| `pmg-agent status` | Agent health, module states, connection status, uptime, config version |
| `pmg-agent modules list` | Enabled/disabled modules with status, version, and resource usage |
| `pmg-agent modules enable <name>` | Enable a module (respects server locks) |
| `pmg-agent modules disable <name>` | Disable a module (respects server locks on security modules) |
| `pmg-agent config show` | Effective config merged from all sources, with source labels per setting |
| `pmg-agent config set <key> <value>` | Set a local config value (respects server locks — locked settings rejected with message) |
| `pmg-agent logs [--module <name>] [--tail] [--lines N]` | View or tail agent logs, filterable by module |
| `pmg-agent restart [module]` | Restart entire agent or a specific module |
| `pmg-agent diagnose` | Run self-check: connectivity, module health, config validity, disk space, cert expiry |
| `pmg-agent history [--type runbook\|patch\|package]` | View execution history (runbooks, patches, package deployments) |
| `pmg-agent version` | Agent core version, module versions, build info |
| `pmg-agent uninstall --token <TOTP>` | Clean uninstall (requires valid TOTP token — see Section 5) |

**IPC communication:**

The CLI communicates with the running core via the same local IPC transport used by sub-agents:
- Windows: gRPC over named pipe (`\\.\pipe\pmg-agent`)
- Linux/Mac: gRPC over unix domain socket (`/var/run/pmg-agent.sock`)
- If core is not running, CLI reports "Agent core is not running" and exits with error code

**Output formats:**

- **Human-readable (default):** Formatted tables and text for terminal use
- **JSON (`--json` flag):** Structured JSON output for scripting and automation

```bash
# Human-readable (default)
$ pmg-agent status
Agent Status: HEALTHY
Uptime: 14d 6h 23m
Profile: endpoint
Config Version: cfg-v42
Connection: connected (latency: 42ms)
Modules: 6 running, 0 failed, 1 disabled

# JSON for scripting
$ pmg-agent status --json
{
  "status": "healthy",
  "uptime_seconds": 1234980,
  "profile": "endpoint",
  "config_version": "cfg-v42",
  "connection": { "status": "connected", "latency_ms": 42 },
  "modules": { "running": 6, "failed": 0, "disabled": 1 }
}
```

**CLI is the primary management interface** on server and K8s profiles where there is no Agent App.

### 1.10 Agent API

**Decision: Local REST API for third-party integration — localhost-only by default, opt-in network mode with authentication.**

The Agent API enables other software on the machine (or optionally on the network) to query agent status, compliance posture, and device info. Use cases include browser extensions, zero-trust NAC solutions, local scripts, and third-party management tools.

**Two modes:**

| Mode | Bind Address | Authentication | Use Case |
|------|-------------|---------------|----------|
| **Localhost (default)** | `127.0.0.1:9100` | None required (local process trust) | Browser extensions, local scripts, same-machine integrations |
| **Network (opt-in)** | `0.0.0.0:<port>` | API key required (managed via fleet management) | NAC systems, zero-trust solutions, remote integrations |

**Transport:** REST API over HTTPS
- Localhost mode: self-signed certificate (generated at install, renewed annually)
- Network mode: proper certificate (provisioned via fleet management or ACME)

**Endpoints:**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/status` | Read | Agent health, version, uptime, module states |
| `GET` | `/api/v1/compliance` | Read | Compliance posture summary (pass/fail count, policy name, score) |
| `GET` | `/api/v1/device` | Read | Device identity, registration status, profile, tags |
| `GET` | `/api/v1/assets/summary` | Read | OS info, software list, hardware summary |
| `GET` | `/api/v1/attributes` | Read | Custom key-value attributes (admin-defined via fleet management) |
| `POST` | `/api/v1/scan` | Write (auth required) | Trigger asset/compliance/patch scan |
| `POST` | `/api/v1/metrics` | Write (auth required) | Submit a custom metric data point |
| `POST` | `/api/v1/events` | Write (auth required) | Submit a custom event |

**What the API never exposes:**
- Chat history, employee conversation data
- Credentials, secrets, tokens
- Full log data (use fleet management for log collection)
- Any employee-personal data

**Rate limiting:**

| Mode | Limit | Rationale |
|------|-------|-----------|
| Localhost | 100 requests/minute | Generous — local integrations need fast queries |
| Network | 30 requests/minute | Conservative — network exposure requires throttling |

**Configuration:**

```yaml
agent_api:
  enabled: true
  mode: localhost                 # localhost | network
  port: 9100
  network:
    bind: "0.0.0.0"
    api_key: secrets://agent_api_key
    allowed_ips: ["10.0.0.0/8"]  # optional IP allowlist
```

**Implementation notes:**
- The API runs as a goroutine within the core process (not a separate sub-agent)
- Reads data from the device context cache (same cache used by sub-agents)
- Write endpoints (scan, metrics, events) route through core's standard pipeline
- Network mode must be explicitly enabled via fleet management — cannot be enabled locally without server approval (security control)

---

## 2. Device Profiles

### 2.1 Overview

Profiles are **presets, not constraints**. They set sane defaults for which modules are enabled and how they're configured. Admins can override any setting per device or device group via fleet management.

- Profile is selected at install time
- Profile is changeable via fleet management without reinstalling
- Three profiles: Endpoint, Server, Kubernetes

Docker is **not a separate profile** — it's a deployment mechanism. Docker containers on a server use the Server profile. Docker in K8s uses the K8s profile. The Metrics Collector has a Docker integration that auto-detects the Docker daemon and collects container metrics.

### 2.2 Profile: Endpoint (Employee Machine)

**Target:** Windows/Mac desktops and laptops with a human user.

**Primary purpose:** Employee experience + IT management of the device.

**Users:** Employee (via Agent App) and IT admins (via fleet management).

| Module | Default State | Notes |
|--------|--------------|-------|
| Metrics Collector | Enabled (30s interval) | System metrics, process top-N |
| Log Collector | Enabled | Event logs, configured app logs |
| APM | Disabled | Can be enabled for developer machines |
| Asset Discovery | Enabled (6h scan) | Full hardware + software inventory |
| Patch Management | Enabled | OS + application catalog patches |
| Compliance | Enabled | CIS benchmarks, corporate policy |
| Automation Engine | Enabled | Runbooks, packages, scheduled tasks |
| Software Metering | Enabled | Application usage tracking (default on for endpoint) |
| Remote Assistance | On-demand | Launched by IT technician request |
| Agent App | Enabled | Runs in user session |

**Resource target:** 200-300MB RAM, 3-5% CPU steady state. Agent App: 80-120MB additional (user session).

**Adaptive throttling:** When system CPU > 80% for 30s, collection intervals increase. When CPU > 90%, further reduction. Returns to normal when CPU < 70% for 60s. The agent must never degrade the employee's work experience.

**Privilege model:**
- Core + most sub-agents: SYSTEM (Windows) / root (Mac)
- Agent App: Runs as logged-in user (no elevated privileges)
- Remote Assistance: Launched as SYSTEM, requires technician auth + employee consent

### 2.3 Profile: Server (Infrastructure)

**Target:** Windows/Linux servers — physical or VM — running services and databases.

**Primary purpose:** Full observability + infrastructure management.

**Users:** IT admins and SREs via fleet management only. No human user on the machine.

| Module | Default State | Notes |
|--------|--------------|-------|
| Metrics Collector | Enabled (10s interval) | System + service-specific integrations |
| Log Collector | Enabled (aggressive) | System, app, database, security logs |
| APM | Enabled | Trace receiver for instrumented services |
| Asset Discovery | Enabled (6h scan) | Full hardware + software inventory |
| Patch Management | Enabled | OS + server app patches, maintenance windows |
| Compliance | Enabled (hardened) | Server-specific CIS benchmarks, audit |
| Automation Engine | Enabled | Runbooks, packages, scheduled tasks |
| Software Metering | Disabled (default) | Enable per need for license tracking |
| Remote Assistance | On-demand | For IT admin troubleshooting |
| Agent App | **Not available** | No human user on the machine |

**Resource target:** 400-500MB RAM, 5-8% CPU steady state. Peak during scans/patches: 700MB RAM, 15% CPU.

**Key differences from Endpoint:**
- No adaptive throttling — but respects configured limits
- Higher collection frequency (10s vs 30s)
- More aggressive log collection (larger buffers, more sources)
- APM enabled by default
- Maintenance window support for patch deployment
- Pre/post scripts for patching (drain connections, verify service health)

### 2.4 Profile: Kubernetes

**Target:** Kubernetes clusters — on-prem, EKS, AKS, ECS.

**Deployment:** DaemonSet (one agent per node). Cluster-level Deployment planned for later.

| Module | Default State | Notes |
|--------|--------------|-------|
| Metrics Collector | Enabled (15s interval) | Node + container metrics via kubelet/cAdvisor |
| Log Collector | Enabled | Container logs from /var/log/containers/ |
| APM | Enabled (receiver mode) | Pods send traces to local DaemonSet agent |
| Asset Discovery | Enabled (limited) | Pod/container inventory only, no hardware |
| Patch Management | **Not available** | K8s replaces pods, doesn't patch them |
| Compliance | Enabled (limited) | Pod security standards, image policies |
| Automation Engine | Enabled (limited) | Scheduled tasks and custom checks only |
| Software Metering | **Not available** | No human user / not applicable |
| Remote Assistance | **Not available** | Use kubectl exec |
| Agent App | **Not available** | No human user |

**Resource target:** 150-250MB RAM, 2-4% CPU per node.

**K8s-specific notes:**
- Configured via Helm chart values, not runtime module loading
- Same Go binary with K8s profile flag
- Future phase: Cluster-level Deployment for K8s events, kube-state-metrics, namespace/service inventory

### 2.5 Profile Comparison Matrix

| Capability | Endpoint | Server | K8s (DaemonSet) |
|------------|----------|--------|------------------|
| Metrics Collection | Yes (30s) | Yes (10s) | Yes (15s) |
| Log Collection | Yes | Yes (aggressive) | Yes (container) |
| APM / Traces | Off (default) | Yes | Yes (receiver) |
| Asset Discovery | Full (HW+SW) | Full (HW+SW) | Pod/container only |
| Patch Management | Yes | Yes | No |
| Compliance | Yes | Yes (hardened) | Limited (pod security) |
| Automation Engine | Yes | Yes | Limited |
| Software Metering | Yes | Off by default | No |
| Remote Assistance | On-demand | On-demand | No |
| Agent App | Yes | No | No |
| Adaptive Throttling | Yes | No | No |
| Default RAM | 200-300MB | 400-500MB | 150-250MB |
| Default CPU | 3-5% | 5-8% | 2-4% |
| Target user | Employee + IT | SRE / IT | SRE / DevOps |

### 2.6 Profile Configuration

```yaml
agent:
  profile: endpoint       # endpoint | server | kubernetes

  # Profile sets defaults, everything is overridable:
  modules:
    metrics_collector:
      enabled: true
      interval: 30s
    log_collector:
      enabled: true
    apm:
      enabled: false      # off by default on endpoint, admin can enable
    asset_discovery:
      enabled: true
      scan_interval: 6h
    patch_management:
      enabled: true       # admin can disable if using another tool
    compliance:
      enabled: true
    automation_engine:
      enabled: true
    software_metering:
      enabled: true       # default on for endpoint, off for server
    remote_assistance:
      mode: on_demand
    agent_app:
      enabled: true       # only applicable on endpoint profile
```

---

## 3. AI & Employee Experience

### 3.1 Overview

The Agent App is the employee-facing component of the unified agent. It runs as a **Tauri application** (Rust + web frontend) in the user session. It provides a Dashboard, AI Chat, Notifications, Settings, Logs, and Activity sections. Its primary goal is **ticket deflection** — resolve issues locally before escalating to IT — while also serving as the local management interface for IT admins on endpoint devices.

### 3.2 Authentication Model

**Two authentication modes based on profile:**

**Endpoint profile (with employee):**
- Employee installs agent and logs in with corporate credentials (SSO/AD)
- SaaS generates a **Device Token** tied to hardware fingerprint (motherboard serial + OS installation ID)
- Device Token is permanent, user-independent — used by Core for telemetry and fleet management
- Employee identity is used by Agent App for user-session communication
- Device Token stored in protected local storage (Windows: DPAPI-encrypted, Mac: Keychain, Linux: root-only file)

**Server / K8s profile (headless):**
- IT admin provides an access key or org-level API key during installation
- Agent registers with SaaS using access key
- No user session, no Agent App

**Multi-user device handling:**

```
DEVICE LEVEL (always running, SYSTEM):
  Core registered as: device_id (DVC-X123)
  Auth: Device Token (hardware-bound, permanent)
  Connection: Persistent WebSocket for telemetry + fleet commands
  Behavior on user switch: UNCHANGED — same device, same token, same telemetry

USER SESSION LEVEL (per logged-in user):
  Agent App registered as: employee identity (e.g., rakesh@company.com)
  Auth: Employee SSO/AD credentials
  Connection: WebSocket for chat (active only when user is logged in)
  Behavior on user switch: Previous user's Agent App exits, new user's Agent App starts with their identity
```

**AI context composition:** SaaS receives two identifiers — `device_id` + `user_id`. Device ID pulls device health, metrics, assets. User ID pulls user's tickets, history, permissions. Both are combined for accurate context regardless of which user is logged in.

**Hardware fingerprint for Device Token:**
- Windows: Motherboard serial + OS installation ID
- Mac: Hardware UUID
- Linux: machine-id + DMI serial
- VM clone detection: Different fingerprint → registers as new device (correct behavior)
- Reimage detection: Partial fingerprint match → SaaS offers to re-link

### 3.3 Communication Model

**Two separate WebSocket connections from the endpoint agent:**

1. **Core → SaaS:** Device-level, always on. Carries telemetry data + fleet management commands. Authenticated with Device Token.
2. **Agent App → SaaS:** User-session level, active during user login. Carries chat messages + AI actions. Authenticated with employee identity.

**Why two connections (not one):**
- Different auth contexts (device vs. user)
- Different reliability requirements (chat must be responsive even if data pipeline is congested)
- Different data sensitivity (chat may contain employee intent/sensitive questions)
- Different lifecycle (chat tied to user login/logout, data pipeline runs 24/7)

**Action execution flow:** SaaS → Agent App WebSocket → IPC → Core → Action Executor → appropriate sub-agent. The Agent App itself never executes anything directly.

### 3.4 Ticket Deflection Model

The AI's primary job is to **resolve, not escalate**. The deflection flow:

```
Step 1: LOCAL DIAGNOSIS
  Agent collects device context (metrics, logs, asset info, recent errors)
  
Step 2: LOCAL RESOLUTION (auto-remediation)
  Agent attempts safe fixes: clear cache, restart service, etc.
  If resolved → log as "deflected interaction" in SaaS → DONE
  
Step 3: CLOUD KNOWLEDGE RESOLUTION
  SaaS AI searches KB articles, similar incidents, known resolutions
  Proposes solution to employee, may require confirmation for execution
  If resolved → log as "deflected interaction" in SaaS → DONE
  
Step 4: ESCALATION (last resort)
  AI: "I couldn't fix this. Want me to create a ticket?"
  Employee confirms → ticket created with full device context auto-attached:
    - Device specs (from asset discovery)
    - Error logs (from log collector)
    - Performance data (from metrics)
    - Steps already attempted by AI
    - Employee's description
    - Compliance status
    - Software versions
```

**Deflection analytics:** Even when no ticket is created, every resolved interaction is logged in SaaS for analytics — common issues, fix success rate, AI performance. If the same issue is deflected 10+ times across the org, a proactive alert fires to IT ("trending issue detected").

### 3.5 Agent App — User Interface

**System tray icon (always present on Endpoint profile):**
- Color indicates status: Green (healthy), Yellow (issue/notification), Red (error)
- Click/hover reveals: agent status, pending notifications, quick links (Open Chat, View Requests, Settings)

**Main chat window (Tauri app):**
- Conversational interface with quick action buttons (Report issue, Request software, Password reset, My tickets)
- Multi-turn conversation with context
- Employee can see action execution progress in real-time
- Feedback prompt after resolution: "Did this fix your issue?"

### 3.6 Action Execution — Four-Tier Model

| Tier | Name | Approval | Examples |
|------|------|----------|----------|
| 0 | Information only | None | Device status, ticket status, IP, disk space |
| 1 | Safe self-service | None (auto-logged) | Clear cache, restart app, flush DNS, reconnect network |
| 2 | Elevated actions | Employee confirms on screen | Install catalog software, apply patch, run diagnostic |
| 3 | IT-approved actions | IT admin approval workflow | Temp admin access, firewall changes, registry edits |

**Action format:** Structured commands from a finite allowlist, **NEVER arbitrary code execution**. SaaS sends `{"action": "restart_application", "params": {"name": "outlook"}}`. The agent maps action IDs to its own OS-specific implementation.

**Allowlist management:**
- Managed server-side in SaaS
- Synced to agent via fleet management (refresh interval: 1h)
- Fallback: use cached allowlist if SaaS unreachable

### 3.7 Action Governance

| Control | Description |
|---------|-------------|
| Structured allowlist | Only predefined action IDs, never arbitrary commands |
| Server-managed | Allowlist pushed to agent via fleet management |
| Audit trail | Every action logged: who, what, when, result, AI session ID |
| Rate limiting | Max 5 actions/minute, max 10 Tier 2 actions/hour |
| Hard guardrails | AI cannot: execute raw commands, modify agent config, disable security modules |
| Role-based access | Different employees may have different action permissions |
| Kill switch | Fleet management can disable AI actions globally or per device |

### 3.8 Proactive Notifications

| Event | Notification | Action Offered |
|-------|-------------|----------------|
| Patch available | "3 updates ready to install" | Install now / Remind later |
| Compliance violation | "Security policy issue detected" | Fix automatically / Learn more |
| Disk space low | "Less than 10% disk space" | Clean up / Dismiss |
| Known outage | "Office 365 is experiencing issues. IT is aware." | OK |
| Scheduled maintenance | "VPN maintenance tonight 10PM-12AM" | OK |
| Ticket update | "Your ticket INC-1234 resolved" | View / Reopen |
| Remote assistance | "IT admin wants to connect" | Allow / Deny |
| Proactive detection | "VPN keeps disconnecting. Want me to fix?" | Yes / No |

**Notification rules:**
- Delivered through native OS notification system (Windows toast, Mac notification center)
- Rate limited (fleet-configurable max per hour)
- Respects OS Do Not Disturb / Focus mode settings
- Priority: Critical (always show), Normal (respect DND), Low (silent, in tray only)

**Boundary: What is NEVER shown to employees:**
- ITOM alerts, raw logs, infrastructure metrics, network topology, other devices' data
- Employee sees **impact on them** ("email is down"), never **technical cause** ("Exchange OOM killed")
- SaaS translates ITOM events into employee-friendly announcements when relevant

### 3.9 ITSM Integration via Chat

| Capability | Description |
|------------|-------------|
| Create incident | With full device context auto-attached, after employee confirmation |
| Create service request | Software, access, hardware requests |
| Check ticket status | "What's happening with my ticket?" |
| Add to existing ticket | "This is related to my ticket from yesterday" |
| Approve/reject workflows | If employee is an approver, handle in chat |
| Resolution feedback | "Did this fix your issue?" → feeds AI learning |

### 3.10 Agent App Technical Specifications

**App Sections:**

| Section | Visibility | Purpose |
|---------|-----------|---------|
| Dashboard | Always | Agent status, module health, device info |
| Chat | When AI module enabled | AI conversation, quick actions, tickets |
| Notifications | Always | Alerts, announcements, ticket updates |
| Settings | Always (admin sections need elevated access) | Config, modules, personalization |
| Logs | Admin only | Agent logs, filterable by module |
| Activity | Admin only | Runbook/patch/package execution history |

**Role-based access within the app:**

| Role | Dashboard | Chat | Notifications | Settings | Logs | Activity |
|------|-----------|------|--------------|----------|------|----------|
| Regular employee | Basic (status, device info) | Full (when AI enabled) | Full | Personalization only | No | No |
| IT admin / local admin | Full (detailed module health) | Full | Full | Full (modules, config, connection) | Full | Full |

Role is determined by: user's local admin status on the device, or a role explicitly pushed from SaaS fleet management.

**Personalization (stored per-user):**
- Notification preferences: which categories to show, DND schedule, quiet hours
- Chat preferences: language, quick action shortcuts, conversation history display
- Storage: per-user local storage (`%APPDATA%\PMG\AgentApp\{user}\prefs.yaml` on Windows, `~/Library/Application Support/PMG/AgentApp/prefs.yaml` on Mac)
- Optional SaaS sync: preferences can sync to SaaS so they follow the user to a new machine (opt-in via fleet policy)

**When AI chat module is not enabled:**
- The Chat section is hidden, but the app still provides value — Dashboard, Notifications, Settings, Logs, Activity remain available
- The tray icon continues to show status and notification badges

| Aspect | Specification |
|--------|---------------|
| Framework | Tauri (Rust backend + web frontend) |
| UI framework | React or Vue (developer's choice) |
| Runs as | User-session process (not SYSTEM) |
| Sections | Dashboard, Chat, Notifications, Settings, Logs, Activity |
| Connection to SaaS | WebSocket (TLS), employee identity auth |
| Connection to Core | IPC (gRPC over named pipe / unix socket) |
| Offline behavior | Dashboard shows cached device status, chat unavailable (future: offline chat with local SLM) |
| Tray icon | Native OS system tray |
| Notifications | Native OS notification system |
| Auto-start | Starts with user login (configurable) |
| Multi-user | Per-user session; user switch = new app session, new identity, new personalization |
| Role-based UI | Employee: Dashboard, Chat, Notifications, personalization. Admin: full access to all sections. |

### 3.11 AI Intelligence Location

- **Current:** Cloud only — all inference happens in SaaS platform
- **Future:** Hybrid — local SLM for offline operation and faster response for common queries

---

## 4. Module-by-Module Capabilities

### 4.1 Metrics Collector

**Purpose:** Collect system, application, container, and custom metrics. Ship via core pipeline in OTLP format.

**Data collected by profile:**

| Category | Endpoint | Server | K8s |
|----------|----------|--------|-----|
| System | CPU, memory, disk, network, battery, uptime | CPU, memory, disk, network, uptime, load avg | Node CPU, memory, disk, network |
| Process | Top N by CPU/memory, monitored list | All processes or filtered set | N/A (container metrics) |
| Container | Docker if present (optional) | Docker/Podman if present | All containers via kubelet/cAdvisor |
| Application | Not default | DB, web server, MQ integrations | Pod-level application metrics |
| Custom | Not default | StatsD / Prometheus scraping | Prometheus scraping |
| Agent self-metrics | Core + sub-agent health | Core + sub-agent health | Core + sub-agent health |

**Integration model (Server/K8s):**

Application-specific metrics are collected through integrations — pluggable Go packages with a standard interface:

```yaml
metrics_collector:
  system:
    enabled: true
    interval: 30s                              # profile default

  process:
    enabled: true
    mode: top_n                                # top_n | monitored_list | all
    top_n: 20
    monitored:
      - name: "outlook.exe"
      - name: "sqlservr.exe"

  integrations:                                # server/K8s primarily
    mysql:
      enabled: true
      host: localhost
      port: 3306
      credentials: secrets://mysql_monitor     # never plaintext
      metrics: [query_performance, connection_pool, replication_status]
      interval: 15s

    postgresql:
      enabled: true
      # similar structure

    nginx:
      enabled: true
      status_url: http://localhost/nginx_status

    custom_prometheus:
      enabled: true
      endpoints:
        - url: http://localhost:9090/metrics
          namespace: "myapp"
```

**Key decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Wire format | OTLP (protobuf) | Industry standard |
| Collection engine | OpenTelemetry SDK embedded | Don't reinvent the wheel |
| Integration architecture | Each integration is a Go package with standard interface | Easy to extend |
| Metric types | Gauge, Counter, Histogram, Summary | Standard OTLP types |
| Tagging | Every metric tagged with device_id, profile, org_id + custom tags | SaaS filtering/grouping |

**Adaptive throttling (Endpoint profile):**
- System CPU > 80% for 30s → interval doubles (30s → 60s)
- System CPU > 90% → interval quadruples (30s → 120s)
- System CPU < 70% for 60s → return to normal interval

### 4.2 Log Collector

**Purpose:** Collect, parse, filter, and forward logs from system, application, and container sources. Ship via core pipeline in OTLP format.

**Sources by profile:**

| Source | Endpoint | Server | K8s |
|--------|----------|--------|-----|
| OS event logs | Windows Event Log, Mac unified log | syslog, journald, Windows Event Log | Node syslog/journald |
| Application logs | Configured app log files | App, DB, web server logs | N/A (container logs) |
| Container logs | Docker (if present) | Docker/Podman | /var/log/containers/*, stdout/stderr |
| Security logs | Windows Security, auth.log | Same + audit.log | Node audit logs |
| Custom log files | Configured paths | Configured paths | N/A |
| Agent logs | Core + sub-agent logs | Core + sub-agent logs | Core + sub-agent logs |

**Internal pipeline:**

```
Sources → Tailing/Polling → Parsing → Filtering → Enrichment → Core Pipeline
```

- **Tailing:** File tailing with position tracking (offset registry survives restart — no duplicate/lost logs)
- **Parsing:** Multi-format — JSON (auto-detect), regex (configurable), Windows Event XML, syslog (RFC 3164/5424), multiline (Java stack traces, etc.)
- **Filtering:** Include/exclude rules (by level, source, pattern) — reduce noise before shipping
- **Enrichment:** Add device_id, tags, source metadata
- **Sensitive data scrubbing:** Configurable regex rules for PII and secrets

**Configuration example:**

```yaml
log_collector:
  system:
    enabled: true
    windows_event_log:
      channels:
        - name: Application
          level: warning
        - name: System
          level: warning
        - name: Security
          event_ids: [4624, 4625, 4648]

  sources:
    - type: file
      path: /var/log/nginx/access.log
      parser: regex
      pattern: '$remote_addr - $remote_user [$time] "$request" $status'
      tags: ["service:nginx"]

    - type: file
      path: /var/log/myapp/*.log
      parser: json
      multiline:
        pattern: '^\d{4}-\d{2}-\d{2}'

    - type: journald
      units: ["mysql", "nginx"]

  filters:
    - exclude:
        source: nginx
        match: "GET /health"
    - include:
        level: [error, critical, fatal]
        source: myapp

  rate_limit: 10MB/min
  max_line_length: 32KB
```

**Key decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Wire format | OTLP Logs | Consistent with metrics |
| File tailing | Position tracked in local offset registry | No duplicates/missed logs on restart |
| Windows Event Log | Native API | More reliable than file-based |
| Parsing | Done locally before shipping | Reduces SaaS ingestion cost, enables local filtering |
| Backpressure | Slow tailing rather than dropping | Completeness over speed |

### 4.3 APM (Application Performance Monitoring)

**Purpose:** Collect distributed traces and application-level telemetry from instrumented services. The agent is a **local trace receiver/forwarder**, not an instrumentation tool.

**Profile behavior:**

| Profile | Role |
|---------|------|
| Endpoint | Off by default (enable for developer machines) |
| Server | Trace receiver — apps instrumented with OTel SDK send traces to local agent |
| K8s | Trace receiver — pods send traces to DaemonSet agent on the node |

**Architecture:**

Applications are instrumented with standard OpenTelemetry SDKs. The APM sub-agent acts as a local collector:

```
Instrumented Apps → OTLP gRPC (localhost:4317) / HTTP (localhost:4318) → APM Sub-Agent → Core Pipeline → SaaS
```

**Sub-agent functions:**

| Function | Description |
|----------|-------------|
| Receive traces | OTLP gRPC (4317) and HTTP (4318) endpoints |
| Tail-based sampling | Keep 100% error traces, configurable sample rate for success |
| Service stats | Compute request rate, error rate, latency percentiles — ship as metrics |
| Context enrichment | Add device_id, host tags, infrastructure metadata to spans |
| Trace-to-log correlation | Correlate trace IDs with log collector entries |

**Configuration:**

```yaml
apm:
  enabled: true
  listen:
    grpc: localhost:4317
    http: localhost:4318
  sampling:
    default_rate: 0.1
    error_rate: 1.0
    rules:
      - service: "payment-service"
        rate: 1.0
      - endpoint: "/health"
        rate: 0.0
  stats:
    enabled: true
    interval: 10s
  max_traces_per_second: 1000
```

**Implementation recommendation:** Embed the OTel Collector core as a library within the APM sub-agent (same approach as Datadog and Grafana Alloy). This provides protocol compatibility without building from scratch, while maintaining control over the agent experience.

### 4.4 Asset Discovery

**Purpose:** Discover, inventory, and track hardware and software assets. Send differential updates to SaaS.

**Data collected by profile:**

| Category | Endpoint | Server | K8s |
|----------|----------|--------|-----|
| Hardware | CPU, RAM, disk, GPU, peripherals, serial, BIOS | Same + RAID, NIC details | Node info (from labels) |
| OS | Version, build, edition, architecture, locale | Same + kernel, patches | Node OS info |
| Software | All installed apps with versions | Same + services, packages | Container images with tags |
| Running services | User-installed services | All services with status | Pod/container list |
| Network | IP, MAC, hostname, domain, WiFi SSID | IP, MAC, hostname, DNS, routes | Pod IPs, services, ingress |
| Users | Local accounts, AD group membership | Same + service accounts | N/A |
| Certificates | Installed certs with expiry | Same (critical) | TLS secrets with expiry |
| Peripherals | Printers, USB, monitors | N/A | N/A |

**Differential sync model:**

```
FIRST RUN:
  Full scan → complete inventory → ship to SaaS → store local snapshot (hash per category)

SUBSEQUENT RUNS (every 6h, configurable):
  Full scan → compare with snapshot → ship only deltas (added/removed/changed) → update snapshot

ON-DEMAND:
  Fleet management triggers immediate full or delta scan
```

**Delta format:**

```yaml
delta_update:
  category: software
  changes:
    - action: added
      item: { name: "Zoom", version: "6.0", install_date: "2026-04-03" }
    - action: removed
      item: { name: "Slack", version: "4.2" }
    - action: updated
      item: { name: "Chrome", old_version: "120", new_version: "121" }
```

**Pattern-based discovery (ServiceNow-style):**

Predefined patterns detect application types by indicators (process, service, port, file):

```yaml
asset_discovery:
  scan_interval: 6h
  patterns:
    - name: mysql_detection
      indicators:
        - process: "mysqld"
        - service: "mysql*"
        - port: [3306, 3307]
        - file: ["/etc/mysql/my.cnf"]
      collect:
        - config_file: "/etc/mysql/my.cnf"
        - version_command: "mysql --version"

    - name: nginx_detection
      indicators:
        - process: "nginx"
        - port: [80, 443]
      collect:
        - config_file: "/etc/nginx/nginx.conf"
        - version_command: "nginx -v"

    # Custom patterns pushed via fleet management
```

**Key decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Scan frequency | Default 6h, fleet-configurable, on-demand supported | Balance freshness vs. resource usage |
| Sync model | Hash-per-category, ship only deltas | Minimize network and ingestion load |
| Pattern engine | Rule-based (process + port + file indicators) | Extensible via fleet management |
| Data format | JSON (not OTLP) | Asset data isn't telemetry |
| Software sources | Windows: Registry + WMI; Mac: system_profiler; Linux: dpkg/rpm + snap/flatpak | Comprehensive |

### 4.5 Patch Management

**Purpose:** Detect missing patches, deploy based on policies, track status, support rollback.

**Profile behavior:** Endpoint and Server only. Not applicable for K8s.

**Patch lifecycle:**

```
1. SCAN — compare installed versions against patch catalog (daily, configurable)
2. DOWNLOAD — bandwidth-limited, resumable, integrity-verified (hash check)
3. INSTALL — during allowed window, pre-install snapshot, post-install verification
4. REPORT — live status to SaaS (downloading → installing → rebooting → verifying → complete/failed)
5. ROLLBACK — if failed, restore from snapshot, report failure, alert fleet management
```

**Profile-specific behavior:**

| Behavior | Endpoint | Server |
|----------|----------|--------|
| User interaction | Employee notified via Agent App, can defer | Fully policy-driven, no interaction |
| Deferral | Configurable max count/days, enforce after deadline | N/A |
| Maintenance windows | Not applicable | Strictly enforced |
| Pre/post scripts | Not applicable | Supported (drain connections, verify health) |

**Configuration:**

```yaml
patch_management:
  scan:
    interval: 24h

  deployment:
    bandwidth_limit: 5Mbps
    download_location: "/var/cache/agent/patches"
    max_concurrent_installs: 1

  windows:
    source: wsus                        # or direct from Microsoft
    wsus_server: "https://wsus.internal"
    categories: [security_updates, critical_updates, definition_updates]

  linux:
    source: repository
    additional_repos:
      - name: "company-internal"
        url: "https://repo.internal/packages"

  application_packages:
    source: saas_catalog
    cache_server: "https://cache.internal"

  rollback:
    enabled: true
    method: system_restore
    auto_rollback_on_failure: true

  deferral:                             # endpoint only
    max_count: 3
    max_days: 7
    enforce_after_deadline: true
```

### 4.6 Compliance Management

**Purpose:** Evaluate endpoints/servers against compliance policies, report violations, optionally auto-remediate.

**Check categories:**

| Category | Examples |
|----------|----------|
| OS hardening | Firewall enabled, screen lock timeout, password policy |
| Encryption | BitLocker/FileVault/LUKS, USB encryption policy |
| Software policy | Required software present, prohibited software absent, AV active |
| Network security | Open ports, unauthorized listening services |
| User accounts | No unauthorized local admins, guest disabled |
| Patch compliance | Critical patches applied within SLA |
| Configuration | Registry keys, system settings match policy |

**Remediation tiers:**

| Risk | Behavior | Example |
|------|----------|---------|
| Safe | Auto-fix, log | Enable firewall, set screen lock timeout |
| Moderate | Fix with notification | Disable guest account, set password policy |
| High | Report only, require IT action | Enable disk encryption |

Remediation behavior (report_only, auto_remediate, remediate_with_approval) is **controlled by policy in SaaS**, not hardcoded.

**Compliance report format:**

```yaml
compliance_report:
  device_id: "DVC-X123"
  scan_time: "2026-04-03T10:00:00Z"
  policy: "CIS Windows 11 Level 1"
  summary:
    total_checks: 142
    passed: 128
    failed: 11
    not_applicable: 3
  failures:
    - check_id: "cis_1.1.1"
      description: "Password minimum length"
      expected: ">= 12"
      actual: "8"
      severity: high
      auto_remediated: true
      remediation_result: success
```

**Scan frequency:**
- Full compliance scan: daily (configurable)
- Continuous monitoring for critical checks: real-time (file integrity, firewall state)
- On-demand: triggered by fleet management or post-remediation

**K8s (limited):** Pod security standards, container image policy, resource limits.

### 4.7 Automation Engine

**Purpose:** Handle all task execution capabilities — runbooks, package deployment, scheduled tasks, custom monitoring scripts, and event-driven automation. Runs as a single sub-agent process (`pmg-automation`) that manages multiple execution types through a unified task queue.

**Profile behavior:**

| Profile | Capabilities |
|---------|-------------|
| Endpoint | Full: runbooks, packages, scheduled tasks, custom checks |
| Server | Full: runbooks, packages, scheduled tasks, custom checks |
| K8s | Limited: scheduled tasks and custom monitoring checks only (no runbooks/packages — K8s replaces pods, doesn't patch them) |

#### 4.7.1 Runbook Execution

**Runbook definition format (received from SaaS):**

```yaml
runbook:
  id: "rb-vuln-cve-2026-1234"
  version: 3
  name: "Remediate CVE-2026-1234"
  created_by: "platform"          # platform | admin:john@company.com
  steps:
    - id: step_1
      action: execute_script
      params:
        interpreter: powershell
        content: "Stop-Service -Name 'vulnerable-service'"
      timeout: 60s
      on_failure: rollback
      rollback_action:
        action: execute_script
        params:
          interpreter: powershell
          content: "Start-Service -Name 'vulnerable-service'"
    - id: step_2
      action: install_package
      params:
        source: "https://cache.internal/patches/fix-cve-2026-1234.msi"
        hash: "sha256:abc123..."
      timeout: 300s
      on_failure: stop
    - id: step_3
      action: restart_service
      params:
        name: "vulnerable-service"
      on_failure: continue
  rollback_strategy: reverse_completed   # reverse_completed | manual | none
```

**Step types:**

| Step Type | Description | Platform |
|-----------|-------------|----------|
| `execute_script` | Run a script (PowerShell, Bash, Batch, Python) | All |
| `install_package` | Download and install a package (MSI, DEB, RPM) | Endpoint, Server |
| `restart_service` | Restart a system service | All |
| `modify_config` | Modify a configuration file (key-value, line replacement) | All |
| `file_operation` | Copy, move, or delete files/directories | All |
| `registry_operation` | Read, write, or delete registry keys | Windows only |
| `wait_and_verify` | Wait for a condition (service running, port listening, HTTP check) | All |
| `http_check` | Make an HTTP request and verify response (status code, body match) | All |

**Execution state machine:**

```
Per-step states:
  PENDING → RUNNING → SUCCESS | FAILED | SKIPPED

Runbook states:
  QUEUED → RUNNING → COMPLETED | FAILED | ROLLED_BACK
```

- Steps execute sequentially within a runbook
- On step failure, behavior determined by `on_failure`: `rollback` (execute rollback actions for completed steps in reverse), `stop` (halt execution, report failure), `continue` (skip, proceed to next step)
- `rollback_strategy: reverse_completed` — on rollback, execute rollback actions for all completed steps in reverse order
- `rollback_strategy: manual` — report failure, wait for IT admin intervention
- `rollback_strategy: none` — report failure, no automatic rollback

**Version control:** SaaS stores all runbook versions. Agent receives the specific version to execute. Execution history always records which version was used.

**Execution history:** Stored locally (last 30 days, configurable) and permanently in SaaS. Includes: runbook ID, version, trigger source, per-step results with duration, overall outcome, stdout/stderr per step.

**Status reporting:** Real-time per-step updates flow through core data pipeline to SaaS. Fleet management dashboard shows live runbook execution progress.

#### 4.7.2 Package Deployment

**Download flow:**

```
SaaS provides package URL
  → Agent downloads (bandwidth-limited, resumable)
  → Verify signature (org signing key)
  → Verify hash (SHA-256)
  → Extract if archive
  → Execute entry point
  → Report result
```

**Download sources (in priority order):**
1. Local cache server (if configured) — fastest, no internet needed
2. Remote Collector relay — for network-restricted environments
3. Direct SaaS download — default fallback

**Supported package formats:**

| Type | Extensions | Execution Method |
|------|-----------|-----------------|
| PowerShell script | `.ps1` | `powershell -ExecutionPolicy Bypass -File` |
| Bash/Shell script | `.sh`, `.bash` | `/bin/bash` or `/bin/sh` |
| Batch script | `.bat`, `.cmd` | `cmd.exe /c` |
| Python script | `.py` | `python3` (agent discovers interpreter path) |
| Go binary | `.exe` (pre-compiled) | Direct execution |
| Node.js script | `.js` | `node` (agent discovers interpreter path) |
| Archive | `.zip`, `.rar` | Extract → execute entry point from manifest |
| Installer | `.msi`, `.exe`, `.deb`, `.rpm` | OS-native install mechanism |

**Archive manifest (included in archive root):**

```yaml
package:
  name: "deploy-monitoring-v2"
  entry_point: "install.ps1"         # script to execute after extraction
  interpreter: powershell
  cleanup: true                       # delete extracted files after execution
```

**Execution context:**

```yaml
package_deployment:
  execution_user: SYSTEM              # SYSTEM | current_user | specific_account
  working_directory: auto             # auto = temp dir, or specific path
  environment_variables:
    DEPLOY_ENV: "production"
  timeout: 1800s                      # 30 minutes default
  capture_output: true
  max_output_size: 1MB                # truncate beyond this
```

**Status reporting flow:**

```
downloading (with %) → extracting → executing → complete | failed
```

- Output (stdout/stderr) captured and sent to SaaS
- Output truncated at configurable limit (default 1MB) to prevent excessive data shipping
- Exit code always reported regardless of output capture setting

#### 4.7.3 Scheduled Tasks

**Local scheduler engine:** Cron-compatible scheduler embedded in the Automation Engine sub-agent. Uses standard cron syntax (5-field) for schedule definitions.

**Schedule definition (pushed from SaaS):**

```yaml
scheduled_tasks:
  - id: "task-cleanup-recycle"
    name: "Clean Recycle Bin"
    schedule: "0 17 * * 5"            # cron format: Friday 5PM
    action: execute_script
    params:
      interpreter: powershell
      content: "Clear-RecycleBin -Force"
    timeout: 300s
    enabled: true
  - id: "task-disk-cleanup"
    name: "Disk Cleanup"
    schedule: "0 2 1 * *"             # 1st of month, 2AM
    action: execute_script
    params:
      interpreter: powershell
      content: "cleanmgr /sagerun:1"
    timeout: 1800s
    enabled: true
```

**Key behaviors:**
- Schedules persist locally in the Automation Engine's local store — execute even during SaaS disconnection
- Results queued and sent to SaaS on reconnection (via core offline buffer)
- Missed schedule handling (configurable per task):
  - `run_on_next_start` — if agent was offline at scheduled time, execute immediately on next start
  - `skip` — missed execution is logged but not retried
- Schedule updates pushed from SaaS replace the local schedule set atomically

#### 4.7.4 Custom Monitoring Scripts

**Purpose:** Run custom check scripts on a schedule and report results as metrics, events, or service checks — extending the agent's monitoring capabilities without building new integrations.

**Custom check definition:**

```yaml
custom_checks:
  - id: "check-db-connections"
    name: "Database Connection Count"
    script: "/opt/checks/db_connections.sh"     # or inline content
    interpreter: bash
    interval: 300s                               # every 5 minutes
    timeout: 30s
    output_format: metric                        # metric | event | service_check
    tags: ["service:mysql", "env:prod"]
```

**Output format for metrics (pipe-delimited):**

```
metric_name|value|type|tags
db.connections.active|42|gauge|service:mysql
db.connections.idle|8|gauge|service:mysql
```

| Output Format | Description |
|--------------|-------------|
| `metric` | Pipe-delimited: `name\|value\|type\|tags` — flows as standard metrics |
| `event` | JSON object on stdout — flows as custom event |
| `service_check` | Exit code determines status: 0 = OK, 1 = Warning, 2 = Critical |

**Error handling:**
- Script timeout: killed after timeout, reported as failed service check
- Script crash (non-zero exit, unexpected): reported as failed service check with stderr captured
- Results flow through core data pipeline as standard metrics/events — no special handling needed downstream

**Script management:**
- Scripts can be pushed from SaaS via fleet management (stored in designated checks directory)
- Scripts can be defined locally in config file
- Fleet-pushed scripts override local scripts with the same ID

#### 4.7.5 Event-Driven Automation

**Decision: All condition evaluation happens in SaaS, not in the agent.**

- SaaS evaluates conditions based on telemetry data (e.g., "disk usage > 90% for 10 minutes on device DVC-X123")
- When conditions are met, SaaS sends an execution command to the agent via the fleet command WebSocket
- Agent receives and executes the task via the same runbook/script execution engine
- No condition evaluation logic in the agent — keeps agent simple, avoids duplicating alerting logic

**Flow:**

```
Telemetry data → SaaS alerting engine → condition matched → fleet command
  → Agent Core WebSocket → Automation Engine → execute task → report result
```

This is functionally identical to a fleet command — the only difference is the trigger source (automated rule vs. IT admin click).

**Automation Engine Configuration:**

```yaml
automation_engine:
  enabled: true
  max_concurrent_tasks: 3              # max parallel executions
  default_timeout: 1800s
  execution_directory: "/var/tmp/pmg-agent/tasks"
  cleanup_after_execution: true
  history_retention: 30d               # local history retention
  
  scheduler:
    enabled: true
    missed_task_behavior: run_on_next_start    # run_on_next_start | skip
  
  custom_checks:
    enabled: true
    scripts_directory: "/opt/pmg-agent/checks"
```

**Resource budget:**

```yaml
sub_agents:
  automation_engine:
    cpu_limit: 20%
    memory_limit: 300MB
    network_bandwidth: 5Mbps           # for package downloads
    priority: normal
```

### 4.8 Software Metering

**Purpose:** Track application usage (launch frequency, foreground time, last-used date) for software license compliance, cost optimization, and AI tool adoption visibility. Ships daily summaries to SaaS.

**Profile behavior:**

| Profile | Default State | Notes |
|---------|--------------|-------|
| Endpoint | Enabled | Full usage tracking including foreground time |
| Server | Disabled (default) | Enable per need for server software license tracking |
| K8s | Not available | No human user, container lifecycle managed by orchestrator |

**Data collection methods by platform:**

| Platform | Process Lifecycle | Foreground Tracking |
|----------|-------------------|-------------------|
| Windows | ETW (Event Tracing for Windows) for process creation/termination events | Win32 API (`GetForegroundWindow`) polling every 5s |
| Mac | Endpoint Security framework for process events | `NSWorkspace` active application notifications |
| Linux | Process accounting (`/proc` monitoring) for process lifecycle | X11/Wayland active window tracking (desktop only) |

**Data collected per application:**

```yaml
software_usage_event:
  application:
    name: "Microsoft Outlook"
    executable: "outlook.exe"
    version: "16.0.17928"
    publisher: "Microsoft Corporation"
  usage:
    launch_count_today: 3
    foreground_time_today: 4h23m
    last_launched: "2026-04-03T09:15:00Z"
    last_active: "2026-04-03T14:38:00Z"
  user: "rakesh@company.com"
  device_id: "DVC-X123"
```

**AI Tool Monitoring extension:**

Detection rules are configurable and pushed from SaaS:

```yaml
ai_tool_detection:
  - name: "Claude Code"
    indicators:
      process: ["claude", "claude-code"]
      cli_binary: ["claude"]
  - name: "GitHub Copilot"
    indicators:
      vscode_extension: ["github.copilot"]
      process: ["copilot-agent"]
  - name: "Cursor"
    indicators:
      process: ["cursor", "Cursor"]
  - name: "OpenAI Codex CLI"
    indicators:
      process: ["codex"]
      cli_binary: ["codex"]
```

**AI Tool Monitoring — what is tracked:**
- Tool name and detected version
- Active usage time (foreground time)
- Session count (launch/close cycles per day)

**AI Tool Monitoring — privacy enforcement:**

The metering module has **NO access to:**
- Process stdin/stdout (no prompt/response content)
- File system reads of the tool's working directory (no code content)
- Screen content or clipboard
- Network traffic content

It only monitors process lifecycle (start/stop) and foreground window state. This boundary is enforced architecturally — the metering sub-agent runs with reduced privileges and has no APIs for content inspection.

**Reporting:**
- Usage summaries aggregated per day per application
- Shipped to SaaS via core data pipeline as JSON (not OTLP — usage data is not telemetry)
- Reporting interval: configurable (default 24h — one daily summary)

**Configuration:**

```yaml
software_metering:
  enabled: true                       # configurable per device/group
  reporting_interval: 24h             # daily summary
  track_foreground_time: true
  ai_tool_monitoring:
    enabled: true
    tools: auto_detect                # auto_detect | explicit list
  exclude_processes:                  # processes to never track
    - "svchost.exe"
    - "systemd"
    - "kernel_task"
    - "init"
```

**Resource budget:**

```yaml
sub_agents:
  software_metering:
    cpu_limit: 3%
    memory_limit: 80MB
    priority: low                     # metering is background, first to throttle
```

**Key decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Collection method | OS-native process events (ETW/ES/proc) | Low overhead, no polling for lifecycle |
| Foreground tracking | Polling every 5s | Sufficient granularity for usage reports |
| Reporting granularity | Daily summary per app | Reduces data volume vs. real-time events |
| Data format | JSON (not OTLP) | Usage data isn't telemetry |
| AI tool detection | Configurable rules from SaaS | New tools added without agent update |
| Privacy boundary | No content access, enforced by privilege separation | Trust boundary must be architectural |

### 4.9 Remote Assistance

**Purpose:** Enable IT technicians to remotely assist employees via screen share and remote control. **On-demand only — not a resident process.**

**Capabilities:**

| Feature | Included |
|---------|----------|
| Screen share (view only) | Yes |
| Remote control | Yes (with employee consent) |
| File transfer | Yes (bidirectional, size-limited) |
| Text chat | Yes (built into session) |
| Session recording | Yes (for audit, stored in SaaS) |
| Full RDP protocol | No — lightweight WebRTC-based instead |

**Activation flow:**

```
1. IT technician initiates from ITSM platform (SaaS)
2. SaaS → Core WebSocket → Core
3. Core notifies Agent App: "IT admin John wants to connect"
4. Employee clicks "Allow" (mandatory — no silent access on endpoints)
5. Core launches Remote Assistance binary
6. Binary establishes WebRTC peer connection (via TURN/STUN relay)
7. Session active
8. Session ends → binary exits → zero resource usage
```

**Employee controls (always in control):**
- Pause sharing (temporarily black out screen)
- Revoke control (take back mouse/keyboard)
- End session (immediate termination)
- Privacy mode (hide notifications)

**Policy controls:**
- Require employee consent: always on endpoints
- Unattended access on servers: configurable
- Session timeout: max duration (default 2h)
- Recording: mandatory or optional per policy
- File transfer limits: max size, allowed types

### 4.10 Agent App

**Purpose:** Provide the local user interface for employees and IT admins on endpoint devices. Serves as the AI chat interface, notification center, local management dashboard, and admin tool — all in a single Tauri application.

Covered in architectural detail in Section 3. Module-level summary:

| Aspect | Specification |
|--------|---------------|
| Binary | Tauri app (Rust + web frontend) |
| Runs as | User session process (not SYSTEM) |
| Profile | Endpoint only |
| Auth | Employee SSO/AD credentials |
| Connection | WebSocket to SaaS (separate from core) |
| IPC with core | gRPC over local named pipe/unix socket |
| Sections | Dashboard, Chat, Notifications, Settings, Logs, Activity |
| Role-based access | Employee: Dashboard, Chat, Notifications, personalization. Admin: all sections. |
| Personalization | Per-user prefs (notifications, chat, DND), optional SaaS sync |
| Action execution | Through Core's action executor, never directly |

**Section details:**

| Section | Content |
|---------|---------|
| Dashboard | Agent status (healthy/unhealthy), module states, device info (OS, IP, compliance status), pending patches |
| Chat | AI conversation interface, quick action buttons, ticket creation/status, multi-turn context |
| Notifications | Patch alerts, compliance violations, outage announcements, ticket updates, remote assistance requests |
| Settings | Module enable/disable (admin), connection config (admin), notification prefs (all), chat prefs (all), TOTP token entry for protected operations (admin) |
| Logs | Agent logs filterable by module, severity, time range — same data as `pmg-agent logs` CLI (admin only) |
| Activity | Runbook execution history, patch deployment history, package deployment history — same data as `pmg-agent history` CLI (admin only) |

### 4.11 Module Interaction via Device Context Cache

Sub-agents don't communicate directly. Each publishes its state to Core via IPC. Core maintains a **device context cache** — an in-memory snapshot of the device's current state.

**Inter-module data dependencies (all flow through Core):**

| Producer | Consumer | Data |
|----------|----------|------|
| Asset Discovery | Compliance | Software inventory for "required software" checks |
| Asset Discovery | Patch Management | Installed versions for missing patch detection |
| Asset Discovery | Software Metering | Installed application list for enriching usage data |
| Metrics Collector | Agent App (Chat) | Device health for intelligent AI responses |
| Log Collector | Agent App (Chat) | Recent errors for AI diagnostics |
| All modules | Agent App (Chat) | Combined context for ticket creation |
| Compliance | Agent App (Notifications) | Compliance status for employee notifications |
| Automation Engine | Agent App (Activity) | Runbook/package execution history for admin view |
| Software Metering | SaaS (via Core) | Daily usage summaries for license compliance |
| Patch Management | Automation Engine | Patch deployment can trigger runbooks (pre/post scripts) |

**Device context cache example:**

```yaml
device_context:
  hardware:
    cpu: "Intel i7-12700, 12 cores"
    ram: "16GB (14.2GB used)"
    disk: "512GB SSD (89% used)"
  os:
    name: "Windows 11 Pro"
    version: "23H2"
  top_processes:
    - name: "chrome.exe", cpu: 45%, mem: "2.1GB"
  compliance:
    status: "2 violations"
    critical: ["BitLocker not enabled"]
  patches:
    pending: 3
  recent_errors:
    - "outlook.exe crashed at 09:42 (3rd time today)"
```

### 4.12 Module Summary

| Module | Endpoint | Server | K8s | Runs As | Resident | Data Format |
|--------|----------|--------|-----|---------|----------|-------------|
| Metrics Collector | Yes | Yes | Yes | SYSTEM | Always | OTLP |
| Log Collector | Yes | Yes | Yes | SYSTEM | Always | OTLP |
| APM | Off (default) | Yes | Yes | SYSTEM | Always (when enabled) | OTLP |
| Asset Discovery | Yes | Yes | Limited | SYSTEM | Always | JSON |
| Patch Management | Yes | Yes | No | SYSTEM | Always | JSON |
| Compliance | Yes | Yes | Limited | SYSTEM | Always | JSON |
| Automation Engine | Yes | Yes | Limited | SYSTEM | Always | JSON |
| Software Metering | Yes | Off (default) | No | SYSTEM | Always (when enabled) | JSON |
| Remote Assistance | On-demand | On-demand | No | SYSTEM | On-demand | WebRTC |
| Agent App | Yes | No | No | User | Per login | WebSocket |

---

## 5. Security & Governance Model

The agent runs as SYSTEM/root on every machine, has an AI-driven remote execution channel, a remote access channel, and stores credentials. It is the single highest-value target on every endpoint. Security is not a feature — it is a constraint on every design decision.

### 5.1 Communication Security

All connections are TLS 1.2+ minimum. No exceptions. No fallback to plaintext.

| Connection | Transport | Auth | Certificate Validation |
|------------|-----------|------|----------------------|
| Core → SaaS | WebSocket over TLS 1.3 (preferred) / 1.2 | Device Token (mTLS optional for high-security customers) | Pin to SaaS CA (not leaf cert — allows rotation) |
| Agent App → SaaS | WebSocket over TLS 1.3 / 1.2 | Employee SSO token (OAuth2 / OIDC) | Same CA pinning |
| Core ↔ Sub-agents (IPC) | Unix socket / Named pipe | OS-level permissions (only agent processes) | N/A (local) |
| Core ↔ Remote Collector | TLS 1.2+ | Device Token or shared org key | Certificate validation |
| Remote Assistance | WebRTC (DTLS + SRTP) | Session token from SaaS | Via TURN/STUN relay |

**Certificate pinning:** Pin to the SaaS CA, not the leaf certificate. This protects against MITM via rogue CAs while allowing certificate rotation without agent updates.

**Mutual TLS (mTLS):** Available as an option for customers with strict security requirements — agent presents a client certificate, SaaS validates it, preventing unauthorized agents from connecting.

### 5.2 Credential & Secret Storage

| Secret Type | Storage Method | Access Control |
|-------------|---------------|----------------|
| Device Token | Windows: DPAPI-encrypted in registry. Mac: Keychain. Linux: root-only file (0600) with encryption at rest. | Core process only |
| Integration credentials (DB, etc.) | Same encrypted storage. Never in plaintext config files. | Relevant sub-agent only |
| Employee SSO token | In-memory only during active session. Never written to disk. | Agent App process only |
| Offline buffer (SQLite) | Encrypted at rest using device-derived key | Core process only |
| Cached allowlist | Signed by SaaS (agent validates signature before using) | Core process only |

**Key principle:** No secret in plaintext, ever. Config files reference secrets by ID (`credentials: secrets://mysql_monitor`), actual values are in the encrypted credential store.

**Credential rotation:** Fleet management can push new credentials. Old credentials are overwritten, not accumulated.

### 5.3 Agent Binary Integrity

| Protection | Mechanism |
|------------|-----------|
| Code signing | All binaries signed. OS verifies on launch. |
| Self-integrity check | Core validates checksums of sub-agent binaries before launching |
| Update verification | Update packages signed. Agent validates signature before applying. |
| Tamper detection | Modified sub-agent binary → refuse launch → alert fleet management |
| Protected install directory | ACLs restrict write access (only SYSTEM/root can write) |

### 5.4 Tamper Protection

**Purpose:** Prevent unauthorized uninstallation or disabling of security-critical agent functions. Uses a TOTP-based token that works offline — no SaaS connectivity required at the time of validation.

**TOTP implementation:**

| Aspect | Specification |
|--------|---------------|
| Standard | RFC 6238 (TOTP) |
| Digits | 6 |
| Period | 30 seconds |
| Algorithm | HMAC-SHA-256 |
| Time tolerance | ±1 window (accepts tokens from previous, current, and next 30-second window — handles up to 30s clock skew) |

**Shared secret lifecycle:**

```
1. Agent registers with SaaS during installation
2. SaaS generates TOTP shared secret (160-bit random)
3. Secret sent to agent over TLS during registration handshake
4. Agent stores secret in encrypted credential store (DPAPI/Keychain/root-only file)
5. SaaS stores secret per device in fleet management database
6. Admin views current TOTP for a device in SaaS portal (requires admin permission)
7. Admin provides token to local operator → local operator enters token on device
8. Agent computes expected TOTP from stored secret + current time → compares
```

**Token-protected operations (require TOTP):**

| Operation | CLI | Agent App |
|-----------|-----|-----------|
| Uninstall agent | `pmg-agent uninstall --token 123456` | Token entry dialog |
| Disable compliance module | `pmg-agent modules disable compliance --token 123456` | Token entry dialog in Settings |
| Disable audit logging | Requires token via config set | Token entry in Settings |
| Change SaaS URL | Requires token via config set | Token entry in Settings |
| Clear agent data | `pmg-agent purge --token 123456` | Token entry dialog |
| Disable tamper protection itself | Requires token | Token entry dialog |

**Non-protected operations (local admin sufficient, no TOTP needed):**
- Change collection intervals, log levels, bandwidth limits
- Enable/disable non-security modules (metrics, logs, APM, metering)
- Personalization settings (notifications, chat prefs)
- View status, logs, history

**Failed token attempt handling:**

| Threshold | Action |
|-----------|--------|
| 5 failed attempts within 1 hour | Lock out TOTP validation for 1 hour |
| Lockout triggered | Alert sent to fleet management (even if offline — queued and sent on reconnect) |
| During lockout | All token-protected operations rejected with "locked out" message |
| After lockout expires | Counter resets, validation re-enabled |

**Offline validation:** The agent validates TOTP entirely locally — it computes the expected token from the stored shared secret and the current system time. No SaaS connectivity is required. This means an IT admin can uninstall an agent on a disconnected machine by looking up the current TOTP in the SaaS portal and providing it locally.

### 5.5 AI Action Security

This is unique to this agent. Most agents don't have an AI-driven execution channel.

**Threat model and mitigations:**

| Threat | Scenario | Mitigation |
|--------|----------|------------|
| Prompt injection | Crafted message tricks AI into unauthorized action | AI in SaaS, agent only executes allowlisted commands. Even if AI is tricked, action must be in allowlist. |
| Allowlist poisoning | Compromised SaaS pushes malicious allowlist | Allowlist cryptographically signed. Signature key embedded at build time (not remotely configurable). |
| Replay attack | Captured action command replayed | Nonce + timestamp in every command. Agent rejects expired/reused commands. |
| Man-in-the-middle | Intercepted WebSocket, injected commands | TLS + certificate pinning. Action commands additionally signed. |
| Privilege escalation via AI | Employee requests action beyond their role | Role-based permissions enforced by SaaS. Agent double-checks against locally cached permissions. |
| Runaway AI actions | AI loops executing many actions | Rate limits (5/min, 10 Tier 2/hour). Circuit breaker: 3 consecutive failures → pause + alert. |

**Defense in depth — 7 layers:**

```
Layer 1: SaaS AI decides action → validated against employee role + action policy
Layer 2: Command signed by SaaS → transmitted over TLS
Layer 3: Agent validates signature + nonce + timestamp
Layer 4: Agent checks action against local cached allowlist
Layer 5: Agent checks rate limits and circuit breaker
Layer 6: Action executes with minimum required privileges
Layer 7: Full audit trail logged (locally + shipped to SaaS)
```

### 5.6 Automation Engine Security

**Separate governance model from AI actions:**

The Automation Engine and the AI Action system are **separate execution channels** with different trust models:

| Aspect | AI Actions | Automation Engine |
|--------|-----------|-------------------|
| Trigger | Employee via AI chat | IT admin / vulnerability platform / automation rule |
| Content | Single action from finite allowlist | Multi-step runbooks, arbitrary packages |
| Approval | Tier-based (none → employee confirm → IT approval) | IT admin RBAC or policy-based auto-approval |
| Visibility | Employee sees progress in chat | Background IT operation — visible in Agent App Activity (admin only) |
| Scope | Safe self-service on a single device | Multi-device orchestration, complex remediation workflows |

**Package signing:**

- All deployment packages must be signed with the organization's signing key
- Agent validates signature before extraction or execution
- Unsigned packages are rejected with an error logged and alert sent to fleet management
- Signing key is managed in SaaS — admin uploads org signing key, SaaS signs packages on upload
- Agent stores the org's public verification key (received during registration, updatable via fleet management)

**Runbook RBAC:**

| Permission | Required For |
|------------|-------------|
| `runbook.create` | Creating new runbooks in SaaS |
| `runbook.edit` | Modifying existing runbooks |
| `runbook.deploy` | Deploying runbooks to devices/groups (separate from create/edit) |
| `runbook.approve` | Approving runbooks for deployment (optional approval workflow) |
| `package.upload` | Uploading deployment packages to SaaS |
| `package.deploy` | Deploying packages to devices/groups |

**Execution sandboxing:**

- All execution happens in a dedicated temp directory (`execution_directory` in config)
- Working directory is cleaned up after execution completes (configurable — `cleanup_after_execution: true`)
- Optional network isolation: configurable per runbook/package (future — requires OS-level network namespace support)
- Process execution uses OS-level resource limits (Job Objects on Windows, cgroups on Linux)

**Output sanitization:**

- stdout/stderr captured during execution are scanned for sensitive patterns before shipping to SaaS
- Default patterns: API keys (`[A-Za-z0-9]{32,}`), AWS keys (`AKIA...`), private keys (`-----BEGIN`), passwords in common formats
- Custom patterns configurable via fleet management
- Matched patterns replaced with `[REDACTED]` in shipped output
- Original output never leaves the agent — only sanitized version ships to SaaS

### 5.7 Privilege Model

| Component | Privilege | Rationale |
|-----------|-----------|-----------|
| Core supervisor | SYSTEM / root | Manages processes, enforces resource limits |
| Metrics Collector | SYSTEM / root | All process info, hardware counters |
| Log Collector | SYSTEM / root | Security event logs, all log files |
| APM | Dedicated service account | Only listens on OTLP ports |
| Asset Discovery | SYSTEM / root | WMI/registry, hardware enumeration |
| Patch Management | SYSTEM / root | Installs software, modifies system |
| Compliance | SYSTEM / root | Reads/modifies security policies |
| Automation Engine | SYSTEM / root | Executes scripts, installs packages, modifies system |
| Software Metering | SYSTEM / root (reduced capabilities) | Process event monitoring, no content access |
| Remote Assistance | SYSTEM / root | Screen capture, input injection |
| Agent App | **Logged-in user** | No elevated privileges. Actions route through Core. |

Agent App runs as user (not SYSTEM) to reduce blast radius — if compromised, attacker only gets user-level access. Actions are never executed by Agent App directly.

### 5.8 Network Security

| Control | Description |
|---------|-------------|
| Outbound only | Agent never listens on externally accessible ports |
| APM exception | Listens on localhost:4317/4318 only (bound to 127.0.0.1, not 0.0.0.0) |
| Agent API exception | Listens on localhost:9100 by default. In network mode (opt-in), listens on 0.0.0.0 with API key auth + optional IP allowlist (see Section 1.10). Network mode must be explicitly enabled via fleet management. |
| Firewall rules | Requires only HTTPS (443) outbound to documented SaaS domains |
| No peer-to-peer | Agents don't communicate with each other — all coordination through SaaS |
| Remote Assistance relay | WebRTC via TURN/STUN relay — no direct peer connections bypassing firewall |

### 5.9 Data Governance

| Concern | Policy |
|---------|--------|
| Data in transit | TLS 1.2+ for all connections |
| Data at rest | Encrypted using device-derived key |
| PII in logs | Configurable regex scrubbing applied before data leaves agent |
| Chat content | Transmitted to SaaS only. Never stored locally beyond active session. |
| Session recordings | Stored in SaaS. Retention per customer policy. |
| Data residency | Agent connects to customer-configured SaaS region. No cross-region flow. |
| Right to delete | Fleet management can trigger full agent data purge |

### 5.10 Audit Trail

Every security-relevant event is logged locally (7-day retention minimum) and shipped to SaaS:

| Event | What's Logged |
|-------|---------------|
| Agent start/stop | Timestamp, reason, initiator |
| Sub-agent lifecycle | Start, stop, crash, restart, disable |
| AI actions executed | Action ID, tier, parameters, employee, result, session ID |
| AI actions denied | Same + denial reason |
| Runbook executions | Runbook ID, version, trigger source, per-step results, duration, outcome |
| Package deployments | Package name, version, source, execution result, output summary |
| Scheduled task results | Task ID, scheduled time, actual execution time, result |
| Remote assistance sessions | Start/end time, technician, employee consent, recording ref |
| Configuration changes | What changed, who pushed, old → new value |
| Authentication events | Login, logout, token refresh, failures |
| Compliance scans | Pass/fail summary, remediations applied |
| Patch operations | What patched, result, rollback events |
| Tamper protection token usage | Success/failure, operation attempted, timestamp, lockout events |

### 5.11 Fleet-Level Security Controls (Kill Switches)

| Control | Scope | Effect |
|---------|-------|--------|
| Disable AI actions | Global / group / device | Stop executing AI-initiated actions |
| Disable Automation Engine | Global / group / device | Stop all runbook, package, and scheduled task execution |
| Disable Remote Assistance | Global / group / device | No new sessions |
| Force data purge | Per-device | Wipe offline buffer, credentials, cached allowlist |
| Force disconnect | Per-device | Close all connections, enter isolated mode |
| Emergency config push | Global | Override all configs immediately |
| Revoke Device Token | Per-device | Agent decommissioned — can't authenticate |
| Quarantine mode | Per-device | Continue collecting, stop all outbound actions, automation, and Remote Assistance |

### 5.12 Security Principles Summary

| Principle | Implementation |
|-----------|---------------|
| Encrypt everything | TLS 1.2+ in transit, encryption at rest for all local storage |
| Least privilege | Each component at minimum required privilege level |
| No secrets in plaintext | Encrypted credential store, secrets referenced by ID |
| Defense in depth for AI | 7 layers from SaaS decision to agent execution |
| Sign everything | Binaries, updates, allowlists cryptographically signed |
| Audit everything | All security events logged locally + shipped to SaaS |
| Tamper protection | TOTP-based token for uninstall and security-critical operations |
| Kill switches | Fleet-level controls for incident response (AI, automation, remote assist) |
| Outbound only | No externally listening ports (except localhost APM and opt-in Agent API) |
| Package signing | All deployment packages signed with org key, unsigned rejected |
| Output sanitization | Execution output scanned for secrets before shipping to SaaS |

---

## 6. Communication & Fleet Management

### 6.1 Connection Architecture

```
                    ┌─────────────────────────────────┐
                    │           SAAS PLATFORM          │
                    │                                  │
                    │  ┌───────────┐  ┌────────────┐  │
                    │  │ Telemetry │  │ Fleet Mgmt │  │
                    │  │ Ingestion │  │ Service    │  │
                    │  └─────┬─────┘  └─────┬──────┘  │
                    │  ┌─────┴──────────────┴──────┐  │
                    │  │   WebSocket Gateway        │  │
                    │  └────────────┬───────────────┘  │
                    │  ┌───────────┴────────────────┐  │
                    │  │   AI Engine + Chat Service  │  │
                    │  └───────────────────────────┘  │
                    └──────────────┬───────────────────┘
                                   │
                    ┌──────────────┼──────────────────┐
                    │  OPTIONAL    │                   │
                    │  ┌──────────┴──────────┐        │
                    │  │  Remote Collector    │        │
                    │  │  (on-prem relay)     │        │
                    │  └──────────┬──────────┘        │
                    └─────────────┼────────────────────┘
                                  │
            ┌─────────────────────┼─────────────────────┐
            │                     │                     │
     ┌──────┴───────┐     ┌──────┴───────┐     ┌──────┴───────┐
     │  Agent 1      │     │  Agent 2      │     │  Agent N      │
     │  (Endpoint)   │     │  (Server)     │     │  (K8s)        │
     │  Core ←→ SaaS │     │  Core ←→ SaaS │     │  Core ←→ SaaS │
     │  Chat ←→ SaaS │     │  (no chat)    │     │  (no chat)    │
     └───────────────┘     └───────────────┘     └───────────────┘
```

### 6.2 Connection Modes

**Mode 1: Direct to SaaS (default)**
```
Agent → Internet → SaaS
```
Each agent connects directly. For cloud-native orgs, small deployments, machines with direct internet.

**Mode 2: Via Remote Collector (on-prem relay)**
```
Agent → Remote Collector (on-prem) → Internet → SaaS
```
For environments where endpoints can't reach the internet directly or where connection aggregation is needed.

**Mode 3: Via HTTP Proxy**
```
Agent → Corporate HTTP Proxy → Internet → SaaS
```
Common in enterprise. Agent supports standard HTTP/HTTPS proxy configuration.

**Configuration:**

```yaml
communication:
  mode: direct                    # direct | remote_collector | proxy

  saas:
    endpoint: "wss://ingest.pmg-platform.com"
    region: "us-east-1"

  remote_collector:
    endpoint: "wss://collector.internal:8443"
    fallback_to_direct: true      # if collector is down, try direct

  proxy:
    url: "http://proxy.internal:3128"
    auth:
      username: secrets://proxy_user
      password: secrets://proxy_pass
    no_proxy: ["localhost", "127.0.0.1"]

  protocol: websocket              # websocket | grpc (future)
```

**Protocol decision:** WebSocket over HTTPS is the default and only option for initial release. It provides persistent bidirectional communication (needed for fleet commands + AI chat), passes through corporate firewalls and proxies. gRPC over HTTP/2 can be a future option.

### 6.3 Connection Resilience

**Reconnection strategy:**

```
Connection lost
  → Attempt 1: reconnect immediately
  → Attempt 2: wait 1s
  → Attempt 3: wait 2s
  → Attempt 4: wait 5s
  → Attempt 5: wait 10s
  → Attempt 6+: wait 30s (cap)
  → Continue indefinitely (never give up)
```

Unlike the sub-agent restart policy (give up after 5), network reconnection never gives up — the agent itself is healthy, only the network is down.

**During disconnection:**
- Core continues collecting telemetry (sub-agents unaffected)
- Data buffered in offline SQLite store
- Scheduled tasks continue executing on their defined schedules (results queued for SaaS)
- Agent App shows "Offline — reconnecting..." status
- Fleet commands queued server-side, delivered on reconnect

**Connection health:** Core tracks connection uptime and reports to SaaS. Fleet dashboard shows connected/disconnected agents and duration.

### 6.4 Data Pipeline — Core to SaaS

```
Sub-agents → IPC → Core Pipeline → Classify → Queue → Batch + Compress → Ship
                                                          ↓ (if disconnected)
                                                    Offline Buffer (SQLite)
                                                          ↓ (on reconnect)
                                                    FIFO Replay → Ship
```

**Pipeline configuration:**

```yaml
data_pipeline:
  batching:
    max_batch_size: 5MB
    max_batch_interval: 10s

  compression:
    algorithm: gzip               # gzip or zstd
    level: 6

  rate_limiting:
    global: 10Mbps
    per_type:
      metrics: 3Mbps
      logs: 5Mbps
      traces: 2Mbps

  priority:                       # when bandwidth constrained
    1: metrics                    # smallest, most critical
    2: agent_health               # SaaS needs to know agent is alive
    3: logs
    4: traces
    5: asset_compliance           # can tolerate delay

  backpressure:
    action: exponential_backoff   # on 429/503 from SaaS
    max_backoff: 60s
    # Don't drop data — buffer to offline store
```

### 6.5 Fleet Management

All fleet operations flow through the existing WebSocket connection as commands from SaaS to agent.

#### A. Remote Configuration

| Capability | Description |
|------------|-------------|
| Push config updates | Change any config remotely, hot-reload without restart where possible |
| Config groups | Templates for device groups (e.g., "Finance endpoints", "Production DB servers") |
| Config inheritance | Device inherits from group config, can override per-device |
| Config versioning | Track which config version each agent is running |
| Rollback | Roll back to previous config version |

**Config push flow:**
1. Admin changes config in SaaS UI
2. SaaS computes delta (changed keys only)
3. Sends delta to agent via WebSocket
4. Core validates new config
5. Core distributes relevant sections to sub-agents
6. Sub-agents apply (most changes don't require restart)
7. Core reports success/failure to SaaS

**Hardened config (never remotely changeable):**
- Allowlist signature verification key
- TLS certificate pinning configuration
- Core binary integrity checks
- Audit logging (cannot be disabled remotely)

#### B. Agent Upgrades

| Capability | Description |
|------------|-------------|
| Remote upgrade | Push new agent version to devices |
| Rolling upgrades | Upgrade in batches (10% → verify → next 10%) |
| Canary upgrades | Small test group first, auto-halt if errors spike |
| Rollback | Roll back to previous agent version |
| Module-level updates | Update a single sub-agent without touching others |
| Maintenance windows | Schedule upgrades during defined windows |
| Bandwidth control | Limit download bandwidth for update packages |

**Upgrade flow:**
1. SaaS pushes upgrade command
2. Core downloads signed update package
3. Verifies package signature
4. **Sub-agent update:** stop → replace binary → verify checksum → start new version
5. **Core update:** stage new binary → signal OS service manager to restart → service manager stops old, replaces, starts new → new core verifies integrity → reports to SaaS
6. On failure: automatic rollback to previous version

#### C. Remote Troubleshooting

| Capability | Description |
|------------|-------------|
| Remote log collection | Pull agent logs from specific devices on demand |
| Remote diagnostic | Run predefined diagnostic commands (from allowlist) |
| Live agent status | Real-time health, sub-agent states, resource usage |
| Remote enable/disable modules | Toggle modules without full config push |
| Remote restart | Restart agent or specific sub-agents |
| Remote runbook execution | Trigger runbook execution on target devices |
| Remote uninstall | Trigger clean uninstall (with TOTP token) |

#### D. Fleet Heartbeat (agent reports to SaaS)

```yaml
fleet_heartbeat:                   # every 60s
  device_id: "DVC-X123"
  agent_version: "1.2.3"
  core_status: healthy
  uptime: "14d 6h 23m"
  profile: endpoint
  config_version: "cfg-v42"

  sub_agents:
    metrics_collector: { status: healthy, version: "1.2.3" }
    log_collector: { status: healthy, version: "1.2.3" }
    patch_management: { status: healthy, pending_patches: 3 }
    compliance: { status: healthy, violations: 2 }
    automation_engine: { status: healthy, version: "1.2.3", active_tasks: 0 }
    software_metering: { status: healthy, version: "1.2.3" }

  resources:
    cpu_usage: 4.2%
    memory_usage: 312MB
    disk_usage: 45MB

  connectivity:
    status: connected
    latency_ms: 42
    uptime_pct_24h: 99.8%
```

#### E. Tagging & Grouping

```yaml
tags:
  # Auto-detected (agent fills)
  os: "windows_11"
  arch: "amd64"
  hostname: "DESKTOP-ABC123"
  domain: "corp.company.com"
  profile: "endpoint"
  agent_version: "1.2.3"

  # Admin-defined (pushed via fleet management)
  department: "finance"
  location: "building-a-floor-3"
  environment: "production"

  # Custom (in agent config)
  custom:
    team: "payments"
    tier: "critical"
```

Tags enable scoped fleet operations: "Push config to `department:finance`" or "Upgrade `environment:staging` servers first."

### 6.6 Fleet Command Protocol

Commands travel over the existing WebSocket.

**SaaS → Agent:**
```json
{
  "type": "fleet_command",
  "command_id": "cmd-uuid-123",
  "action": "config_update",
  "payload": { "changes": { "metrics_collector.interval": "15s" } },
  "signature": "base64-signature",
  "timestamp": "2026-04-03T10:00:00Z",
  "nonce": "random-nonce"
}
```

**Agent → SaaS:**
```json
{
  "type": "command_response",
  "command_id": "cmd-uuid-123",
  "status": "success",
  "details": { "metrics_collector": "config applied, no restart needed" },
  "timestamp": "2026-04-03T10:00:01Z"
}
```

Every fleet command is signed. Agent validates before executing.

**Command types:**

| Command | Description | Requires Restart |
|---------|-------------|-----------------|
| `config_update` | Push config changes | Usually no (hot-reload) |
| `module_enable` | Enable a sub-agent | Sub-agent start |
| `module_disable` | Disable a sub-agent | Sub-agent stop |
| `upgrade` | Push agent/module update | Yes (staged) |
| `restart_agent` | Restart core or sub-agents | Yes |
| `collect_diagnostics` | Gather and upload agent logs/state | No |
| `run_scan` | Trigger on-demand scan | No |
| `purge_data` | Wipe offline buffer and cached data | No |
| `quarantine` | Enter quarantine mode | No |
| `execute_runbook` | Execute a runbook on the device | No |
| `deploy_package` | Deploy and execute a package | No |
| `update_schedules` | Push updated scheduled task definitions | No |
| `decommission` | Uninstall agent (with TOTP token) | Yes (terminal) |

### 6.7 Communication Summary

| Aspect | Decision |
|--------|----------|
| Primary protocol | WebSocket over TLS (HTTPS) |
| Connection modes | Direct, via Remote Collector, via HTTP proxy |
| Reconnection | Exponential backoff, never give up, buffer locally |
| Data format | OTLP protobuf (telemetry), JSON (asset/compliance/fleet) |
| Compression | gzip (default) or zstd |
| Rate limiting | Global + per-type bandwidth limits |
| Fleet commands | Over WebSocket, signed, validated |
| Config updates | Hot-reload where possible, restart only when necessary |
| Upgrades | Rolling/canary, signed, auto-rollback on failure |
| Heartbeat | Every 60s — version, status, resources, modules |
| Tagging | Auto-detected + admin-defined + custom |

---

## 7. Installation & Deployment

### 7.1 Installation Packages per OS

| OS | Package Format | Install Method |
|----|---------------|----------------|
| Windows | MSI + EXE | Interactive installer (UI), silent CLI, GPO, SCCM, Intune |
| Mac | PKG | Interactive installer, silent CLI, MDM (Jamf, Mosyle) |
| Linux (Debian-based) | DEB | apt repository |
| Linux (RHEL-based) | RPM | yum/dnf repository |
| Kubernetes | Helm chart | `helm install` |

**Windows MSI vs EXE:**
- **MSI:** Enterprise deployment via GPO, SCCM, Intune. Silent install, transform files, clean uninstall via Windows Installer.
- **EXE:** Wrapper around MSI with user-friendly UI wizard for manual installs.
- Both produce identical installations.

### 7.2 Installation Flow

#### Endpoint Profile (Interactive)

```
STEP 1: Download & Run
  Employee/IT downloads from SaaS portal or receives via GPO/SCCM/Intune.

STEP 2: Profile Selection
  Interactive: select "Endpoint"
  Silent: msiexec /i agent.msi PROFILE=endpoint /qn

STEP 3: Module Selection (Optional)
  Defaults pre-selected by profile. Advanced users can deselect.
  Silent: MODULES="metrics,logs,asset,patch,compliance,automation,metering,agent_app"

STEP 4: Connection Configuration
  Interactive: Enter SaaS URL (or scan QR code from SaaS portal)
  Silent: SAAS_URL="wss://ingest.pmg-platform.com"
  Optional: Proxy config, Remote Collector URL

STEP 5: Authentication
  Employee logs in with corporate SSO/AD.
  Agent registers → receives Device Token → stored encrypted locally.

STEP 6: Core Starts + Sub-Agents Launch
  Core registers as OS service (auto-start on boot).
  Sub-agents started per profile + module selection.
  Agent App registered for auto-start on user login.
  First full sync: asset scan, compliance scan, patch scan.

STEP 7: Confirmation
  "Agent installed successfully. You're connected."
  Agent App tray icon appears. SaaS dashboard shows new device.
```

#### Server Profile (Silent)

```bash
# Linux (apt)
curl -fsSL https://pkg.pmg-platform.com/install.sh | \
  sudo bash -s -- \
    --profile server \
    --access-key "org-key-abc123" \
    --saas-url "wss://ingest.pmg-platform.com" \
    --tags "environment:production,team:payments" \
    --modules "metrics,logs,apm,asset,patch,compliance"

# Linux (yum)
sudo yum install pmg-agent
sudo pmg-agent init \
  --profile server \
  --access-key "org-key-abc123" \
  --saas-url "wss://ingest.pmg-platform.com"

# Windows (PowerShell silent)
msiexec /i pmg-agent.msi /qn \
  PROFILE=server \
  ACCESS_KEY="org-key-abc123" \
  SAAS_URL="wss://ingest.pmg-platform.com" \
  TAGS="environment:production,team:payments"
```

Server profile uses access key (no employee login). Endpoint profile uses employee SSO credentials.

#### Kubernetes Profile

```bash
helm repo add pmg https://charts.pmg-platform.com
helm install pmg-agent pmg/unified-agent \
  --namespace pmg-monitoring \
  --create-namespace \
  --set profile=kubernetes \
  --set saas.accessKey="org-key-abc123" \
  --set saas.url="wss://ingest.pmg-platform.com" \
  --set apm.enabled=true \
  --set resources.limits.memory=250Mi \
  --set resources.limits.cpu=500m
```

Deploys: DaemonSet (one per node), ServiceAccount + RBAC, ConfigMap, Secret.

### 7.3 Install Command Generator (SaaS UI)

The SaaS UI provides a guided install command generator:

```
┌────────────────────────────────────────────────────────┐
│  Install Agent                                          │
│                                                        │
│  Profile:  [Endpoint ▼]                                │
│  OS:       [Windows ▼]                                 │
│  Modules:  ☑ Metrics  ☑ Logs  ☐ APM                   │
│            ☑ Asset    ☑ Patch ☑ Compliance              │
│            ☑ Agent App  ☐ Remote Assistance               │
│  Connection: [Direct to SaaS ▼]                        │
│  Tags:     environment:staging, department:engineering  │
│                                                        │
│  Generated Command:                                    │
│  ┌──────────────────────────────────────────────────┐  │
│  │ msiexec /i pmg-agent.msi /qn PROFILE=endpoint   │  │
│  │ SAAS_URL="wss://ingest.pmg-platform.com"         │  │
│  │ MODULES="metrics,logs,asset,patch,compliance,    │  │
│  │ automation,metering,                              │  │
│  │ agent_app" TAGS="environment:staging,              │  │
│  │ department:engineering"                            │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  [Copy Command]  [Download Installer]  [Download QR]   │
└────────────────────────────────────────────────────────┘
```

"Download QR" generates a QR code for interactive installs — auto-fills SaaS URL, profile, and module selection.

### 7.4 Automation Tool Support

| Tool | Support |
|------|---------|
| Ansible | Official role/collection for agent deployment |
| GPO | MSI via Group Policy with transform file |
| SCCM/MECM | MSI package with detection rules and parameters |
| Intune | Win32 app package (wrapped MSI) with config profile |
| Jamf | PKG with pre/post-install scripts for Mac |
| Terraform | Provider for cloud VM bootstrap (user-data scripts) |
| Chef/Puppet | Recipes/modules (community or official, based on demand) |

### 7.5 Installation Directory Structure

**Windows:**
```
C:\Program Files\PMG\Agent\
├── bin\
│   ├── pmg-core.exe              # Core supervisor
│   ├── pmg-metrics.exe           # Metrics collector
│   ├── pmg-logs.exe              # Log collector
│   ├── pmg-apm.exe               # APM sub-agent
│   ├── pmg-asset.exe             # Asset discovery
│   ├── pmg-patch.exe             # Patch management
│   ├── pmg-compliance.exe        # Compliance
│   ├── pmg-automation.exe        # Automation Engine (runbooks, packages, scheduler)
│   ├── pmg-metering.exe          # Software Metering
│   └── pmg-remote-assist.exe     # Remote assistance (on-demand)
├── config\
│   ├── agent.yaml                # Master config
│   └── local-overrides.yaml      # Local overrides (not fleet-managed)
├── data\
│   ├── offline-buffer.db         # SQLite offline buffer (encrypted)
│   ├── offset-registry.json      # Log collector position tracking
│   ├── asset-snapshot.json       # Asset discovery local snapshot
│   └── tasks\                    # Automation Engine working directory
│       └── (temp execution directories, cleaned after completion)
├── checks\                       # Custom monitoring scripts
│   └── (fleet-pushed or locally defined check scripts)
├── logs\
│   └── agent.log                 # Rotated
└── certs\
    └── ca.pem                    # Pinned CA certificate

C:\Users\{user}\AppData\Local\PMG\AgentApp\
├── pmg-agent-app.exe             # Tauri app (user-session)
├── cache\
└── {user}\
    └── prefs.yaml                # Per-user personalization preferences
```

**Linux:**
```
/opt/pmg-agent/
├── bin/                          # Core + all sub-agent binaries (including pmg-automation, pmg-metering)
├── config/
├── data/
│   └── tasks/                    # Automation Engine working directory
├── checks/                       # Custom monitoring scripts
├── logs/
└── certs/

/etc/pmg-agent/
└── agent.yaml                    # Primary config location

/var/log/pmg-agent/
└── agent.log
```

### 7.6 Uninstall

**Uninstall requires a TOTP token** (see Section 5.4 — Tamper Protection). This prevents unauthorized removal of the agent.

**Uninstall flow:**
1. TOTP token validated (local: `pmg-agent uninstall --token 123456`, remote: fleet management provides token in decommission command)
2. Core notifies SaaS: "device decommissioning"
3. Gracefully stop all sub-agents
4. Flush remaining buffered data to SaaS (best effort)
5. Wipe local sensitive data (Device Token, credentials, offline buffer, cached allowlist)
6. Remove service registration and Agent App auto-start
7. Remove binaries, config, data, logs
8. SaaS marks device as decommissioned (historical data preserved in SaaS)

**Uninstall methods:**

| OS | Method |
|----|--------|
| Windows | `pmg-agent uninstall --token <TOTP>`, `msiexec /x` (prompts for TOTP), silent via fleet command (with TOTP) |
| Mac | `pmg-agent uninstall --token <TOTP>`, uninstall script (with TOTP), or MDM (with TOTP) |
| Linux | `pmg-agent uninstall --token <TOTP>` (package removal hooks require TOTP) |
| K8s | `helm uninstall pmg-agent` |

### 7.7 Pre-Install Requirements

| Requirement | Endpoint | Server | K8s |
|-------------|----------|--------|-----|
| OS version | Windows 8+ / Mac 10.15+ | Ubuntu 18.04+, RHEL 7+, etc. | K8s 1.24+ |
| Disk space | 500MB free | 1GB free | Per pod resource request |
| RAM | 4GB minimum system | 8GB minimum system | Per pod resource limit |
| Network | Outbound HTTPS to SaaS | Same | Same |
| Privileges | Admin/root for install | root | cluster-admin for helm |
| Existing agent | Detect old ITSM/Observability agents — warn and offer uninstall | Same | N/A |

**Existing agent detection:** Installer detects old ITSM or Observability agents. If found: warn, offer to uninstall, never run both simultaneously (resource conflicts, data duplication).

### 7.8 Post-Install Verification

Agent runs a self-check after installation:

```
1. Core started successfully                    ✓
2. All enabled sub-agents healthy               ✓
3. SaaS connection established                  ✓
4. Device registered in SaaS                    ✓
5. First heartbeat sent                         ✓
6. First metric data point shipped              ✓
7. Agent App running (endpoint only)              ✓
8. Profile and modules match install config     ✓
```

Results reported to SaaS. Failures highlighted in fleet management dashboard.
