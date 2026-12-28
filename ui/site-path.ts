const base = typeof document === 'undefined' ? '' : document.documentElement.dataset.base ?? '';

export function routePath(pathname: string) {
  return pathname === base ? '/' : pathname.startsWith(base + '/') ? pathname.slice(base.length) : pathname;
}

export function siteHref(path: string) {
  return base + path + (typeof location === 'undefined' ? '' : location.search);
}
