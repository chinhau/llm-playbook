# LLM Playbook — Project Scope

> Working name: **llm-playbook** (brand name TBD). Status: scoping.
> Owner: Chin Hau Lim · Last updated: 2026-06-08

## 1. Vision

A personal, GitHub-hosted, **automated living site** that answers one question
better than anywhere else: *"What is the best way to leverage LLM capabilities
right now?"* — across the major tools (Claude Code, Codex, Gemini CLI, etc.).

The site **cuts through social-media noise** by being opinionated, dated, and
**traceable to primary sources ranked by credibility**. It is data-driven and
self-updating, not a hand-maintained blog.

### Product shape — three temporal tiers
The site is organized by **how fast each layer changes**, slowest at the top:
- **Tier 0 — "Principles" (rarely change):** the durable rules-of-thumb for
  leveraging LLMs that survive tool churn (e.g. "close the verification loop").
  The stable anchor above the fast-moving feed. See §4d.
- **Tier 1 — "Current State" (~monthly):** the always-current, curated answer to
  *how to get the most out of each tool today*. A rollup that supersedes stale
  advice, **derived** from the latest verified Log entries per `(tool, capability)`.
- **Tier 2 — "The Log" (weekly):** a reverse-chronological feed. Each entry is
  **date → capability/feature introduced → ranked source citations** (most
  credible/official first, descending).
- All three tiers are **views of one structured dataset.** Principles, Current
  State, and Log share the source-tier/provenance model; only their change
  cadence (and how they're derived) differs.

## 2. Positioning — why this exists when so much already does

The landscape was researched before committing to a build (2026-06). Adjacent
categories are crowded; this project deliberately avoids them and occupies the
gap none of them fill.

### What's already owned (do NOT compete here)
| Category | Incumbents | Why we avoid it |
|---|---|---|
| Model news / benchmarks | llm-stats.com, Vellum Leaderboard | Real-time, automated, saturated |
| Newsletter synthesis | The Batch, Latent Space, Ahead of AI, Import AI, TLDR AI, AlphaSignal | Email-first, dominated by big-name authors with huge subscriber bases |
| Prompting reference | promptingguide.ai | Canonical, structured — but academic/prompt-centric |
| Credibility-by-shipping | Simon Willison, Chip Huyen, Sebastian Raschka | Person-as-brand; built on years of reputation |

### The gap we fill
A **structured, opinionated, weekly-updated power-user playbook** — *"what
actually works right now to get the most out of LLMs"* — **grounded in primary
sources** (quote-backed syntheses of Code-with-Claude conference talks), not
Twitter threads.

No single site combines all four of:
1. **Structure** — a navigable living manual (like promptingguide.ai, but about
   *usage and workflows*, not just prompt syntax).
2. **Opinion** — a clear "current best practice" stance, not a neutral link dump.
3. **Provenance** — every claim traceable to a talk/quote.
4. **Cadence** — a weekly "what changed and why it matters" changelog.

### The actual moat (what's hard to copy)
Provenance is necessary but **not** the moat — it's the most copyable piece (any
newsletter bolts on citations in a week, and a tier-1 link to a vendor's
*marketing* post is provenance without truth: **official ≠ true**). What's genuinely
hard to replicate is the pairing of:
- **A primary-source corpus nobody else has** — the quote-backed Code-with-Claude
  transcript archive (§3). Aggregators link to news; we synthesize from talks.
- **An opinionated adopt/skip verdict** — the `how_to_leverage` call (§4) is
  *synthesis*, not aggregation. Anyone can list what shipped; the value is the
  stance on what's worth changing your workflow for and what to ignore.

Provenance is the **trust mechanism** that makes that synthesis believable — and
it's only a moat if it's *falsifiable*: a CI link-checker that fails the build on
dead/redirected URLs, a visible "last-confirmed" date per claim (§5), and an
explicit "official ≠ verified" distinction in the tier model (§4).

### How we differ, explicitly
- **vs. promptingguide.ai** — usage/workflows for power users, not prompt theory; opinionated, not survey-style.
- **vs. newsletters** — a durable, navigable site (not ephemeral email); structured for reference, not a feed.
- **vs. awesome-lists** — synthesized and opinionated, built on a primary-source corpus, not unranked link collections.
- **vs. authority blogs** — trust comes from *corpus-backed synthesis + verifiable sources*, not (yet) a personal reputation.

### Trust strategy
Trust is the currency (the Simon Willison lesson: ship + explain tradeoffs
without hype). Until personal reputation exists, **verifiable provenance carries
the trust** — the weekly changelog, per-claim source links, and build-enforced
link checks substitute for authority. But the *differentiation* is the
corpus-backed opinionated synthesis above; provenance just makes it believable.

## 3. Source material (to be MOVED into this repo)

