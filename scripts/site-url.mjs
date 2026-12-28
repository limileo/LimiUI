// The build output is always a directory tree rooted at site/.
// A project host can mount it at a subpath without changing the package or offline preview.
export function sitePaths(value = '') {
  const base = value.replace(/\/+$/, '');
  if (base && (!/^\/[a-zA-Z0-9._~-]+(?:\/[a-zA-Z0-9._~-]+)*$/.test(base)
      || base.split('/').some(part => part === '.' || part === '..'))) {
    throw new Error('LIMI_BASE_PATH must be a path such as /LimiUI');
  }
  const path = route => base + route;
  return { base, path };
}
