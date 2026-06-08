import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

// A tier-ranked citation. `url` accepts site-relative ("/from-the-source/...")
// and absolute (http[s]) URLs; only http(s) are fetched by the build link-check.
const sourceSchema = z.object({
  tier: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  title: z.string().min(1),
  url: z.string().min(1),
});

// Reusable: sources must be ordered most-credible first (tier ascending).
function assertTierAscending(
  sources: z.infer<typeof sourceSchema>[],
  ctx: z.RefinementCtx,
) {
  for (let i = 1; i < sources.length; i++) {
    if (sources[i].tier < sources[i - 1].tier) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sources', i, 'tier'],
        message: `sources must be sorted tier-ascending (tier ${sources[i].tier} after ${sources[i - 1].tier})`,
      });
    }
  }
}

// The core dataset. `id` is the filename slug — do NOT put it in frontmatter.
// `status` is NOT a field: it is derived at build time from the supersedes graph
// (see src/lib/rollup.ts). Adding a stored status would create a second source
// of truth that drifts.
const log = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/log' }),
  schema: z
    .object({
      date: z.coerce.date(), // when the capability was introduced/announced
      verified_at: z.coerce.date(), // when a human last corroborated it
      tool: z.enum(['claude-code', 'codex', 'gemini-cli', 'chatgpt', 'other']),
      capability: z.string().min(1), // topic axis the rollup groups by, within a tool
      title: z.string().min(1),
      summary: z.string().min(1),
      how_to_leverage: z.string().min(1),
      supersedes: z.array(reference('log')).default([]),
      confirmed: z.boolean(), // false = entered Log on tier-3/4 only ("unconfirmed")
      tags: z.array(z.string()).default([]),
      sources: z.array(sourceSchema).min(1),
    })
    .superRefine((e, ctx) => {
      assertTierAscending(e.sources, ctx);
      // Promotion rule: a confirmed entry (eligible for Current State) may not
      // rest solely on tier-3/4 evidence.
      if (e.confirmed && !e.sources.some((s) => s.tier <= 2)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmed'],
          message:
            'confirmed entry must rest on >=1 tier-1 or tier-2 source (promotion rule)',
        });
      }
    }),
});

const principles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/principles' }),
  schema: z
    .object({
      title: z.string().min(1),
      rule: z.string().min(1),
      why: z.string().min(1),
      applies_to: z.array(z.string()).default([]),
      status: z.enum(['durable', 'evolving', 'contested']),
      last_reviewed: z.coerce.date(),
      sources: z.array(sourceSchema).min(1),
    })
    .superRefine((e, ctx) => assertTierAscending(e.sources, ctx)),
});

const timelineEntry = z.object({
  date: z.coerce.date(),
  type: z.enum(['workflow', 'technique', 'prediction', 'opinion']),
  claim: z.string().min(1),
  sources: z.array(sourceSchema).min(1),
  status: z.enum(['current', 'superseded']),
});

const voices = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/voices' }),
  schema: z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    handles: z.record(z.string(), z.string()).default({}),
    admission: z.enum(['core', 'provisional', 'dormant']),
    focus: z.array(z.string()).default([]),
    current_stance: z.object({
      summary: z.string().min(1),
      as_of: z.coerce.date(),
      sources: z.array(sourceSchema).min(1),
    }),
    timeline: z.array(timelineEntry).default([]),
  }),
});

// Digest collection intentionally omitted in Phase 0 (deferred per SCOPE §4b).
export const collections = { log, principles, voices };
