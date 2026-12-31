/* Movieghar Universal Provider Adapter v1
 * Runtime bridge for Movieghar-native JSON/REST providers.
 * CloudStream Kotlin/.cs3 binaries are metadata-only and are never executed here.
 */
(function (global) {
  'use strict';
  const SUPPORTED = new Set(['direct-mp4-feed', 'archive-org-search', 'tmdb-v3', 'tmdb-watch-providers']);
  function classify(manifest) {
    const adapter = manifest && manifest.adapter;
    if (!adapter || !adapter.kind) {
      const cloudstream = !!(manifest && (manifest.internalName || /\.cs3(?:$|[?#])/i.test(manifest.url || manifest.file || '')));
      return {
        supported: false,
        code: cloudstream ? 'cloudstream-binary' : 'missing-adapter',
        message: cloudstream
          ? 'CloudStream Kotlin/.cs3 plugin cannot run in Movieghar JavaScript. A native JS adapter is required.'
          : 'No Movieghar adapter is declared for this provider.'
      };
    }
    if (!SUPPORTED.has(adapter.kind)) {
      return { supported: false, code: 'unsupported-adapter', message: 'Unsupported adapter kind: ' + adapter.kind };
    }
    if (adapter.kind === 'direct-mp4-feed' && !/^https:\/\//i.test(adapter.feedUrl || '')) {
      return { supported: false, code: 'invalid-feed-url', message: 'A valid HTTPS feedUrl is required.' };
    }
    return {
      supported: true,
      code: adapter.kind,
      message: adapter.kind === 'direct-mp4-feed'
        ? 'Movieghar JSON feed adapter'
        : adapter.kind === 'archive-org-search'
          ? 'Internet Archive metadata search adapter'
          : adapter.kind === 'tmdb-v3'
            ? 'TMDb metadata API adapter'
            : 'TMDb legal watch-provider link-out adapter'
    };
  }
  async function test(manifest, options) {
    const result = classify(manifest);
    if (!result.supported) return { ok: false, code: result.code, message: result.message };
    const adapter = manifest.adapter;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      if (adapter.kind === 'direct-mp4-feed') {
        const response = await fetch(adapter.feedUrl, {
          method: 'GET', mode: 'cors', cache: 'no-store',
          headers: { Accept: 'application/json' }, signal: controller.signal
        });
        if (!response.ok) throw new Error('Feed HTTP ' + response.status);
        const payload = await response.json();
        const entries = Array.isArray(payload) ? payload : (payload.movies || payload.items || []);
        if (!Array.isArray(entries)) throw new Error('Feed JSON has no movies/items array');
        const candidates = entries.filter(item =>
          item && typeof item.videoUrl === 'string' &&
          /^https:\/\//i.test(item.videoUrl) &&
          /\.(mp4|m3u8|mpd)(?:[?#]|$)/i.test(item.videoUrl)
        );
        if (!candidates.length) {
          return { ok: false, code: 'empty-playable-feed', message: 'Feed loaded, but no supported HTTPS videoUrl entries were found.' };
        }
        return {
          ok: true, code: 'feed_ok',
          message: 'Feed reachable; ' + candidates.length + ' candidate video link(s). Playback has not yet been verified.'
        };
      }
      if (adapter.kind === 'archive-org-search') {
        const url = new URL(adapter.apiBase || 'https://archive.org/advancedsearch.php');
        url.searchParams.set('q', 'mediatype:movies AND (licenseurl:*creativecommons.org* OR licenseurl:*publicdomain*)');
        url.searchParams.append('fl[]', 'identifier');
        url.searchParams.append('fl[]', 'title');
        url.searchParams.set('rows', '1');
        url.searchParams.set('page', '1');
        url.searchParams.set('output', 'json');
        const response = await fetch(url.toString(), {
          method: 'GET', mode: 'cors', cache: 'no-store', signal: controller.signal,
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error('Internet Archive HTTP ' + response.status);
        const payload = await response.json();
        const docs = payload && payload.response && payload.response.docs;
        if (!Array.isArray(docs)) throw new Error('Unexpected Internet Archive search response');
        return { ok: true, code: 'metadata_ok', message: 'Internet Archive search reachable; metadata results: ' + (payload.response.numFound || 0) + '. Playback links are not yet imported.' };
      }
      const key = options && options.tmdbKey;
      if (!key) return { ok: false, code: 'needs_key', message: 'TMDb API key is required for this metadata provider.' };
      const url = new URL('https://api.themoviedb.org/3/configuration');
      url.searchParams.set('api_key', key);
      const response = await fetch(url.toString(), {
        method: 'GET', mode: 'cors', cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw new Error('TMDb HTTP ' + response.status);
      const payload = await response.json();
      if (!payload || !payload.images) throw new Error('Unexpected TMDb configuration response');
      return { ok: true, code: 'metadata_ok', message: 'TMDb API reachable. Metadata only; this does not verify video playback.' };
    } catch (error) {
      return {
        ok: false,
        code: error && error.name === 'AbortError' ? 'timeout' : 'network-error',
        message: error && error.message ? error.message : 'Provider test failed.'
      };
    } finally {
      clearTimeout(timer);
    }
  }
  async function tmdbRequest(path, options) {
    const key = options && options.tmdbKey;
    if (!key) throw new Error('TMDb API key is required.');
    if (typeof path !== 'string' || !path.startsWith('/') || path.includes('..')) {
      throw new Error('Invalid TMDb API path.');
    }
    const url = new URL('https://api.themoviedb.org/3' + path);
    url.searchParams.set('api_key', key);
    if (options.language) url.searchParams.set('language', options.language);
    const response = await fetch(url.toString(), {
      method: 'GET', mode: 'cors', cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('TMDb HTTP ' + response.status);
    return response.json();
  }
  async function search(manifest, query, options) {
    const check = classify(manifest);
    if (!check.supported || !['tmdb-v3'].includes(check.code)) {
      throw new Error('This provider does not support TMDb search.');
    }
    const q = String(query || '').trim();
    if (!q) return [];
    const mediaType = options && options.mediaType === 'tv' ? 'tv' : 'movie';
    const data = await tmdbRequest('/search/' + mediaType + '?query=' + encodeURIComponent(q), options || {});
    return Array.isArray(data.results) ? data.results : [];
  }
  async function details(manifest, id, options) {
    const check = classify(manifest);
    if (!check.supported || check.code !== 'tmdb-v3') {
      throw new Error('This provider does not support TMDb details.');
    }
    const mediaType = options && options.mediaType === 'tv' ? 'tv' : 'movie';
    const safeId = String(id || '');
    if (!/^\d+$/.test(safeId)) throw new Error('Invalid TMDb title ID.');
    return tmdbRequest('/' + mediaType + '/' + safeId, options || {});
  }
  async function watchProviders(manifest, id, options) {
    const check = classify(manifest);
    if (!check.supported || check.code !== 'tmdb-watch-providers') {
      throw new Error('This provider does not support watch-provider lookup.');
    }
    const mediaType = options && options.mediaType === 'tv' ? 'tv' : 'movie';
    const safeId = String(id || '');
    if (!/^\d+$/.test(safeId)) throw new Error('Invalid TMDb title ID.');
    return tmdbRequest('/' + mediaType + '/' + safeId + '/watch/providers', options || {});
  }
  global.MoviegharProviderAdapters = Object.freeze({ classify, test, search, details, watchProviders });
})(window);
