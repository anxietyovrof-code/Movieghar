(function () {
/* Ultimate Video Player — সিনেমা ঝুলি
   Standalone player page. No server, no account, no ads.
   Library/history live in this device's localStorage only (uvp_* keys).
   Sources: YouTube (official IFrame API), direct MP4/WebM, HLS (.m3u8)
   via js/hls.min.js, DASH (.mpd) via dash.js CDN, local files, M3U lists.
   YouTube audio cannot pass through Web Audio — EQ is file/direct/HLS only. */
'use strict';

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const fmt = s => { if (!isFinite(s) || s == null) return '0:00'; s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), ss = String(s % 60).padStart(2, '0'); const hh = Math.floor(m / 60); return hh ? hh + ':' + String(m % 60).padStart(2, '0') + ':' + ss : m + ':' + ss; };
const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return 'h' + Math.abs(h).toString(36); };
const store = {
  get(k, d) { try { const v = localStorage.getItem('uvp_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('uvp_' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('uvp_' + k); } catch (e) {} }
};
let toastTimer = null;
function toast(msg) { const t = $('#gestureToast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200); }

/* v185 — embedded finder: when this script runs on index.html, #finderModal
   exists and the finder lives inside the site (no navigation to player.html).
   Standalone player.html has no #finderModal, so all old behavior is kept. */
const EMBEDDED = () => !!document.getElementById('finderModal');

/* ---------- language (site's saved language, else English) ---------- */
let LANG = 'en';
try { const s = JSON.parse(localStorage.getItem('cg_settings') || '{}'); if (s && (s.lang === 'bn' || s.lang === 'en')) LANG = s.lang; } catch (e) {}
const STR = {
  en: { back: 'সিনেমা ঝুলি', playerTitle: 'Player', emptyTitle: 'Play anything', emptyText: 'Paste a YouTube link below, open a video file, or try the sample video.', trySample: '▶ Try sample video', loading: 'Loading…', dismiss: 'OK', unlock: 'Unlock', nothingPlaying: 'Nothing playing yet', openVideo: 'Open a video', ytPh: 'YouTube link — watch, youtu.be, Shorts, Live…', play: 'Play', urlPh: 'Direct video link — .mp4 / .webm / .m3u8 / .mpd', openFile: 'Open file from phone', importM3u: 'Import M3U playlist', sample: 'Sample video', m3uPasteTitle: 'Or paste an M3U playlist here', m3uPh: '#EXTM3U\n#EXTINF:-1,Channel name\nhttps://…/stream.m3u8', import: 'Import', srcHint: 'YouTube, direct MP4/WebM, HLS (.m3u8) and DASH (.mpd) play here. MKV / AVI / FLV files depend on the phone browser — most browsers cannot decode them, and the player will say so clearly.', library: 'Library', queue: 'Queue', audioStudio: 'Audio Studio', subtitles: 'Subtitles', settings: 'Settings', continueWatching: 'Continue watching', favorites: 'Favorites', history: 'History', playlists: 'My playlists', plNamePh: 'New playlist name…', create: 'Create', upNext: 'Up next', autoNextNote: '— plays automatically when a video ends', emptyQueue: 'Queue is empty — open a playlist or use “＋ Queue” on any item.', clearQueue: 'Clear queue', eqOff: 'EQ: Off', eqOn: 'EQ: On', eqYtNote: 'EQ works on files, direct links and HLS — not on YouTube videos (YouTube audio cannot be processed by the browser).', bassBoost: 'Bass boost', volBoost: 'Volume boost', audioDelay: 'Audio delay', eqCorsNote: 'Note: on some online videos, turning EQ on may silence the audio (the video server does not allow audio processing). If that happens, turn EQ off — the video will play normally.', loadSub: 'Load subtitle file (.srt / .vtt / .ass)', subOff: 'Subtitles off', subDelay: 'Sync delay', subSize: 'Text size', noSubLoaded: 'No subtitle file loaded.', sleepTimer: 'Sleep timer', sleepOff: 'Off', autoNext: 'Auto-play next in queue', backup: 'Backup library (JSON)', restore: 'Restore backup', clearAll: 'Erase player library & history', privacyNote: 'Everything is saved only on this device (localStorage). No account, no ads, nothing is uploaded anywhere.', emptyCw: 'Nothing started yet.', emptyFav: 'No favorites yet.', emptyHist: 'No history yet.', emptyPl: 'No playlists yet.' },
  bn: { back: 'সিনেমা ঝুলি', playerTitle: 'প্লেয়ার', emptyTitle: 'যেকোনো ভিডিও চালান', emptyText: 'নিচে YouTube লিংক দিন, ফোন থেকে ফাইল খুলুন, অথবা নমুনা ভিডিও চালিয়ে দেখুন।', trySample: '▶ নমুনা ভিডিও চালান', loading: 'লোড হচ্ছে…', dismiss: 'ঠিক আছে', unlock: 'আনলক', nothingPlaying: 'এখনো কিছু চলছে না', openVideo: 'ভিডিও খুলুন', ytPh: 'YouTube লিংক — watch, youtu.be, Shorts, Live…', play: 'চালান', urlPh: 'সরাসরি ভিডিও লিংক — .mp4 / .webm / .m3u8 / .mpd', openFile: 'ফোন থেকে ফাইল খুলুন', importM3u: 'M3U প্লেলিস্ট আনুন', sample: 'নমুনা ভিডিও', m3uPasteTitle: 'অথবা M3U প্লেলিস্ট এখানে পেস্ট করুন', m3uPh: '#EXTM3U\n#EXTINF:-1,চ্যানেলের নাম\nhttps://…/stream.m3u8', import: 'আনুন', srcHint: 'YouTube, সরাসরি MP4/WebM, HLS (.m3u8) ও DASH (.mpd) এখানে চলে। MKV / AVI / FLV ফাইল ফোনের ব্রাউজারের উপর নির্ভর করে — বেশিরভাগ ব্রাউজার এগুলো চালাতে পারে না, আর প্লেয়ার সেটা পরিষ্কার করে জানিয়ে দেবে।', library: 'লাইব্রেরি', queue: 'কিউ', audioStudio: 'অডিও স্টুডিও', subtitles: 'সাবটাইটেল', settings: 'সেটিংস', continueWatching: 'যেখানে থেমেছিলেন', favorites: 'প্রিয়', history: 'হিস্ট্রি', playlists: 'আমার প্লেলিস্ট', plNamePh: 'নতুন প্লেলিস্টের নাম…', create: 'তৈরি করুন', upNext: 'এরপর', autoNextNote: '— ভিডিও শেষ হলে নিজে থেকেই চলবে', emptyQueue: 'কিউ খালি — প্লেলিস্ট খুলুন বা যেকোনো আইটেমে “＋ কিউ” চাপুন।', clearQueue: 'কিউ মুছুন', eqOff: 'EQ: বন্ধ', eqOn: 'EQ: চালু', eqYtNote: 'EQ ফাইল, সরাসরি লিংক ও HLS-এ কাজ করে — YouTube ভিডিওতে নয় (ব্রাউজার YouTube অডিও প্রসেস করতে পারে না)।', bassBoost: 'বাস বুস্ট', volBoost: 'ভলিউম বুস্ট', audioDelay: 'অডিও দেরি', eqCorsNote: 'নোট: কিছু অনলাইন ভিডিওতে EQ চালু করলে শব্দ বন্ধ হয়ে যেতে পারে (ভিডিওর সার্ভার অডিও প্রসেস করতে দেয় না)। এমন হলে EQ বন্ধ করুন — ভিডিও স্বাভাবিকভাবে চলবে।', loadSub: 'সাবটাইটেল ফাইল আনুন (.srt / .vtt / .ass)', subOff: 'সাবটাইটেল বন্ধ', subDelay: 'সিঙ্ক দেরি', subSize: 'অক্ষরের সাইজ', noSubLoaded: 'কোনো সাবটাইটেল ফাইল আনা হয়নি।', sleepTimer: 'স্লিপ টাইমার', sleepOff: 'বন্ধ', autoNext: 'কিউয়ের পরেরটা নিজে থেকে চালান', backup: 'লাইব্রেরি ব্যাকআপ (JSON)', restore: 'ব্যাকআপ ফেরান', clearAll: 'প্লেয়ারের লাইব্রেরি ও হিস্ট্রি মুছুন', privacyNote: 'সবকিছু শুধু এই ডিভাইসেই থাকে (localStorage)। কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপন নেই, কিছুই কোথাও আপলোড হয় না।', emptyCw: 'এখনো কিছু শুরু হয়নি।', emptyFav: 'এখনো প্রিয় কিছু নেই।', emptyHist: 'এখনো হিস্ট্রি নেই।', emptyPl: 'এখনো প্লেলিস্ট নেই।' }
};
const T = k => (STR[LANG] && STR[LANG][k]) || STR.en[k] || k;
function applyI18n() {
  document.documentElement.lang = LANG;
  // v185 embedded: only the finder's own labels — the main site's
  // [data-i18n] elements belong to app.js (its applyI18n skips the modal).
  const scope = EMBEDDED() ? '#finderModal ' : '';
  $$(scope + '[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
  $$(scope + '[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', T(el.dataset.i18nPh)); });
  if (!EMBEDDED()) document.title = (LANG === 'bn' ? 'প্লেয়ার' : 'Player') + ' — সিনেমা ঝুলি';
}

/* ---------- state ---------- */
const S = {
  cur: null,          // {id, kind:'yt'|'file'|'url', src, ytId, title, thumb, dur}
  queue: store.get('queue', []),
  history: store.get('history', []),
  cont: store.get('cont', {}),      // id -> {pos, dur, title, kind, src, ytId, thumb, at}
  favs: store.get('favs', []),      // ids
  favItems: store.get('favItems', {}),
  playlists: store.get('playlists', []), // {name, items:[ids...]} ; items resolved via itemStore
  items: store.get('items', {}),    // id -> item (for playlists/favs)
  subs: [], subDelay: 0,
  ab: null, aspect: 0, rotate: 0, zoom: 1, bright: 1, locked: false,
  speedIdx: 3, speeds: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4],
  retry: 0, retryTimer: null, sleepTimer: null, sleepUntil: 0,
  ytReady: false, ytPlayer: null, ytPoll: null,
  hls: null, dash: null, audio: null, eqOn: false
};
const SPEEDS = S.speeds;
function saveLib() {
  store.set('queue', S.queue); store.set('history', S.history); store.set('cont', S.cont);
  store.set('favs', S.favs); store.set('favItems', S.favItems);
  store.set('playlists', S.playlists); store.set('items', S.items);
}
const video = () => $('#video');

/* ---------- theme accent ---------- */
const ACCENTS = { gold: '#d4af37', crimson: '#ff4d6d', emerald: '#2dd4a7', violet: '#8b5cf6' };
function applyTheme(name) {
  if (EMBEDDED()) return; // v185 embedded: the finder keeps gold; never retheme the main site
  const c = ACCENTS[name] || ACCENTS.gold;
  document.documentElement.style.setProperty('--gold', c);
  document.documentElement.style.setProperty('--accent', c);
  $$('#themeDots .dot').forEach(d => d.classList.toggle('on', d.dataset.theme === name));
  store.set('theme', name);
}

/* ---------- tabs ---------- */
function showPane(name) {
  $$('#paneTabs .tab-btn').forEach(b => b.classList.toggle('on', b.dataset.pane === name));
  $$('.pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + name));
}

/* ---------- YouTube id ---------- */
function extractYtId(input) {
  if (!input) return null;
  const s = String(input).trim();
  const m = s.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
    || s.match(/^([A-Za-z0-9_-]{11})$/);
  return m ? m[1] : null;
}
function ytThumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }

/* ---------- error / empty states ---------- */
function showError(msg, ytId) {
  hideSpinner();
  const box = $('#errorBox'); $('#errorText').textContent = msg;
  $('#errorYtBtn').style.display = ytId ? '' : 'none';
  $('#errorYtBtn').onclick = () => { window.open('https://www.youtube.com/watch?v=' + ytId, '_blank'); };
  box.classList.remove('hidden');
}
function hideError() { $('#errorBox').classList.add('hidden'); }
function showSpinner() { $('#spinnerWrap').classList.remove('hidden'); $('#stageMsg').classList.add('hidden'); }
function hideSpinner() { $('#spinnerWrap').classList.add('hidden'); }
function showEmpty() { $('#stageMsg').classList.remove('hidden'); }

/* ---------- play dispatch ---------- */
function setNowPlaying(item) {
  $('#nowPlaying').innerHTML = '';
  const b = document.createElement('b'); b.textContent = item.title || 'Video';
  const span = document.createElement('span'); span.textContent = ' — ' + (item.kind === 'yt' ? 'YouTube' : item.kind === 'file' ? (LANG === 'bn' ? 'ফোনের ফাইল' : 'Phone file') : (item.src || '').split('/').pop().slice(0, 60));
  $('#nowPlaying').append(b, span);
  if (!EMBEDDED()) document.title = (item.title || 'Player') + ' — সিনেমা ঝুলি';
}
function rememberItem(item) { S.items[item.id] = item; saveLib(); }

/* v180: every video plays in the site's own main player — player.html only
   finds/chooses videos. Link-based plays hand off to index.html#play=...
   Local files keep in-page playback: their blob URLs die on navigation. */
function playItem(item, opts) {
  opts = opts || {};
  if (item && (item.kind === 'yt' || item.kind === 'url')) {
    recordHistory(item); // uvp history + main-site mirror (cg_played/cg_history)
    const payload = item.kind === 'yt'
      ? 'yt:' + item.ytId
      : 'url:' + encodeURIComponent(item.src || '');
    if (EMBEDDED()) { closeFinder(); location.hash = 'play=' + payload; } // v185: same page, no reload — app.js hashchange opens the main player
    else location.href = 'index.html#play=' + payload;
    return true;
  }
  stopAll();
  hideError(); hideSpinner(); showEmpty();
  S.cur = item; S.retry = 0; S.ab = null; $('#abBtn').classList.remove('on');
  rememberItem(item); setNowPlaying(item);
  recordHistory(item);
  if (item.kind === 'yt') playYouTube(item, opts.resume !== false);
  else playVideoSrc(item, opts.resume !== false);
  renderAll();
  return false;
}

const SAMPLE = { id: 'sample-bbb', kind: 'url', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', title: 'Big Buck Bunny — ' + (LANG === 'bn' ? 'নমুনা ভিডিও (Blender, পাবলিক ডোমেইন)' : 'Sample video (Blender, public domain)'), thumb: '' };

function stopAll() {
  clearTimeout(S.retryTimer); S.retryTimer = null;
  clearInterval(S.ytPoll); S.ytPoll = null;
  try { if (S.ytPlayer && S.ytPlayer.stopVideo) S.ytPlayer.stopVideo(); } catch (e) {}
  try { if (S.hls) { S.hls.destroy(); S.hls = null; } } catch (e) {}
  try { if (S.dash) { S.dash.reset(); S.dash = null; } } catch (e) {}
  const v = video();
  try { v.pause(); } catch (e) {}
  v.removeAttribute('src'); try { v.load(); } catch (e) {}
  $('#ytBox').classList.add('hidden');
  $('#ytBox').innerHTML = '';
  S.ytPlayer = null;
}

/* ---------- main-site mirror (v179): link-based plays also land in the
   main site's History + Continue Watching (cg_* keys, same origin, this
   device only). Local files are NEVER mirrored — their blob URLs die on
   reload, so they could never replay. DASH (.mpd) is not mirrored either —
   the main player has no DASH engine. Nothing is written to feed.json. */
const cg = {
  get(k, d) { try { const v = localStorage.getItem('cg_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cg_' + k, JSON.stringify(v)); } catch (e) {} }
};
function cgRecordFor(item) {
  if (!item || item.kind === 'file') return null;
  const today = new Date(); const pad = n => String(n).padStart(2, '0');
  const addedDate = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  if (item.kind === 'yt' && item.ytId) return { id: 'yt:' + item.ytId, youtubeId: item.ytId, videoUrl: '', name: item.title || ('YouTube • ' + item.ytId), poster: 'https://i.ytimg.com/vi/' + item.ytId + '/maxresdefault.jpg', kind: 'movie', language: '', addedDate, ts: Date.now() };
  if (item.kind === 'url' && item.src && !/\.mpd(\?|$)/i.test(item.src)) return { id: 'pl:' + hash(item.src), youtubeId: '', videoUrl: item.src, name: item.title || item.src, poster: null, kind: 'movie', language: '', custom: true, addedDate, ts: Date.now() };
  return null;
}
function mirrorCgPlayed(item) {
  const rec = cgRecordFor(item); if (!rec) return;
  const played = cg.get('played', []);
  const i = played.findIndex(x => x.id === rec.id);
  if (i >= 0) played[i] = Object.assign({}, played[i], rec); // refresh name/poster (the YouTube title resolves later)
  else played.unshift(rec);
  cg.set('played', played.slice(0, 50));
  const hist = cg.get('history', []);
  cg.set('history', [rec.id, ...hist.filter(x => x !== rec.id)].slice(0, 100));
  // YouTube poster: keep maxres only if it really exists, else hqdefault.
  if (rec.youtubeId) {
    fetch('https://i.ytimg.com/vi/' + rec.youtubeId + '/maxresdefault.jpg', { method: 'HEAD' }).then(r => {
      if (r.ok) return;
      const p2 = cg.get('played', []); const j = p2.findIndex(x => x.id === rec.id);
      if (j >= 0) { p2[j].poster = 'https://i.ytimg.com/vi/' + rec.youtubeId + '/hqdefault.jpg'; cg.set('played', p2); }
    }).catch(() => {});
  }
}
function mirrorCgProgress(pos, dur) {
  const rec = cgRecordFor(S.cur); if (!rec) return;
  if (!dur || dur <= 0 || !isFinite(pos)) return;
  const prog = cg.get('progress', {});
  prog[rec.id] = { t: Math.floor(pos), d: Math.floor(dur), frac: pos / dur };
  cg.set('progress', prog);
}

/* ---------- history / continue watching ---------- */
function recordHistory(item) {
  const rec = { id: item.id, kind: item.kind, src: item.kind === 'file' ? '' : item.src, ytId: item.ytId || '', title: item.title, thumb: item.thumb || '', at: Date.now() };
  S.history = [rec, ...S.history.filter(x => x.id !== item.id)].slice(0, 100);
  saveLib();
  mirrorCgPlayed(item); // v179: also into the main site's History
}
function saveProgress(pos, dur) {
  if (!S.cur || !isFinite(pos) || pos < 2) return;
  if (dur && pos / dur > 0.95) { delete S.cont[S.cur.id]; saveLib(); renderAll(); mirrorCgProgress(pos, dur); return; }
  S.cont[S.cur.id] = { pos: Math.floor(pos), dur: Math.floor(dur || 0), title: S.cur.title, kind: S.cur.kind, src: S.cur.kind === 'file' ? '' : S.cur.src, ytId: S.cur.ytId || '', thumb: S.cur.thumb || '', at: Date.now() };
  saveLib();
  mirrorCgProgress(pos, dur); // v179: also into the main site's Continue Watching
}
function resumePos(item) {
  const c = S.cont[item.id];
  if (c && c.pos > 5 && (!c.dur || c.pos / c.dur < 0.95)) return c.pos;
  return 0;
}

/* ---------- <video> engine: direct / HLS / DASH / file ---------- */
function loadScript(src) {
  return new Promise((res, rej) => {
    if ($('script[data-lib="' + src + '"]')) return res();
    const s = document.createElement('script'); s.src = src; s.dataset.lib = src;
    s.onload = res; s.onerror = () => rej(new Error('script load failed: ' + src));
    document.head.appendChild(s);
  });
}
async function ensureHls() {
  if (window.Hls) return true;
  try { await loadScript('js/hls.min.js'); return !!window.Hls; } catch (e) { return false; }
}
async function ensureDash() {
  if (window.dashjs) return true;
  try { await loadScript('https://cdn.dashjs.org/latest/dash.all.min.js'); return !!window.dashjs; } catch (e) { return false; }
}

async function playVideoSrc(item, doResume) {
  const v = video();
  showSpinner(); hideEmptySafe();
  const src = item.src;
  const isHls = /\.m3u8(\?|$)/i.test(src);
  const isDash = /\.mpd(\?|$)/i.test(src);
  // A retry must not leave the previous Hls/Dash instance attached.
  try { if (S.hls) { S.hls.destroy(); S.hls = null; } } catch (e) {}
  try { if (S.dash) { S.dash.reset(); S.dash = null; } } catch (e) {}
  try {
    if (isHls) {
      if (window.Hls && Hls.isSupported()) {
        S.hls = new Hls({ maxBufferLength: 30 });
        S.hls.loadSource(src); S.hls.attachMedia(v);
        S.hls.on(Hls.Events.ERROR, (e, data) => { if (data.fatal) onVideoError(); });
      } else if (v.canPlayType('application/vnd.apple.mpegurl')) { v.src = src; }
      else {
        const ok = await ensureHls();
        if (ok && Hls.isSupported()) { S.hls = new Hls({ maxBufferLength: 30 }); S.hls.loadSource(src); S.hls.attachMedia(v); }
        else { showError(LANG === 'bn' ? 'এই ফোনে HLS (.m3u8) চালানো যাচ্ছে না।' : 'HLS (.m3u8) cannot play on this phone.'); return; }
      }
    } else if (isDash) {
      const ok = await ensureDash();
      if (!ok || !window.dashjs) { showError(LANG === 'bn' ? 'DASH প্লেয়ার লোড হয়নি — নেট চেক করে আবার চেষ্টা করুন।' : 'DASH player failed to load — check the network and try again.'); return; }
      S.dash = dashjs.MediaPlayer().create();
      S.dash.initialize(v, src, true);
      S.dash.on(dashjs.MediaPlayer.events.ERROR, () => onVideoError());
    } else {
      v.src = src;
    }
    v.style.display = '';
    $('#ytBox').classList.add('hidden');
    applyTransform();
    const pos = doResume ? resumePos(item) : 0;
    v.onloadedmetadata = () => { hideSpinner(); if (pos > 0) { try { v.currentTime = pos; } catch (e) {} } applySpeed(); v.play().catch(() => {}); };
    v.onerror = () => onVideoError();
    v.play().catch(() => {});
    startProgressLoop();
  } catch (e) { onVideoError(); }
}
function hideEmptySafe() { $('#stageMsg').classList.add('hidden'); }

function onVideoError() {
  const v = video();
  if (!S.cur || S.cur.kind === 'yt') return;
  hideSpinner();
  const code = v.error ? v.error.code : 0;
  if (S.cur.kind === 'file') {
    showError(LANG === 'bn'
      ? 'এই ফাইলটি এই ব্রাউজারে চালানো যাচ্ছে না — সম্ভবত MKV / AVI / FLV বা এমন কোনো ফরম্যাট যা ফোনের ব্রাউজার ডিকোড করতে পারে না। MP4 বা WebM ফাইল চেষ্টা করুন।'
      : 'This file cannot play in this browser — likely MKV / AVI / FLV or another format the phone browser cannot decode. Try an MP4 or WebM file.');
    return;
  }
  if (S.retry < 3) {
    S.retry++;
    toast((LANG === 'bn' ? 'আবার চেষ্টা করছি…' : 'Retrying…') + ' (' + S.retry + '/3)');
    S.retryTimer = setTimeout(() => { if (S.cur) playVideoSrc(S.cur, false); }, S.retry * 2500);
    return;
  }
  showError(LANG === 'bn'
    ? 'ভিডিওটি লোড হয়নি — লিংকটি ভুল হতে পারে, সার্ভার বন্ধ থাকতে পারে, অথবা ফরম্যাটটি সমর্থিত নয়।'
    : 'The video failed to load — the link may be wrong, the server may be down, or the format is unsupported.');
}

/* ---------- YouTube engine (official IFrame API) ---------- */
function ensureYtApi() {
  return new Promise(res => {
    if (window.YT && window.YT.Player) return res(true);
    if (window.__ytApiLoading) { const iv = setInterval(() => { if (window.YT && window.YT.Player) { clearInterval(iv); res(true); } }, 300); setTimeout(() => { clearInterval(iv); res(!!(window.YT && window.YT.Player)); }, 12000); return; }
    // v185: another loader (the main site's app.js) may already own the
    // API script — never steal its onYouTubeIframeAPIReady callback; chain
    // the previous handler, and if the script tag already exists just wait.
    if (document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      window.__ytApiLoading = true;
      const iv2 = setInterval(() => { if (window.YT && window.YT.Player) { clearInterval(iv2); res(true); } }, 300);
      setTimeout(() => { clearInterval(iv2); res(!!(window.YT && window.YT.Player)); }, 12000);
      return;
    }
    window.__ytApiLoading = true;
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { if (typeof prevReady === 'function') prevReady(); } catch (e) {} S.ytReady = true; res(true); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => res(false);
    document.head.appendChild(s);
    setTimeout(() => res(!!(window.YT && window.YT.Player)), 12000);
  });
}
async function playYouTube(item, doResume) {
  showSpinner(); hideEmptySafe();
  const ok = await ensureYtApi();
  if (!ok || !window.YT || !window.YT.Player) { showError(LANG === 'bn' ? 'YouTube প্লেয়ার লোড হয়নি — নেট চেক করে আবার চেষ্টা করুন।' : 'YouTube player failed to load — check the network and try again.', item.ytId); return; }
  if (!S.cur || S.cur.id !== item.id) return; // superseded
  $('#ytBox').classList.remove('hidden');
  video().style.display = 'none';
  const pos = doResume ? resumePos(item) : 0;
  S.ytPlayer = new YT.Player('ytBox', {
    host: 'https://www.youtube-nocookie.com',
    videoId: item.ytId,
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 1, start: pos },
    events: {
      onReady: e => { hideSpinner(); applySpeed(); },
      onStateChange: e => {
        if (e.data === YT.PlayerState.PLAYING) { hideSpinner(); startYtPoll(); }
        if (e.data === YT.PlayerState.ENDED) { saveProgress(getDuration(), getDuration()); onEnded(); }
        if (e.data === YT.PlayerState.PAUSED) saveProgress(getCurrent(), getDuration());
      },
      onError: e => {
        hideSpinner();
        const c = e.data;
        if (c === 101 || c === 150) showError(LANG === 'bn' ? 'এই ভিডিওর মালিক এমবেড (অন্য সাইটে চালানো) বন্ধ রেখেছেন, তাই এখানে চলবে না। নিচের বোতামে YouTube-এ খুলে দেখুন।' : 'The owner of this video disabled embedding, so it cannot play here. Open it on YouTube with the button below.', item.ytId);
        else if (c === 100) showError(LANG === 'bn' ? 'ভিডিওটি পাওয়া যায়নি — হয় মুছে ফেলা হয়েছে, নয়তো প্রাইভেট।' : 'Video not found — it may have been removed or made private.', item.ytId);
        else showError(LANG === 'bn' ? 'YouTube ভিডিওটি চালানো যায়নি (ত্রুটি ' + c + ')।' : 'This YouTube video failed to play (error ' + c + ').', item.ytId);
      }
    }
  });
  startYtPoll();
}
function startYtPoll() {
  clearInterval(S.ytPoll);
  S.ytPoll = setInterval(() => {
    if (!S.ytPlayer || !S.cur || S.cur.kind !== 'yt') { clearInterval(S.ytPoll); return; }
    try {
      const cur = S.ytPlayer.getCurrentTime(), dur = S.ytPlayer.getDuration();
      updateSeekUI(cur, dur);
      renderSub(cur);
      if (S.ab) loopAB(cur);
      if (isFinite(cur) && isFinite(dur) && cur > 0 && Math.floor(cur) % 5 === 0) saveProgress(cur, dur);
    } catch (e) {}
  }, 500);
}
function getCurrent() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { return S.ytPlayer.getCurrentTime() || 0; } catch (e) { return 0; } }
  return video().currentTime || 0;
}
function getDuration() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { return S.ytPlayer.getDuration() || 0; } catch (e) { return 0; } }
  return video().duration || 0;
}
function isPlaying() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { return S.ytPlayer.getPlayerState() === 1; } catch (e) { return false; } }
  return !video().paused;
}
function doPlay() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { S.ytPlayer.playVideo(); } catch (e) {} }
  else video().play().catch(() => {});
  $('#playBtn').textContent = '⏸';
}
function doPause() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { S.ytPlayer.pauseVideo(); } catch (e) {} }
  else video().pause();
  $('#playBtn').textContent = '▶';
  saveProgress(getCurrent(), getDuration());
}
function seekTo(t) {
  t = Math.max(0, t);
  const dur = getDuration();
  if (dur && t > dur) t = dur;
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { S.ytPlayer.seekTo(t, true); } catch (e) {} }
  else { try { video().currentTime = t; } catch (e) {} }
  updateSeekUI(t, dur);
}
function applySpeed() {
  const r = SPEEDS[S.speedIdx];
  $('#speedBtn').textContent = r + '×';
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { S.ytPlayer.setPlaybackRate(r); } catch (e) {} }
  else { try { video().playbackRate = r; } catch (e) {} }
}
function onEnded() { if ($('#autoNextChk').checked) playNext(); }