| Source | Current location | Destination | Becomes |
|---|---|---|---|
| The Manual | `~/llm-manual.md` | `content/manual/` | "The Manual" section |
| Prompting techniques | `~/prompting-techniques.md` | `content/prompting/` | "Prompting" section |
| Transcript pipeline | `~/cwc-transcripts/` (2025/, 2026/, summaries/, README) | `pipeline/` | provenance corpus + "From the Source" |

Repo is the single source of truth after the move.

## 4. Site architecture

> **STACK DECIDED: Astro with content collections** (2026-06-07). The two-pane,
> data-driven UI is structured data, not interlinked prose; Quartz (a markdown
> garden) is the wrong tool for a typed feed + auto-derived rollup. Astro renders
> all surfaces from one typed dataset and deploys free to GitHub Pages via GH
> Action. (Quartz stays in use for the personal garden at chinhau.github.io; it
> is not reused here.)

### The dataset (single source of truth)
The site is generated from a collection of **Log entries**. Both panes read from
this collection. Proposed entry schema:

```yaml
id: subagents-in-claude-code   # slug; the target of `supersedes` refs (required)
date: 2026-06-05            # when the capability was introduced/announced
verified_at: 2026-06-07     # when a human last corroborated it (≠ date)
tool: claude-code          # claude-code | codex | gemini-cli | chatgpt | ...
capability: subagents      # the topic axis the rollup groups by, within a tool
title: "Subagents in Claude Code"
summary: "What it is, in one or two sentences."
how_to_leverage: "The actionable power-user takeaway."
supersedes: []             # ids of entries this replaces (drives rollup)
confirmed: true            # false = entered Log on tier-3/4 only ("unconfirmed")
tags: [agents, workflow]
sources:                   # ordered most-credible → least
  - tier: 1
    title: "Anthropic docs — Subagents"
    url: "https://docs.anthropic.com/..."
  - tier: 2
    title: "Code w/ Claude 2026 talk (transcript)"
    url: "/from-the-source/04-code-with-claude-2026"
```

> **`status` is derived, not hand-set.** Status (`current` /
> `superseded` / `deprecated`) is computed at build time from the `supersedes`
> graph per `(tool, capability)` — the current entry is the one with no incoming
> supersede edge. Hand-setting `status` creates a second source of truth that
> drifts. A build-failing **graph-integrity check** rejects cycles, dangling
> `supersedes` ids, and forks (two entries superseding the same node), so a
> broken rollup can never deploy. A `(tool, capability)` may hold several
> concurrent current entries across *different* capabilities — Current State is
> "latest per capability," not "one per tool."

