# Flow Validation: Unified Agent

**Domain:** Unified Agent
**Discovery Brief:** `apps/unified-agent/_discovery/discovery-brief.md`
**Date:** 2026-04-17
**Version:** v1.0
**Status:** Draft — Pending Review

---

## Overview

This document validates the end-to-end flows for the Unified Agent domain — a modular agent spanning Observability, IT Operations, and AI-native Employee Experience across Endpoint, Server, and Kubernetes profiles. Ten critical Tier 2 domain-lifecycle flows and four secondary flows are validated against five personas (Employee, IT Admin, SRE / DevOps, SecOps / Compliance, Fleet Manager). All personas have full coverage across the flow set; twelve gaps were surfaced during design (six marked for PRD resolution, three as scoping decisions, three documented for future). The flows align with the Discovery Brief's key findings — particularly the separate AI-vs-IT automation governance tracks, post-CrowdStrike canary/rolling upgrade expectations, TOTP offline tamper protection, and unified device + user + telemetry + ITSM context for AI. Five structural open decisions are escalated to the DEFINE phase.

---

## Personas & Actors Summary

| Persona | Role | Primary Flows | Notes |
|---|---|---|---|
| **Employee** | End user on Endpoint-profile devices; consumer of AI deflection and employee-facing notifications | F1 Install (Endpoint), F2 Deflection, F3 AI Action (originator), F7 Remote Assistance (consent authority) | Runs Agent App with user-level privileges; never executes actions directly |
| **IT Admin** | Manages devices, policy, and automation; primary operator across all three profiles | F1 Install (Server/K8s), F4 Config Push, F5 Patch (policy + Server path), F6 Runbook, F7 RA (technician), F8 TOTP, S3 Package | Elevated access via local admin rights or SaaS fleet management |
| **SRE / DevOps** | Infrastructure-focused; primary consumer of server and K8s observability | F5 Patch (Server), F9 Upgrade, F10 Offline Buffer, F4 Config Push (secondary) | Heaviest use on Server and K8s profiles; APM and metrics primary interest |
| **SecOps / Compliance** | Security and compliance enforcer; consumer of audit trail and kill switches | F8 TOTP, S2 Compliance, S4 Kill Switch | Governs tamper protection, remediation policy, incident response |
| **Fleet Manager** | IT leadership; oversight across fleet, costs, AI governance reporting | F4 Config Push (plan), F9 Upgrade (plan), S1 AI Tool Monitoring, S4 Kill Switch | Consumer of deflection analytics, AI tool usage dashboard, fleet-wide visibility |

**System Actors:** Agent Core, Sub-Agents (Metrics / Logs / APM / Asset / Patch / Compliance / Automation Engine / Software Metering / Remote Assistance), Agent App, SaaS Platform, Remote Collector, OS Service Manager, MDM / GPO / SCCM / Intune / Jamf (install-time only).

---

## End-to-End Flows

### Flow 1: Agent Install → Register → First Heartbeat

**Primary Actor:** IT Admin (Server / K8s) **or** Employee (Endpoint)
**Trigger:** New device needs to join the fleet (new hire, new server provisioned, new K8s node).

#### Entry Point

Device is unprovisioned. Installer package available via SaaS portal, deployment tool (GPO / SCCM / Intune / Jamf / Ansible), package repository (apt / yum), or Helm chart.

#### Phases

**Phase 1: Acquire**
- Step: Installer pulled from SaaS portal, deployment system, package repo, or Helm chart.
- Outcome: Installer binary / package / chart present on target system.

**Phase 2: Configure**
- Step: Profile selected (endpoint / server / kubernetes).
- Step: Module set chosen (profile defaults or explicit override).
- Step: SaaS URL, proxy settings, Remote Collector URL (if applicable), and tags configured.
- Step: Authentication credentials prepared (employee SSO vs. org access key).
- Outcome: Install parameters resolved.

**Phase 3: Authenticate**
- Step: Endpoint — employee signs in with corporate SSO / AD.
- Step: Server / K8s — org access key submitted.
- Step: SaaS validates credentials and issues a Device Token tied to hardware fingerprint.
- Outcome: Device Token stored in encrypted credential store (DPAPI / Keychain / root-only file).

**Phase 4: Register**
- Step: Hardware fingerprint computed (motherboard serial + OS install ID / Hardware UUID / machine-id + DMI serial) and reported.
- Step: SaaS creates or re-links device record.
- Step: TOTP shared secret generated and sent to agent over TLS.
- Outcome: Device record exists in SaaS; TOTP secret stored locally.

**Phase 5: Launch**
- Step: Core registered as OS service (auto-start on boot).
- Step: Sub-agents started per profile + module selection.
- Step: Agent App registered for auto-start on user login (Endpoint only).
- Outcome: Agent processes running; IPC (gRPC over named pipe / unix socket) established.

**Phase 6: First Sync**
- Step: Initial asset discovery, compliance scan, and patch scan execute.
- Step: First heartbeat sent to SaaS.
- Outcome: Baseline device context populated in SaaS; device appears in fleet dashboard.

**Phase 7: Verify**
- Step: Post-install self-check runs (core running, modules healthy, SaaS connected, first data shipped, Agent App running on Endpoint, profile and modules match install config).
- Outcome: Verification report sent to SaaS; failures highlighted in fleet dashboard.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Profile selection | Endpoint / Server / Kubernetes | Module defaults, Agent App presence, privilege model, adaptive throttling behavior |
| Authentication path | SSO (Endpoint) / Access Key (Server / K8s) | Identity binding, Agent App provisioning |
| Hardware fingerprint match | New / Partial / Full | New device record vs. re-link offer vs. already-registered |
| Existing legacy agent present | Yes / No | Warn + offer uninstall vs. proceed |
| Agent App auto-start | Enabled / Disabled | User-session component lifecycle |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | All self-check items green; heartbeat cycle established | Device operational in fleet |
| Failure (network) | Registration step unreachable | Local status "Pending"; retry loop; admin notified via post-install report |
| Failure (auth) | SSO rejected or access key invalid | Installer rolls back credentials; admin retries with valid creds |
| Failure (legacy conflict) | Old ITSM or Observability agent refuses to uninstall | Install halted; admin must resolve conflict |
| Abandon | Interactive installer quit mid-way | Installer rollback; no device record created in SaaS |

#### Alternate Paths

**Variant: Endpoint interactive**
- When: Employee-driven install from SaaS portal download
- Differs from primary: UI wizard; employee SSO login; modules pre-selected by profile
- Rejoins at: Phase 5 (Launch)

**Variant: Endpoint silent (GPO / SCCM / Intune)**
- When: IT admin pushes MSI with transform across fleet
- Differs from primary: No UI; employee SSO prompted on first Agent App launch
- Rejoins at: Phase 4 (Register) — registration completes when user first logs in

**Variant: Server silent**
- When: Linux shell one-liner or `msiexec /qn` with access key + tags
- Differs from primary: No user login; access key authentication; no Agent App
- Rejoins at: Phase 5 (Launch)

