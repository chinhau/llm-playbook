// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { playbookChecks } from './integrations/playbook-checks.mjs';

// Deploys to the GitHub Pages PROJECT SUBPATH (root chinhau.github.io is taken).
// `base` is load-bearing: every internal link/asset must be prefixed with
// import.meta.env.BASE_URL (see src/lib/url.ts), or it resolves to the wrong site.
export default defineConfig({
  site: 'https://chinhau.github.io',
  base: '/llm-playbook',
  trailingSlash: 'ignore',
  integrations: [sitemap(), playbookChecks()],
});
