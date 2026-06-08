import type { CollectionEntry } from 'astro:content';

// The single source of truth for a log entry's DERIVED status. Both the build
// integrity guard and (later) the Current State view read from here, so status
// is computed once and never stored on the entry.

export type DerivedStatus = 'current' | 'superseded' | 'deprecated';

export interface RolledEntry {
  id: string;
  tool: string;
  capability: string;
  status: DerivedStatus;
  needs_review: boolean; // current entry whose verified_at is older than N weeks
  entry: CollectionEntry<'log'>;
}

export interface RollupResult {
  byId: Map<string, RolledEntry>;
  /** key: `${tool}::${capability}` -> the one current entry */
  currentByToolCapability: Map<string, RolledEntry>;
}

export class IntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IntegrityError';
  }
}

// N — how long a `current` entry stays trusted before it needs re-confirmation.
export const STALE_WEEKS = 6;
const STALE_MS = STALE_WEEKS * 7 * 24 * 60 * 60 * 1000;

// A `supersedes` ref is either a string id or { id } depending on Astro version.
function refId(r: string | { id: string }): string {
  return typeof r === 'string' ? r : r.id;
}

/**
 * Derives status per (tool, capability) from the supersedes graph and validates
 * graph integrity. Throws IntegrityError (which aborts the build) on:
 *   - dangling supersedes (target id does not exist)
 *   - forks (two entries supersede the same node)
 *   - cycles
 *   - two current heads for one (tool, capability)
 */
export function buildRollup(
  entries: CollectionEntry<'log'>[],
  now: Date = new Date(),
): RollupResult {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const ids = new Set(byId.keys());

  // --- dangling refs ---
  for (const e of entries) {
    for (const r of e.data.supersedes) {
      const target = refId(r);
      if (!ids.has(target)) {
        throw new IntegrityError(
          `dangling supersedes: '${e.id}' -> '${target}' (no such entry)`,
        );
      }
    }
  }

  // --- edges (A supersedes B) + fork detection + incoming count ---
  const supersededBy = new Map<string, string>(); // B -> A
  const incomingCount = new Map<string, number>();
  for (const e of entries) {
    for (const r of e.data.supersedes) {
      const b = refId(r);
      const existing = supersededBy.get(b);
      if (existing && existing !== e.id) {
        throw new IntegrityError(
          `fork: '${b}' superseded by both '${existing}' and '${e.id}'`,
        );
      }
      supersededBy.set(b, e.id);
      incomingCount.set(b, (incomingCount.get(b) ?? 0) + 1);
    }
  }

  // --- cycle detection (white/gray/black DFS over A->B edges) ---
  const color = new Map<string, 0 | 1 | 2>(); // 0 unseen, 1 in-progress, 2 done
  const succ = (id: string) => byId.get(id)!.data.supersedes.map(refId);
  const dfs = (id: string, path: string[]) => {
    color.set(id, 1);
    for (const n of succ(id)) {
      const c = color.get(n) ?? 0;
      if (c === 1) {
        throw new IntegrityError(
          `cycle in supersedes: ${[...path, id, n].join(' -> ')}`,
        );
      }
      if (c === 0) dfs(n, [...path, id]);
    }
    color.set(id, 2);
  };
  for (const e of entries) if ((color.get(e.id) ?? 0) === 0) dfs(e.id, []);

  // --- derive status; head (no incoming edge) is current ---
  const result: RollupResult = {
    byId: new Map(),
    currentByToolCapability: new Map(),
  };
  for (const e of entries) {
    const status: DerivedStatus =
      (incomingCount.get(e.id) ?? 0) > 0 ? 'superseded' : 'current';
    const age = now.getTime() - e.data.verified_at.getTime();
    const needs_review = status === 'current' && age > STALE_MS;
    const rolled: RolledEntry = {
      id: e.id,
      tool: e.data.tool,
      capability: e.data.capability,
      status,
      needs_review,
      entry: e,
    };
    result.byId.set(e.id, rolled);
    if (status === 'current') {
      const key = `${e.data.tool}::${e.data.capability}`;
      const clash = result.currentByToolCapability.get(key);
      if (clash) {
        throw new IntegrityError(
          `two current heads for (${key}): '${clash.id}' and '${e.id}'`,
        );
      }
      result.currentByToolCapability.set(key, rolled);
    }
  }
  return result;
}
