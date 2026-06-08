# Frontier draft queue — Claude Code (vendor: claude)

> **Status: DRAFT — not published.** This is the human-gate queue (SCOPE.md §4f /
> BUILD-APPROACH #9). Items here are NOT in the typed `feature` collection yet and
> are NOT behind the dead-link gate. Before promotion (Phase 2): corroborate each
> against the **live Claude Code docs**, add a real tier-1 source URL, then move
> into `src/content/feature/`. Until then every item is `confirmed: false`.
>
> Captured 2026-06-08 from a user-supplied feature list (their own Claude Code
> session), NOT from a verified doc fetch — hence sources are `TODO`. Names marked
> *research-preview* (e.g. "ultracode") may change; re-verify before publishing.

Stage mapping used below: Research Preview → `experimental`, "(Preview)" →
`preview`, "(Beta)" → `beta`, "(GA)"/versioned-shipped → `ga`.

---

## Browser & Automation

- id: claude-code-chrome
  stage: beta
  title: "Chrome Integration"
  available_in: [claude-code]
  how_to_leverage: "Automate Chrome/Edge — test web apps, fill forms, debug the console, extract data."
  trigger: "/chrome  or  claude --chrome"
  note: "Actively being connected (2026-06-08)."
  confirmed: false
  sources: [TODO — Claude Code docs: Chrome integration]

- id: claude-code-computer-use
  stage: experimental   # Research Preview
  title: "Computer Use"
  available_in: [claude-code]   # macOS desktop
  how_to_leverage: "Control the macOS desktop (click, type, screenshot)."
  trigger: "enable `computer-use` in /mcp + grant Accessibility & Screen Recording permissions"
  confirmed: false
  sources: [TODO — Claude Code docs: computer use]

## Code Review & Testing

- id: claude-code-ultrareview
  stage: experimental   # Research Preview
  title: "Ultrareview"
  available_in: [claude-code]
  how_to_leverage: "Deep multi-agent cloud code review with independent bug verification."
  trigger: "/code-review ultra  (3 free runs on Pro/Max, then usage-billed)"
  confirmed: false
  sources: [TODO — Claude Code docs: code review / ultrareview]

## Planning & Orchestration

- id: claude-code-dynamic-workflows
  stage: experimental   # Research Preview
  title: "Dynamic Workflows"
  available_in: [claude-code]
  how_to_leverage: "Orchestrate 10–1000+ subagents via JS scripts."
  trigger: "add `ultracode` keyword, or /deep-research"
  confirmed: false
  sources: [TODO — Claude Code docs: dynamic workflows]

- id: claude-code-ultracode-mode
  stage: experimental   # Research Preview — name may change
  title: "Ultracode Mode"
  available_in: [claude-code]
  how_to_leverage: "Auto workflow generation at max reasoning effort."
  trigger: "/effort ultracode"
  confirmed: false
  sources: [TODO — Claude Code docs: ultracode / effort]

## Remote & Sessions

- id: claude-code-remote-control
  stage: experimental   # Research Preview
  title: "Remote Control"
  available_in: [claude-code, web]
  how_to_leverage: "Continue local sessions from phone/tablet/browser."
  trigger: "/remote-control  (requires claude.ai login, not an API key)"
  confirmed: false
  sources: [TODO — Claude Code docs: remote control]

- id: claude-code-mobile-push
  stage: ga             # shipped v2.1.110+
  title: "Mobile Push Notifications"
  available_in: [claude-code]
  how_to_leverage: "Alerts when tasks finish or need input."
  trigger: "/config → \"Push when Claude decides\""
  confirmed: false
  sources: [TODO — Claude Code docs / changelog v2.1.110]

- id: claude-code-agent-view
  stage: ga
  title: "Agent View"
  available_in: [claude-code]
  how_to_leverage: "One screen to manage multiple running sessions."
  trigger: "claude agents"
  confirmed: false
  sources: [TODO — Claude Code docs: agents view]

## Reasoning

- id: claude-code-extended-thinking
  stage: ga
  title: "Extended Thinking"
  available_in: [claude-code]
  how_to_leverage: "Longer reasoning before responding."
  trigger: "/effort high|xhigh, or alwaysThinkingEnabled: true"
  confirmed: false
  sources: [TODO — Claude Code docs: thinking / effort]

- id: claude-code-thinking-summaries
  stage: preview
  title: "Thinking Summaries"
  available_in: [claude-code]
  how_to_leverage: "Show redacted summaries of the model's thinking."
  trigger: "showThinkingSummaries: true  in settings.json"
  confirmed: false
  sources: [TODO — Claude Code docs: thinking summaries]

## Admin / Experimental settings

- id: claude-code-admin-settings
  stage: experimental
  title: "Admin / experimental settings"
  available_in: [claude-code]
  how_to_leverage: "MDM-managed and workflow-gating knobs: policyHelper, workflowKeywordTriggerEnabled, disableWorkflows, disableRemoteControl, plus skill-budget tuning keys."
  confirmed: false
  sources: [TODO — Claude Code docs: settings reference]
