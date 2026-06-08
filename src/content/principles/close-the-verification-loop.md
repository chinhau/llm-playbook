---
title: "Close the verification loop"
rule: "Give the agent a check it can run itself — tests, build exit code, a screenshot — and capability jumps."
why: "Without a self-running check, you are the verification loop and every mistake waits on you. A good feedback loop multiplies output quality."
applies_to: [coding, agents, general]
status: durable
last_reviewed: 2026-06-08
sources:
  - tier: 2
    title: "The LLM Power-User Manual §5.7"
    url: "https://www.anthropic.com/"
---

Durable rule-of-thumb (Tier 0). The site dogfoods this: its own build fails on
schema, graph-integrity, and dead-link violations.
