# Build Approach — how we build llm-playbook

> Owner: Chin Hau Lim · Last updated: 2026-06-08 · Status: working method

This project is unusual: the thing we're building is a playbook for leveraging
LLMs well, and we're building it *with* an LLM. So the build method is the
content. **We build the playbook the way the playbook teaches** — every
principle on the site (§4d of `SCOPE.md`) is also a rule we follow while
shipping it. If we can't dogfood our own advice, the advice is wrong.

### Provenance of this method (it must pass its own §7 gate)
Sources: The Manual (`content/manual/`), Prompting techniques
(`content/prompting/`), and the Code-with-Claude syntheses (`pipeline/`).
References below are **section-anchored** (e.g. `manual §5.7`, `CwC #1 Bun`)
because line numbers rot the moment files move (`SCOPE.md` §3) — and a build
method preaching "build fails on a dead link" cannot itself ship dead links.
Every quote here is verbatim-checked against the source as of 2026-06-08; a
paraphrase is never dressed as a quote.

---

## The throughline

> "context discipline + a self-running verification loop + lean config + small
> reviewable diffs + a human who owns the decision. Everything else is detail."
> — *manual §5.7*

Everything below serves that loop. Strategically, capability keeps moving *into*
the model: *"Any code that you are writing that is compensating for model
unreliability will have a half-life of just months... code that connects your
model to your world tends to compound"* (*CwC #9, Lucas*). So we bias toward **the
latest model + the thinnest scaffolding that works** — hand-built machinery is a
liability the next release makes dead weight.

---

## Build principles (in priority order)

### 1. Plan before code — but only when it pays
For non-trivial, multi-file, or risky work, have the agent propose a plan we
approve *before* it writes anything; practitioners report this "doubles or
triples" success. **Skip it when you could describe the diff in one sentence**
(*manual §5.7*). The Phase 0 schema/file-tree is the first instance.