/* ---------- seek UI + progress ---------- */
function updateSeekUI(cur, dur) {
  $('#curTime').textContent = fmt(cur);
  $('#durTime').textContent = fmt(dur);
  if (dur > 0) $('#seek').value = (cur / dur * 100).toFixed(1);
  $('#playBtn').textContent = isPlaying() ? '⏸' : '▶';
}
let progressTimer = null;
function startProgressLoop() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    const v = video();
    if (!S.cur || S.cur.kind === 'yt' || v.paused || !isFinite(v.duration)) return;
    const cur = v.currentTime, dur = v.duration;
    updateSeekUI(cur, dur);
    renderSub(cur);
    if (S.ab) loopAB(cur);
    if (Math.floor(cur) % 5 === 0) saveProgress(cur, dur);
  }, 500);
}
function loopAB(cur) {
  if (!S.ab || S.ab.b == null) return;
  if (cur >= S.ab.b) seekTo(S.ab.a);
}

/* ---------- transform: aspect / rotate / zoom ---------- */
const ASPECTS = ['fit', 'fill', 'stretch', 'zoom'];
const ASPECT_LABEL = ['Fit', 'Fill', 'Stretch', 'Zoom'];
function applyTransform() {
  const v = video(), yb = $('#ytBox');
  const a = ASPECTS[S.aspect];
  const st = $('#stage');
  st.classList.remove('fit', 'fill', 'stretch', 'zoomed');
  if (a === 'zoom') st.classList.add('zoomed'); else st.classList.add(a);
  const tf = 'rotate(' + S.rotate + 'deg) scale(' + S.zoom + ')';
  v.style.transform = tf; yb.style.transform = tf;
  $('#aspectBtn').textContent = '⛶ ' + ASPECT_LABEL[S.aspect];
}
function setBrightness(b) {
  S.bright = Math.min(1, Math.max(0.35, b));
  video().style.filter = 'brightness(' + S.bright + ')';
  $('#brightOverlay').style.opacity = String((1 - S.bright) * 0.85);
}

