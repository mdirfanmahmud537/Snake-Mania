// Cloudflare Pages Function: checklist species .html redirect.
// The 326 fully-profiled species have static species/<slug>.html pages;
// the 3,933 checklist-only species do not. A guessed/shared
// /species/<slug>.html URL for a checklist species used to return a bare
// 404 on Cloudflare (GitHub Pages serves 404.html, whose inline script
// redirects to the dynamic template). This function runs before static
// assets: if a real asset exists it is served untouched (static profile
// pages, species/index.html); only a missing species slug redirects to
// the dynamic template species/?slug=<slug>, matching GitHub behaviour.
// GitHub Pages ignores this folder entirely.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const m = url.pathname.match(/^\/species\/([a-z0-9-]+)(?:\.html)?\/?$/i);
  if (!m || m[1].toLowerCase() === 'index') return context.next();
  const asset = await context.env.ASSETS.fetch(context.request);
  if (asset.status !== 404) return asset;
  return Response.redirect(
    url.origin + '/species/?slug=' + encodeURIComponent(m[1].toLowerCase()),
    302
  );
}
