import { readFile } from 'node:fs/promises';

const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
const RETRIES = 1;

/**
 * Fetches one URL, following redirects, requiring an eventual 2xx. Tries HEAD
 * first; falls back to GET when a server rejects HEAD (405/501). Returns null on
 * success or an error string on failure.
 */
async function checkUrl(url) {
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      let res = await fetch(url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: controller.signal,
      });
      if (res.status === 405 || res.status === 501) {
        res = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
        });
      }
      clearTimeout(timer);
      if (res.ok) return null; // 2xx after following redirects
      if (attempt === RETRIES) return `${url} -> HTTP ${res.status}`;
    } catch (err) {
      clearTimeout(timer);
      if (attempt === RETRIES) return `${url} -> ${err.name}: ${err.message}`;
    }
  }
  return `${url} -> unknown failure`;
}

async function checkUrls(urls, logger) {
  const dead = [];
  const queue = [...urls];
  const worker = async () => {
    let next;
    while ((next = queue.shift()) !== undefined) {
      const result = await checkUrl(next);
      if (result) dead.push(result);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker),
  );
  logger.info(`link-check: ${urls.length} urls, ${dead.length} dead`);
  return dead;
}

/**
 * Astro integration: after the build, read the URL set the _integrity endpoint
 * emitted and verify every source link resolves. A dead link aborts the build —
 * the provenance moat is only real if the citations actually work.
 */
export function playbookChecks() {
  return {
    name: 'playbook-checks',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const path = new URL('./integrity.json', dir);
        const { urls } = JSON.parse(await readFile(path, 'utf8'));
        const dead = await checkUrls(urls ?? [], logger);
        if (dead.length > 0) {
          logger.error('dead source links:\n  ' + dead.join('\n  '));
          throw new Error(`link-check failed: ${dead.length} dead link(s)`);
        }
        logger.info('playbook checks passed');
      },
    },
  };
}