/* ---------- gestures ---------- */
function bindGestures() {
  const st = $('#stage');
  let g = null, lastTap = 0, pinchD0 = 0, zoom0 = 1;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  st.addEventListener('touchstart', e => {
    if (S.locked) return;
    const t = e.touches;
    if (t.length === 2) { pinchD0 = dist(t); zoom0 = S.zoom; g = { pinch: true }; return; }
    const r = st.getBoundingClientRect();
    g = { x0: t[0].clientX, y0: t[0].clientY, t0: Date.now(), moved: false, side: (t[0].clientX - r.left) < r.width / 2 ? 'L' : 'R', startBright: S.bright, startVol: getVolume() };
  }, { passive: true });
  st.addEventListener('touchmove', e => {
    if (!g || S.locked) return;
    const t = e.touches;
    if (g.pinch && t.length === 2) {
      S.zoom = Math.min(2.5, Math.max(1, zoom0 * dist(t) / pinchD0));
      applyTransform();
      toast('Zoom ' + Math.round(S.zoom * 100) + '%');
      return;
    }
    if (t.length !== 1) return;
    const dx = t[0].clientX - g.x0, dy = t[0].clientY - g.y0;
    if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) {
      g.moved = true;
      const d = -dy / 220;
      if (g.side === 'L') { setBrightness(g.startBright + d); toast('🔆 ' + Math.round(S.bright * 100) + '%'); }
      else { setVolume(Math.min(1, Math.max(0, g.startVol + d))); toast('🔊 ' + Math.round(getVolume() * 100) + '%'); }
    }
  }, { passive: true });
  st.addEventListener('touchend', e => {
    if (!g || S.locked) { g = null; return; }
    const dt = Date.now() - g.t0;
    if (!g.moved && dt < 250 && !g.pinch) {
      const now = Date.now();
      const r = st.getBoundingClientRect();
      const x = g.x0 - r.left;
      if (now - lastTap < 320) {
        if (x < r.width / 3) { seekTo(getCurrent() - 10); toast('−10s'); }
        else if (x > r.width * 2 / 3) { seekTo(getCurrent() + 10); toast('+10s'); }
        else { isPlaying() ? doPause() : doPlay(); }
        lastTap = 0;
      } else lastTap = now;
    }
    g = null;
  }, { passive: true });
  st.addEventListener('dblclick', e => {
    if (S.locked) return;
    const r = st.getBoundingClientRect(); const x = e.clientX - r.left;
    if (x < r.width / 3) { seekTo(getCurrent() - 10); toast('−10s'); }
    else if (x > r.width * 2 / 3) { seekTo(getCurrent() + 10); toast('+10s'); }
    else { isPlaying() ? doPause() : doPlay(); }
  });
}
function getVolume() {
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { return (S.ytPlayer.getVolume() || 0) / 100; } catch (e) { return 1; } }
  return video().volume;
}
function setVolume(v) {
  v = Math.min(1, Math.max(0, v));
  if (S.cur && S.cur.kind === 'yt' && S.ytPlayer) { try { S.ytPlayer.setVolume(Math.round(v * 100)); if (v > 0) S.ytPlayer.unMute(); } catch (e) {} }
  else { video().volume = v; video().muted = v === 0; }
  $('#volSeek').value = Math.round(v * 100);
  $('#muteBtn').textContent = v === 0 ? '🔇' : '🔊';
}