> **Cross-collection references (decide once, in Phase 1).** Today `supersedes`
> is the only reference and it's `log`→`log`, so dangling-ref checking lives
> inside `buildRollup`. The later surfaces add references that cross collections:
> Frontier `feature.promoted_to → log` and Lab `experiment.promoted_to → log`.
> So Phase 1 should generalize the integrity guard into a single
> **"validate every reference into `log`, fail on dangling"** helper, plus the
> reverse quarantine check ("no `log`/`feature` entry references an `experiment`
> id"). Building this once prevents Frontier and Lab from each bolting on ad-hoc,
> drifting versions later.

### Source credibility tiers (citations always sorted by tier)
| Tier | Label | Examples |
|---|---|---|
| **1** | Official | Vendor docs, changelog, release notes, official engineering blog |
| **2** | Official-adjacent | Maintainer/employee statements, official conference talks (the CwC transcripts), official social posts |
| **3** | Credible secondary | Respected practitioners (e.g. Simon Willison), rigorous independent analysis |
| **4** | Community / social | Forums, X/Twitter, Reddit — lowest weight, used sparingly |

### Views
- **Principles (Tier 0, very top):** the durable rules-of-thumb. See §4d.
- **Current State (top):** entries with `status: current`, grouped by `tool`.
  Newer entries `supersede` older ones so the top pane is always the latest
  best-practice per tool.
- **The Log (bottom):** all entries, reverse-chronological, each rendering its
  ranked `sources` list.
- **What to stop doing (headline view):** entries whose `status` derived to
  `superseded`/`deprecated`, paired with what replaced them. Surfacing *retired*
  advice ("stop X, do Y because Z") is rarer and higher-value than another
  what's-new feed — it's the visible payoff of the `supersedes` chain, not
  plumbing. This is "what changed and why it matters" (§2.4) made concrete.
- **From the Source:** the quote-backed conference syntheses (from `summaries/`)
  serve as the tier-2 provenance corpus that Log entries cite.
- **Frontier (per-vendor):** newly-shipped beta/experimental features, split
  Claude / Codex. See §4e.
- **Lab (quarantined):** agent-proposed novel approaches to try, clearly labelled
  unverified. See §4f.
- **Trending Digest (panels):** see §4b.
- **Voices (people tracker):** see §4c.

## 4b. Trending Digest panels

Ranked panels of the most valuable recent posts/essays/videos, each with a TLDR.
Windowed **this week / this month**, split by channel:
- **X / Twitter** — posts & essays
- **YouTube — official** — vendor channels (Anthropic, OpenAI, Google, etc.)
- **YouTube — creators** — independent practitioners/educators

### Core principle: discovery ≠ ranking (this is the anti-noise guarantee)
"Hottest" by engagement = popularity = the noise we exist to cut. So:
- **Discovery** uses popularity (views, likes, reshares) to *find* candidates.
- **Ranking** uses a **usefulness score** (actionable substance), NOT engagement.
- Both are shown, so readers can see "viral but thin" vs. "quiet but gold."

### Usefulness rating — a 3-bucket ordinal, NOT a 0–100 score
A single LLM emitting "87" is fake precision: it drifts silently across model
upgrades, and re-scoring per time window makes the same item rank differently
week vs. month. It's exactly the *vibes-not-evals* trap the corpus warns against
(manual §8). So usefulness is a **coarse ordinal** that's defensible and
drift-resistant:
- **gold** — changes how a power user works; concrete, novel, corroborated.
- **useful** — worth reading; solid but incremental or single-source.
- **thin** — skip; rehash, vague, or pure opinion.

The rubric dimensions below are **the reasons for the bucket**, recorded for
transparency — not summed into a number:
- **Actionability** — can a reader do something differently afterward?
- **Novelty** — new technique/capability vs. rehash.
- **Specificity** — concrete examples/configs vs. vague vibes.
- **Corroboration** — backed by official/primary sources?

> Source-tier is recorded but does **not** set the bucket — that's how fame
> leaks back into a "substance-only" rank. A tier-1 author can still be `thin`.

**Keeping the rater honest (the eval, per manual §8):** maintain a frozen set of
~20–50 hand-graded items as ground truth. Re-run the rater against it on every
model or prompt change; if agreement drops, recalibrate before trusting new
scores. Each item pins the **scorer model + prompt version** that rated it, so a
silent re-baseline is detectable, not invisible. Engagement metrics stay
**discovery-only**, never an input to the bucket.

### Digest item schema (extends the Log entry)
```yaml
id: 2026-06-03-claude-skills-thread
channel: x                 # x | youtube-official | youtube-creator
author: "@..."             # or channel name
url: "https://..."
published: 2026-06-03
windows: [week, month]     # which leaderboards it appears in
tldr: "2–3 sentence distilled takeaway."
usefulness: gold           # gold | useful | thin (ordinal, not a number)
usefulness_reasons:        # transparency: WHY this bucket — not summed
  actionability: high
  novelty: medium
  specificity: high
  corroborated: true
scored_by: "claude-opus-4-6 / rubric-v1"   # pin scorer+prompt → re-scores visible
credibility_tier: 2        # recorded for context; does NOT set the bucket
engagement:                # discovery signal only — NOT used in ranking
  views: 412000
  likes: 8900
links_to_log: [subagents-in-claude-code]   # entries this item informed
```

A `gold` digest item is also a candidate to *graduate* into a proper
**Log entry** (and, if corroborated, into Current State) — the digest is the
top of the funnel, the Log/Current State is the curated output.

## 4c. Voices — a tiny core + trend-driven admission

A tracker of **how influential practitioners say they actually use AI** — their
workflows and techniques, and how those evolve. Deliberately **not** a 35-name
celebrity roster (that would amplify the exact personality-hype this site exists
to cut). The model is: **a tiny permanent core + everyone else gets picked up
only when a real trend surfaces them.**

### Why it's a separate track (don't conflate with Current State)
A person's stated view is **opinion/workflow**, not a verified tool capability.
So Voices is its own surface and does **not** feed Current State directly. A
Voice's claim about "the best way to use AI" is a tier-2 *primary source for
their own position* — valuable signal, but editorialized, not official fact.
(A Voice may still *cite* or *trigger* a Log entry when they reveal a concrete
capability.)

### The permanent core (constantly-quoted, always tracked)
A short, hand-picked list of people the field quotes *constantly* on practical
LLM usage. Kept small on purpose; this is the only fixed roster.
- **Andrej Karpathy** — must. The most-quoted voice on how to actually work with
  models.
- **Boris Cherny** — creator of Claude Code; the builder behind the primary tool
  tracked here.
- **Simon Willison** — prolific, source-backed "ship + explain" practitioner.
- **swyx (Shawn Wang)** — synthesizes the practitioner discourse (Latent Space).
- **Ethan Mollick** — the most-quoted voice on applied/everyday LLM use.

Anyone in the core who goes quiet on *usage* (vs. just posting takes) gets demoted
to a candidate — the core stays lean.

### Trend-driven admission (everyone else)
There is **no pre-seeded tier list.** Instead, the §4b monitor surfaces a Voice
the same way it surfaces a capability:
- When the Trending Digest repeatedly flags someone with **`gold`/`useful`**
  payload about real usage, they're **provisionally admitted** as a tracked Voice.
- A provisional Voice earns a permanent profile only after they produce **≥N
  concrete technique/workflow entries** (a prediction or hot-take alone never
  qualifies — same payload bar as a Log entry).
- A Voice who goes quiet auto-decays to `dormant` (reusing the §5 staleness
  rule) and drops off the surface until they resurface.

`watchlist.yaml` holds the core plus any provisional admits, with an `admission`
field (`core` | `provisional` | `dormant`) — so the curation is transparent and
reviewable, and the roster reflects *current signal*, not a frozen fame ranking.

> The earlier long tier-A–E name list (lab leaders, foundational researchers,
> analysts) is **not** a tracked roster — those are just candidates that admission
> can pull in if and when they trend on practical usage. Fame buys a faster look,
> never a permanent slot.

### Voice profile schema
```yaml
id: andrej-karpathy
name: Andrej Karpathy
role: "Founder; ex-OpenAI/Tesla"
handles: { x: "@karpathy", youtube: "Andrej Karpathy" }
admission: core            # core | provisional | dormant (see §4c admission)
focus: [coding, education, agents]
current_stance:                      # the rolled-up "where they are now"
  summary: "Latest stated view on how they use AI / their workflow."
  as_of: 2026-05-20
  sources: [{ tier: 2, title: "...", url: "..." }]
timeline:                            # evolution — append-only
  - date: 2026-05-20
    type: workflow                   # workflow | technique | prediction | opinion
    claim: "What they said, in their words / paraphrased with quote."
    sources: [{ tier: 2, title: "...", url: "..." }]
    status: current                  # current | superseded
```

### How it stays "living"
Reuses the §5 monitor: their X/YouTube items flow through distill → a human
updates the person's `timeline` and recomputes `current_stance`. Each profile is
effectively a per-person changelog, mirroring the site's overall pattern.

## 4d. Principles layer (Tier 0 — the durable top)

The slow-changing anchor above Current State: **rules-of-thumb for leveraging
LLMs that survive tool churn.** Where the Log answers "what changed *this week*,"
Principles answer "what is *always* true, regardless of which model you use."
This is the site's editorial spine and its most reusable content — it ages in
years, not weeks.

### Why it belongs at the top
Most noise is tactical and ephemeral ("new flag in v0.9.3"). Principles are the
opposite: they reframe a reader's whole approach, so they earn the top slot and
are revised rarely. They also keep the project honest — the site should *embody*
the principles it preaches (e.g. it closes its own verification loop in §5).

### Principle schema (same provenance model as everything else)
```yaml
id: close-the-verification-loop
title: "Close the verification loop"
rule: "Give the agent a way to check its own work; capability jumps when it can."
why: "Models can't self-correct what they can't observe."
applies_to: [coding, agents, general]
status: durable                 # durable | evolving | contested
last_reviewed: 2026-06-07       # principles are re-confirmed, not auto-decayed
sources:                        # tier-ranked, like Log entries
  - { tier: 2, title: "llm-manual.md §5.7", url: "/manual#verification-loop" }
  - { tier: 2, title: "Code w/ Claude 2026 — give agents eyes", url: "/from-the-source/04-code-with-claude-2026" }
```

### Distilled starter set (from the corpus — to be refined)
Each is source-backed; this is the seed, not the final list.
1. **Treat the model as a brilliant amnesiac** — capable, no memory, confidently
   wrong. You supply context and you verify. *(manual master rule)*
2. **Close the verification loop / give agents eyes** — tests, builds,
   screenshots; capability jumps when the model can check its own work.
   *(manual §5.7; CwC Bun hard-gate, Cursor)*
3. **Plan before code** — separate planning from execution; agree on approach
   first. *(manual §5.7 plan-first)*
4. **The model can't absorb what it can't see** — context engineering beats
   prompt wording; put the right material in front of it. *(manual §5.7:178)*
5. **Discovery ≠ ranking (coverage vs. filter)** — breadth to find candidates, a
   strict rubric to rank them. *(prompting :251 — also the engine behind §4b)*
6. **Prefer null over a guess** — instruct "say I don't know" over hallucinating;
   provenance over fluency. *(prompting :197)*
7. **Structure your outputs** — schema-enforced output beats free text for
   anything downstream. *(prompting :185; manual §3.4)*
8. **Evals over vibes** — a tiny frozen eval set beats "it looked good in my
   three tests"; re-run on every model/prompt change. *(manual §8)*
9. **Use the latest model, thin the scaffolding** — capability moves into the
   model; much hand-built scaffolding becomes dead weight. *(CwC Lucas :190)*
10. **Match effort to stakes** — dial reasoning effort up for risky/ambiguous
    work, down for rote work. *(CwC Bleifer :36)*

### Cadence rule (differs from Log/Current State)
Principles are **re-confirmed, not superseded weekly.** Each carries a
`last_reviewed` date and a `status` (durable / evolving / contested). A principle
only moves to `contested` when credible primary sources actively disagree — that
tension is itself worth surfacing. No auto-decay (§5); a quarterly human review
re-stamps `last_reviewed`.

## 4e. Frontier — beta / experimental / newly-shipped features

A surface tracking **what just became available** from each vendor, so a
power-user can see the bleeding edge at a glance. Split into per-vendor views
(**Claude** and **Codex** first; the schema is vendor-agnostic so more can be
added). This is distinct from the Log: the Log is "proven leverage *techniques*,"
Frontier is "newly-available *features*" — many of which haven't been figured
out yet. A maturing feature (`beta → ga`) that proves useful **graduates into a
Log entry** ("here's how to actually leverage it"), so Frontier is a feeder, not
a parallel truth.

### Why it stays in its own collection (not a Log filter)
The Log's `supersedes` DAG and derived `status` model "which technique is the
current best practice." A vendor's release *stage* (`experimental/beta/ga`) is a
different axis that doesn't form a clean DAG, so folding it into the Log would
muddy the rollup. Keep it separate; reuse only the **source-tier + dead-link
gate** (Frontier items are official announcements → tier-1 is the norm).

### Frontier vs. Log — the one-line decision rule (so they don't drift)
A new item is a **Frontier** entry if the answer to "what *is* this?" is a
*feature that just shipped*; it's a **Log** entry if the answer is a *technique
that works*. Frontier = "X now exists"; Log = "here's how to leverage X." A
single capability legitimately appears in both over its life: as a Frontier
`beta` feature first, then — once we've figured out the leverage — as a Log entry,
linked by `promoted_to`. **Build check (avoids duplication):** once a Frontier
item's `promoted_to` Log entry is `current`, the Frontier item must be marked
`ga`/archived, not left as a live duplicate of the same capability. The build
fails on a dangling `promoted_to` (see §4 cross-collection refs) and warns on a
Frontier item that duplicates a `current` Log `(tool, capability)` without being
promoted.

### Feature schema
```yaml
id: claude-code-subagents-beta
vendor: claude             # claude | codex | ... (enum, extensible)
stage: beta                # experimental | beta | preview | ga (hand-set — see note)
title: "Subagents (beta)"
summary: "What the feature is, one or two sentences."
how_to_leverage: "The power-user angle — or 'still figuring out' if unknown."
available_in: [claude-code]    # claude-code | api | web | ...
announced: 2026-06-05
promoted_to: subagents-in-claude-code   # optional: Log entry it graduated into
sources:                   # reuses §4 tier model + build dead-link gate
  - tier: 1
    title: "Anthropic changelog"
    url: "https://..."
```

> **`stage` is hand-set — a deliberate exception to "status is derived" (§4).**
> Vendor stages don't form a supersedes DAG, so there's nothing to derive from.
> Flag this in `CLAUDE.md` so the exception is explicit, not an oversight.

## 4f. Lab — agent-proposed approaches nobody has tried yet

A surface for **novel approaches worth a try that nobody has covered** — ideas an
agent (or human) proposes for leveraging LLMs in ways not yet established. This is
the **inverse of the provenance moat**: Lab entries are *speculative by design*
and carry **no sources**. To protect the moat, they live in a clearly-labelled
quarantine and never mix with verified content.

### The provenance rule is scoped per-collection (Lab is the one exception)
The site-wide rule "every claim links to a tier-ranked source; the build fails on
a dead link" (§2.4, §5) applies to **`log`, `feature`, and `principle`** — the
verified collections. **`experiment` (Lab) is the single, deliberate exception:**
it substitutes a required `how_to_test` for sources. State this exception
explicitly wherever the universal rule appears, so the trust promise reads as
"every *verified* claim is sourced," not a rule the Lab silently breaks.

### Hard quarantine rule (build-enforced)
Lab entries **must never** appear in Current State, the Log, the rollup, or any
`reference('log')` target. One unverified hypothesis leaking into the verified
feed would break the whole trust contract. Lab is its own collection with its own
view; the build fails if a Lab id is referenced as a source of truth. (Because
`superRefine` can't see across collections, this is enforced as a build-time
**graph check** — "no `log`/`feature` entry references an `experiment` id" — not a
schema rule; see §4 cross-collection refs.)

### Visible "unverified" label is a build invariant (not just structural)
The quarantine above is *structural*; it does nothing for a reader who deep-links
a Lab page directly. So the Lab view **must render a prominent "UNVERIFIED —
hypothesis, not established practice" banner**, and that banner is a
visual-regression / build check like any other surface (§5). A trust-moat site
cannot let agent speculation appear unlabelled.

### The trust contract is inverted: a test replaces a citation
A verified Log entry's contract is "here's the citation." A Lab entry's contract
is "here's the **falsifiable test**." So `how_to_test` is **required** — this ties
the Lab directly to the *Close the verification loop* principle. A hypothesis
can't graduate to the Log until it passes its own test **and** acquires real
provenance.

### Lifecycle (gated)
`proposed → testing → validated | rejected`
- `validated` **requires** a `promoted_to` reference to the real Log entry it
  became — you can't claim "validated" without the verified entry that proves it.
- `rejected` **requires** a `result` (what was tried, why it failed) — negative
  results are themselves useful and shouldn't vanish.
- Both rules are cheap `superRefine` invariants that keep the Lab honest.

### Experiment schema
```yaml
id: parallel-self-critique-loop
hypothesis: "What novel approach we think might work, one or two sentences."
rationale: "Why it's plausible — the reasoning, not a citation."
how_to_test: "The concrete, self-running check that would confirm/refute it."   # required
status: proposed           # proposed | testing | validated | rejected
proposed_by: "claude-opus-4-6"   # agent or human who proposed it
result: ""                 # required once status: rejected
promoted_to: ""            # required once status: validated → Log entry id
```

> **Publishing default (early phases): human-reviewed, not auto-published.**
> Agents draft Lab entries into a queue; a human approves before they appear. A
> trust-first site shouldn't auto-publish machine speculation. Loosen only once
> the verification loop itself is automated (Phase 5).

## 5. Automation pipeline (the "living" part)

Goal: the Log updates itself; a human only verifies. Stages:

1. **Monitor** two classes of source:
   - **Official (tier 1)** — changelogs, release notes, docs RSS/diffs for the
     tracked tools. High signal, structured, easy to poll.
   - **Social & video (tier 3–4)** — posts/essays on **X (Twitter)** and
     **videos on YouTube** from a curated watchlist of credible accounts/channels.
     High coverage of emerging techniques, low signal-to-noise — used to *surface*
     candidates early, never as standalone authority.
2. **Distill** raw social/video items: pull the transcript (yt-dlp for YouTube,
   same pipeline already used for CwC talks) or post text, summarize the claimed
   capability/technique, and cluster duplicates so 50 hot-takes about one feature
   collapse into a single candidate entry.
3. **Draft** a Log entry per distinct change (date, tool, title, summary,
   candidate sources) into a review queue.
4. **Corroborate & verify** (human gate): a social/video claim must be backed by
   — or at minimum reconciled against — a higher-tier source before it reaches
   Current State. The verifier ranks sources by tier, writes `how_to_leverage`,
   sets `confirmed` and `supersedes`, and stamps `verified_at`. (`status` is
   *derived* from the supersedes graph at build — see §4 — not hand-set.) This is
   what keeps social noise from polluting the "best practice" rollup.
5. **Publish:** commit the entry → GH Action rebuilds → Current State rollup
   regenerates automatically.

**Source-tier rule for promotion:** an item may *enter the Log* on tier-3/4
evidence (`confirmed: false`, shown "unconfirmed"), but may only enter **Current
State** once a tier-1/2 source corroborates it. Social/video buys *speed*;
official sources buy *authority*.

### Build-time verification loop (the trust guarantee, mechanized)
A screenshot catches layout regressions; it does **not** catch the data-integrity
bugs that destroy the provenance moat. So the GH Action build **fails** unless:
1. **Schema validation** — every entry matches the content-collection schema.
2. **Supersedes-graph integrity** — no cycles, no dangling `supersedes` ids, no
   forks (§4). A broken rollup can never deploy.
3. **Every source URL resolves** (HTTP 200, no silent redirect to a 404/login).
   A dead or moved link is a broken citation — the moat is the link working.
   *Applies to the verified collections (`log`, `feature`, `principle`); Lab
   (`experiment`) carries no sources by design (§4f) and is exempt.*
4. **Tier-ordering invariant** — each entry's `sources` are sorted tier-ascending.
5. **Promotion rule enforced** — no Current State entry rests solely on tier-3/4
   sources (i.e. `confirmed: true` requires ≥1 tier-1/2 source).
6. **Visual check** — Playwright screenshot of each surface (layout sanity),
   **including the Lab view's "UNVERIFIED" banner** (§4f) so agent speculation
   can never render unlabelled.
7. **Cross-collection ref integrity** (from the surfaces that add it) — every
   `promoted_to` resolves to a real `log` id, and no verified entry references a
   Lab `experiment` id (§4 cross-collection refs).

This is the site closing its own verification loop — Principle #2 applied to
itself (§4d).

### Freshness as a feature (not a hidden failure)
A weekly site about a daily field will look stale unless staleness is *visible*:
- Every Current State + Principles item shows **"introduced / last-confirmed"**.
- Any `current` entry unverified for **N weeks auto-decays to `needs-review`**
  (build-computed from `verified_at`) and renders a "verify me" badge — so the
  solo-maintainer gate being backed up is *surfaced*, never silently masked.
- Current State is never presented as timeless; the `supersedes` chain ("what to
  stop doing", §4) is the headline, not the plumbing.

### Watchlist (curated, version-controlled)
The X accounts and YouTube channels to monitor live in a `watchlist.yaml` in the
repo so the curation itself is transparent and reviewable. Start small (a dozen
high-signal practitioners + the official vendor channels) and prune aggressively.

Start semi-automated (monitor + distill + draft automated; corroborate + publish
manual via a `WEEKLY.md` checklist). Tighten toward full automation as the source
monitors prove reliable. The verify gate stays human — it is the trust guarantee.

> **X ingestion — chosen path: Grok Live Search.** (Privacy/budget knobs still open — see §8.)
> X/Twitter is the hard part — the official X API is costly pay-per-use and
> scraping is brittle + against ToS. **xAI's Grok API has first-party, ToS-clean
> access to live X data** and collapses *discovery + first-pass distillation*
> into one call ("most useful posts this week from these accounts about X,
> with URLs"). This directly solves the highest-risk item.
> - **Cost meter to watch:** Grok Live Search bills **$25 / 1,000 sources**
>   (token cost is cheap: Grok 4.1 Fast ~$0.20/$0.50 per M). Cap it; query the
>   curated watchlist, not the firehose. Free credits (~$150–175/mo) exist via
>   xAI's data-sharing program, but that requires "Share API Inputs for Model
>   Training" — a privacy tradeoff to decide on.
> - **Hard constraints (provenance-first):** Grok must return the **actual post
>   URLs** — the original post is the citation, never Grok's paraphrase. Treat
>   Grok output as **tier-3/4 unconfirmed candidates**; keep the human
>   corroboration gate; verify links resolve (hallucination/misattribution risk).
> - **Role:** Grok is for *discovery + distillation only*, not authority.
>   Single-vendor dependency here is acceptable because it never sets Current State.
> YouTube remains the easy path (RSS per channel + yt-dlp transcripts, proven).

## 6. Hosting & domain

- **Repo:** new dedicated repo under personal account `chinhau`.
- **Constraint:** `chinhau.github.io` is already the user site (only one root
  github.io per account allowed).
- **Plan:** ship on the free project subpath (`chinhau.github.io/llm-playbook`)
  to avoid blocking, then point a **custom domain** (leaning `.dev`/`.com`,
  skipping pricey `.ai` pre-traffic) once the brand name sticks.
- **DECISION OPEN:** final brand name + domain.

## 7. Decisions settled
- New dedicated repo at `~/personal_project/llm-playbook`. ✅
- Move (not copy/reference) source files in. ✅
- Semi-automated cadence with a human verify gate. ✅
- Three-tier product by change cadence: Principles (Tier 0) + Current State (top) + The Log (bottom). ✅
- Trending Digest panels (X / YouTube-official / YouTube-creators, week/month). ✅
- Source-credibility tiers; social/video buys speed, official buys authority. ✅
- Ranking = usefulness, NOT engagement; engagement is discovery-only. ✅
- Usefulness is a **3-bucket ordinal** (gold/useful/thin), not a 0–100 score; tier never sets the bucket; backed by a frozen eval set + pinned scorer version (2026-06-08). ✅
- `status` is **derived** from the supersedes graph at build (not hand-set); build fails on graph-integrity / dead-link / promotion-rule violations (2026-06-08). ✅
- Staleness is a **visible feature**: `current` entries auto-decay to `needs-review` after N weeks; "last-confirmed" shown everywhere (2026-06-08). ✅
- Voices track is separate from Current State — opinion ≠ capability. ✅
- Voices = **tiny permanent core** (Karpathy, Boris Cherny, Simon Willison, swyx, Ethan Mollick) + **trend-driven admission** (provisional → permanent on concrete payload; dormant when quiet); no pre-seeded fame roster (2026-06-08). ✅
- Moat = **CwC primary-source corpus + opinionated adopt/skip synthesis**; provenance is the (falsifiable) trust mechanism, not the differentiator — "official ≠ true" (2026-06-08). ✅
- **Astro content collections** as the stack (2026-06-07; reverses earlier Quartz pick). ✅

## 8. Open questions
- **X/Twitter ingestion:** Grok Live Search is the chosen path (see §5); still decide the data-sharing free-credits privacy tradeoff and a monthly source-cap budget.
- Brand name + domain (and registrar).
- Public from day one, or build private until a few weeks of content exist?
- How much raw transcript/social content to publish vs. keep as private backing.
- Initial watchlist: which X accounts + YouTube channels to seed.
- Usefulness rating: decided to be a 3-bucket ordinal with a frozen eval set (§4b); still to decide *who* grades the eval ground-truth and the `N`-week staleness threshold.

## 9. Phased roadmap

Principle: ship the **core differentiator** (structure + opinion + provenance)
as a small manual site first; add automation and surfaces only once the manual
rhythm proves the content is worth automating. Each phase is independently
shippable.

### Phase 0 — Foundation ✅ DONE (deployed 2026-06-08)
> **Status:** live at https://chinhau.github.io/llm-playbook/ — public repo
> `chinhau/llm-playbook`, auto-deploys on push to `main`. Pages was enabled via
> API (`build_type: workflow`), so no manual UI step was needed. The CI run goes
> green through build + integrity + dead-link + Playwright smoke. **The corpus
> (CwC transcripts, manual, prompting notes) is `.gitignore`d — LOCAL-ONLY on this
> machine, intentionally kept out of public history; it has no remote backup.**
> Next: Phase 1.
- Scaffold Astro repo; define the **Log entry** content-collection schema (§4,
  incl. `id` + `capability`) + source-tier model.
- Make the data model **load-bearing from day one**: a build-time rollup function
  that derives `status` from the `supersedes` graph, plus the graph-integrity
  check (cycles / dangling refs / forks) as a build-failing test. Retrofitting
  this after dozens of hand-set `status` fields exist is painful.
- Wire the build-time verification loop (§5): schema + graph integrity + link
  resolution + tier-ordering + Playwright screenshot.
- Deploy an empty shell to the free subpath; verify the GH Action build/deploy.
- Move source files (`llm-manual.md`, `prompting-techniques.md`, `cwc-transcripts/`) into the repo.
- **Exit:** a live, auto-deploying skeleton with a typed schema **and a working
  derived rollup guarded by integrity checks** — not just a static page.

### Phase 1 — MVP  ← *the shippable product*
- Build the **two-pane core**: Current State rollup (top) + reverse-chron Log (bottom) with tiered citations. (Principles already sits on top from Phase 0; Frontier/Lab/Voices stay out — the MVP is two-pane + Principles, *not* five surfaces.)
- Hand-author **~10–15 seed Log entries** from existing material (manual + prompting + summaries).
- **Decide the cross-collection reference pattern now** (§4): generalize the integrity guard into one "validate every reference into `log`, fail on dangling" helper + the reverse Lab-quarantine check. Frontier and Lab (Phase 2b) both depend on it; building it once here prevents two ad-hoc versions later.
- Stand up the `WEEKLY.md` manual verify/publish checklist.
- **Exit:** a real, useful, dated, source-backed site you'd share — *no automation, no social yet.* This alone embodies the differentiator and is the go/no-go gate for everything after.

### Phase 2a — Provenance corpus + Voices (manual)
- "From the Source" section from `summaries/` as the tier-2 corpus that Log entries cite.
- **Voices** surface: profiles + hand-curated timelines for the seed names (incl. Boris Cherny et al.). (Voices schema already exists from Phase 0 — lowest-hanging of the new surfaces.)
- **Exit:** the provenance moat is visible; Voices proves the per-person changelog pattern.

### Phase 2b — Frontier + Lab (manual)
- **Frontier** (§4e): `feature` collection + per-vendor views (Claude / Codex), hand-authored from vendor changelogs; reuses the dead-link gate + the one-line Frontier-vs-Log decision rule + dedup check.
- **Lab** (§4f): `experiment` collection + quarantined view with the **visible "UNVERIFIED" banner**; build-enforced isolation from the Log + lifecycle `superRefine` invariants. Human-reviewed publishing (the unmerged branch *is* the queue — no new infra).
- Grouped together because both rely on the cross-collection reference + quarantine machinery decided in Phase 1.
- **Exit:** Frontier/Lab bracket the Log (vendor-pushed in, speculative in) without polluting it; the `frontier-claude.md` draft queue is corroborated and promoted.

### Phase 3 — YouTube pipeline (semi-automated)
- YouTube monitor (per-channel RSS + yt-dlp) → distill → TLDR + usefulness score → draft queue.
- **Trending Digest** panel for YouTube (official + creators), week/month, ranked by usefulness.
- **Exit:** first surface that updates itself; human still verifies before publish.

### Phase 4 — X via Grok
- Grok Live Search ingestion (cost-capped to the watchlist); X **Trending Digest** panel.
- Wire digest → Log/Voices graduation; enforce provenance rule (real URLs, tier-3/4 unconfirmed).
- **Exit:** both social channels feeding the funnel under the human gate.

### Phase 5 — Full automation + brand
- Scheduled GH Action runs monitor → distill → score → build end-to-end; human only verifies.
- Pick brand name → attach custom domain.
- **Exit:** the "automated living site" as envisioned.
