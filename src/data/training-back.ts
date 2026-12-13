/**
 * The training room's back link. Its target comes from `?back=` or from sessionStorage
 * `training-back` (see TrainingLayout), so it is untrusted: it is parsed as a URL against this
 * site's origin, the way the browser itself would read it, and used only when it stays on this
 * origin. A prefix check is not enough, because browsers read `/\host` as `//host` and drop tabs
 * and newlines. The result is only the path, query and hash, never a whole URL.
 */
export function sitePath(
  value: string | null | undefined,
  origin: string,
): string | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  return url.pathname + url.search + url.hash;
}
