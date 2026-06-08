# llm-playbook — session guide

Read `SCOPE.md` (product + decisions) and `BUILD-APPROACH.md` (how we build)
before non-trivial work. Litmus for every line here: "would removing it cause a
mistake? If not, cut it."

## Stack
- Astro 5 content collections. Static site → GitHub Pages **project subpath**.
- `base: '/llm-playbook'` — internal links/assets MUST use `href()` from
  `src/lib/url.ts`. A bare `/log` link resolves to the wrong site.

## Hard rules
- **`status` is derived, never stored.** `src/lib/rollup.ts` computes it from the
  `supersedes` graph. Never add a `status` field to a log entry.
- **`npm run build` is the verification gate.** It fails on: schema violations,
  graph integrity (cycles/dangling/forks), dead source links, tier mis-ordering,
  and the promotion rule (confirmed ⇒ ≥1 tier-1/2 source). Green build = trustworthy.
- Citations are tier-ranked and sorted tier-ascending. "Official" ≠ "true".
- Do not commit or push without explicit go-ahead.

## Verify after changes
`npm run build` (data integrity + link-check) then `npm run test:e2e` (renders).