/* ---------- queue ---------- */
function playNext() {
  if (!S.queue.length) return;
  const item = S.queue.shift(); saveLib(); renderAll();
  playItem(item);
}
function playPrev() { /* queue has no history stack; restart current */ seekTo(0); }

/* ---------- subtitles ---------- */
function parseTs(s) {
  const m = s.trim().match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/);
  if (!m) return null;
  return (+m[1] || 0) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000;
}
function parseSubs(text, kind) {
  const cues = [];
  if (kind === 'ass') {
    for (const line of text.split(/\r?\n/)) {
      if (!line.startsWith('Dialogue:')) continue;
      const parts = line.slice(9).split(',');
      if (parts.length < 10) continue;
      const st = parseTs(parts[1]), en = parseTs(parts[2]);
      if (st == null || en == null) continue;
      const txt = parts.slice(9).join(',').replace(/\{[^}]*\}/g, '').replace(/\\N/g, '\n').trim();
      if (txt) cues.push({ st, en, txt });
    }
    return cues;
  }
  const clean = text.replace(/^\uFEFF/, '').replace(/^WEBVTT[^\n]*\n/, '');
  for (const block of clean.split(/\r?\n\r?\n/)) {
    const lines = block.split(/\r?\n/).filter(Boolean);
    if (!lines.length) continue;
    const ti = lines.findIndex(l => l.includes('-->'));
    if (ti < 0) continue;
    const [a, b] = lines[ti].split('-->');
    const st = parseTs(a), en = parseTs(b);
    if (st == null || en == null) continue;
    const txt = lines.slice(ti + 1).join('\n').replace(/<[^>]*>/g, '').trim();
    if (txt) cues.push({ st, en, txt });
  }
  return cues.sort((x, y) => x.st - y.st);
}
function renderSub(cur) {
  const ov = $('#subOverlay');
  if (!S.subs.length) { ov.classList.add('hidden'); return; }
  const t = cur + S.subDelay;
  const cue = S.subs.find(c => t >= c.st && t <= c.en);
  if (cue) { $('#subText').textContent = cue.txt; $('#subText').style.whiteSpace = 'pre-line'; ov.classList.remove('hidden'); }
  else ov.classList.add('hidden');
}

