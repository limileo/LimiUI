const base = typeof document === 'undefined' ? '' : document.documentElement.dataset.base ?? '';

export function routePath(pathname: string) {
  return pathname === base ? '/' : pathname.startsWith(base + '/') ? pathname.slice(base.length) : pathname;
}

export function siteHref(path: string) {
  if (typeof location === 'undefined') return base + path;
  const params = new URLSearchParams(location.search);
  if (path !== '/playground') params.delete('example');
  return base + path + (params.size ? '?' + params : '');
}

export function playgroundHref(id: string) {
  const url = new URL(siteHref('/playground/'), location.origin);
  url.searchParams.set('example', id);
  return url.pathname + url.search;
}