### 2. Wire the verification loop *first*, before any feature
Before any view exists, stand up the checks that tell us when something is wrong.
Trust here is about *data* integrity, not just layout — a screenshot is necessary
but nowhere near sufficient. The Phase 0 build gate (`SCOPE.md` §5) must **fail**
unless: schema validation passes; the supersedes-graph has no cycles/dangling
ids/forks; **every source URL resolves**; the per-entry tier-ordering invariant
holds; no Current State entry rests on tier-3/4 alone; and the Playwright
screenshot of each surface renders. This is the site closing its own loop — *give
agents eyes* (*CwC #6, "anything you can see, the agent must see too"*), and gate
hard on a regression test, not vibes (*CwC #1 Bun: "a PR can't open unless a test
fails pre-fix and passes post-fix"*).

### 3. Keep CLAUDE.md lean — the litmus test
A persistent context file earns its keep only if every line prevents a real
mistake; bloated context makes the agent *ignore* instructions and taxes every
turn. **Per-line litmus: "would removing this cause an error? If not, cut it."**
(*manual §5.7*). Conversely, *"every time you find yourself repeating something,
it should probably go in CLAUDE.md"* (*CwC #1 Bun, "compound engineering"*).

### 4. The model can't absorb what it can't see
Context engineering matters *more* than prompt wording (*manual §4*; the slogan
"the model can't absorb what it can't see", *manual §5.7 / CwC #9*). Put the
relevant schema/contract in front of the agent for the task at hand; don't make
it guess at structure we already know.

### 5. Schema-enforce every structured output
The dataset is the product. Define the content-collection schema (Zod) once and
let it reject malformed entries at build time. The distiller/rater emits
**schema-valid structured output**, never free text we re-parse (*prompting §
"native structured output"*; *manual §3.4*).

### 6. The pipeline is a workflow, not an "agent"
Monitor → distill → draft → corroborate → publish is a **deterministic pipeline**
with an LLM step inside it, not an autonomous agent loop. Each stage has a typed
input and output; the LLM only does the fuzzy parts (summarize, cluster, draft).
Cheaper, debuggable, reproducible (*CwC cross-cutting: the bottleneck is
verification + deciding what to merge, not generation*).

### 7. Discovery ≠ ranking (coverage vs. filter)
Use breadth/popularity to *find* candidates; a strict rubric to *rank* them.
Engagement is a discovery signal only, never a usefulness input. The anti-noise
guarantee, mechanized (*prompting §ranking/coverage-vs-filter*; `SCOPE.md` §4b).

### 8. Provenance = falsifiable grounding, not decoration
Every claim links to a tier-ranked source; the build **fails on a dead link**.
Prefer "unconfirmed"/null over a confident guess (*prompting §"prefer null over a
guess"*). "Official" is a provenance tier, **not** a truth guarantee — vendor
marketing is tier-1 provenance and still editorial (`SCOPE.md` §2, §4).

### 9. Treat all ingested content as untrusted (security)
The pipeline reads web pages, X posts, YouTube transcripts, and tool metadata —
*"prompt injection is a first-class risk once a model reads untrusted content...
treat all such input as potentially adversarial; never give an agent that ingests
untrusted content unguarded access to dangerous actions"* (*manual §10*; MCP
**tool poisoning**, *manual §5.4*). Concretely: the distiller has **no write
access** to the repo or publish step — it only proposes drafts into a queue the
human gate approves. Ingested text can never trigger an action, only suggest one.

### 10. Evals over vibes — and read the traces
The usefulness rater is the riskiest LLM component. It gets a **frozen eval set**
(~20–50 hand-graded items) as ground truth, re-run on every model/prompt change;
the scorer model+prompt version is pinned per item so drift is visible. And don't
manage by score alone — *read the actual transcripts* (*manual §5.7 "read the
traces"; CwC #2 Bleifer caught low-effort runs taking clever shortcuts*). "It
looked good in my three tests" is not verification (*manual §8*).

### 11. Match effort to stakes, small diffs, latest model
Ship in reviewable increments. Use the newest capable model; dial reasoning
effort **extra-high for coding/agentic and design work, down for rote tasks**
(classification, extraction, formatting) — *CwC #2 Bleifer's rule of thumb*.

### 12. Cost discipline (it's a recurring weekly bill)
The pipeline runs weekly with paid calls (Grok Live Search, distillation, eval
re-runs), so cost is a standing concern, not an afterthought: **prompt caching is
"the biggest single win"** — keep the stable prefix byte-identical and first;
use **batch APIs (~half price) for non-real-time work** (evals, bulk
distillation); right-size the model per stage (*manual §9*).

### 13. (Deferred to Phase 5) Automate with headless `claude -p`
Once the manual rhythm is proven, the weekly pipeline runs as a scheduled job
invoking Claude headless from a script, with a human gate on publish (*manual
§5.7 "automate the routine, supervise the consequential"*). Not a day-one
concern — listed here so it isn't reinvented later.

---

## The human loop (weekly) — the actual bottleneck

The build gate (#2) protects *data* integrity; it does **not** replace editorial
judgment. The solo maintainer's real weekly work is the corroborate-and-publish
step (`SCOPE.md` §5), and it must be timeboxed or the queue silently rots (which
is why `current` entries auto-decay to `needs-review`). The operating rhythm
(detailed in `WEEKLY.md`, a Phase 1 deliverable):

1. **Triage** the draft queue — discard `thin`, keep `gold`/`useful`.
2. **Corroborate** — for anything bound for Current State, find or reconcile a
   tier-1/2 source; otherwise mark `confirmed: false` ("unconfirmed").
3. **Write the verdict** — the `how_to_leverage` adopt/skip call (this is the
   moat; don't outsource it to the distiller).
4. **Set `supersedes`** and stamp `verified_at`; let the build *derive* `status`.
5. **Publish** — commit; the GH Action rebuilds and the rollup regenerates.

If the gate backs up, the site *shows* its staleness rather than hiding it — that
honesty is itself part of the trust strategy.

---

## Anti-patterns to avoid (named, so we catch ourselves)

- **Tool/MCP maximalism** — adding every integration "because we can." Each tool
  is context cost; add only what a task needs (*manual §5.7*).
- **Over-engineering for hypothetical scale** — this is a solo weekly site, not a
  platform. No speculative abstractions; three lines beat a premature framework.
- **Vibe coding for production paths** — fine for a throwaway spike, not for the
  rollup/integrity code the trust moat rests on (*manual §5.7*).
- **Bloated CLAUDE.md** — see #3's litmus test.
- **Fake precision** — the 0–100 score trap, already removed (`SCOPE.md` §4b).
- **Status as a second source of truth** — `status` is *derived* from the
  supersedes graph, never hand-set (`SCOPE.md` §4). **One sanctioned exception:**
  Frontier's `stage` (`experimental/beta/ga`) *is* hand-set, because vendor
  release stages don't form a supersedes DAG — there's nothing to derive from, so
  it isn't a drifting second source of truth (`SCOPE.md` §4e). The test for "is
  this a real exception?": if no graph can derive the value, hand-setting is fine.
- **Letting ingested content act** — see #9; the distiller proposes, never acts.

---

## How this maps to the phases (`SCOPE.md` §9)

- **Phase 0** is principles #1, #2, #3, #5 made concrete: plan the schema, then
  build the verification loop and the derived rollup *before* any content view.
  The data model is load-bearing from day one.
- **Phase 1** (the shippable MVP) is hand-authored seed content under the human
  gate — principles #4, #8, #10, plus the weekly loop above.
- **Phase 2** adds the provenance corpus + Voices (still manual).
- **Phases 3–5** add the pipeline — principles #6, #7, #9, #12, #13 — only once
  the manual rhythm proves the content is worth automating.

The test of this whole document: a reader should be able to point at any line of
the site and trace it to a principle we actually followed while building it.