**Variant: Kubernetes DaemonSet**
- When: Platform engineer runs `helm install`
- Differs from primary: DaemonSet rolls out one pod per node; access key in Kubernetes Secret; ServiceAccount + RBAC + ConfigMap provisioned
- Rejoins at: Phase 5 (Launch) per node

**Variant: Re-link (OS reimage)**
- When: Partial fingerprint match against an existing device record
- Differs from primary: SaaS offers to re-link instead of creating new record; historical data preserved
- Rejoins at: Phase 5 (Launch) after operator confirms re-link

**Variant: VM clone**
- When: Different fingerprint, but source VM fingerprint registered
- Differs from primary: Registers as new device (by design — VM clone is a new entity)
- Rejoins at: Phase 5 normally

---

### Flow 2: Employee Ticket Deflection

**Primary Actor:** Employee
**Trigger:** Employee experiences an IT issue and opens the Agent App chat or triggers a quick action from the tray.

#### Entry Point

Employee has a problem. Agent App is running on Endpoint profile; AI chat module is enabled; device is online with SaaS (offline variant below).

#### Phases

**Phase 1: Intent capture**
- Step: Employee describes issue in chat or selects a quick action (Password reset / Software / My tickets / Report issue).
- Outcome: Initial employee intent captured.

**Phase 2: Local diagnosis**
- Step: Agent App requests device context from Core via IPC.
- Step: Core assembles context snapshot from device context cache (hardware, OS, compliance, recent errors, metrics).
- Step: Agent App ships snapshot + employee message to SaaS AI on the employee-identity WebSocket.
- Outcome: AI has a combined device + user + issue context to reason over.

**Phase 3: Local resolution attempt**
- Step: SaaS AI proposes a Tier-1 safe self-service action if one fits (clear cache, restart application, flush DNS, reconnect network).
- Step: Signed action travels SaaS → Agent App → IPC → Core → sub-agent executor.
- Step: Result returned to chat; employee sees live progress.
- Outcome: Either issue resolved locally, or escalate to Phase 4.

**Phase 4: Cloud knowledge resolution**
- Step: SaaS AI searches knowledge base, similar past incidents, known resolutions.
- Step: Proposes a Tier-2 action (requires employee confirmation) or guidance text.
- Step: On confirm, Tier-2 action executed via Flow 3.
- Outcome: Issue resolved, or proceed to Phase 5.

**Phase 5: Resolution check**
- Step: AI prompts "Did this fix your issue?"
- Step: Employee feedback captured; interaction logged to SaaS analytics (deflected-resolved, deflected-unresolved).
- Outcome: Either closed as deflected, or proceed to Phase 6.

**Phase 6: Escalation (last resort)**
- Step: AI offers "Want me to create a ticket?"
- Step: On confirm, ticket created in ITSM with full device context, user description, and steps-already-attempted auto-attached.
- Outcome: Ticket open; employee notified on resolution.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Local resolution feasibility | Tier-1 action in allowlist / Not in allowlist | Proceed to Phase 3 vs. skip to Phase 4 |
| Employee consent on Tier-2 | Confirm / Decline | Execute action vs. skip to Phase 4 guidance-only |
| Resolution check | Fixed / Not fixed | Close as deflected vs. proceed to Phase 6 |
| Escalation consent | Confirm / Decline | Create ticket vs. log as deflected-unresolved, offer Remote Assistance |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success (deflected) | Issue resolved locally or via KB | No ticket; analytics event logged |
| Success (ticketed) | Employee consented to escalation | Ticket open with context; employee in queue |
| Failure (action denied) | Allowlist miss, rate limit hit, circuit breaker tripped | AI explains denial; offers ticket path |
| Abandon | Employee closes chat mid-flow | Partial interaction logged; no ticket; no action persisted |

#### Alternate Paths

**Variant: AI module disabled on this device**
- When: Fleet has disabled the AI module for this device / group / globally
- Differs from primary: Chat section hidden in Agent App; employee sees "Create ticket" action only
- Rejoins at: Manual ticket creation (skips Phases 1-5)

**Variant: Employee offline from SaaS**
- When: Core's WebSocket to SaaS is down
- Differs from primary: Agent App shows "Offline — reconnecting…"; chat unavailable in v1; Dashboard / Notifications / Activity still work
- Rejoins at: N/A (flow halts until reconnect)

**Variant: Proactive detection path**
- When: Agent detects a recurring issue (e.g., "VPN keeps disconnecting") and surfaces a proactive notification
- Differs from primary: Employee accepts via notification; enters at Phase 3 with context already assembled
- Rejoins at: Phase 3

**Variant: Trending-issue cross-org detection**
- When: Same issue deflected 10+ times across the org
- Differs from primary: SaaS fires a "trending issue" alert to IT fleet dashboard; individual employees not notified differently
- Rejoins at: IT-side flow (not employee-facing)

**Variant: Approver-role employee**
- When: Employee is designated as an ITSM approver
- Differs from primary: Additional chat capabilities to approve / reject workflows
- Rejoins at: Phase 1 with an approval quick action

**Variant: User switch mid-conversation**
- When: Different user logs into the device mid-session
- Differs from primary: Current user's Agent App exits with session; new user's Agent App starts fresh with their identity; prior conversation not carried over (identity isolation invariant)
- Rejoins at: Phase 1 (new session)

---

### Flow 3: AI Action Execution (Four-Tier Model)

**Primary Actor:** Employee (originator) + Agent Core (executor)
**Trigger:** AI determines a device action is needed during the deflection flow.

#### Entry Point

AI in SaaS has identified an action from the signed, cached allowlist that could resolve the employee's issue. Agent App WebSocket is open with employee identity.

#### Phases