/* ---------- audio studio (Web Audio — file/direct/HLS only) ---------- */
const EQ_FREQS = [60, 230, 910, 3600, 14000];
const EQ_PRESETS = {
  Normal: [0, 0, 0, 0, 0], Bass: [7, 5, 0, -2, -4], Treble: [-4, -2, 0, 3, 6],
  Vocal: [-3, -1, 4, 5, 2], Movie: [4, 3, 0, 2, 4], Music: [3, 2, 1, 2, 3]
};
let eqPreset = 'Normal';
function buildAudioGraph() {
  const v = video();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  const ctx = new AC();
  const src = ctx.createMediaElementSource(v);
  let node = src;
  const filters = EQ_FREQS.map((f, i) => {
    const bi = ctx.createBiquadFilter();
    bi.type = i === 0 ? 'lowshelf' : i === 4 ? 'highshelf' : 'peaking';
    bi.frequency.value = f; bi.Q.value = 1; bi.gain.value = 0;
    node.connect(bi); node = bi;
    return bi;
  });
  const master = ctx.createGain(); master.gain.value = 1;
  const delay = ctx.createDelay(1.0); delay.delayTime.value = 0;
  node.connect(master); master.connect(delay); delay.connect(ctx.destination);
  S.audio = { ctx, filters, master, delay };
  return true;
}
function applyEq() {
  if (!S.audio) return;
  const p = EQ_PRESETS[eqPreset] || EQ_PRESETS.Normal;
  const bass = +$('#bassBoost').value;
  S.audio.filters.forEach((f, i) => { f.gain.value = p[i] + (i === 0 ? bass : 0); });
  S.audio.master.gain.value = +$('#volBoost').value / 100;
  S.audio.delay.delayTime.value = +$('#audioDelay').value / 1000;
  if (S.audio.ctx.state === 'suspended') S.audio.ctx.resume().catch(() => {});
}
function setEqEnabled(on) {
  if (on && S.cur && S.cur.kind === 'yt') { toast(LANG === 'bn' ? 'YouTube ভিডিওতে EQ কাজ করে না।' : 'EQ does not work on YouTube videos.'); return; }
  if (on && !S.cur) { toast(LANG === 'bn' ? 'আগে একটি ভিডিও চালান।' : 'Play a video first.'); return; }
  if (on) {
    if (!S.audio && !buildAudioGraph()) { toast(LANG === 'bn' ? 'এই ব্রাউজারে অডিও প্রসেসিং সমর্থিত নয়।' : 'Audio processing is not supported in this browser.'); return; }
    S.eqOn = true; applyEq();
  } else {
    S.eqOn = false;
    if (S.audio) { S.audio.filters.forEach(f => { f.gain.value = 0; }); S.audio.master.gain.value = 1; S.audio.delay.delayTime.value = 0; }
    // The element stays routed through Web Audio; reload the source so a
    // CORS-blocked stream gets its normal audio path back.
    if (S.cur && S.cur.kind !== 'yt') { const pos = getCurrent(), dur = getDuration(); saveProgress(pos, dur); playItem(S.cur); seekTo(pos); }
  }
  $('#eqEnable').textContent = S.eqOn ? T('eqOn') : T('eqOff');
  $('#eqEnable').classList.toggle('on', S.eqOn);
}
function buildEqUI() {
  const wrap = $('#eqBands'); wrap.innerHTML = '';
  EQ_FREQS.forEach((f, i) => {
    const d = document.createElement('div'); d.className = 'eq-band';
    const inp = document.createElement('input'); inp.type = 'range'; inp.min = -12; inp.max = 12; inp.step = 1; inp.value = 0; inp.id = 'eq' + i;
    inp.setAttribute('aria-label', f + ' Hz');
    const val = document.createElement('span'); val.className = 'val'; val.id = 'eqv' + i; val.textContent = '0 dB';
    const lab = document.createElement('label'); lab.textContent = f >= 1000 ? (f / 1000) + 'k' : f;
    inp.addEventListener('input', () => {
      val.textContent = (inp.value > 0 ? '+' : '') + inp.value + ' dB';
      if (S.audio && S.eqOn) { S.audio.filters[i].gain.value = +inp.value + (i === 0 ? +$('#bassBoost').value : 0); }
      eqPreset = 'Custom';
    });
    d.append(inp, val, lab); wrap.append(d);
  });
  const pw = $('#eqPresets'); pw.innerHTML = '';
  Object.keys(EQ_PRESETS).forEach(name => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mini'; b.textContent = name;
    b.addEventListener('click', () => {
      eqPreset = name;
      const p = EQ_PRESETS[name];
      p.forEach((g, i) => { const inp = $('#eq' + i); if (inp) inp.value = g; const vv = $('#eqv' + i); if (vv) vv.textContent = (g > 0 ? '+' : '') + g + ' dB'; });
      if (S.audio && S.eqOn) applyEq();
    });
    pw.append(b);
  });
}

