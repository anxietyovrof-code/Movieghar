/* Movieghar Universal Provider Adapter v1
 * Runtime bridge for Movieghar-native JSON/REST providers.
 * CloudStream Kotlin/.cs3 binaries are metadata-only and are never executed here.
 */
(function (global) {
  'use strict';
  const SUPPORTED = new Set(['direct-mp4-feed', 'archive-org-search', 'tmdb-v3', 'tmdb-watch-providers', 'iptv-m3u']);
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
    if (adapter.kind === 'iptv-m3u') {
      try {
        const url = new URL(adapter.playlistUrl || '');
        if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw new Error('invalid');
      } catch (_) {
        return { supported: false, code: 'invalid-playlist-url', message: 'A valid HTTPS M3U playlist URL is required.' };
      }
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
            : adapter.kind === 'iptv-m3u'
              ? 'IPTV M3U channel-list adapter'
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
      if (adapter.kind === 'iptv-m3u') {
        const response = await fetch(adapter.playlistUrl, {
          method: 'GET', mode: 'cors', cache: 'no-store', signal: controller.signal,
          headers: { Accept: 'audio/x-mpegurl, application/vnd.apple.mpegurl, text/plain' }
        });
        if (!response.ok) throw new Error('M3U HTTP ' + response.status);
        const text = await response.text();
        if (text.length > 12 * 1024 * 1024) throw new Error('Playlist exceeds the 12 MB safety limit.');
        const channels = parseM3U(text);
        return channels.length
          ? { ok: true, code: 'iptv_ok', message: 'M3U playlist reachable; ' + channels.length + ' valid channel entries parsed. Stream playback has not been verified.' }
          : { ok: false, code: 'empty-playlist', message: 'Playlist loaded but contained no valid EXTINF + HTTPS stream entries.' };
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
  function parseM3U(source) {
    if (typeof source !== 'string' || source.length > 12 * 1024 * 1024) return [];
    const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
    const channels = [];
    let pending = null;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith('#EXTINF:')) {
        const comma = line.indexOf(',');
        const attrs = line.slice(0, comma < 0 ? line.length : comma);
        const name = comma < 0 ? '' : line.slice(comma + 1).trim();
        const getAttr = key => {
          const match = attrs.match(new RegExp('(?:^|\\s)' + key + '="([^"]*)"'));
          return match ? match[1] : '';
        };
        pending = {
          name: name || getAttr('tvg-name') || 'Unnamed channel',
          id: getAttr('tvg-id'),
          logo: getAttr('tvg-logo'),
          group: getAttr('group-title'),
          country: getAttr('tvg-country'),
          language: getAttr('tvg-language')
        };
      } else if (!line.startsWith('#') && pending) {
        try {
          const url = new URL(line);
          if (url.protocol === 'https:' && !url.username && !url.password) {
            channels.push({ ...pending, url: url.toString() });
          }
        } catch (_) {}
        pending = null;
        if (channels.length >= 5000) break;
      }
    }
    return channels;
  }
  async function fetchChannels(manifest, options) {
    const check = classify(manifest);
    if (!check.supported || check.code !== 'iptv-m3u') throw new Error('This provider does not support M3U playlists.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(manifest.adapter.playlistUrl, {
        method: 'GET', mode: 'cors', cache: 'no-store', signal: controller.signal,
        headers: { Accept: 'audio/x-mpegurl, application/vnd.apple.mpegurl, text/plain' }
      });
      if (!response.ok) throw new Error('M3U HTTP ' + response.status);
      const source = await response.text();
      if (source.length > 12 * 1024 * 1024) throw new Error('Playlist exceeds the 12 MB safety limit.');
      let channels = parseM3U(source);
      const country = String(options && options.country || '').toLowerCase();
      if (country) channels = channels.filter(item => String(item.country || '').toLowerCase().split(/[;,]/).includes(country));
      return channels;
    } finally { clearTimeout(timer); }
  }
  function normalizeSubtitleText(source, format) {
    if (typeof source !== 'string' || source.length > 5 * 1024 * 1024) throw new Error('Subtitle file is empty or exceeds the 5 MB safety limit.');
    const kind = String(format || '').toLowerCase();
    if (!['srt', 'vtt'].includes(kind)) throw new Error('Only SRT and WebVTT subtitles are supported.');
    let text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    if (kind === 'vtt') text = text.replace(/^WEBVTT[^\n]*\n+/i, '');
    const blocks = text.split(/\n{2,}/);
    const cues = [];
    const stamp = value => {
      const m = value.trim().replace(',', '.').match(/^(?:(\d{1,2}):)?(\d{2}):(\d{2})\.(\d{3})$/);
      if (!m) return null;
      return ((Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000) + Number(m[4]);
    };
    for (const block of blocks) {
      const lines = block.split('\n').map(x => x.trim()).filter(Boolean);
      const ti = lines.findIndex(x => x.includes('-->'));
      if (ti < 0) continue;
      const pair = lines[ti].split('-->').map(x => x.trim().split(/\s+/)[0]);
      if (pair.length !== 2) continue;
      const start = stamp(pair[0]), end = stamp(pair[1]);
      const body = lines.slice(ti + 1).filter(x => !/^NOTE(?:\s|$)/.test(x)).join('\n');
      if (start === null || end === null || end <= start || !body) continue;
      cues.push({ start, end, text: body.replace(/<\/?(?:c|i|b|u|font|v|ruby|rt)(?:\s[^>]*)?>/gi, '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>') });
      if (cues.length >= 20000) break;
    }
    return cues;
  }
  function dedupeChannels(channels) {
    const seen = new Set(), out = [];
    for (const item of Array.isArray(channels) ? channels : []) {
      if (!item || typeof item !== 'object') continue;
      let url;
      try { url = new URL(item.url || item.hlsUrl || ''); } catch (_) { continue; }
      if (!['https:','http:'].includes(url.protocol) || url.username || url.password) continue;
      const id = String(item.id || item.tvgId || '').trim().toLowerCase();
      const key = id ? 'id:' + id : 'url:' + url.toString().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...item, url: url.toString() });
    }
    return out;
  }
  function findEpgProgramme(epg, channelName, now) {
    const channel = epg && epg.channels && epg.channels[channelName];
    if (!channel || !Array.isArray(channel.programmes)) return null;
    const time = Number(now || Date.now());
    let current = null, next = null;
    for (const programme of channel.programmes) {
      const start = Date.parse(programme.start);
      if (!Number.isFinite(start)) continue;
      if (start <= time) current = programme;
      else { next = programme; break; }
    }
    return current ? { current, next, source: channel.source || '' } : null;
  }
  function normalizeMatchText(value) {
    return String(value || '').normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9\\u0980-\\u09ff]+/g, ' ').trim().replace(/\\s+/g, ' ');
  }
  function rankSubtitleCandidates(candidates, media, options) {
    const list = Array.isArray(candidates) ? candidates : [];
    const wantedTitle = normalizeMatchText(media && (media.title || media.name));
    const wantedYear = Number(media && media.year) || null;
    const wantedSeason = Number(media && media.season) || null;
    const wantedEpisode = Number(media && media.episode) || null;
    const language = String(options && options.language || '').toLowerCase();
    return list.map(item => {
      if (!item || typeof item !== 'object') return null;
      const title = normalizeMatchText(item.title || item.name || item.fileName);
      if (!title || !wantedTitle) return null;
      let score = title === wantedTitle ? 60 : (title.includes(wantedTitle) || wantedTitle.includes(title) ? 35 : 0);
      if (!score) return null;
      const year = Number(item.year) || null;
      if (wantedYear && year) score += year === wantedYear ? 20 : -15;
      const itemSeason = Number(item.season) || null;
      const itemEpisode = Number(item.episode) || null;
      if (wantedSeason && itemSeason) score += wantedSeason === itemSeason ? 10 : -20;
      if (wantedEpisode && itemEpisode) score += wantedEpisode === itemEpisode ? 10 : -20;
      const langs = [item.language, ...(Array.isArray(item.languages) ? item.languages : [])]
        .filter(Boolean).map(x => String(x).toLowerCase());
      if (language && langs.includes(language)) score += 15;
      const url = String(item.url || item.downloadUrl || '');
      let safeUrl = '';
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
        safeUrl = parsed.toString();
      } catch (_) { return null; }
      return { ...item, url: safeUrl, matchScore: score };
    }).filter(Boolean).sort((a,b) => b.matchScore - a.matchScore);
  }
  function selfTest() {
    const results = [];
    const check = (name, pass) => results.push({ name, pass: !!pass });
    const cloudstream = classify({ internalName: 'Example', file: 'provider.cs3' });
    check('CloudStream binary is rejected', !cloudstream.supported && cloudstream.code === 'cloudstream-binary');
    const missing = classify({ name: 'No adapter' });
    check('Missing adapter is rejected', !missing.supported && missing.code === 'missing-adapter');
    const channels = parseM3U('#EXTM3U\\n#EXTINF:-1 tvg-id="bd.news" group-title="News",Bangla News\\nhttps://example.org/live.m3u8');
    check('M3U HTTPS channel parses', channels.length === 1 && channels[0].id === 'bd.news' && channels[0].name === 'Bangla News');
    check('M3U duplicate channels collapse', dedupeChannels(channels.concat(channels)).length === 1);
    const cues = normalizeSubtitleText('1\\n00:00:01,000 --> 00:00:02,500\\nHello\\nWorld', 'srt');
    check('SRT multiline cue parses', cues.length === 1 && cues[0].text === 'Hello\\nWorld');
    const ranked = rankSubtitleCandidates([
      { title: 'Example Film', year: 2020, language: 'bn', url: 'https://example.org/bn.srt' },
      { title: 'Other Film', year: 2020, language: 'bn', url: 'https://example.org/other.srt' }
    ], { title: 'Example Film', year: 2020 }, { language: 'bn' });
    check('Subtitle matching ranks exact title and language', ranked.length === 1 && ranked[0].matchScore >= 90);
    return { ok: results.every(item => item.pass), passed: results.filter(item => item.pass).length, total: results.length, results };
  }
  global.MoviegharProviderAdapters = Object.freeze({ classify, test, search, details, watchProviders, parseM3U, fetchChannels, normalizeSubtitleText, rankSubtitleCandidates, dedupeChannels, findEpgProgramme, selfTest });
})(window);
