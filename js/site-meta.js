/* Keep canonical and social share URLs correct on GitHub Pages and Cloudflare Pages. */
(() => {
  const url = location.origin + location.pathname.replace(/index\\.html$/, '');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = url;
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = url;
})();