/* ---------- library rendering ---------- */
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function itemRow(item, opts) {
  opts = opts || {};
  const row = el('div', 'item');
  if (item.thumb) { const im = el('img', 'thumb'); im.src = item.thumb; im.alt = ''; im.referrerPolicy = 'no-referrer'; row.append(im); }
  const meta = el('div', 'meta');
  meta.append(el('div', 'nm', item.title || 'Video'));
  const sub = (item.kind === 'yt' ? 'YouTube' : item.kind === 'file' ? (LANG === 'bn' ? 'ফোনের ফাইল' : 'Phone file') : (item.src || '')) + (opts.extra ? ' · ' + opts.extra : '');
  meta.append(el('div', 'sb', sub));
  if (opts.progress != null && opts.dur) {
    const pl = el('div', 'progress-line'); const bar = el('i'); bar.style.width = Math.round(opts.progress / opts.dur * 100) + '%'; pl.append(bar); meta.append(pl);
  }
  row.append(meta);
  const acts = el('div', 'acts');
  const play = el('button', 'mini gold', '▶'); play.type = 'button';
  play.addEventListener('click', () => playItem(item));
  acts.append(play);
  if (opts.queue !== false) {
    const q = el('button', 'mini', '+Q'); q.type = 'button'; q.title = 'Add to queue';
    q.addEventListener('click', () => { S.queue.push(item); saveLib(); renderAll(); toast(LANG === 'bn' ? 'কিউতে যোগ হয়েছে' : 'Added to queue'); });
    acts.append(q);
  }
  const fav = el('button', 'mini', S.favs.includes(item.id) ? '♥' : '♡'); fav.type = 'button';
  fav.addEventListener('click', () => { toggleFav(item); });
  acts.append(fav);
  if (opts.addToPl !== false) {
    const ap = el('button', 'mini', '＋'); ap.type = 'button'; ap.title = 'Add to playlist';
    ap.addEventListener('click', () => { addToPlaylist(item); });
    acts.append(ap);
  }
  if (opts.onRemove) {
    const rm = el('button', 'mini', '✕'); rm.type = 'button';
    rm.addEventListener('click', opts.onRemove);
    acts.append(rm);
  }
  row.append(acts);
  return row;
}
function toggleFav(item) {
  if (S.favs.includes(item.id)) { S.favs = S.favs.filter(x => x !== item.id); delete S.favItems[item.id]; }
  else { S.favs.push(item.id); S.favItems[item.id] = item; rememberItem(item); }
  saveLib(); renderAll();
}
function addToPlaylist(item) {
  if (!S.playlists.length) S.playlists.push({ name: LANG === 'bn' ? 'আমার প্লেলিস্ট' : 'My playlist', items: [] });
  const pl = S.playlists[S.playlists.length - 1];
  if (!pl.items.includes(item.id)) pl.items.push(item.id);
  rememberItem(item); saveLib(); renderAll();
  toast((LANG === 'bn' ? 'প্লেলিস্টে যোগ হয়েছে: ' : 'Added to playlist: ') + pl.name);
}
function renderList(container, items, emptyKey, optsFn) {
  const c = $(container); c.innerHTML = '';
  if (!items.length) { c.append(el('p', 'empty-note', T(emptyKey))); return; }
  items.forEach(it => c.append(itemRow(it, optsFn ? optsFn(it) : {})));
}
function renderAll() {
  const cw = Object.entries(S.cont).sort((a, b) => b[1].at - a[1].at).map(([id, c]) => ({ id, kind: c.kind, src: c.src, ytId: c.ytId, title: c.title, thumb: c.thumb, _pos: c.pos, _dur: c.dur }));
  renderList('#cwList', cw.slice(0, 12), 'emptyCw', it => ({ progress: it._pos, dur: it._dur, extra: fmt(it._pos) + ' / ' + fmt(it._dur), onRemove: () => { delete S.cont[it.id]; saveLib(); renderAll(); } }));
  renderList('#favList', S.favs.map(id => S.favItems[id] || S.items[id]).filter(Boolean).slice(0, 12), 'emptyFav', () => ({}));
  renderList('#histList', S.history.slice(0, 20), 'emptyHist', it => ({ onRemove: () => { S.history = S.history.filter(x => x.id !== it.id); saveLib(); renderAll(); } }));
  const plC = $('#plList'); plC.innerHTML = '';
  if (!S.playlists.length) { plC.append(el('p', 'empty-note', T('emptyPl'))); }
  S.playlists.forEach((pl, idx) => {
    const row = el('div', 'item');
    const meta = el('div', 'meta');
    meta.append(el('div', 'nm', '📁 ' + pl.name));
    meta.append(el('div', 'sb', pl.items.length + (LANG === 'bn' ? 'টি ভিডিও' : ' videos')));
    row.append(meta);
    const acts = el('div', 'acts');
    const play = el('button', 'mini gold', '▶'); play.type = 'button';
    play.addEventListener('click', () => {
      const items = pl.items.map(id => S.items[id]).filter(Boolean);
      if (!items.length) return;
      S.queue = items.slice(1); saveLib(); playItem(items[0]);
    });
    const rm = el('button', 'mini', '✕'); rm.type = 'button';
    rm.addEventListener('click', () => { S.playlists.splice(idx, 1); saveLib(); renderAll(); });
    acts.append(play, rm); row.append(acts); plC.append(row);
  });
  const qC = $('#queueList'); qC.innerHTML = '';
  if (!S.queue.length) { qC.append(el('p', 'empty-note', T('emptyQueue'))); }
  S.queue.forEach((it, idx) => {
    qC.append(itemRow(it, { queue: false, onRemove: () => { S.queue.splice(idx, 1); saveLib(); renderAll(); } }));
  });
}

/* ---------- M3U ---------- */
function parseM3U(text) {
  const lines = text.split(/\r?\n/); const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l.startsWith('#EXTINF')) continue;
    const name = (l.split(',').pop() || '').trim() || 'Channel';
    const gm = l.match(/group-title="([^"]*)"/);
    let url = '';
    for (let j = i + 1; j < lines.length; j++) {
      const u = lines[j].trim();
      if (!u) continue;
      if (u.startsWith('#')) continue;
      url = u; break;
    }
    if (url) out.push({ id: 'm3u:' + hash(url), kind: 'url', src: url, title: name, group: gm ? gm[1] : '', thumb: '' });
  }
  return out;
}
function importM3U(text) {
  const items = parseM3U(text);
  if (!items.length) { toast(LANG === 'bn' ? 'কোনো চ্যানেল পাওয়া যায়নি — M3U ফরম্যাট চেক করুন।' : 'No channels found — check the M3U format.'); return; }
  items.forEach(rememberItem);
  S.queue = items; saveLib(); renderAll(); showPane('queue');
  toast(items.length + (LANG === 'bn' ? 'টি চ্যানেল কিউতে যোগ হয়েছে' : ' channels added to queue'));
  playItem(items[0]);
}

