import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildRollup } from '../lib/rollup';
import { collectSourceUrls } from '../lib/sources';

// Build-time guard. Running buildRollup here means any graph-integrity violation
// (cycle / dangling / fork / double-head) THROWS during `astro build` and aborts
// it with a non-zero exit. Per-entry rules (schema, tier order, promotion) are
// already enforced by content.config.ts at load. This endpoint also emits the
// http(s) source URLs so the post-build integration (integrations/playbook-checks)
// can verify every link resolves.
export const prerender = true;

export const GET: APIRoute = async () => {
  const entries = await getCollection('log');
  const rollup = buildRollup(entries); // throws IntegrityError on violation
  const urls = await collectSourceUrls();

  const summary = {
    ok: true,
    log_count: rollup.byId.size,
    current_count: rollup.currentByToolCapability.size,
    urls,
  };
  return new Response(JSON.stringify(summary), {
    headers: { 'content-type': 'application/json' },
  });
};
