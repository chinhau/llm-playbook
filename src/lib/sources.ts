import { getCollection } from 'astro:content';

interface Source {
  tier: number;
  title: string;
  url: string;
}

/**
 * Collects every source URL across all collections (log, principles, voices —
 * including nested current_stance and timeline sources) for the build-time
 * link-check. Deduped. Only http(s) URLs are returned; site-relative URLs are
 * skipped in Phase 0 (those routes don't exist yet).
 */
export async function collectSourceUrls(): Promise<string[]> {
  const urls = new Set<string>();
  const add = (sources: Source[] | undefined) => {
    for (const s of sources ?? []) {
      if (/^https?:\/\//i.test(s.url)) urls.add(s.url);
    }
  };

  for (const e of await getCollection('log')) add(e.data.sources);
  for (const e of await getCollection('principles')) add(e.data.sources);
  for (const e of await getCollection('voices')) {
    add(e.data.current_stance.sources);
    for (const t of e.data.timeline) add(t.sources);
  }

  return [...urls];
}