/* ---------- screenshot / PiP / fullscreen / sleep / lock ---------- */
function takeScreenshot() {
  const v = video();
  if (!S.cur || S.cur.kind === 'yt') { toast(LANG === 'bn' ? 'YouTube ভিডিওর স্ক্রিনশট নেওয়া যায় না।' : 'Screenshots are not available for YouTube videos.'); return; }
  if (!v.videoWidth) { toast(LANG === 'bn' ? 'এখনো ভিডিও লোড হয়নি।' : 'Video is not loaded yet.'); return; }
  try {
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    c.toBlob(b => {
      if (!b) throw new Error('empty');
      const a = document.createElement('a'); a.href = URL.createObjectURL(b);
      a.download = 'screenshot-' + Date.now() + '.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast(LANG === 'bn' ? 'স্ক্রিনশট সংরক্ষিত হয়েছে' : 'Screenshot saved');
    }, 'image/png');
  } catch (e) {
    toast(LANG === 'bn' ? 'এই ভিডিওর স্ক্রিনশট নেওয়া যাচ্ছে না (সার্ভারের সীমা)।' : 'Screenshot is blocked for this video (server restriction).');
  }
}
async function togglePip() {
  const v = video();
  if (!S.cur || S.cur.kind === 'yt' || !document.pictureInPictureEnabled) { toast(LANG === 'bn' ? 'এই ভিডিওতে PiP চলবে না।' : 'Picture-in-picture is not available for this video.'); return; }
  try {
    if (document.pictureInPictureElement) await document.exitPictureInPicture();
    else await v.requestPictureInPicture();
  } catch (e) { toast(LANG === 'bn' ? 'PiP চালু করা যায়নি।' : 'Could not start picture-in-picture.'); }
}
function toggleFullscreen() {
  const st = $('#stage');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else st.requestFullscreen().catch(() => {});
}
const SLEEP_STEPS = [0, 15, 30, 60, 90];
function setSleep(mins) {
  clearTimeout(S.sleepTimer); S.sleepTimer = null; S.sleepUntil = 0;
  if (mins > 0) {
    S.sleepUntil = Date.now() + mins * 60000;
    S.sleepTimer = setTimeout(() => { doPause(); toast(LANG === 'bn' ? 'স্লিপ টাইমার: ভিডিও থামানো হয়েছে।' : 'Sleep timer: video paused.'); }, mins * 60000);
    toast((LANG === 'bn' ? 'স্লিপ টাইমার: ' : 'Sleep timer: ') + mins + ' min');
  }
  $('#sleepBtn').textContent = mins ? '😴' + mins : '😴';
  $('#sleepSelect').value = String(mins);
}
function setLocked(on) {
  S.locked = on;
  $('#lockOverlay').classList.toggle('hidden', !on);
  $('#controls').style.opacity = on ? '0.35' : '';
  $('#controls').style.pointerEvents = on ? 'none' : '';
}

/* ---------- sources ---------- */
async function updateYtTitle(item) {
  try {
    const r = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + item.ytId) + '&format=json');
    if (!r.ok) return;
    const j = await r.json();
    if (j && j.title && S.cur && S.cur.id === item.id) {
      item.title = j.title; S.cur.title = j.title;
      setNowPlaying(item); recordHistory(item); renderAll();
    }
  } catch (e) {}
}
function playYtInput() {
  const val = $('#ytInput').value.trim();
  const id = extractYtId(val);
  if (!id) { toast(LANG === 'bn' ? 'সঠিক YouTube লিংক দিন।' : 'Enter a valid YouTube link.'); return; }
  const item = { id: 'yt:' + id, kind: 'yt', ytId: id, src: 'https://www.youtube.com/watch?v=' + id, title: 'YouTube • ' + id, thumb: ytThumb(id) };
  if (playItem(item)) return; // v180: handed off to the main player
  updateYtTitle(item);
}
function playUrlInput() {
  const val = $('#urlInput').value.trim();
  if (!val) return;
  const id = extractYtId(val);
  if (id) { $('#ytInput').value = val; playYtInput(); return; }
  if (!/^https?:\/\//i.test(val)) { toast(LANG === 'bn' ? 'সঠিক লিংক দিন (https://…)।' : 'Enter a valid link (https://…).'); return; }
  const name = decodeURIComponent(val.split('/').pop().split('?')[0] || val);
  playItem({ id: 'url:' + hash(val), kind: 'url', src: val, title: name, thumb: '' });
}
function readFile(file, asText) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; if (asText) r.readAsText(file); else r.readAsDataURL(file); });
}

/* ---------- controls binding ---------- */
function bindControls() {
  $('#playBtn').addEventListener('click', () => { if (!S.cur) return; isPlaying() ? doPause() : doPlay(); });
  $('#back10').addEventListener('click', () => seekTo(getCurrent() - 10));
  $('#fwd10').addEventListener('click', () => seekTo(getCurrent() + 10));
  $('#prevBtn').addEventListener('click', () => playPrev());
  $('#nextBtn').addEventListener('click', () => playNext());
  $('#speedBtn').addEventListener('click', () => { S.speedIdx = (S.speedIdx + 1) % SPEEDS.length; applySpeed(); });
  $('#muteBtn').addEventListener('click', () => { if (getVolume() > 0) { S._lastVol = getVolume(); setVolume(0); } else setVolume(S._lastVol || 1); });
  $('#volSeek').addEventListener('input', e => setVolume(e.target.value / 100));
  $('#seek').addEventListener('input', e => { const d = getDuration(); if (d > 0) $('#curTime').textContent = fmt(e.target.value / 100 * d); });
  $('#seek').addEventListener('change', e => { const d = getDuration(); if (d > 0) seekTo(e.target.value / 100 * d); });
  $('#abBtn').addEventListener('click', () => {
    const cur = getCurrent();
    if (!S.ab) { S.ab = { a: cur, b: null }; $('#abBtn').classList.add('on'); toast('A ✓ ' + fmt(cur)); }
    else if (S.ab.b == null) { if (cur <= S.ab.a) { toast(LANG === 'bn' ? 'B পয়েন্ট A-র পরে হতে হবে।' : 'Point B must be after A.'); return; } S.ab.b = cur; toast('A-B ✓ ' + fmt(S.ab.a) + ' → ' + fmt(cur)); }
    else { S.ab = null; $('#abBtn').classList.remove('on'); toast('A-B ' + (LANG === 'bn' ? 'বন্ধ' : 'off')); }
  });
  $('#frameBtn').addEventListener('click', () => { doPause(); seekTo(getCurrent() + 1 / 30); });
  $('#aspectBtn').addEventListener('click', () => { S.aspect = (S.aspect + 1) % ASPECTS.length; applyTransform(); });
  $('#rotateBtn').addEventListener('click', () => { S.rotate = (S.rotate + 90) % 360; applyTransform(); });
  $('#shotBtn').addEventListener('click', takeScreenshot);
  $('#pipBtn').addEventListener('click', togglePip);
  $('#fsBtn').addEventListener('click', toggleFullscreen);
  $('#sleepBtn').addEventListener('click', () => {
    const i = SLEEP_STEPS.indexOf(S.sleepUntil ? Math.round((S.sleepUntil - Date.now()) / 60000) : 0);
    setSleep(SLEEP_STEPS[(i + 1) % SLEEP_STEPS.length]);
  });
  $('#lockBtn').addEventListener('click', () => setLocked(true));
  $('#unlockBtn').addEventListener('click', () => setLocked(false));
  $('#errorDismiss').addEventListener('click', hideError);
  const v = video();
  v.addEventListener('playing', () => { hideSpinner(); $('#playBtn').textContent = '⏸'; });
  v.addEventListener('pause', () => { $('#playBtn').textContent = '▶'; saveProgress(v.currentTime, v.duration); });
  v.addEventListener('ended', () => { saveProgress(v.duration, v.duration); onEnded(); });
  v.addEventListener('waiting', () => { if (S.cur && S.cur.kind !== 'yt' && !v.ended) showSpinner(); });
  window.addEventListener('beforeunload', () => saveProgress(getCurrent(), getDuration()));
}

