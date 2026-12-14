/* Canonical and Open Graph URL updater (external script for strict CSP). */
(() => {
  'use strict';
  const url = location.origin + location.pathname.replace(/index\\.html$/, '');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = url;
  const og = document.querySelector('meta[property="og:url"]');
  if (og) og.content = url;
})();
