const BASE = import.meta.env.BASE_URL; // e.g. '/llm-playbook'

/**
 * Base-aware internal link builder. Always use this for internal hrefs/assets —
 * a bare "/log" would resolve to the wrong site under the project subpath.
 */
export function href(path: string): string {
  const base = BASE.replace(/\/$/, '');
  const rel = path.replace(/^\//, '');
  return rel ? `${base}/${rel}` : base || '/';
}