/* ---------- sources binding ---------- */
function bindSources() {
  $('#ytPlay').addEventListener('click', playYtInput);
  $('#ytInput').addEventListener('keydown', e => { if (e.key === 'Enter') playYtInput(); });
  $('#urlPlay').addEventListener('click', playUrlInput);
  $('#urlInput').addEventListener('keydown', e => { if (e.key === 'Enter') playUrlInput(); });
  $('#fileBtn').addEventListener('click', () => $('#fileInput').click());
  $('#fileInput').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    if (/\.m3u8?$/i.test(f.name)) { importM3U(await readFile(f, true)); return; }
    const url = URL.createObjectURL(f);
    playItem({ id: 'file:' + f.name + ':' + f.size, kind: 'file', src: url, title: f.name, thumb: '' });
  });
  $('#m3uBtn').addEventListener('click', () => $('#m3uFile').click());
  $('#m3uFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    importM3U(await readFile(f, true));
  });
  $('#m3uImport').addEventListener('click', () => importM3U($('#m3uText').value));
  $('#sampleBtn').addEventListener('click', () => playItem(SAMPLE));
  $('#stageSampleBtn').addEventListener('click', () => playItem(SAMPLE));
  $('#queueClear').addEventListener('click', () => { S.queue = []; saveLib(); renderAll(); });
  $('#plCreate').addEventListener('click', () => {
    const name = $('#plName').value.trim() || (LANG === 'bn' ? 'আমার প্লেলিস্ট' : 'My playlist');
    S.playlists.push({ name, items: [] }); saveLib(); renderAll(); $('#plName').value = '';
  });
  $('#subBtn').addEventListener('click', () => $('#subFile').click());
  $('#subFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    const kind = /\.ass$/i.test(f.name) ? 'ass' : /\.vtt$/i.test(f.name) ? 'vtt' : 'srt';
    S.subs = parseSubs(await readFile(f, true), kind);
    $('#subStatus').textContent = S.subs.length
      ? (LANG === 'bn' ? 'সাবটাইটেল লোড হয়েছে: ' : 'Subtitles loaded: ') + f.name + ' (' + S.subs.length + ')'
      : (LANG === 'bn' ? 'সাবটাইটেল পাওয়া যায়নি — ফাইলটি চেক করুন।' : 'No subtitles found — check the file.');
    toast(S.subs.length + (LANG === 'bn' ? 'টি সাবটাইটেল লাইন' : ' subtitle lines'));
  });
  $('#subOff').addEventListener('click', () => { S.subs = []; renderSub(0); $('#subStatus').textContent = T('noSubLoaded'); });
  $('#subDelay').addEventListener('input', e => { S.subDelay = +e.target.value; $('#subDelayVal').textContent = (+e.target.value).toFixed(1) + 's'; });
  $('#subSize').addEventListener('input', e => { $('#subText').style.fontSize = e.target.value + 'px'; $('#subSizeVal').textContent = e.target.value + 'px'; });
  $('#eqEnable').addEventListener('click', () => setEqEnabled(!S.eqOn));
  $('#bassBoost').addEventListener('input', e => { $('#bassBoostVal').textContent = '+' + e.target.value + ' dB'; if (S.audio && S.eqOn) applyEq(); });
  $('#volBoost').addEventListener('input', e => { $('#volBoostVal').textContent = e.target.value + '%'; if (S.audio && S.eqOn) applyEq(); });
  $('#audioDelay').addEventListener('input', e => { $('#audioDelayVal').textContent = e.target.value + ' ms'; if (S.audio && S.eqOn) applyEq(); });
  $('#sleepSelect').addEventListener('change', e => setSleep(+e.target.value));
  const autoNext = store.get('autoNext', true);
  $('#autoNextChk').checked = autoNext;
  $('#autoNextChk').addEventListener('change', e => store.set('autoNext', e.target.checked));
  $('#exportData').addEventListener('click', () => {
    const data = { history: S.history, cont: S.cont, favs: S.favs, favItems: S.favItems, playlists: S.playlists, items: S.items, queue: S.queue };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'player-backup.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  $('#importData').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    try {
      const j = JSON.parse(await readFile(f, true));
      ['history', 'cont', 'favs', 'favItems', 'playlists', 'items', 'queue'].forEach(k => { if (j[k] !== undefined) S[k] = j[k]; });
      saveLib(); renderAll();
      toast(LANG === 'bn' ? 'ব্যাকআপ ফেরানো হয়েছে।' : 'Backup restored.');
    } catch (err) { toast(LANG === 'bn' ? 'ব্যাকআপ ফাইলটি পড়া যায়নি।' : 'Could not read the backup file.'); }
  });
  $('#clearData').addEventListener('click', () => {
    if (!confirm(LANG === 'bn' ? 'প্লেয়ারের লাইব্রেরি ও হিস্ট্রি মুছে ফেলবেন?' : 'Erase the player library and history?')) return;
    Object.keys(localStorage).filter(k => k.startsWith('uvp_')).forEach(k => localStorage.removeItem(k));
    location.reload();
  });
}

/* ---------- v185 embedded finder (index.html #finderModal) ---------- */
function openFinder() {
  const fm = document.getElementById('finderModal'); if (!fm) return;
  // Language may have changed in the main site's settings since load.
  try { const s = JSON.parse(localStorage.getItem('cg_settings') || '{}'); if (s && (s.lang === 'bn' || s.lang === 'en')) LANG = s.lang; } catch (e) {}
  applyI18n(); renderAll();
  if (window.showModal) window.showModal('finderModal'); else fm.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeFinder() {
  const fm = document.getElementById('finderModal'); if (!fm || fm.hidden) return;
  try { stopAll(); } catch (e) {}
  fm.hidden = true;
  const pm = document.getElementById('playerModal');
  if (!pm || pm.hidden) document.body.style.overflow = '';
}

/* ---------- init ---------- */
function init() {
  applyI18n();
  applyTheme(store.get('theme', 'gold'));
  $$('#themeDots .dot').forEach(d => d.addEventListener('click', () => applyTheme(d.dataset.theme)));
  $$('#paneTabs .tab-btn').forEach(b => b.addEventListener('click', () => showPane(b.dataset.pane)));
  buildEqUI();
  bindControls();
  bindSources();
  bindGestures();
  setBrightness(1);
  renderAll();
  // v185 embedded finder wiring (index.html only — standalone has no #finderModal).
  const fm = document.getElementById('finderModal');
  if (fm) {
    const fb = document.getElementById('finderBtn');
    if (fb) fb.addEventListener('click', openFinder);
    // Any path that hides the modal (✕, backdrop, main-player handoff)
    // must stop finder playback and restore scrolling — unless the main
    // player is open, which owns the scroll lock then.
    new MutationObserver(() => {
      if (fm.hidden) {
        try { stopAll(); } catch (e) {}
        const pm = document.getElementById('playerModal');
        if (!pm || pm.hidden) document.body.style.overflow = '';
      }
    }).observe(fm, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const pm = document.getElementById('playerModal');
      if (!fm.hidden && (!pm || pm.hidden)) closeFinder();
    });
  }
  if (fm) return; // v185: no query-param autoplay into a hidden modal
  const q = new URLSearchParams(location.search);
  const yt = q.get('yt') || q.get('v');
  const url = q.get('url');
  if (yt) { const id = extractYtId(yt); if (id) { const item = { id: 'yt:' + id, kind: 'yt', ytId: id, src: 'https://www.youtube.com/watch?v=' + id, title: 'YouTube • ' + id, thumb: ytThumb(id) }; playItem(item); updateYtTitle(item); } }
  else if (url) { $('#urlInput').value = url; playUrlInput(); }
  else if (q.get('sample')) playItem(SAMPLE);
}
document.addEventListener('DOMContentLoaded', init);

})();