**Phase 1: Action propose**
- Step: SaaS AI composes action request: `{action_id, params, tier, nonce, timestamp, signature}`.
- Step: SaaS enforces Layer 1 (role-based permission check against employee's ITSM role).
- Outcome: Validated action ready to dispatch.

**Phase 2: Transport**
- Step: Signed action travels SaaS → Agent App WebSocket → IPC → Core.
- Outcome: Action arrives at Core with cryptographic envelope intact (Layer 2: TLS + signature).

**Phase 3: Validate (Layers 3-5)**
- Step: Core verifies signature against embedded verification key.
- Step: Core validates nonce has not been seen and timestamp is within tolerance (replay protection).
- Step: Core checks action_id against cached signed allowlist.
- Step: Core checks rate limits (5 actions / minute; 10 Tier-2 actions / hour) and circuit breaker (3 consecutive failures → pause).
- Outcome: Action approved or denied with reason.

**Phase 4: Consent gate (tier-specific)**
- Step: Tier 0 (info-only): no consent; proceed directly.
- Step: Tier 1 (safe self-service): no consent; auto-logged.
- Step: Tier 2 (elevated): Core signals Agent App to prompt employee on-screen; employee confirms or declines.
- Step: Tier 3 (IT-approved): Core signals SaaS to open ITSM approval workflow; action queued with timeout.
- Outcome: Consent granted, declined, or queued.

**Phase 5: Execute (Layer 6)**
- Step: Core dispatches to the appropriate sub-agent at the minimum required privilege.
- Step: Sub-agent performs the OS-specific operation mapped from action_id.
- Step: Captured output (stdout / stderr) sanitized for secrets before return.
- Outcome: Action complete with success/failure and sanitized result.

**Phase 6: Report (Layer 7)**
- Step: Result streamed back to employee via Agent App chat.
- Step: Audit entry written locally and shipped to SaaS audit trail.
- Outcome: Full audit trail persisted; employee sees outcome.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Signature + nonce + timestamp valid | Yes / No | Execute vs. reject with invalid-command |
| Action in allowlist | Yes / No | Execute vs. reject with not-permitted |
| Rate limit / circuit breaker | Under limit / Over limit | Execute vs. reject with throttle |
| Tier 2 employee consent | Confirm / Decline | Execute vs. abort gracefully |
| Tier 3 IT approval | Approved / Denied / Timeout | Execute vs. abort vs. expire |
| Fleet kill switch for AI actions | Disabled / Enabled | Normal vs. all Tier 1-3 rejected (Tier 0 read-only still works) |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | Action executed, result reported, audit written | Employee notified; deflection flow resumes |
| Failure (validation) | Signature / nonce / timestamp / allowlist / rate-limit rejection | Action denied; explanation to employee |
| Failure (execution) | Sub-agent error | Sanitized output reported; AI may propose alternate action |
| Abandon (Tier 2) | Employee closes Agent App during consent prompt | Action not executed; queued request expires |
| Abandon (Tier 3) | IT approval times out | Action cancelled; employee notified |

#### Alternate Paths

**Variant: Tier 0 info-only**
- When: Employee asks a read-only question (device status, IP, disk space, ticket status)
- Differs from primary: No consent, no execution — query against device context cache; result returned inline
- Rejoins at: Phase 6 (Report)

**Variant: Tier 1 safe self-service**
- When: Clear cache, restart app, flush DNS, reconnect network
- Differs from primary: Auto-executes after validation; logged only
- Rejoins at: Phase 5 (Execute)

**Variant: Tier 3 IT-approved**
- When: Temp admin access, firewall change, registry edit
- Differs from primary: ITSM approval workflow can span minutes to hours; employee notified on approval/denial
- Rejoins at: Phase 5 after approval

**Variant: Kill switch active**
- When: Fleet-level AI action kill switch is enabled
- Differs from primary: All Tier 1-3 actions rejected at Phase 3; Tier 0 read-only continues
- Rejoins at: Phase 6 with denial audit entry

**Variant: Permission mismatch**
- When: Employee's role doesn't include this action
- Differs from primary: Denied at Phase 1 (Layer 1) before transport
- Rejoins at: Phase 6 with denial from SaaS layer

**Variant: Proactive notification-triggered action**
- When: Agent detects an issue and notifies employee with a suggested fix
- Differs from primary: Flow enters at Phase 1 with action pre-proposed; employee approves via notification
- Rejoins at: Phase 4 (Consent) as Tier 2

---

### Flow 4: Fleet Configuration Push (SaaS → Agent)

**Primary Actor:** IT Admin (initiator) + Fleet Manager (oversight)
**Trigger:** Admin changes configuration in SaaS UI, or an automation rule / policy updates config for a device group.

#### Entry Point

Admin has authenticated to SaaS fleet management with appropriate role. Target scope (device / group / fleet) chosen.

#### Phases

**Phase 1: Author**
- Step: Admin edits config in SaaS UI.
- Step: SaaS validates against schema; computes version number.
- Outcome: New config version persisted in SaaS.

**Phase 2: Delta compute**
- Step: SaaS computes changed keys (delta) only — full config never re-pushed.
- Step: Composes signed fleet command of type `config_update` with command_id, payload, signature, timestamp, nonce.
- Outcome: Delta command ready for dispatch.

**Phase 3: Dispatch**
- Step: SaaS sends delta over WebSocket to each targeted agent.
- Outcome: Command in transit.

**Phase 4: Validate + merge**
- Step: Core verifies signature, nonce, and timestamp.
- Step: Core merges delta into effective config per precedence (SaaS > Agent App UI > local file > profile defaults) respecting lock metadata.
- Outcome: New effective config composed; source labels and lock status preserved per setting.

**Phase 5: Distribute**
- Step: Core identifies which sub-agents are affected by changed sections.
- Step: Core sends relevant sections to each affected sub-agent via IPC.
- Outcome: Sub-agents aware of new config.

**Phase 6: Apply**
- Step: Hot-reloadable settings applied inline.
- Step: Restart-required settings flagged — sub-agent stops → Core restarts it → reports final state.
- Outcome: Effective config in force.

**Phase 7: Report**
- Step: Core sends `command_response` to SaaS with per-sub-agent status.
- Step: SaaS updates fleet dashboard with new config version per device.
- Outcome: Fleet manager sees propagation status.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Signature validation | Valid / Invalid | Merge vs. reject command |
| Setting source precedence | Server-locked / Server-default / Local-only | Server wins / local overrides allowed / ignore SaaS push |
| Apply mode | Hot-reload / Restart required | Inline apply vs. sub-agent restart |
| Hardened setting push attempt | Allowed / Refused | Core refuses regardless of source (allowlist signing key, certificate pinning, audit logging, TOTP secret) |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | All affected sub-agents apply cleanly | SaaS dashboard shows new config version |
| Partial success | Some sub-agents apply, others fail | Per-sub-agent status reported; admin sees mixed state |
| Failure (validation) | Signature / nonce invalid | Command rejected; SaaS logs denial |
| Failure (timeout) | Agent offline | Command queued server-side; delivered on reconnect; dashboard shows pending |
| Failure (hardened refused) | SaaS attempted to push a hardened setting | Core refused; critical alert to SecOps |

#### Alternate Paths

**Variant: Config group inheritance**
- When: Device belongs to a config group and has per-device override
- Differs from primary: Agent merges group config + device override per precedence
- Rejoins at: Phase 4 normally

**Variant: Rollback**
- When: Admin rolls back to a prior config version
- Differs from primary: SaaS dispatches inverse delta
- Rejoins at: Phase 4

**Variant: Emergency override**
- When: Fleet-wide emergency config push for incident response
- Differs from primary: Bypasses maintenance windows; forces immediate apply
- Rejoins at: Phase 6

**Variant: Locked-setting override attempt from local CLI**
- When: Local admin runs `pmg-agent config set <locked_key>`
- Differs from primary: Core rejects with "locked by SaaS" message; no SaaS round trip
- Rejoins at: N/A (terminal)

---

### Flow 5: Patch Deployment Lifecycle

**Primary Actor:** Patch Management sub-agent (executor), IT Admin (policy author), Employee (Endpoint) / SRE (Server)
**Trigger:** Daily scheduled scan finds missing patches, or on-demand scan triggered by admin or SaaS rule.

#### Entry Point

Patch Management sub-agent is enabled on Endpoint or Server profile (not applicable on K8s). Patch catalog is reachable.

#### Phases

**Phase 1: Scan**
- Step: Patch sub-agent compares installed versions against patch catalog.
- Step: Reports delta (missing patches) to SaaS.
- Outcome: SaaS has current patch posture.

**Phase 2: Policy evaluate**
- Step: SaaS applies org policy (auto-approve / manual approve / severity-based).
- Step: Generates deployment plan per device.
- Outcome: Plan dispatched to agent.

**Phase 3: Notify (Endpoint only)**
- Step: Agent App raises notification: "N updates ready."
- Step: Employee can install now or defer (up to max count / max days).
- Outcome: Employee decision captured.

**Phase 4: Maintenance window check (Server only)**
- Step: Patch sub-agent checks current time against configured maintenance window.
- Step: If in-window, proceed; if out-of-window, queue for next window.
- Outcome: Patch cleared for execution.

**Phase 5: Download**
- Step: Bandwidth-limited, resumable download.
- Step: Source priority: local cache → Remote Collector → direct SaaS.
- Step: Hash verification on complete download.
- Outcome: Patch file integrity-verified.

**Phase 6: Pre-install snapshot**
- Step: System restore point or equivalent created.
- Outcome: Rollback target available.

**Phase 7: Pre-scripts (Server only)**
- Step: Drain connections, quiesce services, verify pre-health.
- Outcome: System prepared for patch install.

**Phase 8: Install**
- Step: Patch executed; live status streamed (downloading → installing → rebooting if needed → verifying).
- Outcome: Patch applied.

**Phase 9: Post-install verify**
- Step: Post-install checks (service running, port listening, HTTP health).
- Step: Server post-scripts run.
- Outcome: Health confirmed or rollback triggered.

**Phase 10: Report**
- Step: Final status (complete / failed / rolled-back) shipped to SaaS.
- Outcome: Dashboard reflects final state.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Notify (Endpoint) | Install now / Defer / Deadline reached | Immediate vs. queued vs. enforced |
| Maintenance window | In / Out | Proceed vs. queue |
| Download outcome | Success / Fail (bandwidth budget) / Fail (source unreachable) | Proceed vs. retry vs. alternate source |
| Install outcome | Success / Fail | Verify vs. rollback |
| Post-install verify | Healthy / Unhealthy | Complete vs. rollback |
| Auto-rollback config | Enabled / Disabled | Restore snapshot on failure vs. mark failed |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | Patch applied, health verified | SaaS dashboard updated; clean state |
| Success (deferred) | Endpoint employee deferred within allowed count/days | Re-prompt in next cycle |
| Failure (install) | Install step errored; auto-rollback succeeded | Prior state restored; failure alert to fleet |
| Failure (rollback failed) | Snapshot restore failed | Critical alert; manual intervention required |
| Failure (downloads exhausted) | All sources unreachable | Patch state remains missing; queue for retry |
| Abandon (Endpoint) | Deferral deadline reached | Enforce on next cycle; employee cannot defer further |

#### Alternate Paths

**Variant: Application catalog package (not OS patch)**
- When: SaaS pushes a catalog app deploy (e.g., Chrome, Office)
- Differs from primary: No reboot, no snapshot
- Rejoins at: Phase 5 (Download) through Phase 10

**Variant: WSUS source (Windows Server)**
- When: Patch sub-agent configured with WSUS
- Differs from primary: Pulls from local WSUS instead of Microsoft direct
- Rejoins at: Phase 5

**Variant: K8s profile**
- When: Device is on K8s DaemonSet profile
- Differs from primary: Flow not applicable — pods replaced, not patched
- Rejoins at: N/A (skipped)

**Variant: Offline endpoint**
- When: Device finds patches but cannot reach SaaS
- Differs from primary: Queue scan results + defer decisions locally; replay on reconnect
- Rejoins at: Phase 10 on reconnect

---

### Flow 6: Runbook Execution (Automation Engine)

**Primary Actor:** IT Admin (manual trigger) / SaaS automation rule (auto trigger) + Automation Engine sub-agent (executor)
**Trigger:** Admin triggers runbook from fleet UI, platform vulnerability match, or event-driven condition met in SaaS.

#### Entry Point

Automation Engine sub-agent enabled; target device online or queue-on-reconnect allowed.

#### Phases

**Phase 1: Runbook receive**
- Step: SaaS pushes signed runbook (id, version, steps, rollback_strategy) via fleet command `execute_runbook`.
- Outcome: Runbook spec arrives at Core.

**Phase 2: Validate**
- Step: Signature + nonce verified.
- Step: Automation Engine loads runbook spec.
- Outcome: Runbook ready to queue.

**Phase 3: Enqueue**
- Step: Task queued; state set to QUEUED.
- Step: Respects `max_concurrent_tasks` budget (default 3).
- Outcome: Task waiting or ready to run.

**Phase 4: Execute**
- Step: Steps run sequentially; each step: PENDING → RUNNING → SUCCESS / FAILED / SKIPPED.
- Step: Per-step updates streamed to SaaS live.
- Step: Per-step `on_failure` applied: `rollback` / `stop` / `continue`.
- Outcome: Runbook progresses or halts.

**Phase 5: Rollback (on failure)**
- Step: Strategy `reverse_completed` → run rollback actions for completed steps in reverse.
- Step: Strategy `manual` → halt + alert for IT intervention.
- Step: Strategy `none` → halt with no recovery.
- Outcome: State ROLLED_BACK or FAILED.

**Phase 6: Report**
- Step: Per-step results + overall outcome shipped to SaaS.
- Step: Captured stdout / stderr sanitized for secrets before ship.
- Step: Local history retained (30 days default).
- Outcome: Full audit persisted.

**Phase 7: Cleanup**
- Step: Working directory cleaned per `cleanup_after_execution` config.
- Outcome: No residual state on device.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Per-step failure handling | rollback / stop / continue | Next action |
| Rollback strategy | reverse_completed / manual / none | Recovery behavior |
| Step timeout | Under / Over | Continue vs. kill + fail |
| Output sanitization match | Pattern match / No match | Replace with `[REDACTED]` vs. passthrough |
| Kill switch active for Automation Engine | Disabled / Enabled | Execute vs. reject new runbooks |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | All steps SUCCESS or SKIPPED | State COMPLETED; audit shipped |
| Failure + rollback | Step failed + reverse_completed | State ROLLED_BACK |
| Failure + stop | Step failed + stop strategy | State FAILED; admin investigates |
| Abandon | Agent disconnects mid-execution | State preserved locally; reported on reconnect |

#### Alternate Paths

**Variant: Vulnerability platform auto-triggered**
- When: Platform generates a runbook for a CVE and pushes to matching devices
- Differs from primary: No human admin trigger; same execution
- Rejoins at: Phase 1

**Variant: Multi-device orchestration**
- When: Same runbook targeted at a device group
- Differs from primary: Each device runs independently; SaaS aggregates dashboard
- Rejoins at: Phase 1 per device

**Variant: Event-driven SaaS condition met**
- When: SaaS alerting detects disk > 90% for 10 minutes, triggers runbook
- Differs from primary: No admin trigger; functionally identical to Phase 1 onward
- Rejoins at: Phase 1

**Variant: Package deployment**
- When: IT admin deploys a signed package (PowerShell / Bash / Python / MSI / etc.)
- Differs from primary: Step set is fixed (download → signature + hash verify → extract if archive → execute entry point → cleanup)
- Rejoins at: Phase 4 with package-specific steps

**Variant: Scheduled task**
- When: Local cron fires in Automation Engine at defined time
- Differs from primary: No SaaS trigger; Missed-execution policy (`run_on_next_start` vs. `skip`)
- Rejoins at: Phase 3

**Variant: Custom monitoring script**
- When: Custom check script runs at interval
- Differs from primary: Output parsed as metric / event / service_check; flows as telemetry
- Rejoins at: Phase 6 with different report format

**Variant: Kill switch**
- When: Fleet disabled Automation Engine globally / group / device
- Differs from primary: Phase 2 rejects new runbooks
- Rejoins at: N/A

---

### Flow 7: Remote Assistance Session

**Primary Actor:** IT Technician (initiator) + Employee (consent authority on Endpoint)
**Trigger:** Technician initiates session from ITSM (typically tied to a ticket) or AI suggests Remote Assistance during deflection.

#### Entry Point

Remote Assistance is enabled at the fleet level. On Endpoint, the Agent App is running in the user session.

#### Phases

**Phase 1: Initiate**
- Step: Technician clicks "Connect" in ITSM.
- Step: SaaS composes session request with session_token, technician_id, optional reason.
- Outcome: Request dispatched.

**Phase 2: Request delivery**
- Step: SaaS → Core WebSocket → Core notifies Agent App: "IT admin {name} wants to connect."
- Outcome: Employee sees notification prompt.

**Phase 3: Consent (Endpoint)**
- Step: Employee sees "Allow / Deny" in Agent App.
- Step: Must explicitly click "Allow" — no silent access on endpoints.
- Outcome: Consent granted, declined, or timeout.

**Phase 4: Launch**
- Step: Core spawns on-demand Remote Assistance binary (non-resident).
- Step: Session_token validated locally.
- Step: Agent App surfaces "Session active" UI with pause / revoke / end controls.
- Outcome: Binary running with session context.

**Phase 5: Session active**
- Step: WebRTC peer connection established via TURN / STUN relay.
- Step: Screen share, optional remote control, file transfer (bidirectional, size-limited), text chat.
- Step: Recording per policy (mandatory or optional).
- Outcome: Session ongoing.

**Phase 6: Session end**
- Step: Employee ends, technician ends, timeout hit (default 2h), or connection drops.
- Step: Binary exits cleanly.
- Step: Session recording (if any) shipped to SaaS.
- Outcome: Zero resource usage post-session.

**Phase 7: Audit**
- Step: Session metadata (technician, employee consent, duration, recording ref) logged to SaaS.
- Outcome: Audit trail complete.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Consent (Endpoint) | Allow / Deny / Timeout | Proceed vs. cancel |
| Pause during session | Active / Paused | Screen blanked; technician notified |
| Revoke control | Active / Revoked | Back to view-only mode |
| File transfer per item | Within limit / Over size / Blocked type | Transfer vs. reject |
| Recording policy | Mandatory / Optional | Session blocked if recording fails (mandatory) vs. proceed |
| Kill switch for Remote Assistance | Disabled / Enabled | Initiate blocked at SaaS |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success (completed) | Session ends normally | Binary exits; recording stored |
| Success (denied) | Employee declined | Zero session overhead; technician sees declined |
| Failure (timeout) | Session hit max duration | Forced end |
| Failure (network) | WebRTC connection drop | Session ends; partial recording preserved |
| Abandon | Employee force-closes Agent App | Session forcibly ended |

#### Alternate Paths

**Variant: Server unattended mode**
- When: Server profile with unattended-access policy enabled
- Differs from primary: Consent bypassed; proceeds straight to Launch
- Rejoins at: Phase 4

**Variant: AI-suggested session**
- When: During Flow 2 deflection, AI proposes Remote Assistance as the path forward
- Differs from primary: Session initiated with employee consent already captured in chat
- Rejoins at: Phase 2

**Variant: Privacy mode toggled**
- When: Employee hits privacy mode mid-session
- Differs from primary: Notifications hidden during session to preserve privacy
- Rejoins at: Phase 5 continuing

**Variant: Recording-mandatory + recording unavailable**
- When: Policy requires recording but recording service is unreachable
- Differs from primary: Session cannot start; technician notified
- Rejoins at: N/A

**Variant: Kill switch active**
- When: Fleet Remote Assistance kill switch active
- Differs from primary: Phase 1 blocked at SaaS
- Rejoins at: N/A

---

### Flow 8: Tamper Protection TOTP Validation (Offline-Capable)

**Primary Actor:** Local operator (at the device) + IT admin with SaaS access (token provider)
**Trigger:** Someone attempts a token-protected operation (uninstall, disable security module, change SaaS URL, purge data, disable tamper protection itself).

#### Entry Point

Agent is installed with TOTP shared secret in encrypted credential store. A protected operation has been requested.

#### Phases

**Phase 1: Operation attempt**
- Step: Operator invokes protected command (CLI `pmg-agent uninstall --token 123456` or Agent App settings token entry dialog).
- Outcome: Operation request queued at Core.

**Phase 2: Token source**
- Step: IT admin looks up current TOTP for this device in SaaS portal (requires admin permission).
- Step: Admin communicates token out-of-band (phone, email, secure chat).
- Outcome: Token in operator's hands.

**Phase 3: Submit**
- Step: Operator enters token.
- Step: Command passes to Core.
- Outcome: Token ready for validation.

**Phase 4: Validate (local, offline)**
- Step: Core computes expected TOTP from stored shared secret + current system time using HMAC-SHA-256, 30-second period, 6 digits.
- Step: Core accepts tokens from previous, current, or next 30-second window (±1 tolerance).
- Outcome: Valid or invalid.

**Phase 5: Check lockout**
- Step: If 5+ failures in past 1h, lockout is active.
- Step: Reject operation with "locked out" message.
- Outcome: Validation proceeds or rejected for lockout.

**Phase 6: Execute protected operation**
- Step: On success, proceed with uninstall / config change / purge.
- Step: On failure, increment fail counter; evaluate lockout threshold.
- Outcome: Operation applied or rejected.

**Phase 7: Audit**
- Step: Every attempt (success or failure) logged locally.
- Step: Queued for ship to SaaS.
- Outcome: Audit trail complete regardless of connectivity.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| TOTP validation | Match (±1 window) / Mismatch | Proceed vs. fail + counter++ |
| Lockout status | Under threshold / 5+ failures in 1h | Validate vs. reject for lockout |
| Clock skew | Within ±30s / Beyond | Validate vs. fail despite correct secret |
| Operation type | Uninstall / Disable security / Change SaaS URL / Purge / Disable tamper | All require TOTP; non-security ops (intervals, log levels) do not |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success | Token valid; operation proceeds | Protected op applied; audit logged |
| Failure (token wrong) | Mismatch | Operation rejected; counter++; operator can retry |
| Failure (lockout) | 5+ failures in 1h | All protected ops rejected for 1h; alert queued for SaaS |
| Failure (clock skew) | Beyond ±30s | Validation fails; generic error returned (security-by-obscurity) |

#### Alternate Paths

**Variant: Online**
- When: Agent has current SaaS connectivity
- Differs from primary: Audit events shipped immediately
- Rejoins at: Phase 7 normally

**Variant: Offline (fully disconnected from SaaS)**
- When: Network down, agent disconnected
- Differs from primary: Validation still succeeds (no SaaS needed); audit queued locally; lockout alert queued
- Rejoins at: Phase 7 with deferred ship

**Variant: Remote uninstall via fleet**
- When: SaaS includes a valid TOTP in a `decommission` command
- Differs from primary: No local operator; Core validates token from command
- Rejoins at: Phase 4

**Variant: Secret rotation**
- When: SaaS rotates the TOTP shared secret via a signed fleet command
- Differs from primary: Core stores new secret; prior tokens invalidated
- Rejoins at: Phase 4 for subsequent operations

**Variant: Disabling tamper protection itself**
- When: Operator attempts to disable tamper protection
- Differs from primary: Requires TOTP; recursive protection
- Rejoins at: Phase 4 normally

---

### Flow 9: Fleet Agent Upgrade (Canary → Rolling → Full)

**Primary Actor:** Fleet Manager (plan author) + SaaS upgrade orchestrator + Agent Core (receiver)
**Trigger:** New agent version released; fleet manager initiates rollout.

#### Entry Point

Fleet is running a prior agent version. New signed update package available in SaaS.

#### Phases

**Phase 1: Plan**
- Step: Fleet manager selects version + ring strategy (canary %, rolling batch %, maintenance windows, health criteria for auto-halt).
- Outcome: Upgrade plan persisted.

**Phase 2: Canary**
- Step: Small % of agents (typically 1-5%) receive `upgrade` command.
- Step: SaaS monitors post-upgrade health (error rate, crash rate, disconnect rate) for a defined bake period.
- Outcome: Canary metrics collected.

**Phase 3: Health gate**
- Step: SaaS compares metrics against thresholds.
- Step: Above error threshold → auto-halt + alert; below threshold → proceed to rolling.
- Outcome: Rollout continues or halts.

**Phase 4: Rolling**
- Step: Agents upgraded in batches (e.g., 10% at a time) with health gate between batches.
- Outcome: Successive cohorts upgraded.

**Phase 5: Full rollout**
- Step: Remaining fleet upgraded in larger batches.
- Outcome: Fleet uniform on new version.

**Phase 6: Per-agent upgrade**
- Step: Core receives `upgrade` command.
- Step: Downloads signed package (resumable, bandwidth-limited).
- Step: Verifies signature against embedded verification key.
- Step: Sub-agent update: stop → replace binary → verify checksum → start new version.
- Step: Core update: stage new binary → signal OS service manager to restart → new core verifies integrity → reports to SaaS.
- Outcome: Agent on new version.

**Phase 7: Auto-rollback on per-agent failure**
- Step: If verification fails or new version crashes at startup, Core reverts to prior version.
- Step: Reports failure + rollback to SaaS.
- Outcome: Agent stable on prior version.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Canary health gate | Pass / Fail | Proceed to rolling vs. halt fleet-wide |
| Rolling health gate | Pass / Fail | Proceed vs. halt mid-rolling |
| Per-agent signature | Valid / Invalid | Apply vs. reject package + alert |
| Per-agent startup verify | Healthy / Unhealthy | Keep new version vs. rollback |
| Maintenance window | In / Out | Proceed vs. queue for next window |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success (full rollout) | All agents on new version | Fleet dashboard green |
| Halted (canary) | Error spike in canary | Rollout stopped; remainder on prior version |
| Halted (rolling) | Same mid-rolling | Mixed state; investigation |
| Partial success | Some agents rolled back individually | Dashboard shows mixed state; ops investigates |
| Abandon | Fleet manager cancels mid-rollout | Remaining batches cancelled; already-upgraded stay on new |

#### Alternate Paths

**Variant: Module-level update (single sub-agent)**
- When: Only one sub-agent needs updating
- Differs from primary: Same flow, smaller blast radius, no Core touch
- Rejoins at: Phase 6 limited to the sub-agent

**Variant: Emergency rollback**
- When: Incident surfaces post-rollout
- Differs from primary: Fleet-wide rollback command; same flow reversed
- Rejoins at: Phase 6 with prior-version package

**Variant: Bandwidth-constrained agents**
- When: Agents on throttled networks
- Differs from primary: Download rate-limited; longer per-agent upgrade time
- Rejoins at: Phase 6 with slower cadence

**Variant: Air-gapped / Remote Collector path**
- When: Fleet uses Remote Collector relay
- Differs from primary: Package distributed via Collector
- Rejoins at: Phase 6 normally

---

### Flow 10: Offline Buffer + Replay

**Primary Actor:** Agent Core + Sub-Agents (continuing work while disconnected)
**Trigger:** Core's WebSocket to SaaS drops (network outage, SaaS issue, planned maintenance).

#### Entry Point

Agent was operating normally; WebSocket heartbeat fails or connection lost.

#### Phases

**Phase 1: Detect disconnect**
- Step: WebSocket heartbeat fails.
- Step: Core flips connectivity status.
- Outcome: Internal disconnect state set.

**Phase 2: Continue collection**
- Step: Sub-agents continue collecting (metrics, logs, asset scans, compliance) unaware of connectivity state.
- Outcome: Telemetry flow into pipeline continues.

**Phase 3: Buffer to SQLite**
- Step: All telemetry + events written to partitioned offline buffer (metrics 30%, logs 40%, traces 20%, other 10%).
- Step: When partition full, evict oldest-first within partition.
- Outcome: Data preserved locally up to buffer cap.

**Phase 4: Local behavior**
- Step: Scheduled tasks continue executing on their defined schedules; results queued.
- Step: Agent App surfaces "Offline — reconnecting…" status.
- Step: Fleet commands queue server-side (delivered on reconnect).
- Step: Chat section disabled in v1 (no local SLM).
- Outcome: Agent continues local operations; user-session features in degraded mode.

**Phase 5: Reconnect attempts**
- Step: Exponential backoff (immediate → 1s → 2s → 5s → 10s → 30s cap).
- Step: Never give up (agent is healthy, only network is down).
- Outcome: Reconnect eventually or continue trying.

**Phase 6: Reconnect**
- Step: Connection re-established.
- Step: Core resumes heartbeat.
- Outcome: Online state restored.

**Phase 7: Replay**
- Step: FIFO within partitions.
- Step: Rate-limited to 2× normal throughput.
- Step: Backpressure-aware (respect SaaS 429/503).
- Outcome: Buffered data shipped in priority order.

**Phase 8: Queued command delivery**
- Step: SaaS delivers any queued fleet commands (config, upgrades, runbooks).
- Outcome: Agent catches up on missed directives.

#### Decision Points

| Decision | Options | Determines |
|---|---|---|
| Buffer full | Space available / Partition full | Ship vs. evict by priority |
| Reconnect backoff | Attempt N | Wait duration up to 30s cap |
| SaaS backpressure on replay | Normal / 429-503 | Continue vs. back off |
| Scheduled task missed | run_on_next_start / skip | Execute on next start vs. skip entry |
| SQLite integrity on startup | Clean / Corrupt | Proceed vs. reset + alert |

#### Exit Points

| Exit Type | Condition | End State |
|---|---|---|
| Success (fully drained) | All buffered data shipped | Live telemetry resumes normally |
| Success (partial eviction) | Buffer was full; lowest-priority evicted | Remaining data shipped |
| Failure (buffer corruption) | SQLite integrity fails on startup | Buffer reset + alert; acknowledged data loss |
| Abandon | Device decommissioned while offline | Buffer wiped at uninstall; data unrecovered |

#### Alternate Paths

**Variant: Remote Collector relay path**
- When: Direct SaaS unreachable but Collector reachable
- Differs from primary: Replay via Collector
- Rejoins at: Phase 7

**Variant: Proxy connection failure**
- When: HTTP proxy down
- Differs from primary: Same offline behavior; reconnect via backoff when proxy restores
- Rejoins at: Phase 5

**Variant: Extended outage (days)**
- When: Prolonged disconnect
- Differs from primary: Buffer pressure mounts; eviction preserves most critical data; fleet dashboard flags "offline for {duration}"
- Rejoins at: Phase 7 when reconnect achieved

**Variant: TOTP operation during offline**
- When: Protected op attempted while disconnected
- Differs from primary: Flow 8 validation still works locally; audit events queued + shipped later
- Rejoins at: Flow 8 normally

---

## Secondary Flows (Summary)

### Flow S1: AI Tool Usage Collection + Reporting

**Primary Actor:** Fleet Manager (consumer of dashboard); System actor: Software Metering sub-agent.
**Trigger:** Software Metering enabled with AI Tool Monitoring turned on.
**Summary:** Detection rules sync from SaaS → Software Metering monitors process lifecycle (ETW / Endpoint Security / `/proc`) + foreground activity → aggregates daily summary per tool per user (name, version, active time, session count) → ships JSON summary via Core pipeline. Privacy boundary enforced architecturally (no content access). Dashboard surfaces CIO-level AI tool governance reporting.
**Key variants:** Regional opt-in for EU works-council compliance (gap G12); policy-enforcement mode vs. visibility-only (open decision).

### Flow S2: Compliance Scan + Remediation

**Primary Actor:** SecOps / Compliance; Secondary: IT Admin, Employee.
**Trigger:** Scheduled full scan (daily default) or continuous for critical checks.
**Summary:** Compliance sub-agent evaluates against active policy → reports delta → SaaS policy decides action (report-only / auto-remediate / remediate-with-approval) → on auto-remediate, Compliance applies fix per risk tier (Safe: auto, Moderate: with notification, High: report only + IT action).
**Key variants:** K8s-limited (pod security standards + image policies only); continuous file-integrity monitoring for critical checks.

### Flow S3: Software Catalog Package Deployment

**Primary Actor:** IT Admin.
**Trigger:** Admin selects catalog app for deployment to device / group.
**Summary:** Identical execution machinery as Flow 6 (Runbook). Different step set: download → signature verify → hash verify → extract (if archive) → execute entry point → capture output → report. Sources in priority order: local cache → Remote Collector → direct SaaS.

### Flow S4: Kill Switch Activation (Incident Response)

**Primary Actor:** SecOps / Compliance; Secondary: Fleet Manager.
**Trigger:** Security incident detected; immediate containment required.
**Summary:** SecOps triggers one of 8 kill switches (disable AI actions / disable Automation Engine / disable Remote Assistance / force data purge / force disconnect / emergency config override / revoke Device Token / quarantine mode) at fleet / group / device scope → signed fleet command dispatched → Core applies immediately → reports back. Quarantine mode continues telemetry collection but stops all outbound actions.

---

## Flow Coverage Matrix

| Persona | F1 Install | F2 Deflection | F3 AI Action | F4 Config Push | F5 Patch | F6 Runbook | F7 RA Session | F8 TOTP | F9 Upgrade | F10 Offline | S1 AI Tool | S2 Compliance | S3 Package | S4 Kill Switch | Coverage |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Employee** | Primary (Endpoint) | **Primary** | **Primary (originator)** | — | Secondary (notify/defer) | — | **Primary (consent)** | — | Secondary | Secondary (UX) | Secondary (usage tracked) | Secondary (may need action) | — | — | **Full** |
| **IT Admin** | **Primary (Server/K8s)** | Secondary (ticket receiver) | Secondary (Tier 3 approver) | **Primary** | **Primary (policy + Server)** | **Primary** | **Primary (technician)** | **Primary** | Secondary | Secondary (dashboard) | Secondary | Primary | **Primary** | Secondary | **Full** |
| **SRE / DevOps** | Primary (Server/K8s) | — | — | Secondary | Primary (Server) | Secondary | Secondary (unattended) | Secondary | Primary | Primary | — | Secondary | Secondary | Secondary | **Full** |
| **SecOps / Compliance** | Secondary (audit) | — | Secondary (audit) | Secondary (locks) | Secondary (CIS) | Secondary (audit) | Secondary (recording review) | **Primary (enforcer)** | Secondary | Secondary | Secondary | **Primary** | Secondary | **Primary** | **Full** |
| **Fleet Manager** | Secondary | Secondary (analytics) | Secondary (kill-switch) | **Primary (plan)** | Secondary | Secondary | Secondary (policy) | Secondary | **Primary (plan)** | Secondary (outage view) | **Primary (governance)** | Secondary | Secondary | Primary | **Full** |

**Legend:** **Primary** = main actor; Secondary = involved but not primary; — = not involved.

---

## Gap Analysis

| # | Gap | Type | Impact | Recommendation |
|---|---|---|---|---|
| G1 | Multi-user device handling (shared workstation, user switch mid-session) | Coverage | AI context could leak between users; Agent App lifecycle unclear | Resolve in PRD — add identity rules as invariants; document in Flow 2 / Flow 3 as explicit sub-variant |
| G2 | MDM policy conflict (Intune / Jamf / Workspace ONE pushes a conflicting policy) | Edge Case | Enterprise buyers will ask in procurement; not addressed | Resolve in PRD — add Constraints/Assumptions; consider MDM-co-existence-mode variant |
| G3 | Hardware fingerprint changes (VM clone, hardware swap, OS reimage) | Edge Case | Identity confusion; potential orphan device records | Document identity lifecycle state machine in PRD; Flow 1 already covers re-link offer |
| G4 | AI action rate-limit / denial user experience | Consistency | Generic errors erode employee trust | Resolve in PRD — lock denial UX principles in Quality Expectations |
| G5 | Offline Agent App UX (v1 has no local SLM) | Coverage | Flow 2 has alternate path; explicit degraded-mode flow not detailed | Resolve in PRD — specify what's available when Core disconnected (Dashboard, Notifications, Activity) vs. disabled (Chat) |
| G6 | Data residency / cross-region transitions | Edge Case | Customer moves SaaS region — offline buffer, registrations, cached allowlists unclear | Flag for v2 flow design |
| G7 | Agent App personalization SaaS sync (opt-in) | Coverage | Spec mentions opt-in sync; flow not designed | Mention as low-priority secondary flow in PRD |
| G8 | K8s Cluster Deployment (vs. DaemonSet only) | Scope | K8s events / kube-state-metrics / cluster-wide inventory uncovered | Explicit Out of Scope (v1) in PRD with deferral rationale |
| G9 | eBPF-based observability | Scope | Parity gap by 2027 per Discovery Brief | Deferrable decision in PRD Open Decisions |
| G10 | Agent-initiated proactive notification action tier | Consistency | Tier classification unclear for proactive flows | Resolve in PRD — confirm Tier classification in AI Action governance |
| G11 | Cross-agent coordination for multi-device operations | Edge Case | Fleet orchestration lives in SaaS, not agent | Note boundary in PRD Module Interfaces |
| G12 | Works-council / regional privacy opt-in for Software Metering | Edge Case | EU compliance risk | Resolve in PRD — regional policy controls in Software Metering |

---

## Design Recommendations

**Capability prioritization based on flow analysis:**
- **AI Action Governance** (Flow 3) is the highest-complexity, highest-risk subsystem. PRD should dedicate a full capability area to it and lock the 7-layer defense as invariants.
- **Configuration Management** (Flow 4) with lock semantics touches every other flow. Treat the source precedence + lock model as a foundational PRD invariant.
- **Tamper Protection** (Flow 8) must work offline — this is a structural requirement, not a feature. Lock as invariant.
- **AI Tool Monitoring** (Flow S1) — per the Discovery Brief, elevate from a Software Metering sub-feature to a prominent PRD capability area; this is the strongest wedge opportunity.

**Complexity hotspots requiring careful scope management:**
- The Automation Engine (Flow 6) bundles runbooks + packages + schedules + custom checks into one sub-agent. Per-capability elaboration may need separate feature docs in the decompose phase.
- Flow 1 Install has five profile variants (Endpoint interactive / Endpoint silent / Server / K8s / re-link) — each requires explicit coverage in epic-level flows.
- Flow 9 Upgrade has three nested control planes (fleet ring → per-agent rollout → per-sub-agent update) — scope these as separate features.

**Flow patterns that suggest specific design decisions:**
- The **device + user identity composition** pattern (Flows 2, 3, 7) is a structural differentiator — lock in PRD as an invariant, not a design decision.
- The **AI channel vs. Automation Engine channel** separation (Flows 3 vs. 6) must remain architecturally distinct — this is an invariant.
- The **signed-everything** pattern (fleet commands in Flow 4, packages in Flow 6, upgrade packages in Flow 9, allowlist referenced in Flow 3) — lock in PRD Quality Expectations (Security).
- **On-demand spawn model for Remote Assistance** (Flow 7) — lock as invariant; prevents resident-process creep.
- **Offline-first posture** (Flows 5, 6, 8, 10) — must be a PRD invariant: scheduled tasks, TOTP validation, buffering, and most scan behaviors all work without SaaS.

**Integration points with other domains:**
- **SaaS platform** — provides AI inference, allowlist, fleet management plane, deflection analytics backend, ticket integration. The agent is a thin executor; most intelligence lives in SaaS.
- **ITSM domain** — consumes ticket-creation calls with device context; produces ticket status, approval workflows. Define in Module Interfaces.
- **Remote Collector** — optional relay for air-gapped / restricted environments. Provides connection aggregation and package caching.
- **MDM systems** (Intune / Jamf / Workspace ONE) — agent must co-exist without policy conflict; interface boundary to define.

---

## Open Questions (escalated to DEFINE phase)

| Question | Impact | Recommended Resolution |
|---|---|---|
| **Q1** — Scope of AI tool monitoring: visibility-only vs. visibility + policy enforcement? | Affects S1 scope and PRD capability size | Resolve during PRD Round 2 brainstorm; decides if Software Metering is one capability or two |
| **Q2** — K8s Cluster Deployment in v1 or deferred? | Parity gap vs. Datadog/Dynatrace; affects K8s profile scope | Lock as Out of Scope (v2) with explicit rationale in PRD |
| **Q3** — eBPF observability for Server / K8s in v1 or v2? | Emerging procurement criterion for SRE enterprise buyers | Deferrable decision in PRD Open Decisions |
| **Q4** — Positioning tilt: consolidation / TCO vs. AI-native employee experience? | Affects G1 goal framing and proof points | Resolve in PRD Round 1 brainstorm (Problem & Goals) |
| **Q5** — Proactive notification-triggered actions: Tier 1 auto vs. Tier 2 consent-gated? | Affects governance boundary in Flow 3 | Resolve in PRD — specify tier classification for proactive flows |
| **Q6** — MDM co-existence posture: silent co-existence vs. active integration? | Affects enterprise procurement; may require interface contract | Resolve in PRD Constraints/Assumptions |
| **Q7** — Works-council / regional privacy opt-in for Software Metering? | EU compliance risk | Resolve in PRD — regional policy control requirement |
| **Q8** — Offline Agent App chat degradation: silent disable vs. informational hint about future local SLM? | UX consistency during outages | Resolve in PRD — lock offline-behavior principles |

---

## Revision History

- **2026-04-17 – v1.0 – Product Lead –** Initial Flow Validation for Unified Agent domain. Ten critical Tier 2 domain-lifecycle flows (Install, Deflection, AI Action, Config Push, Patch, Runbook, Remote Assistance, TOTP, Upgrade, Offline Buffer) and four secondary flows (AI Tool Monitoring, Compliance, Package Deployment, Kill Switch). All five personas (Employee, IT Admin, SRE / DevOps, SecOps / Compliance, Fleet Manager) have full coverage. Twelve gaps identified — six marked for PRD resolution (G1, G2, G4, G5, G10, G12), three as scoping decisions (G6, G8, G9), three documented for future (G3, G7, G11). Eight open questions escalated to DEFINE phase. Flows F1, F2, F9 nominated as Tier 1 platform golden flow candidates when `_shared/governance/golden-flows.md` is established. Ready to feed DEFINE phase (`/sage-pm:define-prd`).
