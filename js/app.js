/* ============================================================================
   Movieghar — standalone build (static hosting / GitHub Pages)
   Pure static: no server, no build step. Library + settings live in the
   visitor's own browser (localStorage / IndexedDB).
   SECURITY: no eval, no innerHTML with data (textContent/createElement only),
   video URLs allowlisted, PIN stored only as PBKDF2 hash.
   Content: only free / public-domain / authorized providers. No piracy.
   ============================================================================ */
'use strict';

/* v155: the app's own version (shown in Site Status; bump on every release). */
const APP_VERSION = 'v505'; /* NBC_REFRESH_V505 */ /* NBC_REFRESH_V504 */ /* REMO_REFRESH_V497 */ /* NBC_SSS_REFRESH_V495 */ /* BUGFIX_ROUND2_V492 */ /* LAND_ALL_BUNDLES_V488 REVERT_ORIGINAL_LOOK_V487 */ /* RESTYLE_MIDNIGHT_V486 */ /* PREMIUM_EVERYTHING_V484 */ /* RECHECK_103_V483 FINISH_MASTER_V482 EPG_OFFICIAL_V482 SCREEN_LOCK_FINISH_V482 */ /* SEO_SHARE_FEED_SPLIT_V480 SSS_REFRESH_V479 */ /* MADANI_REFRESH_V477 RTV_REFRESH_V475 STAGE6_MOBILE_PERF_V473 STAGE5_IMPORTER_V472 /* STAGE2_CACHE_UPDATE_V470 NBC_REFRESH_V469 EPISODE_COUNT_V467 RECHECK_103_V466 LIVE_REFRESH_V464 TSPORTS_DEAD_ID_REMOVE_V461 SPORTS_SWITCH_FIX_V460 NBC_REFRESH_V459 NBC_REFRESH_V454 RECHECK_103_V448 NBC_REFRESH_V447 ROADMAP_PHASE910_V439 ROADMAP_PHASE78_V438 ROADMAP_PHASE56_V437 ROADMAP_AZ_PHASE12_V435 LOAD_FIX_V434 AZ_TEACH_ALL_V433 AI_FAILOVER_V432 SITE_STRONG_V431 BUG_AI_MISTRAL_V431 LINK_ALIVE_V431 PLAYER_FROZEN_V431 FREE_AI_BRAIN4_V430 THREE_AI_STRONG_V430 FREE_AI_BRAIN3_V429 ALL_AI_SAME_RULES_V429 FREE_AI_BRAIN2_V427 FREE_AI_BRAIN_V426 FREE_AI_UPGRADE_V425 CHANNEL_ONE_V424 EKATTOR_REFRESH_V423 ADULT_HUNT_V422 DEAD_AUDIT_ALL_KINDS_V421 SSS_REFRESH_V420 RECHECK_103_V419 DESH_TV_REFRESH_V419 BBC_GEO_ARIRANG_V417 RECHECK_103_V416 PLAYER_ALWAYS_UPDATE_V414 PLAYBACK_NO_SPIN_V413 NBC_REFRESH_V412 BUGFIX_SCAN_V411 OWNER_DELETE_OBVIOUS_V409 DUPLICATE_WARNING_V409 SSS_REFRESH_V408 OWNER_PAGE_LINK_NAME_FIX_V407 SUBTITLE_BELOW_WHITE_V407 OWNER_PAGE_LINK_V406 OWNER_ANY_SITE_LINK_V405 DOWNLOADABLE_ORIGINAL_V404 BUGFIX_SCAN_V403 INSTALL_ABOVE_CLEAN_V396 RESTORE_DUB_COLLECTIONS_V402 REMOVE_CHARGE_SINGULARITY_V401 SMART_CHIPS_REMOVE_V400 TOP_ACTORS_DEDUP_V399 TV_INTERFACE_V398 SEARCH_SUGGEST_V397 DESKTOP_CLEAR_SEARCH_V395 DUB_SEARCH_CHIPS_V394 STICKY_TABS_V393 MASTER_PLAN_STAGE30_V392 MASTER_PLAN_STAGE29_V391 MASTER_PLAN_STAGE28_V390 MASTER_PLAN_STAGE27_V389 MASTER_PLAN_STAGE26_V388 MASTER_PLAN_STAGE25_V387 MASTER_PLAN_STAGE24_V386 MASTER_PLAN_STAGE23_V385 MASTER_PLAN_STAGE22_V384 MASTER_PLAN_STAGE21_V383 MASTER_PLAN_STAGE20_V382 MASTER_PLAN_STAGE19_V381 MASTER_PLAN_STAGE18_V380 MASTER_PLAN_STAGE17_V379 MASTER_PLAN_STAGE16_V378 MASTER_PLAN_STAGE15_V377 MASTER_PLAN_STAGE14_V376 MASTER_PLAN_STAGE13_V375 MASTER_PLAN_STAGE12_V374 MASTER_PLAN_STAGE11_V373 MASTER_PLAN_STAGE10_V372 MASTER_PLAN_STAGE9_V371 MASTER_PLAN_STAGE8_V370 MASTER_PLAN_STAGE7_V369 MASTER_PLAN_STAGE6_V368 MASTER_PLAN_STAGE5_V367 MASTER_PLAN_STAGE4_V366 MASTER_PLAN_STAGE3_V365 MASTER_PLAN_STAGE2_V364 MASTER_PLAN_STAGE1_V363 DEAD_LINK_AUTO_RESTORE_V360 OWNER_DETAILS_BACKFILL_V360 OWNER_AUTOFILL_V359 RECENTLY_ALL_NEW_V358 NBC_REFRESH_V357 DEAD_VOD_REPLACE_V356 CHANNELI_REFRESH_V355 RECHECK_103_V354 COMPLAINT_FIX_V349 NBC_REFRESH_V348 PERF_SMOOTH_V347 CHATGPT_ANY_AI_V346 RECHECK_103_V345 OWNER_ANY_AI_RULE_V340 AI_IMPORT_V339 OWNER_ADD_ANYTHING_V338 SUBTITLE_BELOW_PICTURE_V337 SUBTITLE_HIGHER_V336 SUBTITLE_BLACK_V335 NBC_REFRESH_V334 ALL_EPISODES_COMPLETE_V333 LIVE_FIX_V331 ADULT_PLAY_FIX_V330 ADULT_NEW_FIRST_V329 ADULT_LEGAL_SOURCES_V328 SSS_REFRESH_V327 NBC_REFRESH_V326 PROBLEM_FIX_V325 LIVE_TV_ONLY_V324 PERF_DEEP_V323 PERF_NO_HANG_V322 DOWNLOAD_QUALITY_V321 BACK_HISTORY_V320 TRENDING_LAYOUT_V318 */

/* Supabase Admin authentication. Publishable keys are designed for browser use;
   authorization is enforced by the is_movieghar_admin() database function. */
const MG_SUPABASE_URL = 'https://kcksyvjmngrozamjnrha.supabase.co';
const MG_SUPABASE_KEY = 'sb_publishable_Igu26XXdX1b_tTMBLu-oFA_Epqm2_LH';
let mgSupabaseClient = null;
let mgSupabaseLoading = null;
/* PERF_SMOOTH_V347: Supabase (~100KB+) is admin/cloud-only. It used to be a
   render-blocking <script> in <head> for every visitor; now it loads lazily
   the first time admin/cloud code actually needs it. */
async function mgSupabase() {
  if (mgSupabaseClient) return mgSupabaseClient;
  if (!window.supabase || !window.supabase.createClient) {
    if (!mgSupabaseLoading) mgSupabaseLoading = new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      sc.async = true; sc.onload = resolve; sc.onerror = () => reject(new Error('Supabase library did not load. Refresh and try again.'));
      document.head.appendChild(sc);
    });
    await mgSupabaseLoading;
  }
  if (!window.supabase || !window.supabase.createClient) throw new Error('Supabase library did not load. Refresh and try again.');
  mgSupabaseClient = window.supabase.createClient(MG_SUPABASE_URL, MG_SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  return mgSupabaseClient;
}
async function mgRequireAdmin() {
  const client = await mgSupabase();
  const { data: { session }, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return false;
  const { data, error } = await client.rpc('is_movieghar_admin');
  if (error) throw error;
  if (data !== true) {
    await client.auth.signOut();
    throw new Error('এই অ্যাকাউন্টটি Movieghar Admin হিসেবে অনুমোদিত নয়।');
  }
  return true;
}
/* Supabase-backed owner catalog. Public visitors can read published titles;
   only the authenticated Movieghar admin can write through RLS policies. */
async function mgCloudLoadTitles() {
  try {
    /* BUGFIX_ROUND2_V492: direct REST with the publishable key sent as
       apikey + Authorization headers. The supabase-js client build in
       use sent no apikey for anonymous visitors, so every load 401'd
       ("No API key found in request") and cloud titles never arrived.
       Publishable key is frontend-by-design; RLS still guards writes.
       Bonus: visitors no longer download supabase-js for this. */
    const data = [];
    for (let from = 0; ; from += 500) {
      /* Only owner-added titles: the table also holds ~4,610 migrated
         copies of the baked feed; downloading all of them for every
         visitor (the old intent, masked by the 401) would be megabytes
         of duplicates. Cloud-only owner titles (e.g. PK) are the point. */
      const r = await fetch(MG_SUPABASE_URL + '/rest/v1/movieghar_titles?select=id,payload&payload->>ownerAdded=eq.true&order=updated_at.desc&limit=500&offset=' + from, {
        headers: { apikey: MG_SUPABASE_KEY, Authorization: 'Bearer ' + MG_SUPABASE_KEY }
      });
      if (!r.ok) throw new Error('cloud catalog HTTP ' + r.status);
      const page = await r.json();
      data.push(...(Array.isArray(page) ? page : []));
      if (!Array.isArray(page) || page.length < 500) break;
    }
    if (data.length) {
      const cloudItems = data.map(row => row && row.payload).filter(item => item && typeof item.id === 'string' && typeof item.name === 'string');
      const merged = new Map((Array.isArray(S.customTitles) ? S.customTitles : []).filter(item => item && item.id).map(item => [String(item.id), item]));
      for (const item of cloudItems) {
        const local = merged.get(String(item.id));
        if (local) { /* OWNER_DETAILS_BACKFILL_V360: locally enriched details survive a blank cloud copy */
          for (const k of ['genre','language','industry','country','description','poster','rating']) if (!item[k] && local[k]) item[k] = local[k];
          if (!(item.cast || []).length && (local.cast || []).length) item.cast = local.cast;
        }
        merged.set(String(item.id), item);
      }
      const _prev=(S.customTitles||[]).length; S.customTitles = Array.from(merged.values());
      if(S.customTitles.length!==_prev){try{LS.set('titles', S.customTitles)}catch(e){}} /* PERF_DEEP_V323: no MB localStorage write on every entry */
    }
    mgOwnerBackfillDetails(); /* OWNER_DETAILS_BACKFILL_V360: fill blanks on owner adds (e.g. PK) */
    return data.length;
  } catch (error) {
    /* BUGFIX_ROUND2_V492: silent — no console spam for visitors */
    return -1;
  }
}
/* OWNER_DETAILS_BACKFILL_V360: owner-added titles saved before auto-fill
   (or with blanks) get their missing details + clearest poster filled in
   automatically on load. Only blanks are filled; owner-typed values are
   never overwritten. If the owner is signed in as admin, the enriched
   entry is also saved back to the cloud so it stays complete everywhere. */
const MG_VERIFIED_RATINGS = { 'In_JueGWPg8': 8.1 }; /* PK (2014) IMDb 8.1, checked 2026-12-17 */
let mgBackfillRunning = false;
async function mgOwnerBackfillDetails() {
  if (mgBackfillRunning) return;
  const normMap = { 'Bollywood': 'বলিউড', 'Dhallywood': 'ঢালিউড', 'Hollywood': 'হলিউড', 'India': 'ভারত', 'Bangladesh': 'বাংলাদেশ', 'Hindi': 'হিন্দি', 'Bengali': 'বাংলা', 'Urdu': 'উর্দু', 'English': 'ইংরেজি' };
  const need = (Array.isArray(S.customTitles) ? S.customTitles : []).filter(it => it && it.ownerAdded &&
    (!it.genre || !it.description || !it.language || !(it.cast || []).length || !it.poster ||
     /hqdefault|mqdefault/.test(it.poster || '') || normMap[it.industry] || normMap[it.country] || normMap[it.language] ||
     (!it.rating && MG_VERIFIED_RATINGS[it.youtubeId]))).slice(0, 20);
  if (!need.length) return;
  mgBackfillRunning = true;
  const changed = [];
  try {
    for (const it of need) {
      let dirty = false;
      for (const k of ['industry', 'country', 'language']) if (normMap[it[k]]) { it[k] = normMap[it[k]]; dirty = true; }
      if (!it.rating && MG_VERIFIED_RATINGS[it.youtubeId]) { it.rating = MG_VERIFIED_RATINGS[it.youtubeId]; dirty = true; }
      let meta = null;
      try { /* exact name+year first (PK 2014), link metadata only as fallback */
        meta = it.name ? await mgOwnerWikiMeta(it.name, it.year) : null;
        if (!meta && it.youtubeId) meta = await mgOwnerFetchMeta({ type: 'youtube', youtubeId: it.youtubeId, poster: it.poster });
        if (it.youtubeId && (!it.poster || /hqdefault|mqdefault/.test(it.poster))) {
          const poster = await mgOwnerProbePoster(it.youtubeId);
          if (poster) { meta = meta || {}; if (!/maxresdefault|sddefault/.test(meta.poster || '')) meta.poster = poster; }
        }
      } catch (e) { meta = meta || null; }
      if (meta) {
        for (const k of ['year', 'genre', 'language', 'industry', 'country', 'description']) if (meta[k] && !it[k]) { it[k] = meta[k]; dirty = true; }
        if (meta.cast && !(it.cast || []).length) { it.cast = meta.cast; dirty = true; }
        if (meta.poster && (!it.poster || /hqdefault|mqdefault/.test(it.poster))) { it.poster = meta.poster; dirty = true; }
      }
      if (dirty) changed.push(it);
    }
    if (changed.length) {
      try { LS.set('titles', S.customTitles); } catch (e) {}
      refreshLibrary(); renderAll();
      try { /* persist to cloud only when already signed in as admin */
        const client = await mgSupabase();
        const { data: { session } } = await client.auth.getSession();
        if (session) {
          const { data: isAdmin } = await client.rpc('is_movieghar_admin');
          if (isAdmin === true) await mgCloudSaveTitles(changed);
        }
      } catch (e) { /* local enrichment already applied */ }
    }
  } finally { mgBackfillRunning = false; }
}
async function mgCloudSaveTitles(items) {
  if (!Array.isArray(items) || !items.length) return;
  if (!(await mgRequireAdmin())) throw new Error('Admin session required');
  const client = await mgSupabase();
  // Small batches avoid request-size limits on a multi-thousand-title import.
  for (let i = 0; i < items.length; i += 100) {
    const rows = items.slice(i, i + 100).map(item => ({ id: String(item.id), payload: item }));
    const { error } = await client.from('movieghar_titles').upsert(rows, { onConflict: 'id' });
    if (error) throw error;
  }
}
async function mgCloudDeleteTitle(id) {
  if (!(await mgRequireAdmin())) throw new Error('Admin session required');
  const { error } = await (await mgSupabase()).from('movieghar_titles').delete().eq('id', String(id));
  if (error) throw error;
}
async function mgCloudMigrateLocalTitles() {
  if (!(await mgRequireAdmin())) throw new Error('Admin session required');
  // Load owner-added repo feeds before taking the snapshot. This includes
  // feed-backed extensions; metadata-only/search-only adapters are not
  // treated as playable movie sources.
  await loadCustomRepos();
  // Re-read the repository feed directly: the background live-repo refresh
  // may replace the in-memory catalog with a smaller snapshot.
  let bakedItems = [];
  try {
    const feed = await fetchJSON('data/feed.json?cloud-sync=' + Date.now(), 20000);
    const raw = Array.isArray(feed) ? feed : (feed.movies || feed.items || []);
    bakedItems = raw.filter(isRealFilm).map((m, i) => feedItemToTitle(m, i, 'cinemaghar-feed'));
  } catch (error) {
    console.warn('[Movieghar] Could not refresh baked feed for cloud migration.', error);
  }
  // Make sure every enabled feed-backed custom extension has completed its
  // fetch before taking the catalog snapshot.
  for (const provider of S.providers) {
    if (provider.enabled && provider.manifest?.adapter?.feedUrl) {
      await loadProviderFeed(provider);
    }
  }
  const disabledProviderIds = new Set(S.providers.filter(p => !p.enabled).map(p => p.id));
  const catalogItems = (Array.isArray(S.catalog) ? S.catalog : [])
    .filter(item => !disabledProviderIds.has(item.provider));
  const candidates = [
    ...bakedItems,
    ...catalogItems,
    ...(Array.isArray(S.customTitles) ? S.customTitles : [])
  ];
  const byId = new Map();
  for (const item of candidates) {
    if (!item || !item.id || typeof item.name !== 'string' || !item.name.trim()) continue;
    if (item.provider && disabledProviderIds.has(item.provider)) continue;
    byId.set(String(item.id), item);
  }
  const local = Array.from(byId.values());
  const client = await mgSupabase();
  const known = new Set();
  for (let from = 0; ; from += 500) {
    const { data, error } = await client.from('movieghar_titles').select('id').range(from, from + 499);
    if (error) throw error;
    for (const row of data || []) known.add(String(row.id));
    if (!data || data.length < 500) break;
  }
  const missing = local.filter(item => !known.has(String(item.id)));
  if (missing.length) await mgCloudSaveTitles(missing);
  await mgCloudLoadTitles();
  refreshLibrary(); renderAll(); renderAdminTitles();
  return { added: missing.length, total: local.length, sources: S.providers.filter(p => p.enabled && p.source === 'custom').length };
}
function mgEnsureCloudTools() {
  const panel = $('#adminPanel');
  if (!panel || $('#mgCloudCatalogTools')) return;
  const box = h('div', { id: 'mgCloudCatalogTools', class: 'admin-section' });
  const title = h('h3', { text: '☁️ Supabase কনটেন্ট সিঙ্ক' });
  const note = h('p', { class: 'hint', text: 'এই সাইটের মূল ফিড, চালু থাকা feed-ভিত্তিক Repo/Extension এবং পুরোনো অ্যাডমিন মুভি Supabase-এ কপি করুন। আগে থেকে থাকা Cloud কনটেন্ট overwrite হবে না।' });
  const btn = h('button', { class: 'btn', type: 'button', text: 'পুরোনো মুভি Supabase-এ কপি করুন' });
  const status = h('p', { class: 'hint', id: 'mgCloudCatalogStatus', text: '' });
  btn.addEventListener('click', async () => {
    btn.disabled = true; status.textContent = 'সিঙ্ক হচ্ছে…';
    try {
      const result = await mgCloudMigrateLocalTitles();
      status.textContent = 'সফল: ' + result.added + 'টি নতুন মুভি Cloud-এ কপি হয়েছে। মোট স্থানীয় মুভি: ' + result.total;
    } catch (error) { status.textContent = 'সিঙ্ক হয়নি: ' + (error.message || error); }
    finally { btn.disabled = false; }
  });
  box.append(title, note, btn, status);
  panel.prepend(box);
}
async function mgAdminLogin() {
  const button = $('#adminLoginBtn');
  const hint = $('#adminAuthHint');
  button.disabled = true;
  hint.textContent = 'লগইন যাচাই হচ্ছে…';
  try {
    const client = await mgSupabase();
    const email = $('#adminEmail').value.trim();
    const password = $('#adminPassword').value;
    if (!email || !password) throw new Error('ইমেইল ও পাসওয়ার্ড দিন।');
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await mgRequireAdmin();
    $('#supabaseAdminLogin').hidden = true;
    $('#adminPassword').value = '';
    await showAdminPanel();
    hint.textContent = '';
    toast('Admin login successful');
  } catch (error) {
    hint.textContent = error.message || 'লগইন করা যায়নি।';
  } finally {
    button.disabled = false;
  }
}

/* ---------------- helpers ---------------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.textContent = v; // never raw HTML
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') for (const [dk, dv] of Object.entries(v)) el.dataset[dk] = dv;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(9)) {
    if (kid == null) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const norm = s => String(s || '').normalize('NFKC').trim().toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, ' ').trim();
const fmtTime = s => { if (!isFinite(s) || s == null) return '0:00'; s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), ss = String(s % 60).padStart(2, '0'); const hh = Math.floor(m / 60); return hh ? hh + ':' + String(m % 60).padStart(2, '0') + ':' + ss : m + ':' + ss; };
const fmtMB = b => b == null ? '' : (b / 1048576).toFixed(0) + ' MB';
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); /* STAGE4_XSS_ESC_V471 */
let toastTimer = null;
function toast(msg, ms) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 3200);
}
function debounce(fn, ms) { let id; return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); }; }
async function fetchJSON(url, timeoutMs, extSignal) {
  // v74: an optional outer AbortSignal — lets the caller abort a fetch
  // that is no longer wanted (a superseded search, an abandoned stale
  // resolve) instead of leaving a zombie holding a connection until
  // its own timeout. The timeout still bounds every fetch.
  const c = new AbortController();
  const onExt = () => c.abort();
  if (extSignal) { if (extSignal.aborted) c.abort(); else extSignal.addEventListener('abort', onExt, { once: true }); }
  const id = setTimeout(() => c.abort(), timeoutMs || 9000);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(id); if (extSignal) extSignal.removeEventListener('abort', onExt); }
}

/* ---------------- i18n ---------------- */
const LANGS = [
  ['bn', 'Bengali'], ['en', 'English'], ['hi', 'Hindi'], ['es', 'Spanish'],
  ['ar', 'Arabic'], ['pt', 'Portuguese'], ['fr', 'French'], ['de', 'German'],
  ['tr', 'Turkish'], ['ru', 'Russian']
];
const I18N = {
  bn: { complaintBtn: "অভিযোগ / অনুরোধ", complaintTitle: "অভিযোগ / অনুরোধ", complaintIntro: "সমস্যা হলে বা কোনো মুভি চাইলে এখানে লিখুন — সাথে সাথে সমাধান জানিয়ে দেওয়া হবে, আর আপনার বার্তা আমাদের কাছে পৌঁছে যাবে।", complaintCatLabel: "কোন ধরনের সমস্যা?", catNotPlaying: "ভিডিও চলছে না", catMovieRequest: "মুভি / নাটক চাই", catLiveTv: "Live TV সমস্যা", catSoundQuality: "সাউন্ড / কোয়ালিটি সমস্যা", catOther: "অন্য সমস্যা", complaintMsgLabel: "আপনার কথা লিখুন", complaintMsgPh: "যেমন: অমুক মুভিটা চলছে না / এই মুভিটা যোগ করুন…", complaintNameLabel: "নাম / যোগাযোগ (ঐচ্ছিক)", complaintNamePh: "নাম বা মোবাইল / ইমেইল", complaintSend: "পাঠান", complaintNeedMsg: "আগে আপনার কথাটা লিখুন।", installApp: "অ্যাপ ইনস্টল করুন", installHint: "উপরে ডানদিকে ⋮ চাপুন → “Install app” / “Add to Home screen” চাপুন। iPhone হলে Share → “Add to Home Screen”।", installDone: "অ্যাপ ইনস্টল হয়েছে 🎉", share: "শেয়ার করুন", copyLink: "লিংক কপি করুন", linkCopied: "লিংক কপি হয়েছে", shareText: "“{title}” দেখুন মুভিঘর-তে — একদম ফ্রি!", home: "Home", player: "প্লেয়ার", movies: "Movies", series: "Series", natok: "Natok", other: "Other", cartoon: "কার্টুন", discover: "Discover", archive: "Archive", watchlist: "Watchlist", history: "History", clearHistory: "ইতিহাস মুছুন", clearHistoryConfirm: "সব ইতিহাস মুছে ফেলবেন?", clear: "মুছুন", removeFromHistory: "ইতিহাস থেকে সরান", removeFromContinue: "Continue Watching থেকে সরান", settings: "Settings", admin: "Admin", searchPh: "Search movie, series, natok or actor…", play: "Play", details: "Details", favorite: "Favorite", download: "Download", retry: "Try again", openSource: "Open source", cancel: "Cancel", connect: "Connect", trending: "ট্রেন্ডিং", allTitles: "সব টাইটেল", showAll: "সব দেখুন", collections: "Collections", noResults: "কিছু পাওয়া যায়নি।", emptyLibrary: "এখনো কোনো টাইটেল নেই — রিপো যোগ করলে মুভি আসবে।", loadMore: "Load more", continueWatching: "Continue watching", top10: "সেরা ১০", providers: "Providers & Mega Repo", source: "Source", sortRating: "By rating", sortYear: "By year", sortName: "By name", sortNewest: "Newest first", language: "Language", accentTheme: "Accent theme", density: "Card density", densityComfort: "Comfortable", densityCompact: "Compact", showHero: "Show hero banner", autoNext: "Autoplay next episode", settingsHint: "সেটিংস এই ডিভাইসেই সংরক্ষিত হয়।", titles: "Titles", upload: "Upload", repos: "Repositories", megaRepo: "Mega Repo", security: "Security", pinSetupText: "প্রথমবার অ্যাডমিন PIN সেট করুন (কমপক্ষে ৪ সংখ্যা, 1234/0000 নয়)।", pinUnlockText: "অ্যাডমিন খুলতে PIN দিন।", pinPh: "PIN", pinPh2: "PIN again", setPin: "Set PIN", unlock: "Unlock", changePin: "Change PIN", lockNow: "Lock now", wipeData: "Erase all local data", securityNote: "PIN শুধু PBKDF2 হ্যাশ হিসেবে সংরক্ষিত হয়। ভুল PIN ৫ বার দিলে অ্যাডমিন ১৫ মিনিট লক থাকে। ৩০ মিনিট নিষ্ক্রিয় থাকলে সেশন নিজে থেকে লক হয়।", addTitle: "Add title", fName: "Name *", fGenre: "Genre", fYear: "Year", fLang: "Language", fVideo: "Video link (http/https)", fPoster: "Poster link (optional)", fDesc: "Description", uploadText: "নিজের ভিডিও/পোস্টার/সাবটাইটেল আপলোড করুন — এই ডিভাইসেই সংরক্ষিত হবে। শুধু নিজের বা লাইসেন্সপ্রাপ্ত কনটেন্ট আপলোড করুন।", videoFile: "Video file (video/*, max 200MB)", posterFile: "Poster image (image/*)", subFile: "Subtitle (.srt / .vtt)", saveUpload: "Save upload", repoUrl: "Repository URL (repo.json)", addRepo: "Add repository", jsonImport: "JSON paste-import (max 500)", importJson: "Import", syncNow: "Sync now", footerNote: "শুধু ফ্রি, পাবলিক ডোমেইন ও অনুমোদিত কনটেন্ট — কোনো পাইরেটেড সোর্স নয়।", footerFine: "লাইব্রেরি ও সেটিংস এই ডিভাইসের ব্রাউজারে সংরক্ষিত থাকে।", tmdbKeyPh: "TMDb API key (optional)", tmdbNotConfigured: "TMDb এখনো যুক্ত হয়নি — উপরে আপনার ফ্রি API key দিন। key শুধু এই সেশনের মেমরিতে থাকে, কোথাও সংরক্ষিত হয় না।", loading: "Loading…", restricted151: "এই ভিডিওটি YouTube Restricted Mode-এর কারণে আটকে আছে (Error 151)। ঠিক করতে: ১) YouTube অ্যাপ খুলুন → প্রোফাইল ছবি → Settings → General → Restricted Mode বন্ধ (Off) করুন। ২) Chrome-এ হলে youtube.com খুলে প্রোফাইল → Restricted Mode: Off করুন। ৩) তারপর এখানে ফিরে Try again চাপুন। তবু না চললে Open source চাপুন — অথবা অন্য মুভি দেখুন, আমাদের এআই এই ভিডিওর বদলে চলনসই বিকল্প বসিয়ে দেবে।", loadError: "ভিডিওটা লোড হয়নি — নেটওয়ার্ক ধীর হলে বা সার্ভার ব্যস্ত থাকলে এমন হয়। আবার চেষ্টা করুন, অথবা সরাসরি সোর্স লিংকে খুলে দেখুন।", slowNet: "নেট স্লো — একটু বাফার হচ্ছে…", syncOk: "মেগা রেপো সিঙ্ক হয়েছে", syncFail: "লাইভ সিঙ্ক হয়নি — সংরক্ষিত ক্যাটালগ চলছে", bakedCatalog: "Saved catalog", addedWatch: "ওয়াচলিস্টে যোগ হয়েছে", removedWatch: "ওয়াচলিস্ট থেকে সরানো হয়েছে", addedFav: "প্রিয় তালিকায় যোগ হয়েছে", removedFav: "প্রিয় তালিকা থেকে সরানো হয়েছে", pinSet: "PIN সেট হয়েছে", pinWrong: "ভুল PIN", pinWeak: "দুর্বল PIN — অন্য PIN দিন", pinMismatch: "দুটি PIN মেলেনি", pinChanged: "PIN পরিবর্তন হয়েছে", lockedOut: "অনেকবার ভুল PIN — ১৫ মিনিট লক", unlocked: "অ্যাডমিন আনলক হয়েছে", importOk: "ইমপোর্ট সম্পন্ন হয়েছে", importFail: "ইমপোর্ট ব্যর্থ — JSON যাচাই করুন", repoAdded: "রিপো যোগ হয়েছে", repoRemoved: "রিপো সরানো হয়েছে", syncing: "Syncing…", downloaded: "ডাউনলোড সম্পন্ন", dlFailed: "ডাউনলোড ব্যর্থ হয়েছে", dlYt: "YouTube ভিডিও সাইট থেকে ডাউনলোড করা যায় না — YouTube ডাউনলোডের অনুমতি দেয় না। ভিডিওটি অনলাইনে দেখুন।", dlLive: "লাইভ স্ট্রিম ডাউনলোড করা যায় না।", dlBig: "ফাইলটি অনেক বড় — সরাসরি লিংক খুলেছি, সেখানে Download চাপুন।", dlOpenLink: "সরাসরি লিংক খুলেছি — ভিডিওতে লং-প্রেস করে Download চাপুন।", dlPick: "কোয়ালিটি বাছুন — যেগুলো সত্যিই আছে সেগুলোই দেখাচ্ছে", dlStarted: "⬇ ডাউনলোড শুরু হয়েছে — ফোনের Downloads-এ যাবে", pipFailed: "পিকচার-ইন-পিকচার চালু করা যায়নি", nextEp: "Next episode", quality: "Quality", speed: "Speed", subs: "Subtitles", audio: "Audio", noSubs: "No subtitles", subLoaded: "সাবটাইটেল লোড হয়েছে", uploadSaved: "আপলোড সংরক্ষিত হয়েছে", titleSaved: "টাইটেল সংরক্ষিত হয়েছে", titleDeleted: "টাইটেল মোছা হয়েছে", confirmDelete: "Delete it?", episodes: "Episodes", sleepTimer: "স্লিপ টাইমার", sleepOff: "বন্ধ", sleepPaused: "স্লিপ টাইমার: ভিডিও থামানো হয়েছে।", lockedNote: "লক করা — আনলক করতে 🔒 চাপুন", unlockedNote: "আনলক হয়েছে", fitFit: "ফিট", fitCrop: "ক্রপ", fitStretch: "স্ট্রেচ", season: "Episode", noKey: "Discover needs a key", searching: "Searching…", archiveNote: "Internet Archive-এর পাবলিক ডোমেইন ফিচার ফিল্ম — ২৯,৬৫৭টি আসল সিনেমা।", providersNote: "প্রোভাইডারগুলো শুধু ডেটা — কোনো কোড চালানো হয় না।", localOnly: "On this device", resumeFrom: "Resume from here", watchProviders: "Where to watch (legal)", noAudioTracks: "No alternate audio tracks", liveSync: "Live sync", savedCatalog: "Saved catalog", livetv: "📺 Live TV", live: "LIVE", liveTvNote: "চ্যানেলগুলোর অফিসিয়াল YouTube লাইভ — সরাসরি সম্প্রচার।", catAll: "All", catBd: "Bangladesh", catPk: "Pakistan", catIn: "India", catIntl: "International", catRel: "Religious", catEnt: "Entertainment", catMusic: "Music", catKids: "Kids", catSports: "⚽ Sports", channels: "Channels", addChannel: "Add channel", cfName: "Channel name *", cfTypeYt: "YouTube live ID", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "YouTube live ID — 11 characters (the part after v=…)", cfSrcHls: "m3u8 link — https://…/….m3u8", channelHelp: "YouTube লাইভ ID পাবেন ভিডিও লিংকের v=… অংশ থেকে (যেমন youtube.com/watch?v=AbCdEfGhIjK — AbCdEfGhIjK অংশটুকু)। m3u8 হলো IPTV/লাইভ স্ট্রিমের ঠিকানা — .m3u8 দিয়ে শেষ হয়। এখানে যোগ করা চ্যানেল শুধু এই ডিভাইসেই সংরক্ষিত হয় — অন্য ভিজিটররা দেখতে পায় না।", chAdded: "চ্যানেল যোগ হয়েছে", chRemoved: "চ্যানেল মোছা হয়েছে", chInvalid: "সঠিক YouTube ID (১১ অক্ষর) বা .m3u8 লিংক দিন", chExists: "এই চ্যানেলটি আগেই যোগ করা হয়েছে", chMine: "Mine", prevCh: "Previous channel", nextCh: "Next channel", cast: "Cast", castYtNote: "YouTube ভিডিও সরাসরি কাস্ট করা যায় না — ফোনের Chrome-এর ⋮ মেনু থেকে “Cast…” চাপুন, টিভি বেছে নিন, তারপর ভিডিওটি টিভিতে চলবে।", castStarted: "টিভিতে চলছে — ফোন বন্ধ করলেও চলবে", castFailed: "কাস্ট করা যায়নি — টিভি আর ফোন একই Wi-Fi-তে আছে কি না দেখুন", castStopped: "কাস্ট বন্ধ হয়েছে", linkoutTitle: "লাইভ নেই — YouTube-এ দেখুন", linkoutNote: "এই চ্যানেলগুলোর ২৪/৭ লাইভ স্ট্রিম নেই — কার্ডে চাপ দিলে চ্যানেলের অফিসিয়াল YouTube পেজ নতুন ট্যাবে খুলবে।", watchOnYt: "Watch on YouTube", testLink: "Test link", testingLink: "Testing link…", testOk: "লিংকটি কাজ করছে — স্ট্রিম লোড হয়েছে। চ্যানেলটি যোগ করতে পারেন।", testFail: "লিংকটি চলছে না — ঠিকানাটি যাচাই করে আবার চেষ্টা করুন।", testNeedUrl: "প্রথমে HLS ধরন বেছে .m3u8 লিংকটি পেস্ট করুন।", m3u8HelpTitle: "How to find an m3u8 link", m3u8Help1: "m3u8 লিংক হলো লাইভ স্ট্রিমের ঠিকানা — এটি .m3u8 দিয়ে শেষ হয়।", m3u8Help2: "একটি IPTV/m3u প্লেলিস্ট ফাইল (.m3u বা .m3u8) খুলুন — প্রতিটি চ্যানেলের নামের নিচের লাইনেই তার লিংক থাকে। সেটি কপি করুন।", m3u8Help3: "অথবা Chrome-এ Chrome Web Store থেকে একটি স্ট্রিম-ডিটেক্টর এক্সটেনশন (যেমন HLS Downloader) ইনস্টল করে স্ট্রিমটি চালান — এক্সটেনশনটি .m3u8 ঠিকানাটি দেখাবে, সেটি কপি করুন।", m3u8Help4: "উপরে HLS / IPTV (.m3u8) ধরনটি বেছে কপি করা লিংকটি পেস্ট করুন, তারপর “লিংক যাচাই করুন” চাপুন।", m3u8Help5: "যাচাই সফল হলেই চ্যানেলটি যোগ করুন — ব্যর্থ লিংক চলবে না। শুধু অফিসিয়াল / অনুমোদিত স্ট্রিমের লিংক ব্যবহার করুন।", plTitle: "Import from playlist", plNote: "প্লেলিস্ট থেকে আনা চ্যানেল শুধু এই ডিভাইসেই থাকবে — অন্য ভিজিটররা দেখতে পাবে না।", plUrlPh: "Playlist link (.m3u / .m3u8)", plFetch: "Import", plPaste: "Import from text", plTextPh: "Or paste M3U text here…", plAllGroups: "All groups", plFound: "প্লেলিস্টে {n}টি চ্যানেল পাওয়া গেছে।", plTruncated: "প্রথম ২০০টি দেখানো হচ্ছে — প্লেলিস্টে আরও আছে।", plSkipped: "{n}টি বাদ গেছে (খারাপ লিংক বা আগেই যোগ করা)।", plAdded: "{n}টি চ্যানেল যোগ হয়েছে।", plFetchFail: "প্লেলিস্ট লোড করা যায়নি — লিংকটি যাচাই করুন (কিছু সার্ভার সরাসরি লোড করতে দেয় না)। বরং M3U টেক্সট পেস্ট করে চেষ্টা করুন।", plNoUrl: "প্রথমে প্লেলিস্ট লিংক (.m3u / .m3u8) পেস্ট করুন।", plNoText: "প্রথমে M3U টেক্সট পেস্ট করুন।", plEmpty: "এই প্লেলিস্টে কোনো চ্যানেল পাওয়া যায়নি।", plImport: "Add selected channels", plSelected: "{n}টি বাছাই করা হয়েছে", plPresets: "জনপ্রিয় প্লেলিস্ট:", notLive: "এই মুহূর্তে লাইভ নেই — চ্যানেলের ভিডিও দেখতে নিচের বোতাম চাপুন।", watchVideos: "Watch the channel’s videos", videosShort: "Videos", recording: "Recording", surfingNext: "এই চ্যানেলটি লাইভ নেই — পরের লাইভ চ্যানেলটি খুঁজছি…", shiftNext: "চ্যানেলটি চলছে না — পরেরটিতে যাচ্ছি…", retrying: "আবার চেষ্টা করছি…", notLiveBadge: "ভিডিও", liveEndedReload: "লাইভ শেষ হয়েছে — নতুন লাইভ লোড করা হচ্ছে…", myCheckTitle: "Check my channels", myCheckNote: "আপনার যোগ করা চ্যানেলগুলো একে একে যাচাই করে দেখাবে কোনটা চলে, কোনটা চলে না। শুধু আপনার চ্যানেল যাচাই হবে — সাইটের চ্যানেলগুলোতে হাত দেওয়া হবে না।", myCheckBtn: "Check all", myCheckStop: "Stop", myCheckEmpty: "আপনার কোনো চ্যানেল যোগ করা নেই।", myCheckProgress: "{done}/{total} যাচাই হচ্ছে…", myCheckDone: "{ok}টা চলে, {bad}টা চলে না, {unk}টা যাচাই হয়নি।", myCheckStopped: "যাচাই থামানো হয়েছে — {done}টি যাচাই হয়েছে।", myDelDead: "Delete all that do not play", myDelDeadConfirm: "{n}টি চ্যানেল ডিলিট হবে (যেগুলো চলে না)। ঠিক আছে?", myDelDeadDone: "{n}টি চ্যানেল ডিলিট হয়েছে।", myDelAll: "Delete ALL my channels", myDelAllConfirm: "আপনার যোগ করা সব ({n}টি) চ্যানেল ডিলিট হবে। সাইটের চ্যানেল, মুভি, সেটিংস ও PIN থাকবে। ঠিক আছে?", myDelAllDone: "আপনার সব চ্যানেল ডিলিট হয়েছে।", myCheckOk: "✅ চলে", myCheckBad: "❌ চলে না", myCheckUnknown: "⚠️ যাচাই হয়নি", myCheckLimit: "YouTube যাচাই: ভিডিওটি আছে কি না আর চালু হয় কি না দেখা হয় — লাইভ কি না তা যাচাই করা যায় না (API key ছাড়া)। HLS যাচাই: স্ট্রিমের প্লেলিস্ট লোড হয় কি না দেখা হয়। যাচাই হয়নি এমন চ্যানেল ডিলিট হয় না — সেগুলো রেখে দেওয়া হয়।", myReasonNoVideo: "ভিডিওটি নেই", myReasonYtError: "YouTube চালাতে দেয়নি", myReasonTimeout: "সাড়া পাওয়া যায়নি", myReasonApiFail: "যাচাই করা যায়নি", myReasonHlsFail: "স্ট্রিম লোড হয়নি", myReasonNotLive: "এখন লাইভ নেই — পরে চলতে পারে", myExportTitle: "Export my channels", myExportNote: "এই ফাইলটি শুধু যাচাইয়ের জন্য — আপনার চ্যানেলগুলো এই ফোনেই থাকবে, ফাইলে শুধু তাদের নাম ও লিংক যাবে। ফাইলটি আমাকে (Muse) পাঠালে আমি প্রতিটি চ্যানেল যাচাই করে বলবো কোনগুলো চলে না — তারপর আপনি \"চলে না এমন সব ডিলিট করুন\" চাপলেই সেগুলো মুছে যাবে। প্লেলিস্ট থেকে আনা চ্যানেল পাবলিক সাইটে দেওয়া যায় না — সেগুলোর বেশিরভাগই অনুমোদনহীন কপি; পাবলিক সাইটে শুধু অফিসিয়াল / অনুমোদিত স্ট্রিম থাকে।", myExportBtn: "Export (JSON)", myExportEmpty: "আপনার কোনো চ্যানেল যোগ করা নেই — এক্সপোর্ট করার কিছু নেই।", myExportDone: "{n}টি চ্যানেলের ফাইল ডাউনলোড হয়েছে — এটি আমাকে পাঠান।", myExportCopy: "কপি হয়েছে — চ্যাটে পেস্ট করে পাঠান।", adultGateText: "এই ফোল্ডারে প্রাপ্তবয়স্কদের সিনেমা আছে। আপনার বয়স কি ১৮ বা তার বেশি?", adultGateNote: "এগুলো শুধু এই ফোল্ডারেই থাকে — হোম, সার্চ বা অন্য কোনো ট্যাবে কখনো দেখা যায় না।", adultGateYes: "Yes, I am 18+", adultGateNo: "No, take me back", adultGateDeny: "ঢুকতে হলে বয়স ১৮ বা তার বেশি হতে হবে।", providerSearchPh: "Search providers…", providersShown: "{total}টি প্রোভাইডারের মধ্যে {shown}টি দেখানো হচ্ছে", adultSites: "Adult sites", adultSitesNote: "নতুন ট্যাবে খুলবে — এই সাইটগুলো নিজেদের প্লেয়ারে চলে, এই অ্যাপের ভিতরে নয়।", openSite: "Open site", guideTitle: "সহায়ক", guideTopics: "গাইড", statusTitle: "সাইটের অবস্থা", statusVersion: "ভার্সন", statusTitles: "টাইটেল", statusMovies: "মুভি", statusSeries: "সিরিজ", statusNatoks: "নাটক", statusChannels: "লাইভ চ্যানেল", statusChecked: "শেষ যাচাই", statusFixes: "সাম্প্রতিক ফিক্স", statusUnknown: "যাচাই চলছে…", guidePlay: "ভিডিও কিভাবে চালাবো", guidePlayS1: "যেকোনো পোস্টারে ট্যাপ করুন — ভিডিও প্লেয়ারে খুলবে।", guidePlayS2: "চালু হতে কয়েক সেকেন্ড লাগতে পারে — একটু অপেক্ষা করুন।", guidePlayS3: "উপরে ⛶ চাপলে ফুলস্ক্রিন হবে।", guideLive: "লাইভ টিভি চ্যানেল কিভাবে বদলাবো", guideLiveS1: "Live TV ট্যাবে যেকোনো চ্যানেলের কার্ডে ট্যাপ করুন।", guideLiveS2: "বদলাতে প্লেয়ার বন্ধ করে অন্য কার্ডে ট্যাপ করুন, অথবা প্লেয়ারের ‹ › বাটন চাপুন।", guideLiveS3: "একটা চ্যানেল না চললে সাইট নিজে ~১৫ সেকেন্ডে পরের চ্যানেলে চলে যাবে।", guideStuck: "ভিডিও ঘুরতেই থাকলে কী করবো", guideStuckS1: "সাইটের ট্যাবটা পুরো বন্ধ করে আবার খুলুন — পুরনো ভার্সন আটকে থাকলে এতেই ঠিক হয়।", guideStuckS2: "অন্য একটা চ্যানেল বা মুভি চালিয়ে দেখুন — ওই লাইভটা শেষ হয়ে থাকতে পারে।", guideStuckS3: "উপরে “সাইটের অবস্থা”-তে দেখুন শেষ যাচাই কখন হয়েছে।", guideStuckS4: "ভিডিও 1080p-তে চলে; নেট খুব স্লো হলে নিজে থেকে 720p-তে নেমে যাবে, যাতে চালু থাকে — 720p-র নিচে কখনো নামবে না।", guideSearch: "সার্চ কিভাবে করবো", guideSearchS1: "উপরের সার্চ বারে মুভি, নাটক বা অভিনেতার নাম লিখুন।", guideSearchS2: "যেকোনো ট্যাব থেকেই সার্চ চলে — মুভি, সিরিজ, নাটক সব খুঁজে দেয়।", guideWatch: "ওয়াচলিস্টে কিভাবে রাখবো", guideWatchS1: "মুভির পোস্টারে ট্যাপ করে Details খুলুন।", guideWatchS2: "“＋ Watchlist” চাপুন — Watchlist ট্যাবে জমা হবে।", guideWatchS3: "আবার চাপলে ওয়াচলিস্ট থেকে সরে যাবে।", guideDownload: "ডাউনলোড কিভাবে করবো", guideDownloadS1: "⬇ Download ব্যাজওয়ালা মুভি সত্যিই ডাউনলোড করা যায় — হোমের Downloadable Movies সারিতেও পাবেন।", guideDownloadS2: "মুভিতে ট্যাপ করে সোনালি ⬇ Download বাটন চাপুন, তারপর কোয়ালিটি বাছুন (480p থেকে 4K পর্যন্ত, যেটা সত্যিই আছে)। YouTube মুভি ডাউনলোড করা যায় না — YouTube অনুমতি দেয় না।", guideAdult: "১৮+ বিভাগ", guideAdultS1: "18+ ট্যাবে প্রতিবার ট্যাপে বয়সের প্রশ্ন আসবে।", guideAdultS2: "“Yes” চাপলে ঢুকবেন, “No” চাপলে আগের ট্যাবেই থাকবেন।", guideAdultS3: "১৮+ কিছুই হোম, সার্চ বা ওয়াচলিস্টে আসে না।", guideContinue: "কন্টিনিউ ওয়াচিং", guideContinueS1: "Home ট্যাবে “Continue watching” আসে — যেসব মুভি বা সিরিজ অর্ধেক দেখেছেন, সেগুলোই এখানে থাকে।", guideContinueS2: "কার্ডে ট্যাপ করলেই যেখান থেকে ছেড়েছিলেন, ঠিক সেখান থেকেই চলবে — আবার শুরু থেকে নয়।", guideContinueS3: "ভিডিওটা শেষ করলেই ওটা এখান থেকে সরে যাবে।", guideContinueS4: "নিজে সরাতে চাইলে কার্ডের ✕ চাপুন — শুধু এখান থেকেই সরবে।" },
  en: { complaintBtn: "Report / Request", complaintTitle: "Report a problem / Request", complaintIntro: "Tell us about a problem or a movie you want — you get fix steps instantly and your message reaches us.", complaintCatLabel: "What kind of problem?", catNotPlaying: "Video not playing", catMovieRequest: "I want a movie / natok", catLiveTv: "Live TV problem", catSoundQuality: "Sound / quality problem", catOther: "Other problem", complaintMsgLabel: "Your message", complaintMsgPh: "e.g. this movie is not playing / please add this movie…", complaintNameLabel: "Name / contact (optional)", complaintNamePh: "Name or mobile / email", complaintSend: "Send", complaintNeedMsg: "Please write your message first.", installApp: "Install app", installHint: "Tap ⋮ at the top right → “Install app” / “Add to Home screen”. On iPhone: Share → “Add to Home Screen”.", installDone: "App installed 🎉", share: "Share", copyLink: "Copy link", linkCopied: "Link copied", shareText: "Watch “{title}” free on মুভিঘর!", home: "Home", player: "Player", movies: "Movies", series: "Series", natok: "Natok", other: "Other", cartoon: "Cartoon", discover: "Discover", archive: "Archive", watchlist: "Watchlist", history: "History", clearHistory: "Clear History", clearHistoryConfirm: "Clear all history?", clear: "Clear", removeFromHistory: "Remove from history", removeFromContinue: "Remove from Continue Watching", settings: "Settings", admin: "Admin", searchPh: "Search movie, series, natok or actor…", play: "Play", details: "Details", favorite: "Favorite", download: "Download", retry: "Try again", openSource: "Open source", cancel: "Cancel", connect: "Connect", trending: "Trending", allTitles: "All titles", showAll: "View all", collections: "Collections", noResults: "Nothing found.", emptyLibrary: "No titles yet — add a repository to bring movies here.", loadMore: "Load more", continueWatching: "Continue watching", top10: "Top 10", providers: "Providers & Mega Repo", source: "Source", sortRating: "By rating", sortYear: "By year", sortName: "By name", sortNewest: "Newest first", language: "Language", accentTheme: "Accent theme", density: "Card density", densityComfort: "Comfortable", densityCompact: "Compact", showHero: "Show hero banner", autoNext: "Autoplay next episode", settingsHint: "Settings are saved on this device only.", titles: "Titles", upload: "Upload", repos: "Repositories", megaRepo: "Mega Repo", security: "Security", pinSetupText: "Set your admin PIN for the first time (at least 4 digits, not 1234/0000).", pinUnlockText: "Enter your PIN to open admin.", pinPh: "PIN", pinPh2: "PIN again", setPin: "Set PIN", unlock: "Unlock", changePin: "Change PIN", lockNow: "Lock now", wipeData: "Erase all local data", securityNote: "The PIN is stored only as a PBKDF2 hash. 5 wrong attempts lock admin for 15 minutes. The session auto-locks after 30 minutes idle.", addTitle: "Add title", fName: "Name *", fGenre: "Genre", fYear: "Year", fLang: "Language", fVideo: "Video link (http/https)", fPoster: "Poster link (optional)", fDesc: "Description", uploadText: "Upload your own video / poster / subtitle — saved on this device only. Upload only content you own or are licensed to share.", videoFile: "Video file (video/*, max 200MB)", posterFile: "Poster image (image/*)", subFile: "Subtitle (.srt / .vtt)", saveUpload: "Save upload", repoUrl: "Repository URL (repo.json)", addRepo: "Add repository", jsonImport: "JSON paste-import (max 500)", importJson: "Import", syncNow: "Sync now", footerNote: "Only free, public-domain and authorized content — no pirated sources.", footerFine: "Library and settings are stored in this device’s browser.", tmdbKeyPh: "TMDb API key (optional)", tmdbNotConfigured: "TMDb is not connected yet — enter your free API key above. The key lives only in this session’s memory, it is never saved.", loading: "Loading…", restricted151: "This video is blocked by YouTube Restricted Mode (Error 151). To fix: 1) Open the YouTube app → profile picture → Settings → General → turn Restricted Mode Off. 2) In Chrome, open youtube.com → profile → Restricted Mode: Off. 3) Come back here and tap Try again. If it still fails, tap Open source — or watch another title; our AI will replace this video with a playable alternative.", loadError: "The video failed to load — this happens on a slow network or a busy server. Try again, or open the source link directly.", slowNet: "Slow network — buffering a little…", syncOk: "Mega Repo synced", syncFail: "Live sync failed — saved catalog is running", bakedCatalog: "Saved catalog", addedWatch: "Added to watchlist", removedWatch: "Removed from watchlist", addedFav: "Added to favorites", removedFav: "Removed from favorites", pinSet: "PIN set", pinWrong: "Wrong PIN", pinWeak: "Weak PIN — choose another", pinMismatch: "PINs do not match", pinChanged: "PIN changed", lockedOut: "Too many wrong PINs — locked for 15 minutes", unlocked: "Admin unlocked", importOk: "Import complete", importFail: "Import failed — check the JSON", repoAdded: "Repository added", repoRemoved: "Repository removed", syncing: "Syncing…", downloaded: "Download complete", dlFailed: "Download failed", dlYt: "YouTube videos cannot be downloaded from this site — YouTube does not allow downloads. Please watch it online.", dlLive: "Live streams cannot be downloaded.", dlBig: "This file is very large — opened the direct link, tap Download there.", dlOpenLink: "Opened the direct link — long-press the video and tap Download.", dlPick: "Choose quality — only renditions that really exist are shown", dlStarted: "⬇ Download started — it will save to your Downloads", pipFailed: "Picture-in-picture is not available for this video", nextEp: "Next episode", quality: "Quality", speed: "Speed", subs: "Subtitles", audio: "Audio", noSubs: "No subtitles", subLoaded: "Subtitle loaded", uploadSaved: "Upload saved", titleSaved: "Title saved", titleDeleted: "Title deleted", confirmDelete: "Delete it?", episodes: "Episodes", sleepTimer: "Sleep timer", sleepOff: "Off", sleepPaused: "Sleep timer — video paused.", lockedNote: "Locked — tap 🔒 to unlock", unlockedNote: "Unlocked", fitFit: "Fit", fitCrop: "Crop", fitStretch: "Stretch", season: "Episode", noKey: "Discover needs a key", searching: "Searching…", archiveNote: "Internet Archive public-domain feature films — 29,657 real films.", providersNote: "Providers are data only — no code is ever executed.", localOnly: "On this device", resumeFrom: "Resume from here", watchProviders: "Where to watch (legal)", noAudioTracks: "No alternate audio tracks", liveSync: "Live sync", savedCatalog: "Saved catalog", livetv: "📺 Live TV", live: "LIVE", liveTvNote: "Official YouTube live streams of the channels.", catAll: "All", catBd: "Bangladesh", catPk: "Pakistan", catIn: "India", catIntl: "International", catRel: "Religious", catEnt: "Entertainment", catMusic: "Music", catKids: "Kids", catSports: "⚽ Sports", channels: "Channels", addChannel: "Add channel", cfName: "Channel name *", cfTypeYt: "YouTube live ID", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "YouTube live ID — 11 characters (the part after v=…)", cfSrcHls: "m3u8 link — https://…/….m3u8", channelHelp: "Find a YouTube live ID in the v=… part of a video link (e.g. youtube.com/watch?v=AbCdEfGhIjK — the AbCdEfGhIjK part). An m3u8 is an IPTV/live-stream address — it ends in .m3u8. Channels added here are saved on this device only — other visitors do not see them.", chAdded: "Channel added", chRemoved: "Channel removed", chInvalid: "Enter a valid YouTube ID (11 characters) or a .m3u8 link", chExists: "This channel was already added", chMine: "Mine", prevCh: "Previous channel", nextCh: "Next channel", cast: "Cast", castYtNote: "YouTube videos cannot be cast directly — use Chrome’s ⋮ menu → “Cast…”, pick your TV, and the video will play there.", castStarted: "Playing on TV — keeps playing even if the phone is closed", castFailed: "Could not cast — check the TV and phone are on the same Wi-Fi", castStopped: "Casting stopped", linkoutTitle: "No live stream — watch on YouTube", linkoutNote: "These channels have no 24/7 live stream — tap a card to open the channel’s official YouTube page in a new tab.", watchOnYt: "Watch on YouTube", testLink: "Test link", testingLink: "Testing link…", testOk: "Link works — the stream loaded. You can add the channel.", testFail: "Link did not load — check the address and try again.", testNeedUrl: "Choose the HLS type and paste an .m3u8 link first.", m3u8HelpTitle: "How to find an m3u8 link", m3u8Help1: "An m3u8 link is a live stream’s address — it ends in .m3u8.", m3u8Help2: "Open an IPTV/m3u playlist file (.m3u or .m3u8) — the link sits on the line under each channel’s name. Copy it.", m3u8Help3: "Or, in Chrome, install a stream-detector extension (for example HLS Downloader) from the Chrome Web Store, play the stream, and the extension will show you its .m3u8 address — copy it.", m3u8Help4: "Choose the HLS / IPTV (.m3u8) type above, paste the copied link, then tap “Test link”.", m3u8Help5: "Only add the channel if the test succeeds — a failed link will not play. Use only official / authorized stream links.", plTitle: "Import from playlist", plNote: "Playlist channels stay on this device only — other visitors will not see them.", plUrlPh: "Playlist link (.m3u / .m3u8)", plFetch: "Import", plPaste: "Import from text", plTextPh: "Or paste M3U text here…", plAllGroups: "All groups", plFound: "{n} channels found in the playlist.", plTruncated: "Showing the first 200 — the playlist has more.", plSkipped: "{n} skipped (bad link or already added).", plAdded: "{n} channels added.", plFetchFail: "Could not load the playlist — check the link (some servers block direct loading). Try pasting the M3U text instead.", plNoUrl: "Paste a playlist link (.m3u / .m3u8) first.", plNoText: "Paste M3U text first.", plEmpty: "No channels found in this playlist.", plImport: "Add selected channels", plSelected: "{n} selected", plPresets: "Popular playlists:", notLive: "Not live right now — tap the button below to watch the channel’s videos.", watchVideos: "Watch the channel’s videos", videosShort: "Videos", recording: "Recording", surfingNext: "This channel is not live — finding the next live channel…", shiftNext: "This channel is not playing — moving to the next one…", retrying: "Trying again…", notLiveBadge: "Videos", liveEndedReload: "Live stream ended — loading the new live stream…", myCheckTitle: "Check my channels", myCheckNote: "Checks your added channels one by one and shows which ones play and which do not. Only your channels are checked — the site’s channels are untouched.", myCheckBtn: "Check all", myCheckStop: "Stop", myCheckEmpty: "You have not added any channels.", myCheckProgress: "Checking {done}/{total}…", myCheckDone: "{ok} play, {bad} do not play, {unk} could not be verified.", myCheckStopped: "Check stopped — {done} checked.", myDelDead: "Delete all that do not play", myDelDeadConfirm: "Delete {n} channels that do not play. OK?", myDelDeadDone: "{n} channels deleted.", myDelAll: "Delete ALL my channels", myDelAllConfirm: "Delete ALL {n} of your added channels. The site channels, movies, settings and PIN stay. OK?", myDelAllDone: "All your channels were deleted.", myCheckOk: "✅ Plays", myCheckBad: "❌ Does not play", myCheckUnknown: "⚠️ Not verified", myCheckLimit: "YouTube check: it verifies the video exists and starts playing — whether it is live right now cannot be checked without an API key. HLS check: it verifies the stream playlist loads. Channels that could not be verified are never deleted — they are kept.", myReasonNoVideo: "video not found", myReasonYtError: "YouTube refused playback", myReasonTimeout: "no response", myReasonApiFail: "could not be verified", myReasonHlsFail: "stream did not load", myReasonNotLive: "not live right now — may play later", myExportTitle: "Export my channels", myExportNote: "This file is for checking only — your channels stay on this phone; the file carries only their names and links. Send the file to me (Muse) and I will check every channel and tell you which ones do not play — then tap \"Delete all that do not play\" and they are gone. Playlist channels cannot be made public — most are unauthorized copies; the public site carries only official / authorized streams.", myExportBtn: "Export (JSON)", myExportEmpty: "You have not added any channels — nothing to export.", myExportDone: "Downloaded a file with {n} channels — send it to me.", myExportCopy: "Copied — paste it in the chat to send it.", adultGateText: "This folder contains adult films. Are you 18 or older?", adultGateNote: "They stay only in this folder — never on home, in search, or any other tab.", adultGateYes: "Yes, I am 18+", adultGateNo: "No, take me back", adultGateDeny: "You must be 18 or older to enter.", providerSearchPh: "Search providers…", providersShown: "Showing {shown} of {total} providers", adultSites: "Adult sites", adultSitesNote: "Open in a new tab — these sites play in their own player, not inside this app.", openSite: "Open site", guideTitle: "Help & Guide", guideTopics: "Guide", statusTitle: "Site status", statusVersion: "Version", statusTitles: "titles", statusMovies: "movies", statusSeries: "series", statusNatoks: "natoks", statusChannels: "live channels", statusChecked: "Last checked", statusFixes: "Recent fixes", statusUnknown: "Checking…", guidePlay: "How to play a video", guidePlayS1: "Tap any poster — the video opens in the player.", guidePlayS2: "It can take a few seconds to start — please wait a moment.", guidePlayS3: "Tap ⛶ on top for fullscreen.", guideLive: "How to change a Live TV channel", guideLiveS1: "On the Live TV tab, tap any channel card.", guideLiveS2: "To change channel, close the player and tap another card, or use the ‹ › buttons in the player.", guideLiveS3: "If a channel does not play, the site moves to the next one by itself in about 15 seconds.", guideStuck: "If a video just keeps spinning", guideStuckS1: "Close the site tab fully and open it again — this fixes a stuck old version.", guideStuckS2: "Try another channel or movie — that live stream may have ended.", guideStuckS3: "Check “Site status” above to see when the last check ran.", guideStuckS4: "Videos play in 1080p; on a very slow network it drops to 720p by itself to keep playing — never below 720p.", guideSearch: "How to search", guideSearchS1: "Type a movie, natok or actor name in the search bar on top.", guideSearchS2: "Search works from any tab — it finds movies, series and natoks.", guideWatch: "How to save to Watchlist", guideWatchS1: "Tap a poster to open Details.", guideWatchS2: "Tap “＋ Watchlist” — it is saved in the Watchlist tab.", guideWatchS3: "Tap again to remove it from the watchlist.", guideDownload: "How to download", guideDownloadS1: "Movies with the ⬇ Download badge really can be downloaded — find them in the Downloadable Movies row on Home.", guideDownloadS2: "Tap the movie, press the gold ⬇ Download button, then choose quality (480p up to 4K, only what really exists). YouTube movies cannot be downloaded — YouTube does not allow it.", guideAdult: "The 18+ section", guideAdultS1: "Every tap on the 18+ tab asks the age question again.", guideAdultS2: "Tap “Yes” to enter, “No” to stay on the previous tab.", guideAdultS3: "Nothing 18+ ever appears on Home, in search or in the watchlist.", guideContinue: "Continue Watching", guideContinueS1: "On the Home tab, “Continue watching” shows the movies and series you started but did not finish.", guideContinueS2: "Tap a card and it resumes where you left off — not from the beginning.", guideContinueS3: "Once you finish a video, it leaves this row.", guideContinueS4: "To remove one by hand, tap the ✕ on its card — it only leaves this row." },
  hi: { complaintBtn: "शिकायत / अनुरोध", complaintTitle: "शिकायत / अनुरोध", complaintIntro: "समस्या हो या कोई मूवी चाहिए तो यहाँ लिखें — तुरंत समाधान मिलेगा और आपका संदेश हम तक पहुँचेगा।", complaintCatLabel: "किस तरह की समस्या?", catNotPlaying: "वीडियो नहीं चल रहा", catMovieRequest: "मूवी / नाटक चाहिए", catLiveTv: "Live TV समस्या", catSoundQuality: "साउंड / क्वालिटी समस्या", catOther: "अन्य समस्या", complaintMsgLabel: "अपनी बात लिखें", complaintMsgPh: "जैसे: यह मूवी नहीं चल रही / यह मूवी जोड़ें…", complaintNameLabel: "नाम / संपर्क (वैकल्पिक)", complaintNamePh: "नाम या मोबाइल / ईमेल", complaintSend: "भेजें", complaintNeedMsg: "पहले अपना संदेश लिखें।", installApp: "ऐप इंस्टॉल करें", installHint: "ऊपर दाईं ओर ⋮ दबाएँ → “Install app” / “Add to Home screen” दबाएँ। iPhone पर: Share → “Add to Home Screen”।", installDone: "ऐप इंस्टॉल हो गया 🎉", share: "शेयर करें", copyLink: "लिंक कॉपी करें", linkCopied: "लिंक कॉपी हो गया", shareText: "“{title}” মুভিঘর पर मुफ़्त देखें!", home: "होम", player: "प्लेयर", movies: "फ़िल्में", series: "सीरीज़", natok: "नाटक", other: "अन्य", cartoon: "कार्टून", discover: "खोजें", archive: "आर्काइव", watchlist: "वॉचलिस्ट", history: "हिस्ट्री", clearHistory: "हिस्ट्री साफ़ करें", clearHistoryConfirm: "सारी हिस्ट्री साफ़ करें?", clear: "साफ़ करें", removeFromHistory: "हिस्ट्री से हटाएँ", removeFromContinue: "देखना जारी रखें से हटाएँ", settings: "सेटिंग्स", admin: "एडमिन", searchPh: "फ़िल्में, कलाकार खोजें…", play: "चलाएँ", details: "विवरण", favorite: "पसंदीदा", download: "डाउनलोड", retry: "फिर कोशिश करें", openSource: "सोर्स खोलें", cancel: "रद्द करें", connect: "कनेक्ट करें", trending: "ट्रेंडिंग", allTitles: "सभी टाइटल", showAll: "सभी दिखाएँ", collections: "कलेक्शन", noResults: "कुछ नहीं मिला।", emptyLibrary: "अभी कोई टाइटल नहीं — फ़िल्में लाने के लिए रिपॉज़िटरी जोड़ें।", loadMore: "और लोड करें", continueWatching: "देखना जारी रखें", top10: "टॉप 10", providers: "प्रोवाइडर और Mega Repo", source: "सोर्स", sortRating: "रेटिंग के अनुसार", sortYear: "साल के अनुसार", sortName: "नाम के अनुसार", sortNewest: "सबसे नए पहले", language: "भाषा", accentTheme: "एक्सेंट थीम", density: "कार्ड घनत्व", densityComfort: "आरामदायक", densityCompact: "कॉम्पैक्ट", showHero: "हीरो बैनर दिखाएँ", autoNext: "अगला एपिसोड अपने आप चलाएँ", settingsHint: "सेटिंग्स इसी डिवाइस पर सहेजी जाती हैं।", titles: "टाइटल", upload: "अपलोड", repos: "रिपॉज़िटरी", megaRepo: "Mega Repo", security: "सुरक्षा", pinSetupText: "पहली बार एडमिन PIN सेट करें (कम से कम 4 अंक, 1234/0000 नहीं)।", pinUnlockText: "एडमिन खोलने के लिए PIN डालें।", pinPh: "PIN", pinPh2: "PIN फिर से", setPin: "PIN सेट करें", unlock: "अनलॉक करें", changePin: "PIN बदलें", lockNow: "अभी लॉक करें", wipeData: "सारा लोकल डेटा मिटाएँ", securityNote: "PIN केवल PBKDF2 हैश के रूप में सहेजा जाता है। 5 गलत प्रयासों पर एडमिन 15 मिनट के लिए लॉक हो जाता है। 30 मिनट निष्क्रिय रहने पर सत्र अपने आप लॉक हो जाता है।", addTitle: "टाइटल जोड़ें", fName: "नाम *", fGenre: "शैली", fYear: "साल", fLang: "भाषा", fVideo: "वीडियो लिंक (http/https)", fPoster: "पोस्टर लिंक (वैकल्पिक)", fDesc: "विवरण", uploadText: "अपना वीडियो / पोस्टर / सबटाइटल अपलोड करें — इसी डिवाइस पर सहेजा जाएगा। केवल अपना या लाइसेंस प्राप्त कंटेंट अपलोड करें।", videoFile: "वीडियो फ़ाइल (video/*, अधिकतम 200MB)", posterFile: "पोस्टर इमेज (image/*)", subFile: "सबटाइटल (.srt / .vtt)", saveUpload: "अपलोड सेव करें", repoUrl: "रिपॉज़िटरी URL (repo.json)", addRepo: "रिपॉज़िटरी जोड़ें", jsonImport: "JSON पेस्ट-इम्पोर्ट (अधिकतम 500)", importJson: "इम्पोर्ट करें", syncNow: "अभी सिंक करें", footerNote: "केवल मुफ़्त, पब्लिक डोमेन और अधिकृत कंटेंट — कोई पायरेटेड सोर्स नहीं।", footerFine: "लाइब्रेरी और सेटिंग्स इस डिवाइस के ब्राउज़र में सहेजी जाती हैं।", tmdbKeyPh: "TMDb API key (वैकल्पिक)", tmdbNotConfigured: "TMDb अभी जुड़ा नहीं है — ऊपर अपनी मुफ़्त API key डालें। key केवल इस सत्र की मेमोरी में रहती है, कहीं सहेजी नहीं जाती।", loading: "लोड हो रहा है…", loadError: "वीडियो लोड नहीं हुआ — धीमा नेटवर्क या व्यस्त सर्वर होने पर ऐसा होता है। फिर से कोशिश करें, या सोर्स लिंक सीधे खोलें।", slowNet: "धीमा नेटवर्क — थोड़ा बफ़र हो रहा है…", syncOk: "मेगा रेपो सिंक हुआ", syncFail: "लाइव सिंक नहीं हुआ — सहेजा गया कैटलॉग चल रहा है", bakedCatalog: "सेव किया कैटलॉग", addedWatch: "वॉचलिस्ट में जोड़ा गया", removedWatch: "वॉचलिस्ट से हटाया गया", addedFav: "पसंदीदा में जोड़ा गया", removedFav: "पसंदीदा से हटाया गया", pinSet: "PIN सेट हुआ", pinWrong: "गलत PIN", pinWeak: "कमज़ोर PIN — दूसरा चुनें", pinMismatch: "PIN मेल नहीं खाते", pinChanged: "PIN बदल गया", lockedOut: "कई गलत PIN — 15 मिनट के लिए लॉक", unlocked: "एडमिन अनलॉक हुआ", importOk: "इम्पोर्ट पूरा हुआ", importFail: "इम्पोर्ट विफल — JSON जाँचें", repoAdded: "रिपो जोड़ा गया", repoRemoved: "रिपो हटाया गया", syncing: "सिंक हो रहा है…", downloaded: "डाउनलोड पूरा", dlFailed: "डाउनलोड विफल", dlYt: "YouTube वीडियो इस साइट से डाउनलोड नहीं किए जा सकते — YouTube डाउनलोड की अनुमति नहीं देता। कृपया ऑनलाइन देखें।", dlLive: "लाइव स्ट्रीम डाउनलोड नहीं की जा सकतीं।", dlBig: "यह फ़ाइल बहुत बड़ी है — सीधा लिंक खोला है, वहाँ Download पर टैप करें।", dlOpenLink: "सीधा लिंक खोला है — वीडियो पर लॉन्ग-प्रेस करें और Download पर टैप करें।", dlPick: "आकार चुनें", pipFailed: "इस वीडियो के लिए पिक्चर-इन-पिक्चर उपलब्ध नहीं है", nextEp: "अगला एपिसोड", quality: "क्वालिटी", speed: "स्पीड", subs: "सबटाइटल", audio: "ऑडियो", noSubs: "कोई सबटाइटल नहीं", subLoaded: "सबटाइटल लोड हुआ", uploadSaved: "अपलोड सहेजा गया", titleSaved: "शीर्षक सहेजा गया", titleDeleted: "शीर्षक हटाया गया", confirmDelete: "इसे डिलीट करें?", episodes: "एपिसोड", sleepTimer: "स्लीप टाइमर", sleepOff: "बंद", sleepPaused: "स्लीप टाइमर — वीडियो रुका।", lockedNote: "लॉक है — अनलॉक के लिए 🔒 पर टैप करें", unlockedNote: "अनलॉक हो गया", fitFit: "फ़िट", fitCrop: "क्रॉप", fitStretch: "स्ट्रेच", season: "एपिसोड", noKey: "खोज के लिए key चाहिए", searching: "खोज रहे हैं…", archiveNote: "Internet Archive पब्लिक डोमेन फीचर फ़िल्में — 29,657 असली फ़िल्में।", providersNote: "प्रोवाइडर केवल डेटा हैं — कोई कोड कभी नहीं चलाया जाता।", localOnly: "इस डिवाइस पर", resumeFrom: "यहाँ से जारी रखें", watchProviders: "कहाँ देखें (कानूनी)", noAudioTracks: "कोई वैकल्पिक ऑडियो ट्रैक नहीं", liveSync: "लाइव सिंक", savedCatalog: "सेव किया कैटलॉग", livetv: "📺 Live TV", live: "LIVE", liveTvNote: "चैनलों के आधिकारिक YouTube लाइव स्ट्रीम।", catAll: "सभी", catBd: "बांग्लादेश", catPk: "पाकिस्तान", catIn: "भारत", catIntl: "अंतरराष्ट्रीय", catRel: "धार्मिक", catEnt: "मनोरंजन", catMusic: "संगीत", catKids: "बच्चे", channels: "चैनल", addChannel: "चैनल जोड़ें", cfName: "चैनल का नाम *", cfTypeYt: "YouTube लाइव ID", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "YouTube लाइव ID — 11 अक्षर (v=… के बाद वाला हिस्सा)", cfSrcHls: "m3u8 लिंक — https://…/….m3u8", channelHelp: "वीडियो लिंक के v=… हिस्से में YouTube लाइव ID ढूँढें (जैसे youtube.com/watch?v=AbCdEfGhIjK — AbCdEfGhIjK वाला हिस्सा)। m3u8 एक IPTV/लाइव-स्ट्रीम पता है — यह .m3u8 पर खत्म होता है। यहाँ जोड़े चैनल सिर्फ़ इस डिवाइस पर सेव होते हैं — दूसरे विज़िटर उन्हें नहीं देखते।", chAdded: "चैनल जुड़ गया", chRemoved: "चैनल हटा दिया", chInvalid: "मान्य YouTube ID (11 अक्षर) या .m3u8 लिंक डालें", chExists: "यह चैनल पहले से जोड़ा गया था", chMine: "मेरे", prevCh: "पिछला चैनल", nextCh: "अगला चैनल", cast: "कास्ट", castYtNote: "YouTube वीडियो सीधे कास्ट नहीं किए जा सकते — Chrome के ⋮ मेनू → “Cast…” इस्तेमाल करें, अपना TV चुनें, और वीडियो वहाँ चलेगा।", castStarted: "TV पर चल रहा है — फ़ोन बंद होने पर भी चलता रहेगा", castFailed: "कास्ट नहीं हो सका — देखें कि TV और फ़ोन एक ही Wi-Fi पर हैं", castStopped: "कास्टिंग बंद हो गई", linkoutTitle: "कोई लाइव स्ट्रीम नहीं — YouTube पर देखें", linkoutNote: "इन चैनलों का कोई 24/7 लाइव स्ट्रीम नहीं है — चैनल का आधिकारिक YouTube पेज नए टैब में खोलने के लिए कार्ड पर टैप करें।", watchOnYt: "YouTube पर देखें", testLink: "लिंक टेस्ट करें", testingLink: "लिंक टेस्ट हो रहा है…", testOk: "लिंक काम करता है — स्ट्रीम लोड हो गया। आप चैनल जोड़ सकते हैं।", testFail: "लिंक लोड नहीं हुआ — पता जाँचकर फिर कोशिश करें।", testNeedUrl: "पहले HLS प्रकार चुनें और .m3u8 लिंक पेस्ट करें।", m3u8HelpTitle: "m3u8 लिंक कैसे ढूँढें", m3u8Help1: "m3u8 लिंक लाइव स्ट्रीम का पता है — यह .m3u8 पर खत्म होता है।", m3u8Help2: "IPTV/m3u प्लेलिस्ट फ़ाइल (.m3u या .m3u8) खोलें — लिंक हर चैनल के नाम के नीचे वाली लाइन पर होता है। उसे कॉपी करें।", m3u8Help3: "या, Chrome में Chrome Web Store से स्ट्रीम-डिटेक्टर एक्सटेंशन (जैसे HLS Downloader) इंस्टॉल करें, स्ट्रीम चलाएँ, और एक्सटेंशन आपको उसका .m3u8 पता दिखाएगा — उसे कॉपी करें।", m3u8Help4: "ऊपर HLS / IPTV (.m3u8) प्रकार चुनें, कॉपी किया लिंक पेस्ट करें, फिर “लिंक टेस्ट करें” पर टैप करें।", m3u8Help5: "चैनल सिर्फ़ तब जोड़ें जब टेस्ट सफल हो — असफल लिंक नहीं चलेगा। सिर्फ़ आधिकारिक / अधिकृत स्ट्रीम लिंक इस्तेमाल करें।", plTitle: "प्लेलिस्ट से इम्पोर्ट करें", plNote: "प्लेलिस्ट चैनल सिर्फ़ इस डिवाइस पर रहते हैं — दूसरे विज़िटर उन्हें नहीं देखेंगे।", plUrlPh: "प्लेलिस्ट लिंक (.m3u / .m3u8)", plFetch: "इम्पोर्ट करें", plPaste: "टेक्स्ट से इम्पोर्ट करें", plTextPh: "या M3U टेक्स्ट यहाँ पेस्ट करें…", plAllGroups: "सभी ग्रुप", plFound: "प्लेलिस्ट में {n} चैनल मिले।", plTruncated: "पहले 200 दिखा रहे हैं — प्लेलिस्ट में और हैं।", plSkipped: "{n} छोड़े गए (खराब लिंक या पहले से जोड़े)।", plAdded: "{n} चैनल जुड़ गए।", plFetchFail: "प्लेलिस्ट लोड नहीं हो सकी — लिंक जाँचें (कुछ सर्वर सीधी लोडिंग रोकते हैं)। इसके बजाय M3U टेक्स्ट पेस्ट करके देखें।", plNoUrl: "पहले प्लेलिस्ट लिंक (.m3u / .m3u8) पेस्ट करें।", plNoText: "पहले M3U टेक्स्ट पेस्ट करें।", plEmpty: "इस प्लेलिस्ट में कोई चैनल नहीं मिला।", plImport: "चुने चैनल जोड़ें", plSelected: "{n} चुने गए", plPresets: "लोकप्रिय प्लेलिस्ट:", notLive: "अभी लाइव नहीं है — चैनल के वीडियो देखने के लिए नीचे बटन पर टैप करें।", watchVideos: "चैनल के वीडियो देखें", videosShort: "वीडियो", recording: "रिकॉर्डिंग", surfingNext: "यह चैनल लाइव नहीं है — अगला लाइव चैनल ढूँढ रहे हैं…", shiftNext: "यह चैनल नहीं चल रहा — अगले पर जा रहे हैं…", retrying: "फिर कोशिश कर रहे हैं…", notLiveBadge: "वीडियो", liveEndedReload: "लाइव स्ट्रीम खत्म हो गया — नया लाइव स्ट्रीम लोड हो रहा है…", myCheckTitle: "मेरे चैनल जाँचें", myCheckNote: "आपके जोड़े चैनलों को एक-एक करके जाँचता है और दिखाता है कौन से चलते हैं और कौन से नहीं। सिर्फ़ आपके चैनल जाँचे जाते हैं — साइट के चैनल अछूते रहते हैं।", myCheckBtn: "सभी जाँचें", myCheckStop: "रोकें", myCheckEmpty: "आपने कोई चैनल नहीं जोड़ा है।", myCheckProgress: "जाँच रहे हैं {done}/{total}…", myCheckDone: "{ok} चलते हैं, {bad} नहीं चलते, {unk} सत्यापित नहीं हो सके।", myCheckStopped: "जाँच रुक गई — {done} जाँचे गए।", myDelDead: "जो नहीं चलते, सभी डिलीट करें", myDelDeadConfirm: "जो नहीं चलते, वे {n} चैनल डिलीट करें। ठीक है?", myDelDeadDone: "{n} चैनल डिलीट हो गए।", myDelAll: "मेरे सभी चैनल डिलीट करें", myDelAllConfirm: "आपके जोड़े सभी {n} चैनल डिलीट करें। साइट के चैनल, फ़िल्में, सेटिंग्स और PIN बने रहेंगे। ठीक है?", myDelAllDone: "आपके सभी चैनल डिलीट हो गए।", myCheckOk: "✅ चलता है", myCheckBad: "❌ नहीं चलता", myCheckUnknown: "⚠️ सत्यापित नहीं", myCheckLimit: "YouTube जाँच: यह सत्यापित करती है कि वीडियो मौजूद है और चलना शुरू करता है — अभी लाइव है या नहीं, यह API key के बिना नहीं जाँचा जा सकता। HLS जाँच: यह सत्यापित करती है कि स्ट्रीम प्लेलिस्ट लोड होती है। जो चैनल सत्यापित नहीं हो सके, वे कभी डिलीट नहीं होते — रखे जाते हैं।", myReasonNoVideo: "वीडियो नहीं मिला", myReasonYtError: "YouTube ने चलाने से मना किया", myReasonTimeout: "कोई जवाब नहीं", myReasonApiFail: "सत्यापित नहीं हो सका", myReasonHlsFail: "स्ट्रीम लोड नहीं हुआ", myReasonNotLive: "अभी लाइव नहीं — बाद में चल सकता है", myExportTitle: "मेरे चैनल एक्सपोर्ट करें", myExportNote: "यह फ़ाइल सिर्फ़ जाँच के लिए है — आपके चैनल इस फ़ोन पर रहते हैं; फ़ाइल में सिर्फ़ उनके नाम और लिंक हैं। फ़ाइल मुझे (Muse) भेजें और मैं हर चैनल जाँचकर बताऊँगा कौन से नहीं चलते — फिर \"जो नहीं चलते, सभी डिलीट करें\" पर टैप करें और वे चले जाएँगे। प्लेलिस्ट चैनल सार्वजनिक नहीं किए जा सकते — अधिकांश अनधिकृत कॉपी हैं; सार्वजनिक साइट पर सिर्फ़ आधिकारिक / अधिकृत स्ट्रीम हैं।", myExportBtn: "एक्सपोर्ट (JSON)", myExportEmpty: "आपने कोई चैनल नहीं जोड़ा है — एक्सपोर्ट करने को कुछ नहीं।", myExportDone: "{n} चैनलों वाली फ़ाइल डाउनलोड हो गई — मुझे भेजें।", myExportCopy: "कॉपी हो गया — भेजने के लिए चैट में पेस्ट करें।", adultGateText: "इस फ़ोल्डर में वयस्क फ़िल्में हैं। क्या आप 18 या उससे बड़े हैं?", adultGateNote: "वे सिर्फ़ इसी फ़ोल्डर में रहते हैं — कभी होम, सर्च या किसी अन्य टैब पर नहीं।", adultGateYes: "हाँ, मैं 18+ हूँ", adultGateNo: "नहीं, मुझे वापस ले जाएँ", adultGateDeny: "प्रवेश के लिए आपका 18 या उससे बड़ा होना ज़रूरी है।", providerSearchPh: "प्रोवाइडर खोजें…", providersShown: "{total} में से {shown} प्रोवाइडर दिखा रहे हैं", adultSites: "वयस्क साइटें", adultSitesNote: "नए टैब में खोलें — ये साइटें अपने प्लेयर में चलती हैं, इस ऐप के अंदर नहीं।", openSite: "साइट खोलें", guideTitle: "मदद और गाइड", guideTopics: "गाइड", statusTitle: "साइट की स्थिति", statusVersion: "वर्ज़न", statusTitles: "टाइटल", statusMovies: "फ़िल्में", statusSeries: "सीरीज़", statusNatoks: "नाटक", statusChannels: "लाइव चैनल", statusChecked: "अंतिम जाँच", statusFixes: "हाल के सुधार", statusUnknown: "जाँच रहे हैं…", guidePlay: "वीडियो कैसे चलाएँ", guidePlayS1: "किसी पोस्टर पर टैप करें — वीडियो प्लेयर में खुलता है।", guidePlayS2: "शुरू होने में कुछ सेकंड लग सकते हैं — कृपया थोड़ा इंतज़ार करें।", guidePlayS3: "फ़ुलस्क्रीन के लिए ऊपर ⛶ पर टैप करें।", guideLive: "Live TV चैनल कैसे बदलें", guideLiveS1: "Live TV टैब पर, किसी चैनल कार्ड पर टैप करें।", guideLiveS2: "चैनल बदलने के लिए प्लेयर बंद करके दूसरे कार्ड पर टैप करें, या प्लेयर में ‹ › बटन इस्तेमाल करें।", guideLiveS3: "अगर चैनल नहीं चलता, तो साइट लगभग 15 सेकंड में खुद अगले पर चली जाती है।", guideStuck: "अगर वीडियो बस घूमता रहे", guideStuckS1: "साइट टैब पूरी तरह बंद करके फिर खोलें — इससे अटका पुराना वर्ज़न ठीक होता है।", guideStuckS2: "दूसरा चैनल या फ़िल्म आज़माएँ — वह लाइव स्ट्रीम खत्म हो चुका होगा।", guideStuckS3: "अंतिम जाँच कब हुई, देखने के लिए ऊपर “साइट की स्थिति” जाँचें।", guideStuckS4: "वीडियो 1080p में चलते हैं; बहुत धीमे नेटवर्क पर चलते रहने के लिए खुद 720p पर आ जाते हैं — कभी 720p से नीचे नहीं।", guideSearch: "कैसे खोजें", guideSearchS1: "ऊपर सर्च बार में फ़िल्म, नाटक या कलाकार का नाम लिखें।", guideSearchS2: "सर्च किसी भी टैब से काम करता है — यह फ़िल्में, सीरीज़ और नाटक ढूँढता है।", guideWatch: "वॉचलिस्ट में कैसे सेव करें", guideWatchS1: "विवरण खोलने के लिए पोस्टर पर टैप करें।", guideWatchS2: "“＋ वॉचलिस्ट” पर टैप करें — यह वॉचलिस्ट टैब में सेव हो जाता है।", guideWatchS3: "वॉचलिस्ट से हटाने के लिए फिर टैप करें।", guideDownload: "कैसे डाउनलोड करें", guideDownloadS1: "YouTube वीडियो इस साइट से डाउनलोड नहीं किए जा सकते — YouTube इसकी अनुमति नहीं देता।", guideDownloadS2: "सीधी फ़ाइलों (MP4) के लिए Download बटन पर टैप करें।", guideAdult: "18+ सेक्शन", guideAdultS1: "18+ टैब पर हर टैप उम्र का सवाल फिर पूछता है।", guideAdultS2: "प्रवेश के लिए “हाँ”, पिछले टैब पर रहने के लिए “नहीं” पर टैप करें।", guideAdultS3: "18+ कुछ भी कभी होम, सर्च या वॉचलिस्ट में नहीं दिखता।", guideContinue: "देखना जारी रखें", guideContinueS1: "होम टैब पर “देखना जारी रखें” वे फ़िल्में और सीरीज़ दिखाता है जो आपने शुरू कीं पर खत्म नहीं कीं।", guideContinueS2: "कार्ड पर टैप करें और यह वहीं से जारी होता है जहाँ आपने छोड़ा था — शुरुआत से नहीं।", guideContinueS3: "वीडियो खत्म करते ही यह इस पंक्ति से हट जाता है।", guideContinueS4: "हाथ से हटाने के लिए उसके कार्ड पर ✕ पर टैप करें — यह सिर्फ़ इस पंक्ति से हटता है।" },
  es: { complaintBtn: "Reportar / Pedir", complaintTitle: "Reportar / Pedir", complaintIntro: "Cuéntanos un problema o una película que quieras: recibes la solución al instante y tu mensaje nos llega.", complaintCatLabel: "¿Qué tipo de problema?", catNotPlaying: "El video no reproduce", catMovieRequest: "Quiero una película", catLiveTv: "Problema de Live TV", catSoundQuality: "Problema de sonido / calidad", catOther: "Otro problema", complaintMsgLabel: "Tu mensaje", complaintMsgPh: "ej.: esta película no reproduce / añade esta película…", complaintNameLabel: "Nombre / contacto (opcional)", complaintNamePh: "Nombre o móvil / correo", complaintSend: "Enviar", complaintNeedMsg: "Escribe tu mensaje primero.", installApp: "Instalar la app", installHint: "Toca ⋮ arriba a la derecha → “Install app” / “Add to Home screen”. En iPhone: Compartir → “Add to Home Screen”.", installDone: "App instalada 🎉", share: "Compartir", copyLink: "Copiar enlace", linkCopied: "Enlace copiado", shareText: "¡Mira “{title}” gratis en মুভিঘর!", home: "Inicio", player: "Reproductor", movies: "Películas", series: "Series", natok: "Natok", other: "Otros", cartoon: "Dibujos", discover: "Descubrir", archive: "Archivo", watchlist: "Mi lista", history: "Historial", clearHistory: "Borrar historial", clearHistoryConfirm: "¿Borrar todo el historial?", clear: "Borrar", removeFromHistory: "Quitar del historial", removeFromContinue: "Quitar de Seguir viendo", settings: "Ajustes", admin: "Admin", searchPh: "Buscar películas, actores…", play: "Reproducir", details: "Detalles", favorite: "Favorito", download: "Descargar", retry: "Intentar de nuevo", openSource: "Abrir fuente", cancel: "Cancelar", connect: "Conectar", trending: "Tendencias", allTitles: "Todos los títulos", showAll: "Mostrar todo", collections: "Colecciones", noResults: "No se encontró nada.", emptyLibrary: "Aún no hay títulos — añade un repositorio para traer películas aquí.", loadMore: "Cargar más", continueWatching: "Seguir viendo", top10: "Top 10", providers: "Proveedores y Mega Repo", source: "Fuente", sortRating: "Por valoración", sortYear: "Por año", sortName: "Por nombre", sortNewest: "Más recientes primero", language: "Idioma", accentTheme: "Tema de acento", density: "Densidad de tarjetas", densityComfort: "Cómoda", densityCompact: "Compacta", showHero: "Mostrar banner principal", autoNext: "Reproducir siguiente episodio automáticamente", settingsHint: "Los ajustes se guardan solo en este dispositivo.", titles: "Títulos", upload: "Subir", repos: "Repositorios", megaRepo: "Mega Repo", security: "Seguridad", pinSetupText: "Establece tu PIN de administrador por primera vez (al menos 4 dígitos, no 1234/0000).", pinUnlockText: "Introduce el PIN para abrir el admin.", pinPh: "PIN", pinPh2: "PIN otra vez", setPin: "Establecer PIN", unlock: "Desbloquear", changePin: "Cambiar PIN", lockNow: "Bloquear ahora", wipeData: "Borrar todos los datos locales", securityNote: "El PIN se guarda solo como hash PBKDF2. 5 intentos fallidos bloquean el admin 15 minutos. La sesión se bloquea sola tras 30 minutos de inactividad.", addTitle: "Añadir título", fName: "Nombre *", fGenre: "Género", fYear: "Año", fLang: "Idioma", fVideo: "Enlace de video (http/https)", fPoster: "Enlace del póster (opcional)", fDesc: "Descripción", uploadText: "Sube tu propio vídeo / póster / subtítulo — se guarda solo en este dispositivo. Sube solo contenido propio o con licencia.", videoFile: "Archivo de video (video/*, máx. 200MB)", posterFile: "Imagen del póster (image/*)", subFile: "Subtítulos (.srt / .vtt)", saveUpload: "Guardar subida", repoUrl: "URL del repositorio (repo.json)", addRepo: "Añadir repositorio", jsonImport: "Importar pegando JSON (máx. 500)", importJson: "Importar", syncNow: "Sincronizar ahora", footerNote: "Solo contenido gratuito, de dominio público y autorizado — sin fuentes piratas.", footerFine: "La biblioteca y los ajustes se guardan en el navegador de este dispositivo.", tmdbKeyPh: "Clave API de TMDb (opcional)", tmdbNotConfigured: "TMDb aún no está conectado — introduce tu clave API gratuita arriba. La clave vive solo en la memoria de esta sesión, nunca se guarda.", loading: "Cargando…", loadError: "El vídeo no se cargó — pasa con red lenta o servidor ocupado. Inténtalo de nuevo o abre la fuente directamente.", slowNet: "Red lenta — cargando un poco…", syncOk: "Mega Repo sincronizado", syncFail: "La sincronización en vivo falló — se usa el catálogo guardado", bakedCatalog: "Catálogo guardado", addedWatch: "Añadido a Mi lista", removedWatch: "Quitado de Mi lista", addedFav: "Añadido a favoritos", removedFav: "Quitado de favoritos", pinSet: "PIN establecido", pinWrong: "PIN incorrecto", pinWeak: "PIN débil — elige otro", pinMismatch: "Los PIN no coinciden", pinChanged: "PIN cambiado", lockedOut: "Demasiados PIN incorrectos — bloqueado 15 minutos", unlocked: "Admin desbloqueado", importOk: "Importación completa", importFail: "Importación fallida — revisa el JSON", repoAdded: "Repositorio añadido", repoRemoved: "Repositorio eliminado", syncing: "Sincronizando…", downloaded: "Descarga completa", dlFailed: "La descarga falló", dlYt: "Los videos de YouTube no se pueden descargar desde este sitio — YouTube no permite descargas. Míralo en línea, por favor.", dlLive: "Las transmisiones en vivo no se pueden descargar.", dlBig: "Este archivo es muy grande — se abrió el enlace directo, toca Descargar allí.", dlOpenLink: "Se abrió el enlace directo — mantén presionado el video y toca Descargar.", dlPick: "Elige un tamaño", pipFailed: "La imagen en imagen no está disponible para este video", nextEp: "Siguiente episodio", quality: "Calidad", speed: "Velocidad", subs: "Subtítulos", audio: "Audio", noSubs: "Sin subtítulos", subLoaded: "Subtítulo cargado", uploadSaved: "Subida guardada", titleSaved: "Título guardado", titleDeleted: "Título eliminado", confirmDelete: "¿Eliminarlo?", episodes: "Episodios", sleepTimer: "Temporizador de apagado", sleepOff: "Desactivado", sleepPaused: "Temporizador de apagado — video pausado.", lockedNote: "Bloqueado — toca 🔒 para desbloquear", unlockedNote: "Desbloqueado", fitFit: "Ajustar", fitCrop: "Recortar", fitStretch: "Estirar", season: "Episodio", noKey: "Descubrir necesita una clave", searching: "Buscando…", archiveNote: "Películas de dominio público de Internet Archive — 29.657 películas reales.", providersNote: "Los proveedores son solo datos — nunca se ejecuta código.", localOnly: "En este dispositivo", resumeFrom: "Continuar desde aquí", watchProviders: "Dónde ver (legal)", noAudioTracks: "Sin pistas de audio alternativas", liveSync: "Sincronización en vivo", savedCatalog: "Catálogo guardado", livetv: "📺 Live TV", live: "EN VIVO", liveTvNote: "Transmisiones en vivo oficiales de YouTube de los canales.", catAll: "Todos", catBd: "Bangladés", catPk: "Pakistán", catIn: "India", catIntl: "Internacional", catRel: "Religioso", catEnt: "Entretenimiento", catMusic: "Música", catKids: "Niños", channels: "Canales", addChannel: "Añadir canal", cfName: "Nombre del canal *", cfTypeYt: "ID en vivo de YouTube", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "ID en vivo de YouTube — 11 caracteres (la parte después de v=…)", cfSrcHls: "Enlace m3u8 — https://…/….m3u8", channelHelp: "Encuentra un ID en vivo de YouTube en la parte v=… de un enlace de video (p. ej. youtube.com/watch?v=AbCdEfGhIjK — la parte AbCdEfGhIjK). Un m3u8 es una dirección IPTV/transmisión en vivo — termina en .m3u8. Los canales añadidos aquí se guardan solo en este dispositivo — otros visitantes no los ven.", chAdded: "Canal añadido", chRemoved: "Canal eliminado", chInvalid: "Introduce un ID válido de YouTube (11 caracteres) o un enlace .m3u8", chExists: "Este canal ya fue añadido", chMine: "Míos", prevCh: "Canal anterior", nextCh: "Canal siguiente", cast: "Transmitir", castYtNote: "Los videos de YouTube no se pueden transmitir directamente — usa el menú ⋮ de Chrome → “Transmitir…”, elige tu TV y el video se reproducirá allí.", castStarted: "Reproduciendo en la TV — sigue aunque se cierre el teléfono", castFailed: "No se pudo transmitir — comprueba que la TV y el teléfono estén en el mismo Wi-Fi", castStopped: "Transmisión detenida", linkoutTitle: "Sin transmisión en vivo — míralo en YouTube", linkoutNote: "Estos canales no tienen transmisión en vivo 24/7 — toca una tarjeta para abrir la página oficial de YouTube del canal en una pestaña nueva.", watchOnYt: "Ver en YouTube", testLink: "Probar enlace", testingLink: "Probando enlace…", testOk: "El enlace funciona — la transmisión cargó. Puedes añadir el canal.", testFail: "El enlace no cargó — comprueba la dirección e inténtalo de nuevo.", testNeedUrl: "Elige primero el tipo HLS y pega un enlace .m3u8.", m3u8HelpTitle: "Cómo encontrar un enlace m3u8", m3u8Help1: "Un enlace m3u8 es la dirección de una transmisión en vivo — termina en .m3u8.", m3u8Help2: "Abre un archivo de lista IPTV/m3u (.m3u o .m3u8) — el enlace está en la línea bajo el nombre de cada canal. Cópialo.", m3u8Help3: "O, en Chrome, instala una extensión detectora de transmisiones (por ejemplo HLS Downloader) desde Chrome Web Store, reproduce la transmisión y la extensión te mostrará su dirección .m3u8 — cópiala.", m3u8Help4: "Elige arriba el tipo HLS / IPTV (.m3u8), pega el enlace copiado y toca “Probar enlace”.", m3u8Help5: "Añade el canal solo si la prueba funciona — un enlace fallido no se reproducirá. Usa solo enlaces de transmisión oficiales / autorizados.", plTitle: "Importar desde lista", plNote: "Los canales de la lista se quedan solo en este dispositivo — otros visitantes no los verán.", plUrlPh: "Enlace de lista (.m3u / .m3u8)", plFetch: "Importar", plPaste: "Importar desde texto", plTextPh: "O pega texto M3U aquí…", plAllGroups: "Todos los grupos", plFound: "{n} canales encontrados en la lista.", plTruncated: "Mostrando los primeros 200 — la lista tiene más.", plSkipped: "{n} omitidos (enlace malo o ya añadidos).", plAdded: "{n} canales añadidos.", plFetchFail: "No se pudo cargar la lista — comprueba el enlace (algunos servidores bloquean la carga directa). Prueba pegando el texto M3U.", plNoUrl: "Pega primero un enlace de lista (.m3u / .m3u8).", plNoText: "Pega primero texto M3U.", plEmpty: "No se encontraron canales en esta lista.", plImport: "Añadir canales seleccionados", plSelected: "{n} seleccionados", plPresets: "Listas populares:", notLive: "No está en vivo ahora — toca el botón de abajo para ver los videos del canal.", watchVideos: "Ver los videos del canal", videosShort: "Videos", recording: "Grabación", surfingNext: "Este canal no está en vivo — buscando el siguiente canal en vivo…", shiftNext: "Este canal no se reproduce — pasando al siguiente…", retrying: "Intentando de nuevo…", notLiveBadge: "Videos", liveEndedReload: "La transmisión en vivo terminó — cargando la nueva…", myCheckTitle: "Comprobar mis canales", myCheckNote: "Comprueba tus canales añadidos uno por uno y muestra cuáles se reproducen y cuáles no. Solo se comprueban tus canales — los del sitio no se tocan.", myCheckBtn: "Comprobar todos", myCheckStop: "Detener", myCheckEmpty: "No has añadido ningún canal.", myCheckProgress: "Comprobando {done}/{total}…", myCheckDone: "{ok} se reproducen, {bad} no se reproducen, {unk} no se pudieron verificar.", myCheckStopped: "Comprobación detenida — {done} comprobados.", myDelDead: "Eliminar todos los que no se reproducen", myDelDeadConfirm: "Eliminar {n} canales que no se reproducen. ¿OK?", myDelDeadDone: "{n} canales eliminados.", myDelAll: "Eliminar TODOS mis canales", myDelAllConfirm: "Eliminar TODOS tus {n} canales añadidos. Los canales del sitio, películas, ajustes y PIN se quedan. ¿OK?", myDelAllDone: "Todos tus canales fueron eliminados.", myCheckOk: "✅ Se reproduce", myCheckBad: "❌ No se reproduce", myCheckUnknown: "⚠️ No verificado", myCheckLimit: "Comprobación de YouTube: verifica que el video existe y empieza a reproducirse — si está en vivo ahora no se puede comprobar sin una clave API. Comprobación HLS: verifica que la lista de la transmisión carga. Los canales que no se pudieron verificar nunca se eliminan — se conservan.", myReasonNoVideo: "video no encontrado", myReasonYtError: "YouTube rechazó la reproducción", myReasonTimeout: "sin respuesta", myReasonApiFail: "no se pudo verificar", myReasonHlsFail: "la transmisión no cargó", myReasonNotLive: "no está en vivo ahora — puede reproducirse luego", myExportTitle: "Exportar mis canales", myExportNote: "Este archivo es solo para comprobar — tus canales se quedan en este teléfono; el archivo lleva solo sus nombres y enlaces. Envíame el archivo (a Muse) y comprobaré cada canal y te diré cuáles no se reproducen — luego toca \"Eliminar todos los que no se reproducen\" y desaparecerán. Los canales de lista no se pueden hacer públicos — la mayoría son copias no autorizadas; el sitio público lleva solo transmisiones oficiales / autorizadas.", myExportBtn: "Exportar (JSON)", myExportEmpty: "No has añadido ningún canal — nada que exportar.", myExportDone: "Archivo descargado con {n} canales — envíamelo.", myExportCopy: "Copiado — pégalo en el chat para enviarlo.", adultGateText: "Esta carpeta contiene películas para adultos. ¿Tienes 18 años o más?", adultGateNote: "Se quedan solo en esta carpeta — nunca en inicio, en la búsqueda ni en otra pestaña.", adultGateYes: "Sí, tengo 18+", adultGateNo: "No, llévame de vuelta", adultGateDeny: "Debes tener 18 años o más para entrar.", providerSearchPh: "Buscar proveedores…", providersShown: "Mostrando {shown} de {total} proveedores", adultSites: "Sitios para adultos", adultSitesNote: "Ábrelos en una pestaña nueva — estos sitios se reproducen en su propio reproductor, no dentro de esta app.", openSite: "Abrir sitio", guideTitle: "Ayuda y guía", guideTopics: "Guía", statusTitle: "Estado del sitio", statusVersion: "Versión", statusTitles: "títulos", statusMovies: "películas", statusSeries: "series", statusNatoks: "natoks", statusChannels: "canales en vivo", statusChecked: "Última comprobación", statusFixes: "Correcciones recientes", statusUnknown: "Comprobando…", guidePlay: "Cómo reproducir un video", guidePlayS1: "Toca cualquier póster — el video se abre en el reproductor.", guidePlayS2: "Puede tardar unos segundos en empezar — espera un momento, por favor.", guidePlayS3: "Toca ⛶ arriba para pantalla completa.", guideLive: "Cómo cambiar un canal de Live TV", guideLiveS1: "En la pestaña Live TV, toca cualquier tarjeta de canal.", guideLiveS2: "Para cambiar de canal, cierra el reproductor y toca otra tarjeta, o usa los botones ‹ › del reproductor.", guideLiveS3: "Si un canal no se reproduce, el sitio pasa al siguiente por sí solo en unos 15 segundos.", guideStuck: "Si un video se queda girando", guideStuckS1: "Cierra del todo la pestaña del sitio y ábrela de nuevo — esto arregla una versión antigua atascada.", guideStuckS2: "Prueba otro canal o película — esa transmisión en vivo puede haber terminado.", guideStuckS3: "Consulta “Estado del sitio” arriba para ver cuándo fue la última comprobación.", guideStuckS4: "Los videos se reproducen en 1080p; con una red muy lenta bajan solos a 720p para seguir — nunca por debajo de 720p.", guideSearch: "Cómo buscar", guideSearchS1: "Escribe el nombre de una película, natok o actor en la barra de búsqueda de arriba.", guideSearchS2: "La búsqueda funciona desde cualquier pestaña — encuentra películas, series y natoks.", guideWatch: "Cómo guardar en Mi lista", guideWatchS1: "Toca un póster para abrir Detalles.", guideWatchS2: "Toca “＋ Mi lista” — se guarda en la pestaña Mi lista.", guideWatchS3: "Toca otra vez para quitarlo de tu lista.", guideDownload: "Cómo descargar", guideDownloadS1: "Los videos de YouTube no se pueden descargar desde este sitio — YouTube no lo permite.", guideDownloadS2: "Para archivos directos (MP4), toca el botón Descargar.", guideAdult: "La sección 18+", guideAdultS1: "Cada toque en la pestaña 18+ pregunta de nuevo la edad.", guideAdultS2: "Toca “Sí” para entrar, “No” para quedarte en la pestaña anterior.", guideAdultS3: "Nada 18+ aparece nunca en Inicio, en la búsqueda ni en tu lista.", guideContinue: "Seguir viendo", guideContinueS1: "En la pestaña Inicio, “Seguir viendo” muestra las películas y series que empezaste pero no terminaste.", guideContinueS2: "Toca una tarjeta y continúa donde lo dejaste — no desde el principio.", guideContinueS3: "Al terminar un video, sale de esta fila.", guideContinueS4: "Para quitar uno a mano, toca la ✕ de su tarjeta — solo sale de esta fila." },
  ar: { complaintBtn: "بلاغ / طلب", complaintTitle: "بلاغ / طلب", complaintIntro: "أخبرنا عن مشكلة أو فيلم تريده — ستحصل على الحل فورًا وتصلنا رسالتك.", complaintCatLabel: "ما نوع المشكلة؟", catNotPlaying: "الفيديو لا يعمل", catMovieRequest: "أريد فيلمًا", catLiveTv: "مشكلة Live TV", catSoundQuality: "مشكلة صوت / جودة", catOther: "مشكلة أخرى", complaintMsgLabel: "رسالتك", complaintMsgPh: "مثال: هذا الفيلم لا يعمل / أضف هذا الفيلم…", complaintNameLabel: "الاسم / التواصل (اختياري)", complaintNamePh: "الاسم أو الجوال / البريد", complaintSend: "إرسال", complaintNeedMsg: "اكتب رسالتك أولًا.", installApp: "تثبيت التطبيق", installHint: "اضغط ⋮ في الأعلى → “Install app” / “Add to Home screen”. في iPhone: مشاركة → “Add to Home Screen”.", installDone: "تم تثبيت التطبيق 🎉", share: "مشاركة", copyLink: "نسخ الرابط", linkCopied: "تم نسخ الرابط", shareText: "شاهد «{title}» مجانًا على মুভিঘর!", home: "الرئيسية", player: "المشغّل", movies: "أفلام", series: "مسلسلات", natok: "ناتوك", other: "أخرى", cartoon: "كرتون", discover: "اكتشف", archive: "الأرشيف", watchlist: "قائمة المشاهدة", history: "السجل", clearHistory: "مسح السجل", clearHistoryConfirm: "مسح كل السجل؟", clear: "مسح", removeFromHistory: "إزالة من السجل", removeFromContinue: "إزالة من متابعة المشاهدة", settings: "الإعدادات", admin: "المشرف", searchPh: "ابحث عن أفلام أو ممثلين…", play: "تشغيل", details: "التفاصيل", favorite: "المفضلة", download: "تنزيل", retry: "حاول مجددًا", openSource: "فتح المصدر", cancel: "إلغاء", connect: "اتصال", trending: "الرائج", allTitles: "كل العناوين", showAll: "عرض الكل", collections: "المجموعات", noResults: "لم يتم العثور على شيء.", emptyLibrary: "لا عناوين بعد — أضف مستودعًا لجلب الأفلام هنا.", loadMore: "تحميل المزيد", continueWatching: "متابعة المشاهدة", top10: "أفضل 10", providers: "المزوّدون و Mega Repo", source: "المصدر", sortRating: "حسب التقييم", sortYear: "حسب السنة", sortName: "حسب الاسم", sortNewest: "الأحدث أولًا", language: "اللغة", accentTheme: "لون التمييز", density: "كثافة البطاقات", densityComfort: "مريحة", densityCompact: "مدمجة", showHero: "إظهار شريط العرض الرئيسي", autoNext: "تشغيل الحلقة التالية تلقائيًا", settingsHint: "تُحفظ الإعدادات على هذا الجهاز فقط.", titles: "العناوين", upload: "رفع", repos: "المستودعات", megaRepo: "Mega Repo", security: "الأمان", pinSetupText: "عيّن رمز PIN للمسؤول لأول مرة (4 أرقام على الأقل، ليس 1234/0000).", pinUnlockText: "أدخل PIN لفتح لوحة المسؤول.", pinPh: "PIN", pinPh2: "PIN مجددًا", setPin: "تعيين PIN", unlock: "فتح القفل", changePin: "تغيير PIN", lockNow: "اقفل الآن", wipeData: "مسح كل البيانات المحلية", securityNote: "يُحفظ PIN فقط كهاش PBKDF2. 5 محاولات خاطئة تقفل المسؤول 15 دقيقة. وتُقفل الجلسة تلقائيًا بعد 30 دقيقة من الخمول.", addTitle: "إضافة عنوان", fName: "الاسم *", fGenre: "النوع", fYear: "السنة", fLang: "اللغة", fVideo: "رابط الفيديو (http/https)", fPoster: "رابط الملصق (اختياري)", fDesc: "الوصف", uploadText: "ارفع الفيديو / الملصق / الترجمة الخاصة بك — تُحفظ على هذا الجهاز فقط. ارفع فقط محتوى تملكه أو مرخّصًا لك.", videoFile: "ملف فيديو (video/*، بحد أقصى 200MB)", posterFile: "صورة الملصق (image/*)", subFile: "الترجمة (.srt / .vtt)", saveUpload: "حفظ الرفع", repoUrl: "رابط المستودع URL (repo.json)", addRepo: "إضافة مستودع", jsonImport: "استيراد بلصق JSON (بحد أقصى 500)", importJson: "استيراد", syncNow: "المزامنة الآن", footerNote: "محتوى مجاني وملك عام ومصرّح به فقط — بلا مصادر مقرصنة.", footerFine: "تُحفظ المكتبة والإعدادات في متصفح هذا الجهاز.", tmdbKeyPh: "مفتاح TMDb API (اختياري)", tmdbNotConfigured: "لم يتم توصيل TMDb بعد — أدخل مفتاح API المجاني أعلاه. يبقى المفتاح في ذاكرة هذه الجلسة فقط ولا يُحفظ أبدًا.", loading: "جارٍ التحميل…", loadError: "تعذّر تحميل الفيديو — يحدث هذا مع شبكة بطيئة أو خادم مشغول. حاول مجددًا أو افتح رابط المصدر مباشرة.", slowNet: "شبكة بطيئة — تخزين مؤقت قليلًا…", syncOk: "تمت مزامنة ميغا ريبو", syncFail: "فشلت المزامنة المباشرة — يعمل الكتالوج المحفوظ", bakedCatalog: "الكتالوج المحفوظ", addedWatch: "أُضيف إلى قائمتي", removedWatch: "أُزيل من قائمتي", addedFav: "أُضيف إلى المفضلة", removedFav: "أُزيل من المفضلة", pinSet: "تم تعيين PIN", pinWrong: "PIN خاطئ", pinWeak: "PIN ضعيف — اختر آخر", pinMismatch: "PIN غير متطابق", pinChanged: "تم تغيير PIN", lockedOut: "محاولات خاطئة كثيرة — مقفل 15 دقيقة", unlocked: "تم فتح المسؤول", importOk: "اكتمل الاستيراد", importFail: "فشل الاستيراد — تحقق من JSON", repoAdded: "تمت إضافة المستودع", repoRemoved: "تمت إزالة المستودع", syncing: "جارٍ المزامنة…", downloaded: "اكتمل التنزيل", dlFailed: "فشل التنزيل", dlYt: "لا يمكن تنزيل فيديوهات YouTube من هذا الموقع — YouTube لا يسمح بالتنزيل. شاهدها عبر الإنترنت.", dlLive: "لا يمكن تنزيل البث المباشر.", dlBig: "هذا الملف كبير جدًا — فُتح الرابط المباشر، اضغط تنزيل هناك.", dlOpenLink: "فُتح الرابط المباشر — اضغط مطولًا على الفيديو ثم اضغط تنزيل.", dlPick: "اختر حجمًا", pipFailed: "صورة داخل صورة غير متاحة لهذا الفيديو", nextEp: "الحلقة التالية", quality: "الجودة", speed: "السرعة", subs: "الترجمة", audio: "الصوت", noSubs: "لا ترجمة", subLoaded: "تم تحميل الترجمة", uploadSaved: "تم حفظ الرفع", titleSaved: "تم حفظ العنوان", titleDeleted: "تم حذف العنوان", confirmDelete: "حذفه؟", episodes: "الحلقات", sleepTimer: "مؤقت النوم", sleepOff: "إيقاف", sleepPaused: "مؤقت النوم — توقف الفيديو مؤقتًا.", lockedNote: "مقفل — اضغط 🔒 لفتح القفل", unlockedNote: "فُتح القفل", fitFit: "ملاءمة", fitCrop: "قص", fitStretch: "تمديد", season: "الحلقة", noKey: "اكتشف يحتاج إلى مفتاح", searching: "جارٍ البحث…", archiveNote: "أفلام الملك العام من Internet Archive — 29,657 فيلمًا حقيقيًا.", providersNote: "المزوّدون بيانات فقط — لا يُنفَّذ أي كود أبدًا.", localOnly: "على هذا الجهاز", resumeFrom: "الاستئناف من هنا", watchProviders: "أين تشاهد (قانونيًا)", noAudioTracks: "لا مسارات صوتية بديلة", liveSync: "مزامنة مباشرة", savedCatalog: "الكتالوج المحفوظ", livetv: "📺 Live TV", live: "مباشر", liveTvNote: "البث المباشر الرسمي للقنوات على YouTube.", catAll: "الكل", catBd: "بنغلاديش", catPk: "باكستان", catIn: "الهند", catIntl: "دولي", catRel: "ديني", catEnt: "ترفيه", catMusic: "موسيقى", catKids: "أطفال", channels: "القنوات", addChannel: "إضافة قناة", cfName: "اسم القناة *", cfTypeYt: "معرّف بث YouTube المباشر", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "معرّف بث YouTube المباشر — 11 حرفًا (الجزء بعد v=…)", cfSrcHls: "رابط m3u8 — https://…/….m3u8", channelHelp: "ابحث عن معرّف بث YouTube المباشر في جزء v=… من رابط الفيديو (مثل youtube.com/watch?v=AbCdEfGhIjK — جزء AbCdEfGhIjK). أما m3u8 فهو عنوان IPTV/بث مباشر — ينتهي بـ .m3u8. القنوات المضافة هنا تُحفظ على هذا الجهاز فقط — لا يراها الزوار الآخرون.", chAdded: "أُضيفت القناة", chRemoved: "أُزيلت القناة", chInvalid: "أدخل معرّف YouTube صالحًا (11 حرفًا) أو رابط .m3u8", chExists: "أُضيفت هذه القناة من قبل", chMine: "قنواتي", prevCh: "القناة السابقة", nextCh: "القناة التالية", cast: "البث إلى التلفاز", castYtNote: "لا يمكن بث فيديوهات YouTube مباشرة — استخدم قائمة ⋮ في Chrome ← «بث…»، واختر تلفازك، وسيعمل الفيديو هناك.", castStarted: "يُعرض على التلفاز — يستمر حتى لو أُغلق الهاتف", castFailed: "تعذّر البث — تأكد أن التلفاز والهاتف على Wi-Fi نفسه", castStopped: "توقف البث", linkoutTitle: "لا بث مباشر — شاهد على YouTube", linkoutNote: "هذه القنوات ليس لها بث مباشر على مدار الساعة — اضغط بطاقة لفتح صفحة القناة الرسمية على YouTube في علامة تبويب جديدة.", watchOnYt: "شاهد على YouTube", testLink: "اختبار الرابط", testingLink: "جارٍ اختبار الرابط…", testOk: "الرابط يعمل — حُمّل البث. يمكنك إضافة القناة.", testFail: "لم يُحمّل الرابط — تحقق من العنوان وحاول مجددًا.", testNeedUrl: "اختر نوع HLS والصق رابط .m3u8 أولًا.", m3u8HelpTitle: "كيفية العثور على رابط m3u8", m3u8Help1: "رابط m3u8 هو عنوان البث المباشر — ينتهي بـ .m3u8.", m3u8Help2: "افتح ملف قائمة IPTV/m3u (.m3u أو .m3u8) — الرابط في السطر أسفل اسم كل قناة. انسخه.", m3u8Help3: "أو في Chrome، ثبّت إضافة كشف البث (مثل HLS Downloader) من Chrome Web Store، وشغّل البث، وستعرض الإضافة عنوان .m3u8 — انسخه.", m3u8Help4: "اختر نوع HLS / IPTV (.m3u8) أعلاه، والصق الرابط المنسوخ، ثم اضغط «اختبار الرابط».", m3u8Help5: "أضف القناة فقط إذا نجح الاختبار — الرابط الفاشل لن يعمل. استخدم روابط البث الرسمية/المصرّح بها فقط.", plTitle: "الاستيراد من قائمة تشغيل", plNote: "قنوات قائمة التشغيل تبقى على هذا الجهاز فقط — لن يراها الزوار الآخرون.", plUrlPh: "رابط قائمة التشغيل (.m3u / .m3u8)", plFetch: "استيراد", plPaste: "الاستيراد من نص", plTextPh: "أو الصق نص M3U هنا…", plAllGroups: "كل المجموعات", plFound: "وُجدت {n} قناة في قائمة التشغيل.", plTruncated: "يُعرض أول 200 — قائمة التشغيل فيها المزيد.", plSkipped: "تُخطّيت {n} (رابط سيئ أو مضافة من قبل).", plAdded: "أُضيفت {n} قناة.", plFetchFail: "تعذّر تحميل قائمة التشغيل — تحقق من الرابط (بعض الخوادم تحظر التحميل المباشر). جرّب لصق نص M3U بدلًا من ذلك.", plNoUrl: "الصق رابط قائمة تشغيل (.m3u / .m3u8) أولًا.", plNoText: "الصق نص M3U أولًا.", plEmpty: "لم تُوجد قنوات في قائمة التشغيل هذه.", plImport: "إضافة القنوات المحددة", plSelected: "حُددت {n}", plPresets: "قوائم تشغيل شائعة:", notLive: "ليس مباشرًا الآن — اضغط الزر أدناه لمشاهدة فيديوهات القناة.", watchVideos: "شاهد فيديوهات القناة", videosShort: "فيديوهات", recording: "تسجيل", surfingNext: "هذه القناة ليست مباشرة — جارٍ البحث عن القناة المباشرة التالية…", shiftNext: "هذه القناة لا تعمل — الانتقال إلى التالية…", retrying: "جارٍ المحاولة مجددًا…", notLiveBadge: "فيديوهات", liveEndedReload: "انتهى البث المباشر — جارٍ تحميل البث المباشر الجديد…", myCheckTitle: "فحص قنواتي", myCheckNote: "يفحص قنواتك المضافة واحدة تلو الأخرى ويعرض أيّها يعمل وأيّها لا يعمل. تُفحص قنواتك فقط — قنوات الموقع لا تُمسّ.", myCheckBtn: "فحص الكل", myCheckStop: "إيقاف", myCheckEmpty: "لم تضف أي قنوات.", myCheckProgress: "جارٍ فحص {done}/{total}…", myCheckDone: "{ok} تعمل، {bad} لا تعمل، {unk} تعذّر التحقق منها.", myCheckStopped: "توقف الفحص — فُحصت {done}.", myDelDead: "حذف كل ما لا يعمل", myDelDeadConfirm: "حذف {n} قناة لا تعمل. موافق؟", myDelDeadDone: "حُذفت {n} قناة.", myDelAll: "حذف كل قنواتي", myDelAllConfirm: "حذف كل قنواتك المضافة وعددها {n}. قنوات الموقع والأفلام والإعدادات و PIN تبقى. موافق؟", myDelAllDone: "حُذفت كل قنواتك.", myCheckOk: "✅ تعمل", myCheckBad: "❌ لا تعمل", myCheckUnknown: "⚠️ غير مُتحقق منها", myCheckLimit: "فحص YouTube: يتحقق أن الفيديو موجود ويبدأ التشغيل — هل هو مباشر الآن لا يمكن فحصه دون مفتاح API. فحص HLS: يتحقق أن قائمة البث تُحمّل. القنوات التي تعذّر التحقق منها لا تُحذف أبدًا — تُحفظ.", myReasonNoVideo: "الفيديو غير موجود", myReasonYtError: "رفض YouTube التشغيل", myReasonTimeout: "لا استجابة", myReasonApiFail: "تعذّر التحقق", myReasonHlsFail: "لم يُحمّل البث", myReasonNotLive: "ليس مباشرًا الآن — قد يعمل لاحقًا", myExportTitle: "تصدير قنواتي", myExportNote: "هذا الملف للفحص فقط — قنواتك تبقى على هذا الهاتف؛ الملف يحمل أسماءها وروابطها فقط. أرسل الملف إليّ (Muse) وسأفحص كل قناة وأخبرك أيّها لا يعمل — ثم اضغط \"حذف كل ما لا يعمل\" وستختفي. قنوات قائمة التشغيل لا يمكن جعلها عامة — معظمها نسخ غير مصرّح بها؛ الموقع العام يحمل البث الرسمي/المصرّح به فقط.", myExportBtn: "تصدير (JSON)", myExportEmpty: "لم تضف أي قنوات — لا شيء لتصديره.", myExportDone: "نُزّل ملف فيه {n} قناة — أرسله إليّ.", myExportCopy: "نُسخ — الصقه في المحادثة لإرساله.", adultGateText: "هذا المجلد يحتوي على أفلام للبالغين. هل عمرك 18 أو أكثر؟", adultGateNote: "تبقى في هذا المجلد فقط — أبدًا في الرئيسية أو البحث أو أي علامة تبويب أخرى.", adultGateYes: "نعم، عمري 18+", adultGateNo: "لا، أعِدني", adultGateDeny: "يجب أن يكون عمرك 18 أو أكثر للدخول.", providerSearchPh: "ابحث عن مزوّدين…", providersShown: "يُعرض {shown} من {total} مزوّد", adultSites: "مواقع للبالغين", adultSitesNote: "تُفتح في علامة تبويب جديدة — هذه المواقع تعمل في مشغّلها الخاص، لا داخل هذا التطبيق.", openSite: "فتح الموقع", guideTitle: "المساعدة والدليل", guideTopics: "الدليل", statusTitle: "حالة الموقع", statusVersion: "الإصدار", statusTitles: "عنوانًا", statusMovies: "فيلمًا", statusSeries: "مسلسلًا", statusNatoks: "ناتوك", statusChannels: "قناة مباشرة", statusChecked: "آخر فحص", statusFixes: "إصلاحات حديثة", statusUnknown: "جارٍ الفحص…", guidePlay: "كيفية تشغيل فيديو", guidePlayS1: "اضغط أي ملصق — يُفتح الفيديو في المشغّل.", guidePlayS2: "قد يستغرق بدء التشغيل بضع ثوانٍ — انتظر لحظة.", guidePlayS3: "اضغط ⛶ في الأعلى لملء الشاشة.", guideLive: "كيفية تغيير قناة Live TV", guideLiveS1: "في علامة تبويب Live TV، اضغط أي بطاقة قناة.", guideLiveS2: "لتغيير القناة، أغلق المشغّل واضغط بطاقة أخرى، أو استخدم زري ‹ › في المشغّل.", guideLiveS3: "إذا لم تعمل قناة، ينتقل الموقع إلى التالية بنفسه في نحو 15 ثانية.", guideStuck: "إذا ظل الفيديو يدور فقط", guideStuckS1: "أغلق علامة تبويب الموقع تمامًا وافتحها مجددًا — هذا يصلح إصدارًا قديمًا عالقًا.", guideStuckS2: "جرّب قناة أو فيلمًا آخر — قد يكون ذلك البث المباشر قد انتهى.", guideStuckS3: "تحقق من «حالة الموقع» أعلاه لمعرفة متى جرى آخر فحص.", guideStuckS4: "تعمل الفيديوهات بدقة 1080p؛ على شبكة بطيئة جدًا تنخفض إلى 720p بنفسها لمواصلة التشغيل — أبدًا دون 720p.", guideSearch: "كيفية البحث", guideSearchS1: "اكتب اسم فيلم أو ناتوك أو ممثل في شريط البحث في الأعلى.", guideSearchS2: "يعمل البحث من أي علامة تبويب — يجد الأفلام والمسلسلات والناتوك.", guideWatch: "كيفية الحفظ في قائمة المشاهدة", guideWatchS1: "اضغط ملصقًا لفتح التفاصيل.", guideWatchS2: "اضغط «＋ قائمة المشاهدة» — تُحفظ في علامة تبويب قائمة المشاهدة.", guideWatchS3: "اضغط مجددًا لإزالتها من قائمة المشاهدة.", guideDownload: "كيفية التنزيل", guideDownloadS1: "لا يمكن تنزيل فيديوهات YouTube من هذا الموقع — YouTube لا يسمح بذلك.", guideDownloadS2: "للملفات المباشرة (MP4)، اضغط زر تنزيل.", guideAdult: "قسم 18+", guideAdultS1: "كل ضغطة على علامة تبويب 18+ تسأل سؤال العمر مجددًا.", guideAdultS2: "اضغط «نعم» للدخول، «لا» للبقاء في علامة التبويب السابقة.", guideAdultS3: "لا يظهر أي محتوى 18+ أبدًا في الرئيسية أو البحث أو قائمة المشاهدة.", guideContinue: "متابعة المشاهدة", guideContinueS1: "في علامة التبويب الرئيسية، تعرض «متابعة المشاهدة» الأفلام والمسلسلات التي بدأتها ولم تُنهِها.", guideContinueS2: "اضغط بطاقة وسيُستأنف من حيث توقفت — لا من البداية.", guideContinueS3: "بمجرد إنهاء فيديو، يغادر هذا الصف.", guideContinueS4: "لإزالة واحد يدويًا، اضغط ✕ على بطاقته — يغادر هذا الصف فقط." },
  pt: { complaintBtn: "Reportar / Pedir", complaintTitle: "Reportar / Pedir", complaintIntro: "Conte um problema ou um filme que você quer — você recebe a solução na hora e sua mensagem chega até nós.", complaintCatLabel: "Que tipo de problema?", catNotPlaying: "Vídeo não reproduz", catMovieRequest: "Quero um filme", catLiveTv: "Problema no Live TV", catSoundQuality: "Problema de som / qualidade", catOther: "Outro problema", complaintMsgLabel: "Sua mensagem", complaintMsgPh: "ex.: este filme não reproduz / adicione este filme…", complaintNameLabel: "Nome / contato (opcional)", complaintNamePh: "Nome ou celular / e-mail", complaintSend: "Enviar", complaintNeedMsg: "Escreva sua mensagem primeiro.", installApp: "Instalar o app", installHint: "Toque em ⋮ no canto superior direito → “Install app” / “Add to Home screen”. No iPhone: Compartilhar → “Add to Home Screen”.", installDone: "App instalado 🎉", share: "Compartilhar", copyLink: "Copiar link", linkCopied: "Link copiado", shareText: "Assista a “{title}” grátis no মুভিঘর!", home: "Início", player: "Reprodutor", movies: "Filmes", series: "Séries", natok: "Natok", other: "Outros", cartoon: "Desenhos", discover: "Descobrir", archive: "Arquivo", watchlist: "Lista de favoritos", history: "Histórico", clearHistory: "Limpar histórico", clearHistoryConfirm: "Limpar todo o histórico?", clear: "Limpar", removeFromHistory: "Remover do histórico", removeFromContinue: "Remover de Continuar a assistir", settings: "Definições", admin: "Admin", searchPh: "Pesquisar filmes, atores…", play: "Reproduzir", details: "Detalhes", favorite: "Favorito", download: "Transferir", retry: "Tentar novamente", openSource: "Abrir fonte", cancel: "Cancelar", connect: "Ligar", trending: "Em tendência", allTitles: "Todos os títulos", showAll: "Mostrar tudo", collections: "Coleções", noResults: "Nada encontrado.", emptyLibrary: "Ainda sem títulos — adicione um repositório para trazer filmes para aqui.", loadMore: "Carregar mais", continueWatching: "Continuar a assistir", top10: "Top 10", providers: "Fornecedores e Mega Repo", source: "Fonte", sortRating: "Por classificação", sortYear: "Por ano", sortName: "Por nome", sortNewest: "Mais recentes primeiro", language: "Idioma", accentTheme: "Tema de destaque", density: "Densidade dos cartões", densityComfort: "Confortável", densityCompact: "Compacta", showHero: "Mostrar banner principal", autoNext: "Reproduzir episódio seguinte automaticamente", settingsHint: "As configurações são salvas apenas neste dispositivo.", titles: "Títulos", upload: "Carregar", repos: "Repositórios", megaRepo: "Mega Repo", security: "Segurança", pinSetupText: "Defina o PIN de administrador pela primeira vez (mín. 4 dígitos, não 1234/0000).", pinUnlockText: "Digite o PIN para abrir o admin.", pinPh: "PIN", pinPh2: "PIN novamente", setPin: "Definir PIN", unlock: "Desbloquear", changePin: "Alterar PIN", lockNow: "Bloquear agora", wipeData: "Apagar todos os dados locais", securityNote: "O PIN é salvo apenas como hash PBKDF2. 5 tentativas erradas bloqueiam o admin por 15 minutos. A sessão bloqueia sozinha após 30 minutos de inatividade.", addTitle: "Adicionar título", fName: "Nome *", fGenre: "Género", fYear: "Ano", fLang: "Idioma", fVideo: "Ligação do vídeo (http/https)", fPoster: "Ligação do cartaz (opcional)", fDesc: "Descrição", uploadText: "Envie seu vídeo / pôster / legenda — salvo apenas neste dispositivo. Envie só conteúdo próprio ou licenciado.", videoFile: "Ficheiro de vídeo (video/*, máx. 200MB)", posterFile: "Imagem do cartaz (image/*)", subFile: "Legendas (.srt / .vtt)", saveUpload: "Guardar carregamento", repoUrl: "URL do repositório (repo.json)", addRepo: "Adicionar repositório", jsonImport: "Importar colando JSON (máx. 500)", importJson: "Importar", syncNow: "Sincronizar agora", footerNote: "Apenas conteúdo gratuito, de domínio público e autorizado — sem fontes piratas.", footerFine: "A biblioteca e as configurações ficam no navegador deste dispositivo.", tmdbKeyPh: "Chave API TMDb (opcional)", tmdbNotConfigured: "O TMDb ainda não está conectado — digite sua chave API gratuita acima. A chave fica só na memória desta sessão, nunca é salva.", loading: "A carregar…", loadError: "O vídeo não carregou — acontece com rede lenta ou servidor ocupado. Tente novamente ou abra a fonte diretamente.", slowNet: "Rede lenta — a carregar um pouco…", syncOk: "Mega Repo sincronizado", syncFail: "A sincronização ao vivo falhou — catálogo salvo em uso", bakedCatalog: "Catálogo guardado", addedWatch: "Adicionado à Minha lista", removedWatch: "Removido da Minha lista", addedFav: "Adicionado aos favoritos", removedFav: "Removido dos favoritos", pinSet: "PIN definido", pinWrong: "PIN errado", pinWeak: "PIN fraco — escolha outro", pinMismatch: "Os PINs não coincidem", pinChanged: "PIN alterado", lockedOut: "Muitas tentativas erradas — bloqueado por 15 minutos", unlocked: "Admin desbloqueado", importOk: "Importação concluída", importFail: "Falha na importação — verifique o JSON", repoAdded: "Repositório adicionado", repoRemoved: "Repositório removido", syncing: "A sincronizar…", downloaded: "Download concluído", dlFailed: "Falha no download", dlYt: "Os vídeos do YouTube não podem ser transferidos deste site — o YouTube não permite transferências. Veja online.", dlLive: "As transmissões ao vivo não podem ser transferidas.", dlBig: "Este ficheiro é muito grande — a ligação direta foi aberta, toque em Transferir aí.", dlOpenLink: "Ligação direta aberta — toque sem largar no vídeo e toque em Transferir.", dlPick: "Escolha um tamanho", pipFailed: "Picture-in-picture não está disponível para este vídeo", nextEp: "Episódio seguinte", quality: "Qualidade", speed: "Velocidade", subs: "Legendas", audio: "Áudio", noSubs: "Sem legendas", subLoaded: "Legenda carregada", uploadSaved: "Envio salvo", titleSaved: "Título salvo", titleDeleted: "Título excluído", confirmDelete: "Eliminar?", episodes: "Episódios", sleepTimer: "Temporizador de suspensão", sleepOff: "Desligado", sleepPaused: "Temporizador de suspensão — vídeo em pausa.", lockedNote: "Bloqueado — toque em 🔒 para desbloquear", unlockedNote: "Desbloqueado", fitFit: "Ajustar", fitCrop: "Cortar", fitStretch: "Esticar", season: "Episódio", noKey: "Descobrir precisa de uma chave", searching: "A pesquisar…", archiveNote: "Filmes de domínio público do Internet Archive — 29.657 filmes reais.", providersNote: "Provedores são apenas dados — nenhum código é executado.", localOnly: "Neste dispositivo", resumeFrom: "Retomar daqui", watchProviders: "Onde ver (legal)", noAudioTracks: "Sem faixas de áudio alternativas", liveSync: "Sincronização ao vivo", savedCatalog: "Catálogo guardado", livetv: "📺 Live TV", live: "AO VIVO", liveTvNote: "Transmissões ao vivo oficiais dos canais no YouTube.", catAll: "Todos", catBd: "Bangladeche", catPk: "Paquistão", catIn: "Índia", catIntl: "Internacional", catRel: "Religioso", catEnt: "Entretenimento", catMusic: "Música", catKids: "Crianças", channels: "Canais", addChannel: "Adicionar canal", cfName: "Nome do canal *", cfTypeYt: "ID de direto do YouTube", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "ID de direto do YouTube — 11 caracteres (a parte depois de v=…)", cfSrcHls: "Ligação m3u8 — https://…/….m3u8", channelHelp: "Encontre um ID de direto do YouTube na parte v=… de uma ligação de vídeo (ex.: youtube.com/watch?v=AbCdEfGhIjK — a parte AbCdEfGhIjK). Um m3u8 é um endereço IPTV/transmissão ao vivo — termina em .m3u8. Os canais adicionados aqui ficam guardados apenas neste dispositivo — os outros visitantes não os veem.", chAdded: "Canal adicionado", chRemoved: "Canal removido", chInvalid: "Introduza um ID do YouTube válido (11 caracteres) ou uma ligação .m3u8", chExists: "Este canal já foi adicionado", chMine: "Meus", prevCh: "Canal anterior", nextCh: "Canal seguinte", cast: "Transmitir", castYtNote: "Os vídeos do YouTube não podem ser transmitidos diretamente — use o menu ⋮ do Chrome → «Transmitir…», escolha a sua TV e o vídeo será reproduzido aí.", castStarted: "A reproduzir na TV — continua mesmo se o telemóvel for fechado", castFailed: "Não foi possível transmitir — verifique se a TV e o telemóvel estão no mesmo Wi-Fi", castStopped: "Transmissão parada", linkoutTitle: "Sem transmissão ao vivo — veja no YouTube", linkoutNote: "Estes canais não têm transmissão ao vivo 24/7 — toque num cartão para abrir a página oficial do canal no YouTube num novo separador.", watchOnYt: "Ver no YouTube", testLink: "Testar ligação", testingLink: "A testar ligação…", testOk: "A ligação funciona — a transmissão carregou. Pode adicionar o canal.", testFail: "A ligação não carregou — verifique o endereço e tente novamente.", testNeedUrl: "Escolha primeiro o tipo HLS e cole uma ligação .m3u8.", m3u8HelpTitle: "Como encontrar uma ligação m3u8", m3u8Help1: "Uma ligação m3u8 é o endereço de uma transmissão ao vivo — termina em .m3u8.", m3u8Help2: "Abra um ficheiro de playlist IPTV/m3u (.m3u ou .m3u8) — a ligação fica na linha por baixo do nome de cada canal. Copie-a.", m3u8Help3: "Ou, no Chrome, instale uma extensão detetora de transmissões (por exemplo, HLS Downloader) da Chrome Web Store, reproduza a transmissão e a extensão mostrará o endereço .m3u8 — copie-o.", m3u8Help4: "Escolha acima o tipo HLS / IPTV (.m3u8), cole a ligação copiada e toque em «Testar ligação».", m3u8Help5: "Adicione o canal apenas se o teste tiver sucesso — uma ligação com falha não reproduz. Use apenas ligações de transmissão oficiais/autorizadas.", plTitle: "Importar de playlist", plNote: "Os canais da playlist ficam apenas neste dispositivo — os outros visitantes não os verão.", plUrlPh: "Ligação da playlist (.m3u / .m3u8)", plFetch: "Importar", plPaste: "Importar de texto", plTextPh: "Ou cole aqui o texto M3U…", plAllGroups: "Todos os grupos", plFound: "{n} canais encontrados na playlist.", plTruncated: "A mostrar os primeiros 200 — a playlist tem mais.", plSkipped: "{n} ignorados (ligação inválida ou já adicionado).", plAdded: "{n} canais adicionados.", plFetchFail: "Não foi possível carregar a playlist — verifique a ligação (alguns servidores bloqueiam o carregamento direto). Tente colar o texto M3U.", plNoUrl: "Cole primeiro uma ligação de playlist (.m3u / .m3u8).", plNoText: "Cole primeiro o texto M3U.", plEmpty: "Nenhum canal encontrado nesta playlist.", plImport: "Adicionar canais selecionados", plSelected: "{n} selecionados", plPresets: "Playlists populares:", notLive: "Não está ao vivo agora — toque no botão abaixo para ver os vídeos do canal.", watchVideos: "Ver os vídeos do canal", videosShort: "Vídeos", recording: "Gravação", surfingNext: "Este canal não está ao vivo — a procurar o próximo canal ao vivo…", shiftNext: "Este canal não está a reproduzir — a passar para o seguinte…", retrying: "A tentar novamente…", notLiveBadge: "Vídeos", liveEndedReload: "A transmissão ao vivo terminou — a carregar a nova transmissão ao vivo…", myCheckTitle: "Verificar os meus canais", myCheckNote: "Verifica os canais que adicionou um a um e mostra quais reproduzem e quais não. Só os seus canais são verificados — os canais do site ficam intactos.", myCheckBtn: "Verificar todos", myCheckStop: "Parar", myCheckEmpty: "Não adicionou nenhum canal.", myCheckProgress: "A verificar {done}/{total}…", myCheckDone: "{ok} reproduzem, {bad} não reproduzem, {unk} não puderam ser verificados.", myCheckStopped: "Verificação parada — {done} verificados.", myDelDead: "Eliminar todos os que não reproduzem", myDelDeadConfirm: "Eliminar {n} canais que não reproduzem. OK?", myDelDeadDone: "{n} canais eliminados.", myDelAll: "Eliminar TODOS os meus canais", myDelAllConfirm: "Eliminar TODOS os seus {n} canais adicionados. Os canais do site, filmes, definições e PIN mantêm-se. OK?", myDelAllDone: "Todos os seus canais foram eliminados.", myCheckOk: "✅ Reproduz", myCheckBad: "❌ Não reproduz", myCheckUnknown: "⚠️ Não verificado", myCheckLimit: "Verificação YouTube: confirma que o vídeo existe e começa a reproduzir — se está ao vivo agora não pode ser verificado sem uma chave API. Verificação HLS: confirma que a playlist da transmissão carrega. Os canais que não puderam ser verificados nunca são eliminados — são mantidos.", myReasonNoVideo: "vídeo não encontrado", myReasonYtError: "O YouTube recusou a reprodução", myReasonTimeout: "sem resposta", myReasonApiFail: "não foi possível verificar", myReasonHlsFail: "a transmissão não carregou", myReasonNotLive: "não está ao vivo agora — pode reproduzir mais tarde", myExportTitle: "Exportar os meus canais", myExportNote: "Este ficheiro é só para verificação — os seus canais ficam neste telemóvel; o ficheiro leva apenas os nomes e ligações. Envie-me o ficheiro (Muse) e verificarei cada canal e direi quais não reproduzem — depois toque em \"Eliminar todos os que não reproduzem\" e desaparecem. Os canais de playlist não podem tornar-se públicos — a maioria são cópias não autorizadas; o site público tem apenas transmissões oficiais/autorizadas.", myExportBtn: "Exportar (JSON)", myExportEmpty: "Não adicionou nenhum canal — nada para exportar.", myExportDone: "Transferido um ficheiro com {n} canais — envie-mo.", myExportCopy: "Copiado — cole-o no chat para o enviar.", adultGateText: "Esta pasta contém filmes para adultos. Tem 18 anos ou mais?", adultGateNote: "Ficam apenas nesta pasta — nunca no início, na pesquisa ou em qualquer outro separador.", adultGateYes: "Sim, tenho 18+", adultGateNo: "Não, leve-me de volta", adultGateDeny: "Tem de ter 18 anos ou mais para entrar.", providerSearchPh: "Pesquisar fornecedores…", providersShown: "A mostrar {shown} de {total} fornecedores", adultSites: "Sites para adultos", adultSitesNote: "Abrem num novo separador — estes sites reproduzem no seu próprio reprodutor, não dentro desta app.", openSite: "Abrir site", guideTitle: "Ajuda e guia", guideTopics: "Guia", statusTitle: "Estado do site", statusVersion: "Versão", statusTitles: "títulos", statusMovies: "filmes", statusSeries: "séries", statusNatoks: "natoks", statusChannels: "canais ao vivo", statusChecked: "Última verificação", statusFixes: "Correções recentes", statusUnknown: "A verificar…", guidePlay: "Como reproduzir um vídeo", guidePlayS1: "Toque em qualquer cartaz — o vídeo abre no reprodutor.", guidePlayS2: "Pode demorar alguns segundos a começar — aguarde um momento.", guidePlayS3: "Toque em ⛶ no topo para ecrã inteiro.", guideLive: "Como mudar um canal Live TV", guideLiveS1: "No separador Live TV, toque em qualquer cartão de canal.", guideLiveS2: "Para mudar de canal, feche o reprodutor e toque noutro cartão, ou use os botões ‹ › no reprodutor.", guideLiveS3: "Se um canal não reproduzir, o site passa sozinho para o seguinte em cerca de 15 segundos.", guideStuck: "Se um vídeo ficar só a girar", guideStuckS1: "Feche totalmente o separador do site e abra-o novamente — isto corrige uma versão antiga bloqueada.", guideStuckS2: "Experimente outro canal ou filme — essa transmissão ao vivo pode ter terminado.", guideStuckS3: "Verifique «Estado do site» acima para ver quando foi a última verificação.", guideStuckS4: "Os vídeos reproduzem em 1080p; numa rede muito lenta baixa sozinho para 720p para continuar a reproduzir — nunca abaixo de 720p.", guideSearch: "Como pesquisar", guideSearchS1: "Escreva o nome de um filme, natok ou ator na barra de pesquisa no topo.", guideSearchS2: "A pesquisa funciona a partir de qualquer separador — encontra filmes, séries e natoks.", guideWatch: "Como guardar na lista de favoritos", guideWatchS1: "Toque num cartaz para abrir os Detalhes.", guideWatchS2: "Toque em «＋ Lista de favoritos» — fica guardado no separador Lista de favoritos.", guideWatchS3: "Toque novamente para remover da lista de favoritos.", guideDownload: "Como transferir", guideDownloadS1: "Os vídeos do YouTube não podem ser transferidos deste site — o YouTube não permite.", guideDownloadS2: "Para ficheiros diretos (MP4), toque no botão Transferir.", guideAdult: "A secção 18+", guideAdultS1: "Cada toque no separador 18+ faz novamente a pergunta da idade.", guideAdultS2: "Toque em «Sim» para entrar, «Não» para ficar no separador anterior.", guideAdultS3: "Nada 18+ aparece no Início, na pesquisa ou na lista de favoritos.", guideContinue: "Continuar a assistir", guideContinueS1: "No separador Início, «Continuar a assistir» mostra os filmes e séries que começou mas não terminou.", guideContinueS2: "Toque num cartão e retoma onde ficou — não do início.", guideContinueS3: "Quando terminar um vídeo, ele sai desta linha.", guideContinueS4: "Para remover um manualmente, toque no ✕ do seu cartão — sai apenas desta linha." },
  fr: { complaintBtn: "Signaler / Demander", complaintTitle: "Signaler / Demander", complaintIntro: "Décrivez un problème ou un film souhaité — solution immédiate et votre message nous parvient.", complaintCatLabel: "Quel type de problème ?", catNotPlaying: "La vidéo ne joue pas", catMovieRequest: "Je veux un film", catLiveTv: "Problème Live TV", catSoundQuality: "Problème de son / qualité", catOther: "Autre problème", complaintMsgLabel: "Votre message", complaintMsgPh: "ex. : ce film ne joue pas / ajoutez ce film…", complaintNameLabel: "Nom / contact (optionnel)", complaintNamePh: "Nom ou mobile / e-mail", complaintSend: "Envoyer", complaintNeedMsg: "Écrivez d’abord votre message.", installApp: "Installer l’application", installHint: "Touchez ⋮ en haut à droite → « Install app » / « Add to Home screen ». Sur iPhone : Partager → « Add to Home Screen ».", installDone: "Application installée 🎉", share: "Partager", copyLink: "Copier le lien", linkCopied: "Lien copié", shareText: "Regardez « {title} » gratuitement sur মুভিঘর !", home: "Accueil", player: "Lecteur", movies: "Films", series: "Séries", natok: "Natok", other: "Autre", cartoon: "Dessins animés", discover: "Découvrir", archive: "Archives", watchlist: "Ma liste", history: "Historique", clearHistory: "Effacer l'historique", clearHistoryConfirm: "Effacer tout l'historique ?", clear: "Effacer", removeFromHistory: "Retirer de l'historique", removeFromContinue: "Retirer de Continuer à regarder", settings: "Paramètres", admin: "Admin", searchPh: "Rechercher films, acteurs…", play: "Lire", details: "Détails", favorite: "Favori", download: "Télécharger", retry: "Réessayer", openSource: "Ouvrir la source", cancel: "Annuler", connect: "Se connecter", trending: "Tendances", allTitles: "Tous les titres", showAll: "Tout afficher", collections: "Collections", noResults: "Aucun résultat.", emptyLibrary: "Aucun titre pour le moment — ajoutez un dépôt pour y faire venir des films.", loadMore: "Charger plus", continueWatching: "Continuer à regarder", top10: "Top 10", providers: "Fournisseurs et Mega Repo", source: "Source", sortRating: "Par note", sortYear: "Par année", sortName: "Par nom", sortNewest: "Plus récents d'abord", language: "Langue", accentTheme: "Thème d'accent", density: "Densité des cartes", densityComfort: "Confortable", densityCompact: "Compacte", showHero: "Afficher la bannière principale", autoNext: "Lire automatiquement l'épisode suivant", settingsHint: "Les réglages sont enregistrés sur cet appareil uniquement.", titles: "Titres", upload: "Importer", repos: "Dépôts", megaRepo: "Mega Repo", security: "Sécurité", pinSetupText: "Définissez votre code PIN admin pour la première fois (min. 4 chiffres, pas 1234/0000).", pinUnlockText: "Saisissez le PIN pour ouvrir l’admin.", pinPh: "PIN", pinPh2: "PIN à nouveau", setPin: "Définir le PIN", unlock: "Déverrouiller", changePin: "Changer le PIN", lockNow: "Verrouiller maintenant", wipeData: "Effacer toutes les données locales", securityNote: "Le PIN est stocké uniquement en hachage PBKDF2. 5 erreurs verrouillent l’admin 15 minutes. La session se verrouille seule après 30 minutes d’inactivité.", addTitle: "Ajouter un titre", fName: "Nom *", fGenre: "Genre", fYear: "Année", fLang: "Langue", fVideo: "Lien vidéo (http/https)", fPoster: "Lien de l'affiche (facultatif)", fDesc: "Description", uploadText: "Importez votre vidéo / affiche / sous-titre — enregistré sur cet appareil uniquement. Importez uniquement du contenu que vous possédez ou sous licence.", videoFile: "Fichier vidéo (video/*, max 200 Mo)", posterFile: "Image de l'affiche (image/*)", subFile: "Sous-titres (.srt / .vtt)", saveUpload: "Enregistrer l'import", repoUrl: "URL du dépôt (repo.json)", addRepo: "Ajouter un dépôt", jsonImport: "Import JSON par collage (max 500)", importJson: "Importer", syncNow: "Synchroniser maintenant", footerNote: "Contenu gratuit, domaine public et autorisé uniquement — aucune source piratée.", footerFine: "La bibliothèque et les réglages sont stockés dans le navigateur de cet appareil.", tmdbKeyPh: "Clé API TMDb (facultative)", tmdbNotConfigured: "TMDb n’est pas encore connecté — saisissez votre clé API gratuite ci-dessus. La clé ne vit que dans la mémoire de cette session, jamais enregistrée.", loading: "Chargement…", loadError: "La vidéo n’a pas chargé — réseau lent ou serveur occupé. Réessayez ou ouvrez la source directement.", slowNet: "Réseau lent — mise en mémoire tampon…", syncOk: "Mega Repo synchronisé", syncFail: "Synchro en direct échouée — catalogue sauvegardé utilisé", bakedCatalog: "Catalogue enregistré", addedWatch: "Ajouté à Ma liste", removedWatch: "Retiré de Ma liste", addedFav: "Ajouté aux favoris", removedFav: "Retiré des favoris", pinSet: "PIN défini", pinWrong: "Mauvais PIN", pinWeak: "PIN faible — choisissez-en un autre", pinMismatch: "Les PIN ne correspondent pas", pinChanged: "PIN modifié", lockedOut: "Trop d’erreurs — verrouillé 15 minutes", unlocked: "Admin déverrouillé", importOk: "Import terminé", importFail: "Échec de l’import — vérifiez le JSON", repoAdded: "Dépôt ajouté", repoRemoved: "Dépôt supprimé", syncing: "Synchronisation…", downloaded: "Téléchargement terminé", dlFailed: "Échec du téléchargement", dlYt: "Les vidéos YouTube ne peuvent pas être téléchargées depuis ce site — YouTube n'autorise pas les téléchargements. Veuillez les regarder en ligne.", dlLive: "Les diffusions en direct ne peuvent pas être téléchargées.", dlBig: "Ce fichier est très volumineux — le lien direct s'est ouvert, appuyez sur Télécharger là-bas.", dlOpenLink: "Lien direct ouvert — appuyez longuement sur la vidéo puis sur Télécharger.", dlPick: "Choisissez une taille", pipFailed: "Le mode image dans l'image n'est pas disponible pour cette vidéo", nextEp: "Épisode suivant", quality: "Qualité", speed: "Vitesse", subs: "Sous-titres", audio: "Audio", noSubs: "Aucun sous-titre", subLoaded: "Sous-titre chargé", uploadSaved: "Import enregistré", titleSaved: "Titre enregistré", titleDeleted: "Titre supprimé", confirmDelete: "Supprimer ?", episodes: "Épisodes", sleepTimer: "Minuterie de veille", sleepOff: "Désactivée", sleepPaused: "Minuterie de veille — vidéo en pause.", lockedNote: "Verrouillé — appuyez sur 🔒 pour déverrouiller", unlockedNote: "Déverrouillé", fitFit: "Ajuster", fitCrop: "Recadrer", fitStretch: "Étirer", season: "Épisode", noKey: "Découvrir nécessite une clé", searching: "Recherche…", archiveNote: "Films du domaine public d’Internet Archive — 29 657 vrais films.", providersNote: "Les fournisseurs sont des données uniquement — aucun code n’est exécuté.", localOnly: "Sur cet appareil", resumeFrom: "Reprendre ici", watchProviders: "Où regarder (légal)", noAudioTracks: "Aucune piste audio alternative", liveSync: "Synchro en direct", savedCatalog: "Catalogue enregistré", livetv: "📺 Live TV", live: "EN DIRECT", liveTvNote: "Diffusions YouTube officielles en direct des chaînes.", catAll: "Tout", catBd: "Bangladesh", catPk: "Pakistan", catIn: "Inde", catIntl: "International", catRel: "Religieux", catEnt: "Divertissement", catMusic: "Musique", catKids: "Enfants", channels: "Chaînes", addChannel: "Ajouter une chaîne", cfName: "Nom de la chaîne *", cfTypeYt: "ID de direct YouTube", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "ID de direct YouTube — 11 caractères (la partie après v=…)", cfSrcHls: "Lien m3u8 — https://…/….m3u8", channelHelp: "Trouvez l'ID de direct YouTube dans la partie v=… d'un lien vidéo (par ex. youtube.com/watch?v=AbCdEfGhIjK — la partie AbCdEfGhIjK). Un m3u8 est une adresse IPTV/direct — elle se termine par .m3u8. Les chaînes ajoutées ici sont enregistrées sur cet appareil uniquement — les autres visiteurs ne les voient pas.", chAdded: "Chaîne ajoutée", chRemoved: "Chaîne supprimée", chInvalid: "Saisissez un ID YouTube valide (11 caractères) ou un lien .m3u8", chExists: "Cette chaîne a déjà été ajoutée", chMine: "Les miennes", prevCh: "Chaîne précédente", nextCh: "Chaîne suivante", cast: "Diffuser", castYtNote: "Les vidéos YouTube ne peuvent pas être diffusées directement — utilisez le menu ⋮ de Chrome → « Diffuser… », choisissez votre TV, et la vidéo y sera lue.", castStarted: "Lecture sur la TV — continue même si le téléphone est fermé", castFailed: "Diffusion impossible — vérifiez que la TV et le téléphone sont sur le même Wi-Fi", castStopped: "Diffusion arrêtée", linkoutTitle: "Pas de direct — regarder sur YouTube", linkoutNote: "Ces chaînes n'ont pas de direct 24h/24 et 7j/7 — appuyez sur une carte pour ouvrir la page YouTube officielle de la chaîne dans un nouvel onglet.", watchOnYt: "Regarder sur YouTube", testLink: "Tester le lien", testingLink: "Test du lien…", testOk: "Le lien fonctionne — le flux s'est chargé. Vous pouvez ajouter la chaîne.", testFail: "Le lien ne s'est pas chargé — vérifiez l'adresse et réessayez.", testNeedUrl: "Choisissez d'abord le type HLS et collez un lien .m3u8.", m3u8HelpTitle: "Comment trouver un lien m3u8", m3u8Help1: "Un lien m3u8 est l'adresse d'un flux en direct — il se termine par .m3u8.", m3u8Help2: "Ouvrez un fichier playlist IPTV/m3u (.m3u ou .m3u8) — le lien se trouve sur la ligne sous le nom de chaque chaîne. Copiez-le.", m3u8Help3: "Ou, dans Chrome, installez une extension de détection de flux (par exemple HLS Downloader) depuis le Chrome Web Store, lisez le flux, et l'extension vous montrera son adresse .m3u8 — copiez-la.", m3u8Help4: "Choisissez le type HLS / IPTV (.m3u8) ci-dessus, collez le lien copié, puis appuyez sur « Tester le lien ».", m3u8Help5: "Ajoutez la chaîne uniquement si le test réussit — un lien défaillant ne sera pas lu. N'utilisez que des liens de flux officiels / autorisés.", plTitle: "Importer depuis une playlist", plNote: "Les chaînes de playlist restent sur cet appareil uniquement — les autres visiteurs ne les verront pas.", plUrlPh: "Lien de playlist (.m3u / .m3u8)", plFetch: "Importer", plPaste: "Importer depuis du texte", plTextPh: "Ou collez le texte M3U ici…", plAllGroups: "Tous les groupes", plFound: "{n} chaînes trouvées dans la playlist.", plTruncated: "Affichage des 200 premières — la playlist en contient plus.", plSkipped: "{n} ignorées (lien invalide ou déjà ajoutées).", plAdded: "{n} chaînes ajoutées.", plFetchFail: "Impossible de charger la playlist — vérifiez le lien (certains serveurs bloquent le chargement direct). Essayez plutôt de coller le texte M3U.", plNoUrl: "Collez d'abord un lien de playlist (.m3u / .m3u8).", plNoText: "Collez d'abord le texte M3U.", plEmpty: "Aucune chaîne trouvée dans cette playlist.", plImport: "Ajouter les chaînes sélectionnées", plSelected: "{n} sélectionnées", plPresets: "Playlists populaires :", notLive: "Pas en direct pour le moment — appuyez sur le bouton ci-dessous pour regarder les vidéos de la chaîne.", watchVideos: "Regarder les vidéos de la chaîne", videosShort: "Vidéos", recording: "Enregistrement", surfingNext: "Cette chaîne n'est pas en direct — recherche de la prochaine chaîne en direct…", shiftNext: "Cette chaîne ne se lit pas — passage à la suivante…", retrying: "Nouvel essai…", notLiveBadge: "Vidéos", liveEndedReload: "Le direct est terminé — chargement du nouveau direct…", myCheckTitle: "Vérifier mes chaînes", myCheckNote: "Vérifie vos chaînes ajoutées une par une et montre lesquelles se lisent et lesquelles non. Seules vos chaînes sont vérifiées — celles du site ne sont pas touchées.", myCheckBtn: "Tout vérifier", myCheckStop: "Arrêter", myCheckEmpty: "Vous n'avez ajouté aucune chaîne.", myCheckProgress: "Vérification {done}/{total}…", myCheckDone: "{ok} se lisent, {bad} ne se lisent pas, {unk} n'ont pas pu être vérifiées.", myCheckStopped: "Vérification arrêtée — {done} vérifiées.", myDelDead: "Supprimer toutes celles qui ne se lisent pas", myDelDeadConfirm: "Supprimer {n} chaînes qui ne se lisent pas. OK ?", myDelDeadDone: "{n} chaînes supprimées.", myDelAll: "Supprimer TOUTES mes chaînes", myDelAllConfirm: "Supprimer TOUTES vos {n} chaînes ajoutées. Les chaînes du site, les films, les paramètres et le PIN restent. OK ?", myDelAllDone: "Toutes vos chaînes ont été supprimées.", myCheckOk: "✅ Se lit", myCheckBad: "❌ Ne se lit pas", myCheckUnknown: "⚠️ Non vérifiée", myCheckLimit: "Vérification YouTube : elle vérifie que la vidéo existe et commence à se lire — impossible de savoir si elle est en direct sans clé API. Vérification HLS : elle vérifie que la playlist du flux se charge. Les chaînes non vérifiées ne sont jamais supprimées — elles sont conservées.", myReasonNoVideo: "vidéo introuvable", myReasonYtError: "YouTube a refusé la lecture", myReasonTimeout: "aucune réponse", myReasonApiFail: "n'a pas pu être vérifiée", myReasonHlsFail: "le flux ne s'est pas chargé", myReasonNotLive: "pas en direct pour le moment — pourra se lire plus tard", myExportTitle: "Exporter mes chaînes", myExportNote: "Ce fichier sert uniquement à la vérification — vos chaînes restent sur ce téléphone ; le fichier ne contient que leurs noms et liens. Envoyez-moi le fichier (à Muse) et je vérifierai chaque chaîne et vous dirai lesquelles ne se lisent pas — appuyez ensuite sur \"Supprimer toutes celles qui ne se lisent pas\" et elles disparaîtront. Les chaînes de playlist ne peuvent pas être rendues publiques — la plupart sont des copies non autorisées ; le site public ne contient que des flux officiels / autorisés.", myExportBtn: "Exporter (JSON)", myExportEmpty: "Vous n'avez ajouté aucune chaîne — rien à exporter.", myExportDone: "Fichier téléchargé avec {n} chaînes — envoyez-le-moi.", myExportCopy: "Copié — collez-le dans la discussion pour l'envoyer.", adultGateText: "Ce dossier contient des films pour adultes. Avez-vous 18 ans ou plus ?", adultGateNote: "Ils restent uniquement dans ce dossier — jamais sur l'accueil, dans la recherche ou un autre onglet.", adultGateYes: "Oui, j'ai 18 ans et plus", adultGateNo: "Non, ramenez-moi en arrière", adultGateDeny: "Vous devez avoir 18 ans ou plus pour entrer.", providerSearchPh: "Rechercher des fournisseurs…", providersShown: "Affichage de {shown} sur {total} fournisseurs", adultSites: "Sites pour adultes", adultSitesNote: "Ouverture dans un nouvel onglet — ces sites se lisent dans leur propre lecteur, pas dans cette application.", openSite: "Ouvrir le site", guideTitle: "Aide et guide", guideTopics: "Guide", statusTitle: "État du site", statusVersion: "Version", statusTitles: "titres", statusMovies: "films", statusSeries: "séries", statusNatoks: "natoks", statusChannels: "chaînes en direct", statusChecked: "Dernière vérification", statusFixes: "Corrections récentes", statusUnknown: "Vérification…", guidePlay: "Comment lire une vidéo", guidePlayS1: "Appuyez sur une affiche — la vidéo s'ouvre dans le lecteur.", guidePlayS2: "Le démarrage peut prendre quelques secondes — veuillez patienter un instant.", guidePlayS3: "Appuyez sur ⛶ en haut pour le plein écran.", guideLive: "Comment changer de chaîne Live TV", guideLiveS1: "Dans l'onglet Live TV, appuyez sur une carte de chaîne.", guideLiveS2: "Pour changer de chaîne, fermez le lecteur et appuyez sur une autre carte, ou utilisez les boutons ‹ › dans le lecteur.", guideLiveS3: "Si une chaîne ne se lit pas, le site passe tout seul à la suivante en environ 15 secondes.", guideStuck: "Si une vidéo tourne sans fin", guideStuckS1: "Fermez complètement l'onglet du site et rouvrez-le — cela corrige une ancienne version bloquée.", guideStuckS2: "Essayez une autre chaîne ou un autre film — ce direct est peut-être terminé.", guideStuckS3: "Consultez « État du site » ci-dessus pour voir quand la dernière vérification a eu lieu.", guideStuckS4: "Les vidéos se lisent en 1080p ; sur un réseau très lent, la qualité baisse toute seule à 720p pour continuer — jamais en dessous de 720p.", guideSearch: "Comment rechercher", guideSearchS1: "Saisissez un nom de film, de natok ou d'acteur dans la barre de recherche en haut.", guideSearchS2: "La recherche fonctionne depuis n'importe quel onglet — elle trouve films, séries et natoks.", guideWatch: "Comment enregistrer dans Ma liste", guideWatchS1: "Appuyez sur une affiche pour ouvrir les Détails.", guideWatchS2: "Appuyez sur « ＋ Ma liste » — c'est enregistré dans l'onglet Ma liste.", guideWatchS3: "Appuyez à nouveau pour le retirer de la liste.", guideDownload: "Comment télécharger", guideDownloadS1: "Les vidéos YouTube ne peuvent pas être téléchargées depuis ce site — YouTube ne l'autorise pas.", guideDownloadS2: "Pour les fichiers directs (MP4), appuyez sur le bouton Télécharger.", guideAdult: "La section 18+", guideAdultS1: "Chaque appui sur l'onglet 18+ repose la question d'âge.", guideAdultS2: "Appuyez sur « Oui » pour entrer, « Non » pour rester sur l'onglet précédent.", guideAdultS3: "Rien de 18+ n'apparaît jamais sur l'Accueil, dans la recherche ou dans la liste.", guideContinue: "Continuer à regarder", guideContinueS1: "Dans l'onglet Accueil, « Continuer à regarder » montre les films et séries que vous avez commencés sans les terminer.", guideContinueS2: "Appuyez sur une carte et la lecture reprend où vous vous étiez arrêté — pas depuis le début.", guideContinueS3: "Une fois une vidéo terminée, elle quitte cette rangée.", guideContinueS4: "Pour en retirer une manuellement, appuyez sur le ✕ de sa carte — elle quitte seulement cette rangée." },
  de: { complaintBtn: "Melden / Wünschen", complaintTitle: "Melden / Wünschen", complaintIntro: "Beschreibe ein Problem oder einen gewünschten Film — sofortige Hilfe, und deine Nachricht erreicht uns.", complaintCatLabel: "Welche Art von Problem?", catNotPlaying: "Video spielt nicht", catMovieRequest: "Ich wünsche einen Film", catLiveTv: "Live-TV-Problem", catSoundQuality: "Ton- / Qualitätsproblem", catOther: "Anderes Problem", complaintMsgLabel: "Deine Nachricht", complaintMsgPh: "z. B.: dieser Film spielt nicht / bitte diesen Film hinzufügen…", complaintNameLabel: "Name / Kontakt (optional)", complaintNamePh: "Name oder Handy / E-Mail", complaintSend: "Senden", complaintNeedMsg: "Bitte zuerst deine Nachricht schreiben.", installApp: "App installieren", installHint: "Tippe oben rechts auf ⋮ → „Install app“ / „Add to Home screen“. Auf dem iPhone: Teilen → „Add to Home Screen“.", installDone: "App installiert 🎉", share: "Teilen", copyLink: "Link kopieren", linkCopied: "Link kopiert", shareText: "„{title}“ kostenlos auf মুভিঘর ansehen!", home: "Start", player: "Player", movies: "Filme", series: "Serien", natok: "Natok", other: "Sonstiges", cartoon: "Zeichentrick", discover: "Entdecken", archive: "Archiv", watchlist: "Merkliste", history: "Verlauf", clearHistory: "Verlauf löschen", clearHistoryConfirm: "Gesamten Verlauf löschen?", clear: "Löschen", removeFromHistory: "Aus Verlauf entfernen", removeFromContinue: "Aus Weiterschauen entfernen", settings: "Einstellungen", admin: "Admin", searchPh: "Filme, Schauspieler suchen…", play: "Abspielen", details: "Details", favorite: "Favorit", download: "Herunterladen", retry: "Erneut versuchen", openSource: "Quelle öffnen", cancel: "Abbrechen", connect: "Verbinden", trending: "Im Trend", allTitles: "Alle Titel", showAll: "Alle anzeigen", collections: "Sammlungen", noResults: "Nichts gefunden.", emptyLibrary: "Noch keine Titel — fügen Sie ein Repository hinzu, um Filme hierher zu bringen.", loadMore: "Mehr laden", continueWatching: "Weiterschauen", top10: "Top 10", providers: "Anbieter & Mega Repo", source: "Quelle", sortRating: "Nach Bewertung", sortYear: "Nach Jahr", sortName: "Nach Name", sortNewest: "Neueste zuerst", language: "Sprache", accentTheme: "Akzentthema", density: "Kartendichte", densityComfort: "Komfortabel", densityCompact: "Kompakt", showHero: "Hero-Banner anzeigen", autoNext: "Nächste Folge automatisch abspielen", settingsHint: "Einstellungen werden nur auf diesem Gerät gespeichert.", titles: "Titel", upload: "Hochladen", repos: "Repositories", megaRepo: "Mega Repo", security: "Sicherheit", pinSetupText: "Lege deine Admin-PIN erstmals fest (mind. 4 Ziffern, nicht 1234/0000).", pinUnlockText: "Gib die PIN ein, um den Admin zu öffnen.", pinPh: "PIN", pinPh2: "PIN erneut", setPin: "PIN festlegen", unlock: "Entsperren", changePin: "PIN ändern", lockNow: "Jetzt sperren", wipeData: "Alle lokalen Daten löschen", securityNote: "Die PIN wird nur als PBKDF2-Hash gespeichert. 5 falsche Versuche sperren den Admin 15 Minuten. Die Sitzung sperrt sich nach 30 Minuten Inaktivität selbst.", addTitle: "Titel hinzufügen", fName: "Name *", fGenre: "Genre", fYear: "Jahr", fLang: "Sprache", fVideo: "Video-Link (http/https)", fPoster: "Poster-Link (optional)", fDesc: "Beschreibung", uploadText: "Lade dein Video / Poster / Untertitel hoch — nur auf diesem Gerät gespeichert. Lade nur eigene oder lizenzierte Inhalte hoch.", videoFile: "Videodatei (video/*, max. 200 MB)", posterFile: "Poster-Bild (image/*)", subFile: "Untertitel (.srt / .vtt)", saveUpload: "Upload speichern", repoUrl: "Repository-URL (repo.json)", addRepo: "Repository hinzufügen", jsonImport: "JSON per Einfügen importieren (max. 500)", importJson: "Importieren", syncNow: "Jetzt synchronisieren", footerNote: "Nur kostenlose, gemeinfreie und autorisierte Inhalte — keine Raubkopien.", footerFine: "Bibliothek und Einstellungen werden im Browser dieses Geräts gespeichert.", tmdbKeyPh: "TMDb API-Schlüssel (optional)", tmdbNotConfigured: "TMDb ist noch nicht verbunden — gib oben deinen kostenlosen API-Schlüssel ein. Der Schlüssel lebt nur im Speicher dieser Sitzung, er wird nie gespeichert.", loading: "Lädt…", loadError: "Das Video konnte nicht geladen werden — bei langsamem Netz oder ausgelastetem Server. Versuche es erneut oder öffne die Quelle direkt.", slowNet: "Langsames Netz — puffert etwas…", syncOk: "Mega Repo synchronisiert", syncFail: "Live-Sync fehlgeschlagen — gespeicherter Katalog läuft", bakedCatalog: "Gespeicherter Katalog", addedWatch: "Zur Merkliste hinzugefügt", removedWatch: "Von Merkliste entfernt", addedFav: "Zu Favoriten hinzugefügt", removedFav: "Aus Favoriten entfernt", pinSet: "PIN festgelegt", pinWrong: "Falsche PIN", pinWeak: "Schwache PIN — wähle eine andere", pinMismatch: "PINs stimmen nicht überein", pinChanged: "PIN geändert", lockedOut: "Zu viele falsche PINs — 15 Minuten gesperrt", unlocked: "Admin entsperrt", importOk: "Import abgeschlossen", importFail: "Import fehlgeschlagen — JSON prüfen", repoAdded: "Repository hinzugefügt", repoRemoved: "Repository entfernt", syncing: "Synchronisiert…", downloaded: "Download abgeschlossen", dlFailed: "Download fehlgeschlagen", dlYt: "YouTube-Videos können von dieser Seite nicht heruntergeladen werden — YouTube erlaubt keine Downloads. Bitte online ansehen.", dlLive: "Livestreams können nicht heruntergeladen werden.", dlBig: "Diese Datei ist sehr groß — der Direktlink wurde geöffnet, tippen Sie dort auf Herunterladen.", dlOpenLink: "Direktlink geöffnet — lange auf das Video drücken und auf Herunterladen tippen.", dlPick: "Größe wählen", pipFailed: "Bild-in-Bild ist für dieses Video nicht verfügbar", nextEp: "Nächste Folge", quality: "Qualität", speed: "Geschwindigkeit", subs: "Untertitel", audio: "Audio", noSubs: "Keine Untertitel", subLoaded: "Untertitel geladen", uploadSaved: "Upload gespeichert", titleSaved: "Titel gespeichert", titleDeleted: "Titel gelöscht", confirmDelete: "Löschen?", episodes: "Folgen", sleepTimer: "Sleep-Timer", sleepOff: "Aus", sleepPaused: "Sleep-Timer — Video pausiert.", lockedNote: "Gesperrt — zum Entsperren auf 🔒 tippen", unlockedNote: "Entsperrt", fitFit: "Einpassen", fitCrop: "Zuschneiden", fitStretch: "Strecken", season: "Folge", noKey: "Entdecken braucht einen Schlüssel", searching: "Sucht…", archiveNote: "Gemeinfreie Spielfilme von Internet Archive — 29.657 echte Filme.", providersNote: "Anbieter sind nur Daten — es wird nie Code ausgeführt.", localOnly: "Auf diesem Gerät", resumeFrom: "Von hier fortsetzen", watchProviders: "Wo ansehen (legal)", noAudioTracks: "Keine alternativen Audiospuren", liveSync: "Live-Sync", savedCatalog: "Gespeicherter Katalog", livetv: "📺 Live TV", live: "LIVE", liveTvNote: "Offizielle YouTube-Livestreams der Kanäle.", catAll: "Alle", catBd: "Bangladesch", catPk: "Pakistan", catIn: "Indien", catIntl: "International", catRel: "Religiös", catEnt: "Unterhaltung", catMusic: "Musik", catKids: "Kinder", channels: "Kanäle", addChannel: "Kanal hinzufügen", cfName: "Kanalname *", cfTypeYt: "YouTube-Live-ID", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "YouTube-Live-ID — 11 Zeichen (der Teil nach v=…)", cfSrcHls: "m3u8-Link — https://…/….m3u8", channelHelp: "Die YouTube-Live-ID finden Sie im v=…-Teil eines Videolinks (z. B. youtube.com/watch?v=AbCdEfGhIjK — der Teil AbCdEfGhIjK). Eine m3u8 ist eine IPTV-/Livestream-Adresse — sie endet auf .m3u8. Hier hinzugefügte Kanäle werden nur auf diesem Gerät gespeichert — andere Besucher sehen sie nicht.", chAdded: "Kanal hinzugefügt", chRemoved: "Kanal entfernt", chInvalid: "Gültige YouTube-ID (11 Zeichen) oder .m3u8-Link eingeben", chExists: "Dieser Kanal wurde bereits hinzugefügt", chMine: "Meine", prevCh: "Vorheriger Kanal", nextCh: "Nächster Kanal", cast: "Übertragen", castYtNote: "YouTube-Videos können nicht direkt übertragen werden — nutzen Sie Chromes ⋮-Menü → „Übertragen…“, wählen Sie Ihren TV, und das Video spielt dort.", castStarted: "Spielt auf dem TV — läuft weiter, auch wenn das Handy geschlossen ist", castFailed: "Übertragen fehlgeschlagen — prüfen Sie, ob TV und Handy im selben Wi-Fi sind", castStopped: "Übertragung gestoppt", linkoutTitle: "Kein Livestream — auf YouTube ansehen", linkoutNote: "Diese Kanäle haben keinen 24/7-Livestream — tippen Sie auf eine Karte, um die offizielle YouTube-Seite des Kanals in einem neuen Tab zu öffnen.", watchOnYt: "Auf YouTube ansehen", testLink: "Link testen", testingLink: "Link wird getestet…", testOk: "Link funktioniert — der Stream wurde geladen. Sie können den Kanal hinzufügen.", testFail: "Link wurde nicht geladen — Adresse prüfen und erneut versuchen.", testNeedUrl: "Zuerst den HLS-Typ wählen und einen .m3u8-Link einfügen.", m3u8HelpTitle: "So finden Sie einen m3u8-Link", m3u8Help1: "Ein m3u8-Link ist die Adresse eines Livestreams — er endet auf .m3u8.", m3u8Help2: "Öffnen Sie eine IPTV-/m3u-Playlist-Datei (.m3u oder .m3u8) — der Link steht in der Zeile unter dem Namen jedes Kanals. Kopieren Sie ihn.", m3u8Help3: "Oder installieren Sie in Chrome eine Stream-Detektor-Erweiterung (zum Beispiel HLS Downloader) aus dem Chrome Web Store, spielen Sie den Stream ab, und die Erweiterung zeigt Ihnen seine .m3u8-Adresse — kopieren Sie sie.", m3u8Help4: "Wählen Sie oben den Typ HLS / IPTV (.m3u8), fügen Sie den kopierten Link ein und tippen Sie dann auf „Link testen“.", m3u8Help5: "Fügen Sie den Kanal nur hinzu, wenn der Test erfolgreich ist — ein defekter Link spielt nicht. Nutzen Sie nur offizielle / autorisierte Stream-Links.", plTitle: "Aus Playlist importieren", plNote: "Playlist-Kanäle bleiben nur auf diesem Gerät — andere Besucher sehen sie nicht.", plUrlPh: "Playlist-Link (.m3u / .m3u8)", plFetch: "Importieren", plPaste: "Aus Text importieren", plTextPh: "Oder M3U-Text hier einfügen…", plAllGroups: "Alle Gruppen", plFound: "{n} Kanäle in der Playlist gefunden.", plTruncated: "Die ersten 200 werden gezeigt — die Playlist hat mehr.", plSkipped: "{n} übersprungen (defekter Link oder bereits hinzugefügt).", plAdded: "{n} Kanäle hinzugefügt.", plFetchFail: "Playlist konnte nicht geladen werden — Link prüfen (manche Server blockieren direktes Laden). Versuchen Sie stattdessen, den M3U-Text einzufügen.", plNoUrl: "Zuerst einen Playlist-Link (.m3u / .m3u8) einfügen.", plNoText: "Zuerst M3U-Text einfügen.", plEmpty: "Keine Kanäle in dieser Playlist gefunden.", plImport: "Ausgewählte Kanäle hinzufügen", plSelected: "{n} ausgewählt", plPresets: "Beliebte Playlists:", notLive: "Gerade nicht live — tippen Sie auf die Schaltfläche unten, um die Videos des Kanals anzusehen.", watchVideos: "Videos des Kanals ansehen", videosShort: "Videos", recording: "Aufzeichnung", surfingNext: "Dieser Kanal ist nicht live — nächster Live-Kanal wird gesucht…", shiftNext: "Dieser Kanal spielt nicht — Wechsel zum nächsten…", retrying: "Erneuter Versuch…", notLiveBadge: "Videos", liveEndedReload: "Livestream beendet — neuer Livestream wird geladen…", myCheckTitle: "Meine Kanäle prüfen", myCheckNote: "Prüft Ihre hinzugefügten Kanäle einzeln und zeigt, welche spielen und welche nicht. Nur Ihre Kanäle werden geprüft — die Kanäle der Seite bleiben unberührt.", myCheckBtn: "Alle prüfen", myCheckStop: "Stopp", myCheckEmpty: "Sie haben keine Kanäle hinzugefügt.", myCheckProgress: "Prüfe {done}/{total}…", myCheckDone: "{ok} spielen, {bad} spielen nicht, {unk} konnten nicht überprüft werden.", myCheckStopped: "Prüfung gestoppt — {done} geprüft.", myDelDead: "Alle löschen, die nicht spielen", myDelDeadConfirm: "{n} Kanäle löschen, die nicht spielen. OK?", myDelDeadDone: "{n} Kanäle gelöscht.", myDelAll: "ALLE meine Kanäle löschen", myDelAllConfirm: "ALLE {n} Ihrer hinzugefügten Kanäle löschen. Die Kanäle der Seite, Filme, Einstellungen und PIN bleiben. OK?", myDelAllDone: "Alle Ihre Kanäle wurden gelöscht.", myCheckOk: "✅ Spielt", myCheckBad: "❌ Spielt nicht", myCheckUnknown: "⚠️ Nicht überprüft", myCheckLimit: "YouTube-Prüfung: Sie überprüft, ob das Video existiert und zu spielen beginnt — ob es gerade live ist, lässt sich ohne API-Schlüssel nicht prüfen. HLS-Prüfung: Sie überprüft, ob die Stream-Playlist lädt. Kanäle, die nicht überprüft werden konnten, werden nie gelöscht — sie bleiben erhalten.", myReasonNoVideo: "Video nicht gefunden", myReasonYtError: "YouTube hat die Wiedergabe verweigert", myReasonTimeout: "keine Antwort", myReasonApiFail: "konnte nicht überprüft werden", myReasonHlsFail: "Stream wurde nicht geladen", myReasonNotLive: "gerade nicht live — spielt vielleicht später", myExportTitle: "Meine Kanäle exportieren", myExportNote: "Diese Datei ist nur zum Prüfen — Ihre Kanäle bleiben auf diesem Handy; die Datei enthält nur ihre Namen und Links. Senden Sie die Datei an mich (Muse) und ich prüfe jeden Kanal und sage Ihnen, welche nicht spielen — dann tippen Sie auf \"Alle löschen, die nicht spielen\" und sie sind weg. Playlist-Kanäle können nicht öffentlich gemacht werden — die meisten sind nicht autorisierte Kopien; die öffentliche Seite enthält nur offizielle / autorisierte Streams.", myExportBtn: "Exportieren (JSON)", myExportEmpty: "Sie haben keine Kanäle hinzugefügt — nichts zu exportieren.", myExportDone: "Datei mit {n} Kanälen heruntergeladen — senden Sie sie mir.", myExportCopy: "Kopiert — im Chat einfügen, um es zu senden.", adultGateText: "Dieser Ordner enthält Filme für Erwachsene. Sind Sie 18 oder älter?", adultGateNote: "Sie bleiben nur in diesem Ordner — nie auf Start, in der Suche oder einem anderen Tab.", adultGateYes: "Ja, ich bin 18+", adultGateNo: "Nein, zurück", adultGateDeny: "Sie müssen 18 oder älter sein, um einzutreten.", providerSearchPh: "Anbieter suchen…", providersShown: "{shown} von {total} Anbietern werden gezeigt", adultSites: "Erwachsenenseiten", adultSitesNote: "Öffnet in einem neuen Tab — diese Seiten spielen in ihrem eigenen Player, nicht in dieser App.", openSite: "Seite öffnen", guideTitle: "Hilfe & Anleitung", guideTopics: "Anleitung", statusTitle: "Seitenstatus", statusVersion: "Version", statusTitles: "Titel", statusMovies: "Filme", statusSeries: "Serien", statusNatoks: "Natoks", statusChannels: "Live-Kanäle", statusChecked: "Zuletzt geprüft", statusFixes: "Aktuelle Korrekturen", statusUnknown: "Prüft…", guidePlay: "So spielen Sie ein Video ab", guidePlayS1: "Tippen Sie auf ein Poster — das Video öffnet sich im Player.", guidePlayS2: "Der Start kann ein paar Sekunden dauern — bitte kurz warten.", guidePlayS3: "Tippen Sie oben auf ⛶ für Vollbild.", guideLive: "So wechseln Sie den Live-TV-Kanal", guideLiveS1: "Tippen Sie im Live-TV-Tab auf eine Kanalkarte.", guideLiveS2: "Zum Kanalwechsel den Player schließen und eine andere Karte antippen oder die Schaltflächen ‹ › im Player nutzen.", guideLiveS3: "Spielt ein Kanal nicht, wechselt die Seite nach etwa 15 Sekunden von selbst zum nächsten.", guideStuck: "Wenn ein Video nur dreht", guideStuckS1: "Schließen Sie den Seiten-Tab vollständig und öffnen Sie ihn erneut — das behebt eine festhängende alte Version.", guideStuckS2: "Versuchen Sie einen anderen Kanal oder Film — dieser Livestream ist vielleicht beendet.", guideStuckS3: "Sehen Sie oben unter „Seitenstatus“ nach, wann die letzte Prüfung lief.", guideStuckS4: "Videos spielen in 1080p; bei sehr langsamem Netz sinkt die Qualität von selbst auf 720p, um weiterzuspielen — nie unter 720p.", guideSearch: "So suchen Sie", guideSearchS1: "Geben Sie einen Film-, Natok- oder Schauspielernamen in die Suchleiste oben ein.", guideSearchS2: "Die Suche funktioniert aus jedem Tab — sie findet Filme, Serien und Natoks.", guideWatch: "So speichern Sie in der Merkliste", guideWatchS1: "Tippen Sie auf ein Poster, um Details zu öffnen.", guideWatchS2: "Tippen Sie auf „＋ Merkliste“ — es wird im Merkliste-Tab gespeichert.", guideWatchS3: "Erneut tippen, um es aus der Merkliste zu entfernen.", guideDownload: "So laden Sie herunter", guideDownloadS1: "YouTube-Videos können von dieser Seite nicht heruntergeladen werden — YouTube erlaubt das nicht.", guideDownloadS2: "Bei Direktdateien (MP4) auf die Schaltfläche Herunterladen tippen.", guideAdult: "Der 18+-Bereich", guideAdultS1: "Jedes Tippen auf den 18+-Tab stellt die Altersfrage erneut.", guideAdultS2: "Tippen Sie auf „Ja“ zum Eintreten, „Nein“, um auf dem vorherigen Tab zu bleiben.", guideAdultS3: "Nichts mit 18+ erscheint je auf Start, in der Suche oder in der Merkliste.", guideContinue: "Weiterschauen", guideContinueS1: "Im Start-Tab zeigt „Weiterschauen“ die Filme und Serien, die Sie begonnen, aber nicht beendet haben.", guideContinueS2: "Tippen Sie auf eine Karte und es geht dort weiter, wo Sie aufgehört haben — nicht von Anfang an.", guideContinueS3: "Sobald Sie ein Video beenden, verlässt es diese Reihe.", guideContinueS4: "Um eines von Hand zu entfernen, tippen Sie auf das ✕ seiner Karte — es verlässt nur diese Reihe." },
  tr: { complaintBtn: "Bildir / İste", complaintTitle: "Bildir / İste", complaintIntro: "Bir sorun ya da istediğiniz filmi yazın — anında çözüm adımlarını alın, mesajınız bize ulaşsın.", complaintCatLabel: "Ne tür bir sorun?", catNotPlaying: "Video oynamıyor", catMovieRequest: "Film istiyorum", catLiveTv: "Live TV sorunu", catSoundQuality: "Ses / kalite sorunu", catOther: "Diğer sorun", complaintMsgLabel: "Mesajınız", complaintMsgPh: "örn.: bu film oynamıyor / bu filmi ekleyin…", complaintNameLabel: "Ad / iletişim (isteğe bağlı)", complaintNamePh: "Ad veya cep / e-posta", complaintSend: "Gönder", complaintNeedMsg: "Önce mesajınızı yazın.", installApp: "Uygulamayı yükle", installHint: "Sağ üstteki ⋮ simgesine dokunun → “Install app” / “Add to Home screen”. iPhone’da: Paylaş → “Add to Home Screen”.", installDone: "Uygulama yüklendi 🎉", share: "Paylaş", copyLink: "Bağlantıyı kopyala", linkCopied: "Bağlantı kopyalandı", shareText: "“{title}” মুভিঘর’de ücretsiz izleyin!", home: "Ana Sayfa", player: "Oynatıcı", movies: "Filmler", series: "Diziler", natok: "Natok", other: "Diğer", cartoon: "Çizgi Film", discover: "Keşfet", archive: "Arşiv", watchlist: "İzleme Listesi", history: "Geçmiş", clearHistory: "Geçmişi Temizle", clearHistoryConfirm: "Tüm geçmiş temizlensin mi?", clear: "Temizle", removeFromHistory: "Geçmişten kaldır", removeFromContinue: "İzlemeye Devam Et'ten kaldır", settings: "Ayarlar", admin: "Yönetici", searchPh: "Film, oyuncu ara…", play: "Oynat", details: "Detaylar", favorite: "Favori", download: "İndir", retry: "Tekrar dene", openSource: "Kaynağı aç", cancel: "İptal", connect: "Bağlan", trending: "Gündemde", allTitles: "Tüm başlıklar", showAll: "Tümünü Göster", collections: "Koleksiyonlar", noResults: "Bir şey bulunamadı.", emptyLibrary: "Henüz başlık yok — buraya film getirmek için bir depo ekleyin.", loadMore: "Daha fazla yükle", continueWatching: "İzlemeye devam et", top10: "İlk 10", providers: "Sağlayıcılar ve Mega Repo", source: "Kaynak", sortRating: "Puana göre", sortYear: "Yıla göre", sortName: "Ada göre", sortNewest: "Önce en yeni", language: "Dil", accentTheme: "Vurgu teması", density: "Kart yoğunluğu", densityComfort: "Rahat", densityCompact: "Kompakt", showHero: "Ana bannerı göster", autoNext: "Sonraki bölümü otomatik oynat", settingsHint: "Ayarlar yalnızca bu cihazda saklanır.", titles: "Başlıklar", upload: "Yükle", repos: "Depolar", megaRepo: "Mega Repo", security: "Güvenlik", pinSetupText: "Yönetici PIN’ini ilk kez belirle (en az 4 rakam, 1234/0000 değil).", pinUnlockText: "Yöneticiyi açmak için PIN gir.", pinPh: "PIN", pinPh2: "PIN tekrar", setPin: "PIN Ayarla", unlock: "Kilidi Aç", changePin: "PIN Değiştir", lockNow: "Şimdi Kilitle", wipeData: "Tüm yerel verileri sil", securityNote: "PIN yalnızca PBKDF2 hash olarak saklanır. 5 yanlış deneme yöneticiyi 15 dakika kilitler. Oturum 30 dakika hareketsizlikte kendi kendine kilitlenir.", addTitle: "Başlık ekle", fName: "Ad *", fGenre: "Tür", fYear: "Yıl", fLang: "Dil", fVideo: "Video bağlantısı (http/https)", fPoster: "Poster bağlantısı (isteğe bağlı)", fDesc: "Açıklama", uploadText: "Kendi videonu / posterini / altyazını yükle — yalnızca bu cihazda saklanır. Yalnızca sahip olduğun veya lisanslı içerik yükle.", videoFile: "Video dosyası (video/*, en fazla 200MB)", posterFile: "Poster görseli (image/*)", subFile: "Altyazı (.srt / .vtt)", saveUpload: "Yüklemeyi kaydet", repoUrl: "Depo URL'si (repo.json)", addRepo: "Depo ekle", jsonImport: "JSON yapıştırarak içe aktar (en fazla 500)", importJson: "İçe Aktar", syncNow: "Şimdi senkronize et", footerNote: "Yalnızca ücretsiz, kamu malı ve yetkili içerik — korsan kaynak yok.", footerFine: "Kütüphane ve ayarlar bu cihazın tarayıcısında saklanır.", tmdbKeyPh: "TMDb API anahtarı (isteğe bağlı)", tmdbNotConfigured: "TMDb henüz bağlı değil — yukarıya ücretsiz API anahtarını gir. Anahtar yalnızca bu oturumun belleğinde kalır, asla kaydedilmez.", loading: "Yükleniyor…", loadError: "Video yüklenemedi — yavaş ağda veya yoğun sunucuda olur. Tekrar dene veya kaynak bağlantısını doğrudan aç.", slowNet: "Yavaş ağ — biraz arabelleğe alınıyor…", syncOk: "Mega Repo eşitlendi", syncFail: "Canlı eşitleme olmadı — kayıtlı katalog çalışıyor", bakedCatalog: "Kayıtlı katalog", addedWatch: "İzleme listesine eklendi", removedWatch: "İzleme listesinden çıkarıldı", addedFav: "Favorilere eklendi", removedFav: "Favorilerden çıkarıldı", pinSet: "PIN belirlendi", pinWrong: "Yanlış PIN", pinWeak: "Zayıf PIN — başka seç", pinMismatch: "PIN’ler eşleşmiyor", pinChanged: "PIN değiştirildi", lockedOut: "Çok fazla yanlış PIN — 15 dakika kilitli", unlocked: "Yönetici açıldı", importOk: "Aktarma tamamlandı", importFail: "Aktarma başarısız — JSON’u kontrol et", repoAdded: "Depo eklendi", repoRemoved: "Depo kaldırıldı", syncing: "Senkronize ediliyor…", downloaded: "İndirme tamamlandı", dlFailed: "İndirme başarısız", dlYt: "YouTube videoları bu siteden indirilemez — YouTube indirmeye izin vermiyor. Lütfen çevrimiçi izleyin.", dlLive: "Canlı yayınlar indirilemez.", dlBig: "Bu dosya çok büyük — doğrudan bağlantı açıldı, orada İndir'e dokunun.", dlOpenLink: "Doğrudan bağlantı açıldı — videoya uzun basın ve İndir'e dokunun.", dlPick: "Boyut seçin", pipFailed: "Resim içinde resim bu video için kullanılamıyor", nextEp: "Sonraki bölüm", quality: "Kalite", speed: "Hız", subs: "Altyazılar", audio: "Ses", noSubs: "Altyazı yok", subLoaded: "Altyazı yüklendi", uploadSaved: "Yükleme kaydedildi", titleSaved: "Başlık kaydedildi", titleDeleted: "Başlık silindi", confirmDelete: "Silinsin mi?", episodes: "Bölümler", sleepTimer: "Uyku zamanlayıcısı", sleepOff: "Kapalı", sleepPaused: "Uyku zamanlayıcısı — video duraklatıldı.", lockedNote: "Kilitli — kilidi açmak için 🔒 simgesine dokunun", unlockedNote: "Kilit açıldı", fitFit: "Sığdır", fitCrop: "Kırp", fitStretch: "Uzat", season: "Bölüm", noKey: "Keşfet için anahtar gerekli", searching: "Aranıyor…", archiveNote: "Internet Archive kamu malı filmleri — 29.657 gerçek film.", providersNote: "Sağlayıcılar yalnızca veridir — kod asla çalıştırılmaz.", localOnly: "Bu cihazda", resumeFrom: "Buradan devam et", watchProviders: "Nereden izlenir (yasal)", noAudioTracks: "Alternatif ses parçası yok", liveSync: "Canlı senkronizasyon", savedCatalog: "Kayıtlı katalog", livetv: "📺 Live TV", live: "CANLI", liveTvNote: "Kanalların resmi YouTube canlı yayınları.", catAll: "Tümü", catBd: "Bangladeş", catPk: "Pakistan", catIn: "Hindistan", catIntl: "Uluslararası", catRel: "Dini", catEnt: "Eğlence", catMusic: "Müzik", catKids: "Çocuk", channels: "Kanallar", addChannel: "Kanal ekle", cfName: "Kanal adı *", cfTypeYt: "YouTube canlı yayın kimliği", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "YouTube canlı yayın kimliği — 11 karakter (v=… sonrasındaki kısım)", cfSrcHls: "m3u8 bağlantısı — https://…/….m3u8", channelHelp: "YouTube canlı yayın kimliğini, bir video bağlantısının v=… kısmında bulun (ör. youtube.com/watch?v=AbCdEfGhIjK — AbCdEfGhIjK kısmı). m3u8, bir IPTV/canlı yayın adresidir — .m3u8 ile biter. Buraya eklenen kanallar yalnızca bu cihazda saklanır — diğer ziyaretçiler onları görmez.", chAdded: "Kanal eklendi", chRemoved: "Kanal kaldırıldı", chInvalid: "Geçerli bir YouTube kimliği (11 karakter) veya .m3u8 bağlantısı girin", chExists: "Bu kanal zaten eklenmişti", chMine: "Benim", prevCh: "Önceki kanal", nextCh: "Sonraki kanal", cast: "Yansıt", castYtNote: "YouTube videoları doğrudan yansıtılamaz — Chrome'un ⋮ menüsünü → “Yansıt…” seçeneğini kullanın, TV'nizi seçin, video orada oynayacaktır.", castStarted: "TV'de oynatılıyor — telefon kapansa bile oynamaya devam eder", castFailed: "Yansıtılamadı — TV ile telefonun aynı Wi-Fi ağında olduğunu kontrol edin", castStopped: "Yansıtma durduruldu", linkoutTitle: "Canlı yayın yok — YouTube'da izleyin", linkoutNote: "Bu kanalların 7/24 canlı yayını yok — kanalın resmi YouTube sayfasını yeni sekmede açmak için bir karta dokunun.", watchOnYt: "YouTube'da izle", testLink: "Bağlantıyı test et", testingLink: "Bağlantı test ediliyor…", testOk: "Bağlantı çalışıyor — yayın yüklendi. Kanalı ekleyebilirsiniz.", testFail: "Bağlantı yüklenemedi — adresi kontrol edip tekrar deneyin.", testNeedUrl: "Önce HLS türünü seçip bir .m3u8 bağlantısı yapıştırın.", m3u8HelpTitle: "m3u8 bağlantısı nasıl bulunur", m3u8Help1: "m3u8 bağlantısı, bir canlı yayının adresidir — .m3u8 ile biter.", m3u8Help2: "Bir IPTV/m3u çalma listesi dosyası (.m3u veya .m3u8) açın — bağlantı, her kanal adının altındaki satırdadır. Kopyalayın.", m3u8Help3: "Ya da Chrome'da, Chrome Web Mağazası'ndan bir yayın algılayıcı uzantı (örneğin HLS Downloader) kurun, yayını oynatın; uzantı .m3u8 adresini size gösterecektir — kopyalayın.", m3u8Help4: "Yukarıdan HLS / IPTV (.m3u8) türünü seçin, kopyaladığınız bağlantıyı yapıştırın, sonra “Bağlantıyı test et”e dokunun.", m3u8Help5: "Kanalı yalnızca test başarılı olursa ekleyin — başarısız bir bağlantı oynamaz. Yalnızca resmi / yetkili yayın bağlantılarını kullanın.", plTitle: "Çalma listesinden içe aktar", plNote: "Çalma listesi kanalları yalnızca bu cihazda kalır — diğer ziyaretçiler onları görmez.", plUrlPh: "Çalma listesi bağlantısı (.m3u / .m3u8)", plFetch: "İçe Aktar", plPaste: "Metinden içe aktar", plTextPh: "Ya da M3U metnini buraya yapıştırın…", plAllGroups: "Tüm gruplar", plFound: "Çalma listesinde {n} kanal bulundu.", plTruncated: "İlk 200 gösteriliyor — çalma listesinde daha fazlası var.", plSkipped: "{n} atlandı (hatalı bağlantı veya zaten eklenmiş).", plAdded: "{n} kanal eklendi.", plFetchFail: "Çalma listesi yüklenemedi — bağlantıyı kontrol edin (bazı sunucular doğrudan yüklemeyi engeller). Bunun yerine M3U metnini yapıştırmayı deneyin.", plNoUrl: "Önce bir çalma listesi bağlantısı (.m3u / .m3u8) yapıştırın.", plNoText: "Önce M3U metnini yapıştırın.", plEmpty: "Bu çalma listesinde kanal bulunamadı.", plImport: "Seçili kanalları ekle", plSelected: "{n} seçildi", plPresets: "Popüler çalma listeleri:", notLive: "Şu anda canlı değil — kanalın videolarını izlemek için aşağıdaki düğmeye dokunun.", watchVideos: "Kanalın videolarını izle", videosShort: "Videolar", recording: "Kayıt", surfingNext: "Bu kanal canlı değil — sonraki canlı kanal bulunuyor…", shiftNext: "Bu kanal oynamıyor — sonrakine geçiliyor…", retrying: "Tekrar deneniyor…", notLiveBadge: "Videolar", liveEndedReload: "Canlı yayın sona erdi — yeni canlı yayın yükleniyor…", myCheckTitle: "Kanallarımı kontrol et", myCheckNote: "Eklediğiniz kanalları tek tek kontrol eder ve hangilerinin oynadığını, hangilerinin oynamadığını gösterir. Yalnızca sizin kanallarınız kontrol edilir — sitenin kanallarına dokunulmaz.", myCheckBtn: "Tümünü kontrol et", myCheckStop: "Durdur", myCheckEmpty: "Hiç kanal eklemediniz.", myCheckProgress: "Kontrol ediliyor {done}/{total}…", myCheckDone: "{ok} oynuyor, {bad} oynamıyor, {unk} doğrulanamadı.", myCheckStopped: "Kontrol durduruldu — {done} kontrol edildi.", myDelDead: "Oynamayanların tümünü sil", myDelDeadConfirm: "Oynamayan {n} kanal silinsin. Tamam mı?", myDelDeadDone: "{n} kanal silindi.", myDelAll: "Kanallarımın TÜMÜNÜ sil", myDelAllConfirm: "Eklediğiniz kanalların TÜMÜ ({n}) silinsin. Sitenin kanalları, filmler, ayarlar ve PIN kalır. Tamam mı?", myDelAllDone: "Kanallarınızın tümü silindi.", myCheckOk: "✅ Oynuyor", myCheckBad: "❌ Oynamıyor", myCheckUnknown: "⚠️ Doğrulanmadı", myCheckLimit: "YouTube kontrolü: videonun var olduğunu ve oynamaya başladığını doğrular — şu anda canlı olup olmadığı API anahtarı olmadan kontrol edilemez. HLS kontrolü: yayın çalma listesinin yüklendiğini doğrular. Doğrulanamayan kanallar asla silinmez — saklanır.", myReasonNoVideo: "video bulunamadı", myReasonYtError: "YouTube oynatmayı reddetti", myReasonTimeout: "yanıt yok", myReasonApiFail: "doğrulanamadı", myReasonHlsFail: "yayın yüklenemedi", myReasonNotLive: "şu anda canlı değil — daha sonra oynayabilir", myExportTitle: "Kanallarımı dışa aktar", myExportNote: "Bu dosya yalnızca kontrol içindir — kanallarınız bu telefonda kalır; dosya yalnızca adlarını ve bağlantılarını taşır. Dosyayı bana (Muse) gönderin, her kanalı kontrol edip hangilerinin oynamadığını size söyleyeyim — sonra “Oynamayanların tümünü sil”e dokunun, gitsinler. Çalma listesi kanalları herkese açık yapılamaz — çoğu yetkisiz kopyalardır; herkese açık site yalnızca resmi / yetkili yayınları taşır.", myExportBtn: "Dışa aktar (JSON)", myExportEmpty: "Hiç kanal eklemediniz — dışa aktarılacak bir şey yok.", myExportDone: "{n} kanallı bir dosya indirildi — bana gönderin.", myExportCopy: "Kopyalandı — göndermek için sohbete yapıştırın.", adultGateText: "Bu klasör yetişkin filmleri içeriyor. 18 yaşında veya daha büyük müsünüz?", adultGateNote: "Yalnızca bu klasörde kalırlar — asla ana sayfada, aramada veya başka bir sekmede olmazlar.", adultGateYes: "Evet, 18 yaşından büyüğüm", adultGateNo: "Hayır, beni geri götür", adultGateDeny: "Girmek için 18 yaşında veya daha büyük olmalısınız.", providerSearchPh: "Sağlayıcı ara…", providersShown: "{total} sağlayıcıdan {shown} tanesi gösteriliyor", adultSites: "Yetişkin siteleri", adultSitesNote: "Yeni sekmede açın — bu siteler kendi oynatıcılarında oynar, bu uygulamanın içinde değil.", openSite: "Siteyi aç", guideTitle: "Yardım ve Kılavuz", guideTopics: "Kılavuz", statusTitle: "Site durumu", statusVersion: "Sürüm", statusTitles: "başlık", statusMovies: "film", statusSeries: "dizi", statusNatoks: "natok", statusChannels: "canlı kanal", statusChecked: "Son kontrol", statusFixes: "Son düzeltmeler", statusUnknown: "Kontrol ediliyor…", guidePlay: "Video nasıl oynatılır", guidePlayS1: "Herhangi bir postere dokunun — video oynatıcıda açılır.", guidePlayS2: "Başlaması birkaç saniye sürebilir — lütfen biraz bekleyin.", guidePlayS3: "Tam ekran için üstteki ⛶ simgesine dokunun.", guideLive: "Live TV kanalı nasıl değiştirilir", guideLiveS1: "Live TV sekmesinde herhangi bir kanal kartına dokunun.", guideLiveS2: "Kanal değiştirmek için oynatıcıyı kapatıp başka bir karta dokunun veya oynatıcıdaki ‹ › düğmelerini kullanın.", guideLiveS3: "Bir kanal oynamazsa site yaklaşık 15 saniye içinde kendiliğinden sonrakine geçer.", guideStuck: "Bir video dönüp duruyorsa", guideStuckS1: "Site sekmesini tamamen kapatıp yeniden açın — bu, takılı eski bir sürümü düzeltir.", guideStuckS2: "Başka bir kanal veya film deneyin — o canlı yayın sona ermiş olabilir.", guideStuckS3: "Son kontrolün ne zaman çalıştığını görmek için yukarıdaki “Site durumu”na bakın.", guideStuckS4: "Videolar 1080p oynar; çok yavaş bir ağda oynamaya devam etmek için kendiliğinden 720p'ye düşer — asla 720p'nin altına inmez.", guideSearch: "Nasıl arama yapılır", guideSearchS1: "Üstteki arama çubuğuna bir film, natok veya oyuncu adı yazın.", guideSearchS2: "Arama her sekmeden çalışır — filmleri, dizileri ve natokları bulur.", guideWatch: "İzleme Listesi'ne nasıl kaydedilir", guideWatchS1: "Detayları açmak için bir postere dokunun.", guideWatchS2: "“＋ İzleme Listesi”ne dokunun — İzleme Listesi sekmesine kaydedilir.", guideWatchS3: "İzleme listesinden kaldırmak için tekrar dokunun.", guideDownload: "Nasıl indirilir", guideDownloadS1: "YouTube videoları bu siteden indirilemez — YouTube buna izin vermiyor.", guideDownloadS2: "Doğrudan dosyalar (MP4) için İndir düğmesine dokunun.", guideAdult: "18+ bölümü", guideAdultS1: "18+ sekmesine her dokunuş yaş sorusunu tekrar sorar.", guideAdultS2: "Girmek için “Evet”e, önceki sekmede kalmak için “Hayır”a dokunun.", guideAdultS3: "18+ hiçbir şey asla Ana Sayfa'da, aramada veya izleme listesinde görünmez.", guideContinue: "İzlemeye Devam Et", guideContinueS1: "Ana Sayfa sekmesinde “İzlemeye devam et”, başladığınız ancak bitirmediğiniz filmleri ve dizileri gösterir.", guideContinueS2: "Bir karta dokunun, kaldığınız yerden devam eder — baştan değil.", guideContinueS3: "Bir videoyu bitirdiğinizde bu sıradan ayrılır.", guideContinueS4: "Birini elle kaldırmak için kartındaki ✕ simgesine dokunun — yalnızca bu sıradan ayrılır." },
  ru: { complaintBtn: "Жалоба / Запрос", complaintTitle: "Жалоба / Запрос", complaintIntro: "Опишите проблему или желаемый фильм — решение сразу, а ваше сообщение дойдёт до нас.", complaintCatLabel: "Какая проблема?", catNotPlaying: "Видео не играет", catMovieRequest: "Хочу фильм", catLiveTv: "Проблема Live TV", catSoundQuality: "Проблема звука / качества", catOther: "Другая проблема", complaintMsgLabel: "Ваше сообщение", complaintMsgPh: "например: этот фильм не играет / добавьте этот фильм…", complaintNameLabel: "Имя / контакт (необязательно)", complaintNamePh: "Имя или телефон / e-mail", complaintSend: "Отправить", complaintNeedMsg: "Сначала напишите сообщение.", installApp: "Установить приложение", installHint: "Нажмите ⋮ в правом верхнем углу → «Install app» / «Add to Home screen». На iPhone: «Поделиться» → «Add to Home Screen».", installDone: "Приложение установлено 🎉", share: "Поделиться", copyLink: "Копировать ссылку", linkCopied: "Ссылка скопирована", shareText: "Смотрите «{title}» бесплатно на মুভিঘর!", home: "Главная", player: "Плеер", movies: "Фильмы", series: "Сериалы", natok: "Natok", other: "Другое", cartoon: "Мультфильмы", discover: "Обзор", archive: "Архив", watchlist: "Список просмотра", history: "История", clearHistory: "Очистить историю", clearHistoryConfirm: "Очистить всю историю?", clear: "Очистить", removeFromHistory: "Удалить из истории", removeFromContinue: "Удалить из «Продолжить просмотр»", settings: "Настройки", admin: "Админ", searchPh: "Поиск фильмов, актёров…", play: "Смотреть", details: "Подробнее", favorite: "В избранное", download: "Скачать", retry: "Повторить", openSource: "Открыть источник", cancel: "Отмена", connect: "Подключить", trending: "В тренде", allTitles: "Все названия", showAll: "Показать все", collections: "Коллекции", noResults: "Ничего не найдено.", emptyLibrary: "Пока нет названий — добавьте репозиторий, чтобы фильмы появились здесь.", loadMore: "Загрузить ещё", continueWatching: "Продолжить просмотр", top10: "Топ-10", providers: "Провайдеры и Mega Repo", source: "Источник", sortRating: "По рейтингу", sortYear: "По году", sortName: "По названию", sortNewest: "Сначала новые", language: "Язык", accentTheme: "Акцентная тема", density: "Плотность карточек", densityComfort: "Удобная", densityCompact: "Компактная", showHero: "Показывать главный баннер", autoNext: "Автовоспроизведение следующей серии", settingsHint: "Настройки хранятся только на этом устройстве.", titles: "Названия", upload: "Загрузить", repos: "Репозитории", megaRepo: "Mega Repo", security: "Безопасность", pinSetupText: "Установите PIN администратора впервые (минимум 4 цифры, не 1234/0000).", pinUnlockText: "Введите PIN, чтобы открыть админ-панель.", pinPh: "PIN", pinPh2: "PIN ещё раз", setPin: "Установить PIN", unlock: "Разблокировать", changePin: "Изменить PIN", lockNow: "Заблокировать сейчас", wipeData: "Удалить все локальные данные", securityNote: "PIN хранится только как PBKDF2-хэш. 5 неверных попыток блокируют админ-панель на 15 минут. Сеанс сам блокируется после 30 минут бездействия.", addTitle: "Добавить название", fName: "Название *", fGenre: "Жанр", fYear: "Год", fLang: "Язык", fVideo: "Ссылка на видео (http/https)", fPoster: "Ссылка на постер (необязательно)", fDesc: "Описание", uploadText: "Загрузите своё видео / постер / субтитры — хранится только на этом устройстве. Загружайте только свой или лицензированный контент.", videoFile: "Видеофайл (video/*, макс. 200MB)", posterFile: "Изображение постера (image/*)", subFile: "Субтитры (.srt / .vtt)", saveUpload: "Сохранить загрузку", repoUrl: "URL репозитория (repo.json)", addRepo: "Добавить репозиторий", jsonImport: "Импорт вставкой JSON (макс. 500)", importJson: "Импортировать", syncNow: "Синхронизировать сейчас", footerNote: "Только бесплатный контент, общественное достояние и авторизованные источники — без пиратства.", footerFine: "Библиотека и настройки хранятся в браузере этого устройства.", tmdbKeyPh: "API-ключ TMDb (необязательно)", tmdbNotConfigured: "TMDb ещё не подключён — введите бесплатный ключ API выше. Ключ живёт только в памяти этой сессии и нигде не сохраняется.", loading: "Загрузка…", loadError: "Видео не загрузилось — бывает при медленной сети или занятом сервере. Попробуйте ещё раз или откройте ссылку источника напрямую.", slowNet: "Медленная сеть — немного буферизации…", syncOk: "Mega Repo синхронизирован", syncFail: "Живая синхронизация не удалась — работает сохранённый каталог", bakedCatalog: "Сохранённый каталог", addedWatch: "Добавлено в «Смотреть позже»", removedWatch: "Удалено из «Смотреть позже»", addedFav: "Добавлено в избранное", removedFav: "Удалено из избранного", pinSet: "PIN установлен", pinWrong: "Неверный PIN", pinWeak: "Слабый PIN — выберите другой", pinMismatch: "PIN не совпадают", pinChanged: "PIN изменён", lockedOut: "Слишком много неверных PIN — заблокировано на 15 минут", unlocked: "Админ-панель разблокирована", importOk: "Импорт завершён", importFail: "Ошибка импорта — проверьте JSON", repoAdded: "Репозиторий добавлен", repoRemoved: "Репозиторий удалён", syncing: "Синхронизация…", downloaded: "Загрузка завершена", dlFailed: "Ошибка загрузки", dlYt: "Видео YouTube нельзя скачать с этого сайта — YouTube не разрешает скачивание. Пожалуйста, смотрите онлайн.", dlLive: "Прямые трансляции нельзя скачать.", dlBig: "Этот файл очень большой — открыта прямая ссылка, нажмите там «Скачать».", dlOpenLink: "Открыта прямая ссылка — нажмите и удерживайте видео и нажмите «Скачать».", dlPick: "Выберите размер", pipFailed: "Картинка в картинке недоступна для этого видео", nextEp: "Следующая серия", quality: "Качество", speed: "Скорость", subs: "Субтитры", audio: "Аудио", noSubs: "Нет субтитров", subLoaded: "Субтитры загружены", uploadSaved: "Загрузка сохранена", titleSaved: "Название сохранено", titleDeleted: "Название удалено", confirmDelete: "Удалить?", episodes: "Серии", sleepTimer: "Таймер сна", sleepOff: "Выкл.", sleepPaused: "Таймер сна — видео на паузе.", lockedNote: "Заблокировано — нажмите 🔒, чтобы разблокировать", unlockedNote: "Разблокировано", fitFit: "Вписать", fitCrop: "Обрезать", fitStretch: "Растянуть", season: "Серия", noKey: "Для обзора нужен ключ", searching: "Поиск…", archiveNote: "Фильмы общественного достояния из Internet Archive — 29 657 настоящих фильмов.", providersNote: "Провайдеры — только данные, код никогда не выполняется.", localOnly: "На этом устройстве", resumeFrom: "Продолжить отсюда", watchProviders: "Где смотреть (легально)", noAudioTracks: "Нет альтернативных аудиодорожек", liveSync: "Живая синхронизация", savedCatalog: "Сохранённый каталог", livetv: "📺 Live TV", live: "В ЭФИРЕ", liveTvNote: "Официальные прямые трансляции каналов на YouTube.", catAll: "Все", catBd: "Бангладеш", catPk: "Пакистан", catIn: "Индия", catIntl: "Международные", catRel: "Религиозные", catEnt: "Развлекательные", catMusic: "Музыка", catKids: "Детские", channels: "Каналы", addChannel: "Добавить канал", cfName: "Название канала *", cfTypeYt: "ID прямой трансляции YouTube", cfTypeHls: "HLS / IPTV (.m3u8)", cfSrcYt: "ID прямой трансляции YouTube — 11 символов (часть после v=…)", cfSrcHls: "Ссылка m3u8 — https://…/….m3u8", channelHelp: "ID прямой трансляции YouTube находится в части v=… ссылки на видео (например, youtube.com/watch?v=AbCdEfGhIjK — часть AbCdEfGhIjK). m3u8 — это адрес IPTV/прямой трансляции, он заканчивается на .m3u8. Каналы, добавленные здесь, сохраняются только на этом устройстве — другие посетители их не видят.", chAdded: "Канал добавлен", chRemoved: "Канал удалён", chInvalid: "Введите действительный ID YouTube (11 символов) или ссылку .m3u8", chExists: "Этот канал уже добавлен", chMine: "Мои", prevCh: "Предыдущий канал", nextCh: "Следующий канал", cast: "Трансляция", castYtNote: "Видео YouTube нельзя транслировать напрямую — используйте меню ⋮ в Chrome → «Транслировать…», выберите свой телевизор, и видео будет играть там.", castStarted: "Играет на телевизоре — продолжает играть, даже если телефон закрыт", castFailed: "Не удалось транслировать — проверьте, что телевизор и телефон в одной сети Wi-Fi", castStopped: "Трансляция остановлена", linkoutTitle: "Нет прямой трансляции — смотрите на YouTube", linkoutNote: "У этих каналов нет круглосуточной прямой трансляции — нажмите на карточку, чтобы открыть официальную страницу канала на YouTube в новой вкладке.", watchOnYt: "Смотреть на YouTube", testLink: "Проверить ссылку", testingLink: "Проверка ссылки…", testOk: "Ссылка работает — трансляция загрузилась. Можно добавить канал.", testFail: "Ссылка не загрузилась — проверьте адрес и попробуйте ещё раз.", testNeedUrl: "Сначала выберите тип HLS и вставьте ссылку .m3u8.", m3u8HelpTitle: "Как найти ссылку m3u8", m3u8Help1: "Ссылка m3u8 — это адрес прямой трансляции, она заканчивается на .m3u8.", m3u8Help2: "Откройте файл плейлиста IPTV/m3u (.m3u или .m3u8) — ссылка находится в строке под названием каждого канала. Скопируйте её.", m3u8Help3: "Или в Chrome установите расширение для обнаружения трансляций (например, HLS Downloader) из интернет-магазина Chrome, запустите трансляцию, и расширение покажет её адрес .m3u8 — скопируйте его.", m3u8Help4: "Выберите выше тип HLS / IPTV (.m3u8), вставьте скопированную ссылку, затем нажмите «Проверить ссылку».", m3u8Help5: "Добавляйте канал, только если проверка успешна — нерабочая ссылка не будет играть. Используйте только официальные / разрешённые ссылки на трансляции.", plTitle: "Импорт из плейлиста", plNote: "Каналы плейлиста остаются только на этом устройстве — другие посетители их не увидят.", plUrlPh: "Ссылка на плейлист (.m3u / .m3u8)", plFetch: "Импортировать", plPaste: "Импорт из текста", plTextPh: "Или вставьте сюда текст M3U…", plAllGroups: "Все группы", plFound: "В плейлисте найдено каналов: {n}.", plTruncated: "Показаны первые 200 — в плейлисте есть ещё.", plSkipped: "Пропущено: {n} (плохая ссылка или уже добавлено).", plAdded: "Добавлено каналов: {n}.", plFetchFail: "Не удалось загрузить плейлист — проверьте ссылку (некоторые серверы блокируют прямую загрузку). Попробуйте вместо этого вставить текст M3U.", plNoUrl: "Сначала вставьте ссылку на плейлист (.m3u / .m3u8).", plNoText: "Сначала вставьте текст M3U.", plEmpty: "В этом плейлисте каналы не найдены.", plImport: "Добавить выбранные каналы", plSelected: "Выбрано: {n}", plPresets: "Популярные плейлисты:", notLive: "Сейчас не в эфире — нажмите кнопку ниже, чтобы смотреть видео канала.", watchVideos: "Смотреть видео канала", videosShort: "Видео", recording: "Запись", surfingNext: "Этот канал не в эфире — ищем следующий канал в эфире…", shiftNext: "Этот канал не играет — переходим к следующему…", retrying: "Повторная попытка…", notLiveBadge: "Видео", liveEndedReload: "Прямая трансляция закончилась — загружаем новую прямую трансляцию…", myCheckTitle: "Проверить мои каналы", myCheckNote: "Проверяет ваши добавленные каналы по одному и показывает, какие играют, а какие нет. Проверяются только ваши каналы — каналы сайта не затрагиваются.", myCheckBtn: "Проверить все", myCheckStop: "Стоп", myCheckEmpty: "Вы не добавили ни одного канала.", myCheckProgress: "Проверка {done}/{total}…", myCheckDone: "Играют: {ok}, не играют: {bad}, не удалось проверить: {unk}.", myCheckStopped: "Проверка остановлена — проверено: {done}.", myDelDead: "Удалить все, которые не играют", myDelDeadConfirm: "Удалить каналы, которые не играют: {n}. OK?", myDelDeadDone: "Удалено каналов: {n}.", myDelAll: "Удалить ВСЕ мои каналы", myDelAllConfirm: "Удалить ВСЕ ваши добавленные каналы ({n}). Каналы сайта, фильмы, настройки и PIN останутся. OK?", myDelAllDone: "Все ваши каналы удалены.", myCheckOk: "✅ Играет", myCheckBad: "❌ Не играет", myCheckUnknown: "⚠️ Не проверено", myCheckLimit: "Проверка YouTube: она проверяет, что видео существует и начинает играть, — идёт ли оно сейчас в прямом эфире, без API-ключа проверить нельзя. Проверка HLS: она проверяет, что плейлист трансляции загружается. Каналы, которые не удалось проверить, никогда не удаляются — они сохраняются.", myReasonNoVideo: "видео не найдено", myReasonYtError: "YouTube отказал в воспроизведении", myReasonTimeout: "нет ответа", myReasonApiFail: "не удалось проверить", myReasonHlsFail: "трансляция не загрузилась", myReasonNotLive: "сейчас не в эфире — может заиграть позже", myExportTitle: "Экспортировать мои каналы", myExportNote: "Этот файл только для проверки — ваши каналы остаются на этом телефоне; файл содержит только их названия и ссылки. Отправьте файл мне (Muse), и я проверю каждый канал и скажу вам, какие не играют, — затем нажмите «Удалить все, которые не играют», и они исчезнут. Каналы плейлиста нельзя сделать публичными — большинство из них являются неразрешёнными копиями; публичный сайт содержит только официальные / разрешённые трансляции.", myExportBtn: "Экспорт (JSON)", myExportEmpty: "Вы не добавили ни одного канала — нечего экспортировать.", myExportDone: "Скачан файл с каналами: {n} — отправьте его мне.", myExportCopy: "Скопировано — вставьте в чат, чтобы отправить.", adultGateText: "Эта папка содержит фильмы для взрослых. Вам 18 лет или больше?", adultGateNote: "Они остаются только в этой папке — никогда на главной, в поиске или любой другой вкладке.", adultGateYes: "Да, мне 18+", adultGateNo: "Нет, верните меня назад", adultGateDeny: "Для входа вам должно быть 18 лет или больше.", providerSearchPh: "Поиск провайдеров…", providersShown: "Показано провайдеров: {shown} из {total}", adultSites: "Сайты для взрослых", adultSitesNote: "Открывайте в новой вкладке — эти сайты играют в своём плеере, а не внутри этого приложения.", openSite: "Открыть сайт", guideTitle: "Справка и руководство", guideTopics: "Руководство", statusTitle: "Статус сайта", statusVersion: "Версия", statusTitles: "названий", statusMovies: "фильмов", statusSeries: "сериалов", statusNatoks: "натоков", statusChannels: "каналов в эфире", statusChecked: "Последняя проверка", statusFixes: "Недавние исправления", statusUnknown: "Проверка…", guidePlay: "Как воспроизвести видео", guidePlayS1: "Нажмите на любой постер — видео откроется в плеере.", guidePlayS2: "Запуск может занять несколько секунд — пожалуйста, подождите немного.", guidePlayS3: "Нажмите ⛶ сверху для полноэкранного режима.", guideLive: "Как сменить канал Live TV", guideLiveS1: "На вкладке Live TV нажмите на любую карточку канала.", guideLiveS2: "Чтобы сменить канал, закройте плеер и нажмите другую карточку или используйте кнопки ‹ › в плеере.", guideLiveS3: "Если канал не играет, сайт сам переходит к следующему примерно через 15 секунд.", guideStuck: "Если видео просто крутится", guideStuckS1: "Полностью закройте вкладку сайта и откройте её снова — это исправляет застрявшую старую версию.", guideStuckS2: "Попробуйте другой канал или фильм — эта прямая трансляция могла закончиться.", guideStuckS3: "Проверьте «Статус сайта» выше, чтобы увидеть, когда была последняя проверка.", guideStuckS4: "Видео играют в 1080p; при очень медленной сети качество само снижается до 720p, чтобы продолжать играть, — никогда ниже 720p.", guideSearch: "Как искать", guideSearchS1: "Введите название фильма, натока или имя актёра в строке поиска сверху.", guideSearchS2: "Поиск работает с любой вкладки — он находит фильмы, сериалы и натоки.", guideWatch: "Как сохранить в список просмотра", guideWatchS1: "Нажмите на постер, чтобы открыть «Подробнее».", guideWatchS2: "Нажмите «＋ Список просмотра» — он сохранится на вкладке списка просмотра.", guideWatchS3: "Нажмите ещё раз, чтобы удалить из списка просмотра.", guideDownload: "Как скачать", guideDownloadS1: "Видео YouTube нельзя скачать с этого сайта — YouTube не разрешает это.", guideDownloadS2: "Для прямых файлов (MP4) нажмите кнопку «Скачать».", guideAdult: "Раздел 18+", guideAdultS1: "Каждое нажатие на вкладку 18+ снова задаёт вопрос о возрасте.", guideAdultS2: "Нажмите «Да», чтобы войти, «Нет», чтобы остаться на предыдущей вкладке.", guideAdultS3: "Ничего 18+ никогда не появляется на главной, в поиске или в списке просмотра.", guideContinue: "Продолжить просмотр", guideContinueS1: "На вкладке «Главная» раздел «Продолжить просмотр» показывает фильмы и сериалы, которые вы начали, но не закончили.", guideContinueS2: "Нажмите на карточку, и воспроизведение продолжится с того места, где вы остановились, — а не с начала.", guideContinueS3: "Когда вы досмотрите видео, оно уйдёт из этого ряда.", guideContinueS4: "Чтобы удалить вручную, нажмите ✕ на его карточке — оно уйдёт только из этого ряда." }
};
function t(key) { const lang = S.settings.lang; const d = I18N[lang] || I18N.en; return d[key] || I18N.en[key] || key; }
function applyI18n() {
  document.documentElement.lang = S.settings.lang;
  // v185: the embedded finder modal's labels belong to player.js — its
  // keys (emptyTitle, ytPh...) are not in I18N, so t() would blank them.
  $$('[data-i18n]').forEach(el => { if (el.closest('#finderModal')) return; el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { if (el.closest('#finderModal')) return; el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
  const fab = $('#guideFab'); if (fab) fab.setAttribute('aria-label', t('guideTitle'));
  renderSiteStatus(); const gm = $('#guideModal'); if (gm && !gm.hidden) renderGuide();
  document.title = 'মুভিঘর — Movieghar';
}

/* ---------------- settings & storage ---------------- */
const THEMES = [['lux', 'linear-gradient(135deg,#f7ecc8,#d4af37,#8a6d1b)'], ['aurora', 'linear-gradient(135deg,#8b5cf6,#ec4899,#38bdf8)'], ['gold', '#e8b64c'], ['crimson', '#ff4d6d'], ['emerald', '#2dd4a7'], ['sapphire', '#5b8cff'], ['violet', '#a78bfa'], ['rose', '#f472b6']];
const LS = {
  get(k, d) { try { const v = localStorage.getItem('cg_' + k); if (v == null) return d; const p = JSON.parse(v);
    /* BUGFIX_ROUND2_V492: wrong-type stored value (e.g. cg_history as an
       object) used to crash renderContinue (.map is not a function).
       Coerce to the caller's default shape instead. */
    if (Array.isArray(d)) return Array.isArray(p) ? p : d;
    if (d && typeof d === 'object') return (p && typeof p === 'object' && !Array.isArray(p)) ? p : d;
    return p; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cg_' + k, JSON.stringify(v)); } catch (e) { /* storage full — ignore */ } },
  del(k) { try { localStorage.removeItem('cg_' + k); } catch (e) {} }
};
/* v52: the three third-party CloudStream repos were REMOVED by the owner's
   decision (2026-12-05) — they pulled in 554 providers (74 adult + piracy
   names) and fetched on every open. Only the owner's own added repos remain.
   Returning visitors may still have the removed URLs saved in localStorage,
   so they are filtered out here on every load; init() then persists the
   cleaned list. */
const REMOVED_REPOS = [
  'https://raw.githubusercontent.com/admknight/CloudstreamExtensions/refs/heads/master/repo.json',
  'https://raw.githubusercontent.com/Luna712/Luna712-CloudStream-Extensions/28885d17ceb7f24782b732b6056085c14c1fd027/repo.json',
  'https://raw.githubusercontent.com/recloudstream/extensions/master/repo.json'
];
function ensureUserRepos(saved) {
  const list = (Array.isArray(saved) ? saved : []).filter(r => r && r.url && !REMOVED_REPOS.includes(r.url));
  return list;
}
const S = {
  settings: Object.assign({ lang: 'en', theme: 'lux', density: 'comfortable', hero: true, autoNext: true }, LS.get('settings', {})),
  tab: 'home', query: '', liveCat: 'all', filters: { genre: '', lang: '', year: '', provider: '', studio: '', industry: '', country: '', downloadable: false, aRated: false, sort: 'newest' } /* MASTER_PLAN_STAGE25_V387 */ /* MASTER_PLAN_STAGE21_V383 */ /* MASTER_PLAN_STAGE17_V379 */, /* v130: default sort is 'newest' — new movies must open at the top, not sink under rated titles */
  catalog: [], iaItems: [], iaPage: 0, iaTotal: 0, iaLoading: false, iaDone: false, iaQuery: '',
  adultItems: [], adultPage: 0, adultTotal: 0, adultLoading: false, adultDone: false, adultQuery: '',
  providers: [], syncLog: [], syncState: 'saved',
  watchlist: new Set(LS.get('watchlist', [])), favorites: new Set(LS.get('favorites', [])),
  history: LS.get('history', []), progress: LS.get('progress', {}), played: LS.get('played', []), /* v179: link-videos played in the Player page (cg_played) */
  customTitles: LS.get('titles', []), customRepos: ensureUserRepos(LS.get('repos', [])),
  customChannels: null, // v52: parsed lazily on first Live TV use (customChannels()) — was parsed on every boot.
  tmdbKey: '', tmdbTrending: [],
  heroIdx: 0, heroTimer: null, gridShown: 24, liveCustomShown: 50,
  currentItem: null, currentEp: null, detailItem: null,
  adultEntered: false /* v135: 18+ consent is session-only — every 18+ tap asks again */
};
function saveSettings() { LS.set('settings', S.settings); }
function applySettings() {
  document.documentElement.dataset.theme = S.settings.theme;
  document.documentElement.dataset.density = S.settings.density;
  renderHero(); // v67: hero visibility is decided by renderHero (Movies tab + setting on), not by a direct display flip
  applyI18n();
}

/* IndexedDB for uploads (video/poster blobs) */
const IDB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      if (this.db) return res(this.db);
      const rq = indexedDB.open('cg_uploads', 1);
      rq.onupgradeneeded = () => { rq.result.createObjectStore('files', { keyPath: 'id' }); };
      rq.onsuccess = () => { this.db = rq.result; res(this.db); };
      rq.onerror = () => rej(rq.error);
    });
  },
  async put(rec) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); },
  async all() { const db = await this.open(); return new Promise((res, rej) => { const rq = db.transaction('files').objectStore('files').getAll(); rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error); }); },
  async del(id) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').delete(id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); },
  async clear() { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').clear(); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
};

/* ---------------- URL allowlist & validation ---------------- */
const VIDEO_HOSTS = ['archive.org', 'media.w3.org', 'vjs.zencdn.net', 'interactive-examples.mdn.mozilla.net', 'download.blender.org', 'upload.wikimedia.org', 'images-assets.nasa.gov', 'streaming.madanichannel.tv' /* v288 legal free sources beyond YouTube/Archive: Wikimedia Commons CC + NASA public domain */, 'ekusheyserver.com', 'live.alarabiya.net', 'cdn.eso.org', 'www.eso.org', 'www.esa.int', 'www.loc.gov', 'tile.loc.gov', 'catalog.archives.gov' /* ALL_LEGAL_SOURCES_V315: ESO/ESA/Library of Congress/National Archives official public files */];
function isAllowedVideoUrl(u) {
  try {
    const url = new URL(u, location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    if (url.protocol === 'http:' && location.protocol === 'https:') return false; // no mixed content
    if (url.hostname === location.hostname) return true; // same-origin relative assets
    const host = url.hostname.toLowerCase();
    if (VIDEO_HOSTS.includes(host)) return true;
    if (host.endsWith('.archive.org') || host.endsWith('.w3.org') || host.endsWith('.blender.org') || host.endsWith('.wikimedia.org') || host.endsWith('.nasa.gov') || host.endsWith('.eso.org') || host.endsWith('.esa.int') || host.endsWith('.loc.gov') || host.endsWith('.archives.gov')) return true; /* ALL_LEGAL_SOURCES_V315 */
    return false;
  } catch (e) { return false; }
}
function isAllowedImageUrl(u) {
  if (/^data:image\//i.test(String(u || ''))) return true; /* OWNER_ADD_ANYTHING_V338: poster picked from owner's phone */
  try {
    const url = new URL(u, location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    return true; // posters: any https image host is fine for <img>
  } catch (e) { return false; }
}
const DEMO_RE = /\b(sample|trailer|demo|teaser)\b|test\s*clip/i; /* v242: \b so 'Demonte Colony 2' is not hidden as 'demo' */
function isRealFilm(item) { return item && item.name && !DEMO_RE.test(item.name); }

/* Custom repository safety gate (2026-12-14):
   manifests are data only; feed entries must prove year, resolution,
   reuse license and an approved direct-video host before entering catalog. */
const REPO_IMPORT_LIMIT = 10; // first test batch; expand only after playback is confirmed
const REPO_LICENSE_HOSTS = ['creativecommons.org', 'archive.org', 'www.blender.org',
  'blender.org', 'commons.wikimedia.org', 'wikimedia.org', 'nasa.gov',
  'loc.gov', 'archives.gov', 'esa.int', 'eso.org'];
function repoLicenseEvidence(item) {
  const license = String(item.sourceLicense || item.license || '').toLowerCase().replace(/[_ ]+/g, '-');
  const allowed = /^(cc0|cc-by(?:-sa)?(?:-\d+(?:\.\d+)?)?|public-domain|public domain)$/i.test(license);
  if (!allowed || !item.licenseUrl) return false;
  try {
    const u = new URL(item.licenseUrl);
    const host = u.hostname.toLowerCase();
    return u.protocol === 'https:' && REPO_LICENSE_HOSTS.some(h => host === h || host.endsWith('.' + h));
  } catch (_) { return false; }
}
function repoResolutionHeight(item) {
  const n = Number(item.height || item.videoHeight || 0);
  if (Number.isFinite(n) && n > 0) return n;
  const q = String(item.resolution || item.quality || '').match(/(\d{3,4})\s*p?/i);
  return q ? Number(q[1]) : 0;
}
function isApprovedRepoFeedItem(item) {
  if (!isRealFilm(item) || !item.videoUrl || !isAllowedVideoUrl(item.videoUrl)) return false;
  const year = Number(item.year);
  if (!Number.isInteger(year) || year < 2010 || year > new Date().getFullYear()) return false;
  if (repoResolutionHeight(item) < 720) return false;
  return repoLicenseEvidence(item);
}
function dedupe(items) {
  const seen = new Set();
  const out = [];
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || typeof it !== 'object') continue;
    const rawName = String(it.name || '').normalize('NFKC').trim();
    const titleKey = (norm(rawName) || rawName.toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim()).replace(/\\s+/g, ' ');
    // Do not collapse nameless entries together: retain them for owner review.
    const identity = titleKey
      ? [titleKey, String(Number(it.year) || ''), String(it.kind || 'movie').toLowerCase(), String(it.language || '').normalize('NFKC').trim().toLowerCase()].join('|')
      : 'unkeyed:' + String(it.id || out.length);
    if (seen.has(identity) && !it.ownerAdded) continue;
    seen.add(identity);
    out.push(it);
  }
  return out;
}
function iaIdFromUrl(u) { const m = String(u || '').match(/archive\.org\/download\/([^\/]+)\//); return m ? decodeURIComponent(m[1]) : null; }
/* v112 poster quality: baked feed posters were 320x180 mqdefault thumbs —
   blurry on high-DPI phones and badly upscaled in the hero/detail views.
   Feed now stores the best resolution verified to exist per title
   (maxres 1280x720 for 496/512, sd 640x480 for 14, hq 480x360 for 2).
   posterFor() also upgrades any mqdefault thumb it is handed (future
   hunts, user repos) to maxres; if that 404s, setPosterSrc() steps the
   <img> down sd -> hq -> mq before giving up. IA posters are left alone. */
const YT_THUMB_SIZES = ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault'];
function ytThumbVariants(url) {
  const m = /^(https:\/\/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]+\/)(?:maxresdefault|sddefault|hqdefault|mqdefault)(\.jpg(?:\?.*)?)$/.exec(url || '');
  if (!m) return null;
  return YT_THUMB_SIZES.map(s => m[1] + s + m[2]);
}
const SLOW_NET = !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType||'')));
if (SLOW_NET) document.documentElement.classList.add('slow-net');
function posterFor(item, grid) { // v293: grid cards use hq thumb (fast), hero/detail keep maxres HD
  if (item.poster && isAllowedImageUrl(item.poster)) {
    /* only the unverified default (mq) is upgraded — sd/hq/maxres URLs are
       already the verified best for that title, never re-upgraded. */
    if (item.poster.indexOf('/mqdefault.jpg') !== -1) {
      const v = ytThumbVariants(item.poster);
      if (v) return v[0];
    }
    return (SLOW_NET || grid) ? item.poster.replace('/maxresdefault.jpg','/hqdefault.jpg').replace('/sddefault.jpg','/hqdefault.jpg') : item.poster;
  }
  const id = item.iaId || iaIdFromUrl(item.videoUrl);
  if (id) return 'https://archive.org/services/img/' + encodeURIComponent(id);
  return null;
}
/* Step-down fallback for a poster <img>: on error, try the next smaller
   YouTube thumb size; only when the chain is exhausted call onGiveUp. */
function setPosterSrc(img, url, onGiveUp) {
  if (!img.loading) img.loading='lazy'; img.decoding='async';
  const v = ytThumbVariants(url);
  let rest = [];
  if (v) {
    const cur = YT_THUMB_SIZES.findIndex(s => url.indexOf('/' + s + '.jpg') !== -1);
    rest = v.slice(cur >= 0 ? cur + 1 : 1);
  }
  img._posterFallbacks = rest;
  img.onerror = () => {
    const next = img._posterFallbacks;
    if (next && next.length) { img.src = next.shift(); return; }
    img.onerror = null;
    if (onGiveUp) onGiveUp();
  };
  img.src = url || '';
}

/* ---------------- catalog ---------------- */
function feedItemToTitle(m, i, providerId) {
  return {
    id: 'feed-' + providerId + '-' + i,
    name: m.name, kind: m.kind === 'series' ? 'series' : (m.kind === 'natok' ? 'natok' : (m.kind === 'other' ? 'other' : 'movie')),
    adult: !!m.adult, /* v162: feed/repo 18+ flag — carried through so the
      guards below can see it (it was dropped here, so a feed adult entry
      was indistinguishable from a normal title) */
    genre: m.genre || '', year: m.year || null, language: m.language || '',
    country: m.country || '', industry: m.industry || '',
    description: m.description || ((m.providerName && m.language) ? (String(m.providerName).trim() + '-এর অফিসিয়াল চ্যানেলের ফ্রি ফুল ' + (m.kind === 'natok' ? 'নাটক' : (m.kind === 'series' ? 'সিরিজ' : 'মুভি')) + ' — ভাষা: ' + m.language + '। সরাসরি সাইটের প্লেয়ারেই চলবে।') : ''), /* FEED_DESC_COMPACT_V441: template descriptions stripped from feed.json (413 limit), rebuilt here like v424 posters */ rating: typeof m.rating === 'number' ? m.rating : null,
    addedDate: m.addedDate || '', addedAt: m.addedAt || 0, ownerAdded: !!m.ownerAdded, /* RECENTLY_ALL_NEW_V358: preserve exact add time/owner flag for newest-first ordering */
    videoUrl: m.videoUrl || '', poster: m.poster || (m.youtubeId ? 'https://i.ytimg.com/vi/' + m.youtubeId + '/maxresdefault.jpg' : null), /* v424 FEED_COMPACT_V424: derivable maxres posters stripped from feed.json (413 limit), rebuilt here like v295 episode posters */
    youtubeId: m.youtubeId || '',
    episodes: (m.episodes || []).map(ep => ({ title: ep.title || '', youtubeId: ep.youtubeId || '', video: ep.video || '', videoUrl: ep.videoUrl || '', poster: ep.poster || (ep.youtubeId ? 'https://i.ytimg.com/vi/' + ep.youtubeId + '/maxresdefault.jpg' : ''), note: ep.note || '' })), /* v295: derivable maxres ep posters stripped from feed (413), rebuilt here */
    cast: Array.isArray(m.cast) ? m.cast : [], director: m.director || '', writer: m.writer || '', /* MASTER_PLAN_STAGE24_V386: director/writer were dropped here, so director/writer chips+search+detail never saw feed data */ aRated: !!m.aRated, totalEpisodes: m.totalEpisodes || null, /* v242: were dropped — actor search/chips, A-rated badge, episode counts never worked */
    provider: providerId, providerName: m.providerName || providerName(providerId),
    iaId: iaIdFromUrl(m.videoUrl)
  };
}
function providerName(id) {
  const p = S.providers.find(x => x.id === id);
  return p ? p.name : id;
}
async function loadBakedCatalog() {
  // v74: the baked feed changed shape — feed 274 was {movies:[...]},
  // feed 281+ is a bare [...] array, and (feed.movies || []) on an array
  // is [] — so the catalog loaded "successfully" as 0 films and Home went
  // empty on the phone (screenshot 2026-12-06 14:17: "Saved catalog · 0
  // all titles"). Accept both shapes, like the repo loaders already do
  // (lines 2726/2804). A parsed 0-film feed counts as a failure, so the
  // retry below runs instead of silently showing an empty site.
  const parseFeed = (feed) => {
    const list = Array.isArray(feed) ? feed : (feed.movies || feed.items || []);
    return dedupe(list.filter(isRealFilm).map((m, i) => feedItemToTitle(m, i, 'cinemaghar-feed')));
  };
  // v74: retry — the old single 5s attempt could not survive a slow phone
  // connection on a 201KB file (one abort = empty Home for the whole
  // session; nothing ever retried). Attempt 1: plain URL (SW precache or
  // network), 8s. Attempt 2: cache-busted URL — bypasses a possibly
  // stale/poisoned SW cache entry and forces the network, 12s.
  /* FEED_SPLIT_V480: split catalog. Load small index + parts in
     parallel; accept ONLY if part counts match the index AND the index
     total matches status.json (refreshed every push). Any mismatch or
     failure falls through to the untouched data/feed.json below. */
  try {
    const [idx, st] = await Promise.all([
      fetchJSON('data/feed-index.json', 8000),
      fetchJSON('data/status.json', 8000).catch(() => null)
    ]);
    const statusTotal = st && st.titles && st.titles.total;
    /* BUGFIX_ROUND2_V492: status.json and feed-index.json are regenerated
       at slightly different moments after a push, so their totals skew
       for a while and the old equality check rejected a perfectly good
       split catalog, forcing the full feed.json download. Accept the
       split when the index is at least as new as status (generatedAt >=
       checkedAt) or its total is >= status total; parts are still
       count-validated against the index below, so a stale/incomplete
       split can never be served. Only a status that is BOTH newer and
       larger means the split parts are genuinely behind -> fallback. */
    const idxAt = Date.parse((idx && idx.generatedAt) || '') || 0;
    const stAt = Date.parse((st && st.checkedAt) || '') || 0;
    const splitFresh = !statusTotal || !idx || idx.total >= statusTotal || idxAt >= stAt;
    if (idx && idx.total > 1000 && splitFresh) {
      const names = Object.keys(idx.parts || {});
      const lists = await Promise.all(names.map(n => fetchJSON('data/feed-' + n + '.json', 25000)));
      const merged = [];
      let ok = true;
      names.forEach((n, i) => {
        if (!Array.isArray(lists[i]) || lists[i].length !== idx.parts[n]) ok = false;
        else merged.push(...lists[i]);
      });
      if (ok && merged.length === idx.total) {
        const items = parseFeed(merged);
        if (items.length) {
          S.catalog = items;
          logSync('split catalog loaded — ' + S.catalog.length + ' films', 'info');
          refreshLibrary();
          return;
        }
      }
      logSync('split catalog count mismatch — feed.json fallback', 'warn');
    } else {
      logSync('split catalog stale vs status — feed.json fallback', 'warn');
    }
  } catch (e) {
    logSync('split catalog unavailable (' + e.message + ') — feed.json fallback', 'warn');
  }
  const urls = ['data/feed.json', 'data/feed.json?v=' + Date.now()];
  const timeouts = [25000, 20000]; /* LOAD_FIX_V434: 8s abort on slow BD net forced a full re-download; give attempt 1 room */
  for (let a = 0; a < urls.length; a++) {
    try {
      const feed = await fetchJSON(urls[a], timeouts[a]);
      const items = parseFeed(feed);
      if (!items.length) throw new Error('feed parsed to 0 films');
      S.catalog = items;
      logSync('baked catalog loaded — ' + S.catalog.length + ' films', 'info'); // v52: diagnostic for the 209→32 glitch
      refreshLibrary();
      return;
    } catch (e) {
      logSync('feed.json load failed (attempt ' + (a + 1) + '): ' + e.message, 'warn');
    }
  }
  S.catalog = [];
  logSync('feed.json load failed — catalog empty', 'warn');
  // user-added titles + uploads are merged in refreshLibrary()
  refreshLibrary();
}
async function loadOpenMoviesFeed() {
  // Supplement the main catalog with openly licensed / public-domain films.
  // This is intentionally background-only so it cannot slow the first paint.
  try {
    const feed = await fetchJSON('data/open-movies.json', 10000);
    const raw = Array.isArray(feed) ? feed : (feed.movies || feed.items || []);
    const items = raw.filter(isRealFilm).map((m, i) => feedItemToTitle(m, i, 'open-movies'));
    if (!items.length) return;
    const seen = new Set(S.catalog.map(x => String(x.name || '').toLowerCase().trim()));
    const seenUrls = new Set(S.catalog.map(x => x.videoUrl).filter(Boolean));
    const fresh = items.filter(x =>
      !seen.has(String(x.name || '').toLowerCase().trim()) &&
      (!x.videoUrl || !seenUrls.has(x.videoUrl))
    );
    if (!fresh.length) return;
    S.catalog = dedupe([...S.catalog, ...fresh]);
    refreshLibrary();
    renderAll();
    logSync('open/public-domain feed added — ' + fresh.length + ' films', 'ok');
  } catch (error) {
    logSync('open/public-domain feed unavailable: ' + error.message, 'warn');
  }
}
function refreshLibrary() {
  const uploads = S.uploadItems || [];
  const base = S.catalog.filter(x => !x.local);
  S.library = dedupe([...S.customTitles, ...uploads, ...base]);
  // v52 guard (209→32 glitch, unreproduced in code): the library must never
  // shrink below the baked catalog — if it does, log it loudly instead of
  // silently showing a smaller library. Only loadBakedCatalog() may replace
  // S.catalog; loadProviderFeed only appends, removeCustomRepo only drops
  // that repo's own items.
  if (S.catalog.length && S.library.length < S.catalog.length) {
    logSync('guard: library (' + S.library.length + ') smaller than catalog (' + S.catalog.length + ') — possible sync glitch', 'warn');
    console.warn('[cg] library smaller than catalog', S.library.length, S.catalog.length);
  }
  buildFilterOptions();
  migrateStableIds(); /* v243: one-time watchlist/favorites/history id migration */
  // v244: Cartoon tab replaces Other — Animation genre, never adult.
  const cartoonBtn = document.querySelector('#tabs .tab[data-tab="cartoon"]');
  if (cartoonBtn) {
    const hasCartoon = S.library.some(it => it.genre === 'Animation' && !it.adult);
    cartoonBtn.style.display = hasCartoon ? '' : 'none';
    if (!hasCartoon && S.tab === 'cartoon') S.tab = 'home';
  }
  renderAll();
}

/* ---------------- Mega Repo & providers ---------------- */
const BAKED_REPO_URL = 'data/mega-repo/repo.json';
const LIVE_REPO_URL = ''; // live mega-repo sync disabled by the owner — only the owner's own repos are used.
// v227 (Item 8): dedupe identical sync-log lines within 30s — a momentary
// network drop used to spam the log with 7 identical warnings in 2s.
// Repeats bump a (×N) counter on the one existing line instead.
const syncLogSeen = new Map();
function logSync(msg, kind) {
  const now = Date.now();
  const key = (kind || 'info') + '|' + msg;
  const seen = syncLogSeen.get(key);
  if (seen && now - seen.ts < 30000 && S.syncLog.includes(seen.entry)) {
    seen.ts = now; seen.count += 1;
    seen.entry.time = new Date().toLocaleTimeString();
    seen.entry.msg = msg + ' (\u00d7' + seen.count + ')';
    renderSyncLog();
    return;
  }
  const entry = { time: new Date().toLocaleTimeString(), msg, kind: kind || 'info' };
  S.syncLog.unshift(entry); if (S.syncLog.length > 60) S.syncLog.pop();
  syncLogSeen.set(key, { ts: now, count: 1, entry });
  if (syncLogSeen.size > 80) { for (const [k, v] of syncLogSeen) { if (now - v.ts >= 30000) syncLogSeen.delete(k); } }
  renderSyncLog();
}
function renderSyncLog() {
  const log = $('#syncLog'); if (!log) return;
  log.textContent = '';
  for (const e of S.syncLog.slice(0, 12)) {
    log.append(h('div', { text: '[' + e.time + '] ' + e.msg }));
  }
  const mega = $('#megaLog'); if (mega) { mega.textContent = ''; for (const e of S.syncLog.slice(0, 20)) mega.append(h('div', { text: '[' + e.time + '] ' + e.msg })); }
}
function defaultProviders() {
  // Owner's choice: no built-in providers — only the owner's own repos.
  return [];
}
async function loadBakedProviders() {
  try {
    const plugins = await fetchJSON('data/mega-repo/plugins.json', 5000);
    const saved = LS.get('providerEnabled', {});
    S.providers = (plugins.plugins || []).map(p => ({
      id: p.id, name: p.name, type: p.type, cost: p.cost, status: p.status,
      enabled: saved[p.id] !== false,
      health: p.requiresApiKey ? 'needs_key' : 'unknown',
      description: p.description || '', source: 'baked', manifest: p
    }));
    if (!S.providers.length) throw new Error('empty plugins.json');
  } catch (e) {
    S.providers = defaultProviders();
    logSync('no built-in providers — owner repos only', 'info');
  }
  renderProviders();
}
function saveProviderEnabled() {
  const m = {}; for (const p of S.providers) m[p.id] = p.enabled;
  LS.set('providerEnabled', m);
}
async function checkHealth(p) {
  const compatibility = window.MoviegharProviderAdapters
    ? window.MoviegharProviderAdapters.classify(p.manifest || {})
    : { supported: false, code: 'adapter-runtime-missing' };
  p.compatibility = compatibility;
  if (!compatibility.supported) { p.health = 'incompatible'; return; }
  if (compatibility.code === 'tmdb-v3' || compatibility.code === 'tmdb-watch-providers') {
    p.health = S.tmdbKey ? 'unknown' : 'needs_key';
    return;
  }
  // Do not use no-cors HEAD here: opaque responses cannot prove a provider is online.
  // A real, user-triggered adapter test is available on each provider card.
  p.health = p.health === 'ok' ? 'ok' : 'unknown';
}
async function testMoviegharProvider(provider) {
  if (!provider || provider.testing) return;
  provider.testing = true;
  renderProviders();
  const adapter = window.MoviegharProviderAdapters;
  let result;
  try {
    if (!adapter) {
      result = { ok: false, code: 'adapter-runtime-missing', message: 'Provider adapter runtime did not load.' };
    } else {
      const selfCheck = typeof adapter.selfTest === 'function' ? adapter.selfTest() : { ok: false, passed: 0, total: 0 };
      if (!selfCheck.ok) {
        const failed = selfCheck.results.filter(item => !item.pass).map(item => item.name);
        result = { ok: false, code: 'adapter-self-test-failed', message: 'Adapter self-test failed (' + selfCheck.passed + '/' + selfCheck.total + '): ' + failed.join(', ') };
      } else {
        result = await adapter.test(provider.manifest || {}, { tmdbKey: S.tmdbKey });
        result.message = 'Adapter self-test passed (' + selfCheck.passed + '/' + selfCheck.total + '). ' + result.message;
      }
    }
  } catch (error) {
    result = { ok: false, code: 'test-error', message: error.message || 'Provider test failed.' };
  }
  provider.testing = false;
  provider.testMessage = result.message;
  provider.health = result.ok ? (result.code === 'feed_ok' || result.code === 'iptv_ok' ? 'ok' : 'metadata_ok') : result.code === 'needs_key' ? 'needs_key' : result.code === 'timeout' || result.code === 'network-error' ? 'unreachable' : result.code === 'empty-playable-feed' || result.code === 'empty-playlist' ? 'empty' : 'incompatible';
  logSync('Provider test — ' + provider.name + ': ' + result.message, result.ok ? 'ok' : 'warn');
  renderProviders();
}
async function syncMegaRepo(live) {
  logSync(t('syncing'), 'info');
  $('#syncPill').textContent = t('syncing');
  let usedLive = false;
  if (live !== false && LIVE_REPO_URL) {
    try {
      const repo = await fetchJSON(LIVE_REPO_URL, 8000);
      const listUrl = (repo.pluginLists || [])[0];
      if (listUrl) {
        const plugins = await fetchJSON(listUrl, 8000);
        if (plugins.plugins && plugins.plugins.length) {
          const saved = LS.get('providerEnabled', {});
          const liveProviders = plugins.plugins.map(p => ({
            id: p.id, name: p.name, type: p.type, cost: p.cost, status: p.status,
            enabled: saved[p.id] !== false,
            health: p.requiresApiKey ? 'needs_key' : 'unknown',
            description: p.description || '', source: 'live', manifest: p
          }));
          // keep custom-repo providers
          const custom = S.providers.filter(p => p.source === 'custom');
          S.providers = [...liveProviders, ...custom];
          usedLive = true;
          logSync(t('syncOk') + ' — ' + liveProviders.length + ' providers', 'ok');
        }
      }
    } catch (e) {
      logSync('live sync failed (' + e.message + ') — keeping saved catalog', 'warn');
    }
  }
  S.syncState = usedLive ? 'live' : 'saved';
  saveProviderEnabled();
  renderProviders(); renderSyncPill();
  // v52: health-check all providers, then render ONCE (was: one render per
  // provider — 554×554 DOM ops with the old repo lists).
  Promise.all(S.providers.map(p => checkHealth(p))).then(() => renderProviders());
  // refresh feed from live source if available (disabled when no live repo)
  if (LIVE_REPO_URL) {
    try {
      const feed = await fetchJSON('https://raw.githubusercontent.com/anxietyovrof-code/cinemaghar/main/sample-repo.json', 8000);
      const list = Array.isArray(feed) ? feed : (feed.movies || feed.items || []); // v74: same shape tolerance as loadBakedCatalog
      const items = list.filter(isRealFilm).map((m, i) => feedItemToTitle(m, i, 'cinemaghar-feed'));
      S.catalog = dedupe(items);
      refreshLibrary();
      if (usedLive) logSync('feed refreshed — ' + S.catalog.length + ' real films', 'ok');
    } catch (e) { /* keep baked feed */ }
  }
  renderSyncPill();
}
function mgCatalogCounts() { /* PROBLEM_FIX_V325: ONE count source everywhere — the actually-loaded catalog, never stale status.json / library incl. adult+custom */
  const c = ((S.catalog && S.catalog.length) ? S.catalog : (S.library || [])).filter(x => !x.adult); /* EPISODE_COUNT_V467: public count excludes 18+ */
  const n = k => c.filter(x => x.kind === k).length;
  return { total: c.length, movies: n('movie'), series: n('series'), natoks: n('natok') };
}
function renderSyncPill() {
  const pill = $('#syncPill'); if (!pill) return;
  if (S.syncState === 'live' || (S.catalog && S.catalog.length)) { pill.textContent = '● ' + t('liveSync') + ' · ' + mgCatalogCounts().total + ' ' + t('allTitles').toLowerCase(); pill.className = 'sync-pill ok'; }
  else { pill.textContent = '● ' + t('savedCatalog') + ' · ' + mgCatalogCounts().total + ' ' + t('allTitles').toLowerCase(); pill.className = 'sync-pill warn'; }
}
/* v52: providers are capped at 30 rendered cards + a search box — the old
   code rendered every provider (554 after the repo lists) with no cap. */
function renderProviders() {
  const wrap = $('#providers'); if (!wrap) return;
  wrap.textContent = '';
  const q = (S.providerQuery || '').toLowerCase();
  const list = S.providers.filter(p => !q || (p.name || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q));
  const shown = list.slice(0, 30);
  for (const p of shown) {
    const card = h('div', { class: 'provider' });
    card.append(h('h3', { text: p.name }));
    card.append(h('p', { text: p.description }));
    const row = h('div', { class: 'row-line' });
    const healthTxt = p.health === 'ok' ? '● Feed checked' : p.health === 'metadata_ok' ? '● API checked' : p.health === 'needs_key' ? '● Needs key' : p.health === 'unreachable' ? '⚠ Network/CORS error' : p.health === 'empty' ? '⚠ No usable entries' : p.health === 'incompatible' ? '✕ Unsupported' : p.enabled ? '● Not tested' : '○ Off';
    const healthTone = p.health === 'ok' || p.health === 'metadata_ok' ? 'ok' : p.health === 'needs_key' || p.health === 'incompatible' || p.health === 'unreachable' || p.health === 'empty' ? 'warn' : p.enabled ? 'ok' : 'off';
    row.append(h('span', { class: 'pill ' + healthTone, text: healthTxt + ' · ' + p.type }));
    const testBtn = h('button', { class: 'btn ghost', type: 'button', text: p.testing ? 'Testing…' : '🧪 Test' });
    testBtn.disabled = !!p.testing;
    testBtn.addEventListener('click', () => testMoviegharProvider(p));
    row.append(testBtn);
    const sw = h('input', { class: 'switch', type: 'checkbox', role: 'switch', 'aria-label': p.name });
    sw.checked = p.enabled;
    sw.disabled = !!(p.compatibility && !p.compatibility.supported);
    if (sw.disabled) sw.title = 'এই Provider-এর জন্য Movieghar-native Adapter নেই; চালু করা যাবে না।';
    sw.addEventListener('change', () => { p.enabled = sw.checked; saveProviderEnabled(); renderProviders(); renderAll(); });
    row.append(sw);
    card.append(row);
    if (p.testMessage) card.append(h('p', { class: 'hint', text: p.testMessage }));
    if (p.compatibility && !p.compatibility.supported) card.append(h('p', { class: 'hint', text: p.compatibility.message }));
    wrap.append(card);
  }
  if (list.length > shown.length) wrap.append(h('p', { class: 'hint', text: t('providersShown').replace('{shown}', String(shown.length)).replace('{total}', String(list.length)) }));
  const mega = $('#megaProviders'); if (mega) { mega.textContent = ''; for (const p of list.slice(0, 30)) mega.append(h('div', { class: 'admin-item' }, h('span', { text: p.name + ' — ' + p.type }), h('span', { class: 'pill ' + (p.enabled ? 'ok' : 'off'), text: p.enabled ? 'On' : 'Off' }))); if (list.length > 30) mega.append(h('div', { class: 'admin-item' }, h('span', { text: '… ' + t('providersShown').replace('{shown}', '30').replace('{total}', String(list.length)) }))); }
  const ms = $('#megaStatus'); if (ms) ms.textContent = t('providersNote') + ' ' + (S.syncState === 'live' ? t('liveSync') : t('savedCatalog')) + '.';
}

/* ---------------- Internet Archive ---------------- */
const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_META = 'https://archive.org/metadata/';
function iaQuery(q, page) {
  const params = new URLSearchParams();
  // v69: 2010–2026 only — user's tightened rule (2026-12-06 13:40: new movies must be 2010+, supersedes the old 2000+ for new content). Same range-filter pattern the 18+ browser already uses. The public IA browser must not surface older films, now that the Archive tab is reachable again.
  params.set('q', q ? 'collection:(feature_films) AND mediatype:(movies) AND year:[2010 TO 2026] AND title:(' + q + ')' : 'collection:(feature_films) AND mediatype:(movies) AND year:[2010 TO 2026]');
  params.set('fl[]', 'identifier'); params.append('fl[]', 'title'); params.append('fl[]', 'year'); params.append('fl[]', 'description'); params.append('fl[]', 'creator');
  params.set('rows', '48'); params.set('page', String(page)); params.set('output', 'json');
  return IA_SEARCH + '?' + params.toString();
}
async function loadIaPage(page, query) {
  if (S.iaLoading || S.iaDone) return;
  S.iaLoading = true;
  try {
    const data = await fetchJSON(iaQuery(query || '', page), 12000);
    const docs = (data.response && data.response.docs) || [];
    S.iaTotal = (data.response && data.response.numFound) || 0;
    const items = docs.map(d => ({
      id: 'ia-' + d.identifier, name: d.title, kind: 'movie',
      genre: '', year: d.year ? parseInt(d.year, 10) : null, language: '',
      description: (d.description || '').slice(0, 500), rating: null,
      videoUrl: '', poster: 'https://archive.org/services/img/' + encodeURIComponent(d.identifier),
      provider: 'archive-org', providerName: 'Internet Archive — Public Domain Films',
      iaId: d.identifier
    }));
    S.iaItems = page === 1 ? items : dedupe([...S.iaItems, ...items]);
    S.iaPage = page;
    if (docs.length < 48 || S.iaItems.length >= S.iaTotal) S.iaDone = true;
    if (S.tab === 'archive') renderArchiveGrid(); else renderGrid();
  } catch (e) {
    logSync('Archive load failed: ' + e.message, 'warn');
  } finally { S.iaLoading = false; }
}
/* ---------------- 18+ folder (separate IA shelf, age-gated) ---------------- */
/* v53: curated starter picks inside the 18+ folder — real IA adult feature
   films, ALL ffprobe-verified ≥720p + faststart (moov at front) + HTTP 206
   on the exact player URL. The v52 seeds are GONE (user order 22:02): two
   had zero playable candidates (format 'MPEG4' dropped by the old filter),
   the other four were 352–486p — all below the user's 720p-minimum rule.
   - Soft Breasts Tayuu (2016) 1920x1080, 71 min
   - RKI-400 (2015) 1280x720, 115 min
   - Pornography / Jan Jakub Kolski (2003) 1710x720, 113 min
   - High Society (2018) 1280x720, 122 min
   - Playboy Playmate Review 2010, 1280x720, 53 min
   - Rocco Goes LIVE With Angela White (2020) 1280x720, 69 min
   - Youth H2: Papii Old Man (2012) 1280x720, 71 min
   IA items are user uploads — license unclear, do not claim public-domain.
   v70 (user order 13:45): 2 more Full HD seeds added, player-pick ffprobe-
   verified 1920x1080 + faststart + HTTP 206 (user approved 5, but the other
   3 — JK Elf trilogy — FAILED re-verification: the player's h264-first sort
   picked IA's 480p derivatives (854x480) over the MPEG4-labelled 1080p
   originals, and two picks were fragments (10m50s clip / 4m29s chapter 1).
   v72: sort fixed (resolution/size before format label — node-simulated on
   all 12 items: the 9 existing seeds' picks are unchanged, the 3 JK Elf
   defaults are now the 1080p originals), so the 3 are added below.
   - Soccer Step-Mom crushes and eats the team (2021) 1920x1080, 17 min
   - The Oedipal Shrinking Man (2016) 1920x1080, 22 min
   - JK Elf's Parallel World Conception Plan 2 (2022) 1920x1080, 29 min
   - JK Elf's Parallel World Conception Plan (2023) 1920x1080, 39 min
   - JK Elf's Parallel World Conception Plan 1 (2021) 1920x1080, 26 min */
/* v166: 18+ HD-ONLY RULE (user order 2026-12-08) — every seed below is
   ffprobe-verified >=720p (1080p/720p). The 3 JK Elf seeds were removed:
   archive.org darkened them (details page 404, downloads 403, metadata
   lists no files) — their cards could never play anything. */
const ADULT_SEED = [
  { iaId: 'soft-breasts-tayuu-moonlit-night-love-trouble', name: 'Soft Breasts Tayuu: Moonlit Night Love Trouble', year: 2016 },
  { iaId: 'rki-400-rookie-x-hobikorekorabo-work-scourge-of-the-evil-sato-airi', name: 'RKI-400: Scourge of the Evil', year: 2015 },
  { iaId: 'pornography-jan-jakub-kolski-2003', name: 'Pornography', year: 2003 },
  { iaId: 'high-society-2018', name: 'High Society', year: 2018 },
  { iaId: 'playmate-review-10', name: 'Playboy Playmate Review 2010', year: 2010 },
  { iaId: 'rocco-goes-live-with-angela-white', name: 'Rocco Goes LIVE With Angela White', year: 2020 },
  { iaId: 'youth-h2-papii-old-man-2012', name: 'Youth H2: Papii Old Man', year: 2012 },
  { iaId: 'soccer-step-mom-crushes-and-eats-the-team', name: 'Soccer Step-Mom crushes and eats the team', year: 2021 },
  { iaId: 'the-oedipal-shrinking-man', name: 'The Oedipal Shrinking Man', year: 2016 },
];
function adultSeedItems() {
  return ADULT_SEED.map(d => ({
    id: 'ia-' + d.iaId, name: d.name, kind: 'movie',
    genre: '', year: d.year, language: '',
    description: '', rating: null,
    videoUrl: '', poster: 'https://archive.org/services/img/' + encodeURIComponent(d.iaId),
    provider: 'archive-org', providerName: 'Internet Archive — 18+',
    iaId: d.iaId, adult: true, seed: true
  }));
}
/* Adult films live ONLY in S.adultItems — never in the library, the home
   feed, search results, hero, watchlist, favorites or history. The shelf
   is Internet Archive adult-tagged feature films (2000–2026), fetched on
   demand like the Archive tab; nothing is bulk-seeded into the feed. */
/* v135: 18+ consent is session-only now (S.adultEntered) — the old
   remembered 'adultOk' key is no longer read or written. */
function adultQuery(q, page) {
  const params = new URLSearchParams();
  const base = 'mediatype:(movies) AND year:[2000 TO 2026] AND subject:(erotica OR pornography)';
  params.set('q', q ? base + ' AND title:(' + q + ')' : base);
  params.set('fl[]', 'identifier'); params.append('fl[]', 'title'); params.append('fl[]', 'year'); params.append('fl[]', 'description'); params.append('fl[]', 'creator');
  params.set('rows', '48'); params.set('page', String(page)); params.set('output', 'json');
  if (!q) params.set('sort[]', 'downloads desc');
  return IA_SEARCH + '?' + params.toString();
}
// v162: feed adult entries (adult: true in feed.json / repo feeds) belong
// to the 18+ folder ONLY — merged into S.adultItems on page 1 (browse and
// search), never into the library grids (visibleLibrary excludes them).
// The live feed currently has 0 adult entries; this is the guard for
// future ones. Search matches the same fields as the main search.
function feedAdultItems(query) {
  const _dead=mgDeadLinkSet();const list = (S.library || []).filter(it => it.adult && !_dead.has(it.youtubeId) && !_dead.has(it.videoUrl)); /* DEAD_LINK_AUTO_RESTORE_V360 */
  // v170/v329 ADULT_NEW_FIRST_V329: browse view — newest 18+ movies
  // FIRST (addedDate desc; same date = later feed entry first, so a
  // just-added title always tops the 18+ tab). Search keeps its path.
  if (!query) return list.map((it, ix) => [it, ix]).sort((x, y) => String(y[0].addedDate || '').localeCompare(String(x[0].addedDate || '')) || y[1] - x[1]).map(x => x[0]);
  const nq = norm(query);
  return list.filter(it => norm(it.name).includes(nq) || norm(it.description || '').includes(nq) || norm(it.genre || '').includes(nq) || norm(it.language || '').includes(nq) || norm(it.industry || '').includes(nq) || norm(String(it.year || '')).includes(nq) || norm((it.cast || []).join(' ')).includes(nq));
}
// v74: generation token + abort controller for the adult shelf — a new
// search/page must SUPERSEDE an in-flight load, not be silently dropped
// by it. The old `if (S.adultLoading || S.adultDone) return` guard meant
// a search typed while a page was loading never ran, and the grid kept
// showing the PREVIOUS title's cards (the v69 tap-test's stale Tayuu
// card right after closing Tayuu). Aborting also frees the connection.
let adultGen = 0; let adultCtl = null; let adultRetryTimer = null;
async function loadAdultPage(page, query, isRetry) {
  // v227 (Item 8): any fresh load cancels a pending auto-retry.
  if (adultRetryTimer) { clearTimeout(adultRetryTimer); adultRetryTimer = null; }
  if (S.adultDone && page !== 1) return; // nothing more to load
  if (S.adultLoading && adultCtl) adultCtl.abort(); // supersede the stale load
  const gen = ++adultGen;
  S.adultLoading = true;
  try {
    const ctl = new AbortController(); adultCtl = ctl;
    const data = await fetchJSON(adultQuery(query || '', page), 12000, ctl.signal);
    if (gen !== adultGen) return; // superseded — a newer search owns the grid now
    const docs = (data.response && data.response.docs) || [];
    S.adultTotal = (data.response && data.response.numFound) || 0;
    const items = docs.map(d => ({
      id: 'ia-' + d.identifier, name: d.title, kind: 'movie',
      genre: '', year: d.year ? parseInt(d.year, 10) : null, language: '',
      description: (d.description || '').slice(0, 500), rating: null,
      videoUrl: '', poster: 'https://archive.org/services/img/' + encodeURIComponent(d.identifier),
      provider: 'archive-org', providerName: 'Internet Archive — 18+',
      iaId: d.identifier, adult: true
    }));
    // v170: feed movies first on browse page 1 (newest first), then seeds;
    // keep seeds out of later browse pages (the same IA item must not
    // appear twice) — search results are unfiltered.
    const seedIds = new Set(ADULT_SEED.map(s => s.iaId));
    const browseItems = query ? items : items.filter(it => !seedIds.has(it.iaId));
    // v53 unlimited: append by IA id (the old name+year dedupe could drop
    // distinct same-name items); done only on a truly empty page, so the
    // folder keeps loading until the whole 1,114-title collection is shown.
    // v66: the IA title search misses the seeds — title:(RKI-400) does not
    // match, and title:(Pornography) buries the exact title under 62
    // others — so a search must always put the matching seeds first
    // (same norm() matching as the main search), deduped by iaId.
    if (page === 1) {
      if (!query) S.adultItems = [...feedAdultItems(''), ...adultSeedItems(), ...browseItems];
      else {
        const nq = norm(query);
        const seedHits = adultSeedItems().filter(s => norm(s.name).includes(nq) || norm(s.iaId).includes(nq));
        const seen = new Set(seedHits.map(s => s.iaId));
        S.adultItems = [...seedHits, ...feedAdultItems(query), ...items.filter(it => !seen.has(it.iaId))];
      }
    } else {
      const seen = new Set(S.adultItems.map(it => it.iaId));
      S.adultItems = [...S.adultItems, ...browseItems.filter(it => !seen.has(it.iaId))];
    }
    S.adultPage = page;
    if (!docs.length) S.adultDone = true;
    if (S.tab === 'adult') renderAdultGrid();
  } catch (e) {
    if (gen !== adultGen) return; // superseded abort — not a real failure
    logSync('Adult shelf load failed: ' + e.message, 'warn');
    // v55: if the IA search itself is unreachable, the folder must still
    // show the verified starter picks instead of coming up empty.
    // v66: on a failed search, still show the matching seeds — a seed must
    // be findable by name even when the IA search itself is unreachable.
    if (page === 1 && !query) { S.adultItems = [...feedAdultItems(''), ...adultSeedItems()]; S.adultPage = 1; if (S.tab === 'adult') renderAdultGrid(); }
    else if (page === 1 && query) { const nq = norm(query); S.adultItems = [...adultSeedItems().filter(s => norm(s.name).includes(nq) || norm(s.iaId).includes(nq)), ...feedAdultItems(query)]; S.adultPage = 1; if (S.tab === 'adult') renderAdultGrid(); }
    // v227 (Item 8): ONE automatic retry after ~15s — only if the user is
    // still on the 18+ tab and no newer load superseded this one. A failed
    // retry does not schedule another (isRetry), so it can never loop.
    if (!isRetry) {
      adultRetryTimer = setTimeout(() => {
        adultRetryTimer = null;
        if (S.tab === 'adult' && gen === adultGen && !S.adultLoading) loadAdultPage(page, query, true);
      }, 15000);
    }
  } finally { if (gen === adultGen) S.adultLoading = false; } // a superseding load owns the flag now
}
/* v55: free adult tube sites as LINK cards inside the age-gated 18+ folder
   only (user order 22:12). Plain links opening in a new tab — these sites'
   videos CANNOT play inside this app's player (only direct video files can),
   so no in-player playback is promised. Never on home/search/hero.
   v106: each card shows the site's official logo (hotlinked — the GitHub
   push connector accepts UTF-8 files only, no binary images, so logos are
   NOT stored in the repo). Logos verified clean text brand marks; the 3
   Hindi cards reuse their parent site's logo. If a logo fails to load the
   gradient + site name stays (see renderAdultSites). */
const ADULT_SITES = [
  { name: 'XNXX', url: 'https://www.xnxx.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/XNXX_logo.png' },
  { name: 'XVideos', url: 'https://www.xvideos.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/60/XVideos_logo.svg' },
  { name: 'Pornhub', url: 'https://www.pornhub.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Pornhub-logo.svg' },
  { name: 'XHamster', url: 'https://xhamster.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/68/XHamster_logo.svg' },
  { name: 'RedTube', url: 'https://www.redtube.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/36/RedTube_logo.svg' },
  { name: 'YouPorn', url: 'https://www.youporn.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/YouPorn_Logo.png' },
  { name: 'SpankBang', url: 'https://spankbang.com', logo: 'https://www.google.com/s2/favicons?domain=spankbang.com&sz=128' },
  { name: 'Eporner', url: 'https://www.eporner.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Eporner_logo.svg' },
  { name: 'Tube8', url: 'https://www.tube8.com', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Tube_8_logo.jpg' },
  { name: 'TNAFlix', url: 'https://www.tnaflix.com', logo: 'https://www.tnaflix.com/assets/img/favicon/tnaflix/apple-icon-180x180.png' },
  { name: 'XVideos Hindi', url: 'https://www.xvideos.com/tags/hindi', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/60/XVideos_logo.svg' },
  { name: 'XNXX Hindi', url: 'https://www.xnxx.com/search/hindi', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/XNXX_logo.png' },
  { name: 'Pornhub Hindi', url: 'https://www.pornhub.com/video/search?search=hindi', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Pornhub-logo.svg' },
  { name: 'Bellesa', url: 'https://www.bellesa.co', logo: 'https://www.google.com/s2/favicons?domain=bellesa.co&sz=128' },
  { name: 'Erika Lust', url: 'https://erikalust.com', logo: 'https://www.google.com/s2/favicons?domain=erikalust.com&sz=128' },
  { name: 'JoyBear', url: 'https://www.joybear.com', logo: 'https://www.google.com/s2/favicons?domain=joybear.com&sz=128' },
  { name: 'Adult Time', url: 'https://www.adulttime.com', logo: 'https://www.google.com/s2/favicons?domain=adulttime.com&sz=128' },
  { name: 'Dorcel', url: 'https://www.dorcel.com', logo: 'https://www.google.com/s2/favicons?domain=dorcel.com&sz=128' },
  { name: 'Fansly', url: 'https://fansly.com', logo: 'https://www.google.com/s2/favicons?domain=fansly.com&sz=128' },
  { name: 'Chaturbate', url: 'https://chaturbate.com', logo: 'https://www.google.com/s2/favicons?domain=chaturbate.com&sz=128' },
  { name: 'SexArt', url: 'https://www.sexart.com', logo: 'https://www.google.com/s2/favicons?domain=sexart.com&sz=128' },
  { name: 'MetArt', url: 'https://www.metart.com', logo: 'https://www.google.com/s2/favicons?domain=metart.com&sz=128' }
];
function renderAdultSites() {
  let sec = $('#adultSites');
  if (!sec) {
    sec = h('section', { id: 'adultSites', class: 'live-linkouts' });
    $('#grid').parentNode.insertBefore(sec, $('#grid'));
  }
  sec.hidden = S.tab !== 'adult';
  sec.textContent = '';
  sec.append(h('h2', { class: 'row-title', text: t('adultSites') }));
  sec.append(h('p', { class: 'hint', text: t('adultSitesNote') }));
  const wrap = h('div', { class: 'grid' });
  for (const s of ADULT_SITES) {
    const a = h('a', { class: 'card linkout-card', href: s.url, target: '_blank', rel: 'noopener' });
    const poster = h('div', { class: 'card-poster' });
    const title = h('span', { class: 'ph-title', text: s.name });
    poster.append(title);
    if (s.logo) {
      // Official logo centred on the gradient; on load failure the img is
      // removed and the gradient + site name stays (onload/onerror attached
      // before src, so a cached instant load cannot slip past the handler).
      const img = h('img', { class: 'site-logo', alt: s.name, loading: 'lazy',
        onload: () => { title.style.display = 'none'; },
        onerror: (e) => { e.target.remove(); },
        src: s.logo });
      poster.append(img);
      if (img.complete && img.naturalWidth > 0) title.style.display = 'none';
    }
    poster.append(h('span', { class: 'yt-badge', text: '↗ ' + t('openSite') }));
    a.append(poster);
    const body = h('div', { class: 'card-body' });
    body.append(h('p', { class: 'card-name', text: s.name }));
    body.append(h('p', { class: 'card-sub', text: s.url.replace('https://', '') }));
    a.append(body);
    wrap.append(a);
  }
  sec.append(wrap);
}
function renderAdultGrid() {
  if (S.tab !== 'adult') return;
  renderAdultSites();
  // v162: feed adult entries join the folder even if the feed loaded AFTER
  // it was opened (browse only — a search keeps its own results).
  // Idempotent by id, so repeated renders never duplicate.
  if (!S.adultQuery) {
    const have = new Set(S.adultItems.map(it => it.id));
    const extra = feedAdultItems('').filter(it => !have.has(it.id));
    if (extra.length) S.adultItems = [...extra, ...adultSeedItems(), ...S.adultItems.filter(it => !it.seed)];
  }
  $('#liveTvNote').hidden = true;
  const grid = $('#grid'); const empty = $('#gridEmpty');
  grid.textContent = '';
  for (const it of S.adultItems) grid.append(cardEl(it));
  empty.hidden = S.adultItems.length > 0;
  $('#gridTitle').textContent = '18+ ' + (S.adultTotal ? '· ' + S.adultTotal.toLocaleString() : '');
  const gs = $('#gridShowAll'); if (gs) gs.style.display = 'none'; // v110: no Show All on 18+
  $('#loadMore').textContent = t('loadMore');
  $('#loadMore').style.display = S.adultDone ? 'none' : '';
  renderSyncPill();
  // v63: warm the seeds' candidates now, while the folder is open — the
  // 2nd/3rd tap is then a cache hit instead of a fresh metadata fetch
  // (see prewarmIaCandidates).
  prewarmIaCandidates(ADULT_SEED.map(s => s.iaId));
}
/* v63: bound any await that must not spin for ever — a Promise.race
   against a wall-clock timeout. Used for the candidate resolve: the v61
   tap-test proved the resolve can hang past 90s once a video has played
   in the session, and nothing in the player can recover from that state
   (no watchdog runs before loadCandidate, no notice ever appears).
   A late resolve still lands in iaCandCache, so a Retry right after is
   then a cache hit and instant. */
/* v63: PRE-WARM the IA candidates for the 18+ seeds while the folder is
   open — a title plays fine when it is the FIRST in a session, but the
   2nd/3rd title's metadata fetch never settles once a video has played
   (the player then spins for ever). The metadata endpoint itself is
   fast (~0.5s from a normal network, verified by curl), so the stall is
   session state after playback, not the server. Warming the cache
   BEFORE any video plays means the 2nd/3rd open is a cache hit — no
   fetch at all, nothing to stall. Fire-and-forget: failures are
   swallowed, the normal resolve still runs on tap. */
const iaCandWarming = new Set();
/* v66: the v63 tap-test proved the 20s race + notice NEVER appear for the
   2nd title in a session — but Promise.race guarantees the resolve settles
   by 20s, so the stall is NOT in the resolve. The open must die BEFORE the
   await settles visibly: a synchronous throw in the pre-await section, or
   a superseding openPlayer (myOpen !== P.openSeq) whose own continuation
   also never surfaces. v66 therefore adds a promise-independent 22s
   fallback timer in openPlayer (armed first, before anything that can
   throw) that forces the notice + working Retry in every stall mode. */
// v74: cap prewarm concurrency at 3 — the old code fired all 12 metadata
// fetches at once (folder open AND every player open), stampeding the
// browser's 6-connections-per-host pool at the exact moment the tapped
// title's own resolve needed a connection. Queued fetches then starved
// past their 12s abort while the playing video held connections too.
// A small queue drains in order; cached ids never re-queue.
let iaPrewarmQueue = []; let iaPrewarmActive = 0; const IA_PREWARM_MAX = 3;
function prewarmIaCandidates(iaIds) {
  if (!iaIds || !iaIds.length) return;
  for (const id of iaIds) {
    if (!id || iaCandCache.has(id) || iaCandWarming.has(id) || iaPrewarmQueue.includes(id)) continue;
    iaPrewarmQueue.push(id);
  }
  pumpPrewarm();
}
function pumpPrewarm() {
  while (iaPrewarmActive < IA_PREWARM_MAX && iaPrewarmQueue.length) {
    const id = iaPrewarmQueue.shift();
    if (iaCandCache.has(id) || iaCandWarming.has(id)) continue;
    iaCandWarming.add(id); iaPrewarmActive++;
    resolveIaCandidates(id).catch(() => {}).finally(() => { iaCandWarming.delete(id); iaPrewarmActive--; pumpPrewarm(); });
  }
}
function withTimeout(promise, ms, label) {
  let id;
  const t = new Promise((_, rej) => { id = setTimeout(() => rej(new Error(label || 'timeout')), ms); });
  return Promise.race([promise, t]).finally(() => clearTimeout(id));
}
/* Resolve the smallest playable MP4 for an IA item (512kb derivative first). */
// v57: cache resolved IA candidates per item for the session — the metadata
// JSON is re-fetched on every tap otherwise, and a slow fetch could time
// out and leave the player with no candidates at all.
/* v74: CURATED FALLBACK for the 9 18+ seeds — the exact file(s) the live
   resolve returns for each seed (same order, labels and URLs: verified by
   ffprobe h264 >=720p + HTTP 206 + faststart, 2026-12-06). This table is
   NOT part of ADULT_SEED (v71/v72 own that) and changes no seed — it only
   carries file names + sizes, so the Quality menu lists the file even
   when the archive.org metadata endpoint is unreachable or starved in
   the browser. Non-seed IA items have no entry and resolve as before. */
const IA_SEED_FILES = {
  "soft-breasts-tayuu-moonlit-night-love-trouble": [
    { label: "1795 MB", url: "https://archive.org/download/soft-breasts-tayuu-moonlit-night-love-trouble/%E3%82%84%E3%82%8F%E3%81%A1%E3%81%A1%E5%A4%AA%E5%A4%AB%EF%BC%9A%E6%9C%88%E5%A4%9C%E3%81%AE%E6%81%8B%E3%82%8F%E3%81%9A%E3%82%89%E3%81%84%20Yawachichidayu%2C%20Moonlit%20Night%20Love%20Trouble.ia.mp4", size: 1882094422 },
    { label: "1795 MB", url: "https://archive.org/download/soft-breasts-tayuu-moonlit-night-love-trouble/%E3%82%84%E3%82%8F%E3%81%A1%E3%81%A1%E5%A4%AA%E5%A4%AB%EF%BC%9A%E6%9C%88%E5%A4%9C%E3%81%AE%E6%81%8B%E3%82%8F%E3%81%9A%E3%82%89%E3%81%84%20Yawachichidayu%2C%20Moonlit%20Night%20Love%20Trouble.mp4", size: 1882094422 },
  ],
  "rki-400-rookie-x-hobikorekorabo-work-scourge-of-the-evil-sato-airi": [
    { label: "1526 MB", url: "https://archive.org/download/rki-400-rookie-x-hobikorekorabo-work-scourge-of-the-evil-sato-airi/RKI-400%C2%A0ROOKIE%20%C3%97%20Hobikorekorabo%20Work%20SCOURGE%20OF%20THE%20EVIL%20Sato%20Airi.mp4", size: 1599611876 },
  ],
  "pornography-jan-jakub-kolski-2003": [
    { label: "1165 MB", url: "https://archive.org/download/pornography-jan-jakub-kolski-2003/Pornography%20-%20Jan%20Jakub%20Kolski%20-2003.mp4", size: 1221863370 },
  ],
  "high-society-2018": [
    { label: "720p · 1023 MB", url: "https://archive.org/download/high-society-2018/High%20Society%20(2018)%20720p.ia.mp4", size: 1072253508 },
    { label: "720p · 1023 MB", url: "https://archive.org/download/high-society-2018/High%20Society%20(2018)%20720p.mp4", size: 1072253508 },
  ],
  "playmate-review-10": [
    { label: "1096 MB", url: "https://archive.org/download/playmate-review-10/PlaymateReview10.ia.mp4", size: 1149622309 },
    { label: "1096 MB", url: "https://archive.org/download/playmate-review-10/PlaymateReview10.mp4", size: 1149622309 },
  ],
  "rocco-goes-live-with-angela-white": [
    { label: "487 MB", url: "https://archive.org/download/rocco-goes-live-with-angela-white/Rocco%2BGoes%2BLIVE%2BWith%2BAngela%2BWhite.mp4", size: 510773006 },
  ],
  "youth-h2-papii-old-man-2012": [
    { label: "691 MB", url: "https://archive.org/download/youth-h2-papii-old-man-2012/Papii%20OldMan.ia.mp4", size: 724861018 },
    { label: "393 MB", url: "https://archive.org/download/youth-h2-papii-old-man-2012/Youth%20H2%20Papii%20Oldman%20(2012).mp4", size: 411876971 },
  ],
  "soccer-step-mom-crushes-and-eats-the-team": [
    { label: "313 MB", url: "https://archive.org/download/soccer-step-mom-crushes-and-eats-the-team/Soccer%20Step%20Mom%20crushes%20and%20eats%20the%20team.mp4", size: 327941541 },
  ],
  "the-oedipal-shrinking-man": [
    { label: "1080p · 489 MB", url: "https://archive.org/download/the-oedipal-shrinking-man/9675701-1080p.mp4", size: 512623256 },
  ],
};
const iaCandCache = new Map();
// v66: in-flight dedupe — the pre-warm and the resolve for the same title
// must share ONE metadata fetch, not race two. (Two parallel fetches for
// the same id cannot corrupt the cache, but they double the work and, on a
// flaky network, one of them can settle late while the other is the one
// the player is waiting on.)
const iaCandInflight = new Map();
// v68: when each in-flight metadata fetch STARTED — a tap must never wait
// on a prewarm fetch that has been hung since the folder opened (the v61/
// v63 stall: the tap shared the hung promise and spun for ever). A fetch
// older than 8s is treated as dead: the tap starts a fresh one.
const iaCandInflightAt = new Map();
// v74: one AbortController per in-flight resolve — the v68 8s rule
// ABANDONED a hung fetch but never aborted it, so the zombie kept
// holding an archive.org connection until its own 12s timer (and the
// tap's 20s race never aborted it either). Abandoning now aborts.
const iaCandCtl = new Map();
// v74: curated fallback for one seed — the file(s) the live resolve
// returns for it (same order, labels and URLs), cached like a real
// resolve, so the caller gets a playable file even when the metadata
// endpoint is unreachable or starved. Null for non-seed items.
function seedFallback(iaId) {
  const fb = IA_SEED_FILES[iaId];
  if (!fb || !fb.length) return null;
  const out = fb.map(f => ({ label: f.label, url: f.url, size: f.size || 0 }));
  iaCandCache.set(iaId, out);
  return out.slice();
}
async function resolveIaCandidates(iaId) {
  const hit = iaCandCache.get(iaId);
  if (hit) return hit.slice();
  const inflight = iaCandInflight.get(iaId);
  if (inflight && Date.now() - (iaCandInflightAt.get(iaId) || 0) < 8000) return inflight.then(a => a.slice());
  if (inflight) { const ctl = iaCandCtl.get(iaId); if (ctl) { try { ctl.abort(); } catch (e) {} iaCandCtl.delete(iaId); } iaCandInflight.delete(iaId); iaCandInflightAt.delete(iaId); } // stale — abort + abandon it
  const p = (async () => {
  // v74: retry the metadata fetch — 3 attempts, a fresh controller each,
  // 5s per attempt + small backoff (~16s worst case, inside the player's
  // 20s race). One aborted fetch used to mean zero candidates and a dead
  // player — and every open/retry re-fired the 11-seed prewarm stampede,
  // so the retry starved exactly like the first try. When the metadata
  // still cannot be fetched, the curated table below guarantees a file.
  let meta = null; let ctl = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    ctl = new AbortController(); iaCandCtl.set(iaId, ctl);
    try { meta = await fetchJSON(IA_META + encodeURIComponent(iaId), 5000, ctl.signal); }
    catch (e) { /* aborted / timed out — retry, or fall back below */ }
    if (meta) break;
    // A newer resolve for this id has taken over (8s rule): stop
    // retrying — it owns the cache now. Return the fallback so this
    // (stale) tap still gets a playable file, not an empty menu.
    if (iaCandInflight.get(iaId) !== p) { const fb = seedFallback(iaId); return fb || []; }
    if (attempt < 2) await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
  }
  if (iaCandCtl.get(iaId) === ctl) iaCandCtl.delete(iaId);
  if (!meta) { const fb = seedFallback(iaId); return fb || []; }
  let files = (meta.files || []).filter(f => {
    // v330 ADULT_PLAY_FIX_V330: IA originals can be .mpeg4 (Ziegfeld
    // Follies) — excluding them left only the 360p derivative as a
    // candidate, so the 720p original never played.
    if (!f.name || !/\.(mp4|mpeg4)$/i.test(f.name)) return false;
    if (/_djvu|_text|_jp2|_scandata|_files\.xml/i.test(f.name)) return false;
    // v53: IA also uses 'MPEG4' (no hyphen) and '512Kb MPEG4' — the old
    // /MPEG-4/ test dropped those files entirely, leaving zero candidates
    // (that is why Hedy Lamarr / Wild Germany never played).
    if (f.format && !/h\.?264|mpeg-?4|avc/i.test(f.format)) return false;
    // v55 (720p rule — nothing below 720p anywhere): drop known sub-720p
    // renditions — the 512kb derivative (~360p) and any file whose name
    // declares a resolution below 720p. Files with unknown resolution stay
    // (IA metadata carries no resolution — the curated seeds are ffprobe-
    // verified ≥720p; the sort below still prefers the best file first).
    if (/512kb/i.test(f.name)) return false;
    const res = (f.name.match(/(\d{3,4})p/i) || [])[1];
    if (res && +res < 720) return false;
    return true;
  });
  // v330: a trailer/teaser/sample must never be the candidate when a
  // full file exists in the same IA item (Josefel item carries both).
  if (files.some(f => !/trailer|teaser|sample/i.test(f.name))) files = files.filter(f => !/trailer|teaser|sample/i.test(f.name));
  if (!files.length) { const fb = seedFallback(iaId); return fb || []; } // v74: metadata arrived but lists no playable file — same fallback
  // v53: highest quality FIRST (was: 512kb/smallest first, so the player
  // defaulted to the worst rendition). Same-item renditions scale with size.
  // v72: resolution/size BEFORE the format label. IA's format labels lie
  // about quality: 'MPEG4' is the 1080p ORIGINAL (h264 codec inside) while
  // 'h.264'/'h.264 IA' labels are often 480p derivatives — the old h.264-
  // first order picked 854x480 derivatives (and 4–10 min fragments) over
  // the 1080p originals (v70 had to skip the JK Elf trilogy for this).
  // The format label is now only a tiebreak when resolution AND size are
  // equal (e.g. Tayuu's two same-size 1795 MB files — h.264 .ia.mp4 first).
  // The player's stall fallback then steps DOWN.
  files.sort((a, b) => {
    const a512 = /512kb/i.test(a.name) ? 1 : 0, b512 = /512kb/i.test(b.name) ? 1 : 0;
    if (a512 !== b512) return a512 - b512;
    const aRes = +(a.name.match(/(\d{3,4})p/i) || [])[1] || 0, bRes = +(b.name.match(/(\d{3,4})p/i) || [])[1] || 0;
    if (aRes !== bRes) return bRes - aRes;
    if ((b.size || 0) !== (a.size || 0)) return (b.size || 0) - (a.size || 0);
    // v330: IA's .ia.mp4 derivative is faststart (moov first) while the
    // same-size original often has moov at the END — on a phone the
    // original sits on Loading… while the derivative starts at once.
    const aIa = /\.ia\.mp4$/i.test(a.name) ? 0 : 1, bIa = /\.ia\.mp4$/i.test(b.name) ? 0 : 1;
    if (aIa !== bIa) return aIa - bIa;
    const aH = /h\.?264/i.test(a.format || '') ? 0 : 1, bH = /h\.?264/i.test(b.format || '') ? 0 : 1;
    return aH - bH;
  });
  const out = files.map(f => {
    const m = f.name.match(/(\d{3,4})p/i);
    const label = /512kb/i.test(f.name) ? '512kb · ' + fmtMB(f.size) : (m ? m[1] + 'p · ' + fmtMB(f.size) : fmtMB(f.size));
    return { label, url: 'https://archive.org/download/' + encodeURIComponent(iaId) + '/' + encodeURIComponent(f.name).replace(/%2F/g, '/'), size: f.size || 0 };
  });
  iaCandCache.set(iaId, out);
  return out.slice();
  })();
  iaCandInflight.set(iaId, p);
  iaCandInflightAt.set(iaId, Date.now());
  try { return await p; } finally { if (iaCandInflight.get(iaId) === p) { iaCandInflight.delete(iaId); iaCandInflightAt.delete(iaId); } }
}
/* v330 ADULT_PLAY_FIX_V330: merge the feed's exact verified file with
   same-stem IA variants already in cache. Variants under 40% of the
   exact file's size are sub-720p derivatives (Josefel .ia.mp4 is 480p,
   Ziegfeld h.264 is 360p) and are never offered — 720p floor holds. */
function mergeExactCandidate(exactUrl, cached) {
  // DOWNLOADABLE_ORIGINAL_V404: same-stem variants only (never another
  // language/cut), smallest first so a phone starts fast; the exact
  // verified file stays as fallback. Sub-40% MP4 derivatives are
  // sub-720p and stay excluded (720p floor); WebM is exempt from the
  // size ratio because VP8/VP9 is far smaller at the same resolution.
  const stem = u => { try { return decodeURIComponent(String(u).split('/').pop() || '').replace(/\.ia\.mp4$/i, '').replace(/\.(mp4|mpeg4|webm)$/i, ''); } catch (e) { return ''; } };
  const exactStem = stem(exactUrl);
  const exactHit = (cached || []).find(c => c.url === exactUrl);
  const out = [{ label: exactHit ? exactHit.label : 'Original', url: exactUrl, size: exactHit ? exactHit.size || 0 : 0 }];
  if (!exactHit || !exactHit.size) return out;
  for (const c of cached || []) {
    if (c.url === exactUrl || stem(c.url) !== exactStem) continue;
    if ((c.size || 0) < exactHit.size * 0.4 && !/\.webm(\?|$)/i.test(c.url)) continue;
    out.push(c);
  }
  out.sort((x, y) => (x.size || Infinity) - (y.size || Infinity));
  return out;
}
async function resolveCandidates(item) {
  if (item.localBlobUrl) return [{ label: 'Local · ' + fmtMB(item.localSize || 0), url: item.localBlobUrl, size: item.localSize || 0 }];
  if (item.youtubeId) return [];
  // v330: the feed's videoUrl is the exact file verified at add time —
  // play THAT first, immediately. The old path ignored it whenever an
  // iaId existed and waited on IA metadata, then sorted candidates
  // largest-first: Josefel played the Portuguese file instead of the
  // English one, Ziegfeld only had its 360p derivative, and every 18+
  // tap sat on Loading… through the metadata fetch (autoplay gesture
  // expired). Cached same-stem variants ride along as stall fallback;
  // metadata warms in the background for the next open.
  if (item.videoUrl && (item.custom || isAllowedVideoUrl(item.videoUrl))) {
    // DOWNLOADABLE_ORIGINAL_V404: Wikimedia 1080p VP9 files are heavy
    // on a phone/BD net and sat on Loading… — start on the real 720p
    // derivative (720p floor kept), 1080p stays in Quality/fallback.
    const wm = item.videoUrl.match(/^(https:\/\/upload\.wikimedia\.org\/.+)\.1080p\.vp9\.webm$/i);
    if (wm) {
      const u720 = wm[1] + '.720p.vp9.webm';
      // Not every Commons file has a 720p derivative (Glass Half/Hero
      // 404) — verify with a 1-byte range fetch (CORS *) first, never
      // hand the player a dead first candidate.
      try {
        const r = await withTimeout(fetch(u720, { headers: { Range: 'bytes=0-0' } }), 2500, 'wm720');
        if (r && (r.status === 206 || r.ok)) return [{ label: '720p', url: u720, size: 0 }, { label: '1080p', url: item.videoUrl, size: 0 }];
      } catch (e) { /* fall through to exact 1080p */ }
      return [{ label: '1080p', url: item.videoUrl, size: 0 }];
    }
    const iaId = item.iaId || iaIdFromUrl(item.videoUrl);
    if (iaId && !iaCandCache.has(iaId)) {
      // PLAYBACK_NO_SPIN_V413 (owner screenshot 2026-12-18: 18+ stuck on
      // gold Loading spinner): NEVER wait on IA metadata before playing
      // the exact verified file — the wait ate the tap gesture, play()
      // was rejected as autoplay, and heavy/moov-at-end IA files then
      // sat on Loading forever. Warm variants in the background only;
      // they join the Quality menu / stall fallback on the next open.
      prewarmIaCandidates([iaId]);
    }
    return mergeExactCandidate(item.videoUrl, iaId ? iaCandCache.get(iaId) : null);
  }
  if (item.iaId) return resolveIaCandidates(item.iaId);
  return [];
}

/* ---------------- rendering ---------------- */
function providerEnabled(id) { const p = S.providers.find(x => x.id === id); return !p || p.enabled; }
let _mgHidCache=null,_mgHidAt=0;
function mgHiddenSet(){const n=Date.now();if(_mgHidCache&&n-_mgHidAt<5000)return _mgHidCache;try{_mgHidCache=new Set(JSON.parse(localStorage.getItem('mgHiddenTitles')||'[]'))}catch(e){_mgHidCache=new Set()}_mgHidAt=n;return _mgHidCache} /* PERF_DEEP_V323 */
/* DEAD_LINK_AUTO_RESTORE_V360 (owner 2026-12-17): confirmed-dead links
   are archived by the free AI in data/ai-report.json deadLinks and
   hidden here (feed + owner cloud titles alike; nothing is ever
   permanently deleted). When the link revives, the free AI removes
   the archive record and the title reappears automatically. */
let _mgDeadSet=new Set();
function mgDeadLinkSet(){return _mgDeadSet}
async function mgLoadDeadLinks(){try{const r=await fetch('data/ai-report.json?v='+Date.now());if(!r.ok)return;const d=await r.json();const entries=(d&&d.deadLinks&&d.deadLinks.entries)||[];const next=new Set();for(const e of entries){if(e.youtubeId)next.add(e.youtubeId);if(e.videoUrl)next.add(e.videoUrl)}const changed=next.size!==_mgDeadSet.size||[...next].some(x=>!_mgDeadSet.has(x));_mgDeadSet=next;if(changed){refreshLibrary();renderAll()}}catch(e){}}
function visibleLibrary() {
  /* v162: 18+ guard — feed entries flagged adult: true NEVER appear in any
     library surface (all tabs' grids, search, Trending, Continue Watching,
     hero, Collections, filter options). They live only in the 18+ folder
     (S.adultItems, see feedAdultItems). */
  const _hid=mgHiddenSet();const _dead=mgDeadLinkSet();return S.library.filter(it => providerEnabled(it.provider) && !_dead.has(it.youtubeId) && !_dead.has(it.videoUrl) && !it.adult && !(Number(it.year) > 0 && Number(it.year) < 2000 && !it.ownerAdded) /* OWNER_ADD_ANYTHING_V338: owner's own adds always surface */ && (it.ownerAdded || (!_hid.has(it.youtubeId) && !_hid.has(it.name)))); /* v319 + OWNER_ANY_SITE_LINK_V405: owner-added always surfaces */
}
/* v277 (user 2026-12-13 22:46): dub purity — tapping Bengali/Hindi/Urdu
   Dubbed must show ONLY that dub, nothing else. The grid already filtered
   exactly, but Trending / Recently Added / Hidden Gems / For You /
   Recently Viewed / Continue / Collections / Hero kept showing unfiltered
   titles above/below it, so the page still looked full of other content.
   Now ANY active search/filter hides every unfiltered section; only the
   filtered grid remains. Discovery rows are Home-only. */
const DUB_LANGS = ['বাংলা ডাবড', 'হিন্দি ডাবড', 'উর্দু ডাবড'];
/* v280 (user 2026-12-13 23:05): Pakistani dramas ALSO live in the Urdu
   Dubbed section ("উর্দুডাব এর ঐখানে পাকিস্তানী ড্রামাও এড করে দিও").
   Their tags stay CORRECT — original Urdu (language 'উর্দু', industry
   'ললিউড', country 'পাকিস্তান'), never relabelled 'উর্দু ডাবড' — the
   section/filter includes them by this predicate. Bengali/Hindi dub
   purity (v277) is unchanged; Urdu section = Urdu-dubbed titles +
   Pakistani drama series, nothing else. */
function isPakistaniDrama(it) { return it.kind === 'series' && it.industry === 'ললিউড' && it.language === 'উর্দু'; }
function langMatches(it, lang) { return it.language === lang || (lang === 'উর্দু ডাবড' && isPakistaniDrama(it)); }
function anyFilterActive() { const f = S.filters; return !!(S.query || f.genre || f.lang || f.industry || f.country || f.year || f.provider || f.studio || f.downloadable || f.aRated); /* MASTER_PLAN_STAGE25_V387 */ /* MASTER_PLAN_STAGE21_V383 */ /* MASTER_PLAN_STAGE17_V379 */ } /* MASTER_PLAN_STAGE9_V371 */
function syncSectionVisibility() {
  const filtering = anyFilterActive();
  const show = (sel, on) => { const el = $(sel); if (el) el.style.display = on ? '' : 'none'; };
  show('#trendingSec', !filtering && (S.tab === 'home' || S.tab === 'movies' || S.tab === 'series' || S.tab === 'cartoon'));
  show('#continueSec', !filtering && S.tab === 'home');
  show('#collectionsSec', !filtering && S.tab === 'home');
  show('#statusStripSec', !filtering && S.tab === 'home');
  for (const id of ['#recentSec', '#latestSeriesSec', '#latestNatokSec', '#downloadSec', '#topRatedSec', '#popularSec', '#aRatedSec', '#docuSec', '#horrorSec', '#comedySec' /* MASTER_PLAN_STAGE30_V392 */, '#animationSec', '#telefilmSec' /* MASTER_PLAN_STAGE29_V391 */, '#gemsSec', '#forYouSec', '#viewedSec']) /* MASTER_PLAN_STAGE28_V390 */ /* MASTER_PLAN_STAGE25_V387 */ show(id, !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE3_V365 */
  show('#genreChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE14_V376 */
  show('#industryChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE15_V377 */
  show('#languageChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE16_V378 */
  show('#countryChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE17_V379 */
  show('#yearChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE18_V380 */
  show('#ratingChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE19_V381 */
  show('#kindChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE20_V382 */
  show('#studioChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE21_V383 */
  show('#actorChipsSec', !filtering && S.tab === 'home'); /* TOP_ACTORS_DEDUP_V399 (owner 2026-12-17: "টপ এক্টর এর ঐখানে শাকিব খান
   দুইবার কেন"): same person appears in feed cast in Bengali AND English
   (শাকিব খান 17 + Shakib Khan 19), so raw counting showed him twice.
   Canonicalise person names (known Bengali<->English aliases, case,
   punctuation, "(অভিনেত্রী)"-style suffixes) and count each person once
   per title, for Top Actors/Directors/Writers chips. Chip tap searches
   the canonical name; cross-script search (v257) still finds both
   spellings, so merged count = titles the tap returns. */
const MG_PERSON_ALIAS={'শাকিব খান':'Shakib Khan','রবি তেজা':'Ravi Teja','কার্তি':'Karthi','অল্লু অর্জুন':'Allu Arjun','বিজয় দেবরকোন্ডা':'Vijay Deverakonda','পবন কল্যাণ':'Pawan Kalyan','জয়ম রবি':'Jayam Ravi','অরবিন্দ স্বামী':'Arvind Swami',"ইলিয়ানা ডি'ক্রুজ":"Ileana D'Cruz",'নন্দমুরি বলকৃষ্ণ':'Nandamuri Balakrishna','প্রসেনজিৎ চট্টোপাধ্যায়':'Prosenjit Chatterjee','অনুপম খের':'Anupam Kher','জয়া আহসান':'Jaya Ahsan','নয়নতারা':'Nayanthara','ধনুষ':'Dhanush','শ্রুতি হাসান':'Shruti Haasan','মনোজ বাজপেয়ী':'Manoj Bajpayee','রাম পথিনেনি':'Ram Pothineni','সিয়াম আহমেদ':'Siam Ahmed','চঞ্চল চৌধুরী':'Chanchal Chowdhury','মিশা সওদাগর':'Misha Sawdagor','অনন্ত জলিল':'Ananta Jalil','সাইমন সাদিক':'Symon Sadik','আদর আজাদ':'Ador Azad','ফজলুর রহমান বাবু':'Fazlur Rahman Babu','তারিক আনাম খান':'Tariq Anam Khan'};
function mgCanonPerson(name){
  let g=String(name||'').trim().replace(/\s*\([^)]*\)\s*$/,'').replace(/\s+/g,' ');
  if(MG_PERSON_ALIAS[g])return MG_PERSON_ALIAS[g];
  return g.replace(/\b\w/g,c=>c.toUpperCase());
}
function mgPersonCounts(libAll,field){
  const counts=new Map();
  for(const it of libAll){
    const raw=Array.isArray(it[field])?it[field]:String(it[field]||'').split(/[,;]/);
    const seen=new Set();
    for(const part of raw){ const g=mgCanonPerson(part); if(g.length>1&&!seen.has(g)){seen.add(g);counts.set(g,(counts.get(g)||0)+1);} }
  }
  return counts;
}
/* MASTER_PLAN_STAGE22_V384 */
  show('#directorChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE23_V385 */
  show('#writerChipsSec', !filtering && S.tab === 'home'); /* MASTER_PLAN_STAGE24_V386 */
  /* LIVE_TV_ONLY_V324 (owner 2026-12-14): Live TV tab = ONLY Live TV
     channels. No hero, filters, Trending/Continue/Collections/discovery
     rows, Providers/Mega Repo or any movie option there (18+ same). */
  const liveOnly = (S.tab === 'livetv' || S.tab === 'adult');
  show('#providersSec', !liveOnly);
  show('#filters', !liveOnly);
  if (liveOnly) { for (const id of ['#hero','#trendingSec','#continueSec','#collectionsSec','#statusStripSec','#recentSec','#latestSeriesSec','#latestNatokSec','#downloadSec','#topRatedSec','#popularSec','#aRatedSec','#telefilmSec','#docuSec','#horrorSec','#comedySec','#animationSec' /* MASTER_PLAN_STAGE30_V392 */,'#gemsSec' /* MASTER_PLAN_STAGE29_V391 */ /* MASTER_PLAN_STAGE28_V390 */ /* MASTER_PLAN_STAGE26_V388 */,'#forYouSec','#viewedSec','#genreChipsSec' /* MASTER_PLAN_STAGE25_V387 */,'#industryChipsSec','#languageChipsSec','#countryChipsSec','#yearChipsSec','#ratingChipsSec','#kindChipsSec','#studioChipsSec','#actorChipsSec','#directorChipsSec','#writerChipsSec']) /* MASTER_PLAN_STAGE24_V386 */ show(id, false); clearInterval(S.heroTimer); return; }
  if (filtering) { const hero = $('#hero'); if (hero) hero.style.display = 'none'; clearInterval(S.heroTimer); }
  else renderHero();
}

/* MASTER_PLAN_STAGE5_V367 (master plan §6/§3 natural-language smart
   search): a plain sentence like "2024 hindi dubbed action movie",
   "বাংলা ডাবড সিরিজ" or "imdb 8+ thriller" is parsed into real
   year/genre/language/kind/industry/rating constraints over the
   verified feed fields; leftover words still run the normal
   title/actor fuzzy search. No cue words = old search untouched. */
function mgSmartParse(raw){
  let s=' '+String(raw||'').toLowerCase()+' ';
  const out={rest:'',year:0,genre:'',lang:'',kind:'',industry:'',country:'',minRating:0,best:false,aRated:false,cues:0}; /* MASTER_PLAN_STAGE25_V387 */
  const take=(re,fn)=>{const m=s.match(re);if(m){fn(m);s=s.replace(re,' ');out.cues++;return true}return false};
  take(/(?:\ba[- ]?rated\b|এ[- ]?রেটেড)/,()=>{out.aRated=true;out.kind=out.kind||'movie'}); /* MASTER_PLAN_STAGE25_V387 */
  take(/(?:imdb|rating|রেটিং)\s*([0-9](?:\.[0-9])?)\+?/,m=>out.minRating=parseFloat(m[1]));
  take(/([0-9](?:\.[0-9])?)\+\s*(?:imdb|rating|রেটিং)/,m=>out.minRating=parseFloat(m[1]));
  take(/\b(20[0-2][0-9])\b/,m=>out.year=+m[1]);
  const langs=[[/বাংলা\s*ডাবড|bengali\s*dubbed|bangla\s*dubbed/,'বাংলা ডাবড'],[/হিন্দি\s*ডাবড|hindi\s*dubbed/,'হিন্দি ডাবড'],[/উর্দু\s*ডাবড|urdu\s*dubbed/,'উর্দু ডাবড']];
  for(const [re,v] of langs) if(take(re,()=>out.lang=v)) break;
  const genres=[[/science\s*fiction|sci-?fi|সাইফাই/,'Sci-Fi'],[/অ্যাকশন|\baction\b/,'Action'],[/কমেডি|\bcomedy\b|\bfunny\b/,'Comedy'],[/থ্রিলার|\bthriller\b/,'Thriller'],[/হরর|ভূতের|\bhorror\b/,'Horror'],[/রোমান্টিক|রোমান্স|\bromance\b|\bromantic\b/,'Romance'],[/অ্যানিমেশন|\banimation\b/,'Animation'],[/অ্যাডভেঞ্চার|\badventure\b/,'Adventure'],[/ক্রাইম|\bcrime\b/,'Crime'],[/মিস্ট্রি|রহস্য|\bmystery\b/,'Mystery'],[/ফ্যামিলি|\bfamily\b/,'Family'],[/ডকুমেন্টারি|\bdocumentary\b/,'Documentary'],[/ফ্যান্টাসি|\bfantasy\b/,'Fantasy'],[/যুদ্ধের|\bwar\b/,'War'],[/ওয়েস্টার্ন|\bwestern\b/,'Western'],[/টেলিফিল্ম|\btelefilm\b/,'Telefilm'],[/ড্রামা|\bdrama\b/,'Drama']];
  for(const [re,v] of genres) if(take(re,()=>out.genre=v)) break;
  if(out.genre==='Telefilm') out.kind='natok';
  const inds=[[/বলিউড|\bbollywood\b/,'বলিউড'],[/হলিউড|\bhollywood\b/,'হলিউড'],[/ঢালিউড|\bdhallywood\b/,'ঢালিউড'],[/টলিউড|\btollywood\b/,'টলিউড'],[/টালিগঞ্জ|কলকাতা|\bkolkata\b/,'টালিগঞ্জ'],[/তুর্কি|\bturkish\b/,'তুর্কি'],[/কোরিয়ান|\bkorean\b/,'কোরিয়ান']];
  for(const [re,v] of inds) if(take(re,()=>out.industry=v)) break;
  take(/পাকিস্তানি|\bpakistani\b/,()=>out.country='পাকিস্তান');
  if(!out.kind){
    if(take(/কার্টুন|\bcartoon\b/,()=>{out.genre=out.genre||'Animation'})){}
    else if(take(/ওয়েব\s*সিরিজ|সিরিজ|\bseries\b|\bserial\b/,()=>out.kind='series')){}
    else if(take(/নাটক|\bnatok\b/,()=>out.kind='natok')){}
    else take(/মুভি|সিনেমা|\bmovies?\b|\bfilms?\b/,()=>out.kind='movie');
  }
  if(/(সেরা|ভালো|\bbest\b|\btop\b)/.test(s)){out.best=true;s=s.replace(/সেরা|ভালো|\bbest\b|\btop\b/g,' ')}
  if(out.kind)s=s.replace(/\b(movies?|films?|series|serial|natok)\b|মুভি|সিনেমা|সিরিজ|নাটক/g,' '); /* MASTER_PLAN_STAGE25_V387: kind cue must not remain as title text */
  s=s.replace(/\b(new|latest|good|please|show|watch|want|the|a|an|of|in|with)\b/g,' ')
     .replace(/নতুন|দেখতে\s*চাই|দেখাও|গুলো|গুলা|এর|একটা|কিছু/g,' ');
  out.rest=s.replace(/\s+/g,' ').trim();
  /* A lone kind word ("movie") or lone year keeps old behaviour unless
     another cue/filler made it a sentence; genre/lang/etc always count. */
  const strong=out.genre||out.lang||out.industry||out.country||out.minRating||out.aRated; /* MASTER_PLAN_STAGE25_V387 */
  if(!strong && !(out.year&&out.kind) && !out.best) return null;
  if(out.best&&!strong&&!out.year&&!out.kind) return null;
  return out;
}
function mgSmartMatch(it,sm){
  if(sm.year&&+it.year!==sm.year)return false;
  if(sm.genre&&!String(it.genre||'').toLowerCase().includes(sm.genre.toLowerCase()))return false;
  if(sm.lang&&!langMatches(it,sm.lang))return false;
  if(sm.kind&&it.kind!==sm.kind)return false;
  if(sm.industry&&it.industry!==sm.industry)return false;
  if(sm.country&&it.country!==sm.country&&!(sm.country==='পাকিস্তান'&&isPakistaniDrama(it)))return false;
  if(sm.minRating&&!(typeof it.rating==='number'&&it.rating>=sm.minRating))return false;
  if(sm.aRated&&!it.aRated)return false; /* MASTER_PLAN_STAGE25_V387 */
  return true;
}

/* STAGE6_MOBILE_PERF_V473: one cached normalized search string per title
   (WeakMap — freed with the title, no memory leak on low-end phones).
   Fields joined with \u0001 so a query can never match across fields. */
const _mgHayCache = new WeakMap();
function mgSearchHay(it) {
  let h = _mgHayCache.get(it);
  if (h === undefined) {
    h = [it.name, it.description, it.genre, it.language, it.industry, it.providerName, it.director, it.writer, String(it.year || ''), (it.cast || []).join(' ')].map(norm).join('\u0001');
    _mgHayCache.set(it, h);
  }
  return h;
}
function filteredItems() {
  let items = visibleLibrary();
  const _smart = S.query ? mgSmartParse(S.query) : null; /* MASTER_PLAN_STAGE5_V367 */
  const q = norm(_smart ? _smart.rest : S.query);
  // v146: search matches more fields — name, description, genre,
  // language, industry, provider, year and cast (actor names, when the
  // entry carries them). A query also searches ACROSS kinds: on the
  // Movies tab a series/natok title used to find nothing, because the
  // tab's kind filter ran even during a search. With a query present
  // the kind filter is skipped, so a search finds movies, natoks and
  // series from any tab. Watchlist/History still search inside their
  // own lists.
  if (q) {
    /* v257: cross-script actor/title search — "শাকিব খান" finds English-only
       cast and "Shakib Khan" finds Bengali-only cast (transliterated fuzzy
       tokens over name+cast+genre), so an actor name returns ALL their
       titles, and a series/anime/character name returns all related. */
    const qt = (typeof voiceTokens === 'function') ? voiceTokens(_smart ? _smart.rest : S.query) : [];
    items = items.filter(it => mgSearchHay(it).includes(q) /* STAGE6_MOBILE_PERF_V473: cached normalized haystack, was 10 norm() calls per title per search */
      || (qt.length && qt.every(tok => hayTokens(it).some(ht => tokenSim(tok, ht) >= 0.85))));
  }
  const f = S.filters;
  if (f.genre) items = items.filter(it => it.genre === f.genre);
  if (f.lang) items = items.filter(it => langMatches(it, f.lang)); /* v280 */
  if (f.industry) items = items.filter(it => it.industry === f.industry);
  if (f.country) items = items.filter(it => it.country === f.country); /* MASTER_PLAN_STAGE17_V379 */
  if (f.year) items = items.filter(it => String(it.year) === f.year);
  if (f.provider) items = items.filter(it => it.provider === f.provider);
  if (f.studio) items = items.filter(it => (it.providerName || '').trim() === f.studio); /* MASTER_PLAN_STAGE21_V383 */
  if (f.downloadable) items = items.filter(it => isDownloadableItem(it)); /* MASTER_PLAN_STAGE9_V371: real file-backed only */
  if (f.aRated) items = items.filter(it => it.aRated && !it.adult); /* MASTER_PLAN_STAGE25_V387: A-rated is normal catalog, never 18+ */
  if (_smart) items = items.filter(it => mgSmartMatch(it, _smart)); /* MASTER_PLAN_STAGE5_V367 */
  if (!q && !(_smart && _smart.kind)) {
    if (S.tab === 'movies') items = items.filter(it => it.kind === 'movie');
    if (S.tab === 'series') items = items.filter(it => it.kind === 'series');
    if (S.tab === 'natok') items = items.filter(it => it.kind === 'natok');
    if (S.tab === 'cartoon') items = items.filter(it => it.genre === 'Animation' && !it.adult);
  }
  if (S.tab === 'watchlist') items = items.filter(it => S.watchlist.has(stableKey(it)) || S.watchlist.has(it.id)); /* v243 */
  if (S.tab === 'history') {
    /* v179: played link-videos from the Player page (cg_played) merge into
       History in cg_history order — the single ordering source. A played
       record whose YouTube video is already a feed title is dropped, so the
       same video never shows twice. */
    S.history = LS.get('history', []); S.played = LS.get('played', []);
    const ids = S.history.slice(); /* v242: history stored newest-first */
    const playedById = new Map(S.played.map(r => [r.id, r]));
    const feedItems = ids.map(id => items.find(x => x.id === id || stableKey(x) === id)).filter(Boolean); /* v243 */
    const feedYt = new Set(feedItems.filter(x => x.youtubeId).map(x => x.youtubeId));
    items = ids.map(id => items.find(x => x.id === id || stableKey(x) === id) || playedById.get(id)).filter(Boolean) /* v243 */
      .filter(it => !(playedById.has(it.id) && it.youtubeId && feedYt.has(it.youtubeId)));
    if (q) items = items.filter(it => !playedById.has(it.id) || norm(it.name || '').includes(q));
  }
  const s = (_smart && (_smart.best || _smart.minRating) && f.sort === 'newest') ? 'rating' : f.sort; /* MASTER_PLAN_STAGE5_V367 */
  items = items.slice();
  if (S.tab === 'history') return items; /* v242: keep watched order */
  if (s === 'rating') items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (s === 'year') items.sort((a, b) => (b.year || 0) - (a.year || 0));
  else if (s === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
  /* v130: 'newest' must order by addition date. Feed items carry addedDate
     ("2026-12-07"), NOT addedAt (numeric, user uploads only) — the old
     comparator read addedAt only, so every feed item scored 0 and the sort
     did nothing. addedDate desc, then addedAt desc, then feed position desc
     (same-day additions, latest first) — same tiebreak as Trending. */
  else if (s === 'newest') { if(!S._idxMap||S._idxFor!==S.library){S._idxMap=new Map(S.library.map((it,i)=>[it,i]));S._idxFor=S.library} const idx=S._idxMap; /* PERF_DEEP_V323 */ items.sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || '') || (b.addedAt || 0) - (a.addedAt || 0) || (idx.get(b) - idx.get(a))); }
  /* v218 (user 2026-12-10 22:25): Home mixes movies + natoks. Natok
     batches used to land as one solid block (same addedDate, adjacent
     feed positions), so the top of Home looked natok-only for a stretch.
     With no query, no active filters and the default 'newest' sort on
     Home, weave natoks evenly through the rest so movies and natoks
     alternate down the page. Other tabs keep their own kind; search,
     filters and other sorts are untouched. */
  if (!q && S.tab === 'home' && s === 'newest' && !f.genre && !f.lang && !f.industry && !f.country && !f.year && !f.provider && !f.studio) /* MASTER_PLAN_STAGE21_V383 */ /* MASTER_PLAN_STAGE17_V379 */ items = interleaveHome(items);
  return items;
}
function interleaveHome(items) {
  /* Evenly space natoks through the rest of the list (movies, series,
     other) — one natok after every (rest.length / natoks.length) items,
     so neither kind ever forms a solid block. Either side empty means
     there is nothing to mix. */
  const natoks = items.filter(it => it.kind === 'natok');
  const rest = items.filter(it => it.kind !== 'natok');
  if (!natoks.length || !rest.length) return items;
  const step = rest.length / natoks.length;
  const out = [];
  let n = 0;
  for (let i = 0; i < rest.length; i++) {
    out.push(rest[i]);
    while (n < natoks.length && (n + 1) * step <= i + 1) { out.push(natoks[n]); n++; }
  }
  while (n < natoks.length) out.push(natoks[n++]);
  return out;
}
/* EPISODE_COUNT_V467: bundle entries (e.g. "Episode 1-6", "Episode 8-30")
   cover many episodes in one video, so counting entries undercounts
   ("1 of 6" for a complete bundle). Count covered episode numbers
   instead; totalEpisodes stays the true series total when known. */
function coveredEpisodes(item) {
  const eps = (item && item.episodes) || [];
  const seen = new Set(); let extra = 0;
  for (const ep of eps) {
    const t = String((ep && ep.title) || '');
    let m = t.match(/(?:episodes?|ep|পর্ব)\s*0*(\d+)\s*[–—-]\s*0*(\d+)/i);
    if (m) { const a = +m[1], b = +m[2]; if (b >= a && b - a < 500) { for (let n = a; n <= b; n++) seen.add(n); continue; } }
    m = t.match(/(?:episodes?|ep|পর্ব)\s*0*(\d+)/i);
    if (m) seen.add(+m[1]); else extra++;
  }
  return seen.size + extra;
}
function episodeCountLabel(item) {
  const covered = coveredEpisodes(item);
  const total = item && item.totalEpisodes;
  if (total && covered < total) return covered + ' of ' + total;
  return String(total && covered >= total ? total : covered);
}
function cardEl(item, opts) {
  const card = h('div', { class: 'card', role: 'button', tabindex: '0', onclick: () => openDetail(item) });
  card.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openDetail(item); } });
  const poster = h('div', { class: 'card-poster' });
  const p = posterFor(item, true); // v293 fast grid thumb
  if (p) {
    const img = h('img', { alt: (item.name || '') + (item.year ? ' (' + item.year + ')' : '') + ' poster', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }); /* MASTER_PLAN_STAGE3_V365 */
    setPosterSrc(img, p, () => { poster.textContent = ''; poster.append(h('span', { class: 'ph-title', text: item.name })); });
    poster.append(img);
  } else poster.append(h('span', { class: 'ph-title', text: item.name }));
  /* v110 badge grammar: year top-left, language/kind strip at the poster's
     bottom — one position per fact, same on every card. 18+ cards are
     untouched (no badge, no strip). */
  const kindLabel = item.kind === 'series' ? t('series') : item.kind === 'natok' ? t('natok') : item.kind === 'other' ? t('other') : t('movies');
  if (!item.adult && item.year) poster.append(h('span', { class: 'card-badge', text: String(item.year) }));
  if (item.adult) poster.append(h('span', { class: 'adult-badge', text: '18+' }));
  if (item.rating && item.rating >= 6.5) poster.append(h('span', { class: 'card-rating imdb-rating-badge' /* PROBLEM_FIX_V325: no low-rating badge on poster (detail still shows true rating) */, title: 'IMDb rating', 'aria-label': 'IMDb rating ' + item.rating.toFixed(1), text: 'IMDb ★ ' + item.rating.toFixed(1) })); /* v291: poster IMDb badge — rating only when verified/stamped, never guessed */
  if (item.aRated) poster.append(h('span', { class: 'arated-badge' + ((item.rating && item.rating >= 6.5) ? ' arated-below' : ''), text: 'A rated' }));
  if (!item.adult && isDownloadableItem(item)) poster.append(h('span', { class: 'dl-badge', text: '⬇ Download' })); /* DOWNLOAD_QUALITY_V321: clear downloadable badge */
  if (!item.adult) {
    const stripText = [labelEn(item.language || ''), kindLabel].filter(Boolean).join(' · ');
    if (stripText) poster.append(h('span', { class: 'card-strip', text: stripText }));
  }
  const prog = S.progress[item.id] || (item.youtubeId ? S.progress['yt:' + item.youtubeId] : null) || (item.episodes && item.episodes.length ? (() => { for (let i = item.episodes.length - 1; i >= 0; i--) { const ep = item.episodes[i]; const r = (ep && ep.youtubeId && S.progress['yt:' + ep.youtubeId]) || S.progress[item.id + ':' + i]; if (r) return r; } return null; })() : null); /* PREMIUM_BEAUTY2_V485 */
  if (prog && prog.frac > 0.02 && prog.frac < 0.95) {
    const bar = h('div', { class: 'card-progress' }); bar.append(h('i', {})); bar.firstChild.style.width = Math.round(prog.frac * 100) + '%';
    poster.append(bar);
    poster.append(h('span', { class: 'continue-badge', text: t('resumeFrom') + ' · ' + fmtTime(prog.t) + (prog.d > prog.t ? ' · −' + fmtTime(prog.d - prog.t) : '') })); /* PREMIUM_BEAUTY2_V485 remaining time */
  }
  card.append(poster);
  const body = h('div', { class: 'card-body' });
  body.append(h('p', { class: 'card-name', text: item.name }));
  body.append(h('p', { class: 'card-sub', text: [item.year || '', item.genre || '', labelEn(item.language || ''), item.episodes && item.episodes.length ? episodeCountLabel(item) + ' ' + t('episodes') : ''].filter(Boolean).join(' · ') || ' ' })); /* v135: series cards show the episode count */
  card.append(body);
  if (!item.adult) {
    const acts = h('div', { class: 'card-actions' });
    const wBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('watchlist'), text: (S.watchlist.has(stableKey(item)) || S.watchlist.has(item.id)) ? '✓' : '+' });
    wBtn.addEventListener('click', ev => { ev.stopPropagation(); toggleWatchlist(item); wBtn.textContent = (S.watchlist.has(stableKey(item)) || S.watchlist.has(item.id)) ? '✓' : '+'; });
    const fBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('favorite'), text: (S.favorites.has(stableKey(item)) || S.favorites.has(item.id)) ? '♥' : '♡' });
    fBtn.addEventListener('click', ev => { ev.stopPropagation(); toggleFavorite(item); fBtn.textContent = (S.favorites.has(stableKey(item)) || S.favorites.has(item.id)) ? '♥' : '♡'; });
    acts.append(wBtn, fBtn);
    if (opts && opts.history) {
      /* v139: per-item delete on History cards — removes only this title
         from local history. stopPropagation so the tap never opens the
         title; keydown is stopped too so Enter/Space on the × does not
         trigger the card's openDetail handler. No confirm for one item. */
      const dBtn = h('button', { class: 'icon-btn hist-del', type: 'button', 'aria-label': t('removeFromHistory'), text: '✕' });
      dBtn.addEventListener('click', ev => { ev.stopPropagation(); S.history = S.history.filter(x => x !== item.id && x !== stableKey(item)); /* v243 */ LS.set('history', S.history); S.played = S.played.filter(x => x.id !== item.id); LS.set('played', S.played); renderGrid(); });
      dBtn.addEventListener('keydown', ev => ev.stopPropagation());
      acts.append(dBtn);
    }
    if (opts && opts.continue) {
      /* v158: per-item remove on Continue Watching cards — deletes only
         this title's saved progress (see clearProgress). stopPropagation
         so the tap never opens the title; keydown is stopped too so
         Enter/Space on the × does not trigger the card's openDetail
         handler. No confirm for one item. */
      const dBtn = h('button', { class: 'icon-btn hist-del', type: 'button', 'aria-label': t('removeFromContinue'), text: '✕' });
      dBtn.addEventListener('click', ev => { ev.stopPropagation(); clearProgress(item); renderContinue(); renderGrid(); });
      dBtn.addEventListener('keydown', ev => ev.stopPropagation());
      acts.append(dBtn);
    }
    card.append(acts);
  }
  return card;
}
function renderGrid() {
  // v146: search works on the Live TV tab too — with a query, show the
  // library search results instead of the channel list (clearing the
  // query brings the channels back). Before this, typing on Live TV
  // did nothing at all.
  if (S.tab === 'livetv') { renderLiveTv(); return; } /* LIVE_TV_ONLY_V324: search on Live TV filters channels, never movies */
  $('#liveTvNote').hidden = true;
  const ll = $('#liveLinkouts'); if (ll) ll.hidden = true;
  const grid = $('#grid'); const empty = $('#gridEmpty');
  const items = filteredItems();
  grid.textContent = '';
  const shown = items.slice(0, S.gridShown);
  const _frag = document.createDocumentFragment(); /* STAGE6_MOBILE_PERF_V473: one DOM insert, not 24+ reflows */
  for (const it of shown) _frag.append(cardEl(it, { history: S.tab === 'history' }));
  grid.append(_frag);
  let iaShown = [];
  if (S.query && S.iaQuery === S.query && S.iaItems.length) {
    const localIds = new Set(shown.map(x => x.id));
    iaShown = S.iaItems.filter(x => !localIds.has(x.id)).slice(0, 24);
    if (iaShown.length) {
      grid.append(h('h3', { text: t('archive') + ' — ' + t('searching').replace('…', ''), style: 'grid-column:1/-1;margin:.6rem 0 0' }));
      for (const it of iaShown) grid.append(cardEl(it));
    }
  }
  empty.hidden = items.length > 0 || iaShown.length > 0;
  /* STAGE6_PLAYER_UI_V458: search with no match says "nothing found", not the empty-library repository hint. */
  /* BUGFIX_ROUND2_V492: Watchlist/History empty state used to say "add a
     repository" — wrong hint for those tabs. */
  if (!empty.hidden) empty.textContent = S.query ? t('noResults')
    : S.tab === 'watchlist' ? 'Watchlist খালি — কোনো কার্ডের + চাপ দিয়ে যোগ করুন। / Your watchlist is empty — tap + on any card to add it.'
    : S.tab === 'history' ? 'History খালি — কিছু দেখলেই এখানে আসবে। / Nothing watched yet — titles you play will appear here.'
    : t('emptyLibrary');
  { const rl = document.getElementById('resultsLive'); if (rl) rl.textContent = items.length + ' titles'; } /* MASTER_PLAN_STAGE3_V365 */
  $('#loadMore').textContent = t('loadMore');
  $('#loadMore').style.display = items.length > S.gridShown ? '' : 'none';
  $('#gridTitle').textContent = S.filters.aRated ? 'A-Rated Movies · ' + items.length : /* MASTER_PLAN_STAGE25_V387 */ (S.filters.lang && S.tab !== 'watchlist' && S.tab !== 'history') ? (S.filters.lang === 'উর্দু ডাবড' ? 'Urdu Dubbed + Pakistani Drama' : labelEn(S.filters.lang)) + ' · ' + items.length : /* v280 */ S.tab === 'watchlist' ? t('watchlist') : S.tab === 'history' ? t('history') : S.tab === 'movies' ? t('movies') : S.tab === 'series' ? t('series') : S.tab === 'natok' ? t('natok') : S.tab === 'cartoon' ? t('cartoon') : t('allTitles'); /* v277 dub page named + true count */
  // v148: while searching, hide the Home-only sections (Trending, Continue,
  // Collections) — they render unfiltered content, so during a search the
  // page looked like search did nothing. The filtered grid below is the
  // search result; clearing the query brings the sections back.
  syncSectionVisibility(); /* v277: search OR any filter hides unfiltered sections (dub purity) */
  const gs = $('#gridShowAll'); if (gs) gs.style.display = ''; // v110: grid has a Show All pill
  const ch = $('#clearHistoryBtn'); if (ch) ch.style.display = (S.tab === 'history' && S.history.length) ? '' : 'none'; // v139: Clear History only on the History tab, only when history is non-empty
}
function renderContinue() {
  if (S.tab !== 'home') return; /* LIVE_TV_ONLY_V324 */
  /* v179: re-read progress + played fresh (the Player page writes them
     while this page sits in the back-stack) and merge played link-videos
     whose progress is mid-way. A played record duplicating a feed title's
     YouTube video is dropped. */
  S.progress = LS.get('progress', {}); S.played = LS.get('played', []);
  const sec = $('#continueSec'); const row = $('#continueRow');
  let _kidsCw = false; try { _kidsCw = !!(JSON.parse(localStorage.getItem('mgRoadmapV310') || '{}').kids); } catch (e) {}
  const _progOf = it => S.progress[it.id] || (it.youtubeId ? S.progress['yt:' + it.youtubeId] : null) || (it.episodes && it.episodes.length ? (() => { for (let i = it.episodes.length - 1; i >= 0; i--) { const ep = it.episodes[i]; const r = (ep && ep.youtubeId && S.progress['yt:' + ep.youtubeId]) || S.progress[it.id + ':' + i]; if (r) return r; } return null; })() : null); /* PREMIUM_BEAUTY2_V485 */
  const _histRank = new Map((S.history || []).map((k, i) => [k, i]));
  const items = visibleLibrary().filter(it => { if (it.adult || (_kidsCw && it.aRated)) return false; const p = _progOf(it); return p && p.frac > 0.02 && p.frac < 0.95; })
    .sort((a, b) => ((_progOf(b) || {}).at || 0) - ((_progOf(a) || {}).at || 0) || ((_histRank.get(stableKey(a)) ?? _histRank.get(a.id) ?? 999) - (_histRank.get(stableKey(b)) ?? _histRank.get(b.id) ?? 999)));
  const feedYt = new Set(items.filter(x => x.youtubeId).map(x => x.youtubeId));
  const playedCw = S.played.filter(r => { if (r.adult || (_kidsCw && r.aRated)) return false; const p = S.progress[r.id] || (r.youtubeId ? S.progress['yt:' + r.youtubeId] : null); return p && p.frac > 0.02 && p.frac < 0.95 && !(r.youtubeId && feedYt.has(r.youtubeId)); });
  const all = items.concat(playedCw);
  sec.hidden = !all.length;
  row.textContent = '';
  for (const it of all.slice(0, 12)) row.append(cardEl(it, { continue: true }));
}
/* Trending (2026-12-07, user): newest additions only — entries added in the
   last 2 days (addedDate today or yesterday), newest first, rolling forever.
   addedDate is stamped by the movie hunt on every new title (YYYY-MM-DD).
   (Named addedDate, not addedAt: addedAt already means a numeric
   Date.now() timestamp on user uploads, used by the 'newest' sort.)
   Feed order breaks ties (later in the feed = newer). If the window is ever
   empty (no hunt ran for 2 days), fall back to the newest 20 by feed order
   so Trending is never empty. */
function renderTrending() {
  if (!(S.tab === 'home' || S.tab === 'movies' || S.tab === 'series' || S.tab === 'cartoon')) return; /* LIVE_TV_ONLY_V324 */
  const row = $('#trendingRow'); row.textContent = '';
  const lib = visibleLibrary();
  const fmt = dt => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  const now = new Date();
  const todayStr = fmt(now);
  const y = new Date(now); y.setDate(y.getDate() - 1);
  const yestStr = fmt(y);
  const idx = new Map(lib.map((it, i) => [it, i]));
  const _recentIds = new Set(lib.filter(it => it.addedDate).sort((a, b) => String(b.addedDate).localeCompare(String(a.addedDate)) || (b.addedAt || 0) - (a.addedAt || 0) || (idx.get(b) - idx.get(a))).slice(0, 24).map(it => it.id)); /* RECENTLY_ALL_NEW_V358 */
  let items = lib.filter(it => it.kind === 'movie' && Number(it.year) >= 2010 && (it.addedDate === todayStr || it.addedDate === yestStr) && !_recentIds.has(it.id)) /* v319: Trending = newly added AND modern; v358: Recently Added keeps the newest 24 first */
    .sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || '') || (b.addedAt || 0) - (a.addedAt || 0) || (idx.get(b) - idx.get(a)));
  if (!items.length) items = lib.filter(it => it.kind === 'movie' && Number(it.year) >= 2010 && it.addedDate && !_recentIds.has(it.id)).sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || '') || (b.addedAt || 0) - (a.addedAt || 0) || (idx.get(b) - idx.get(a))).slice(0, 20);
  S._homeSeen = new Set(items.slice(0, 12).map(it => it.id)); /* PROBLEM_FIX_V325: home rows never repeat a title */
  for (const it of items.slice(0, 12)) row.append(cardEl(it)); /* PERF_NO_HANG_V322 */
}

/* v110 (2026-12-07, user): Collections — themed text-led rows derived from
   the live feed (emoji + English industry/language name + live count).
   Clicking one clears the other filters, applies that collection's filter
   and opens the Movies tab. Counts are computed at render time, so they
   are always true. Home tab only.
   Studio rail SKIPPED: every baked feed item loads with provider id
   'cinemaghar-feed' (feedItemToTitle), so providerName chips cannot
   filter through the existing provider filter — and adding a new filter
   dimension was out of scope. No fake or non-working chips. */
const COLLECTIONS = [
  { emoji: '🇧🇩', key: 'industry', value: 'ঢালিউড' },
  { emoji: '🇮🇳', key: 'industry', value: 'বলিউড' },
  { emoji: '⭐', key: 'industry', value: 'হলিউড' },
  /* v133 (user): "Bengali" is Kolkata movies ONLY — industry 'টালিগঞ্জ'.
     It used to filter language 'বাংলা', which mixed Bangladeshi (Dhallywood)
     and Kolkata films. 'টলিউড' is Telugu, NOT Kolkata (all 149 titles are
     Telugu films dubbed into Hindi/Bengali), so it is NOT included. */
  { emoji: '🎬', key: 'industry', value: 'টালিগঞ্জ', name: 'Bengali', nameBn: 'বাংলা' },
  /* RESTORE_DUB_COLLECTIONS_V402 (owner correction 2026-12-17): only the
     TOP dub writing/chips were to go — the Collections tiles below stay.
     Hindi/Bengali/Urdu dub collections restored here (all kinds; Urdu
     includes Pakistani drama, v280). Top Languages chips still exclude
     dubs (DUB_SEARCH_CHIPS_V394) and mgDubBar shows under search only. */
  { emoji: '🎥', key: 'lang', value: 'হিন্দি ডাবড', kind: 'all' },
  { emoji: '🎭', key: 'lang', value: 'বাংলা ডাবড', kind: 'all' },
  { emoji: '🌙', key: 'lang', value: 'উর্দু ডাবড', kind: 'all', name: 'Urdu Dubbed + Pakistani Drama', nameBn: 'উর্দু ডাব + পাকিস্তানি ড্রামা' },
  /* v132 (user): Turkish Series — Turkish Bengali-dubbed series, industry
     'তুর্কি'. Opens the Series tab (kind 'series'), not Movies. The option
     hides itself until Turkish series exist in the feed (zero-count rule). */
  { emoji: '🇹🇷', key: 'industry', value: 'তুর্কি', kind: 'series', name: 'Turkish Series', nameBn: 'তুর্কি সিরিজ' },
];
function renderCollections() {
  if (S.tab !== 'home') return; /* LIVE_TV_ONLY_V324 */
  const sec = $('#collectionsSec'); if (!sec) return;
  const lib = visibleLibrary();
  const list = $('#collectionsList'); list.textContent = '';
  let shown = 0;
  for (const c of COLLECTIONS) {
    const kind = c.kind || 'movie';
    const n = lib.filter(it => (kind === 'all' || it.kind === kind) && (c.key === 'lang' ? langMatches(it, c.value) : it.industry === c.value)).length; /* v277+v280 */
    if (!n) continue;
    shown++;
    const b = h('button', { type: 'button', class: 'collection' + (c.kind === 'series' ? ' collection-series' : '') }); /* v134: series collections get the full-width marquee tile */
    b.append(h('span', { class: 'c-emoji', text: c.emoji }));
    /* v132: a named collection (Turkish Series) shows its own name —
       English name, or the Bengali name when the site language is Bengali.
       Unnamed collections keep the existing labelEn(value) behaviour. */
    const nm = c.name ? (S.settings.lang === 'bn' && c.nameBn ? c.nameBn : c.name) : labelEn(c.value);
    b.append(h('span', { class: 'c-name', text: nm }));
    b.append(h('span', { class: 'c-count', text: n + ' ' + t('titles') }));
    b.append(h('span', { class: 'c-go', text: '›' }));
    b.addEventListener('click', () => {
      Object.assign(S.filters, { genre: '', lang: '', industry: '', country: '', year: '', provider: '', studio: '' }); /* MASTER_PLAN_STAGE21_V383 */ /* MASTER_PLAN_STAGE17_V379 */
      S.filters[c.key] = c.value;
      const si = $('#searchInput'); if (si) si.value = '';
      S.query = '';
      for (const [sel, k] of [['#filterGenre', 'genre'], ['#filterLang', 'lang'], ['#filterIndustry', 'industry'], ['#filterCountry', 'country'], ['#filterYear', 'year'], ['#filterProvider', 'provider'], ['#filterStudio', 'studio'], ['#filterSort', 'sort']]) { /* MASTER_PLAN_STAGE21_V383 */
        const el = $(sel); if (el) el.value = S.filters[k] || '';
      }
      setTab(c.kind === 'series' ? 'series' : c.kind === 'all' ? 'home' : 'movies'); /* v277 dub all-kinds */
    });
    list.append(b);
  }
  sec.hidden = shown === 0;
}
/* v75 (2026-12-06): the Industry + Language filter options are DATA values
   from feed.json (Bengali: ঢালিউড, বলিউড, বাংলা ডাবড ...), NOT i18n keys —
   v72's i18n pass covered UI strings only and missed them (user screenshots
   2026-12-06 14:03). Display them in English in EVERY locale; the underlying
   filter VALUE stays the raw feed value so filtering still keys on it.
   Covers every distinct industry + language value in the live feed (281
   entries, enumerated 2026-12-06). Unknown future values fall back to raw
   (never a blank). Same map is used for the language shown on cards, in the
   hero line and in the detail view, so no Bengali language label remains in
   the language/industry areas. */
const DATA_LABEL_EN = {
  /* industry */
  'ঢালিউড': 'Dhallywood', 'বলিউড': 'Bollywood', 'টলিউড': 'Tollywood',
  'কলিউড': 'Kollywood', 'মলিউড': 'Mollywood', 'ললিউড': 'Lollywood',
  'কন্নড়': 'Kannada', 'মারাঠি': 'Marathi', 'টালিগঞ্জ': 'Tollygunge',
  'হলিউড': 'Hollywood', 'ওড়িয়া': 'Odia', 'কোরিয়ান': 'Korean', 'তামিল': 'Tamil', /* v135: was missing — Hollywood showed in Bengali */
  'চীনা': 'Chinese', 'তুর্কি': 'Turkish', /* v132: Turkish Series collection */
  /* language */
  'বাংলা': 'Bengali', 'বাংলা ডাবড': 'Bengali Dubbed',
  'হিন্দি': 'Hindi', 'হিন্দি ডাবড': 'Hindi Dubbed',
  'ইংরেজি': 'English', 'উর্দু': 'Urdu', 'জাপানি': 'Japanese',
  'পোলিশ': 'Polish', 'ফিনিশ': 'Finnish', 'ডাচ': 'Dutch', 'ফরাসি': 'French', /* v135 */
  'উর্দু ডাবড': 'Urdu Dubbed', 'নেপালি': 'Nepali', 'মালায়ালাম': 'Malayalam', 'মালয়ালম': 'Malayalam', 'স্প্যানিশ': 'Spanish', 'ইতালীয়': 'Italian', 'ভোজপুরি ডাবড': 'Bhojpuri Dubbed', 'চেক': 'Czech', 'আইসল্যান্ডীয়': 'Icelandic', 'তেলুগু': 'Telugu', 'চীন': 'China', 'ইতালি': 'Italy', 'হংকং': 'Hong Kong', 'স্যান্ডালউড': 'Sandalwood', 'মেক্সিকো': 'Mexico', 'কানাডা': 'Canada', 'চেক প্রজাতন্ত্র': 'Czech Republic', 'আইসল্যান্ড': 'Iceland', /* v242 */
  /* country (MASTER_PLAN_STAGE17_V379) */
  'বাংলাদেশ': 'Bangladesh', 'ভারত': 'India', 'আমেরিকা': 'USA', 'যুক্তরাষ্ট্র': 'USA',
  'পাকিস্তান': 'Pakistan', 'তুরস্ক': 'Turkey', 'জাপান': 'Japan', 'যুক্তরাজ্য': 'United Kingdom',
  'নেদারল্যান্ডস': 'Netherlands', 'নেপাল': 'Nepal', 'অস্ট্রেলিয়া': 'Australia',
  'কোরিয়া': 'Korea', 'দক্ষিণ কোরিয়া': 'South Korea', 'ফ্রান্স': 'France',
  'দক্ষিণ আফ্রিকা': 'South Africa', 'স্পেন': 'Spain', 'জার্মানি': 'Germany', 'থাইল্যান্ড': 'Thailand'
};
const labelEn = v => DATA_LABEL_EN[v] || v;
function buildFilterOptions() {
  const lib = visibleLibrary();
  const genres = [...new Set(lib.map(x => x.genre).filter(Boolean))].sort();
  const langs = [...new Set(lib.map(x => x.language).filter(Boolean))].sort();
  const industries = [...new Set(lib.map(x => x.industry).filter(Boolean))].sort();
  const countries = [...new Set(lib.map(x => x.country).filter(Boolean))].sort(); /* MASTER_PLAN_STAGE17_V379 */
  const years = [...new Set(lib.map(x => x.year).filter(Boolean))].sort((a, b) => b - a);
  const fill = (sel, list, allLabel, labelFn) => {
    const el = $(sel); const cur = el.value;
    el.textContent = '';
    el.append(h('option', { value: '', text: allLabel }));
    for (const v of list) el.append(h('option', { value: String(v), text: labelFn ? labelFn(String(v)) : String(v) }));
    el.value = list.map(String).includes(cur) || cur === '' ? cur : ''; /* v242: years are numbers, el.value is string */
  };
  // v123 (user): filter labels are clean words — the "— X —" dashes looked
  // cheap and the user hated them. Same six selects, same options/handlers.
  fill('#filterGenre', genres, 'Genre');
  fill('#filterLang', langs, 'Language', labelEn);
  fill('#filterIndustry', industries, 'Industry', labelEn);
  fill('#filterCountry', countries, 'Country', labelEn); /* MASTER_PLAN_STAGE17_V379 */
  fill('#filterYear', years, 'Year');
  const _studioCounts = new Map(); for (const x of lib) { const g = (x.providerName || '').trim(); if (g) _studioCounts.set(g, (_studioCounts.get(g) || 0) + 1); } /* MASTER_PLAN_STAGE21_V383 */
  fill('#filterStudio', [..._studioCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60).map(e => e[0]), 'Studio', v => v.replace(/\s*\(Official\)\s*$/, '')); /* MASTER_PLAN_STAGE21_V383 */
  const provSel = $('#filterProvider'); const provCur = provSel.value;
  provSel.textContent = ''; provSel.append(h('option', { value: '', text: 'Provider' }));
  for (const p of S.providers) if (p.enabled) provSel.append(h('option', { value: p.id, text: p.name }));
  provSel.value = provCur || '';
  /* BUGFIX_ROUND2_V492: dead filter with only the placeholder option */
  provSel.style.display = provSel.options.length < 2 ? 'none' : '';
}

/* hero */
function heroItems() {
  /* v136 (user 2026-12-07 07:14 + 21:41): new movies must enter the hero as
     they arrive. The old code took the first 5 with posters in RAW FEED
     ORDER, and hunts append at the END — so the hero showed the OLDEST 5
     and new movies never reached it. Same 'newest' logic as the grid's
     sort (addedDate desc, then addedAt desc, then feed position desc),
     movies only, posters only, max 5. Hero stays Movies-tab-only. */
  const lib = visibleLibrary();
  const idx = new Map(lib.map((it, i) => [it, i]));
  return lib.filter(it => it.kind === 'movie' && posterFor(it))
    .sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || '') || (b.addedAt || 0) - (a.addedAt || 0) || (idx.get(b) - idx.get(a)))
    .slice(0, 5);
}
function renderHero() {
  const items = heroItems();
  const hero = $('#hero');
  // v67 (hero rule, user 2026-12-06 13:07): the featured hero carousel shows ONLY on the Movies tab — never on Home or any other tab.
  if (!items.length || !S.settings.hero || S.tab !== 'movies' || anyFilterActive()) { hero.style.display = 'none'; return; } /* v277 */
  hero.style.display = '';
  const it = items[S.heroIdx % items.length];
  const img = $('#heroImg');
  img.style.visibility = '';
  setPosterSrc(img, posterFor(it) || '', () => { img.style.visibility = 'hidden'; });
  img.alt = it.name;
  $('#heroKicker').textContent = (it.providerName || '') + ((it.rating && it.rating >= 6.5) ? ' · IMDb ★ ' + it.rating.toFixed(1) : '');
  $('#heroTitle').textContent = it.name;
  $('#heroMeta').textContent = [it.year || '', it.genre || '', labelEn(it.language || ''), it.kind === 'series' ? t('series') : it.kind === 'natok' ? t('natok') : t('movies')].filter(Boolean).join(' · ');
  $('#heroDesc').textContent = it.description || '';
  $('#heroPlay').onclick = () => openPlayer(it);
  $('#heroInfo').onclick = () => openDetail(it);
  $('#heroWatch').onclick = () => toggleWatchlist(it);
  const dots = $('#heroDots'); dots.textContent = '';
  items.forEach((_, i) => {
    const d = h('button', { type: 'button', class: i === S.heroIdx % items.length ? 'active' : '', 'aria-label': 'Slide ' + (i + 1) });
    d.addEventListener('click', () => { S.heroIdx = i; renderHero(); restartHeroTimer(); });
    dots.append(d);
  });
}
function restartHeroTimer() {
  clearInterval(S.heroTimer);
  if (!S.settings.hero || S.tab !== 'movies' || document.hidden || anyFilterActive()) return; // v67+v277
  // v52: 12s (was 6s) and paused while the tab is hidden — the old timer
  // re-rendered the hero forever, even in a background tab.
  S.heroTimer = setInterval(() => { S.heroIdx++; renderHero(); }, 12000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(S.heroTimer); else restartHeroTimer(); });

/* archive grid */
function renderArchiveGrid() {
  if (S.tab !== 'archive') return;
  $('#liveTvNote').hidden = true;
  const grid = $('#grid'); const empty = $('#gridEmpty');
  grid.textContent = '';
  for (const it of S.iaItems) grid.append(cardEl(it));
  empty.hidden = S.iaItems.length > 0;
  $('#gridTitle').textContent = t('archive') + (S.iaTotal ? ' · ' + S.iaTotal.toLocaleString() : '');
  const gs = $('#gridShowAll'); if (gs) gs.style.display = 'none'; // v110: no Show All on Archive
  $('#loadMore').textContent = t('loadMore');
  $('#loadMore').style.display = S.iaDone ? 'none' : '';
  renderSyncPill();
}

/* ---------------- live TV ---------------- */
/* Official YouTube live streams: Bangladesh (13) + Pakistan (6) + India (1).
   Verified 2026-12-03: each stream is live (isLiveContent) on the channel's
   official YouTube channel and embeddable (oEmbed 200). Only official
   streams — no re-uploads, no aggregators, no piracy.
   NTV (bzkwxuW8Z4k) re-checked 2026-12-03 ~20:20 — still live; the
   frozen-frame + error-overlay report was a player bug (spurious <video>
   error / stale MP4 watchdog over a YouTube frame), fixed in the player
   below: no src-less v.load(), 45s live-startup watchdog with one iframe
   rebuild, Retry rebuilds the iframe, Open Source opens the YouTube page. */
const LIVE_CHANNELS = [
  // v252: stored ID 0-rwSA4wMp4 went PRIVATE (oEmbed 403, 2026-12-13
  // 15:45 sweep) and the channel is not live right now — dead fixed ID
  // REMOVED; liveChannel embed stays and follows the next live.
  { name: 'Jamuna TV', nameBn: 'যমুনা টিভি', cat: 'bd', liveChannel: 'UCN6sm8iHiPd0cnoUardDAnw' },
  // v331 LIVE_FIX_V331: stored ID c4C7SsB_15g dead (live recording not available, 2026-12-15 17:00 sweep), channel not live then — dead fixed ID REMOVED; liveChannel embed follows next live.
  { name: 'Somoy TV', nameBn: 'সময় টিভি', cat: 'bd', liveChannel: 'UCxHoBXkY88Tb8z1Ssj6CWsQ' },
  // v107: ID refreshed 2026-12-07 13:00 sweep — old 61AzOPSbhJg ended
  // 2026-12-07T03:09:09Z; new _6Xi56ZKYks verified: oEmbed author
  // "Ekattor TV", isLive:true, play OK, started 2026-12-07T06:50:53Z,
  // max 720p, embedding allowed, title "LIVE: EKATTOR TV LIVE".
  // v217: ID refreshed 2026-12-10 22:05 sweep — old _6Xi56ZKYks ended; new we-X2YVtiSk verified live, 1080p, oEmbed 200.
  // v343 LIVE_REFRESH_V343: ID refreshed 2026-12-16 09:30 sweep — we-X2YVtiSk recording unavailable; new bDQCnQgRdeQ verified live, oEmbed 200 author "Ekattor TV", channelId matches, playableInEmbed, 1080p.
  // v423 EKATTOR_REFRESH_V423: re-applied 2026-12-20 13:30 sweep on current main — earlier v421/v422 fixes overwritten by concurrent pushes; bDQCnQgRdeQ recording unavailable; znGdUH6djtI verified is_live, oEmbed 200, channelId matches, embed OK, 1080p.
  { name: 'Ekattor TV', nameBn: 'একাত্তর টিভি', cat: 'bd', youtubeId: 'znGdUH6djtI', liveChannel: 'UCtqvtAVmad5zywaziN6CbfA' },
  // v331 LIVE_FIX_V331: stored ID 69li7Ocvx5A dead (live recording not available, 2026-12-15 17:00 sweep); /live top HfEpBQxpn4A oEmbed 200 author Channel 24 but watch-page check errored twice, so no fixed ID pinned — liveChannel embed follows current live.
  { name: 'Channel 24', nameBn: 'চ্যানেল ২৪', cat: 'bd', liveChannel: 'UCHLqIOMPk20w-6cFgkA90jw' },
  { name: 'Independent TV', nameBn: 'ইনডিপেনডেন্ট টিভি', cat: 'bd', youtubeId: 'AoKXJKUimdM', liveChannel: 'UCATUkaOHwO9EP_W87zCiPbA' },
  // v42: ID refreshed 2026-12-05 16:19 sweep — old 5dAD8uAyqdE dead since
  // 2026-11-27 ("This live stream recording is not available"); new
  // tPWPljvolnM verified: oEmbed author "DBC NEWS", isLive:true,
  // play OK, started 2026-12-04T02:17Z, max 1080p, embedding allowed.
  // v62: ID refreshed 2026-12-06 12:15 sweep — old tPWPljvolnM ended
  // 2026-12-06T02:08Z (UNPLAYABLE); new BzclvFDuLww verified: oEmbed
  // author "DBC NEWS", isLive:true, play OK, started 2026-12-06T03:11:55Z,
  // max 1080p, embedding allowed.
  { name: 'DBC News', nameBn: 'ডিবিসি নিউজ', cat: 'bd', liveChannel: 'UCUvXoiDEKI8VZJrr58g4VAw' },
  // v151: ID refreshed 2026-12-08 08:45 sweep — old 5r1dyMd9XFE ended
  // 2026-12-07T08:17:31Z (watch page: UNPLAYABLE, isLiveNow false);
  // new n6IyJ5RNt9I verified strict: oEmbed author "ATN News",
  // isLiveNow:true + isLiveContent:true, play OK, started
  // 2026-12-07T09:14:06Z, max 1080p, embedding allowed,
  // title "Live🔴 | ATN News Live Stream".
  // v253: stored ID KLWkM6RMTak dead ("live stream recording is not
  // available", 2026-12-13 16:30 sweep) and channel not currently live
  // — dead fixed ID REMOVED; liveChannel embed follows the next live.
  { name: 'ATN News', nameBn: 'এটিএন নিউজ', cat: 'bd', liveChannel: 'UC9Rgo0CrNyd7OWliLekqqGA' },
  // v114: ID refreshed 2026-12-07 17:45 sweep — old Cd9UTKYlTjY ended
  // 2026-12-07T08:58:21Z; new l5jkgXKKFns verified strict (x3 checks
  // 17:15/17:30/17:45): oEmbed author "NEWS24 LIVE", isLive:true, play
  // OK, started 2026-12-07T09:00:04Z, max 1080p, embedding allowed,
  // title "NEWS24 সরাসরি সম্প্রচার | ... | 24/7 নিউজ স্ট্রিমিং".
  { name: 'News24', nameBn: 'নিউজ ২৪', cat: 'bd', liveChannel: 'UCb2O5Uo4a26CdTE7_2QA-jA' },
  // v355: ID refreshed 2026-12-17 13:15 sweep — old Ghyn1vqk2oo dead
  // ("live stream recording is not available"); new uhdm0-5w6NQ verified:
  // /live top + oEmbed author "Channel i Live" + watch-page isLive:true,
  // playableInEmbed, channelId matches, 1080p, started 2026-12-09T20:20:30Z.
  { name: 'Channel i', nameBn: 'চ্যানেল আই', cat: 'bd', youtubeId: 'NnVA4yaBdmc', liveChannel: 'UCA9CI-VL_LzlIROr2_n4iqA' },
  // v42: ID refreshed 2026-12-05 16:19 sweep — old zNYRUVQSNCs dead since
  // 2026-11-27 ("This live stream recording is not available"); new
  // tA5zFy1KJJU verified: oEmbed author "Desh TV LIVE", isLive:true,
  // play OK, started 2026-12-05T07:29Z, max 1080p, embedding allowed.
  // v410 DESH_NBC_REFRESH_V410: tA5zFy1KJJU dead ("live stream recording is not available", 2026-12-18 10:45 sweep); BJLF2bdRebs verified live same channel (/live resolves, oEmbed 200 author "Desh TV LIVE", watch isLive true, 1080p).
  { name: 'Desh TV', nameBn: 'দেশ টিভি', cat: 'bd', youtubeId: '9FjNEp6j-nA', liveChannel: 'UCqyt55f3byoK8rjgO0LBe4Q' },
  // v30: Gazi TV (GTV) promoted from link-out — verified 2026-12-03:
  // @gtvnewsupdate/live serves a live simulcast (oEmbed author "GTV News",
  // isLive:true, no end, max 1080p). v32 converted it to a channel-embed.
  // v33: its live ended 2026-12-03 22:58 +06 (audit); the embed follows
  // the next live automatically — kept (daily live habit).
  // v95: ID refreshed 2026-12-06 22:00 sweep — old 1j-JNE4I1Do ended;
  // new zZGJJfHM6Go verified: /live top + oEmbed author "GTV News" +
  // watch page isLive:true (x2 checks), "Timeline Bangladesh | Gtv Live".
  // v119: ID refreshed 2026-12-07 18:00 sweep — old _wYWEDvQoAA ended
  // 2026-12-07T06:30:44Z (30-min bulletin); new 8iw80TDFMY0 verified:
  // oEmbed author "GTV News", isLive:true, play OK, started
  // 2026-12-07T12:00:42Z, embedding allowed, "Songbad Songlap | Gtv Live".
  // v123 (19:15 sweep): old 8iw80TDFMY0 ended 2026-12-07T12:48:36Z
  // (watch page: isLive false, endTimestamp present); new eJRuFJhyTw4
  // verified: oEmbed author "GTV News", isLive:true, play OK, started
  // 2026-12-07T13:00:36Z, embedding allowed; re-verified still live
  // at 19:15 ("জিটিভির সন্ধ্যার সংবাদ, ০৭ ডিসেম্বর ২০২৬").
  // v138 (22:00 sweep): old eJRuFJhyTw4 ended 2026-12-07T13:47:17Z;
  // new J7ejgn-DXI8 verified: oEmbed author "GTV News", isLive:true,
  // play OK, started 2026-12-07T16:01:48Z, embedding allowed,
  // "টাইমলাইন বাংলাদেশ | Gtv Live".
  // v165: ID refreshed 2026-12-08 12:15 sweep — old hCtYQm1LfuM ended
  // 2026-12-08T04:26:29Z (\"জিটিভির সকালের সংবাদ\"); new Q9DxNs2gvCI
  // verified: /live top (count 21) + oEmbed author \"GTV News\" +
  // watch page isLiveNow:true, play OK, started 2026-12-08T06:00:50Z,
  // embedding allowed, \"জিটিভির মধ্যাহ্নের সংবাদ, ০৮ ডিসেম্বর ২০২৬\".
  // v169: ID refreshed 2026-12-08 14:15 sweep — old Q9DxNs2gvCI ended
  // 2026-12-08T06:27:20Z; new 2HE291kUsb8 verified: oEmbed author "GTV News",
  // isLiveNow:true, play OK, started 2026-12-08T08:00:32Z, max 1080p,
  // embedding allowed.
  // v175: ID refreshed 2026-12-08 18:00 sweep — old 2HE291kUsb8 ENDED
  // (watch page: "This live event has ended" — দুপুরের সংবাদ bulletin);
  // new Rvfntc-FaQc verified: /live top + oEmbed author "GTV News" +
  // watch-page isLiveNow:true, play OK, max 1080p, channelId matches,
  // "উস্কানির ফাঁদ.. | Songbad Songlap | Talk Show | Gtv Live".
  // v182: ID refreshed 2026-12-08 19:00 sweep — channel-embed since v178;
  // new gL85fkzldbg verified: /live top + oEmbed author "GTV News" +
  // watch-page isLiveNow:true, play OK, started 2026-12-08T13:00:21Z,
  // max 720p, channelId matches, "জিটিভির সন্ধ্যার সংবাদ, ০৮ ডিসেম্বর ২০২৬".
  // v186: ID refreshed 2026-12-08 20:00 sweep — old gL85fkzldbg ended
  // (evening-news bulletin; watch page: no live flag); new MXW4bP2085s
  // verified: /live top (count 21) + oEmbed 200 (author/title blank —
  // known quirk) + watch-page isLive:true / isLiveContent:true,
  // channelId matches, "শেষ বিকেলের গল্প | প্রিমিয়ার শো সরাসরি সম্প্রচার".
  // v199: ID refreshed 2026-12-09 17:30 sweep — old MXW4bP2085s ended
  // (premiere show); new 9cNj1n3gnVw verified: /live top + oEmbed +
  // watch-page isLiveNow:true, channelId matches, started
  // 2026-12-09T11:30:44Z, "জিটিভির সংবাদ সারাদেশ, ০৯ ডিসেম্বর ২০২৬".
  // v200: ID refreshed 2026-12-09 18:30 sweep — old 9cNj1n3gnVw ended
  // 2026-12-09T11:51:05Z ("জিটিভির সংবাদ সারাদেশ"); new LKbqRA7kttA
  // verified: /live top + oEmbed author "GTV News" + watch-page
  // isLiveNow:true, channelId matches, started 2026-12-09T12:00:32Z,
  // "সীমান্তে সংকেত! | Songbad Songlap | Talk Show | Gtv Live".
  // v211: stored LKbqRA7kttA ENDED 2026-12-09T12:00:32Z (47-min talk
  // show, lengthSeconds 2825); /live top MXW4bP2085s already ended
  // earlier today (v199) and is LIVE_STREAM_OFFLINE now — no verified
  // live, so channel-embed (embed follows the next live automatically).
  { name: 'Gazi TV (GTV)', nameBn: 'গাজী টিভি', cat: 'bd', liveChannel: 'UCjIi0uZg4h5Ar8gvLDTrGwA' },
  { name: 'EKHON TV', nameBn: 'এখন টিভি', cat: 'bd', youtubeId: 'hEDDX2t--QY', liveChannel: 'UCWVqdPTigfQ-cSNwG7O9MeA' },
  { name: 'NTV', nameBn: 'এনটিভি', cat: 'bd', youtubeId: 'bzkwxuW8Z4k', liveChannel: 'UC0V3IJCnr6ZNjB9t_GLhFFA' },
  { name: 'RTV', nameBn: 'আরটিভি', cat: 'bd', youtubeId: 't5e1BzUXjtU', liveChannel: 'UCR0hSGudjeZfnGL3uodU9Sw' },
  // v33: SA TV + T Sports promoted from link-outs — both live right
  // now (oEmbed official author + isLive:true, 2026-12-03); Gaan Bangla
  // TV also live now (6th anniversary celebration, author
  // "Gaan Bangla TV", embedding allowed).
  // v178: ID refreshed 2026-12-08 18:30 sweep — old y_6UzaR5YVQ ENDED
  // 2026-12-03T18:27:21Z; /live top 1w6YQ3_GGu4 also ENDED 2026-12-08
  // 07:12:53Z — no verified live right now, so channel-embed.
  { name: 'SA TV', nameBn: 'এসএ টিভি', cat: 'bd', liveChannel: 'UCl13d2BTcnn_wQmlpWV_Ctw' },
  // v42: T Sports DELETED 2026-12-05 16:19 sweep — old ts85oOr1dxg dead
  // ("Video unavailable"), no live on @tsportsbd (event-only lives),
  // and no verified 24/7 sports replacement found (PTV Sports, A Sports,
  // Geo Super, Red Bull TV all have no YouTube live right now). Re-add
  // automatically when a 24/7 live appears.
  // v221: ID removed 2026-12-11 08:30 sweep — stored _YoxPipzNkc is an
  // upcoming stream ("will begin in a few moments", live offline since
  // ~2026-12-10 11:19); /live resolves to the same upcoming ID, no live
  // right now. /live-top candidates were NOT Gaan Bangla (aG4w38fOpc4 =
  // "Nightfall Drama" storytime video, isLiveContent:false). Channel-embed
  // so the player follows the next live automatically when it starts.
  { name: 'Gaan Bangla TV', nameBn: 'গান বাংলা টিভি', cat: 'music', liveChannel: 'UCQE1lrNtxcz0Na4F0afHrPw' },
  // v39: +3 Bengali news channels Bangladeshi audiences watch (verified
  // 2026-12-05 00:19 sweep: oEmbed official author + isLive:true +
  // play OK + embedding allowed). Kolkata Bengali channels filed under
  // 'bd' — Bengali-language news for a Bangladeshi audience. News18
  // Bangla 1080p (started 2026-12-04T16:12Z); Zee 24 Ghanta 720p
  // (2026-12-04T17:50Z); Republic Bangla 1080p (2026-12-04T14:28Z).
  // v62: ID refreshed 2026-12-06 12:15 sweep — old VUADZQO9RnA ended
  // 2026-12-05T02:35Z; new XB_SUNOaG6o verified: oEmbed author
  // "News18 Bangla", isLive:true, play OK, started 2026-12-06T06:18:06Z,
  // max 1080p, embedding allowed.
  // v78: 9 live IDs refreshed 2026-12-06 16:00 sweep (stored IDs ended;
  // /live tops verified strict: oEmbed official author + isLiveNow:true +
  // play OK + embedding allowed). News18 Bangla eQJnSvCCV2Q 1080p; Aaj Tak
  // zImz0LnYZk0 480p; Sky News 53SxFKpbKDE 480p (unbroken since 2026-10-28);
  // India Today yJKbDLwdoHg 1080p; Republic TV bHVn5b4G7Qs 480p; Zee News
  // FwxMBtzqeWI 1080p; NDTV India ahN52wqEqIY 1080p; Mirror Now HwaF2IOfAZY
  // 1080p; News Nation P3luJpehiY4 1080p.
  // v86: ID refreshed 2026-12-06 20:15 sweep — old eQJnSvCCV2Q ended
  // 2026-12-06T13:29:56Z; new -GtHWzyG01o verified: oEmbed author
  // "News18 Bangla", isLiveNow:true, play OK, started
  // 2026-12-06T14:01:26Z, max 1080p, embedding allowed.
  // v91: ID refreshed 2026-12-06 21:00 sweep — old -GtHWzyG01o ended 2026-12-06T14:55:31Z; new verified live, started 14:30:50Z, 1080p; new 1fu-ItFb4OI verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v93: ID refreshed 2026-12-06 21:30 sweep — old 1fu-ItFb4OI ended
  // 2026-12-06T15:33:47Z; new fEJjC1F3Dgg verified: oEmbed author
  // "News18 Bangla", isLive:true, play OK, started 2026-12-06T15:29:12Z,
  // max 1080p, embedding allowed.
  // v97: ID refreshed 2026-12-07 06:00 sweep — old fEJjC1F3Dgg rotated
  // out; new l9jFqUuX-Q4 verified: oEmbed author "News18 Bangla",
  // isLive:true, play OK, started 2026-12-06T16:07:08Z, max 1080p,
  // embedding allowed.
  // v102: 15 live IDs refreshed 2026-12-07 12:00 sweep (stored IDs ended;
  // /live tops verified strict: oEmbed official author + watch-page isLive:true
  // + play OK + embedding allowed, all 1080p). News18 Bangla l9jFqUuX-Q4 (ended
  // 2026-12-07T02:25Z) -> qy2wLvQ2Qrw (live 05:37:53Z); Gazi TV zZGJJfHM6Go
  // (ended 2026-12-06T16:57Z) -> _wYWEDvQoAA (live 06:00:23Z); DBC News
  // BzclvFDuLww (ended 2026-12-07T00:30Z) -> k4ZXk5BeSbo (live 04:27:28Z);
  // BTV pQRInnSvMIQ (ended 2026-12-06T16:14Z) -> kG8z0PgN9JY (live 04:18:07Z);
  // NDTV India gV6nErm5IzQ -> H9kimfepWRw (05:56:01Z); CNN-News18 NHHnZyNGpUg
  // -> aRVvR2HkqFE (05:48:32Z); News18 India 2FZUQGQPrMs -> fpHE51JJjJ8
  // (03:51:01Z); Zee Business x3bsnakLRuo -> EkRbtxaeCss (05:57:47Z); Aaj Tak
  // sPt0Eehxh5s -> GKKzSt3qNf8 (05:58:59Z); Zee News cAMxVAdlWl0 -> BGHnSED0LbM
  // (05:52:28Z); Republic TV cP1m6iXtTjI -> edfqAP_d2fo (05:30:05Z); Republic
  // Bharat qYVKtjhAjyk -> c-UWec_mKsA (06:04:35Z); India Today 2yOnjnoBEmA ->
  // QGdSlXH3DYk (04:52:06Z); NDTV 24x7 LXfURwLa4EU -> Mdqxv4Wanjo (06:00:09Z);
  // Firstpost N17HPglhA9g -> lxmKXBY0q7w (04:55:12Z). Kept (stored still live
  // or no live now): Republic Bangla, News Nation, TV9 Bharatvarsh, Kolkata
  // TV, Zee 24 Ghanta still live; Ekattor/My TV/Asian TV/SA/Maasranga/Mohona/
  // Bangla TV/BanglaVision no verified live now; CBS top is a scheduled
  // Golden Globes premiere (12:55Z), NOT the 24/7 feed; Al Arabiya top ended.
  // v103: 3 live IDs refreshed 2026-12-07 12:15 sweep (stored IDs ended;
  // /live tops verified strict: oEmbed official author + watch-page isLive:true
  // + embedding allowed, all 1080p). DBC News k4ZXk5BeSbo (ended 06:16:43Z) ->
  // YNHSLCZCrJc (live 03:16:54Z, unbroken main stream); NDTV India H9kimfepWRw
  // (ended 06:13:35Z) -> WpCbVyKtGGg (live 06:22:59Z); T Sports dAg_53WapmU
  // (ended 06:05:12Z) -> i7_xo8MBcaQ (live 06:10:24Z). 10 other changed-top
  // stored IDs still live (kept); Ekattor/My TV/Asian TV/SA/Maasranga/Mohona/
  // Bangla TV/BanglaVision no verified live now; CBS top still the scheduled
  // Golden Globes premiere (12:55Z), NOT the 24/7 feed; Al Arabiya top ended.
  // v119: ID refreshed 2026-12-07 18:00 sweep — old qy2wLvQ2Qrw ended
  // 2026-12-07T11:16:54Z (Assembly session); new Ym2A1-8DiPs verified:
  // oEmbed author "News18 Bangla", isLive:true, play OK, started
  // 2026-12-07T11:50:20Z, embedding allowed.
  // v73: ID refreshed 2026-12-06 13:51 sweep — old cipmZ94qwT0 ended
  // 2026-12-06T07:17Z; new hjZCcYbmxYk verified: oEmbed author
  // "Zee 24 Ghanta", isLive:true, play OK, started 2026-12-06T06:37:51Z,
  // max 720p, embedding allowed.
  // v97: ID refreshed 2026-12-07 06:00 sweep — old hjZCcYbmxYk rotated
  // out; new WkRHesaQvBg verified: oEmbed author "Zee 24 Ghanta",
  // isLive:true, play OK, started 2026-12-06T17:37:27Z, max 720p,
  // embedding allowed.
  // v98: ID refreshed 2026-12-07 09:00 sweep — old WkRHesaQvBg ended
  // 2026-12-07T01:53:48Z; new fz2gfCQFDOE verified: oEmbed author
  // "Zee 24 Ghanta", isLive:true, play OK, started 2026-12-07T02:43:36Z,
  // max 1080p, embedding allowed. fz2gfCQFDOE itself ended 03:34:17Z
  // before the push landed (approval timeouts) — re-refreshed 11:40
  // sweep: new -6NTO5OZx4s verified live, started 2026-12-07T04:56:22Z,
  // max 1080p, embedding allowed.
  // v91: ID refreshed 2026-12-06 21:00 sweep — old q13kaOjgdeE ended 2026-12-06T12:22:09Z; new verified live, started 14:35:59Z, 1080p; new 4hylee5C_50 verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v97: ID refreshed 2026-12-07 06:00 sweep — old 4hylee5C_50 rotated
  // out; new WpvTGZ5Gv-w verified: oEmbed author "Republic Bangla",
  // isLive:true, play OK, started 2026-12-07T00:07:43Z, max 1080p,
  // embedding allowed.
  // v42: +4 Bangladeshi channels promoted from link-outs (verified
  // 2026-12-05 16:19 sweep: oEmbed official author + isLive:true +
  // play OK + embedding allowed). BTV 1080p (started 2026-12-05T09:41Z);
  // My TV 480p (10:18Z); Asian TV 480p (10:12Z); Nagorik TV 1080p
  // (08:49Z). Gaan Bangla TV NOTE: live offline since ~11:19 today
  // ("will begin in a few moments", /live still points at the same ID)
  // — kept, no verified music replacement found (9XM, Coke Studio,
  // T-Series all have no live right now); re-check every hour.
  // v79: ID refreshed 2026-12-06 16:15 sweep — old -KukqmK0JS0 ended
  // 2026-12-06T08:00Z; new O37aMHFStr4 verified: oEmbed author
  // "Bangladesh Television", isLiveNow:true, play OK, started
  // 2026-12-06T10:07:14Z, max 1080p, embedding allowed.
  // v82: ID refreshed 2026-12-06 18:00 sweep — old O37aMHFStr4 ended
  // 2026-12-06T11:02:16Z; new -pq-qx8PWUs verified: oEmbed author
  // "Bangladesh Television", isLiveNow:true, play OK, started
  // 2026-12-06T11:59:44Z, max 1080p, embedding allowed.
  // v86: ID refreshed 2026-12-06 20:15 sweep — old -pq-qx8PWUs ended
  // 2026-12-06T12:13:06Z; new hP6nfey-laY verified: oEmbed author
  // "Bangladesh Television", isLiveNow:true, play OK, started
  // 2026-12-06T13:59:32Z, max 1080p, embedding allowed.
  // v95: BTV live AGAIN — ID refreshed 2026-12-06 22:00 sweep: old
  // hP6nfey-laY ended; new pQRInnSvMIQ verified: oEmbed author
  // "Bangladesh Television", isLive:true, started 2026-12-06T15:59:29Z,
  // max 1080p, title "রাত১০টার সংবাদ". noLive flag cleared per v93
  // note ("clear this flag when a sweep verifies BTV live again").
  // v119: ID refreshed 2026-12-07 18:00 sweep — old kG8z0PgN9JY ended
  // 2026-12-07T07:47:07Z (President's parade programme); new UPk0TTHR8ME
  // verified: oEmbed author "Bangladesh Television", isLive:true, play OK,
  // started 2026-12-07T11:59:49Z, embedding allowed.
  // v125: ID refreshed 2026-12-07 20:00 sweep — old UPk0TTHR8ME ended
  // 2026-12-07T12:17:36Z ("দেশ ও জনপদের সংবাদ"); new YupgqZmqR8s verified:
  // oEmbed author "Bangladesh Television", isLive:true, play OK, started
  // 2026-12-07T13:59:29Z, embedding allowed, "রাত ০৮টার সংবাদ".
  // v138: ID refreshed 2026-12-07 22:00 sweep — old YupgqZmqR8s ended
  // 2026-12-07T14:29:30Z ("রাত ০৮টার সংবাদ"); new qPJkmgX0JcE verified:
  // oEmbed author "Bangladesh Television", isLive:true, play OK, started
  // 2026-12-07T15:59:30Z, embedding allowed, "রাত ১০টার সংবাদ".
  // v142: ID refreshed 2026-12-08 00:00 sweep — old qPJkmgX0JcE ended
  // 2026-12-07T16:16:44Z ("রাত ১০টার সংবাদ"); new I2heUJ5raQs verified:
  // oEmbed author "Bangladesh Television", official /live top (stable,
  // count 19); watch-page isLive not readable (YouTube bot-block x3).
  // v182: ID refreshed 2026-12-08 19:00 sweep — channel-embed since v178;
  // new CI7GlC_VgqE verified: /live top + oEmbed author "Bangladesh
  // Television" + watch-page isLiveNow:true, play OK, started
  // 2026-12-08T13:03:22Z, max 1080p, channelId matches, "আজ বাংলাদেশ".
  // v186: ID refreshed 2026-12-08 20:00 sweep — old CI7GlC_VgqE ended
  // ("আজ বাংলাদেশ"; watch page: no live flag); new GGlwQx7tcRA verified:
  // /live top (count 19) + oEmbed author "Bangladesh Television" +
  // watch-page isLive:true, channelId matches, "রাত ০৮টার সংবাদ
  // তারিখ: ০৮ ডিসেম্বর, ২০২৬". Quality labels not readable on this
  // page variant; earlier BTV streams were 1080p.
  // v196: BTV -> channel-embed 2026-12-09 13:45 sweep — stored GGlwQx7tcRA
  // ENDED 2026-12-08T14:26:45Z (watch page: isLiveNow false; "রাত ০৮টার
  // সংবাদ ০৮ ডিসেম্বর"); /live top -UAwbyl1GBQ ALSO ended 2026-12-08T18:37:19Z
  // ("এবং পত্রিকা") — no verified live on Bangladesh Television right now,
  // so channel-embed (follows /live automatically when BTV goes live again,
  // same as SA TV / Nagorik / Maasranga). Re-add a stored ID when a live verifies.
  { name: 'BTV', nameBn: 'বিটিভি', cat: 'bd', liveChannel: 'UClzwimpLoZu9us9MwalLbtA' },
  // v73: ID refreshed 2026-12-06 13:51 sweep — old cHj_sx4o69g ended
  // 2026-12-05T10:29Z; new LxlWX7UCfIc verified: oEmbed author
  // "mytv Bangladesh", isLive:true, play OK, started 2026-12-06T06:52:19Z,
  // max 480p (official stream quality), embedding allowed.
  // v86: ID refreshed 2026-12-06 20:15 sweep — old LxlWX7UCfIc ended
  // 2026-12-06T08:12:21Z; new SqKCQGYp1K8 verified: oEmbed author
  // "mytv Bangladesh", isLiveNow:true, play OK, started
  // 2026-12-06T14:19:05Z, max 720p (up from 480p), embedding allowed.
  // v126: ID refreshed 2026-12-07 20:30 sweep — old SqKCQGYp1K8 ended
  // 2026-12-06T15:27:18Z ("50 Minutes | Mytv News"); new 163G1lDUgCU
  // verified: oEmbed author "mytv Bangladesh", isLive:true, play OK,
  // started 2026-12-07T14:13:21Z ("Mytv Songlap"), embedding allowed.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old 163G1lDUgCU ended
  // 2026-12-07T15:27:25Z (watch page: isLive false, endTimestamp present);
  // new xGsglSGdXnE verified: oEmbed author "mytv Bangladesh",
  // isLiveNow:true, play OK, started 2026-12-08T05:33:13Z, max 480p,
  // embedding allowed, title "সরাসরি | ফিজিক্যাল মেডিসিন ও রিহ্যাবিলিটেশন
  // বিষয়ে ১৩তম জাতীয় সম্মেলন".
  // v169: ID refreshed 2026-12-08 14:15 sweep — old xGsglSGdXnE ended
  // 2026-12-08T07:38:17Z; new s1n7KubLAek verified: oEmbed author
  // "mytv Bangladesh", isLiveNow:true, play OK, started 2026-12-08T08:21:34Z,
  // max 480p (channel's own stream), embedding allowed.
  // v187: ID refreshed 2026-12-08 20:15 sweep — old s1n7KubLAek ended
  // (watch page: no live flag); new Hq2pj1quTpk verified: /live top +
  // oEmbed author "mytv Bangladesh" + watch-page "11 watching now" /
  // isLive:true, channelId UC9zgYOQB6zkleAQjW53DLeQ matches, "Live:
  // ঢাকা-দিল্লি সম্পর্কে নতুন অস্বস্তি | Mytv Songlap". NOTE: watch pages
  // now serve a bot-check variant (playerResponse LOGIN_REQUIRED), so
  // liveness was verified via the rendered watching-now block, not
  // isLiveNow markers; quality labels unreadable on this variant.
  // v199: My TV -> channel-embed 2026-12-09 17:30 sweep — stored
  // Hq2pj1quTpk ENDED 2026-12-08T15:27:03Z; /live top tCYwL7c1efw ALSO
  // ended 2026-12-09T09:13:08Z — no verified live right now, so
  // channel-embed (follows /live automatically when My TV goes live
  // again, same as BTV / SA TV). Re-add a stored ID when a live verifies.
  { name: 'My TV', nameBn: 'মাই টিভি', cat: 'bd', liveChannel: 'UC9zgYOQB6zkleAQjW53DLeQ' },
  // v85: ID refreshed 2026-12-06 20:00 sweep — old lk7hc_WSKNI rotated
  // out; new 6yC3Kqxy6qc verified: oEmbed author "Asian Television",
  // isLiveNow:true, play OK, started 2026-12-06T13:59:55Z, max 480p,
  // embedding allowed.
  // v125: ID refreshed 2026-12-07 20:00 sweep — old 6yC3Kqxy6qc ended
  // 2026-12-06T14:59:02Z; new 0H26AzyseVI verified: oEmbed author
  // "Asian Television", isLive:true, play OK, started 2026-12-07T14:02:17Z,
  // embedding allowed, "Table Talk | 07 December 2026".
  // v187: ID refreshed 2026-12-08 20:15 sweep — old 0H26AzyseVI ended
  // (watch page: no live flag); new YLHzkuW7R2k verified: /live top +
  // oEmbed author "Asian Television" + watch-page "18 watching now" /
  // isLive:true, channelId UClVZ6GRSWj2oEUQQCW_xdaw matches, "Live:
  // সংলাপহীনতায় দীর্ঘায়িত হচ্ছে রাজনৈতিক সঙ্কট? | Table Talk | 08.12.2026".
  // v230: 2026-12-11 20:45 sweep — Asian TV, NDTV, ABP, Neo stored IDs ended (is_live False); new IDs are each channel's /live top, verified is_live True, channelId matches, playable_in_embed, age 0, oEmbed 200 official author (Asian 1080p, others 720p).
  // v263: 2026-12-13 20:30 sweep — Asian TV 2kxRMQ_T03E ended -> I4O1o1-yQ2U (live, oEmbed Asian Television); ABP News QlhN3AJyrxk ended -> O2X71l8idqI (live, oEmbed ABP NEWS); Global Folk/Sangsad TV/BanglaVision/Boishakhi TV/Madinah Live stored IDs ended, not live now — dead fixed IDs removed, liveChannel embed follows next live.
  // v264: 2026-12-13 20:45 sweep — Asian TV I4O1o1-yQ2U (dated Table Talk) ended, channel not live now — dead fixed ID removed, liveChannel embed follows next live.
  { name: 'Asian TV', nameBn: 'এশিয়ান টিভি', cat: 'bd', liveChannel: 'UClVZ6GRSWj2oEUQQCW_xdaw' },
  // v188: 2026-12-08 20:45 sweep — stored hxEFuUX6oHw (7th Embassy
  // Football Fest Day 2, an event stream) ended; /live shows no live
  // player (no dominant ID, no live markers — control Channel i shows
  // 21 + watching-now on the same fetch). Channel-embed now (like
  // SA TV v178): embed follows the next live automatically.
  { name: 'Nagorik TV', nameBn: 'নাগরিক টিভি', cat: 'bd', liveChannel: 'UCig6MgICx3g8p3IHZM45oEA' },
  // v43: +5 Bangladeshi channels promoted from link-outs (verified
  // 2026-12-05 17:19 sweep: oEmbed official author + isLive:true +
  // play OK + embedding allowed, all 720p). Maasranga TV (started
  // 2026-11-13); Mohona TV (2026-12-01); Global TV (2024-10-25, ~1yr
  // unbroken run); Sangsad TV (2026-11-18); Bangla TV (2026-12-03).
  // Boishakhi TV stays a link-out — its /live video is not a live stream.
  // v178: 2026-12-08 18:30 sweep — old os1F-lba5LE ENDED 2026-11-13;
  // /live top OFfbGtvnp1k is a Shera Radhuni VOD, not a live. ALSO FIXED:
  // liveChannel was UCtsMSFafzAFwKwiINyZwUCA (Shera Radhuni, wrong
  // channel) — now UCJGnNvYgPpUhd7ImU9diBSQ (Maasranga TV Official,
  // from the stored video's channelId). Channel-embed now.
  { name: 'Maasranga TV', nameBn: 'মাছরাঙা টিভি', cat: 'bd', liveChannel: 'UCJGnNvYgPpUhd7ImU9diBSQ' },
  // v178: 2026-12-08 18:30 sweep — old 4GSvuIY9O-I ENDED 2026-12-01;
  // /live top AcO_jtILLTI is a VOD ("Hide"), not a live. ALSO FIXED:
  // liveChannel was UClaB4nJvlzjoDgRjGsHITYQ (Mohona TV Entertainment,
  // sibling channel) — now UC9b_MnX3HN9ABYT89QqYMTw (Mohona Tv Ltd,
  // from the stored video's channelId). Channel-embed now.
  { name: 'Mohona TV', nameBn: 'মোহনা টিভি', cat: 'bd', liveChannel: 'UC9b_MnX3HN9ABYT89QqYMTw' },
  // v140: ID refreshed 2026-12-07 22:30 sweep — old ky_sDxe61DU ended
  // 2026-12-06T18:57:30Z; new drtTLBGzU3U verified: oEmbed author
  // "Global Folk" (@globaltvfolk), isLiveContent:true, play OK, started
  // 2026-12-07T16:30:11Z, max 1080p, "গ্লোবাল মিউজিক এর পুন:প্রচার"
  // (Global Folk music rebroadcast on Global TV's /live; daily 16:30
  // program — ID rotates, sweep follows /live each run).
  // v219: refreshed 2026-12-10 22:45 sweep — drtTLBGzU3U ENDED
  // (was_live, "গ্লোবাল মিউজিক এর পুন:প্রচার"); new XRPg-IDX4Z8
  // verified: oEmbed author "Global Folk", watch-page isLiveContent:true,
  // isLive:true, channelId UCvmFHb_tbHx59TvXMldoRQQ (= stored liveChannel),
  // started 2026-12-10T16:30:15Z, max 720p, "মনির বাউলা ও লাবনী আক্তার".
  // v220: RENAMED 2026-12-11 00:45 sweep — UCvmFHb_tbHx59TvXMldoRQQ is
  // Global Folk's OWN channel (@globaltvfolk, channel page title
  // "Global Folk"), NOT Global TV's; the stored stream is Global Folk's
  // live folk-music show, so the "Global TV" label was wrong since v140.
  // Real Global TV has no YouTube live right now (3 candidate channels
  // checked 2026-12-11: Global TV Online UCCzlwMi5I8ievuVCikUoQIA,
  // Global TV News UCUxdUUZZNXrZprkqTja0Ltg, Global TV Online
  // UCqle5cwtPckB2N8sSQoynwg — /live resolves to channel page on all).
  // Entry renamed to Global Folk, cat music (same as Gaan Bangla TV);
  // stream re-verified live: /live + watch-page isLiveContent:true,
  // isLive:true, max 720p.
  { name: 'Global Folk', nameBn: 'গ্লোবাল ফোক', cat: 'music', liveChannel: 'UCvmFHb_tbHx59TvXMldoRQQ' },
  { name: 'Sangsad TV', nameBn: 'সংসদ টিভি', cat: 'bd', liveChannel: 'UCyJPTg0QP6FqUkvOocf2Gtg' },
  // v178: 2026-12-08 18:30 sweep — old c6jHwHsWhXE ENDED 2026-12-03;
  // /live top 6i3ZbBVCYXQ ENDED 2026-02-18 (other channel). ALSO FIXED:
  // liveChannel was UCjar4HMbjkbSu1vN1jtKiyQ (Bangla TV News) — now
  // UCgsp7WfVvh94TiDoPagPkrg (Bangla TV, from the stored video's
  // channelId). Channel-embed now.
  { name: 'Bangla TV', nameBn: 'বাংলা টিভি', cat: 'bd', liveChannel: 'UCgsp7WfVvh94TiDoPagPkrg' },
  // v47: Kolkata TV — verified 2026-12-05 19:19 sweep: oEmbed author
  // "Kolkata Tv" + isLive:true + play OK + embedding allowed, 720p,
  // Bengali news channel (Kolkata), rolling live started 2026-12-05
  // 12:33Z; liveChannel embed follows its current live.
  // v73: ID refreshed 2026-12-06 13:51 sweep — old MrFmYBUVUbM ended
  // 2026-12-05T16:22Z; new D1NMci92BKg verified: oEmbed author
  // "Kolkata Tv", isLive:true, play OK, one unbroken run since
  // 2026-10-22, max 720p, embedding allowed.
  // v33: Deepto TV + ATN Bangla DELETED — no live stream in weeks/months
  // (Deepto last live 2026-11-07, ATN Bangla 2025-05-06); the
  // channel-embed only ever showed "not live". Deleted per the
  // user's rule: keep it only if the fix makes it play.
  // v32: promoted back from link-outs as a channel-embed — its v27 ID
  // was only a 29-minute bulletin, not 24/7; the embed plays the
  // channel's live whenever it is on. Verified from @banglavisionlive.
  // v180: ID stored 2026-12-08 18:45 sweep — /live top G6Nv-4LQ3Ig
  // verified live: oEmbed author "BanglaVision LIVE", watch page
  // isLiveNow:true, started 2026-12-08T12:34:02Z, max 720p,
  // "🔴সরাসরি | টকশো 'ফ্রন্ট লাইন' | 08 December 2026".
  // (Talk-show bulletin — next sweep converts back to channel-embed
  // when it ends, per the GTV pattern.)
  // v197: BanglaVision -> channel-embed 2026-12-09 14:45 sweep — stored
  // pD2D1pJ6EM0 ENDED 2026-12-08T14:18:11Z (watch page: isLiveNow false;
  // "সন্ধ্যার বাংলাভিশন সংবাদ"); /live tops ALSO ended — noon bulletin
  // 6OX_Zo1CfVg ended 2026-12-09T08:23:12Z, Front Page Yq5ABrP7eW0 ended
  // 2026-12-09T03:52:11Z — no verified live on BanglaVision right now,
  // so channel-embed (follows /live automatically when it goes live again,
  // same as BTV / SA TV / Nagorik / Maasranga). Re-add a stored ID when a
  // live verifies.
  // v200: ID stored 2026-12-09 18:30 sweep — embed promoted: /live top
  // iHAi-Rkfc58 verified live: oEmbed author "BanglaVision LIVE" +
  // watch-page isLiveNow:true, channelId matches, started
  // 2026-12-09T12:33:17Z, "সরাসরি | টকশো 'ফ্রন্ট লাইন' | 09 December
  // 2026". (Talk-show live — next sweep converts back to channel-embed
  // when it ends, per the v180 pattern.)
  { name: 'BanglaVision', nameBn: 'বাংলাভিশন', cat: 'bd', liveChannel: 'UCAIEufoszs1J38-pKECORRg' },
  { name: 'Ekushey TV', nameBn: 'একুশে টিভি', cat: 'bd', hlsUrl: 'https://ekusheyserver.com/etvlivesn.m3u8' },
  // v180: NEW 2026-12-08 18:45 sweep — Green TV (BD satellite channel).
  // Official @GreenTelevisionNews (UCF6ow6hHAHL2yTAVqR_sbow), daily live
  // bulletins (11AM/noon/5PM/10PM); latest 5PM bulletin ended
  // 2026-12-08T11:11:32Z (8 min, 1080p). Channel-embed (bulletin-style,
  // like GTV/SA TV — embed follows the next live automatically).
  // v182: ID refreshed 2026-12-08 19:00 sweep — evening bulletin live now:
  // new Z0h2qDJxhqg verified: /live top + oEmbed author "GreenTV News" +
  // watch-page isLiveNow:true, play OK, started 2026-12-08T13:01:00Z,
  // max 1080p, channelId matches, "🔴 Live: সন্ধ্যার গ্রীন নিউজ | 08-12-26".
  // v188: 2026-12-08 20:45 sweep — evening bulletin Z0h2qDJxhqg ended;
  // /live shows no live player (next bulletin 10PM). Back to
  // channel-embed (v180 plan): embed follows the next live automatically.
  { name: 'Green TV', nameBn: 'গ্রিন টিভি', cat: 'bd', liveChannel: 'UCF6ow6hHAHL2yTAVqR_sbow' },
  // v214: Boishakhi TV PROMOTED from link-out (2026-12-10 13:00 sweep) —
  // its news channel @BoishakhiTvNews now runs a genuine 24/7 live:
  // /live top uZgFND44GoY verified: oEmbed author "Boishakhi Tv News",
  // watch-page isLiveContent:true, play OK, started 2026-11-26T11:00:04Z
  // (unbroken run), embedding allowed. Main channel @boishakhitvbd has
  // no live — the news channel carries the live broadcast.
  { name: 'Boishakhi TV', nameBn: 'বৈশাখী টিভি', cat: 'bd', liveChannel: 'UCTSvHZkOStz5Ak2J_q6YRlA' },
  // v352 STAR_NEWS_V352: Star News (BD) added 2026-12-17 00:00 sweep —
  // official channel UC2HXZuHFLddZib4gDl1m6cA, /live resolves to
  // TQjW4LXchXc, oEmbed author "Star News", is_live true, embedding
  // allowed, 1080p, same stream unbroken since ~2026-11-24 (22+ days,
  // watched every sweep 2026-12-16) — genuine 24/7.
  { name: 'Star News', nameBn: 'স্টার নিউজ', cat: 'bd', youtubeId: 'TQjW4LXchXc', liveChannel: 'UC2HXZuHFLddZib4gDl1m6cA' },
  // v424 CHANNEL_ONE_V424: Channel One (BD) — official @Channelonenewsbd /live = yBzq5sTR-Rw, oEmbed 200, 1080p, unbroken since 2026-12-17.
  { name: 'Channel One', nameBn: 'চ্যানেল ওয়ান', cat: 'bd', youtubeId: 'yBzq5sTR-Rw', liveChannel: 'UCrbWzP4kllmFMr_uWphAbXg' },
  // v87: T Sports — added at the user's request ("টি-স্পোর্টস থেকে শুরু
  // করে সব"). Verified 2026-12-06 20:45: oEmbed author "T Sports",
  // isLiveContent:true, live now (ILT20 match sQCHL0FNb68). The match
  // stream is geo-restricted to Bangladesh (playability UNPLAYABLE "not
  // available in your country" from this VM) — it plays in BD.
  // Channel-based embed (live_stream?channel=) + videos fallback, so it
  // stays live between matches. Quality unverified (no yt-dlp here).
  // v98: ID refreshed 2026-12-07 09:00 sweep — old sQCHL0FNb68 (ILT20
  // match) ended 2026-12-06T18:26:54Z; new SHqP2bJX2Yc verified: oEmbed
  // author "T Sports", isLive:true, play OK, started 2026-12-07T02:31:52Z
  // (ABG Media Cup Football), max 1080p, embedding allowed.
  // SHqP2bJX2Yc itself ended 03:46:03Z before the push landed (approval
  // timeouts) — re-refreshed 11:40 sweep: new dAg_53WapmU verified live,
  // started 2026-12-07T05:05:02Z (Wave24 vs Kalbela football), 1080p,
  // embedding allowed.
  // v125: ID refreshed 2026-12-07 20:00 sweep — old i7_xo8MBcaQ ended
  // 2026-12-07T07:11:04Z (ABG Media Cup Football); new CCO5mvCguKQ verified:
  // oEmbed author "T Sports", isLive:true, started 2026-12-07T13:58:37Z,
  // "ILT20 | Gulf Giants vs MI Emirates". NOTE: watch page status UNPLAYABLE
  // from this VM (likely geo-block outside BD — sports rights); user to
  // confirm playback on his phone in BD.
  // v143: ID refreshed 2026-12-08 00:15 sweep — old CCO5mvCguKQ ended
  // 2026-12-07T18:11:29Z (ILT20 match, absent from /live); new XDRuU_Ue94g
  // verified: /live top (first in document order), oEmbed author
  // "T Sports", "LIVE | The Cricket Show". Watch-page isLive NOT readable
  // (LOGIN_REQUIRED bot-block x2) — accepted per BTV v142 precedent
  // (/live-top + oEmbed verified refresh).
  // v150: ID refreshed 2026-12-08 08:30 sweep — old XDRuU_Ue94g ENDED
  // 2026-12-07T15:33:46Z ("The Cricket Show", isLiveNow:false, confirmed
  // this run); new Ej0JvlPNElo verified: /live top + oEmbed author
  // "T Sports" (@TSportsbd) + watch-page isLiveNow:true / isLiveContent:
  // true / playability OK, "LIVE | The News vs News24 | ABG Media Cup
  // Football 2026". Event-based (football match) — replaces the dead
  // stored fallback ID only; channel-embed keeps it live between events.
  // v156: ID refreshed 2026-12-08 10:45 sweep — old J3oWXZI8VK8 ENDED
  // 2026-12-08T04:36:35Z (Ajker Patrika vs Dhaka Tribune match over);
  // new Rc5maDoFL_Y verified: /live top (count 21) + oEmbed author
  // "T Sports" + watch-page isLiveContent:true, started
  // 2026-12-08T04:49:26Z, 1080p, embeddable, channelId matches,
  // "LIVE | Samakal vs New Nation | ABG Media Cup Football 2026".
  // v165: ID refreshed 2026-12-08 12:15 sweep — old Rc5maDoFL_Y ENDED
  // 2026-12-08T05:54:52Z (Samakal vs New Nation match over);
  // new 8m4skj0Ybbo verified: /live top (count 21) + oEmbed author
  // \"T Sports\" + watch-page isLiveNow:true, play OK, started
  // 2026-12-08T06:05:55Z, embedding allowed,
  // \"LIVE | Jugantor vs Jagonews24 | ABG Media Cup Football 2026\".
  // Event-based (football match) — replaces the dead stored fallback ID
  // only; channel-embed keeps it live between events.
  // v175: ID refreshed 2026-12-08 18:00 sweep — old 8m4skj0Ybbo ENDED
  // (watch page: "This live event has ended" — Jugantor vs Jagonews24
  // match over); new 588Cs8EIiRc verified: /live top + oEmbed author
  // "T Sports" + watch-page isLiveNow:true, play OK, max 1080p,
  // channelId matches, "LIVE | Player Auction | Bangladesh Super League".
  // v198: ID refreshed 2026-12-09 17:15 sweep — old 588Cs8EIiRc ENDED
  // 2026-12-08T15:38:02Z (Player Auction over; watch page "Video
  // unavailable"); new Y1LDAg3Y9MU verified: /live top + watch-page
  // isLive:true / isLiveContent:true, no end, started 2026-12-09T11:30:00Z,
  // playableInEmbed:true, channelId matches, "LIVE | The Cricket Show |
  // Talk Show". oEmbed author blank (known live-video quirk).
  // v211: ID refreshed 2026-12-09 23:45 sweep — old Y1LDAg3Y9MU ENDED
  // 2026-12-09T11:29:12Z ("LIVE | The Cricket Show", 31-min talk show,
  // lengthSeconds 1865); new N_N5m8D5mLU verified: /live top (count 20)
  // + oEmbed author "T Sports" + watch-page isLive:true, started
  // 2026-12-09T13:59:14Z, channelId matches, "LIVE: ILT20 | Sharjah
  // Warriorz vs Abu Dhabi Knight Riders | Match 24". Watch-page
  // UNPLAYABLE from this VM (likely BD-only geo, per v125 precedent —
  // user to confirm playback on his phone in BD).
  // v213: stored ID N_N5m8D5mLU ENDED 2026-12-10 06:00 sweep (watch page:
  // endTimestamp 2026-12-09T18:23:57Z, ILT20 match over); /live top
  // Y1LDAg3Y9MU also ENDED 2026-12-09T12:00:17Z ("The Cricket Show",
  // 31-min recording) — no verified live right now, so the dead fixed
  // ID is REMOVED; liveChannel embed stays and follows the next live
  // automatically. Re-add a fixed ID when a verified live appears.
  { name: 'T Sports', nameBn: 'টি স্পোর্টস', cat: 'sports', liveChannel: 'UC2t9imwIR7xlDfma3CmRKJQ' } /* v461: stored ID G83eNxs5swU ended (was_live, 2026-12-25 00:15 sweep), channel not live then - dead fixed ID REMOVED; liveChannel embed follows next live */,
  // v89: Bangladesh Cricket (BCB) — added at the user's request (cricket +
  // football channels, 2026-12-06). Official channel "Bangladesh Cricket :
  // The Tigers" (@bcbtigercricket, 1.28M subs) — streams home matches free
  // on YouTube in Bangladesh when a series is on (last: West Indies Test,
  // Nov 2026); /live resolves to nothing right now (no series on), so this
  // is a channel-embed: the next live plays automatically and the
  // channel's videos play between matches. Quality unverified (no yt-dlp).
  { name: 'Bangladesh Cricket', nameBn: 'বাংলাদেশ ক্রিকেট', cat: 'sports', youtubeId: '4bIwDnXkqJo', liveChannel: 'UC0gsMYK1dqQ5KqOQfavVNkg' } /* v460: U17 vs Malaysia U19 live verified, oEmbed 200 */,
  // v89: BFF TV — official Bangladesh Football Federation channel
  // (@bff.football). Streams Football League Bangladesh + youth
  // championships full and live free on YouTube (Bengali commentary);
  // no match scheduled right now (Women's League 2026-27 tender issued
  // 2026-12-03, 66 matches). Channel-embed: the next live plays
  // automatically, videos between matches.
  { name: 'BFF TV', nameBn: 'বিএফএফ টিভি', cat: 'sports', liveChannel: 'UC1qkaS0OMSN7gb1RJLVL5Bg' },
  { name: 'ARY Digital', nameBn: 'এআরওয়াই ডিজিটাল', cat: 'pk', youtubeId: '1k5dM9-_DyA', liveChannel: 'UC4JCksJF76g_MdzPVBJoC3Q' },
  // v67: ID refreshed 2026-12-06 13:10 sweep — old fNWJbGR-jF4 ended
  // 2026-12-06T06:50:51Z; new 5FW9ZVMR_7M verified: oEmbed author
  // "ARY News", isLiveNow:true, play OK, one unbroken 24/7 run
  // since 2026-07-25, max 1080p, embedding allowed.
  { name: 'ARY News', nameBn: 'এআরওয়াই নিউজ', cat: 'pk', youtubeId: '5FW9ZVMR_7M', liveChannel: 'UCMmpLL2ucRHAXbNHiCPyIyg' },
  // v30: Geo News ID refreshed — old O3DPVlynUM0 is dead ("This live stream
  // recording is not available"); new t3fvgmDDmdc verified 2026-12-03:
  // oEmbed author "Geo News", isLive:true, started 2026-06-23, one
  // unbroken run (~3,900h), max 720p.
  { name: 'Geo News', nameBn: 'জিও নিউজ', cat: 'pk', youtubeId: 't3fvgmDDmdc', liveChannel: 'UC_vt34wimdCzdkrzVejwX9g' },
  { name: 'Hum News', nameBn: 'হাম নিউজ', cat: 'pk', youtubeId: 'AHEhtZUMML8', liveChannel: 'UC0Um3pnZ2WGBEeoA3BX2sKw' },
  { name: '92 News', nameBn: '৯২ নিউজ', cat: 'pk', youtubeId: 'A6ZQOpoh5mc', liveChannel: 'UCsgC5cbz3DE2Shh34gNKiog' },
  { name: 'GNN', nameBn: 'জিএনএন', cat: 'pk', youtubeId: 'Pzv58lUgiVo', liveChannel: 'UC35KuZBNIj4S5Ls0yjY-UHQ' },
  { name: 'BOL News', nameBn: 'বোল নিউজ', cat: 'pk', youtubeId: 'E22w0mNGfwg', liveChannel: 'UCz2yxQJZgiB_5elTzqV7FiQ' },
  // v30: Express News — verified 2026-12-03: oEmbed author "Express News",
  // isLive:true, started 2026-05-24, one unbroken run (~4,600h), max 720p.
  { name: 'Express News', nameBn: 'এক্সপ্রেস নিউজ', cat: 'pk', youtubeId: 'KNvaWHgOBMw', liveChannel: 'UCTur7oM6mLL0rM2k0znuZpQ' },
  // v30: PTV News — verified 2026-12-03: oEmbed author "PTV News",
  // isLive:true, started 2026-11-15, one unbroken run (~438h), max 720p.
  // 2026-12-13 19:15 sweep: stored live 1VoA0qpXwTM ended (recording
  // unavailable), channel not currently live — dead ID removed,
  // liveChannel embed follows the channel's next live (NDTV precedent).
  { name: 'PTV News', nameBn: 'পিটিভি নিউজ', cat: 'pk', liveChannel: 'UC5RvV_LtR1dxPCVFGw6dxXA' },
  // v89: Pakistan Cricket (PCB) — official Pakistan Cricket Board channel
  // (@pakistancricket). Streams domestic cricket (Quaid-e-Azam Trophy)
  // full and live free on YouTube outside Pakistan (blocked in India
  // only). Verified 2026-12-06: FATA vs Karachi Blues Day 1 live today
  // (PxK714svdK8, 06:08–11:42Z, oEmbed author "Pakistan Cricket");
  // /live is empty right now because today's play ended — channel-embed
  // follows /live, so the next match plays automatically. Quality
  // unverified (no yt-dlp).
  { name: 'Pakistan Cricket', nameBn: 'পাকিস্তান ক্রিকেট', cat: 'sports', youtubeId: 'QJyiJqDUJWs', liveChannel: 'UCpNzXJ5jpcJojC5mHQvGA8w' } /* v460: current relive live verified, oEmbed 200 */,
  // v255 sports (user 2026-12-13: football/cricket live TV): official
  // match-live channels, channel-embed follows current/upcoming match;
  // auto-shift covers off-match times. IDs verified 2026-12-13 via
  // channel page; LaLiga live verified (Atletico vs Valencia previa).
  { name: 'ICC Cricket', nameBn: 'আইসিসি ক্রিকেট', cat: 'sports', youtubeId: '_ECVhD6r-bU', liveChannel: 'UCt2JXOLNxqry7B_4rRZME3Q' } /* v460: current live verified, oEmbed 200 */,
  { name: 'Sri Lanka Cricket', nameBn: 'শ্রীলঙ্কা ক্রিকেট', cat: 'sports', liveChannel: 'UCJA-NQ4MtcRIog66wziD8fA' },
  { name: 'Windies Cricket', nameBn: 'ওয়েস্ট ইন্ডিজ ক্রিকেট', cat: 'sports', liveChannel: 'UC2MHTOXktfTK26aDKyQs3cQ' },
  { name: 'Cricket Nepal', nameBn: 'নেপাল ক্রিকেট', cat: 'sports', liveChannel: 'UC5py7qz_RG5ts9oWC-_iLMQ' },
  { name: 'FIFA', nameBn: 'ফিফা ফুটবল', cat: 'sports', liveChannel: 'UCpcTrCXblq78GZrTUTLWeBw' },
  { name: 'AFC Hub', nameBn: 'এএফসি ফুটবল', cat: 'sports', liveChannel: 'UCJD_ajImG_lpeuK6WTvYI0A' },
  { name: 'UEFA', nameBn: 'উয়েফা ফুটবল', cat: 'sports', liveChannel: 'UCyGa1YEx9ST66rYrJTGIKOw' },
  { name: 'LaLiga', nameBn: 'লা লিগা', cat: 'sports', liveChannel: 'UCTv-XvfzLX3i4IGWAm4sbmA' },
  // v258: liveChannel was UCpryVRk_VDudG8SHXgWcG0w = Arsenal's channel
  // (oEmbed author "Arsenal", @Arsenal), not Premier League — corrected
  // to official @premierleague channel UCG5qGWdu8nIRZqJ_GgDwQ-w
  // (canonical link + page title "Premier League" verified 2026-12-13;
  // not live at check time, embed follows when it goes live).
  { name: 'Premier League', nameBn: 'প্রিমিয়ার লিগ', cat: 'sports', liveChannel: 'UCG5qGWdu8nIRZqJ_GgDwQ-w' },
  { name: 'Bundesliga', nameBn: 'বুন্দেসলিগা', cat: 'sports', liveChannel: 'UC6UL29enLNe4mqwTfAyeNuw' },
  { name: 'Serie A', nameBn: 'সেরি আ', cat: 'sports', liveChannel: 'UCxfPjORdISQSn2fV8tcVmgA' },
  { name: 'Ligue 1', nameBn: 'লিগ ১', cat: 'sports', liveChannel: 'UCQsH5XtIc9hONE1BQjucM0g' },
  { name: 'Olympics', nameBn: 'অলিম্পিক', cat: 'sports', liveChannel: 'UC_kdjhHnkUbSImMrezjRyDQ' },
  // v85: ID refreshed 2026-12-06 20:00 sweep — old zImz0LnYZk0 ended
  // 2026-12-06T11:22:48Z; new sPt0Eehxh5s verified: oEmbed author
  // "Aaj Tak", isLiveNow:true, play OK, started 2026-12-06T12:46:38Z,
  // max 720p, embedding allowed.
  // v106: ID refreshed 2026-12-07 12:30 sweep — old GKKzSt3qNf8 ended
  // 2026-12-07T06:34:14Z; new g-_YeujpQmA verified: oEmbed author
  // "Aaj Tak", isLive:true, play OK, started 2026-12-07T06:40:06Z,
  // max 1080p, embedding allowed. Re-verified still live 12:45 sweep.
  // v111: ID refreshed 2026-12-07 13:30 sweep — old g-_YeujpQmA ended
  // 2026-12-07T07:21:08Z; new ouhWhVRI0JI verified: oEmbed author
  // "Aaj Tak", isLive:true, play OK, started 2026-12-07T06:17:30Z,
  // max 720p, embedding allowed.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old DAANxTM7GUU ended
  // 2026-12-08T05:08:37Z; new 6WVPaMPvRmI verified: oEmbed author "Aaj Tak",
  // isLiveNow:true, play OK, started 2026-12-08T05:15:35Z, max 1080p,
  // embedding allowed.
  // v176: ID refreshed 2026-12-08 18:15 sweep — old Zi23b2h9w8M ended
  // 2026-12-08T08:07:37Z (Akhilesh Yadav event live); new Nq2wYlWFucg
  // verified strict: oEmbed author "Aaj Tak", isLiveNow:true, play OK,
  // started 2022-11-20T19:08:04Z (unbroken 24/7 run), max 1080p,
  // embedding allowed, channelId matches, "Aaj Tak LIVE TV".
  { name: 'Aaj Tak', nameBn: 'আজ তক', cat: 'in', youtubeId: 'Nq2wYlWFucg', liveChannel: 'UCt4t-jeY85JegMlZ-E5UWtA' },
  { name: 'Al Jazeera English', nameBn: 'আল জাজিরা ইংলিশ', cat: 'intl', youtubeId: 'gCNeDWCI0vo', liveChannel: 'UCNye-wNBqNL5ZzHSJj3l8Bg' },
  { name: 'DW News', nameBn: 'ডিডব্লিউ নিউজ', cat: 'intl', youtubeId: 'LuKwFajn37U', liveChannel: 'UCknLrEdhRCp1aegoMqRaCZg' },
  { name: 'TRT World', nameBn: 'টিআরটি ওয়ার্ল্ড', cat: 'intl', youtubeId: 'inJSphFFhaw', liveChannel: 'UC7fWeaHhqgM4Ry-RMpM2YYw' },
  { name: 'Sky News', nameBn: 'স্কাই নিউজ', cat: 'intl', youtubeId: '53SxFKpbKDE', liveChannel: 'UCoMdktPbSTixAyNGwb-UYkQ' },
  { name: 'ABC News Australia', nameBn: 'এবিসি নিউজ অস্ট্রেলিয়া', cat: 'intl', youtubeId: 'vOTiJkg1voo', liveChannel: 'UCVgO39Bk5sMo66-6o6Spn6Q' },
  // v32: back as a channel-embed — ABC News US rotates a new live ID
  // daily, so no stored video ID can stay valid; the channel-embed
  // always serves the current live. Verified from @ABCNews.
  // v62: ID refreshed 2026-12-06 12:15 sweep — old mTfzYmGyvR4 ended
  // 2026-12-03T18:52Z; new KQhNZQ_Uag8 verified: oEmbed author "ABC
  // News", isLive:true, play OK, unbroken 24/7 run since 2026-10-24,
  // max 720p, embedding allowed.
  { name: 'ABC News Live', nameBn: 'এবিসি নিউজ লাইভ', cat: 'intl', youtubeId: 'KQhNZQ_Uag8', liveChannel: 'UCBi2mrWuNuyYy4gbM6fU18Q' },
  // v176: ID refreshed 2026-12-08 18:15 sweep — old l4YcgWusdwk ended
  // 2026-12-08T11:46:44Z; new eH6alBeXhEc verified: oEmbed author
  // "NBC News", isLiveNow:true, play OK, started 2026-12-08T11:46:42Z,
  // max 1080p, embedding allowed, channelId matches, "LIVE: NBC News
  // NOW - Dec. 8". NBC rotates the live ID ~daily, so the
  // channel-embed always serves the current live.
  // v199: ID refreshed 2026-12-09 17:30 sweep — old eH6alBeXhEc ended
  // 2026-12-08T22:59:54Z (daily stream); new 4badlWVugoY verified: /live
  // top + watch-page isLiveNow:true, channelId matches, started
  // 2026-12-08T22:59:12Z, "LIVE: NBC News NOW".
  // v200: ID refreshed 2026-12-09 18:30 sweep — old 4badlWVugoY ended
  // 2026-12-09T11:59:01Z; new RP4vFAkGZTU verified: /live top + oEmbed
  // author "NBC News" + watch-page isLiveNow:true, channelId matches,
  // started 2026-12-09T11:55:39Z, "LIVE: NBC News NOW - Dec. 9".
  // v217: ID refreshed 2026-12-10 22:05 sweep — old RP4vFAkGZTU ended; new 60WXsWIw0xI verified live, 1080p, oEmbed 200.
  // v224: ID refreshed 2026-12-11 10:30 sweep — D2Dur_SJJfE ended (Dec-10 stream, is_live False); new unq2Ru7QiPw verified live, oEmbed author "NBC News", watch-page isLiveContent:true/isLive:true, started 2026-12-10T22:59:03Z, "LIVE: NBC News NOW".
  // v226: ID refreshed 2026-12-11 18:15 sweep — unq2Ru7QiPw ended
  // (is_live False); new j5pD7l8uHC8 verified live, oEmbed author
  // "NBC News", channelId matches, playable_in_embed, 1080p,
  // "LIVE: NBC News NOW - Dec. 11".
  // v232: ID refreshed 2026-12-12 05:00 sweep — j5pD7l8uHC8 ended (is_live False); new _JtO0FyJJE8 verified live, oEmbed author "NBC News", channelId matches, playableInEmbed, started 2026-12-11T22:58:59Z, "LIVE: NBC News NOW - Dec. 11".
  // v316: ID refreshed 2026-12-14 17:45 sweep — _JtO0FyJJE8 dead (recording not available); new PeqgSUcNwXo verified live, oEmbed author "NBC News", channelId matches, playableInEmbed, isLiveContent/isLive true, started 2026-12-14T11:41:39Z, "LIVE: NBC News NOW - Dec. 14".
  // v326: ID refreshed 2026-12-15 05:00 sweep — PeqgSUcNwXo ended (is_live False); new xZEcWK5nezA verified live, oEmbed author "NBC News", channelId matches, playableInEmbed, isLiveContent/isLive true, started 2026-12-14T22:59:26Z, "LIVE: NBC News NOW - Dec. 14".
  // v334 NBC_REFRESH_V334: ID refreshed 2026-12-15 18:15 sweep — xZEcWK5nezA ended (is_live False); new p2UYWjuci6g verified live (/live resolves, oEmbed 200 author "NBC News", watch-page isLiveContent/isLive true, playableInEmbed, channelId matches, 1080p, started 2026-12-15T11:33:35Z, "LIVE: NBC News NOW - Dec. 15").
  // v343 LIVE_REFRESH_V343: ID refreshed 2026-12-16 09:30 sweep — p2UYWjuci6g ended (is_live False); new WIADwJfzc90 verified live, oEmbed 200 author "NBC News", channelId matches, playableInEmbed, 1080p.
  // v348 NBC_REFRESH_V348: re-applied after concurrent v347 smooth push clobbered v347 NBC refresh; WIADwJfzc90 ended, YW-ZH8IGBt8 verified live, oEmbed 200 author "NBC News", channelId matches, playableInEmbed, 1080p (17:30 sweep).
  // v357 NBC_REFRESH_V357: ID refreshed 2026-12-17 17:30 sweep — Mfm4BU605KA ended (post_live); new xjkCRAqEJ0Y verified live (/live resolves, oEmbed 200 author "NBC News").
  // v410 DESH_NBC_REFRESH_V410: xjkCRAqEJ0Y ended (is_live False); rUIBfI8AZxM verified live same channel (/live resolves, oEmbed 200 author "NBC News", watch isLive true, 1080p).
  // v412 NBC_REFRESH_V412: rUIBfI8AZxM ended (post_live/unlisted, 2026-12-18 17:45 sweep); 7r0nbR3nnaA verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", "LIVE: NBC News NOW - Dec. 18").
  // v415 NBC_REFRESH_V415: 7r0nbR3nnaA ended (is_live False, 2026-12-19 05:00 sweep); UcCVR3sMY24 verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", "LIVE: NBC News NOW - Dec. 18").
  // v442 NBC_REFRESH_V442: UcCVR3sMY24 dead (live recording not available, 2026-12-21 17:30 sweep); AeOUDFwDesE verified live same channel (/live resolves, is_live, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 21").
  // v447 NBC_REFRESH_V447: k0GEj6r44RI ended (post_live, 2026-12-23 05:00 Dhaka sweep); wlAikcwiWX4 verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 22").
  // v454 NBC_REFRESH_V454: wlAikcwiWX4 ended (post_live, 2026-12-23 18:30 Dhaka sweep); PrbfQAH9cuI verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 23").
  // v455 NBC_REFRESH_V455: PrbfQAH9cuI ended (post_live, 2026-12-24 05:00 Dhaka sweep); GjyqH4l9f0o verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 23").
  // v459 NBC_REFRESH_V459: GjyqH4l9f0o ended (post_live, 2026-12-24 17:30 Dhaka sweep); k54oR7xMh8w verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 24").
    // v462 NBC_REFRESH_V462: k54oR7xMh8w ended (post_live, 2026-12-25 05:00 Dhaka sweep); UPEbQPRHpOs verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, playableInEmbed, 1080p, "LIVE: NBC News NOW - Dec. 24").
  // v468 NBC_REFRESH_V468: UPEbQPRHpOs ended (post_live, 2026-12-25 17:45 Dhaka sweep); 2u1tIBwoSN0 verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, playableInEmbed, 1080p, "LIVE: NBC News NOW - Dec. 25").
  // v474 NBC_REFRESH_V474: 2u1tIBwoSN0 ended (post_live, 2026-12-26 05:30 Dhaka sweep); NgpfFUWr7Z0 verified live same channel (/live resolves, is_live True, oEmbed 200 author "NBC News", channelId matches, 1080p, "LIVE: NBC News NOW - Dec. 25").
  // v493 NBC_REFRESH_V493: EwXNAwQ4c6k ended (post_live, 2026-12-29 05:00 sweep); HSplYUJSUqg verified live same channel (/live resolves, is_live, 1080p, oEmbed 200 author "NBC News").
  // v504 NBC_REFRESH_V504: gmSty9uJ7o4 ended (post_live, 2026-12-30 17:30 sweep); SqO0I8_51YI verified live same channel (/live top, is_live, 1080p, oEmbed 200 author "NBC News").
  // v505 NBC_REFRESH_V505: SqO0I8_51YI ended (post_live, 2026-12-31 05:00 sweep); ql2DcH9hRqg verified live same channel (/live top, is_live, 1080p, oEmbed 200 author "NBC News").
  { name: 'NBC News NOW', nameBn: 'এনবিসি নিউজ নাউ', cat: 'intl', youtubeId: 'ql2DcH9hRqg', liveChannel: 'UCeY0bbntWzzVIaj2z3QigXg' },
  // v53: CBC News + Fox Weather + CBS News 24/7 — verified 2026-12-05
  // 22:00 sweep (re-verified from 21:45 queue): CBC oEmbed "CBC News",
  // isLiveNow:true, 1080p, unbroken since 2025-04-10; Fox Weather
  // oEmbed "FOX Weather", 1080p, unbroken since 2024-07-03; CBS
  // oEmbed "CBS News", isLiveNow:true, 480p max (official stream
  // quality), unbroken since 2026-12-04. All embedding allowed.
  // 2026-12-06 03:45 sweep: fixed ID i-CxHWy-Plc ended 2026-12-05
  // 21:26Z (now UNPLAYABLE); /live next stream starts 2026-12-07
  // 12:55Z — liveChannel embed auto-follows when it starts, so CBS
  // is KEPT (tile loops the uploads playlist meanwhile). Re-check
  // after 2026-12-07 12:55Z.
  // v344 CBC_DEAD_ID_V344: stored ID 5vfaDsMhCF4 dead (live recording not available, 2026-12-16 12:15 sweep), channel not live then — dead fixed ID REMOVED; liveChannel embed follows next live.
  { name: 'CBC News', nameBn: 'সিবিসি নিউজ', cat: 'intl', liveChannel: 'UCuFFtHWoLl5fauMMD5Ww2jA' },
  { name: 'Fox Weather', nameBn: 'ফক্স ওয়েদার', cat: 'intl', youtubeId: 'wt6SIE7BXS8', liveChannel: 'UC1FbPiXx59_ltnFVx7IxWow' },
  // v176: ID refreshed 2026-12-08 18:15 sweep — old 70YWHdZlO7I ended
  // 2026-12-08T11:56:49Z; new ep_R2F9KSvg verified: oEmbed author
  // "CBS News", isLiveNow:true, play OK, started 2026-12-08T12:00:39Z,
  // max 480p (official stream quality), embedding allowed, channelId
  // matches, "LIVE: Breaking News and Top Stories on CBS News 24/7".
  // v199: ID refreshed 2026-12-09 17:30 sweep — old ep_R2F9KSvg ended
  // 2026-12-08T23:59:56Z (daily stream); new cKcPzUlBzvw verified: /live
  // top + watch-page isLiveNow:true, channelId matches, started
  // 2026-12-08T23:59:51Z, "LIVE: Breaking News and Top Stories on CBS
  // News 24/7".
  // v200: ID refreshed 2026-12-09 18:30 sweep — old cKcPzUlBzvw ended
  // 2026-12-09T11:59:29Z; new u3SSXSGfZLg verified: /live top + oEmbed
  // author "CBS News" + watch-page isLiveNow:true, channelId matches,
  // started 2026-12-09T11:59:14Z, "LIVE: Breaking News and Top Stories
  // on CBS News 24/7".
  // v224: ID refreshed 2026-12-11 10:30 sweep — 52AopC7KVIM ended (is_live False); new SezkeBF1Pd8 verified live, oEmbed author "CBS News", watch-page isLiveContent:true/isLive:true, started 2026-12-11T00:02:30Z, "LIVE: Breaking News and Top Stories on CBS News 24/7".
  // v229: ID refreshed 2026-12-11 18:30 sweep — SezkeBF1Pd8 ended (is_live False); new MzCMYABHGss verified live via /live + oEmbed author "CBS News", channelId matches, playable_in_embed, age 0, 720p, started 2026-12-11T12:26:05Z, "LIVE: Breaking News and Top Stories on CBS News 24/7".
  { name: 'CBS News 24/7', nameBn: 'সিবিএস নিউজ ২৪/৭', cat: 'intl', liveChannel: 'UC8p1vwvWtl6T73JiExfWs1g' },
  // v56: GB News — verified 2026-12-05 22:15 queue, re-verified 22:30
  // sweep: oEmbed author "GBNews", isLiveNow:true, embedding allowed,
  // title "GB News: Watch GB News LIVE and FREE 24/7", one unbroken
  // run since 2026-10-12 (~54 days). Max quality 480p — that is the
  // official stream's quality (same precedent as CBS News 24/7).
  // Fixed ID only: /live rotates through time-boxed programmes.
  { name: 'GB News', nameBn: 'জিবি নিউজ', cat: 'intl', youtubeId: 'EDbWwVR7i9Q' },
  // v58: TalkTV — verified 2026-12-06 03:45 sweep: @TalkTV /live top
  // DFYaNjzI1aI, oEmbed author "TalkTV", isLiveNow:true, embedding
  // allowed, title "LIVE: Talk 24/7", one unbroken run since
  // 2024-04-27T09:53Z (~2.5 years). Max quality 1080p. UK talk/news,
  // liveChannel so the embed follows the current live.
  { name: 'TalkTV', nameBn: 'টকটিভি', cat: 'intl', youtubeId: 'DFYaNjzI1aI', liveChannel: 'UCm0yTweyAa0PwEIp0l3N_gA' },
  { name: 'Euronews English', nameBn: 'ইউরোনিউজ ইংলিশ', cat: 'intl', youtubeId: 'pykpO5kQJ98', liveChannel: 'UCSrZ3UV4jOidv8ppoVuvW9Q' },
  { name: 'NHK WORLD-JAPAN', nameBn: 'এনএইচকে ওয়ার্ল্ড-জাপান', cat: 'intl', youtubeId: 'IimtbuqYIE8', liveChannel: 'UCSPEjw8F2nQDtmUKPFNF7_A' },
  { name: 'CNA', nameBn: 'সিএনএ', cat: 'intl', youtubeId: '-PWMxjBgr0k', liveChannel: 'UC83jt4dlz1Gjl58fzQrrKZg' },
  { name: 'FRANCE 24 English', nameBn: 'ফ্রান্স ২৪ ইংলিশ', cat: 'intl', youtubeId: 'HvZt-nh9sGg', liveChannel: 'UCQfwfsi5VrQ8yKZ-UWmAEFg' },
  // v417 BBC_GEO_ARIRANG_V417: BBC News YouTube live is limited to
  // UK/US/Australia/Kenya/Nigeria/Poland, so it cannot play in
  // Bangladesh and counts as dead here. Replaced with Arirang TV:
  // official author, /live top hvVlyZ5GiE8, is_live, embedding allowed,
  // 1080p, worldwide 24/7 stream running since 2026-07-10.
  { name: 'Arirang TV', nameBn: 'আরিরাং টিভি', cat: 'intl', youtubeId: 'hvVlyZ5GiE8', liveChannel: 'UC-PHIZjV-oX8H7zD1cCN2NQ' },
  { name: 'Makkah Live', nameBn: 'মক্কা লাইভ', cat: 'rel', youtubeId: 'IsJTAdC3-Jw', liveChannel: 'UCos52azQNBgW63_9uDJoPDA' },
  // v188: ID refreshed 2026-12-08 20:45 sweep — old 10aUPlTW8wQ ENDED
  // 2026-12-06T15:25:16Z (watch-page endTimestamp; it was the ended
  // recording). New 27cln-IxOGo verified: /live top + oEmbed 200
  // author "قناة السنة النبوية" + standing live title "بث مباشر ||
  // قناة السنة النبوية Madinah Live HD"; watch page shows no ended /
  // upcoming markers (bot-check hides live flags — see v187 notes).
  { name: 'Madinah Live', nameBn: 'মদিনা লাইভ', cat: 'rel', liveChannel: 'UCROKYPep-UuODNwyipe6JMw' },
  // v477 MADANI_REFRESH_V477: official HLS master.m3u8 404 (2026-12-26 19:15 sweep, referer check too) — switched to official YouTube liveChannel UC0AMtPKwU61uDs--L04_kfQ (linked from madanichannelbangla.tv; last live GYazwTbC_9k Dec 21-25, embed follows next live).
  { name: 'Madani Channel Bangla', nameBn: 'মাদানী চ্যানেল বাংলা', cat: 'rel', liveChannel: 'UC0AMtPKwU61uDs--L04_kfQ' },
  { name: 'Al Jazeera Arabic', nameBn: 'আল জাজিরা আরবি', cat: 'intl', youtubeId: 'FelGGahCbS8', liveChannel: 'UCfiwzLy-8yKzIbsmZTzxDgw' },
  // v33: Al Jazeera Mubasher DELETED — no live stream since 2026-01-31
  // (v30 + v33 audits agree); its streams tab top item is not even a
  // live video. Deleted per the user's rule.
  { name: 'Bloomberg TV', nameBn: 'ব্লুমবার্গ টিভি', cat: 'intl', youtubeId: 'QB5BNdBFujE', liveChannel: 'UCIALMKvObZNtJ6AmdCLP7Lg' },
  { name: 'CGTN', nameBn: 'সিজিটিএন', cat: 'intl', youtubeId: '0i7n3r01L2U', liveChannel: 'UCgrNz-aDmcr2uuto8_DL2jg' },
  // v440 LIVE_FIX_V440: stored ID 8aw1QnkbgRU dead (live recording not available, 2026-12-21 16:15 sweep), channel /live top kKAmFBxgwdw upcoming only — dead fixed ID REMOVED; liveChannel embed follows next live.
  { name: 'CGTN Europe', nameBn: 'সিজিটিএন ইউরোপ', cat: 'intl', liveChannel: 'UCj0TppyxzQWm9JbMg3CP8Rg' },
  { name: 'Sky News Arabia', nameBn: 'স্কাই নিউজ আরবিয়া', cat: 'intl', youtubeId: 'ppgTP8xQQsM', liveChannel: 'UCIJXOvggjKtCagMfxvcCzAA' },
  { name: 'Africanews', nameBn: 'আফ্রিকানিউজ', cat: 'intl', youtubeId: 'NQjabLGdP5g', liveChannel: 'UC1_E8NeF5QHY2dtdLRBCCLA' },
  // v53: CNN Headlines REMOVED (user-approved 2026-12-05 22:10 — the 22:00
  // sweep found it playing the same stream as CNN).
  // v87: CNN itself REMOVED 2026-12-06 — the 20:21 tap test showed the
  // YouTube iframe error "Video unavailable / The uploader has not made
  // this video available in your country" (geo-blocked), and the user
  // said no outside-world channels for now. No replacement (BD only).
  // v59: CNBC Marathon — verified 2026-12-06 07:45 sweep: oEmbed author
  // "CNBC", isLiveNow:true, play OK, title "LIVE: CNBC Marathon -
  // Documentaries and deep dives 24/7", one unbroken run since
  // 2022-11-07, max 1080p, embedding allowed. @CNBC /live serves the
  // same ID. Same marathon-stream precedent as CNN Originals 24/7
  // (v43): stored youtubeId ONLY, no liveChannel.
  { name: 'CNBC', nameBn: 'সিএনবিসি', cat: 'intl', youtubeId: '9NyxcX3rhQs' },
  // v30: ABC News Live was removed (stored ID gN0PZCe-kwQ dead, ended
  // 2024-05-21); v32 re-added it below as a channel-embed.
  { name: 'Al Arabiya', nameBn: 'আল আরাবিয়া', cat: 'intl', hlsUrl: 'https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8' },
  { name: 'Al Hadath', nameBn: 'আল হাদাথ', cat: 'intl', hlsUrl: 'https://live.alarabiya.net/alarabiapublish/alhadath.smil/playlist.m3u8' },
  { name: 'Al Arabiya Business', nameBn: 'আল আরাবিয়া বিজনেস', cat: 'intl', hlsUrl: 'https://live.alarabiya.net/alarabiapublish/aswaaq.smil/playlist.m3u8' },
  { name: 'Al Arabiya Programs', nameBn: 'আল আরাবিয়া প্রোগ্রামস', cat: 'intl', hlsUrl: 'https://live.alarabiya.net/alarabiapublish/aaprograms.smil/playlist.m3u8' },
  // v30: Al Arabiya English — verified 2026-12-03: oEmbed author
  // "Al Arabiya English", isLive:true, no end, max 1080p. v32 converted
  // it to a channel-embed.
  // v199: Al Arabiya English -> channel-embed 2026-12-09 17:30 sweep —
  // stored myaZvuxuNV4 ENDED 2026-12-03T22:11:17Z; /live top OUggQLoZ21o
  // ALSO ended 2026-12-08T22:04:19Z — no verified live right now, so
  // channel-embed (follows /live automatically when it goes live again).
  // Re-add a stored ID when a live verifies.
  { name: 'Al Arabiya English', nameBn: 'আল আরাবিয়া ইংলিশ', cat: 'intl', liveChannel: 'UCIZJ9a6P_nxCFJTmL0gh_IQ' },
  // v43: ID refreshed 2026-12-05 17:19 sweep — old FQv0XKowp7E dead
  // ("This live stream recording is not available"); new zfKtf_dFhIE
  // verified: oEmbed author "India Today", isLive:true, play OK,
  // started 2026-12-05T11:25Z, max 720p, embedding allowed.
  // v62: ID refreshed 2026-12-06 12:15 sweep — old zfKtf_dFhIE ended
  // 2026-12-05T15:48Z; new qzhs6NIrEOE verified: oEmbed author
  // "India Today", isLive:true, play OK, started 2026-12-06T06:01:08Z,
  // max 1080p, embedding allowed.
  // v83: ID refreshed 2026-12-06 18:30 sweep — old yJKbDLwdoHg ended
  // 2026-12-06T12:12:13Z (UNPLAYABLE: 'This live stream recording is not
  // available'); new XVAUtXcIK9I verified: oEmbed author "India Today",
  // isLive:true, play OK, started 2026-12-06T12:06:33Z, embedding allowed.
  // v86: ID refreshed 2026-12-06 20:15 sweep — old XVAUtXcIK9I ended
  // 2026-12-06T13:18:08Z; new 2yOnjnoBEmA verified: oEmbed author
  // "India Today", isLive:true, play OK, started 2026-12-06T12:55:21Z,
  // max 720p, embedding allowed.
  // v33: +5 Indian 24/7 news channels — all verified live 2026-12-03
  // (oEmbed official author + isLive:true, started today). They fill
  // the slots left by the deleted entertainment channels, so the list
  // grows instead of shrinking.
  // v62: ID refreshed 2026-12-06 12:15 sweep — old SB_RkEi82ak ended
  // 2026-12-03T17:56Z; new z05TMSGLP_M verified: oEmbed author "WION",
  // isLive:true, play OK, started 2026-12-06T02:55:28Z, max 720p,
  // embedding allowed.
  // v62: ID refreshed 2026-12-06 12:15 sweep — old fAYkoS_r81M ended
  // 2026-12-04T02:29Z; new k-I8VKB9DWc verified: oEmbed author "NDTV",
  // isLive:true, play OK, started 2026-12-06T06:18:56Z, max 1080p,
  // embedding allowed.
  // v80: ID refreshed 2026-12-06 16:30 sweep — old k-I8VKB9DWc ended
  // 2026-12-06T10:23:11Z; new Txkbc7sNkLE verified: oEmbed author "NDTV",
  // isLiveNow:true, play OK, started 2026-12-06T08:59:03Z, max 1080p,
  // embedding allowed. Topic-titled rolling live (same pattern as v33/v39).
  // v86: ID refreshed 2026-12-06 20:15 sweep — old Txkbc7sNkLE ended
  // 2026-12-06T13:39:36Z; new LXfURwLa4EU verified: oEmbed author
  // "NDTV", isLiveNow:true, play OK, started 2026-12-06T14:00:27Z,
  // max 1080p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v164: ID refreshed 2026-12-08 12:05 sweep — old xHZSwfsgBJg ended
  // 2026-12-08T05:57:23Z (watch page: isLive false, endTimestamp present);
  // new ufuzI8g93vg verified: /live top + oEmbed author "NDTV" +
  // watch page isLiveNow:true / isLiveContent:true, play OK, started
  // 2026-12-08T05:40:16Z, embedding allowed.
  // v174: ID refreshed 2026-12-08 15:00 sweep — old ufuzI8g93vg ended
  // 2026-12-08T07:08:20Z (watch page: isLive false, endTimestamp present);
  // new E7eKpyyC6nc verified: /live top + oEmbed author "NDTV" +
  // watch page isLiveNow:true / isLiveContent:true, play OK, started
  // 2026-12-08T08:47:30Z, max 1080p, embedding allowed.
  // v186: ID refreshed 2026-12-08 20:00 sweep — old E7eKpyyC6nc ended
  // ("PM Modi LIVE: BJP-SAD rally"; watch page: no live flag at all);
  // new ZMhvU-j-KPw verified: /live top (count 19) + oEmbed 200 +
  // watch page isLive:true / isLiveContent:true, play OK, started
  // 2026-12-08T13:52:03Z, channelId matches, "WATCH LIVE: Owaisi
  // Questions Akhilesh Over Ayodhya Visit | NDTV".
  // v187: ID refreshed 2026-12-08 20:15 sweep — ZMhvU-j-KPw (set only
  // 15 min earlier at v186) already ended (watch page: no live flag);
  // new 4WrsK8_CBrg verified: /live top + oEmbed author "NDTV" +
  // watch-page "298 watching now" / isLive:true, channelId
  // UCZFMm1mMw0F81Z37aaEzTUA matches, "WATCH LIVE: Saints Clash With
  // Police As Akhilesh Yadav Reaches Hanumangarhi | Dimple Yadav".
  // v199: ID refreshed 2026-12-09 17:30 sweep — old 4WrsK8_CBrg ended
  // 2026-12-08T15:16:39Z; new zVQyjBOtOEM verified: /live top + oEmbed +
  // watch-page isLiveNow:true, channelId matches, started
  // 2026-12-09T11:17:01Z, "LIVE: EAM S Jaishankar Addresses Second
  // Aravalli Summit at JNU".
  // v217: ID refreshed 2026-12-10 22:05 sweep — old zVQyjBOtOEM ended; new ISxk0PsaYOE verified live, 1080p, oEmbed 200.
  // v258: stored 1xV1HTTNFX8 dead ("live stream recording is not
  // available", confirmed twice 2026-12-13 19:00 sweep); channel runs
  // rotating topic lives, no genuine 24/7 ID — dead fixed ID REMOVED;
  // liveChannel embed stays and follows the current live.
  { name: 'NDTV 24x7', nameBn: 'এনডিটিভি ২৪x৭', cat: 'in', liveChannel: 'UCZFMm1mMw0F81Z37aaEzTUA' },
  // v62: ID refreshed 2026-12-06 12:15 sweep — old N8Rw749J99Y ended
  // 2026-12-04T03:40Z; new giTvfpbaWm8 verified: oEmbed author
  // "Republic World", isLive:true, play OK, started 2026-12-06T05:22:45Z,
  // max 480p, embedding allowed.
  // v82: ID refreshed 2026-12-06 18:00 sweep — old bHVn5b4G7Qs ended
  // 2026-12-06T11:17:32Z; new cP1m6iXtTjI verified: oEmbed author
  // "Republic World", isLiveNow:true, play OK, started
  // 2026-12-06T11:14:03Z, max 1080p, embedding allowed.
  // v111: ID refreshed 2026-12-07 13:30 sweep — old edfqAP_d2fo ended
  // 2026-12-07T07:07:14Z; new O1F2EGYfGjE verified: oEmbed author
  // "Republic World", isLive:true, play OK, started 2026-12-07T07:20:28Z,
  // max 1080p, embedding allowed.
  // v73: ID refreshed 2026-12-06 13:51 sweep — old JZjGdpZji3E ended
  // 2026-12-06T07:10Z; new DQIvs2YaFTA verified: oEmbed author
  // "ABP NEWS", isLive:true, play OK, started 2026-12-06T07:50:01Z,
  // max 720p, embedding allowed.
  // v81: ID refreshed 2026-12-06 17:00 sweep — old DQIvs2YaFTA ended
  // 2026-12-06T11:04:12Z; new _7cZLnSFrTA verified: oEmbed author
  // "ABP NEWS", isLive:true, play OK, started 2026-12-06T11:08:24Z,
  // max 720p, embedding allowed.
  // v86: ID refreshed 2026-12-06 20:15 sweep — old _7cZLnSFrTA ended
  // 2026-12-06T12:26:24Z; new ZCkAfNaGe64 verified: oEmbed author
  // "ABP NEWS", isLive:true, play OK, started 2026-12-06T14:21:29Z,
  // max 720p, embedding allowed.
  // v154: ID refreshed 2026-12-08 10:15 sweep — old kWZiQQFcQgc ended
  // 2026-12-08T04:21:35Z; new Igvin81uomo verified: oEmbed author
  // "ABP NEWS", isLive:true, play OK, started 2026-12-08T04:27:40Z,
  // max 1080p, embedding allowed, channelId matches liveChannel.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old Igvin81uomo ended
  // 2026-12-08T05:21:12Z; new zWTvT5PRA0M verified: oEmbed author "ABP NEWS",
  // isLiveNow:true, play OK, started 2026-12-08T05:20:22Z, max 720p,
  // embedding allowed.
  // v164: ID refreshed 2026-12-08 12:05 sweep — old zWTvT5PRA0M ended
  // 2026-12-08T05:45:23Z (watch page: isLive false, endTimestamp present);
  // new ip-SRbCtbSM verified: /live top + oEmbed author "ABP NEWS" +
  // watch page isLiveNow:true / isLiveContent:true, play OK, started
  // 2026-12-08T05:39:15Z, embedding allowed.
  // v174: ID refreshed 2026-12-08 15:00 sweep — old ip-SRbCtbSM ended
  // 2026-12-08T08:11:16Z (watch page: isLive false, endTimestamp present);
  // new wTYBcV2a88M verified: /live top + oEmbed author "ABP NEWS" +
  // watch page isLiveNow:true / isLiveContent:true, play OK, started
  // 2026-12-08T08:50:32Z, max 720p, embedding allowed.
  // v199: ID refreshed 2026-12-09 17:30 sweep — old wTYBcV2a88M ended
  // 2026-12-08T22:33:47Z; new B7F61lZ6dqY verified: /live top + oEmbed +
  // watch-page isLiveNow:true, channelId matches, started
  // 2026-12-09T11:21:16Z, "Chitra Tripathi LIVE".
  // v200: ID refreshed 2026-12-09 18:30 sweep — old B7F61lZ6dqY ended
  // 2026-12-09T12:10:14Z; new _mih9AxCq78 verified: /live top + oEmbed
  // author "ABP NEWS" + watch-page isLiveNow:true, channelId matches,
  // started 2026-12-09T12:30:55Z, "BIG BREAKING on UP Elections LIVE".
  // v217: ID refreshed 2026-12-10 22:05 sweep — old _mih9AxCq78 ended; new _RM2nC4M3VA verified live, 720p, oEmbed 200.
  // v248: ID refreshed 2026-12-13 sweep — old 6oP2wjcxvKk ended
  // 2026-12-13T01:11:54Z (UNPLAYABLE); new QlhN3AJyrxk verified: /live top +
  // oEmbed author "ABP NEWS" + watch-page isLive:true, play OK, channelId
  // matches, started 2026-12-13T05:55:32Z, "100 News LIVE".
  // v265: 2026-12-13 21:00 sweep — ABP News O2X71l8idqI ended; channel runs rotating topic lives (current fylSY_vwa7E), no genuine 24/7 ID — dead fixed ID removed, liveChannel embed follows current live.
  { name: 'ABP News', nameBn: 'এবিপি নিউজ', cat: 'in', liveChannel: 'UCRWFSbif-RFENbBrSiez1DA' },
  // v39: +4 Indian 24/7 news channels (verified 2026-12-05 00:19 sweep:
  // oEmbed official author + isLive:true + play OK + embedding allowed).
  // DD News: one unbroken run since 2026-04-17, "24x7 News Channel",
  // 1080p. Zee News / India TV / NDTV India: channel's current live,
  // 1080p (started 2026-12-04, topic-titled rolling live — same pattern
  // as the v33 Aaj Tak/Republic additions, still live on re-check).
  // v73: ID refreshed 2026-12-06 13:51 sweep — old flH9KDmEDRo ended
  // 2026-12-06T07:18Z; new x2HBJvoFWf8 verified: oEmbed author
  // "Zee News", isLive:true, play OK, started 2026-12-06T07:35:34Z,
  // max 1080p, embedding allowed.
  // v85: ID refreshed 2026-12-06 20:00 sweep — old FwxMBtzqeWI rotated
  // out; new cAMxVAdlWl0 verified: oEmbed author "Zee News",
  // isLiveNow:true, play OK, started 2026-12-06T14:08:40Z, embedding
  // allowed (360p formats in the page snapshot; previous Zee News
  // streams were 1080p).
  // v146: ID refreshed 2026-12-08 00:45 sweep — old BGHnSED0LbM ended
  // 2026-12-07T14:25:29Z (watch page endTimestamp, started 2026-12-07T05:52:28Z);
  // new 5XOx_lqBtHA verified: /live top + oEmbed author "Zee News" +
  // watch page isLiveNow:true, play OK, started 2026-12-07T18:34:42Z,
  // max 1080p, embedding allowed, channelId matches stored liveChannel.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old 5XOx_lqBtHA ended
  // 2026-12-08T05:18:00Z; new xUkIWRpaD7A verified: oEmbed author "Zee News",
  // isLiveNow:true, play OK, started 2026-12-08T05:26:16Z, max 480p,
  // embedding allowed.
  // v73: ID refreshed 2026-12-06 13:51 sweep — old k7HbmrLPARU ended
  // 2026-12-06T07:22Z; new bH05N7J14z8 verified: oEmbed author
  // "IndiaTV", isLive:true, play OK, started 2026-12-06T07:27:52Z,
  // max 1080p, embedding allowed.
  // v80: ID refreshed 2026-12-06 16:30 sweep — old ahN52wqEqIY ended
  // 2026-12-06T10:22:00Z; new 6X6u9JGmAXY verified: oEmbed author
  // "NDTV India", isLiveNow:true, play OK, started 2026-12-06T10:34:23Z,
  // max 1080p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v86: ID refreshed 2026-12-06 20:15 sweep — old 6X6u9JGmAXY ended
  // 2026-12-06T11:45:19Z; new 09FJKGraTkg verified: oEmbed author
  // "NDTV India", isLiveNow:true, play OK, started 2026-12-06T14:11:38Z,
  // max 1080p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v91: ID refreshed 2026-12-06 21:00 sweep — old 09FJKGraTkg ended 2026-12-06T14:49:58Z; new verified live, started 14:51:10Z, 1080p; new _TPbm8t1jok verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v94: ID refreshed 2026-12-06 21:45 sweep — old _TPbm8t1jok ended 2026-12-06T15:39:45Z; new gV6nErm5IzQ verified: oEmbed author "NDTV India" + isLive:true, started 15:16:07Z, 1080p, playableInEmbed:true.
  // v47: +5 Indian 24/7 news channels (verified 2026-12-05 19:19 sweep:
  // oEmbed official author + isLive:true + play OK + embedding allowed;
  // same topic-titled rolling-live pattern as the v33/v39 Indian
  // additions, all still live on re-check days later — each stored with
  // liveChannel so the embed follows the channel's current live).
  // Republic Bharat 1080p (started 2026-12-05T13:24Z); CNN-News18 1080p
  // (13:06Z); News18 India 1080p (13:15Z); Mirror Now 1080p (12:18Z);
  // Zee Business 720p (13:24Z).
  // v82: ID refreshed 2026-12-06 18:00 sweep — old OnpyDmYRvH0 ended
  // 2026-12-06T11:17:18Z; new qYVKtjhAjyk verified: oEmbed author
  // "Republic Bharat", isLiveNow:true, play OK, started
  // 2026-12-06T11:44:29Z, max 720p, embedding allowed.
  // v111: ID refreshed 2026-12-07 13:30 sweep — old c-UWec_mKsA ended
  // 2026-12-07T07:33:33Z; new 1FRyUHTEFvQ verified: oEmbed author
  // "Republic Bharat", isLive:true, play OK, started 2026-12-07T07:31:40Z,
  // max 1080p, embedding allowed.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old -vUQmg3Q5Kc ended
  // 2026-12-08T05:26:37Z; new DysW-Po0VOQ verified: oEmbed author
  // "Republic Bharat", isLiveNow:true, play OK, started 2026-12-08T05:25:36Z,
  // max 1080p, embedding allowed.
  // v73: ID refreshed 2026-12-06 13:51 sweep — old yFsc97VEzRc ended
  // 2026-12-06T07:43Z and is now UNPLAYABLE ("This live stream recording
  // is not available"); new l3joQNRTASc verified: oEmbed author
  // "CNN-News18", isLive:true, play OK, started 2026-12-06T06:06:51Z,
  // max 1080p, embedding allowed.
  // v91: ID refreshed 2026-12-06 21:00 sweep — old l3joQNRTASc ended 2026-12-06T13:39:10Z; new verified live, started 14:22:48Z, 1080p; new NHHnZyNGpUg verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v144: ID refreshed 2026-12-08 00:30 sweep — old aRVvR2HkqFE ended
  // 2026-12-07T13:59:24Z (watch page endTimestamp, "US IRAN WAR LIVE");
  // new Y3F_tOyB-RA verified: /live top (x19) + oEmbed author
  // "CNN-News18", title "LIVE: Pearl Harbor 85th Anniversary | ... |
  // Dec 7 Ceremony". Watch page bot-blocked (LOGIN_REQUIRED) — accepted
  // per BTV v142 / T Sports v143 precedent. Next sweep re-checks.
  // v91: ID refreshed 2026-12-06 21:00 sweep — old Jp2wzxQh8gQ ended 2026-12-06T12:46:29Z; new verified live, started 14:47:52Z, 1080p; new 2FZUQGQPrMs verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old 6Gb4_9e_dX4 ended
  // 2026-12-08T04:48:50Z; new 6VeG2d_PmIg verified: oEmbed author
  // "News18 India", isLiveNow:true, play OK, started 2026-12-08T05:01:11Z,
  // max 720p, embedding allowed. (First /live top H4L30i8sU1c ended
  // 05:35:07Z mid-check; re-resolved to 6VeG2d_PmIg and verified.)
  // v91: ID refreshed 2026-12-06 21:00 sweep — old BcInLZtIFCg ended 2026-12-06T13:55:21Z; new verified live, started 13:55:51Z, 720p; new x3bsnakLRuo verified: oEmbed official author + isLive:true + play OK + embedding allowed.
  // v106: ID refreshed 2026-12-07 12:30 sweep — old EkRbtxaeCss ended
  // 2026-12-07T06:24:13Z; new rF-JTH3LiDM verified: oEmbed author
  // "Zee Business", isLive:true, play OK, started 2026-12-07T06:30:10Z,
  // max 1080p, embedding allowed. Re-verified still live 12:45 sweep.
  // v107: ID refreshed 2026-12-07 13:00 sweep — old rF-JTH3LiDM ended
  // 2026-12-07T06:57:45Z (27-min segment); new _7X58HFgmG0 verified:
  // oEmbed author "Zee Business", isLive:true, play OK, started
  // 2026-12-07T07:00:46Z, max 720p, embedding allowed.
  // v111: ID refreshed 2026-12-07 13:30 sweep — old _7X58HFgmG0 ended
  // 2026-12-07T07:21:45Z (21-min segment); new 8RGcT1_gOhE verified:
  // oEmbed author "Zee Business", isLive:true, play OK, started
  // 2026-12-07T07:29:26Z, max 720p, embedding allowed.
  // v59: News Nation — verified 2026-12-06 07:45 sweep: oEmbed author
  // "News Nation", isLiveNow:true, play OK, title "RJD Cross Voting
  // Row Updates: Lalu Yadav Family…", one unbroken run since
  // 2026-12-05T15:24Z (~19h, still live on re-check), max 1080p,
  // embedding allowed. Rolling Hindi news live, same pattern as the
  // v33/v39 Indian additions — liveChannel so the embed follows the
  // channel's current live when the ID rotates.
  // v80: ID refreshed 2026-12-06 16:30 sweep — old P3luJpehiY4 ended
  // 2026-12-06T10:31:06Z; new C8epxC7Fygc verified: oEmbed author
  // "News Nation", isLiveNow:true, play OK, started 2026-12-06T10:41:03Z,
  // max 720p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v86: ID refreshed 2026-12-06 20:15 sweep — old C8epxC7Fygc ended
  // 2026-12-06T11:45:22Z; new mBKyR0ENpSc verified: oEmbed author
  // "News Nation", isLiveNow:true, play OK, started 2026-12-06T13:28:21Z,
  // max 1080p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v88: ID refreshed 2026-12-06 20:30 sweep — old mBKyR0ENpSc ended
  // 2026-12-06T14:35:48Z; new yU7IezPAn0Y verified: oEmbed author
  // "News Nation", isLiveNow:true, play OK, started 2026-12-06T14:25:42Z,
  // max 1080p, embedding allowed. Topic-titled rolling live (v33/v39 pattern).
  // v94: ID refreshed 2026-12-06 21:45 sweep — old yU7IezPAn0Y ended
  // 2026-12-06T15:44:48Z; new tIUN2R0aXbg verified: oEmbed author
  // "News Nation" + isLive:true, started 15:09:38Z, 1080p,
  // playableInEmbed:true. Topic-titled rolling live (v33/v39 pattern).
  // v78: Firstpost — verified 2026-12-06 16:00 sweep: oEmbed author
  // "Firstpost", isLiveNow:true, play OK, title "LIVE | Houthis Announce
  // Possible Targets…", started 2026-12-06T07:30:24Z, max 1080p, embedding
  // allowed. Major Indian English news (Network18), rolling live, same
  // pattern as the v33/v39 Indian additions — liveChannel so the embed
  // follows the channel's current live when the ID rotates.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old p2uYkQRiOmY ended
  // 2026-12-08T05:02:16Z; new pxlhtTxWvdU verified: oEmbed author "Firstpost",
  // isLiveNow:true, play OK, started 2026-12-08T05:32:14Z, max 1080p,
  // embedding allowed.
  // v76: TV9 Bharatvarsh — verified 2026-12-06 14:45 sweep: oEmbed
  // author "TV9 Bharatvarsh", isLiveNow:true, play OK, title "TV9
  // Bharatvarsh LIVE: Delimitation Bill | PM Modi | RJD | BJP | Rahul
  // Gandhi | Iran US War | Trump", started 2026-12-06T08:17:58Z, max
  // 1080p, embedding allowed. Rolling Hindi news live, same pattern as
  // the v33/v39 Indian additions — the previous live OrOYOYYf1IM (live
  // 2026-12-05) is now PRIVATE (oEmbed 403). liveChannel so the embed
  // follows the channel's current live when the ID rotates.
  // v85: ID refreshed 2026-12-06 20:00 sweep — old ltpVRq2vOCo went
  // PRIVATE (oEmbed 403, same as OrOYOYYf1IM before it); new QDtBcNMdHu8
  // verified: oEmbed author "TV9 Bharatvarsh", isLiveNow:true, play OK,
  // started 2026-12-06T14:02:49Z, max 720p, embedding allowed.
  // v98: ID refreshed 2026-12-07 09:00 sweep — old QDtBcNMdHu8 went
  // oEmbed 403 again (TV9 privates old lives; watch page login-walled);
  // new Y4_jLKAwNi8 verified: oEmbed author "TV9 Bharatvarsh",
  // isLive:true, play OK, started 2026-12-07T03:02:06Z, max 1080p,
  // embedding allowed.
  // v107: ID refreshed 2026-12-07 13:00 sweep — old Y4_jLKAwNi8 went
  // oEmbed 403 again (TV9 privates old lives; watch page login-walled);
  // new 9HteYGwWbPY verified: oEmbed author "TV9 Bharatvarsh",
  // isLive:true, play OK, started 2026-12-07T06:51:41Z, max 720p,
  // embedding allowed.
  // v161: ID refreshed 2026-12-08 11:30 sweep — old 8JlLe1hHjW0 ended
  // 2026-12-08T05:07:20Z; new 6YOgYu3F8Sw verified: oEmbed author
  // "TV9 Bharatvarsh", isLiveNow:true, play OK, started 2026-12-08T05:17:11Z,
  // max 720p, embedding allowed.
  // v53: TV9 Bangla + ABP Ananda — verified 2026-12-05 22:00 sweep
  // (re-verified from 21:45 queue): TV9 oEmbed "TV9 Bangla", 1080p,
  // unbroken since 2025-08-14; ABP oEmbed "ABP ANANDA", 1080p,
  // unbroken since 2022-02-03. FIXED youtubeId only, NO liveChannel:
  // both channels' /live pages rotate to breaking-news streams, so
  // the fixed 24/7 feed IDs are stored instead.
  { name: 'Dunya News', nameBn: 'দুনিয়া নিউজ', cat: 'pk', youtubeId: 'MNBVAYMxFhI', liveChannel: 'UCnMBV5Iw4WqKILKue1nP6Hg' },
  // v47: Samaa TV — verified 2026-12-05 19:19 sweep: oEmbed author
  // "SAMAA TV" + isLive:true + play OK + embedding allowed, 720p, one
  // unbroken run since 2026-11-26 (~9 days), title "SAMAA TV News Live
  // 24/7". Pakistani news, watched in Bangladesh.
  { name: 'Samaa TV', nameBn: 'সামা টিভি', cat: 'pk', youtubeId: 'aiod9yHW7kU', liveChannel: 'UCJekW1Vj5fCVEGdye_mBN6Q' },
  // v53: 24 News HD + Neo News — verified 2026-12-05 22:00 sweep
  // (re-verified from 21:45 queue): 24 News oEmbed "24 News HD",
  // 720p, unbroken since 2026-12-05T02:01Z; Neo oEmbed "Neo News
  // Live", 720p, unbroken since 2026-12-05T12:15Z. Pakistani news,
  // both embedding allowed.
  // v58: 24 News HD fixed ID refreshed 2026-12-06 03:45 sweep —
  // tfPBV4OsYU0 went PRIVATE (oEmbed 403); replaced with the latest
  // playable live recording g_nGvrIEGJ4 (oEmbed "24 News HD", 1080p,
  // embedding allowed, ended 2026-12-05T13:41Z). liveChannel embed is
  // primary; the fixed ID is only the fallback.
  // v97: stored ID _dKZtT4PD2I DEAD 2026-12-07 06:00 sweep (oEmbed 403);
  // /live top SCcSb4hIO4U also ended 2026-12-06T11:40Z — no verified live
  // right now, so the dead fixed ID is REMOVED; liveChannel embed stays
  // and follows the next live automatically. Re-add a fixed ID when a
  // verified live appears.
  // v168: verified live re-appeared 2026-12-08 13:00 sweep — c8R6Ca9WJl4:
  // oEmbed "24 News HD", isLiveNow:true, play OK, embedding allowed,
  // 720p, unbroken since 2026-12-08T02:23:22Z, channelId matches.
  // v193: stored ID c8R6Ca9WJl4 DEAD 2026-12-09 02:30 sweep (oEmbed 403
  // twice on retry; /live top rotated); replaced with current live
  // kJu2ntJ9lLI — oEmbed "24 News HD", watch page isLiveContent:true,
  // started 2026-12-08T13:47:14Z, embedding allowed.
  // v193 refresh 2026-12-09 08:15 sweep: kJu2ntJ9lLI ENDED before the push
  // landed (watch page: isLive:false, 940s recording, absent from /live);
  // replaced with current live VyL7qhLoWXw — oEmbed "24 News HD",
  // watch page isLiveContent:true, started 2026-12-09T02:14:28Z,
  // channelId UCcmpeVbSSQlZRvHfdC-CRwg, embedding allowed.
  // v194: ID refreshed 2026-12-09 09:30 sweep — old VyL7qhLoWXw ENDED
  // 2026-12-09T02:55:00Z (watch page: endTimestamp present); new
  // KtDgZ_M7_IM verified: /live top + oEmbed "24 News HD" + watch-page
  // isLive:true / isLiveContent:true, started 2026-12-09T02:34:00Z,
  // channelId matches.
  // v212: stored ID KtDgZ_M7_IM went PRIVATE 2026-12-10 05:45 sweep
  // (oEmbed 403 twice; watch page: "Private video", LOGIN_REQUIRED);
  // /live top AFS1mXmP_do is an ended 7-min recording (endTimestamp
  // 2026-12-09T12:48:34Z, isLiveNow:false) — no verified live right now,
  // so the dead fixed ID is REMOVED; liveChannel embed stays and follows
  // the next live automatically. Re-add a fixed ID when a verified live
  // appears.
  { name: '24 News HD', nameBn: '২৪ নিউজ এইচডি', cat: 'pk', liveChannel: 'UCcmpeVbSSQlZRvHfdC-CRwg' },
  // v161: ID refreshed 2026-12-08 11:30 sweep — old r17QuTy4mtk ended
  // 2026-12-07T13:27:44Z (watch page: UNPLAYABLE, recording not available);
  // new MXtH9SWJ4mA verified: oEmbed author "Neo News", isLiveNow:true,
  // play OK, started 2026-12-08T04:46:18Z, max 720p, embedding allowed,
  // title "NEO NEWS LIVE | Latest Pakistan News 24/7".
  // v175: ID refreshed 2026-12-08 18:00 sweep — old MXtH9SWJ4mA DEAD
  // (oEmbed 404 — video gone); new T4N5IKnvAbo verified: /live top +
  // oEmbed author "Neo News Live" + watch page play OK, startTimestamp
  // 2026-12-08T11:08:46Z, LIVE badges, max 720p, channelId matches,
  // same title "NEO NEWS LIVE | Latest Pakistan News 24/7".
  // v199: ID refreshed 2026-12-09 17:30 sweep — old T4N5IKnvAbo ended
  // 2026-12-08T11:20:08Z (12-min bulletin); new RjEyVoh01gA verified:
  // /live top + oEmbed + watch-page isLiveNow:true, channelId matches,
  // started 2026-12-09T04:52:37Z, "NEO NEWS LIVE | Latest Pakistan News
  // 24/7".
  // v216: ID refreshed 2026-12-10 20:30 sweep — old RjEyVoh01gA dead
  // (oEmbed 403 Forbidden x3); new _f37Vn2Y74o verified: /live canonical
  // + oEmbed author "Neo News Live" + watch-page isLiveNow:true,
  // channelId matches, started 2026-12-10T14:24:17Z, max 720p,
  // playableInEmbed:true, same title "NEO NEWS LIVE | Latest Pakistan
  // News 24/7".
  // v249: ID refreshed 2026-12-13 12:45 sweep — old v-uYxPs485Y ended
  // (recording not available); new f2qT3kfrmTk verified: /live top +
  // oEmbed author "Neo News Live" + watch-page isLiveContent/isLive/
  // isLiveNow/playableInEmbed true, channelId matches, started
  // 2026-12-13T06:34:05Z, max 720p, "NEO NEWS LIVE | Latest Pakistan
  // News 24/7".
  { name: 'Neo News', nameBn: 'নিও নিউজ', cat: 'pk', liveChannel: 'UCVFRuO5SJ45-pu8PMLKzS2Q' },
  // v33: Express Entertainment, Zee TV + Sony SAB DELETED — no live
  // stream in months (Express last live 2026-04-13, Zee TV 2024-08-26,
  // Sony SAB 2025-02-24 — a 2.5-minute test). The channel-embed only
  // ever showed "not live". Deleted per the user's rule.
  { name: 'Lofi Girl', nameBn: 'লোফি গার্ল', cat: 'music', youtubeId: '4t4AQ15yj1M', liveChannel: 'UCSJ4gkVC6NrvII8umztf0Ow' },
  { name: 'Chillhop Music', nameBn: 'চিলহপ মিউজিক', cat: 'music', youtubeId: '6SKjqnxOAso', liveChannel: 'UCOxqgCwgOqC2lMqC5PYz_Dg' },
  // v90: stored ID refreshed — old zB8-73KNMA4 ended; current 24/7 live
  // PUS9EDAJbvc verified 2026-12-06 20:45 (/live canonical + oEmbed
  // author "Masha and The Bear", isLiveContent:true, playability OK).
  { name: 'Masha and the Bear', nameBn: 'মাশা অ্যান্ড দ্য বিয়ার', cat: 'kids', youtubeId: 'O9ikce5phOU', liveChannel: 'UCu59yAFE8fM0sVNTipR4edw' },
  // v77: Super Simple Songs + Pinkfong — first verified 24/7 kids live
  // streams (2026-12-06 15:45 sweep): both official channels, isLiveNow
  // true with unbroken runs (Super Simple since 2026-12-04T15:15Z,
  // Pinkfong since 2026-12-02T04:36Z), max 1080p, embedding allowed.
  // v224: ID refreshed 2026-12-11 10:30 sweep — eO3vvdInW5c DEAD (yt-dlp: "live stream recording is not available"); new eVGghQAJyCk verified live, oEmbed author "Super Simple Songs - Kids Songs", watch-page isLiveContent:true/isLive:true, started 2026-12-09T14:30:15Z (unbroken run).
  // v247: ID refreshed 2026-12-13 04:30 sweep — eVGghQAJyCk DEAD (yt-dlp: "live stream recording is not available"); new M93ftiZ74MI verified live, oEmbed author "Super Simple Songs - Kids Songs", watch-page isLiveContent:true/isLive:true/playableInEmbed:true, channelId match, started 2026-12-11T16:00:12Z (unbroken run).
  // v327: ID refreshed 2026-12-15 11:00 sweep — M93ftiZ74MI DEAD ("live stream recording is not available"); new Is3g4Kolsy8 verified live via /live, oEmbed 200 author "Super Simple Songs - Kids Songs", channelId match, is_live True, 1080p.
  // v408: ID refreshed 2026-12-18 04:15 sweep — Is3g4Kolsy8 DEAD ("live stream recording is not available"); new 0qr7F-I16Ws verified via /live, oEmbed 200 author "Super Simple Songs - Kids Songs", watch-page isLiveContent/isLive/playableInEmbed true, channelId match, started 2026-12-16T14:30:11Z, 1080p.
  // v420: ID refreshed 2026-12-20 11:30 sweep — 0qr7F-I16Ws DEAD ("live stream recording is not available", oEmbed title/author missing); new _R0REgW-0ZM verified via /live top, oEmbed 200 author "Super Simple Songs - Kids Songs", is_live True, 1080p.
  // v463 SSS_REFRESH_V463: ID refreshed 2026-12-25 06:00 sweep — LKi3iI5tnZc DEAD ("live stream recording is not available"); new mKcnytTHacc verified via /live top, oEmbed 200 author "Super Simple Songs - Kids Songs", channelId match, is_live, 1080p.
  // v479 SSS_REFRESH_V479: ID refreshed 2026-12-27 06:15 sweep — mKcnytTHacc DEAD ("live stream recording is not available"); new wRdG0h6Y6xo verified via /live top, oEmbed 200 author "Super Simple Songs - Kids Songs", channelId match, is_live, 1080p.
  // v495 SSS_REFRESH_V495: wRdG0h6Y6xo DEAD ("live stream recording is not available"); EdgnO_927Sc verified via /live top, oEmbed 200 author "Super Simple Songs - Kids Songs", channelId match, is_live, 1080p.
  { name: 'Super Simple Songs', nameBn: 'সুপার সিম্পল সংস', cat: 'kids', youtubeId: 'EdgnO_927Sc', liveChannel: 'UCLsooMJoIpl_7ux2jvdPB-Q' },
  { name: 'Pinkfong', nameBn: 'পিংকফং (বেবি শার্ক)', cat: 'kids', youtubeId: 'X-95mg4mKfA', liveChannel: 'UCcdwLMPsaU2ezNSJU1nFoBQ' },
  // v41: JOJO TV — the only verified 24/7 movie-led live channel found
  // (2026-12-05 hunt): official FAST channel of JOJO Limited, live
  // unbroken since 2026-11-26, 1080p, oEmbed author "JOJO", /live serves
  // the same video. Gujarati-language, movies-led but mixed (movies +
  // shows + web series + natak) — niche for a Bangladesh audience.
  // v440 LIVE_FIX_V440: stored ID 3IsSt6nTymM dead (live recording not available, 2026-12-21 16:15 sweep); new 6tZ283_2SHM verified is_live, oEmbed 200 author JOJO, channelId matches, 1080p.
  { name: 'JOJO TV', nameBn: 'জোজো টিভি', cat: 'in', youtubeId: '6tZ283_2SHM', liveChannel: 'UC8k4-igSOZ5Q2NPvgwKIfCw' }
];
/* v27: Bangladeshi channels with an official YouTube channel but NO 24/7
   live stream — link-outs only. Tapping opens the channel's YouTube page
   in a new tab; they NEVER open the player. All @handles verified
   2026-12-03 (oEmbed author_url / channel page HTTP 200).
   Skipped: Bijoy TV (no confirmed official @handle — Wikipedia lists
   only bijoy.tv / jagobd.com/bijoytv), BTV World (shut down
   31 Dec 2024, replaced by BTV News). Duronto TV: no confirmed @handle found
   (its subscribe link is a tinyurl redirect) — skipped, same reason.
   Channel 9: its listed handle @channelninebd.official 404s (the
   redirect lands on /ChannelNineBD.Official = 404) — skipped, needs
   re-verification before it can be linked.
   v30: Gazi TV (GTV) PROMOTED to LIVE_CHANNELS (live simulcast found
   2026-12-03). v32: BanglaVision promoted back to LIVE_CHANNELS as a
   channel-embed (its v27 ID was only a 29-minute bulletin). v33: SA TV,
   T Sports + Gaan Bangla TV promoted to LIVE_CHANNELS (all live now);
   6 dead channels deleted from LIVE_CHANNELS (see notes there).
   v42: BTV, My TV, Asian TV + Nagorik TV PROMOTED to LIVE_CHANNELS
   (live simulcasts found 2026-12-05); T Sports DELETED from
   LIVE_CHANNELS (live ID dead, no 24/7 replacement).
   v43: Maasranga, Mohona, Global, Sangsad + Bangla TV PROMOTED to
   LIVE_CHANNELS (live simulcasts found 2026-12-05 17:19 sweep);
   only Boishakhi TV remains a link-out (its /live video is not live).
   v214: Boishakhi TV PROMOTED to LIVE_CHANNELS (2026-12-10 13:00 sweep —
   24/7 live found on its news channel @BoishakhiTvNews); no link-outs
   remain — the list is empty until a Bangladeshi channel is found with
   an official YouTube channel but no 24/7 live. */
const LIVE_LINKOUTS = [
];
function catKey(c) { return c === 'all' ? 'catAll' : c === 'bd' ? 'catBd' : c === 'pk' ? 'catPk' : c === 'in' ? 'catIn' : c === 'intl' ? 'catIntl' : c === 'ent' ? 'catEnt' : c === 'music' ? 'catMusic' : c === 'kids' ? 'catKids' : c === 'sports' ? 'catSports' : 'catRel'; }
/* v52: custom channels (~1,200 on the owner's phone) are parsed from
   localStorage only on first Live TV use, not on every boot. */
function customChannels() {
  if (!S.customChannels) S.customChannels = LS.get('customChannels', []) || [];
  return S.customChannels;
}
/* Channel switching (v21): the Live TV list in tab order (current category
   filter applied), so prev/next and the picker match what the user sees. */
function liveListNow() { return [...LIVE_CHANNELS, ...customChannels()].filter(ch => S.liveCat === 'all' || (S.liveCat === 'fav' ? mgIsFavChannel(ch) : ch.cat === S.liveCat)).sort((a,b)=>(mgIsFavChannel(b)?1:0)-(mgIsFavChannel(a)?1:0)); } /* MASTER_PLAN_STAGE10_V372 */
function liveItemFor(ch) {
  if (ch.hlsUrl) return { id: 'live-hls-' + ch.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: ch.name + ' — ' + t('live'), videoUrl: ch.hlsUrl };
  // Channel-based live embed (v23/v32): every YouTube channel now carries
  // its channel ID (liveChannel) — the embed serves the channel's CURRENT
  // live stream, so a finished live never leaves a dead stored video ID.
  // The stored youtubeId rides along as the fallback if the channel
  // embed itself fails to load (see playYoutube).
  if (ch.liveChannel) return { id: 'live-ch-' + ch.liveChannel, name: ch.name + ' — ' + t('live'), liveChannel: ch.liveChannel, youtubeId: ch.youtubeId || '' };
  return { id: 'live-' + ch.youtubeId, name: ch.name + ' — ' + t('live'), youtubeId: ch.youtubeId };
}
function switchToLiveChannel(idx) {
  const list = P.liveList; if (!list || !list.length) return;
  const next = ((idx % list.length) + list.length) % list.length;
  $('#playerMenu').hidden = true; P.menuKind = null;
  openPlayer(liveItemFor(list[next]), { liveList: list, liveIndex: next });
}
function switchLiveChannel(dir) { if (P.liveList) switchToLiveChannel((P.liveIdx || 0) + dir); }
// v243: HLS channels (Ekushey/Madani/Al Arabiya...) had NO auto-shift —
// a dead .m3u8 sat on the notice/spinner while YouTube channels surfed
// on. Same surf budget + toast as the YouTube chain (ytSurfHops, capped
// at one pass through the list); the 3s guard stops hls.js's fatal
// ERROR + the <video> error event double-hopping two channels.
function surfNextLiveChannel() {
  if (!P.liveList || P.liveList.length < 2) return false;
  if (P.lastSurfAt && Date.now() - P.lastSurfAt < 3000) return true;
  if ((P.ytSurfHops || 0) >= P.liveList.length - 1) return false;
  P.ytSurfHops = (P.ytSurfHops || 0) + 1;
  P.lastSurfAt = Date.now();
  toast(t('shiftNext'));
  P.ytSurfing = true; // hop open must NOT reset the hop counter
  switchToLiveChannel((P.liveIdx || 0) + 1);
  return true;
}
// ---- Google Cast (v25) --------------------------------------------------
// Casting hands the stream URL to the TV, which streams directly from the
// internet — playback keeps going on the TV even if the phone is closed.
// MP4 / HLS (Madani, Ekushey, Al Arabiya, owner-added m3u8, repo MP4s) cast
// directly to the Default Media Receiver. YouTube items CANNOT be cast with
// the web sender SDK: YouTube needs its own receiver app, and Google does
// not publish a public YouTube receiver application ID for third-party
// senders (it requires a registered custom receiver). For YouTube the button
// shows a Bengali note pointing at Chrome's built-in Cast menu instead —
// that path launches the TV's own YouTube app and works. Do not pretend
// otherwise. The SDK loads lazily on first player open (v23 pattern), never
// at boot; CSP allows www.gstatic.com in script-src only.
const CAST_SDK_URL = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
let castCtx = null, castInitPromise = null;
function initCastContext() {
  if (castCtx) return castCtx;
  try {
    const ctx = cast.framework.CastContext.getInstance();
    ctx.setOptions({ receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
    ctx.addEventListener(cast.framework.CastContextEventType.CAST_STATE_CHANGED, refreshCastButton);
    ctx.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, refreshCastButton);
    castCtx = ctx; return ctx;
  } catch (e) { return null; }
}
function ensureCast() {
  if (castInitPromise) return castInitPromise;
  castInitPromise = new Promise((resolve) => {
    if (window.cast && window.cast.framework) { resolve(initCastContext()); return; }
    let settled = false;
    // v262: don't cache a failed SDK load for the whole session.
    const done = (ok) => { if (settled) return; settled = true; const ctx = ok ? initCastContext() : null; if (!ctx) castInitPromise = null; resolve(ctx); };
    // The SDK calls this global when it is ready.
    window.__onGCastApiAvailable = (isAvailable) => done(!!isAvailable);
    const s = document.createElement('script');
    s.src = CAST_SDK_URL; s.async = true;
    s.onerror = () => done(false);
    s.onload = () => setTimeout(() => { if (window.cast && window.cast.framework) done(true); }, 500);
    document.head.appendChild(s);
    setTimeout(() => { if (window.cast && window.cast.framework) done(true); else done(false); }, 8000);
  });
  return castInitPromise;
}
function refreshCastButton() {
  const btn = $('#ctrlCast'); if (!btn) return;
  if ($('#playerModal').hidden || !P.item || !castCtx) { btn.hidden = true; btn.classList.remove('casting'); return; }
  // Show only when a Cast device is on the same Wi-Fi; hide when none found.
  btn.hidden = (castCtx.getCastState() === cast.framework.CastContextState.NO_DEVICES_AVAILABLE);
  btn.classList.toggle('casting', !!castCtx.getCurrentSession());
  btn.setAttribute('aria-label', t('cast'));
}
function castSourceFor(epItem) {
  if (epItem.youtubeId || epItem.liveChannel) return null; // YouTube — note path, not a castable URL
  const url = (P.candidates && P.candidates[P.candIdx] && P.candidates[P.candIdx].url) || epItem.videoUrl || '';
  if (!url || url.indexOf('blob:') === 0) return null; // blob: URLs are not reachable by the TV
  const isHls = /\.m3u8(\?|$)/i.test(url);
  return { url, contentType: isHls ? 'application/x-mpegURL' : 'video/mp4', isLive: !!P.liveList };
}
async function onCastButton() {
  const epItem = currentEpItem(); if (!epItem) return;
  const ctx = await ensureCast();
  if (!ctx) { toast(t('castFailed')); return; }
  // Already casting: tapping again stops casting to the TV.
  if (ctx.getCurrentSession()) {
    try { await ctx.endCurrentSession(true); } catch (e) {}
    toast(t('castStopped')); refreshCastButton(); return;
  }
  // YouTube items: no sender-SDK method exists — point at Chrome's Cast menu.
  if (epItem.youtubeId || epItem.liveChannel) { toast(t('castYtNote')); return; }
  const src = castSourceFor(epItem);
  if (!src) { toast(t('castFailed')); return; }
  try { await ctx.requestSession(); } catch (e) { return; } // user cancelled the device picker
  const session = ctx.getCurrentSession();
  if (!session) { toast(t('castFailed')); return; }
  try {
    const mediaInfo = new chrome.cast.media.MediaInfo(src.url, src.contentType);
    mediaInfo.metadata = new chrome.cast.media.GenericMediaMetadata();
    mediaInfo.metadata.title = epItem.name || '';
    mediaInfo.streamType = src.isLive ? chrome.cast.media.StreamType.LIVE : chrome.cast.media.StreamType.BUFFERED;
    const req = new chrome.cast.media.LoadRequest(mediaInfo);
    req.autoplay = true;
    await session.loadMedia(req);
    // The TV now streams on its own — pause the phone's local player.
    try { video().pause(); } catch (e) {}
    toast(t('castStarted'));
  } catch (e) { toast(t('castFailed')); }
  refreshCastButton();
}
/* v92 — remembered not-live channels: the list can only know a live is
   dead by TRYING it, so when a channel falls through to its own videos
   the player remembers it (3h) and the card stops claiming ● LIVE —
   it shows ● ভিডিও instead. A live that plays again clears the mark.
   BTV's live is dead right now, so after one failed attempt its card
   tells the truth. */
const NOT_LIVE_KEY = 'notLiveChannels';
const NOT_LIVE_TTL = 3 * 3600 * 1000;
function notLiveMap() { try { return LS.get(NOT_LIVE_KEY, {}) || {}; } catch (e) { return {}; } }
function isMarkedNotLive(ch) {
  const id = ch && (ch.liveChannel || ch.youtubeId); if (!id) return false;
  const m = notLiveMap(); const ts = m[id]; if (!ts) return false;
  if (Date.now() - ts > NOT_LIVE_TTL) { delete m[id]; try { LS.set(NOT_LIVE_KEY, m); } catch (e) {} return false; }
  return true;
}
function markNotLive(id) { if (!id) return; try { const m = notLiveMap(); m[id] = Date.now(); LS.set(NOT_LIVE_KEY, m); const a = liveAgainMap(); if (a[id]) { delete a[id]; LS.set(LIVE_AGAIN_KEY, a); } } catch (e) {} }
function clearNotLive(id) { if (!id) return; try { const m = notLiveMap(); if (m[id]) { delete m[id]; LS.set(NOT_LIVE_KEY, m); } } catch (e) {} }
/* v93 — a channel that plays live again proves its shipped noLive flag
   (or an old 3h mark) wrong on THIS device, so the card flips back to
   ● LIVE here; fresh visitors still see the shipped last-known state
   until a sweep clears the flag in the data. */
const LIVE_AGAIN_KEY = 'liveAgainChannels';
function liveAgainMap() { try { return LS.get(LIVE_AGAIN_KEY, {}) || {}; } catch (e) { return {}; } }
function isMarkedLiveAgain(ch) { const id = ch && (ch.liveChannel || ch.youtubeId); if (!id) return false; return !!liveAgainMap()[id]; }
function markLiveAgain(id) { if (!id) return; try { const m = notLiveMap(); if (m[id]) { delete m[id]; LS.set(NOT_LIVE_KEY, m); } const a = liveAgainMap(); a[id] = Date.now(); LS.set(LIVE_AGAIN_KEY, a); } catch (e) {} }
function isShownNotLive(ch) { return (ch.noLive || isMarkedNotLive(ch)) && !isMarkedLiveAgain(ch); }
/* MASTER_PLAN_STAGE10_V372 (master plan §8 favorite channels):
   star on a Live TV card saves it on this device (cg_favChannels);
   favorites sort first and get their own ⭐ chip. No server, no login. */
function mgFavChannels(){ try{ const v=JSON.parse(localStorage.getItem('cg_favChannels')||'[]'); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
function mgIsFavChannel(ch){ return mgFavChannels().includes(ch.name); }
function mgToggleFavChannel(ch){ const a=mgFavChannels(); const i=a.indexOf(ch.name); if(i>=0)a.splice(i,1); else a.push(ch.name); try{localStorage.setItem('cg_favChannels',JSON.stringify(a));}catch(e){} renderLiveTv(); }

/* EPG_OFFICIAL_V482: official-source programme guide for Al Jazeera English
   + ABC News Australia only (data/epg.json, server-scraped from official
   sites). Other channels: no official free guide exists — nothing invented.
   Auto-hides when data is stale (>36h) or no current programme. */
let _epg=null,_epgTried=false;
function mgEpgLine(ch,el){
  if(!ch||!['Al Jazeera English','ABC News Australia'].includes(ch.name))return;
  const render=()=>{try{
    if(!_epg||Date.now()-Date.parse(_epg.fetchedAt)>36*3600*1000)return;
    const c=(_epg.channels||{})[ch.name]; if(!c)return;
    const now=Date.now(); let cur=null,nxt=null;
    for(const pr of c.programmes){const t=Date.parse(pr.start); if(t<=now)cur=pr; else{nxt=pr;break;}}
    if(!cur||now-Date.parse(cur.start)>6*3600*1000)return;
    const fmt=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
    el.textContent='📺 '+cur.title+(nxt?' · Next '+fmt(nxt.start)+' '+nxt.title:'');
    el.title='EPG source: '+c.source;
  }catch(e){}};
  if(_epg){render();return;}
  if(_epgTried)return; _epgTried=true;
  fetch('data/epg.json').then(r=>r.json()).then(j=>{_epg=j;document.querySelectorAll('.epg-line').forEach(e=>{const n=e.dataset.ch;mgEpgLine({name:n},e);});}).catch(()=>{});
}
function liveCardEl(ch) {
  const play = () => {
    const list = liveListNow();
    const idx = list.indexOf(ch);
    openPlayer(liveItemFor(ch), { liveList: list, liveIndex: idx < 0 ? 0 : idx });
  };
  const card = h('div', { class: 'card', role: 'button', tabindex: '0', onclick: play });
  card.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); play(); } });
  const poster = h('div', { class: 'card-poster' });
  if (ch.youtubeId) {
    // v112: maxres thumb (was mqdefault 320x180 since v23 for bandwidth) —
    // on high-DPI phones the small thumb upscaled visibly; lazy loading
    // keeps the cost to visible cards only, and the chain steps down if
    // maxres does not exist for a channel.
    const img = h('img', { alt: (ch.name || 'Live TV channel') + ' live', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }); /* MASTER_PLAN_STAGE3_V365 */
    setPosterSrc(img, 'https://i.ytimg.com/vi/' + ch.youtubeId + '/maxresdefault.jpg', () => { poster.textContent = ''; poster.append(h('span', { class: 'ph-title', text: ch.name })); });
    poster.append(img);
  } else {
    poster.append(h('span', { class: 'ph-title', text: ch.name }));
  }
  const favBtn = h('button', { class: 'fav-star' + (mgIsFavChannel(ch) ? ' on' : ''), type: 'button', text: mgIsFavChannel(ch) ? '★' : '☆', 'aria-label': 'Favorite channel', 'aria-pressed': mgIsFavChannel(ch) ? 'true' : 'false' }); /* MASTER_PLAN_STAGE10_V372 */
  favBtn.addEventListener('click', ev => { ev.stopPropagation(); mgToggleFavChannel(ch); });
  poster.append(favBtn);
  poster.append(h('span', { class: 'live-badge', text: '● ' + (isShownNotLive(ch) ? t('notLiveBadge') : t('live')) }));
  card.append(poster);
  const body = h('div', { class: 'card-body' });
  body.append(h('p', { class: 'card-name', text: ch.name }));
  body.append(h('p', { class: 'card-sub', text: (S.settings.lang === 'bn' && ch.nameBn ? ch.nameBn + ' · ' : '') + t(ch.cat === 'bd' ? 'catBd' : ch.cat === 'pk' ? 'catPk' : ch.cat === 'in' ? 'catIn' : ch.cat === 'intl' ? 'catIntl' : ch.cat === 'ent' ? 'catEnt' : ch.cat === 'music' ? 'catMusic' : ch.cat === 'kids' ? 'catKids' : ch.cat === 'sports' ? 'catSports' : 'catRel') })); /* v134: Bengali channel name only in Bengali mode — English mode shows just the category */
  if (ch.custom) body.append(h('span', { class: 'mine-badge', text: t('chMine') }));
  const _epgEl=h('p',{class:'card-sub epg-line'}); _epgEl.dataset.ch=ch.name; body.append(_epgEl); mgEpgLine(ch,_epgEl); /* EPG_OFFICIAL_V482 */
  card.append(body);
  return card;
}
/* v23: incremental Live TV rendering — building all 53 cards in one
   synchronous burst blocked the main thread and made the Live TV tap
   feel like a hang. The first 12 cards render immediately; the rest
   arrive in small chunks. The generation token cancels a stale render
   when the user switches tab/category mid-render. */
let liveRenderGen = 0;
/* v84 — NO auto-play on Live TV entry (user 2026-12-06: "প্রথমে আমি
   চ্যানেল সাজেস্ট করবো"). The old v37 TV mode auto-played the last
   channel the moment the tab opened, which often just spun forever on
   an ended live. Now the tab only shows the channel list — playback
   starts when the user taps a card (liveCardEl → openPlayer with the
   full live list, so continuous TV still works after a tap). */
function tvAutoPlay() { /* removed in v84 — entry no longer auto-plays */ }

function renderLiveTv() {
  if (S.tab !== 'livetv') return;
  // v92: pre-warm the YouTube IFrame API while the user browses the
  // list — the first tap's stall checks used to wait on this cold
  // script load, and a slow load could strand the first attempt
  // (v90 tap test: 3 of 4 channels needed a manual "Try again").
  try { ensureYtApi(); } catch (e) {}
  const grid = $('#grid'); const empty = $('#gridEmpty');
  grid.textContent = '';
  // v52: only the first 50 of the owner's own channels render at once (the
  // old code eventually put all ~1,290 in the DOM); "আরও দেখাও" adds 50 more.
  const lq = norm(S.query || ''); /* LIVE_TV_ONLY_V324 */
  const chMatch = ch => !lq || norm(ch.name).includes(lq) || norm(ch.nameBn || '').includes(lq) || norm(ch.cat || '').includes(lq);
  const catOk = ch => S.liveCat === 'all' || (S.liveCat === 'fav' ? mgIsFavChannel(ch) : ch.cat === S.liveCat); /* MASTER_PLAN_STAGE10_V372 */
  const favFirst = (a,b) => (mgIsFavChannel(b)?1:0) - (mgIsFavChannel(a)?1:0); /* MASTER_PLAN_STAGE10_V372 */
  const builtIn = LIVE_CHANNELS.filter(ch => catOk(ch) && chMatch(ch)).sort(favFirst);
  const own = customChannels().filter(ch => catOk(ch) && chMatch(ch)).sort(favFirst);
  const list = [...builtIn, ...own.slice(0, S.liveCustomShown)];
  const gen = ++liveRenderGen;
  const FIRST = 12, CHUNK = 12;
  for (const ch of list.slice(0, FIRST)) grid.append(liveCardEl(ch));
  let i = FIRST;
  const step = () => {
    if (gen !== liveRenderGen || S.tab !== 'livetv') return;
    const end = Math.min(list.length, i + CHUNK);
    for (; i < end; i++) grid.append(liveCardEl(list[i]));
    if (i < list.length) (window.requestAnimationFrame || setTimeout)(step);
  };
  if (i < list.length) (window.requestAnimationFrame || setTimeout)(step);
  empty.hidden = list.length > 0; /* LIVE_TV_ONLY_V324: no channel matched search */
  $('#liveTvNote').hidden = false;
  syncSectionVisibility(); /* LIVE_TV_ONLY_V324 */
  $('#gridTitle').textContent = t('livetv') + ' · ' + (builtIn.length + own.length);
  const gs = $('#gridShowAll'); if (gs) gs.style.display = 'none'; // v110: no Show All on Live TV
  const moreBtn = $('#loadMore');
  if (own.length > S.liveCustomShown) { moreBtn.style.display = ''; moreBtn.textContent = t('loadMore') + ' (' + (own.length - S.liveCustomShown) + ')'; }
  else { moreBtn.style.display = 'none'; moreBtn.textContent = t('loadMore'); }
  renderLiveCats();
  renderLiveLinkouts();
  renderSyncPill();
}

/* v27: link-out section — a SEPARATE section below the playable channels.
   Plain <a> cards opening the channel's official YouTube page in a new
   tab; no click handler, so they can never open the player. Shown only
   for All / Bangladesh (every link-out is Bangladeshi). */
function renderLiveLinkouts() {
  let sec = $('#liveLinkouts');
  if (!sec) {
    sec = h('section', { id: 'liveLinkouts', class: 'live-linkouts' });
    $('#grid').parentNode.insertBefore(sec, $('#grid').nextSibling);
  }
  sec.textContent = '';
  const show = S.liveCat === 'all' || S.liveCat === 'bd';
  sec.hidden = !show;
  if (!show) return;
  if (!LIVE_LINKOUTS.length) { sec.hidden = true; return; } // v214: no link-outs left
  sec.append(h('h2', { class: 'row-title', text: t('linkoutTitle') + ' · ' + LIVE_LINKOUTS.length }));
  sec.append(h('p', { class: 'hint', text: t('linkoutNote') }));
  const wrap = h('div', { class: 'grid' });
  for (const lo of LIVE_LINKOUTS) {
    const a = h('a', { class: 'card linkout-card', href: lo.url, target: '_blank', rel: 'noopener' });
    const poster = h('div', { class: 'card-poster' });
    poster.append(h('span', { class: 'ph-title', text: lo.name }));
    poster.append(h('span', { class: 'yt-badge', text: '▶ ' + t('watchOnYt') }));
    a.append(poster);
    const body = h('div', { class: 'card-body' });
    body.append(h('p', { class: 'card-name', text: lo.name }));
    body.append(h('p', { class: 'card-sub', text: (S.settings.lang === 'bn' && lo.nameBn ? lo.nameBn + ' · ' : '') + t('catBd') })); /* v134: Bengali name only in Bengali mode */
    a.append(body);
    wrap.append(a);
  }
  sec.append(wrap);
}

function renderLiveCats() {
  let row = $('#liveCats');
  if (!row) {
    row = h('div', { id: 'liveCats', class: 'live-cats' });
    $('#grid').parentNode.insertBefore(row, $('#grid'));
  }
  row.hidden = false;
  row.textContent = '';
  // v33: only show a category chip when at least one channel uses it —
  // the 'ent' chip went empty when its last channels were deleted, and
  // an empty chip is a dead end. Owner-added custom channels count too.
  const allCh = [...LIVE_CHANNELS, ...customChannels()];
  for (const c of ['all', 'fav', 'sports', 'bd', 'pk', 'in', 'intl', 'rel', 'ent', 'music', 'kids']) { /* MASTER_PLAN_STAGE10_V372 */
    if (c === 'fav' && !mgFavChannels().length) continue;
    if (c !== 'all' && c !== 'fav' && !allCh.some(ch => ch.cat === c)) continue;
    const key = c === 'fav' ? null : c === 'all' ? 'catAll' : c === 'bd' ? 'catBd' : c === 'pk' ? 'catPk' : c === 'in' ? 'catIn' : c === 'intl' ? 'catIntl' : c === 'ent' ? 'catEnt' : c === 'music' ? 'catMusic' : c === 'kids' ? 'catKids' : c === 'sports' ? 'catSports' : 'catRel';
    const b = h('button', { class: 'live-cat' + (S.liveCat === c ? ' active' : ''), type: 'button', text: c === 'fav' ? '⭐ ' + (S.settings.lang === 'bn' ? 'প্রিয়' : 'Favorites') : t(key) }); /* MASTER_PLAN_STAGE10_V372 */
    b.addEventListener('click', () => { S.liveCat = c; S.liveCustomShown = 50; renderLiveTv(); });
    row.append(b);
  }
}

/* detail */
// v206: hero Play resumes the series — the last-watched episode (matched
// by the item.id progress record, which saveProgress overwrites on every
// save), the next episode after a finished one, else the furthest episode
// with resumable progress, else Episode 1. Position inside the episode is
// resumed by the existing savedResumeAt() once that episode opens.
function resumeEpisodeIndex(item) {
  if (!item || !item.episodes || !item.episodes.length) return 0;
  S.progress = LS.get('progress', {});
  const progFor = i => {
    const ep = item.episodes[i] || {};
    return (ep.youtubeId && S.progress['yt:' + ep.youtubeId]) || S.progress[item.id + ':' + i] || null;
  };
  const last = S.progress[item.id];
  if (last) {
    for (let i = 0; i < item.episodes.length; i++) {
      const p = progFor(i);
      if (p && p.t === last.t && p.d === last.d) {
        if (p.frac < 0.95 && p.t > 10) return i;
        if (i + 1 < item.episodes.length) return i + 1;
        return i;
      }
    }
  }
  for (let i = item.episodes.length - 1; i >= 0; i--) {
    const p = progFor(i);
    if (p && p.t > 10 && p.frac < 0.95) return i;
  }
  return 0;
}
function openDetail(item) {
  S.detailItem = item; renderSimilar(item);
  if (window.__cgCountView) __cgCountView(item); /* v246 view count */
  const m = $('#detailModal');
  $('#detailTitle').textContent = item.name;
  const poster = posterFor(item);
  const img = $('#detailPoster'); img.alt = (item.name || '') + (item.year ? ' (' + item.year + ')' : '') + ' poster';
  if (poster) { img.style.display = ''; setPosterSrc(img, poster, () => { img.style.display = 'none'; }); } else { img.style.display = 'none'; }
  $('#detailMeta').textContent = [item.year || '', item.genre || '', labelEn(item.language || ''), item.kind === 'series' ? t('series') : item.kind === 'natok' ? t('natok') : item.kind === 'other' ? t('other') : t('movies'), item.episodes && item.episodes.length ? episodeCountLabel(item) + ' ' + t('episodes') : '', item.rating ? 'IMDb ★ ' + item.rating.toFixed(1) : '', item.providerName || ''].filter(Boolean).join(' · '); /* v135: episode count at the top of the detail view */
  $('#detailDesc').textContent = item.description || '';
  // v223: actor page — tappable cast chips. Tapping a name runs the
  // existing actor search (filteredItems already matches it.cast since
  // v146); no search rebuild, no player code touched.
  const descEl = $('#detailDesc');
  let castRow = $('#detailCast');
  if (!castRow) { castRow = h('div', { id: 'detailCast' }); descEl.after(castRow); }
  castRow.textContent = '';
  const castNames = Array.isArray(item.cast) ? item.cast.filter(Boolean) : (item.cast ? [item.cast] : []);
  if (castNames.length) {
    castRow.hidden = false;
    castRow.append(h('div', { text: t('cast'), style: 'color:var(--muted);font-size:.85rem;margin-bottom:.35rem' }));
    const chips = h('div', { style: 'display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem' });
    castNames.forEach(nm => {
      const chip = h('button', { class: 'cast-chip', type: 'button', text: nm, style: 'border:1px solid var(--gold-line-strong,#d4af37);color:var(--accent,#d4af37);background:transparent;border-radius:999px;padding:.35rem .8rem;font-size:.85rem;cursor:pointer' });
      chip.addEventListener('click', () => searchByActor(nm));
      chips.append(chip);
    });
    castRow.append(chips);
  } else castRow.hidden = true;
  /* v313: director/writer chips (verified feed data only) */
  try{ let dwRow=$('#detailDirector'); if(!dwRow){dwRow=h('div',{id:'detailDirector'});castRow.after(dwRow);}
    const dw=[...(Array.isArray(item.director)?item.director:[item.director].filter(Boolean)).map(n=>'🎬 '+n),
              ...(Array.isArray(item.writer)?item.writer:[item.writer].filter(Boolean)).map(n=>'✍️ '+n)];
    dwRow.textContent=''; dwRow.hidden=!dw.length;
    if(dw.length){const chips=h('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:6px 0'});
      dw.forEach(n=>{const chip=h('button',{text:n,style:'cursor:pointer'});chip.className='chip';
        chip.addEventListener('click',()=>searchByActor(n.replace(/^[🎬✍️ ]+/u,'')));chips.append(chip)});
      dwRow.append(chips);} }catch(e){}
  $('#detailPlay').onclick = () => { closeModal('detailModal'); openPlayer(item, { fromDetail: true }); };
  // v206: big gold Play on the poster — Episode 1, or resume the last-watched episode.
  const heroPlay = $('#detailHeroPlay');
  if (heroPlay) heroPlay.onclick = () => { closeModal('detailModal'); openPlayer(item, { episodeIndex: resumeEpisodeIndex(item), fromDetail: true }); };
  // 18+ titles never join the watchlist or favorites — those tabs must stay clean.
  $('#detailWatch').style.display = item.adult ? 'none' : '';
  $('#detailFav').style.display = item.adult ? 'none' : '';
  // v228 (Item 4): share row on the detail view (outside the player) —
  // WhatsApp / Facebook / copy-link, gold-on-black Gilt Frame pills.
  // The link uses the CURRENT host, so both site homes share correctly.
  // 18+ titles never get share buttons (nothing adult leaves the folder).
  let shareRow = $('#detailShare');
  if (!shareRow) {
    shareRow = h('div', { id: 'detailShare', style: 'margin:.7rem 0 .2rem' });
    const actionsEl = document.querySelector('.detail-actions');
    if (actionsEl) actionsEl.after(shareRow); else descEl.after(shareRow);
  }
  shareRow.textContent = '';
  if (!item.adult && item.kind !== 'livetv' && item.kind !== 'live') {
    shareRow.hidden = false;
    const siteUrl = location.origin + location.pathname + (window.__mgSlug && item.youtubeId ? '?watch=' + encodeURIComponent(window.__mgSlug(item)) : ''); /* SEO_SHARE_V480 deep link */
    const shareText = t('shareText').replace('{title}', item.name || '');
    const pill = 'display:inline-flex;align-items:center;gap:.35rem;border:1px solid var(--gold-line-strong,#d4af37);color:var(--accent,#d4af37);background:#000;border-radius:999px;padding:.45rem .95rem;font-size:.88rem;font-weight:600;cursor:pointer;text-decoration:none';
    const wa = h('a', { class: 'share-btn', href: 'https://wa.me/?text=' + encodeURIComponent(shareText + '\n' + siteUrl), target: '_blank', rel: 'noopener', text: 'WhatsApp', style: pill });
    const fb = h('a', { class: 'share-btn', href: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(siteUrl) + '&quote=' + encodeURIComponent(shareText), target: '_blank', rel: 'noopener', text: 'Facebook', style: pill });
    const tg = h('a', { class: 'share-btn', href: 'https://t.me/share/url?url=' + encodeURIComponent(siteUrl) + '&text=' + encodeURIComponent(shareText), target: '_blank', rel: 'noopener', text: 'Telegram', style: pill }); /* SEO_SHARE_V480 */
    const cp = h('button', { class: 'share-btn', type: 'button', text: t('copyLink'), style: pill });
    cp.addEventListener('click', () => {
      const full = shareText + ' ' + siteUrl;
      const done = () => toast(t('linkCopied'));
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(done).catch(() => toast(full));
      else {
        const ta = document.createElement('textarea'); ta.value = full; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.append(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast(full); }
        ta.remove();
      }
    });
    const row = h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:.45rem' });
    /* MASTER_PLAN_STAGE3_V365 (master plan §13 report broken link):
       opens the real complaint box prefilled with this title. */
    const rep = h('button', { class: 'share-btn', type: 'button', text: '⚠ Report broken link', style: pill });
    rep.addEventListener('click', () => {
      closeModal('detailModal');
      const cat = document.getElementById('complaintCat'); if (cat) cat.value = 'notPlaying';
      const msg = document.getElementById('complaintMsg');
      if (msg) msg.value = '"' + (item.name || '') + '"' + (item.year ? ' (' + item.year + ')' : '') + ' — লিংক চলছে না / broken link report';
      const r = document.getElementById('complaintReply'); if (r) r.hidden = true;
      showModal('complaintModal');
    });
    /* MASTER_PLAN_STAGE4_V366 (master plan §13 like/dislike): real local
       preference, stored on this device only; feeds nothing fake. */
    const _lk = stableKey(item);
    const _likes = LS.get('likes', {});
    const mkVote = (val, label) => {
      const b = h('button', { class: 'share-btn', type: 'button', text: label, style: pill, 'aria-pressed': String(_likes[_lk] === val) });
      const paint = () => { b.style.outline = (_likes[_lk] === val) ? '2px solid var(--gold,#d4af37)' : ''; b.setAttribute('aria-pressed', String(_likes[_lk] === val)); };
      paint();
      b.addEventListener('click', () => {
        if (_likes[_lk] === val) delete _likes[_lk]; else _likes[_lk] = val;
        LS.set('likes', _likes);
        row.querySelectorAll('[data-vote]').forEach(x => x.dispatchEvent(new Event('mg-paint')));
        toast(_likes[_lk] === 1 ? '👍 পছন্দ হয়েছে' : _likes[_lk] === -1 ? '👎 পছন্দ হয়নি' : 'ভোট সরানো হয়েছে');
      });
      b.dataset.vote = String(val);
      b.addEventListener('mg-paint', paint);
      return b;
    };
    const likeBtn = mkVote(1, '👍 Like'), dislikeBtn = mkVote(-1, '👎 Dislike');
    row.append(h('span', { text: t('share') + ':', style: 'color:var(--muted);font-size:.88rem;font-weight:600' }), wa, fb, tg, cp, rep, likeBtn, dislikeBtn);
    shareRow.append(row);
  } else shareRow.hidden = true;
  /* MASTER_PLAN_STAGE6_V368 (master plan §13 my rating + review note):
     real personal rating/review stored on THIS device only
     (localStorage cg_myReviews) — never presented as server/public
     reviews, which still need a server + moderation. 18+ excluded. */
  try {
    let revBox = $('#detailMyReview');
    if (!revBox) { revBox = h('div', { id: 'detailMyReview', style: 'margin:.8rem 0 .2rem' }); shareRow.after(revBox); }
    revBox.textContent = '';
    if (!item.adult && item.kind !== 'livetv' && item.kind !== 'live') {
      revBox.hidden = false;
      const rk = stableKey(item);
      const all = LS.get('myReviews', {}) || {};
      const cur = all[rk] || {};
      let stars = Number(cur.stars) || 0;
      revBox.append(h('div', { text: '⭐ আমার রেটিং ও রিভিউ / My rating & review', style: 'color:var(--muted);font-size:.88rem;font-weight:600;margin-bottom:.35rem' }));
      const starRow = h('div', { role: 'radiogroup', 'aria-label': 'My rating, 1 to 5 stars', style: 'display:flex;gap:.25rem;align-items:center' });
      const paintStars = () => starRow.querySelectorAll('[data-star]').forEach(b => {
        const on = Number(b.dataset.star) <= stars;
        b.textContent = on ? '★' : '☆';
        b.style.color = on ? 'var(--gold,#d4af37)' : 'var(--muted,#999)';
        b.setAttribute('aria-checked', String(Number(b.dataset.star) === stars));
      });
      for (let n = 1; n <= 5; n++) {
        const b = h('button', { type: 'button', role: 'radio', 'aria-label': n + ' star', text: '☆',
          style: 'background:none;border:none;font-size:1.7rem;line-height:1;cursor:pointer;padding:.15rem .2rem;min-width:44px;min-height:44px' });
        b.dataset.star = String(n);
        b.addEventListener('click', () => { stars = (stars === n) ? 0 : n; paintStars(); });
        starRow.append(b);
      }
      paintStars();
      const note = h('textarea', { id: 'mgMyReviewNote', rows: '2', maxlength: '500',
        placeholder: 'আপনার মতামত লিখুন… (শুধু এই ডিভাইসে থাকবে) / Your review — saved on this device only',
        'aria-label': 'My review note',
        style: 'width:100%;box-sizing:border-box;margin-top:.45rem;background:#000;color:inherit;border:1px solid var(--border,#333);border-radius:10px;padding:.6rem;font:inherit;font-size:.92rem' });
      note.value = typeof cur.note === 'string' ? cur.note : '';
      const btnRow = h('div', { style: 'display:flex;gap:.45rem;margin-top:.45rem;flex-wrap:wrap' });
      const saveB = h('button', { type: 'button', text: '💾 সেভ করুন / Save', style: 'border:1px solid var(--gold-line-strong,#d4af37);color:var(--accent,#d4af37);background:#000;border-radius:999px;padding:.45rem .95rem;font-size:.88rem;font-weight:600;cursor:pointer;min-height:44px' });
      saveB.addEventListener('click', () => {
        const txt = note.value.trim().slice(0, 500);
        if (!stars && !txt) { delete all[rk]; }
        else all[rk] = { stars: stars, note: txt, name: item.name || '', year: item.year || null, at: Date.now() };
        LS.set('myReviews', all);
        toast(stars || txt ? '⭐ আপনার রেটিং সেভ হয়েছে' : 'রেটিং সরানো হয়েছে');
      });
      const clearB = h('button', { type: 'button', text: 'মুছুন / Clear', style: 'border:1px solid var(--border,#333);color:var(--muted,#999);background:transparent;border-radius:999px;padding:.45rem .95rem;font-size:.88rem;cursor:pointer;min-height:44px' });
      clearB.addEventListener('click', () => {
        stars = 0; note.value = ''; paintStars();
        delete all[rk]; LS.set('myReviews', all);
        toast('রেটিং ও রিভিউ মোছা হয়েছে');
      });
      btnRow.append(saveB, clearB);
      revBox.append(starRow, note, btnRow);
    } else revBox.hidden = true;
  } catch (e) {}
  $('#detailWatch').onclick = () => toggleWatchlist(item);
  $('#detailFav').onclick = () => toggleFavorite(item);
  const dlBtn = $('#detailDl'); const canDl = isDownloadableItem(item); /* DOWNLOAD_QUALITY_V321: gold Download only where a real file exists */
  dlBtn.hidden = !canDl; dlBtn.classList.toggle('dl-main', canDl);
  dlBtn.onclick = () => onDetailDownload(item);
  const src = $('#detailSource');
  src.textContent = item.videoUrl || item.sourceUrl || item.providerName || ''; /* OWNER_ANY_SITE_LINK_V405 */
  src.href = (item.videoUrl && isAllowedVideoUrl(item.videoUrl)) ? item.videoUrl : (item.sourceUrl || item.embedUrl || '#');
  const prov = $('#detailProviders');
  prov.textContent = '';
  prov.append(h('span', { text: t('providers') + ': ' + (item.providerName || item.provider || '') + ' · ' + t('localOnly') }));
  const eps = $('#detailEpisodes');
  if (item.episodes && item.episodes.length) {
    eps.hidden = false; eps.textContent = '';
    eps.append(h('h3', { text: t('episodes') + ' (' + episodeCountLabel(item) + ')' })); /* v135: show the total when known */
    item.episodes.forEach((ep, i) => {
      if (mgDeadLinkSet().has(ep.youtubeId)) return; /* DEAD_LINK_AUTO_RESTORE_V360 */
      const b = h('button', { class: 'episode', type: 'button' });
      if (ep.poster) b.append(h('img', { src: ep.poster, alt: '', loading: 'lazy' }));
      const tx = h('div', {});
      const _epLabel = t('season') + ' ' + (i + 1);
      tx.append(h('div', { class: 'ep-n', text: _epLabel }));
      /* BUGFIX_ROUND2_V492: ep.title is often literally "Episode 1", which
         duplicated the ep-n label ("Episode 1 / Episode 1"). */
      if (ep.title && ep.title.trim().toLowerCase() !== _epLabel.trim().toLowerCase() &&
          !new RegExp('^episode\\s*' + (i + 1) + '$', 'i').test(ep.title.trim()))
        tx.append(h('div', { class: 'ep-t', text: ep.title }));
      if (ep.note) tx.append(h('div', { class: 'ep-note', text: ep.note }));
      b.append(tx);
      b.addEventListener('click', () => { closeModal('detailModal'); openPlayer(item, { episodeIndex: i, fromDetail: true }); });
      eps.append(b);
    });
  } else eps.hidden = true;
  const detailWasHidden = m.hidden;
  showModal('detailModal'); /* v242: scroll reset */
  // v320 BACK_HISTORY_V320: detail gets its own history entry, so the
  // phone Back button closes the detail view and returns to the list
  // instead of leaving the site (arriving from a shared/external link
  // used to exit on the first Back). Fresh opens only; re-opens while
  // visible (similar titles, return from player) push nothing.
  if (detailWasHidden && !mgDetailHistory && mgPushHist('detail')) mgDetailHistory = true;
  document.body.style.overflow = 'hidden';
  if (S.tmdbKey && (item.tmdbId || item.name)) loadWatchProviders(item);
}
// v223: actor search from a cast chip — closes the detail view, puts the
// actor's name in the search box and runs the existing search. On the
// Archive/18+ tabs the main grid is not shown, so switch to Home first.
function searchByActor(name) {
  closeModal('detailModal');
  if (S.tab === 'archive' || S.tab === 'adult') setTab('home');
  const si = $('#searchInput');
  if (si) si.value = name;
  S.query = name; S.gridShown = 24;
  renderGrid();
  window.scrollTo({ top: 0 });
}
async function loadWatchProviders(item) {
  if (!item.tmdbId) return;
  try {
    const data = await fetchJSON('https://api.themoviedb.org/3/movie/' + item.tmdbId + '/watch/providers?api_key=' + encodeURIComponent(S.tmdbKey), 8000);
    const prov = $('#detailProviders'); if (!prov || S.detailItem !== item) return;
    const regions = data.results || {};
    const r = regions.BD || regions.US || Object.values(regions)[0];
    if (!r) return;
    prov.append(h('div', { text: t('watchProviders') + ': ' + (r.flatrate || []).map(x => x.provider_name).join(', ') + (r.link ? ' — ' + r.link : '') }));
  } catch (e) { /* optional */ }
}

/* watchlist / favorites / history */
// v243: stable identity for watchlist/favorites/history. item.id is
// 'feed-<provider>-<index>' — it MOVES when a title is removed from the
// middle of the feed, so a saved watchlist entry could silently point
// at a different title. Key by YouTube ID (series: first episode),
// else Archive id, else name+year. migrateStableIds() rewrites saved
// old index-ids once, against the current catalog, preserving lists.
function stableKey(item) {
  if (!item) return '';
  let yid = item.youtubeId || '';
  if (!yid && item.episodes && item.episodes.length) yid = (item.episodes[0] && item.episodes[0].youtubeId) || '';
  if (yid) return 'yt:' + yid;
  if (item.iaId) return 'ia:' + item.iaId;
  return 'nm:' + (item.name || '') + '|' + (item.year || '');
}
let stableMigrated = false;
function migrateStableIds() {
  if (stableMigrated || !S.library.length) return;
  stableMigrated = true;
  const byId = new Map(S.library.map(it => [it.id, it]));
  const conv = (id) => { const it = byId.get(id); return it ? stableKey(it) : id; };
  const wl = [...S.watchlist].map(conv), fv = [...S.favorites].map(conv), hi = S.history.map(conv);
  if (wl.join() !== [...S.watchlist].join()) { S.watchlist = new Set(wl); LS.set('watchlist', wl); }
  if (fv.join() !== [...S.favorites].join()) { S.favorites = new Set(fv); LS.set('favorites', fv); }
  if (hi.join() !== S.history.join()) { S.history = hi; LS.set('history', hi); }
}
function toggleWatchlist(item) {
  if (item.adult) return; // 18+ titles never enter the watchlist tab.
  const k = stableKey(item);
  if (S.watchlist.has(k)) { S.watchlist.delete(k); toast(t('removedWatch')); }
  else { S.watchlist.add(k); toast(t('addedWatch')); }
  LS.set('watchlist', [...S.watchlist]); renderAll();
}
function toggleFavorite(item) {
  if (item.adult) return; // 18+ titles never enter favorites.
  const k = stableKey(item);
  if (S.favorites.has(k)) { S.favorites.delete(k); toast(t('removedFav')); }
  else { S.favorites.add(k); toast(t('addedFav')); }
  LS.set('favorites', [...S.favorites]); renderAll();
}
function recordHistory(item) {
  if (item.adult) return; // 18+ titles never enter the history tab.
  if (/^(live|ia)-/.test(item.id || '')) return; /* v242: live/IA ids polluted history cap */
  const k = stableKey(item); S.history = [k, ...S.history.filter(x => x !== k && x !== item.id)].slice(0, 100); /* v243 stable key */
  LS.set('history', S.history);
}
// v126: resume keys — the feed id ('feed-cinemaghar-feed-<index>') moves
// whenever a title is removed from the middle of the feed, so a saved
// position could point at the wrong title. Key by the STABLE YouTube ID
// instead. The old item.id key is still written (and read as fallback),
// so saves made before v126 keep working and the Continue Watching row
// — which reads by item.id — is unchanged.
function progressKey(item) {
  if (!item) return '';
  let yid = item.youtubeId || '';
  if (item.episodes && item.episodes.length) {
    const ep = item.episodes[P.epIndex] || item.episodes[0];
    yid = (ep && ep.youtubeId) || yid;
  }
  return yid ? 'yt:' + yid : item.id;
}
function saveProgress(item, time, dur) {
  if (!dur || !isFinite(dur) || dur <= 0) return; /* v242: HLS live Infinity */
  const rec = { t: Math.floor(time), d: Math.floor(dur), frac: time / dur, at: Date.now() }; /* PREMIUM_BEAUTY2_V485 */
  const k = progressKey(item);
  if (k) S.progress[k] = rec;
  if (item && item.id && item.id !== k) S.progress[item.id] = rec;
  LS.set('progress', S.progress);
}
// v158: remove one title from Continue Watching — deletes ONLY its saved
// progress entries (the yt: key for the movie / each episode, the item-id
// key, and legacy id:episode keys). Watchlist, Favorites and History are
// never touched.
function clearProgress(item) {
  if (!item) return;
  const keys = [item.id];
  if (item.youtubeId) keys.push('yt:' + item.youtubeId);
  if (item.episodes) item.episodes.forEach((ep, i) => { if (ep && ep.youtubeId) keys.push('yt:' + ep.youtubeId); keys.push(item.id + ':' + i); });
  for (const k of keys) delete S.progress[k];
  LS.set('progress', S.progress);
}
// v119: YouTube resume — the <video> (MP4/HLS) path already resumes via
// loadCandidate, but a YouTube embed reloaded from 0:00 on every retry
// (Last Battle / Avengement, 2026-12-07 — bad net -> "Try again" ->
// restart from the beginning). Same storage (S.progress, localStorage)
// and same window as MP4 (frac 0.02–0.95), minus ~4s so the viewer
// re-hears the last line instead of landing mid-sentence.
function savedResumeAt(item) {
  if (!item) return 0;
  const prog = S.progress[progressKey(item)] || S.progress[item.id + (item.episodes ? ':' + P.epIndex : '')] || S.progress[item.id];
  // v126: the old 2% floor refused to resume short watches of long films
  // (2 min into a 3-hour film is frac 0.011). Resume whenever the viewer
  // got past 10s and did not finish (frac < 0.95).
  if (!prog || !(prog.frac < 0.95) || !(prog.t > 10)) return 0;
  return Math.max(0, prog.t - 4);
}
function saveYtPosition(force) {
  try {
    if (!P.item || P.liveList || !P.ytPlayer || !P.ytFrame) return;
    const st = P.ytPlayer.getPlayerState ? P.ytPlayer.getPlayerState() : -1;
    P.ytApiSeen = true; // v159: the API answered — the failure verdict has evidence
    const now = Date.now();
    if (st === 0) { // ENDED — mark finished so it never resumes mid-way
      const d = P.ytPlayer.getDuration ? P.ytPlayer.getDuration() : 0;
      if (d > 0) { saveProgress(P.item, d, d); P.lastSave = now; }
      return;
    }
    if (st !== 1 && st !== 2) return; // save only while playing / paused
    if (!force && now - (P.lastSave || 0) < 5000) return;
    const t = P.ytPlayer.getCurrentTime ? P.ytPlayer.getCurrentTime() : 0;
    const d = P.ytPlayer.getDuration ? P.ytPlayer.getDuration() : 0;
    if (!t || !d || !isFinite(d) || d <= 0) return;
    P.ytLastPlayhead = t; P.ytLastPlayheadAt = now; // v159: fresh baseline for the playing-check
    P.lastSave = now;
    saveProgress(P.item, t, d);
  } catch (e) {}
}
// v159 — is the YouTube video REALLY playing right now? State PLAYING
// plus a playhead that advanced past the last value the progress
// poller recorded (fresh within 10s). A frozen playhead, a paused
// video, or an unreadable player all return false — the normal failure
// path then proceeds. Used as a last-moment guard before any failure
// verdict (fallThrough, notice auto-retry) so a false "failed to load"
// bar can never land on a playing video.
function ytIsActuallyPlaying() {
  try {
    if (!P.ytPlayer || !P.ytFrame || $('#playerModal').hidden) return false;
    const st = P.ytPlayer.getPlayerState ? P.ytPlayer.getPlayerState() : -1;
    if (st !== 1) return false;
    P.ytApiSeen = true;
    const cur = P.ytPlayer.getCurrentTime ? P.ytPlayer.getCurrentTime() : 0;
    if (!cur || cur <= 0) return false;
    const last = P.ytLastPlayhead || 0, at = P.ytLastPlayheadAt || 0;
    const fresh = at && (Date.now() - at <= 10000);
    const adv = fresh ? cur > last : cur > 0;
    P.ytLastPlayhead = cur; P.ytLastPlayheadAt = Date.now();
    return adv;
  } catch (e) { return false; }
}
// v160 — playback quality floor: ALWAYS 1080p; step down to 720p ONLY on
// sustained bad network, NEVER below 720p. YouTube's own auto quality
// would happily drop to 480p/360p on a slow link, so we request an
// explicit quality instead. setPlaybackQuality is a suggestion — the
// player keeps the closest available level — and a video whose max is
// 720p simply has no hd1080 to offer, so the levels check skips the
// request instead of erroring. Honest limit: 1080p needs ~5 Mbps and
// 720p ~2.5 Mbps sustained; no code can make 1080p play on a slower
// connection — this only copes as well as possible within the floor
// (pre-buffer, smart retry, 720p step-down when truly bad).
// v208 — Quality menu now offers Auto / 4K (hd2160) / 2K (hd1440) /
// 1080p / 720p. DEFAULT is still 1080p (phone is Full HD). A manual
// pick sets P.ytQualityManual and sticks for that playback session:
// the auto step-down/step-up and the start-time 1080p requests all
// skip while it is set; picking Auto hands quality back to YouTube
// ('default') and the auto logic stays hands-off too. A video whose
// max is lower simply has no such level, so the request is skipped
// instead of erroring (setPlaybackQuality is only a suggestion;
// YouTube falls back to the nearest available).
function ytSetQuality(q) {
  try {
    if (!P.ytPlayer || !P.ytFrame || $('#playerModal').hidden) return false;
    if (P.ytQuality === q) return true; // already requested
    // v267: already PLAYING at the requested quality (YouTube auto often
    // starts at 1080p on a good net) — a redundant setPlaybackQuality
    // reloads the stream and the video visibly stops ~1s after starting,
    // then resumes. Only call the setter when a real switch is needed.
    try { if (q !== 'default' && P.ytPlayer.getPlaybackQuality && P.ytPlayer.getPlaybackQuality() === q) { P.ytQuality = q; return true; } } catch (e) {}
    if (q === 'default') { P.ytPlayer.setPlaybackQuality('default'); P.ytQuality = 'default'; return true; } // v208: Auto — YouTube picks; 'default' is not a level, so no levels check
    const levels = P.ytPlayer.getAvailableQualityLevels ? P.ytPlayer.getAvailableQualityLevels() : null;
    if (levels && levels.length && levels.indexOf(q) === -1) return false; // video offers no such level
    P.ytPlayer.setPlaybackQuality(q);
    P.ytQuality = q;
    return true;
  } catch (e) { return false; }
}
// v160 pre-buffer REMOVED in v267 — see below.
function ytFastStartQuality() { // v293 fast start, 720p floor, 1080p after smooth play
  if (P.ytQualityManual) return;
  try {
    const cur = P.ytPlayer && P.ytPlayer.getPlaybackQuality ? P.ytPlayer.getPlaybackQuality() : '';
    if (cur === 'hd1080' || cur === 'hd1440' || cur === 'hd2160') { P.ytQuality = cur; return; }
    const c = navigator.connection || {};
    if ((c.downlink || 0) >= 8 && c.effectiveType === '4g') { ytSetQuality('hd1080'); return; }
  } catch (e) {}
  ytSetQuality('hd720'); // stall watcher steps up to hd1080 after smooth play
}
function ytPrebufferIfSlow() {
  // v267: NEVER pause a video that has already started playing. The old
  // v160 pre-buffer paused on the first PLAYING confirmation whenever
  // under 8% was loaded — for a 2-hour movie 8% is ~10 minutes of video,
  // so the bar was unreachable and nearly every start visibly played,
  // stopped for a second or more, then resumed (user report 2026-12-13).
  // YouTube buffers ahead on its own while playing; the stall watcher
  // still steps down to 720p on a sustained bad network (never below).
  clearTimeout(P.ytPrebufTimer); P.ytPrebufTimer = null;
}
function tryYtResumeSeek() {
  try {
    if (!P.item || P.liveList || P.ytResumeDone || !P.ytPlayer) return;
    const at = savedResumeAt(P.item);
    if (at <= 0) { P.ytResumeDone = true; return; }
    // v126: the old `cur > 20` abandon killed resume whenever the API
    // loaded late (first PLAYING tick already 20s+ in) or a pre-roll ad
    // delayed the seek. Keep seeking while the playhead is still far
    // behind the saved spot; stop only once it is there (or past it),
    // or 90s after the open (by then the viewer has taken control).
    if (P.openAt && Date.now() - P.openAt > 90000) { P.ytResumeDone = true; return; }
    const cur = P.ytPlayer.getCurrentTime ? P.ytPlayer.getCurrentTime() : 0;
    if (cur >= at - 10) { P.ytResumeDone = true; return; }
    P.ytPlayer.seekTo(at, true);
  } catch (e) { P.ytResumeDone = true; }
}
function startYtProgressTimer() {
  clearInterval(P.ytProgressTimer);
  P.ytProgressTimer = setInterval(() => {
    if ($('#playerModal').hidden || !P.ytFrame || P.liveList) { clearInterval(P.ytProgressTimer); P.ytProgressTimer = null; return; }
    // v126: attach the IFrame API player as soon as the script is ready
    // — the timer no longer depends on the watchdog having seen PLAYING
    // first. On a slow network the API can arrive long after the video
    // starts, and without the player nothing is ever saved (that was
    // the whole resume failure: the VOD path never loaded the API).
    if (!P.ytPlayer && window.YT && window.YT.Player && P.ytFrame) {
      try { P.ytPlayer = new YT.Player(P.ytFrame, {}); } catch (e) {}
    }
    if (!P.ytPlayer) return; // API not ready yet — keep waiting, do not stop
    try {
      const st = P.ytPlayer.getPlayerState ? P.ytPlayer.getPlayerState() : -1;
      if (st === 0) { saveYtPosition(true); clearInterval(P.ytProgressTimer); P.ytProgressTimer = null; return; }
      // v159 — second confirmation path: the video is PLAYING here, so
      // the watchdog may have missed it (late API attach). Hide any
      // false failure bar at once; the watchdog stands down on its own
      // next tick once it reads the same state.
      if (st === 1) { P.ytApiSeen = true; hideNotice(); ytFastStartQuality(); } // v293 fast start path — request 1080p here too (watchdog may have missed it); v208: never overrides a manual pick
      // v119: resume-seek retry — the first PLAYING poll can be a
      // pre-roll ad (seekTo is ignored during ads), so keep trying
      // while the playhead is still near the start.
      if (!P.ytResumeDone) tryYtResumeSeek();
      saveYtPosition(false);
    } catch (e) {}
  }, 5000);
}
// v119: Sound booster — VOCAL CLARITY first, not just loudness.
// MP4/HLS only: the site's own <video> element can be routed through
// the Web Audio API. Chain: source -> presence peaking filter (vocal
// range ~2.8 kHz, +6 dB, so dialogue cuts through) -> DynamicsCompressor
// (evens out quiet/loud dialogue and caps peaks, so boosted audio stays
// clear instead of harsh-clipping) -> GainNode (up to 2x) -> destination.
// YouTube embeds CANNOT be boosted: the IFrame API's setVolume caps at
// 100 and a cross-origin iframe's audio can never enter the Web Audio
// graph — the site also never touches YouTube volume, so YouTube already
// plays at its full 100%. Levels: 0 Off, 1 Clear voice (EQ + compressor,
// gain 1x), 2 Loud (gain 1.5x), 3 Max (gain 2x). The graph is built
// lazily on the first enable (a user tap = a gesture, so the
// AudioContext starts running); once built it stays connected — level 0
// just flattens the EQ, opens the compressor and sets gain 1, so normal
// playback is untouched. The <video> element is never replaced
// (resetVideoElement only clears src), so createMediaElementSource is
// called exactly once; if it ever throws, boost stays off and playback
// continues normally.
const BOOST_LEVELS = [
  { label: '🔊', eq: 0, thr: 0, ratio: 1, gain: 1 },
  { label: '🔊 Clear', eq: 6, thr: -18, ratio: 3, gain: 1 },
  { label: '🔊 1.5×', eq: 6, thr: -18, ratio: 3, gain: 1.5 },
  { label: '🔊 2×', eq: 6, thr: -20, ratio: 4, gain: 2 },
];
function ensureBoostGraph() {
  if (P.boostNodes) return P.boostNodes;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const v = video();
    const ctx = new AC();
    const src = ctx.createMediaElementSource(v);
    const eq = ctx.createBiquadFilter();
    eq.type = 'peaking'; eq.frequency.value = 2800; eq.Q.value = 1.0; eq.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = 0; comp.knee.value = 20; comp.ratio.value = 1;
    comp.attack.value = 0.003; comp.release.value = 0.25;
    const gain = ctx.createGain(); gain.gain.value = 1;
    src.connect(eq); eq.connect(comp); comp.connect(gain); gain.connect(ctx.destination);
    P.boostCtx = ctx; P.boostNodes = { eq, comp, gain };
    return P.boostNodes;
  } catch (e) { return null; }
}
// v279 (user 2026-12-13 22:58): NEVER build the Web Audio graph on a
// cross-origin no-CORS source (IA datanode MP4s serve no ACAO — v57):
// createMediaElementSource then outputs SILENCE, and once built even
// Off passes through it. Boost is only safe on blob:/data:/same-origin
// (hls.js MSE live, local files). Unsafe source: keep the saved level,
// skip the graph, say so honestly — audio must never disappear.
function boostSafeSource() {
  try {
    if (P.hlsJsActive) return true;
    const src = video().currentSrc || '';
    if (!src) return false;
    if (src.startsWith('blob:') || src.startsWith('data:')) return true;
    return new URL(src, location.href).origin === location.origin;
  } catch (e) { return false; }
}
function applyBoost(level, opts) {
  P.boostLevel = level;
  LS.set('boost', level);
  const btn = $('#ctrlBoost');
  if (btn) { btn.textContent = BOOST_LEVELS[level].label; btn.classList.toggle('active', level > 0); }
  if (level === 0) {
    // Graph (if built) goes neutral — audio passes through untouched.
    if (P.boostNodes) { try { P.boostNodes.eq.gain.value = 0; P.boostNodes.comp.threshold.value = 0; P.boostNodes.comp.ratio.value = 1; P.boostNodes.gain.gain.value = 1; } catch (e) {} }
    return;
  }
  if (!P.boostNodes && !boostSafeSource()) {
    if (!(opts && opts.quiet)) toast('🔊 এই ভিডিওতে সাউন্ড বুস্ট হয় না (সার্ভার অনুমতি দেয় না) — Live TV / HLS-এ চলবে');
    return;
  }
  if (P.boostNodes && !boostSafeSource() && !(opts && opts.quiet)) toast('🔊 শব্দ না এলে পেজটা রিলোড করুন');
  const nodes = ensureBoostGraph();
  if (!nodes) { P.boostLevel = 0; LS.set('boost', 0); if (btn) { btn.textContent = BOOST_LEVELS[0].label; btn.classList.remove('active'); } toast('Sound boost is not supported on this device'); return; }
  try { if (P.boostCtx && P.boostCtx.state === 'suspended') P.boostCtx.resume(); } catch (e) {}
  const L = BOOST_LEVELS[level];
  try {
    const t = P.boostCtx.currentTime;
    nodes.eq.gain.setTargetAtTime(L.eq, t, 0.05);
    nodes.comp.threshold.setTargetAtTime(L.thr, t, 0.05);
    nodes.comp.ratio.setTargetAtTime(L.ratio, t, 0.05);
    nodes.gain.gain.setTargetAtTime(L.gain, t, 0.05);
  } catch (e) {}
}
function cycleBoost() {
  if (P.ytFrame) return; // YouTube is the active player — no boost possible there
  applyBoost(((P.boostLevel || 0) + 1) % BOOST_LEVELS.length);
}


/* v271 Phase1 (9-28): Recently Added, Hidden Gems, Random, For You,
   Recently Viewed, Similar. Additive only; 18+ excluded via visibleLibrary. */
function mgRow(secId,rowId,items,limit){const sec=document.getElementById(secId),row=document.getElementById(rowId);if(!sec||!row)return;row.textContent='';items.slice(0,limit||12).forEach(it=>row.append(cardEl(it))) /* PERF_NO_HANG_V322: fewer cards per row */;sec.hidden=!items.length;sec.style.display=items.length?'':'none';}
function renderDiscovery(){
  if (S.tab !== 'home') { syncSectionVisibility(); return; } /* LIVE_TV_ONLY_V324: discovery rows Home-only, never Live TV */
  try{
    const libAll=visibleLibrary(); /* RECENTLY_ALL_NEW_V358: every kind (movie/series/natok/telefilm), any release year; 18+ stays out via visibleLibrary */
    const lib=libAll.filter(it=>it.kind!=='natok');
    /* RECENTLY_ALL_NEW_V358 (user 2026-12-17: সব নতুন এড রিসেন্টলিতে রাখো):
       ALL newly added titles land in Recently Added, newest first
       (addedDate desc, exact addedAt desc, latest feed entry first).
       No kind/year filter and no Trending exclusion — this row has first
       claim on the newest 24; later Home rows skip them (no repeats). */
    const _seen=new Set(); const _fresh=arr=>{const out=[];for(const it of arr){if(_seen.has(it.id))continue;_seen.add(it.id);out.push(it);if(out.length>=24)break;}return out;};
    const byDate=libAll.map((it,i)=>({it,i,d:it.addedDate||(it.addedAt?new Date(it.addedAt).toISOString().slice(0,10):'')})).filter(x=>x.d||x.it.ownerAdded).sort((a,b)=>String(b.d).localeCompare(String(a.d))||((b.it.addedAt||0)-(a.it.addedAt||0))||(b.i-a.i)).map(x=>x.it); /* OWNER_ANY_SITE_LINK_V405: owner add shows in Recently Added immediately */
    const _recent=_fresh(byDate); mgRow('recentSec','recentRow',_recent,24);
    /* ROADMAP_PHASE56_V437 Phase5 discovery: Latest Series + Latest Bangla Natok rows, newest first, no repeats, 18+ out via visibleLibrary. */
    mgRow('latestSeriesSec','latestSeriesRow',_fresh(byDate.filter(it=>it.kind==='series')),24);
    mgRow('latestNatokSec','latestNatokRow',_fresh(byDate.filter(it=>it.kind==='natok'&&it.genre!=='Telefilm')),24);
    mgRow('downloadSec','downloadRow',_fresh(lib.filter(isDownloadableItem).sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||(b.year||0)-(a.year||0)))); /* DOWNLOAD_QUALITY_V321 */
    /* MASTER_PLAN_STAGE3_V365 (master plan §2 Top Rated): real verified
       ratings only (rating field, never guessed), 7.5+, best first;
       18+ excluded via visibleLibrary, no repeat of rows above. */
    mgRow('topRatedSec','topRatedRow',_fresh(lib.filter(it=>typeof it.rating==='number'&&it.rating>=7.5&&(!it.year||it.year>=2000)).sort((a,b)=>(b.rating-a.rating)||((b.year||0)-(a.year||0)))),24);
    /* Hidden gems: older, less-recent titles, deterministic daily rotation */
    const day=Math.floor(Date.now()/86400000);
    const older=lib.filter(it=>it.year&&it.year>=2010&&it.year<=2022); /* PROBLEM_FIX_V325: no pre-2010 gems on Home */
    const gems=[];for(let i=0;i<older.length&&gems.length<48;i++){gems.push(older[(day*37+i*101)%older.length]);}
    /* MASTER_PLAN_STAGE25_V387 (master plan §2/§3 A-Rated): real
       aRated feed flag only (73 non-adult movies at v387), best
       verified rating first, no row repeats, 18+ excluded via
       visibleLibrary, hidden in Kids Mode. See All uses the real
       A-Rated filter below; smart search "a rated movie" too. */
    let _kids=false; try{_kids=!!(JSON.parse(localStorage.getItem('mgRoadmapV310')||'{}').kids)}catch(e){}
    if(_kids){const _as=document.getElementById('aRatedSec');if(_as){_as.hidden=true;_as.style.display='none'}}
    else mgRow('aRatedSec','aRatedRow',_fresh(libAll.filter(it=>it.aRated&&it.kind==='movie').sort((a,b)=>((b.rating||0)-(a.rating||0))||String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    /* MASTER_PLAN_STAGE26_V388 (master plan §2 Telefilms): real
       genre==='Telefilm' feed titles only (93 at v388, kind natok),
       newest first, no row repeats, 18+ excluded via visibleLibrary.
       See All sets the real genre filter. No login/mail wall. */
    mgRow('telefilmSec','telefilmRow',_fresh(libAll.filter(it=>it.genre==='Telefilm').sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    /* MASTER_PLAN_STAGE27_V389 (master plan §2 Documentaries): real
       genre==='Documentary' feed titles only, newest first, no row
       repeats, 18+ excluded via visibleLibrary. See All sets the
       real genre filter. No login/mail wall. */
    mgRow('docuSec','docuRow',_fresh(libAll.filter(it=>it.genre==='Documentary').sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    /* MASTER_PLAN_STAGE28_V390 (master plan §2 Animation): real
       genre==='Animation' feed titles only (101 in feed, 1 adult
       excluded via visibleLibrary), newest first, no row repeats.
       See All sets the real genre filter. No login/mail wall. */
    mgRow('animationSec','animationRow',_fresh(libAll.filter(it=>it.genre==='Animation').sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    /* MASTER_PLAN_STAGE29_V391 (master plan §2 Horror): real
       genre==='Horror' feed titles only (110 non-adult at v391),
       newest first, no row repeats, 18+ excluded via visibleLibrary,
       hidden in Kids Mode. See All sets the real genre filter.
       No login/mail wall for visitors. */
    if(_kids){const _hs=document.getElementById('horrorSec');if(_hs){_hs.hidden=true;_hs.style.display='none'}}
    else mgRow('horrorSec','horrorRow',_fresh(libAll.filter(it=>it.genre==='Horror').sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    /* MASTER_PLAN_STAGE30_V392 (master plan §2 Comedy): real
       genre==='Comedy' feed titles only (329 non-adult in the v391 feed),
       newest first, no row repeats, 18+ excluded via visibleLibrary.
       See All sets the real genre filter. No login/mail wall. */
    mgRow('comedySec','comedyRow',_fresh(libAll.filter(it=>it.genre==='Comedy').sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.year||0)-(a.year||0)))),24);
    mgRow('gemsSec','gemsRow',_fresh([...new Set(gems)]));
    const hist=LS.get('history',[]);const byId=new Map(lib.map(x=>[x.id,x]));const byKey=new Map(lib.map(x=>[stableKey(x),x]));
    const viewed=hist.map(id=>byId.get(id)||byKey.get(id)).filter(Boolean);
    mgRow('viewedSec','viewedRow',viewed.slice(0,24));
    /* ROADMAP_PHASE56_V437 Phase6 local personalization (no account/login wall): For You learns genre+language from this device's history, watchlist and favorites only. */
    const _mine=[...viewed,...(LS.get('watchlist',[])||[]).map(id=>byId.get(id)||byKey.get(id)),...(LS.get('favorites',[])||[]).map(id=>byId.get(id)||byKey.get(id))].filter(Boolean);
    if(_mine.length){
      /* ROADMAP_PHASE78_V438 Phase7 weighted recommendation: genre+language+kind+industry taste from this device only, verified rating as tiebreak, Hindi/Bengali/Urdu dubbed taste included via language. No server, no login wall, 18+ excluded via lib. */
      const _tally=f=>{const m=new Map();_mine.forEach(x=>{const v=x[f];if(v)m.set(v,(m.get(v)||0)+1)});return m};
      const _g=_tally('genre'),_l=_tally('language'),_k=_tally('kind'),_ind=_tally('industry');
      const seen=new Set(_mine.map(x=>x.id));
      const _score=x=>(_g.get(x.genre)||0)*3+(_l.get(x.language)||0)*2+(_k.get(x.kind)||0)+(_ind.get(x.industry)||0)+((parseFloat(x.rating)||0)>=6.5?1:0);
      mgRow('forYouSec','forYouRow',_fresh(lib.filter(x=>!seen.has(x.id)&&_score(x)>1).sort((a,b)=>_score(b)-_score(a)||String(b.addedDate||'').localeCompare(String(a.addedDate||'')))));
    }
    mgRenderPopular(libAll,_seen); /* MASTER_PLAN_STAGE13_V375 */
    mgRenderGenreChips(libAll); /* MASTER_PLAN_STAGE14_V376 */
    mgRenderIndustryChips(libAll); /* MASTER_PLAN_STAGE15_V377 */
    mgRenderLanguageChips(libAll); /* MASTER_PLAN_STAGE16_V378 */
    mgRenderCountryChips(libAll); /* MASTER_PLAN_STAGE17_V379 */
    mgRenderYearChips(libAll); /* MASTER_PLAN_STAGE18_V380 */
    mgRenderRatingChips(libAll); /* MASTER_PLAN_STAGE19_V381 */
    mgRenderKindChips(libAll); /* MASTER_PLAN_STAGE20_V382 */
    mgRenderStudioChips(libAll); /* MASTER_PLAN_STAGE21_V383 */
    mgRenderActorChips(libAll); /* MASTER_PLAN_STAGE22_V384 */
    mgRenderDirectorChips(libAll); /* MASTER_PLAN_STAGE23_V385 */
    mgRenderWriterChips(libAll); /* MASTER_PLAN_STAGE24_V386 */
  }catch(e){}
  syncSectionVisibility(); /* v277 */
}
/* MASTER_PLAN_STAGE13_V375 (master plan §2 Most Popular): REAL per-title
   view counts (same privacy-friendly Abacus counter as the detail 👁),
   never fake numbers. Candidates are bounded (this device's seen
   registry + newest catalog titles), counts are cached 6h in
   localStorage so repeat visits make zero extra requests, and the row
   only appears when at least 3 titles really have views. 18+ excluded
   via visibleLibrary; Home-only via syncSectionVisibility. */
let _mgPopularBusy=false;
function mgRenderPopular(libAll,seenIds){
  const sec=document.getElementById('popularSec'),row=document.getElementById('popularRow');
  if(!sec||!row||_mgPopularBusy)return;
  const byYt=new Map();libAll.forEach(it=>{if(it.youtubeId)byYt.set('t-'+it.youtubeId,it);});
  const show=counts=>{
    const items=counts.filter(c=>c.v>0&&byYt.has(c.k)&&!(seenIds&&seenIds.has(byYt.get(c.k).id))).sort((a,b)=>b.v-a.v).slice(0,24).map(c=>byYt.get(c.k));
    if(items.length<3){sec.hidden=true;sec.style.display='none';return;}
    row.textContent='';items.forEach(it=>row.append(cardEl(it)));
    sec.hidden=false;sec.style.display='';
    if(S.tab!=='home'||anyFilterActive())sec.style.display='none';
  };
  try{
    const cached=LS.get('popularCache',null);
    if(cached&&cached.at&&Date.now()-cached.at<6*3600*1000&&Array.isArray(cached.counts)){show(cached.counts);return;}
  }catch(e){}
  const cand=new Set();
  /* BUGFIX_ROUND2_V492: only titles this device actually opened (their
     Abacus keys were created by /hit). Guessing the newest 20 catalog
     titles caused ~18 guaranteed 404s per load for never-hit keys. */
  try{Object.keys(JSON.parse(localStorage.getItem('cg_vc_seen')||'{}')).slice(0,40).forEach(k=>cand.add(k));}catch(e){}
  const keys=[...cand].filter(k=>byYt.has(k)).slice(0,60);
  if(keys.length<3)return;
  _mgPopularBusy=true;
  const idle=window.requestIdleCallback?cb=>requestIdleCallback(cb,{timeout:2500}):cb=>setTimeout(cb,800);
  idle(async()=>{
    try{
      const counts=await Promise.all(keys.map(async k=>{
        try{const r=await fetch('https://abacus.jasoncameron.dev/get/cinemajhuli-ovro-2026/'+k);if(!r.ok)return{k,v:0};const j=await r.json();return{k,v:(j&&typeof j.value==='number')?j.value:0};}catch(e){return{k,v:0};}
      }));
      try{LS.set('popularCache',{at:Date.now(),counts});}catch(e){}
      if(S.tab==='home')show(counts);
    }catch(e){}finally{_mgPopularBusy=false;}
  });
}
/* MASTER_PLAN_STAGE14_V376 (master plan §2 genre sections / §3):
   Home genre chips from REAL feed genre counts (18+ excluded via
   visibleLibrary upstream); tap sets the real genre filter. */
function mgRenderGenreChips(libAll){
  const sec=document.getElementById('genreChipsSec'),box=document.getElementById('genreChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const g=(it.genre||'').trim(); if(g)counts.set(g,(counts.get(g)||0)+1); }
  const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=g+' · '+n;b.setAttribute('aria-label','Genre '+g+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterGenre');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value.toLowerCase()===g.toLowerCase());
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}
/* MASTER_PLAN_STAGE15_V377 (master plan §2 country/industry sections):
   Home industry chips from REAL feed industry counts (18+ excluded via
   visibleLibrary upstream); tap sets the real industry filter. */
function mgRenderIndustryChips(libAll){
  const sec=document.getElementById('industryChipsSec'),box=document.getElementById('industryChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const g=(it.industry||'').trim(); if(g)counts.set(g,(counts.get(g)||0)+1); }
  const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=g+' · '+n;b.setAttribute('aria-label','Industry '+g+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterIndustry');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value.toLowerCase()===g.toLowerCase());
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE16_V378 (master plan §2 language sections / §3):
   Home language chips from REAL feed language counts (18+ excluded via
   visibleLibrary upstream); display label in English, tap sets the real
   language filter with the raw feed value. */
function mgRenderLanguageChips(libAll){
  const sec=document.getElementById('languageChipsSec'),box=document.getElementById('languageChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const g=(it.language||'').trim(); if(g&&!DUB_LANGS.includes(g))counts.set(g,(counts.get(g)||0)+1); /* DUB_SEARCH_CHIPS_V394: dub chips only under search, not Home top */ }
  const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=labelEn(g)+' · '+n;b.setAttribute('aria-label','Language '+labelEn(g)+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterLang');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value.toLowerCase()===g.toLowerCase());
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE17_V379 (master plan §2 country sections / §3
   advanced filters): Home country chips from REAL feed country counts
   (18+ excluded via visibleLibrary upstream); English display label,
   tap sets the real country filter with the raw feed value. */
function mgRenderCountryChips(libAll){
  const sec=document.getElementById('countryChipsSec'),box=document.getElementById('countryChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const g=(it.country||'').trim(); if(g)counts.set(g,(counts.get(g)||0)+1); }
  const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=labelEn(g)+' · '+n;b.setAttribute('aria-label','Country '+labelEn(g)+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterCountry');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value.toLowerCase()===g.toLowerCase());
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE18_V380 (master plan §2/§3 year sections):
   Home year chips from REAL feed year counts, newest years first
   (18+ excluded via visibleLibrary upstream); tap sets the real
   existing year filter. No login/mail wall, player untouched. */
function mgRenderYearChips(libAll){
  const sec=document.getElementById('yearChipsSec'),box=document.getElementById('yearChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const y=String(it.year||'').trim(); if(/^\d{4}$/.test(y))counts.set(y,(counts.get(y)||0)+1); }
  const top=[...counts.entries()].sort((a,b)=>Number(b[0])-Number(a[0])).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [y,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=y+' · '+n;b.setAttribute('aria-label','Year '+y+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterYear');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value===y);
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE19_V381 (master plan §2/§3 rating sections):
   Home IMDb rating chips from REAL feed rating counts (18+ excluded
   via visibleLibrary upstream); tap runs the real smart search
   "imdb X+" so only verified rating >= X titles show, best first.
   No login/mail wall, player untouched. */
function mgRenderRatingChips(libAll){
  const sec=document.getElementById('ratingChipsSec'),box=document.getElementById('ratingChips');
  if(!sec||!box)return;
  const tiers=[8,7.5,7,6.5];
  const rows=tiers.map(min=>[min,libAll.filter(it=>typeof it.rating==='number'&&it.rating>=min).length]).filter(r=>r[1]>0);
  if(rows.length<2){sec.hidden=true;return;}
  box.textContent='';
  for(const [min,n] of rows){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent='★ '+min.toFixed(1)+'+ · '+n;b.setAttribute('aria-label','IMDb rating '+min.toFixed(1)+' or higher, '+n+' titles');
    b.addEventListener('click',()=>{
      const si=document.getElementById('searchInput');if(!si)return;
      si.value='imdb '+min+'+'; si.dispatchEvent(new Event('input',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE20_V382 (master plan §2 browse sections):
   Home Browse chips from REAL feed kind counts (18+ excluded via
   visibleLibrary upstream); tap opens the real Movies/Series/Natok
   tab. No login/mail wall, player untouched. */
function mgRenderKindChips(libAll){
  const sec=document.getElementById('kindChipsSec'),box=document.getElementById('kindChips');
  if(!sec||!box)return;
  const kinds=[['movies','movie','🎬 Movies'],['series','series','📺 Series'],['natok','natok','🎭 Natoks']];
  const rows=kinds.map(([tab,kind,label])=>[tab,label,libAll.filter(it=>it.kind===kind).length]).filter(r=>r[2]>0);
  if(rows.length<2){sec.hidden=true;return;}
  box.textContent='';
  for(const [tab,label,n] of rows){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=label+' · '+n;b.setAttribute('aria-label',label+', '+n+' titles');
    b.addEventListener('click',()=>{ setTab(tab); window.scrollTo({top:0,behavior:'smooth'}); });
    box.append(b);
  }
  sec.hidden=false;
}


/* MASTER_PLAN_STAGE21_V383 (master plan §2/§3 studio sections):
   Home Studios chips from REAL feed providerName counts (18+
   excluded via visibleLibrary upstream); tap sets the real studio
   filter (new filter dimension, also a Studio select in filters).
   No login/mail wall, player untouched. */
function mgRenderStudioChips(libAll){
  const sec=document.getElementById('studioChipsSec'),box=document.getElementById('studioChips');
  if(!sec||!box)return;
  const counts=new Map();
  for(const it of libAll){ const g=(it.providerName||'').trim(); if(g)counts.set(g,(counts.get(g)||0)+1); }
  const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const label=g.replace(/\s*\(Official\)\s*$/,'');
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=label+' · '+n;b.setAttribute('aria-label','Studio '+label+', '+n+' titles');
    b.addEventListener('click',()=>{
      const sel=document.getElementById('filterStudio');if(!sel)return;
      const opt=[...sel.options].find(o=>o.value===g);
      if(!opt)return; sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE22_V384 (master plan §2/§3 actor sections):
   Home Top Actors chips from REAL feed cast counts (18+ excluded
   via visibleLibrary upstream); tap runs the real actor search.
   No login/mail wall, player untouched. */
function mgRenderActorChips(libAll){
  const sec=document.getElementById('actorChipsSec'),box=document.getElementById('actorChips');
  if(!sec||!box)return;
  const counts=mgPersonCounts(libAll,'cast'); /* TOP_ACTORS_DEDUP_V399 */
  const top=[...counts.entries()].filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=g+' · '+n;b.setAttribute('aria-label','Actor '+g+', '+n+' titles');
    b.addEventListener('click',()=>{
      const inp=document.getElementById('searchInput');if(!inp)return;
      inp.value=g; inp.dispatchEvent(new Event('input',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE23_V385 (master plan §2/§3 director sections):
   Home Top Directors chips from REAL feed director counts (18+
   excluded via visibleLibrary upstream); tap runs the real director
   search. Verified director data only, never guessed. No login/
   mail wall, player untouched. */
function mgRenderDirectorChips(libAll){
  const sec=document.getElementById('directorChipsSec'),box=document.getElementById('directorChips');
  if(!sec||!box)return;
  const counts=mgPersonCounts(libAll,'director'); /* TOP_ACTORS_DEDUP_V399 */
  const top=[...counts.entries()].filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=g+' · '+n;b.setAttribute('aria-label','Director '+g+', '+n+' titles');
    b.addEventListener('click',()=>{
      const inp=document.getElementById('searchInput');if(!inp)return;
      inp.value=g; inp.dispatchEvent(new Event('input',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

/* MASTER_PLAN_STAGE24_V386 (master plan §2/§3 writer sections):
   Home Top Writers chips from REAL feed writer counts (18+ excluded
   via visibleLibrary upstream); tap runs the real writer search.
   Verified writer data only, never guessed. No login/mail wall,
   player untouched. */
function mgRenderWriterChips(libAll){
  const sec=document.getElementById('writerChipsSec'),box=document.getElementById('writerChips');
  if(!sec||!box)return;
  const counts=mgPersonCounts(libAll,'writer'); /* TOP_ACTORS_DEDUP_V399 */
  const top=[...counts.entries()].filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,12);
  if(top.length<3){sec.hidden=true;return;}
  box.textContent='';
  for(const [g,n] of top){
    const b=document.createElement('button');b.type='button';b.className='genre-chip';
    b.textContent=g+' · '+n;b.setAttribute('aria-label','Writer '+g+', '+n+' titles');
    b.addEventListener('click',()=>{
      const inp=document.getElementById('searchInput');if(!inp)return;
      inp.value=g; inp.dispatchEvent(new Event('input',{bubbles:true}));
      document.getElementById('gridTitle')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    box.append(b);
  }
  sec.hidden=false;
}

function renderSimilar(item){
  const box=document.getElementById('detailSimilar');if(!box)return;box.textContent='';
  try{
    const sim=visibleLibrary().filter(x=>x.id!==item.id&&x.kind===item.kind&&((item.genre&&x.genre===item.genre)||(item.language&&x.language===item.language))).slice(0,12);
    if(!sim.length)return;
    const t=document.createElement('h3');t.textContent='🎬 Similar';box.append(t);
    const row=document.createElement('div');row.className='row';sim.forEach(it=>row.append(cardEl(it)));box.append(row);
  }catch(e){}
}
document.addEventListener('click',e=>{
  if(e.target&&e.target.id==='randomBtn'){const lib=visibleLibrary().filter(it=>it.kind==='movie');if(lib.length)openDetail(lib[Math.floor(Math.random()*lib.length)]);}
});

let _mgRenderQueued=false;
function renderAll() { /* PERF_DEEP_V323: coalesce bursts (init+setTab+cloud+mega used to each full-render) */
  if(_mgRenderQueued)return; _mgRenderQueued=true;
  requestAnimationFrame(()=>{_mgRenderQueued=false;_mgRenderAllNow()});
}
function _mgRenderAllNow() { /* PERF_NO_HANG_V322: paint first screen first, heavy rows when idle — phone must not hang on entry */
  renderHero(); renderContinue(); renderTrending();
  const idle = window.requestIdleCallback ? cb => requestIdleCallback(cb, { timeout: 1200 }) : cb => setTimeout(cb, 350);
  idle(() => { try { renderDiscovery(); renderCollections(); } catch (e) {} });
  // v53: the adult tab has its own grid — renderGrid() would wipe it with
  // the library (this clobbered the 18+ folder whenever anything refreshed).
  if (S.tab === 'archive') renderArchiveGrid();
  else if (S.tab === 'adult') renderAdultGrid();
  else renderGrid();
  renderSyncPill();
  renderSiteStatus(); // v155: status strip + guide panel stay in sync with the catalog
}
function setTab(tab) {
  // v116: Discover + Archive tabs removed from the UI (Discover is empty
  // without a TMDb key, Archive unused) — any stale path lands on Home.
  if (tab === 'discover' || tab === 'archive') tab = 'home';
  // 18+ folder is age-gated on EVERY tap (v135, user request): the
  // warning modal appears and the current tab stays active until Yes is
  // tapped. Consent is session-only (S.adultEntered, never saved), so
  // leaving the tab and coming back asks again.
  if (tab !== 'adult') S.adultEntered = false;
  /* KIDS_GATE_V490: Kids Mode must block the 18+ folder completely —
     previously the age gate still opened and Yes entered. Kids state
     lives in mgRoadmapV310 (settings box), read it directly. */
  if (tab === 'adult') {
    let _kids = false;
    try { _kids = !!(JSON.parse(localStorage.getItem('mgRoadmapV310') || '{}').kids); } catch (e) {}
    if (_kids) { toast('👶 Kids Mode চালু — 18+ বন্ধ আছে'); return; }
  }
  if (tab === 'adult' && !S.adultEntered) { showModal('adultGateModal'); return; }
  S.tab = tab; S.gridShown = 24; if (tab === 'livetv') S.liveCustomShown = 50;
  // v171: remember the tab so a refresh lands back on the same tab (Series,
  // 18+ etc.) instead of Home. Saved only on a real switch — the 18+ gate
  // above returns early, so a blocked adult tap never saves 'adult'.
  LS.set('tab', tab);
  /* TAB_DEEPLINK_V490: keep ?tab= in the URL so the current tab is
     shareable/bookmarkable; home stays clean. replaceState only —
     no history spam, Back behaviour unchanged. Skip while a ?watch=
     detail link is open so its URL is not clobbered. */
  try {
    const _qs = new URLSearchParams(location.search);
    if (!_qs.has('watch')) {
      const _want = tab === 'home' ? '' : '?tab=' + tab;
      if (location.search !== _want) history.replaceState(null, '', location.pathname + _want + location.hash);
    }
  } catch (e) {}
  const as = $('#adultSites'); if (as) as.hidden = tab !== 'adult';
  const lc = $('#liveCats'); if (lc) lc.hidden = tab !== 'livetv';
  const flt = $('#filters'); if (flt) flt.style.display = (tab === 'adult' || tab === 'livetv') ? 'none' : ''; /* v242: genre/lang filters do nothing on 18+/Live TV */
  const ll = $('#liveLinkouts'); if (ll) ll.hidden = tab !== 'livetv';
  const ps = $('#providersSec'); if (ps) ps.style.display = (tab === 'livetv' || tab === 'adult') ? 'none' : ''; /* LIVE_TV_ONLY_V324 */
  const mr = $('#mgRecentRow'); if (mr) mr.style.display = tab === 'livetv' ? '' : 'none'; const lb = $('#mgLiveBar'); if (lb) lb.style.display = tab === 'livetv' ? '' : 'none';
  $$('#tabs .tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  // v116: discoverSec removed from index.html — no Discover section to show/hide.
  $('#trendingSec').style.display = (tab === 'home' || tab === 'movies' || tab === 'series' || tab === 'cartoon') ? '' : 'none';
  $('#continueSec').style.display = tab === 'home' ? '' : 'none';
  $('#collectionsSec').style.display = tab === 'home' ? '' : 'none'; // v110: Collections on Home only
  $('#statusStripSec').style.display = tab === 'home' ? '' : 'none'; // v155: status strip on Home only
  syncSectionVisibility(); /* v277 */
  renderHero(); restartHeroTimer(); // v67: hero only on the Movies tab
  if (tab === 'archive') {
    if (!S.iaItems.length) loadIaPage(1, '');
    renderArchiveGrid();
  } else if (tab === 'adult') {
    if (!S.adultItems.length) loadAdultPage(1, '');
    renderAdultGrid();
  } else if (tab === 'discover') {
    renderDiscoverState();
  } else if (tab === 'livetv') {
    renderLiveTv();
    // v84: no tvAutoPlay() — the tab shows the channel list only;
    // playback starts when the user taps a channel card.
  } else renderGrid();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------- player ---------------- */
/* NEW PLAYER (v20) — rebuilt from scratch, old player removed.
   Root cause of the "Try again over every playing video" bug: the old
   overlay's CSS was `.player-error{display:flex}` — an author display
   rule beats the UA `[hidden]{display:none}` rule, so #playerError was
   painted over the video on EVERY player open no matter what the JS
   guards did (the guards only flipped the `hidden` attribute, which
   had no visual effect). This player has NO blocking error overlay at
   all: the only failure UI is #playerNotice, a small bar in normal
   flow BELOW the video area (it can never cover the video), shown only
   after a genuine playback failure. */
const P = { item: null, epIndex: 0, candidates: [], candIdx: 0, candFor: null, resetting: false, retried: false, stallStart: null, watchTimer: null, lastBuffered: 0, dlAbort: null, subTrack: null, ytFrame: null, embedFrame: null, embedTimer: null, ytTimer: null, ytPlayer: null, ytReloadedOnce: false, ytFellBack: false, ytPlaylistTried: false, ytSurfHops: 0, ytSurfing: false, hls: null, tapTimer: null, tapCount: 0, lastSave: 0, liveList: null, liveIdx: 0, menuKind: null, loadSeq: 0, metaHandler: null, loadStart: null, lastProgress: 0, autoplayBlocked: false, openSeq: 0, openFallbackTimer: null, openAt: null, stuckNotified: false, stuckWatch: null, loadError: false, ytWatchdog: null, ytDeadline: 0, ytPlaylistGraceUntil: 0, ytConfirmed: false, ytOnError: null, ytShiftMsg: false, ytRetried: false, ytFrameReady: false, ytApiSeen: false, ytBlindRearms: 0, ytLastPlayhead: -1, ytLastPlayheadAt: 0, noticeAutoTimer: null, noticeAutoForOpen: 0, noticeAutoCount: 0, firstPlayAt: 0, /* PLAYBACK_NO_SPIN_V413 */ ytResumeDone: false, ytProgressTimer: null, ytStallTimer: null, ytQuality: '', ytQualityManual: false, ytSubOffFor: '', ytSubAutoFor: '', ytSubAutoFrame: null, ytSubManualFor: '', ytUiTimer: null, uiTapHideAt: 0, boostCtx: null, boostNodes: null, boostLevel: 0, playerHistory: false, returnDetail: null, locked: false, fitMode: 'fit', bright: 1, ctrlTimer: null, ytWasPlaying: false, zoom: 1, panX: 0, panY: 0 };
const video = () => $('#playerVideo');
function destroyHls() { if (P.hls) { try { P.hls.destroy(); } catch (e) {} P.hls = null; } }
/* v23: hls.js (624KB) is no longer parsed on every visit — it loads on
   demand the first time an HLS (.m3u8) channel is opened. The file stays
   in the service-worker cache, so repeat loads come from cache instantly. */
let hlsLoadPromise = null;
function ensureHls() {
  if (window.Hls) return Promise.resolve(true);
  if (hlsLoadPromise) return hlsLoadPromise;
  hlsLoadPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'js/hls.min.js';
    // v262 bug fix: a failed load must not be cached for the whole
    // session (one network hiccup killed every HLS channel until a
    // page reload) — drop the promise + dead tag so the next open retries.
    s.onload = () => { if (window.Hls) resolve(true); else { hlsLoadPromise = null; s.remove(); resolve(false); } };
    s.onerror = () => { hlsLoadPromise = null; s.remove(); resolve(false); };
    document.head.appendChild(s);
  });
  return hlsLoadPromise;
}
function showModal(id) { $('#' + id).hidden = false; const card = $('#' + id).querySelector('.modal-card'); if (card) card.scrollTop = 0; } /* v137 GLITCH FIX: the modal card is reused — its scroll position survived between opens, so a series detail could open scrolled halfway down showing a random middle of the content. Always open at the top. */
/* v320 BACK_HISTORY_V320 — overlay history stack (owner bug report
   2026-12-14: arriving from a link, playing a video, then tapping Back
   threw the viewer straight out of the site). Root causes: the detail
   view had NO history entry at all, and the player's own back arrow
   called history.back(), which leaves the site whenever the player
   entry is missing/already consumed (external-link arrival, in-app
   webviews, fullscreen races). Rules now:
   - Detail and player each push ONE entry on fresh open.
   - Programmatic close (player back arrow, ✕, Esc, backdrop) NEVER
     calls history.back(): it closes directly and replaceState()s the
     overlay entry in place, so it can never exit the site. Player
     close returns to the detail view it was opened from.
   - Phone Back (popstate) closes the topmost overlay only:
     player -> detail -> list. Only Back on the plain list leaves. */
var mgDetailHistory = false, mgHistGestureless = false;
function mgPushHist(state) {
  try {
    history.pushState({ mg: state }, '');
    // Chrome may skip history entries pushed without a user gesture
    // (deep-link detail auto-open); remember so the first tap can add
    // a gesture-backed entry before Back is ever pressed.
    if (!(navigator.userActivation && navigator.userActivation.hasBeenActive)) mgHistGestureless = true;
    return true;
  } catch (e) { return false; }
}
function mgReplaceHist(state) { try { history.replaceState({ mg: state }, ''); } catch (e) {} }
document.addEventListener('pointerdown', () => {
  if (!mgHistGestureless) return;
  mgHistGestureless = false;
  try {
    if (!$('#playerModal').hidden) mgPushHist('player');
    else if (!$('#detailModal').hidden) mgPushHist('detail');
  } catch (e) {}
}, true);
function closeModal(id) {
  // Fullscreen landscape (v115): leave fullscreen BEFORE hiding the
  // modal, so closing the player can never strand a black fullscreen.
  if (id === 'playerModal' && (document.fullscreenElement || document.webkitFullscreenElement)) {
    try { const ex = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen(); if (ex && ex.catch) ex.catch(() => {}); } catch (e) {}
  }
  if (id === 'playerModal') {
    const backTo = P.returnDetail; P.returnDetail = null;
    $('#playerModal').hidden = true; stopPlayer();
    if (P.playerHistory) { P.playerHistory = false; mgReplaceHist(backTo ? 'detail' : 'home'); }
    if (backTo) { mgDetailHistory = true; openDetail(backTo); }
    return;
  }
  $('#' + id).hidden = true;
  if (id === 'detailModal') {
    document.body.style.overflow = '';
    if (mgDetailHistory) { mgDetailHistory = false; mgReplaceHist('home'); }
  }
}
function hideNotice() { $('#playerNotice').hidden = true; clearTimeout(P.noticeAutoTimer); P.noticeAutoTimer = null; }
/* v61: HARD RESET of the <video> element — called on every openPlayer and
   on player close. The old code never touched the element in openPlayer, so
   the previous title's src + currentTime + frame stayed in place while the
   async metadata fetch ran — and if that fetch was dropped (openSeq guard)
   or slow, the stale title kept playing under the NEW title's name
   (Tayuu resuming under RKI-400 / Pornography / CNN in the v60 tap-test).
   Removing src WITHOUT load() leaves the old frame/time displayed, so
   load() is called too; the src-less load queues an async <video> error
   event, which the error handler ignores while P.resetting is set (the
   flag clears on the next task, after that event has had its chance to
   fire — the handler also checks !v.currentSrc as a second guard). Also
   clears the stale loadedmetadata listener, subtitle track and candidate
   list, so no previous title's state can leak into the new one. */
function resetVideoElement() {
  const v = video();
  P.resetting = true;
  try { v.pause(); } catch (e) {}
  v.removeAttribute('src');
  v.removeAttribute('poster');
  v.style.filter = ''; // v201: brightness swipe reset
  if (P.metaHandler) { try { v.removeEventListener('loadedmetadata', P.metaHandler); } catch (e) {} P.metaHandler = null; }
  if (P.subTrack) { try { P.subTrack.remove(); } catch (e) {} P.subTrack = null; }
  { const w = $('#playerWrap'); if (w) w.classList.remove('mg-sub-safe'); } /* SUBTITLE_BELOW_WHITE_V407 */
  try { v.load(); } catch (e) {}
  setTimeout(() => { P.resetting = false; }, 0);
  P.candidates = [];
  P.candIdx = 0;
  P.candFor = null;
  P.loadStart = null;
  P.loadError = false;
  P.lastProgress = 0;
  P.autoplayBlocked = false;
  P.ytQualityManual = false; // v208: fresh session — no manual pick yet
  setQualityLabel('Auto');
  $('#timeCur').textContent = '0:00';
  $('#timeDur').textContent = '0:00';
  const bar = $('#seekBar'); if (bar) { bar.value = '0'; bar.disabled = false; } // v188: a live YouTube open disables the seek bar
  hideNotice();
}
function stopPlayer() {
  // v119: resume — save the YouTube position before tearing the player
  // down, so reopening the title resumes where it stopped.
  try { saveYtPosition(true); } catch (e) {}
  clearInterval(P.ytProgressTimer); P.ytProgressTimer = null;
  clearInterval(P.ytStallTimer); P.ytStallTimer = null;
  clearTimeout(P.ytPrebufTimer); P.ytPrebufTimer = null; // v160: never resume a closed player
  clearInterval(P.ytUiTimer); P.ytUiTimer = null; // v188: stop mirroring YouTube state into the site controls
  // v119: suspend the boost AudioContext when the player closes — it
  // resumes on the next play gesture / boost tap; no silent battery use.
  try { if (P.boostCtx && P.boostCtx.state === 'running') P.boostCtx.suspend(); } catch (e) {}
  const v = video();
  // v61: full reset (pause, src/poster out, load() to a truly empty
  // element) — the old removeAttribute('src') without load() left the
  // previous title's frame/time displayed (0:37/1:11:02 after closing
  // Tayuu). The src-less load()'s async error event is ignored while
  // P.resetting is set (see resetVideoElement).
  resetVideoElement();
  destroyHls();
  destroyYtPlayer();
  if (P.ytFrame) { P.ytFrame.remove(); P.ytFrame = null; }
  if (P.embedFrame) { P.embedFrame.remove(); P.embedFrame = null; } /* OWNER_ANY_SITE_LINK_V405 */
  clearTimeout(P.embedTimer); P.embedTimer = null;
  resetZoom(); // v203: next video starts at normal size (clears native-video transform too)
  clearTimeout(P.ytTimer); P.ytTimer = null;
  clearInterval(P.ytWatchdog); P.ytWatchdog = null; P.ytOnError = null; P.ytConfirmed = false;
  clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null; // v66
  P.openAt = null; P.stuckNotified = false; // v68: no stuck open anymore
  $('#playerControls').style.display = ''; // playYoutube hides these; restore for MP4 playback
  $('#ctrlPip').style.display = ''; $('#ctrlAudio').style.display = ''; // v188: unhide the MP4-only buttons hidden for YouTube
  $('#playerGesture').style.display = ''; // playYoutube hides the gesture layer so taps reach YouTube
  v.style.display = '';
  clearInterval(P.watchTimer); P.watchTimer = null;
  document.body.style.overflow = '';
  if (P.dlAbort) { P.dlAbort.abort(); P.dlAbort = null; }
  $('#playerDl').hidden = true;
  hideNotice();
  $('#playerLoading').style.display = '';
  // Live channel switcher (v21): hidden again when the player closes.
  $('#ctrlPrevCh').hidden = true; $('#ctrlChList').hidden = true; $('#ctrlNextCh').hidden = true;
  // Cast button (v25): hidden again when the player closes.
  $('#ctrlCast').hidden = true; $('#ctrlCast').classList.remove('casting');
  $('#playerMenu').hidden = true; P.menuKind = null;
  P.liveList = null; P.liveIdx = 0;
  // v201: screen lock + auto-hide die with the player.
  setPlayerLock(false, true);
  // v262: a pending tap / 2x-hold must not leak into the next title
  // (stale tapCount made the first tap of the next video seek/hide,
  // and a hold released after close left the speed stuck at 2x).
  clearTimeout(P.tapTimer); P.tapTimer = null; P.tapCount = 0;
  if (P.holdCleanup) { try { P.holdCleanup(); } catch (e) {} }
  clearTimeout(P.ctrlTimer); P.ctrlTimer = null;
  const pw = $('#playerWrap'); if (pw) pw.classList.remove('hide-ctrl');
}
function currentEpItem() {
  const it = P.item; if (!it) return null;
  if (it.episodes && it.episodes.length) {
    const ep = it.episodes[P.epIndex] || it.episodes[0];
    return Object.assign({}, it, { youtubeId: ep.embedUrl ? '' : (ep.youtubeId || it.youtubeId), videoUrl: ep.embedUrl ? '' : (ep.video || ep.videoUrl || it.videoUrl), embedUrl: ep.embedUrl || '', sourceUrl: ep.sourceUrl || ep.embedUrl || '', pageLink: !!ep.pageLink, linkType: ep.linkType || '', poster: ep.poster || it.poster, name: it.name + ' — ' + ep.title, episodeTitle: ep.title }); /* OWNER_ANY_SITE_LINK_V405 */
  }
  return it;
}
/* v68/v69: the ONE stuck check every recovery path uses — it looks only
   at the CURRENT player state, never at a captured open token or at
   video().currentSrc (both proved unreliable: currentSrc can stay truthy
   on a stale URL after playback, and a superseding open silences the
   myOpen guard AND the 20s race's catch). Fires once per open, only when
   the player has been open >22s with no video data. v69: a STARTED load
   can be stuck too — the v68 tap-test proved it (RKI-400/Pornography:
   load started, then hung with no error event, and the old
   `if (P.loadStart) return false` silenced the notice for ever; the
   only other rescue was the 80s watchdog). So it also fires when the
   load errored (P.loadError, set by the video error handler) or when
   nothing has arrived for 15s. A slow-but-moving download is left
   alone. try/catch so it can never die silently. */
function maybeShowStuckNotice() {
  try {
    if ($('#playerModal').hidden || P.ytFrame || P.embedFrame) return false;
    if (P.stuckNotified || P.firstPlayAt) return false; /* PLAYBACK_NO_SPIN_V413 */
    if (!P.openAt || Date.now() - P.openAt < 15000) return false;
    const v = video();
    // Ready but paused = autoplay was blocked; the big play button is
    // the answer, not an error. Hide the spinner, show controls.
    if (v.readyState >= 3 && v.paused && !v.ended) { $('#playerLoading').style.display = 'none'; showControls(); return false; }
    if (!v.paused && v.readyState >= 2) return false; // actually starting
    // PLAYBACK_NO_SPIN_V413 root cause: the old guard required
    // !duration AND no progress for 15s — but 'progress' keeps firing
    // while a huge IA file downloads (moov-at-end titles especially),
    // so the notice NEVER fired and the gold spinner spun forever
    // (owner screenshot 2026-12-18, 18+). Now: no first play within
    // 15s of open = stuck, whatever progress/duration say. One
    // auto-retry on the next candidate/quality, then a clear Bengali
    // notice with retry + source buttons. Never spin forever.
    if (!P.retried && P.candidates.length && P.candIdx + 1 < P.candidates.length) {
      P.retried = true; P.openAt = Date.now(); /* fresh 15s for the retry */
      loadCandidate(P.candIdx + 1); return true;
    }
    P.stuckNotified = true;
    $('#playerLoading').style.display = 'none';
    showPlayerNotice(P.item);
    return true;
  } catch (e) { return false; }
}
async function openPlayer(item, opts) {
  opts = opts || {};
  // v60: open token — two opens can overlap (a tap while the previous
  // title's metadata fetch is still pending). The async continuation
  // below must only apply to the LATEST open; a stale one resolving
  // late used to overwrite P.candidates with the PREVIOUS title's files
  // (that is how Pornography's Quality menu showed Tayuu's two 1795 MB
  // files instead of its own single 1165 MB file).
  const myOpen = ++P.openSeq;
  // v68: track this open's start for the stuck watchdog (see
  // maybeShowStuckNotice). Reset per open so every open gets its own 22s.
  P.openAt = Date.now(); P.stuckNotified = false; P.firstPlayAt = 0; /* PLAYBACK_NO_SPIN_V413 */
  // v68 HARD FALLBACK (replaces the v66 timer's fragile guards) — the v66
  // tap-test proved the 22s timer NEVER fired for a stuck 2nd/3rd title
  // even though the timer code IS in the served file (verified live, both
  // hosts). Its guards were the failure: `video().currentSrc` can stay
  // truthy (stale URL) after a video played, and `myOpen !== P.openSeq`
  // also silences the 20s race's catch path — one superseding open kills
  // BOTH recoveries. The new fallback checks only the CURRENT stuck state
  // (see maybeShowStuckNotice): modal open, not YouTube, no video data,
  // no load started for this open, open >22s old. A repeating 2s
  // watchdog (bindPlayer) runs the same check, so a single lost timer
  // can never silence it again. Cleared on loadCandidate, on
  // showPlayerNotice, on the YouTube branch and on stopPlayer.
  clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null;
  P.openFallbackTimer = setTimeout(() => { try { maybeShowStuckNotice(); } catch (e) {} }, 15500); /* PLAYBACK_NO_SPIN_V413 */
  // Clear any stale timers from a previous playback first — a leftover
  // watchdog must never fire over the new player.
  clearInterval(P.watchTimer); P.watchTimer = null;
  clearTimeout(P.ytTimer); P.ytTimer = null;
  clearInterval(P.ytWatchdog); P.ytWatchdog = null; P.ytOnError = null;
  clearInterval(P.ytProgressTimer); P.ytProgressTimer = null; clearInterval(P.ytStallTimer); P.ytStallTimer = null; P.ytResumeDone = false; // v119: resume state is per-open
  clearInterval(P.ytUiTimer); P.ytUiTimer = null; // v188
  destroyHls(); // a previous HLS stream must not keep fetching under the new player
  // Channel switching (v21): a previous YouTube frame must not stay on top
  // of the new stream (YouTube -> HLS/MP4), and vice versa.
  destroyYtPlayer();
  if (P.ytFrame) { P.ytFrame.remove(); P.ytFrame = null; }
  if (P.embedFrame) { P.embedFrame.remove(); P.embedFrame = null; } /* OWNER_ANY_SITE_LINK_V405 */
  clearTimeout(P.embedTimer); P.embedTimer = null;
  // v188: unhide the MP4-only buttons (playYoutube hides them for YouTube).
  $('#ctrlPip').style.display = ''; $('#ctrlAudio').style.display = '';
  // Live channel switching state (v21): null for VOD movies / MP4 titles —
  // the switcher buttons only appear for live channels.
  P.liveList = opts.liveList || null; P.liveIdx = opts.liveIndex || 0;
  // v37 — TV mode: remember the last channel watched on this device,
  // so opening Live TV can turn the TV back on at the same channel.
  if (P.liveList) { const lc = P.liveList[P.liveIdx]; if (lc) LS.set('lastChannel', lc.liveChannel || lc.youtubeId || lc.name); }
  const isLive = !!P.liveList;
  $('#ctrlPrevCh').hidden = !isLive; $('#ctrlChList').hidden = !isLive; $('#ctrlNextCh').hidden = !isLive;
  if (isLive) {
    $('#ctrlPrevCh').setAttribute('aria-label', t('prevCh'));
    $('#ctrlNextCh').setAttribute('aria-label', t('nextCh'));
    $('#ctrlChList').setAttribute('aria-label', t('channels'));
  }
  $('#playerMenu').hidden = true; P.menuKind = null;
  P.item = item; P.epIndex = opts.episodeIndex || 0; P.retried = false; P.stallStart = null; P.candIdx = 0; P.ytReloadedOnce = false; P.ytFellBack = false; P.ytPlaylistTried = false; P.ytVideoTried = false;
  // v61: HARD RESET before any await and before the YouTube/MP4 branch —
  // the player element must be empty (0:00, no src, no poster, no stale
  // candidates) the moment a new title opens, so a slow or dropped
  // metadata fetch can never leave the previous title playing under the
  // new title's name. Every play path (MP4, HLS, YouTube, Live TV) gets
  // this reset; loadCandidate then loads the new title's own file.
  resetVideoElement();
  // Surf hops survive across hop opens (the guard must see the whole
  // run); a direct tap / picker switch starts a fresh run. The surf
  // sets ytSurfing before switching, openPlayer consumes it here.
  // v92: the auto-retry budget (ytRetried) also resets only on direct
  // taps — surf hops never retry, they ARE the moving-on step.
  if (!P.ytSurfing) { P.ytSurfHops = 0; P.ytRetried = false; P.ytRestricted = false; P.noticeAutoCount = 0; }
  P.ytSurfing = false;
  const epItem = currentEpItem();
  // v63: warm the other 18+ seeds in the background, so the NEXT tap is a
  // cache hit even if this title was opened without visiting the grid.
  if (epItem.iaId) prewarmIaCandidates(ADULT_SEED.map(s => s.iaId).filter(id => id && id !== epItem.iaId));
  // v100/v101: the player top-bar Videos button was removed at the user's
  // request; the home-screen Live TV list was left exactly as-is (user:
  // "let it stay"), so there is no per-card videos button either.
  // videosUrlFor stays: the player NOTICE button still uses it.
  $('#playerTitle').textContent = epItem.name;
  $('#playerSub').textContent = playerSubFor(item, epItem);
  $('#ctrlEpisodes').hidden = !(item.episodes && item.episodes.length > 1);
  /* SCREEN_LOCK_FINISH: do NOT unlock here. openPlayer also runs for live
     auto-shift and next-episode, where a locked screen must stay locked.
     stopPlayer() unlocks on close, so a fresh open still starts unlocked.
     Re-assert the current state so overlay/unlock button stay in sync. */
  setPlayerLock(!!P.locked, true);
  // v209: default fit is 'fit' (Vega-style — whole picture visible, a
  // little black on the sides, portrait AND landscape fullscreen).
  // One-time migration: a stored 'crop' was the v201–v208 default, not
  // an explicit choice — reset it to the new default once.
  P.fitMode = LS.get('fitMode', 'fit') || 'fit';
  if (!LS.get('fitV209Migrated')) { try { LS.set('fitV209Migrated', '1'); if (P.fitMode === 'crop') { P.fitMode = 'fit'; LS.set('fitMode', 'fit'); } } catch (e) {} }
  P.zoom = 1; P.panX = 0; P.panY = 0; // v203: each video starts at normal size
  try { video().style.transform = ''; } catch (e) {}
  P.bright = 1;
  updatePlayerLabels();
  setTimeout(updatePlayerLabels, 2000); // v201: YouTube captions/tracklist arrive with the API
  hideNotice();
  $('#playerLoading').style.display = '';
  $('#playerLoadingText').textContent = t('loading');
  // v122: Android Back must close the player, not leave the site — the
  // player is a modal overlay, so without a history entry Back
  // navigated away from the site. Push one entry per FRESH open only;
  // re-opens while already open (episode auto-next, channel switch,
  // surf hops, retry) must not push again, or Back would need several
  // presses to close. The popstate handler below consumes the entry.
  const playerWasHidden = $('#playerModal').hidden;
  showModal('playerModal');
  if (isLive) showControls(); else hideControls(true); /* v460 SPORTS_SWITCH_FIX: Live TV opens WITH controls (prev/channels/next visible) so channel switching is reachable at once, incl. a not-live Sports channel; auto-hide arms when playing starts. VOD clean-open v206 unchanged. */
  if (playerWasHidden) {
    // v320: remember the detail view to return to; re-opens while the
    // player is already open (auto-next, channel switch, surf) keep it.
    P.returnDetail = opts.fromDetail ? item : null;
    if (!P.playerHistory && mgPushHist('player')) P.playerHistory = true;
  }
  // Cast (v25): show the button only when a Cast device is on the same
  // Wi-Fi. The SDK loads lazily here (once per session) and refreshes the
  // button when it is ready / when devices appear or disappear.
  refreshCastButton();
  ensureCast().then(() => refreshCastButton());
  document.body.style.overflow = 'hidden';
  recordHistory(item);
  if (epItem.youtubeId || epItem.liveChannel) { clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null; playYoutube(epItem); return; }
  if (epItem.embedUrl) { clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null; playEmbed(epItem); return; } /* OWNER_ANY_SITE_LINK_V405 */
  const v = video();
  v.style.display = '';
  $('#playerGesture').style.display = '';
  $('#playerLoading').style.display = '';
  // v57: never show a previous title's quality/size — reset before resolving.
  setQualityLabel('Auto');
  // v119: sound boost — restore the saved level for MP4/HLS (the graph
  // is built lazily on first enable; level 0 just syncs the button).
  try { applyBoost(LS.get('boost', 0) || 0, { quiet: true }); } catch (e) {}
  try {
    // v63: the resolve must never spin for ever — 20s, then the notice
    // (with a real Retry) instead of an endless "Loading…". A late
    // resolve still lands in iaCandCache, so Retry is then instant.
    const cands = await withTimeout(resolveCandidates(epItem), 20000, 'resolve-timeout');
    if (myOpen !== P.openSeq) return; // a newer title superseded this open
    P.candidates = cands; P.candFor = P.item; // stamp: these files belong to the current item only
  } catch (e) { if (myOpen !== P.openSeq) return; P.candidates = []; }
  if (!P.candidates.length) { $('#playerLoading').style.display = 'none'; showPlayerNotice(epItem); return; }
  loadCandidate(0, epItem);
}
/* OWNER_ANY_SITE_LINK_V405 (owner 2026-12-17: "আমি বিভিন্ন সাইট থেকে
   লিংক কপি করে ও এড করতে পারবো"). Owner-added links from other
   sites (Vimeo/Dailymotion/Facebook/Instagram/TikTok/Drive/Twitch/
   Streamable/PeerTube/any web page) play as an embed frame inside
   the site player. Player look/rules otherwise unchanged (freeze):
   same wrap, same top bar; the gesture layer is OFF for embeds so
   the provider's own play button can be tapped (no API to drive
   it from site controls). Unknown web pages get a restrictive
   sandbox (no top-navigation/popups/forms). */
function playEmbed(epItem) {
  const v = video(); v.style.display = 'none';
  try { v.pause(); } catch (e) {}
  v.removeAttribute('src');
  const wrap = $('#playerWrap');
  if (P.ytFrame) { P.ytFrame.remove(); P.ytFrame = null; }
  if (P.embedFrame) { P.embedFrame.remove(); P.embedFrame = null; }
  destroyYtPlayer(); destroyHls();
  clearInterval(P.watchTimer); P.watchTimer = null;
  clearTimeout(P.ytTimer); P.ytTimer = null;
  clearInterval(P.ytWatchdog); P.ytWatchdog = null; P.ytOnError = null;
  clearInterval(P.ytProgressTimer); P.ytProgressTimer = null;
  clearInterval(P.ytStallTimer); P.ytStallTimer = null;
  clearInterval(P.ytUiTimer); P.ytUiTimer = null;
  hideNotice();
  $('#playerGesture').style.display = 'none'; /* provider play button must be tappable */
  $('#playerControls').style.display = '';
  $('#ctrlPip').style.display = 'none';
  $('#ctrlAudio').style.display = 'none';
  $('#playerLoading').style.display = '';
  $('#playerLoadingText').textContent = t('loading');
  let src = String(epItem.embedUrl || '');
  src = src.replace('__MG_PARENT__', encodeURIComponent(location.hostname || 'localhost')); /* Twitch parent */
  const fr = h('iframe', { allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen', allowfullscreen: 'true', title: epItem.name });
  fr.id = 'embedPlayerFrame';
  fr.style.cssText = 'position:absolute;left:0;right:0;top:0;width:100%;height:100%;border:0;z-index:2;background:#000';
  fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  let host = '';
  try { host = new URL(src).hostname.toLowerCase(); } catch (e) {}
  const known = /(^|\.)(player\.vimeo\.com|dailymotion\.com|facebook\.com|instagram\.com|tiktok\.com|drive\.google\.com|streamable\.com|twitch\.tv|ok\.ru|vk\.com|bilibili\.com)$/.test(host);
  if (!known) fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
  let settled = false;
  fr.addEventListener('load', () => {
    if (settled || P.embedFrame !== fr) return; settled = true;
    clearTimeout(P.embedTimer); P.embedTimer = null;
    $('#playerLoading').style.display = 'none';
    showControls(); applyFit();
  });
  P.embedFrame = fr;
  wrap.append(fr);
  fr.src = src;
  showControls(); applyFit();
  clearTimeout(P.embedTimer);
  P.embedTimer = setTimeout(() => {
    P.embedTimer = null;
    if (settled || P.embedFrame !== fr || $('#playerModal').hidden) return;
    $('#playerLoading').style.display = 'none';
    showPlayerNotice(epItem); /* honest bar below: Retry / Open source */
  }, epItem.pageLink ? 7000 : 15000); /* OWNER_PAGE_LINK_V406: page links get source-open bar quickly, no long spin */
}
function playYoutube(epItem) {
  const v = video(); v.style.display = 'none';
  // Switching from an HLS/MP4 stream: stop the <video> element so its
  // audio never keeps playing under the YouTube frame.
  try { v.pause(); } catch (e) {}
  v.removeAttribute('src');
  const wrap = $('#playerWrap');
  if (P.ytFrame) P.ytFrame.remove();
  P.ytFrame = null;
  destroyYtPlayer();
  // The MP4 watchdog must never run under a YouTube frame.
  clearInterval(P.watchTimer); P.watchTimer = null;
  clearTimeout(P.ytTimer); P.ytTimer = null;
  clearInterval(P.ytWatchdog); P.ytWatchdog = null; P.ytConfirmed = false; P.ytFrameReady = false; P.ytOnError = null; P.ytShiftMsg = false; P.ytApiSeen = false; P.ytBlindRearms = 0; P.ytLastPlayhead = -1; P.ytLastPlayheadAt = 0; // v159: fresh verdict evidence per attempt
  clearInterval(P.ytProgressTimer); P.ytProgressTimer = null; clearInterval(P.ytStallTimer); P.ytStallTimer = null; P.ytResumeDone = false; // v119: fresh frame — resume is re-attempted for the new load
  P.ytQuality = ''; P.ytQualityManual = false; P.ytBufferSince = 0; P.ytGoodSince = 0; P.ytSoftRetried = false; P.ytBufferMsgShown = false; clearTimeout(P.ytPrebufTimer); P.ytPrebufTimer = null; // v160: fresh quality state per attempt — 1080p requested, 720p only on sustained bad net, never below; v208: manual pick cleared per attempt
  // v126: warm the IFrame API with the frame — the VOD path never loaded
  // it (only Live TV's list render did), so in a session that opened a
  // movie first the watchdog could never confirm PLAYING, no position
  // was ever saved, and resume could never work.
  try { ensureYtApi(); } catch (e) {}
  hideNotice();
  // v188 — the site's OWN player: YouTube's own control bar is hidden
  // (controls=0 in the embed URL), so the site's bottom controls drive
  // the iframe through the IFrame API (togglePlay / skipBy / seek /
  // speed / quality / captions). MP4-only buttons stay hidden for
  // YouTube (PiP, audio tracks).
  // v201 (Vega-style): the gesture layer stays VISIBLE over the iframe,
  // so taps, double-tap ±10s and volume/brightness swipes are all the
  // site's own — a tap toggles play through the API instead of reaching
  // YouTube's player. This is also what makes control auto-hide work:
  // a tap on the video can bring the controls back.
  $('#playerGesture').style.display = '';
  $('#playerControls').style.display = '';
  $('#ctrlPip').style.display = 'none'; // PiP needs the <video> element
  $('#ctrlAudio').style.display = 'none'; // audio tracks are <video>-only
  $('#playerLoading').style.display = '';
  $('#playerLoadingText').textContent = t('loading');
  // youtube-nocookie + unsafe-url referrer: a plain embed fails with
  // Error 153 in sandboxed in-app frames unless the page URL is sent
  // as the Referer (proven on the private site, 2026-12-01).
  // Channel-based live embed (v23/v32): every live channel now carries
  // its channel ID — live_stream?channel=<channelId> serves the
  // channel's CURRENT live stream, so a finished live never leaves a
  // dead stored video ID. Same nocookie host, so the CSP and the
  // Error 153 fix are untouched. enablejsapi + origin let the IFrame
  // API watch for the live ENDING (v32 auto-reload); the stored video
  // ID stays as the fallback if the channel embed fails to load.
  const ytSrcChannel = epItem.liveChannel
    ? 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + encodeURIComponent(epItem.liveChannel) + '&autoplay=1&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&controls=0&modestbranding=1&fs=0&rel=0&disablekb=1'
    : null;
  // enablejsapi + origin (v35): the stall watchdog reads the player state
  // through the IFrame API — without it a movie embed that never starts
  // cannot be told apart from a slow one.
  // v119: resume — a VOD embed starts AT the saved position (minus ~4s),
  // so even the first frame after a retry / reopen lands where the viewer
  // left off instead of 0:00. Live (liveList / playlist / channel) never
  // gets a start offset. seekTo in the watchdog / progress timer is the
  // fallback (e.g. when a pre-roll ad runs first).
  const ytResumeStart = (!P.liveList && !epItem._forcePlaylist && epItem.youtubeId) ? savedResumeAt(P.item) : 0;
  // v281: English movies get YouTube's own online subtitles auto-on
  // (Bengali preferred / auto-translated where YouTube offers it,
  // English track otherwise) — legally the video's own caption track,
  // nothing scraped or re-hosted. CC menu can switch/off any time.
  const mgEnglishMovie = !P.liveList && P.item && (P.item.kind === 'movie' || P.item.kind === 'series') && !/বাংলা|bengali/i.test(P.item.language || ''); // v287: Bengali-subtitle hunt/auto for ANY country/language movie+web series (not only English); Bengali/Bengali-dubbed need none
  const mgSubParams = mgEnglishMovie ? '&cc_load_policy=1' : ''; // v282: NO cc_lang_pref=bn — with no direct Bengali track YouTube then shows NO captions at all (user: auto Bengali sub did not appear). English/ASR track first, then auto-translate to Bengali via API.
  const ytSrcVideo = epItem.youtubeId
    ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(epItem.youtubeId) + '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + (ytResumeStart > 0 ? '&start=' + Math.floor(ytResumeStart) : '') + '&controls=0&modestbranding=1&fs=0&disablekb=1' + mgSubParams
    : null;
  // v40 — continuous TV (user: "টিভির মতো অনবরত চলে এমন আপডেট হবে
  // না" + "অল"): a channel that is not live plays ITS OWN videos for
  // ALL channels — the uploads playlist (videoseries, 'UU' + channel ID
  // without 'UC', no API key; loop=1 so it repeats forever), with the
  // honest "— ভিডিও" title, never "LIVE". Only if the videos fail too
  // does the TV surf to the next channel (v38 surf, kept as a last
  // resort), so playback never stops. No stored-video recording step:
  // the user said no recordings ("রেকর্ড নয়").
  // v90: loop fix — a videoseries embed ignores loop=1 unless the
  // playlist= param carries the same list ID, so a recorded video used
  // to end and surf the TV away (Jamuna, v87 tap test). Now the
  // uploads playlist genuinely loops forever.
  const ytPlaylistId = epItem.liveChannel ? 'UU' + epItem.liveChannel.slice(2) : null;
  const ytSrcPlaylist = ytPlaylistId
    ? 'https://www.youtube-nocookie.com/embed/videoseries?list=' + ytPlaylistId + '&playlist=' + ytPlaylistId + '&autoplay=1&loop=1&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&controls=0&modestbranding=1&fs=0&rel=0&disablekb=1'
    : null;
  // v31 — resilient YouTube loading. Root causes found 2026-12-03: the
  // old code set the iframe src at creation (before the load listener
  // was attached) and then left the site spinner up for 60s with no
  // error or retry path — so a slow/stalled embed looked like a dead
  // black player (Aruvi), and a channel that is not live right now
  // (Sony SAB: @SonySAB/live has no live stream) sat black with no
  // explanation and no way out. Now: (a) listeners are attached
  // BEFORE src is set; (b) the site spinner drops after 12s even if
  // the embed is still loading — the frame keeps loading underneath
  // and the site's own controls drive it once it starts; (c) a stalled
  // or failed embed is retried once, then the notice bar appears
  // (Retry / Open on YouTube) instead of a black screen. No error
  // overlay over the video — the notice bar stays below it, as in v20.
  // v35 — never-started watchdog. A loaded frame whose video never starts
  // (not-live channel, blocked embed) used to spin forever: the iframe
  // `load` event fires, so `done()` clears the retry timer, but nothing
  // ever plays. If the player is still UNSTARTED (-1) or CUED (5) after
  // load, treat it like a failed embed and move on instead of an
  // endless spinner. A slow stream is BUFFERING (3), not unstarted, so
  // it is never flagged. The frame-identity guard makes old timers
  // harmless after a retry. v92: replaced by the single-deadline
  // armYtWatchdog below (15s per channel attempt; PLAYING counts
  // even during a pre-roll ad).
  // v40 — continuous TV: a channel that is not live plays its own
  // videos (uploads playlist, looped forever); only if the videos fail
  // too does the TV surf to the next channel. Movies (no liveList) go
  // straight to the notice bar.
  // v90 — the fall-through chain is now channel -> stored video ->
  // videos playlist -> surf. A channel embed that never starts is NOT
  // proof the channel is not live (Jamuna's stored ID was its current
  // live, yet the channel embed failed twice in the v87 tap test), so
  // the stored video ID gets its own attempt before the playlist —
  // the direct embed skips the live_stream?channel= resolver entirely.
  // v92 — the whole chain shares ONE 15s deadline per channel
  // attempt (see armYtWatchdog): a pre-roll ad counts as playing, so
  // a slow ad alone never jumps the chain, but a dead channel can
  // never sit spinning past the deadline.
  // v92: auto-retry — the first attempt can fail cold (IFrame API /
  // embed still warming up) while a retry seconds later plays; the
  // v90 tap test proved it (Masha/BTV/T Sports all played on manual
  // "Try again"). Retry the whole chain ONCE automatically when it
  // exhausts; the user never taps Retry. Surf hops never retry (they
  // ARE the moving-on step — see openPlayer's ytRetried reset).
  const autoRetryChannel = () => {
    if (!P.liveList || P.ytRetried) return false;
    P.ytRetried = true;
    P.ytVideoTried = false; P.ytPlaylistTried = false; P.ytReloadedOnce = false; P.ytFellBack = false;
    P.ytConfirmed = false; P.ytFrameReady = false; P.ytShiftMsg = false;
    toast(t('retrying'));
    playYoutube(epItem);
    return true;
  };
  // v116 — movies get the same ONE automatic retry Live TV has (v92).
  // A VOD embed can fail cold (IFrame API / embed still warming up,
  // slow network) while a retry seconds later plays; movies used to go
  // straight to the notice bar with manual "Try again" only, so a
  // transient failure stranded the user (Last Battle, 2026-12-07 — the
  // video itself is fine: oEmbed 200, official Rajshri Bengali,
  // playableInEmbed). Same budget as channels: once per open
  // (P.ytRetried; openPlayer resets it on direct taps).
  const autoRetryMovie = () => {
    if (P.liveList || P.ytRetried) return false;
    P.ytRetried = true;
    P.ytVideoTried = false; P.ytPlaylistTried = false; P.ytReloadedOnce = false; P.ytFellBack = false;
    P.ytConfirmed = false; P.ytFrameReady = false; P.ytShiftMsg = false;
    toast(t('retrying'));
    playYoutube(epItem);
    return true;
  };
  const fallThrough = (mode) => {
    // v159 — never declare failure over a playing video. The API can
    // glitch after confirmation (a stale player object, or an onError
    // fired while the video keeps playing). If the playhead is
    // advancing right now, stand down: confirm, hide any bar, restart
    // the stall watcher so a later stall is still caught — and return
    // without failing, retrying, or surfing.
    if (ytIsActuallyPlaying()) { P.ytConfirmed = true; hideNotice(); startYtStallWatcher(P.ytFrame, mode); return; }
    // v119: resume — save the position BEFORE the chain reloads the
    // frame, so the auto-retry resumes instead of restarting from 0:00.
    try { saveYtPosition(true); } catch (e) {}
    if (mode === 'channel' && ytSrcVideo && !P.ytVideoTried) {
      P.ytVideoTried = true;
      playYoutube(Object.assign({}, epItem, { _forceVideo: true }));
      return;
    }
    if ((mode === 'channel' || mode === 'video') && ytSrcPlaylist && !P.ytPlaylistTried) {
      P.ytPlaylistTried = true; P.ytFellBack = true;
      // The live steps failed, so this channel's live is (right now)
      // not playing — remember it, so its card stops claiming LIVE.
      if (epItem.liveChannel) markNotLive(epItem.liveChannel);
      // The videos step gets a 5s grace past the channel deadline
      // (playlists start fast when they work); otherwise it shares
      // the same deadline.
      if (Date.now() >= P.ytDeadline) P.ytPlaylistGraceUntil = Date.now() + 5000;
      playYoutube(Object.assign({}, epItem, { _forcePlaylist: true }));
      return;
    }
    if (mode === 'playlist') { if (autoRetryChannel()) return; surfNextLive(); return; }
    if (P.liveList && autoRetryChannel()) return;
    if (autoRetryMovie()) return; // v116: movies retry once automatically before the notice
    $('#playerLoading').style.display = 'none';
    showPlayerNotice();
  };
  // v38 — surf (kept in v40 as the last resort only): when even a
  // channel's videos fail, move to the NEXT channel and try ITS live.
  // Hops are capped at one pass through the list; when every channel
  // has been tried, the notice bar appears (not-live text + videos
  // button). The hop counter survives hop opens via the ytSurfing flag
  // — openPlayer resets it only on direct taps/switches.
  const surfNextLive = () => {
    P.ytFellBack = true; // the live did not play — the notice shows notLive text
    if (P.liveList && P.liveList.length > 1 && P.ytSurfHops < P.liveList.length - 1) {
      P.ytSurfHops++;
      toast(t(P.ytShiftMsg ? 'shiftNext' : 'surfingNext')); P.ytShiftMsg = false;
      P.ytSurfing = true; // hop open must NOT reset the hop counter
      switchToLiveChannel((P.liveIdx || 0) + 1);
    } else {
      $('#playerLoading').style.display = 'none';
      showPlayerNotice();
    }
  };
  // v92 — ONE watchdog per channel attempt (replaces v90's two-stage
  // 15s+30s stall check, which let a dead channel sit ~90s across the
  // whole chain: 30s per step). A single deadline: 15s from the tap
  // for live channels (30s for movies). Every 2s it asks the IFrame
  // API for the player state — PLAYING (1) means something is visibly
  // moving (a pre-roll ad counts) and the watchdog stands down. At
  // the deadline, if nothing is confirmed playing, it falls through
  // immediately — no second wait. The timer fires even when the API
  // never loads (the v90 hole: a failed API check returned without
  // rescheduling, so a frame could spin forever); with no API, nothing
  // can be confirmed playing, so the deadline still shifts. The
  // playlist step gets a 5s grace past the deadline (it starts fast
  // when it works); the total per channel is ~15s, ~20s worst case.
  // v126: post-confirmation stall watcher — the v92 watchdog stands down
  // the moment the API reports PLAYING, and a pre-roll ad counts as
  // PLAYING. If the ad ends and the real video then buffers for ever
  // (or errors without an attached onError — the API can load after the
  // error), nothing ever shifted and the frame spun for ever. Keep
  // watching after confirmation: 30s with no advancing playhead means
  // dead — fall through (live: next step / surf to the next channel;
  // VOD: one auto-retry, then the notice). Paused (2) and ended (0)
  // are not stalls; brief buffering on a slow network is absorbed by
  // the 30s budget.
  const startYtStallWatcher = (fr, mode) => {
    clearInterval(P.ytStallTimer);
    let lastT = -1, stallSince = 0;
    P.ytStallTimer = setInterval(() => {
      if ($('#playerModal').hidden || !P.ytFrame || P.ytFrame !== fr) { clearInterval(P.ytStallTimer); P.ytStallTimer = null; return; }
      if (!P.ytPlayer) return; // player being (re)attached — keep waiting
      const fire = () => {
        clearInterval(P.ytStallTimer); P.ytStallTimer = null;
        const h = P.ytOnError; P.ytOnError = null;
        if (h) { try { h(); } catch (e) {} }
        else { try { fallThrough(mode); } catch (e) {} }
      };
      try {
        const st = P.ytPlayer.getPlayerState ? P.ytPlayer.getPlayerState() : -1;
        P.ytApiSeen = true; // v159: the API answered — the verdict has evidence
        if (st === 0 || st === 2) { stallSince = 0; lastT = -1; P.ytBufferSince = 0; P.ytGoodSince = 0; return; }
        const cur = P.ytPlayer.getCurrentTime ? P.ytPlayer.getCurrentTime() : 0;
        if (st === 1 && cur > lastT) {
          // v160 — playing and advancing: smooth run. Hide any slow-net
          // message, and step back UP to 1080p after 20s of smooth play
          // (only if we had stepped down to 720p).
          stallSince = 0; lastT = cur; P.ytBufferSince = 0;
          if (P.ytBufferMsgShown) { P.ytBufferMsgShown = false; $('#playerLoading').style.display = 'none'; $('#playerLoadingText').textContent = t('loading'); }
          if (!P.ytQualityManual && P.ytQuality === 'hd720') {
            if (!P.ytGoodSince) P.ytGoodSince = Date.now();
            if (Date.now() - P.ytGoodSince >= 8000) { P.ytGoodSince = 0; ytSetQuality('hd1080'); } // v293 step up sooner
          } else P.ytGoodSince = 0;
          return;
        }
        // v160 — not advancing (BUFFERING, or PLAYING with a frozen
        // playhead): sustained bad network. Show the honest Bengali
        // buffering state, and after 10s step down to 720p — never lower.
        if (!stallSince) stallSince = Date.now();
        lastT = cur;
        if (!P.ytBufferSince) P.ytBufferSince = Date.now();
        if (Date.now() - P.ytBufferSince >= 5000 && !P.ytBufferMsgShown) {
          P.ytBufferMsgShown = true;
          $('#playerLoadingText').textContent = t('slowNet');
          $('#playerLoading').style.display = '';
        }
        if (Date.now() - P.ytBufferSince >= 10000 && !P.ytQualityManual && P.ytQuality !== 'hd720') ytSetQuality('hd720');
        // v160 — one in-place soft retry at 15s frozen: seek back a
        // couple of seconds and play again; a stuck buffer often clears
        // without reloading the whole frame. The 30s failure budget
        // below still fires if nothing advances.
        if (Date.now() - stallSince >= 15000 && !P.ytSoftRetried) {
          P.ytSoftRetried = true;
          try { P.ytPlayer.seekTo(Math.max(0, cur - 2), true); P.ytPlayer.playVideo(); } catch (e) {}
        }
        if (Date.now() - stallSince >= 30000) fire();
      } catch (e) {
        if (!stallSince) stallSince = Date.now();
        if (Date.now() - stallSince >= 30000) fire();
      }
    }, 5000);
  };
  const armYtWatchdog = (fr, mode) => {
    clearInterval(P.ytWatchdog); P.ytWatchdog = null;
    P.ytWatchdog = setInterval(() => {
      if ($('#playerModal').hidden || !P.ytFrame || P.ytFrame !== fr || P.ytConfirmed) { clearInterval(P.ytWatchdog); P.ytWatchdog = null; return; }
      if (P.ytFrameReady && window.YT && window.YT.Player) {
        try {
          let player = P.ytPlayer;
          if (!player) { player = new YT.Player(fr, {}); P.ytPlayer = player; }
          const st = player.getPlayerState();
          P.ytApiSeen = true; // v159: the API answered — the verdict has evidence
          if (st === 5 || st === -1) {
            // v183 — tap-to-play: autoplay=1 can be refused when the embed
            // finishes loading after the tap's activation window, leaving
            // the video CUED for ever while the watchdog only watches it
            // fail at the deadline. Ask the player to start on every
            // tick while it is cued/unstarted: inside the window it
            // plays, outside it the call is a harmless no-op. PLAYING
            // (1), PAUSED (2) and ENDED (0) are never touched.
            try { player.playVideo(); } catch (e) {}
          }
          if (st === 1) { // PLAYING — visible motion (ad or content)
            P.ytConfirmed = true;
            if (P.liveList && (mode === 'channel' || mode === 'video')) {
              // v94 — only a PROVEN live stream clears the not-live
              // mark. The old code marked live-again on ANY playing
              // state, so a pre-roll ad (finite duration) on a dead-live
              // channel flipped its card back to ● LIVE even though the
              // live itself never played. A live stream reports
              // duration 0 (or Infinity); recordings and ads report a
              // finite duration. The player is PLAYING here, so its
              // metadata is loaded and the duration is meaningful. If
              // the duration cannot be read, do not guess.
              try { const d = player.getDuration ? player.getDuration() : -1; if (d === 0 || d === Infinity) { clearNotLive(epItem.liveChannel); markLiveAgain(epItem.liveChannel); } } catch (e) {}
            }
            ytEnableSubtitles(true); // v281: English movie captions auto-on
            ytFastStartQuality(); // v293 fast start (720p floor -> 1080p smooth) — the floor is 720p, never lower; v208: never overrides a manual pick
            // v119: resume — VOD only. Seek to the saved position
            // (seekTo is the fallback for the &start= URL param, e.g.
            // when a pre-roll ad runs first) and start the position
            // poller so a stall, error or close resumes, not restarts.
            if (!P.liveList && mode === 'video') { tryYtResumeSeek(); startYtProgressTimer(); ytPrebufferIfSlow(); } // v267: no start-pause (see ytPrebufferIfSlow)
            startYtStallWatcher(fr, mode); // v126: keep watching after confirmation — a stall after a pre-roll ad used to spin for ever
            clearInterval(P.ytWatchdog); P.ytWatchdog = null; return;
          }
        } catch (e) { /* state unreadable — keep waiting for the deadline */ }
      }
      // v159 — the deadline is read LIVE each tick (not captured) so a
      // blind-API re-arm below can extend it.
      const curDl = Math.max(P.ytDeadline || 0, (mode === 'playlist' ? (P.ytPlaylistGraceUntil || 0) : 0));
      if (Date.now() >= curDl) {
        if (P.ytConfirmed) { clearInterval(P.ytWatchdog); P.ytWatchdog = null; return; }
        if (!P.ytApiSeen) {
          // v159 — the IFrame API never answered once this whole budget
          // (script blocked or too slow). That is NOT proof the video
          // failed: the iframe can be playing behind a blind API
          // (tap-test 2026-12-08: Aranmanai 3 played 75s while the
          // notice claimed it failed). Do not declare failure on blind
          // evidence — hide our spinner, leave YouTube's own player
          // visible, and give the API one more budget to arrive.
          if ((P.ytBlindRearms || 0) < 1) {
            P.ytBlindRearms = (P.ytBlindRearms || 0) + 1;
            P.ytDeadline = Date.now() + (P.liveList ? 15000 : 30000);
            $('#playerLoading').style.display = 'none';
            return; // keep ticking — do NOT clear the watchdog
          }
          // Still blind after the extra budget: still no failure
          // verdict. YouTube's own error screen (for a truly blocked
          // video) is the honest signal, and the user can retry from
          // the player — a false "failed" bar over a playing video is
          // worse than no bar. Clear the watchdog; no more verdicts.
          clearInterval(P.ytWatchdog); P.ytWatchdog = null;
          $('#playerLoading').style.display = 'none';
          return;
        }
        clearInterval(P.ytWatchdog); P.ytWatchdog = null;
        P.ytShiftMsg = true; fallThrough(mode);
      }
    }, 2000);
  };
  let tried = 0;
  const loadYt = (mode) => {
    destroyYtPlayer();
    if (P.ytFrame) { P.ytFrame.remove(); P.ytFrame = null; }
    const fr = h('iframe', { allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture', allowfullscreen: 'true', title: epItem.name });
    fr.id = 'ytPlayerFrame';
    // SUBTITLE_BELOW_WHITE_V407 (owner 2026-12-17): captions in
    // the black just below the white picture, a little up.
    // mgSubFrameSize() + CSS centre a picture+caption-strip frame
    // in portrait and landscape. Player look/rules otherwise
    // unchanged; class drops when user turns CC off.
    if (mgEnglishMovie && P.ytSubOffFor !== (epItem.youtubeId || '')) { fr.classList.add('mg-sub-safe'); wrap.classList.add('mg-sub-safe'); } else wrap.classList.remove('mg-sub-safe');
    fr.setAttribute('referrerpolicy', 'unsafe-url');
    // v201 (Vega-style): the frame fills the ENTIRE wrap (top:0,
    // height:100%) — no top offset, no black band at the top. The top
    // bar and bottom controls are overlays on the video, and the
    // gesture layer sits over the frame, so every tap is the site's own.
    // (v116's offset is what pushed the video down and left the big
    // black band above it on wide screens.)
    fr.style.cssText = 'position:absolute;left:0;right:0;top:0;width:100%;height:100%;border:0;z-index:2';
    let settled = false;
    const done = () => { if (settled) return; settled = true; clearTimeout(P.ytTimer); P.ytTimer = null; $('#playerLoading').style.display = 'none'; P.ytFrameReady = true; if (mode !== 'playlist') P.ytOnError = () => { if ($('#playerModal').hidden || P.ytFrame !== fr) return; fallThrough(mode); }; else P.ytOnError = null; watchYtEnded(mode); /* v145: movies/series need the watcher too — series auto-next on ENDED + fast failure on YouTube errors (a blocked movie used to spin ~60s with no error handler). */ /* v126: start the resume poller when the frame loads — not only when the watchdog later sees PLAYING (the API can arrive late on a slow network, and until it does nothing is saved). */ if (!P.liveList && mode === 'video') { try { tryYtResumeSeek(); startYtProgressTimer(); } catch (e) {} } };
    const onYtFail = () => {
      if (settled) return;
      if (tried < 1) { tried++; loadYt(mode); return; }
      // A failed embed falls through like a never-started one (v40):
      // channel -> its videos -> surf to the next channel -> notice.
      fallThrough(mode);
    };
    fr.addEventListener('load', done);
    fr.addEventListener('error', onYtFail);
    P.ytFrame = fr;
    wrap.append(fr);
    mgSubFrameSize(); /* SUBTITLE_BELOW_WHITE_V407 */
    fr.src = mode === 'channel' ? ytSrcChannel : mode === 'playlist' ? ytSrcPlaylist : ytSrcVideo; // set AFTER the listeners — no load-before-listen race
    armYtWatchdog(fr, mode); // v92: armed at load, not at done() — a frame that never loads must still hit the deadline
    clearTimeout(P.ytTimer);
    P.ytTimer = setTimeout(() => {
      if (settled) return;
      // Embed is slow: stop showing OUR spinner — the frame keeps
      // loading underneath; the site's controls take over once it starts.
      $('#playerLoading').style.display = 'none';
      // If it still has not loaded after another 15s, retry / fail.
      P.ytTimer = setTimeout(() => { if (!settled) onYtFail(); }, 15000);
    }, 12000);
  };
  // v37 — honest title: the videos playlist is not "LIVE".
  // (Movies have no liveChannel, so their titles are never touched.)
  const startMode = epItem._forcePlaylist ? 'playlist' : epItem._forceVideo ? 'video' : (ytSrcChannel ? 'channel' : 'video');
  // v92: ONE deadline per channel attempt — a fresh tap (not a
  // fall-through step) gets 15s total for live channels, 30s for
  // movies. Fall-through steps share the same deadline; the playlist
  // step gets a 5s grace past it (see fallThrough).
  if (!epItem._forceVideo && !epItem._forcePlaylist) { P.ytDeadline = Date.now() + (P.liveList ? 15000 : 30000); P.ytPlaylistGraceUntil = 0; }
  // v90: only the videos playlist gets the honest "— ভিডিও" title — the
  // direct-video step plays the channel's live itself, so it keeps LIVE.
  if (epItem.liveChannel && startMode === 'playlist') {
    const base = epItem.name.replace(/ — [^—]+$/, '');
    $('#playerTitle').textContent = base + ' — ' + t('videosShort');
  }
  loadYt(startMode);
  startYtUiTimer(); // v188: the site's own controls mirror the YouTube state
  applyFit(); // v201: cover/stretch needs the frame to exist
  updatePlayerLabels();
}
/* v32 always-on: YouTube IFrame API — watch for a live stream ENDING so
   the channel embed can reload once automatically. The API script loads
   lazily (once per session, like the Cast SDK); if it fails to load, or
   the API cannot attach to the nocookie frame, playback is unaffected —
   there is simply no ended detection. CSP allows www.youtube.com in
   script-src. Honest limit: without the API there is no cross-origin way
   to know a live ended; YouTube renders its own ended/not-live screen
   inside the frame, and the top-bar videos button is always there. */
const YT_API_URL = 'https://www.youtube.com/iframe_api';
let ytApiPromise = null;
function ensureYtApi() {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) { resolve(true); return; }
    let settled = false;
    // v262: don't cache a failed API load for the whole session — one
    // hiccup used to kill resume/ended/controls until a page reload.
    const done = (ok) => { if (settled) return; settled = true; if (!ok) { ytApiPromise = null; const dead = document.querySelector('script[src="' + YT_API_URL + '"]'); if (dead && !(window.YT && window.YT.Player)) dead.remove(); } resolve(ok); };
    // v185: the embedded finder may already own the API script — never
    // steal its onYouTubeIframeAPIReady callback; chain the previous
    // handler, and don't append a second script tag for the same URL.
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { if (typeof prevReady === 'function') prevReady(); } catch (e) {} done(true); };
    if (!document.querySelector('script[src="' + YT_API_URL + '"]')) {
      const s = document.createElement('script');
      s.src = YT_API_URL; s.async = true;
      s.onerror = () => done(false);
      document.head.appendChild(s);
    }
    setTimeout(() => done(!!(window.YT && window.YT.Player)), 8000);
  });
  return ytApiPromise;
}
function destroyYtPlayer() {
  if (P.ytPlayer) { try { P.ytPlayer.destroy(); } catch (e) {} P.ytPlayer = null; }
}
// v119: resume — a reload / tab close mid-movie must not lose the
// position. The 5s poller saves regularly; pagehide is the last-chance
// save for the seconds since its last tick. (MP4 too — same storage.)
window.addEventListener('pagehide', () => {
  try { saveYtPosition(true); } catch (e) {}
  try { if (P.item && !P.ytFrame) { const v = video(); if (v && v.currentTime > 0 && v.duration) saveProgress(P.item, v.currentTime, v.duration); } } catch (e) {}
});
// v158: same last-chance save on beforeunload — a tab closed right at
// the end of a video must not lose the finished state.
window.addEventListener('beforeunload', () => {
  try { saveYtPosition(true); } catch (e) {}
  try { if (P.item && !P.ytFrame) { const v = video(); if (v && v.currentTime > 0 && v.duration) saveProgress(P.item, v.currentTime, v.duration); } } catch (e) {}
});
function videosUrlFor(epItem) {
  const cid = epItem && (epItem.liveChannel || epItem.channelId);
  return cid ? 'https://www.youtube.com/channel/' + encodeURIComponent(cid) + '/videos' : null;
}
// v37 — TV never stops: the watcher now covers every YouTube mode, not
// just the live embed. When something ENDS, playback moves down the chain
// instead of sitting on a dead frame: a live that ends reloads once
// (v32); a reloaded live that ends again, or a recording that ends,
// falls to the channel's videos playlist; a playlist that ends (loop
// off) moves to the NEXT channel — so the TV keeps surfing like a Dish
// line. The reloaded live still gets a watcher (the old early return on
// ytReloadedOnce is gone); the handler's own flag check is what prevents
// a second reload.
// v38 — live only, no recordings: the playlist step is gone. A live
// that ends reloads once; if it ends again, the TV surfs to the next
// channel's live.
// v40 — continuous TV (user: "টিভির মতো অনবরত চলে"): the playlist step
// is BACK for ALL channels. A live that ends reloads once; if it ends
// again, the channel's videos playlist takes over (loops forever,
// honest "— ভিডিও" title); a playlist that ends (loop off) surfs to
// the next channel. The TV never stops.
async function watchYtEnded(mode) {
  if (!P.ytFrame) return;
  const fr = P.ytFrame;
  const ok = await ensureYtApi();
  if (!ok || !window.YT || !window.YT.Player || P.ytFrame !== fr || $('#playerModal').hidden) return;
  try {
    destroyYtPlayer();
    P.ytPlayer = new YT.Player(fr, {
      events: {
        onReady: () => { ytEnableSubtitles(true); }, // v282
        onApiChange: () => { ytEnableSubtitles(true); }, // v281: captions module ready
        onError: (ev) => {
          // v92: a video that fails AFTER starting (e.g. the real video
          // errors once a pre-roll ad ends) used to sit on YouTube's
          // own error screen forever — no handler watched for it. The
          // one-shot P.ytOnError falls through the chain; playlist
          // mode sets it to null (one bad video must not kill a
          // working playlist — YouTube skips it internally). The
          // target check ignores errors from a stale (destroyed)
          // player instance.
          if ($('#playerModal').hidden) return;
          if (ev && ev.target && P.ytPlayer && ev.target !== P.ytPlayer) return;
          // v145: error 101/150 (embedding not allowed / geo-blocked) is
          // permanent for this video — the auto-retry would fail the
          // same way, so skip it and go straight to the notice.
          if (ev && (ev.data === 101 || ev.data === 150 || ev.data === 151)) { P.ytRestricted = true; if (!P.liveList) P.ytRetried = true; } // v254: 151 = Restricted Mode / age-gated — permanent for this viewer, show Bengali guide, no blind auto-retry
          const h = P.ytOnError; P.ytOnError = null;
          if (h) { try { h(); } catch (e) {} }
        },
        onStateChange: (ev) => {
          const ended = (window.YT.PlayerState && window.YT.PlayerState.ENDED) || 0;
          if (ev.data !== ended || $('#playerModal').hidden) return;
          const it = currentEpItem();
          if (!it) return;
          // v158: mark finished BEFORE any auto-next / reload / surf — the
          // old code switched immediately and openPlayer destroyed the
          // player before the 5s poller ever saw state 0, so a finished
          // item stayed at frac ~0.93 and renderContinue showed it for
          // ever. Mirrors the MP4 'ended' handler (saveProgress first,
          // then advance). saveYtPosition skips Live TV (no progress).
          try { saveYtPosition(true); } catch (e) {}
          // v145: series auto-next (YouTube) — the MP4 'ended' handler
          // already did this, but YouTube episodes never had it: the
          // watcher was only attached for Live TV. Same Settings
          // toggle (autoNext, on by default); Live TV is untouched.
          if (!P.liveList && P.item && P.item.episodes && P.epIndex + 1 < P.item.episodes.length) {
            if (S.settings.autoNext) { P.epIndex++; toast(t('nextEp')); openPlayer(P.item, { episodeIndex: P.epIndex }); }
            return;
          }
          // Live ended — reload the channel embed once (v32).
          if (mode === 'channel' && !P.ytReloadedOnce) {
            P.ytReloadedOnce = true;
            toast(t('liveEndedReload'));
            playYoutube(it);
            return;
          }
          // A live that ended again — fall to the channel's videos
          // playlist (loops forever, honest "— ভিডিও" title) (v40).
          if (mode !== 'playlist' && it.liveChannel && !P.ytPlaylistTried) {
            P.ytPlaylistTried = true; P.ytFellBack = true;
            playYoutube(Object.assign({}, it, { _forcePlaylist: true }));
            return;
          }
          // Playlist ended (loop off) — surf to the next channel.
          if (P.liveList) { P.ytSurfing = true; switchToLiveChannel((P.liveIdx || 0) + 1); }
        }
      }
    });
  } catch (e) { /* API attach failed — playback continues without ended detection */ }
}
async function loadCandidate(idx, epItem) {
  // v66: a load really started — the hard-fallback timer has served its
  // purpose and must not fire over a loading video.
  clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null;
  epItem = epItem || currentEpItem();
  P.candIdx = idx; P.hlsRecovered = false; P.hlsJsActive = false;
  // v60: load clock + progress clock for the watchdog's paused-stall
  // check below; mySeq guards async continuations against a newer load.
  P.loadStart = Date.now(); P.lastProgress = 0; P.autoplayBlocked = false; P.loadError = false;
  const mySeq = ++P.loadSeq;
  const c = P.candidates[idx];
  if (!c) { if (P.liveList && surfNextLiveChannel()) return; $('#playerLoading').style.display = 'none'; showPlayerNotice(epItem); return; }
  const v = video();
  v.poster = posterFor(epItem) || '';
  destroyHls(); // retrying must not leave a previous Hls instance attached
  if (/\.m3u8(\?|$)/i.test(c.url)) {
    // HLS live stream: Android Chrome cannot play .m3u8 natively, so use
    // the vendored hls.js (loaded on demand since v23); Safari falls back
    // to native HLS playback. The load token guards the await: if the
    // user switched channel while hls.js was loading, the stale
    // continuation must not attach to the new player.
    const tok = mySeq;
    const hasHls = await ensureHls();
    if (tok !== P.loadSeq) return;
    if (hasHls && window.Hls && Hls.isSupported()) {
      // v23 no-buffering: start at the LOWEST rendition so playback
      // starts fast with minimal initial buffering; hls.js ABR steps
      // the quality up only after playback is running smoothly.
      const hls = new Hls({ maxBufferLength: 30, startLevel: 0 });
      P.hls = hls; P.hlsJsActive = true;
      hls.loadSource(c.url);
      hls.attachMedia(v);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        // v262: 720p floor (site rule: 1080p, drop to 720p on bad net,
        // never below) — ABR must not sink under 720p when a 720p+
        // rendition exists.
        try { const lv = hls.levels || []; const idx = lv.findIndex(l => (l.height || 0) >= 720); if (idx > 0) { hls.minAutoLevel = idx; if (hls.currentLevel < idx) hls.nextLevel = idx; } } catch (e) {}
        v.play().catch(() => { /* autoplay blocked — user taps play */ });
      });
      // v243: fatal HLS error (dead manifest / stream gone) — one media
      // recovery attempt, then auto-shift like YouTube channels do.
      hls.on(Hls.Events.ERROR, (ev, data) => {
        if (!data || !data.fatal || tok !== P.loadSeq) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !P.hlsRecovered) {
          P.hlsRecovered = true;
          try { hls.recoverMediaError(); return; } catch (e) { /* fall through to shift/notice */ }
        }
        if (P.liveList && surfNextLiveChannel()) return;
        $('#playerLoading').style.display = 'none'; showPlayerNotice(epItem);
      });
    } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
      v.src = c.url;
    } else {
      if (P.liveList && surfNextLiveChannel()) return;
      $('#playerLoading').style.display = 'none'; showPlayerNotice(epItem); return;
    }
  } else {
    v.src = c.url;
    // v60: force the fetch to start NOW. The <video> has preload="none"
    // and the play() below is rejected on mobile (no user gesture is
    // left after the async metadata fetch) — a rejected play() leaves
    // the element with no data at all, so the player sat on "Loading…"
    // for ever at 0:00 while the watchdog (which skips paused videos)
    // never fired. load() starts the moov download immediately; the
    // user taps ▶ once it is ready.
    v.load();
  }
  $('#playerLoading').style.display = '';
  $('#playerLoadingText').textContent = t('loading');
  hideNotice();
  setQualityLabel(c.label.split('·')[0].trim() || 'Auto');
  applyFit(); // v201: cover/stretch needs the video element to exist
  // resume (v126: same stable-key lookup + relaxed rule as YouTube)
  const resumeAt = savedResumeAt(P.item);
  // v57: drop a stale metadata listener from a failed candidate, so a
  // retry does not fire two seek/play handlers at once.
  if (P.metaHandler) v.removeEventListener('loadedmetadata', P.metaHandler);
  const onMeta = () => {
    v.removeEventListener('loadedmetadata', onMeta);
    P.metaHandler = null;
    if (resumeAt > 0 && v.duration > resumeAt + 5) v.currentTime = resumeAt;
    v.play().catch(() => { /* autoplay blocked — user taps play */ });
  };
  P.metaHandler = onMeta;
  v.addEventListener('loadedmetadata', onMeta);
  // v60: this play() runs outside any user gesture (the metadata fetch
  // above is async), so mobile Chrome rejects it as autoplay — that is
  // normal, not a failure. Hide the misleading spinner so the poster
  // and the big ▶ button are what the user sees; tapping ▶ starts
  // playback from the data load() is already fetching. If the tap finds
  // no data yet, the `waiting` handler shows the spinner again. The
  // mySeq guard stops a stale rejection from hiding a newer load's
  // spinner.
  // v262: hls.js starts playback on MANIFEST_PARSED — an immediate
  // play() here always rejects (no data yet) and wrongly hid the
  // loading spinner while the stream was still loading.
  if (!P.hlsJsActive) v.play().then(() => { if (mySeq === P.loadSeq) P.autoplayBlocked = false; }).catch(() => { if (mySeq !== P.loadSeq) return; P.autoplayBlocked = true; $('#playerLoading').style.display = 'none'; });
  startWatchdog(epItem);
}
function startWatchdog(epItem) {
  if (P.ytFrame) return; // MP4 watchdog must never run under a YouTube frame
  clearInterval(P.watchTimer);
  P.stallStart = Date.now(); P.lastBuffered = 0;
  const v = video();
  P.watchTimer = setInterval(() => {
    if ($('#playerModal').hidden) { clearInterval(P.watchTimer); return; }
    // v60: a video stuck PAUSED with no metadata must not sit on
    // "Loading…" for ever. That is the autoplay-blocked stall: play()
    // was rejected and either the fetch never started or the datanode
    // never answers — and the old `if (v.paused) return` skipped the
    // whole check. Only fire when nothing is arriving at all (no
    // progress recently); a slow-but-moving download is left alone.
    if (v.paused && !v.duration && P.loadStart && Date.now() - P.loadStart > 14000 && (!P.lastProgress || Date.now() - P.lastProgress > 12000)) {
      clearInterval(P.watchTimer);
      if (!P.retried) { P.retried = true; const next = P.candIdx + 1; if (next < P.candidates.length) { loadCandidate(next); return; } }
      if (P.liveList && surfNextLiveChannel()) return; /* v243: dead HLS channel shifts on */
      $('#playerLoading').style.display = 'none';
      showPlayerNotice(epItem);
      return;
    }
    if (v.paused || v.ended) return;
    if (P.stallStart && Date.now() - P.stallStart > 35000) {
      clearInterval(P.watchTimer);
      if (!P.retried) { P.retried = true; const next = P.candIdx + 1; if (next < P.candidates.length) { loadCandidate(next); return; } }
      if (P.liveList && surfNextLiveChannel()) return; /* v243 */
      $('#playerLoading').style.display = 'none';
      showPlayerNotice(epItem);
    }
  }, 2000);
}
/* The ONLY failure UI in the new player: a small bar in normal flow
   BELOW the video area (#playerNotice, a sibling of #playerWrap — never
   positioned over the video). It appears only after a genuine failure
   (no playable source, or the <video> element errored on every
   candidate). YouTube items never reach it automatically — YouTube
   renders its own error inside the frame when a video genuinely fails. */
function showPlayerNotice(epItem) {
  // v66: the notice is up — the hard-fallback timer has served its purpose.
  clearTimeout(P.openFallbackTimer); P.openFallbackTimer = null;
  P.stuckNotified = true; // v68: the watchdog must not re-fire over this notice
  const bar = $('#playerNotice');
  // v68: unhide FIRST, then compute the extras — if anything below throws
  // (videosUrlFor, t(), a missing button), the notice must still be
  // visible; a half-built notice beats a silent spinner.
  bar.hidden = false;
  try {
  $('#playerLoading').style.display = 'none';
  const it0 = epItem || currentEpItem();
  // Both the channel embed and the stored video failed — the channel is
  // almost certainly not live right now; say so and point at its videos.
  if (it0 && it0.videoUrl && !it0.youtubeId) { /* PLAYBACK_NO_SPIN_V413 */
    $('#playerNoticeText').textContent = '⚠️ ভিডিওটা এখন চলছে না — নেট ধীর হতে পারে। ▶ আবার চেষ্টা চাপুন, না হলে 🌐 সোর্স খুলুন।';
    $('#playerNoticeRetry').innerHTML = '▶ আবার চেষ্টা';
    $('#playerNoticeOpenSrc').textContent = '🌐 সোর্স খুলুন';
  } else
  $('#playerNoticeText').textContent = (it0 && it0.pageLink) ? '🌐 এটা ওয়েবসাইটের পেজ লিংক — ভেতরে না চললে নিচের “Open source / সোর্স খুলুন” চাপুন, ওই পেজ থেকেই চলবে।' : P.ytRestricted ? t('restricted151') : (it0 && it0.liveChannel && P.ytFellBack) ? t('notLive') : t('loadError'); /* OWNER_PAGE_LINK_V406 */
  const vb = $('#playerNoticeVideos');
  const vu = videosUrlFor(it0);
  if (vu) { vb.hidden = false; vb.onclick = () => window.open(vu, '_blank', 'noopener'); } else vb.hidden = true;
  $('#playerNoticeRetry').onclick = () => {
    hideNotice(); P.retried = false; P.ytRestricted = false; P.ytFellBack = false; P.ytPlaylistTried = false; P.ytVideoTried = false; P.ytSurfHops = 0; P.ytReloadedOnce = false;
    const it = epItem || currentEpItem();
    if (it && (it.youtubeId || it.liveChannel)) { playYoutube(it); return; }
    if (it && it.embedUrl) { playEmbed(it); return; } /* OWNER_ANY_SITE_LINK_V405 */
    // v63: re-run the whole open (fresh resolve) — the old loadCandidate(0)
    // was useless when the resolve itself had stalled and P.candidates was
    // empty (it just re-showed the notice). A late resolve still lands in
    // iaCandCache, so this Retry is then a cache hit and instant.
    if (P.item && (!P.candidates.length || P.candFor !== P.item)) { openPlayer(P.item, { episodeIndex: P.epIndex }); return; }
    loadCandidate(0);
  };
  $('#playerNoticeOpenSrc').onclick = () => {
    const it = epItem || currentEpItem();
    if (it && it.youtubeId) { window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(it.youtubeId), '_blank', 'noopener'); return; }
    if (it && it.liveChannel) { window.open('https://www.youtube.com/channel/' + encodeURIComponent(it.liveChannel) + '/live', '_blank', 'noopener'); return; }
    const url = (P.candidates[P.candIdx] && P.candidates[P.candIdx].url) || (epItem && epItem.videoUrl) || '';
    if (it && (it.sourceUrl || it.embedUrl)) { window.open(it.sourceUrl || it.embedUrl, '_blank', 'noopener'); return; } /* OWNER_ANY_SITE_LINK_V405 */
    if (url && isAllowedVideoUrl(url)) window.open(url, '_blank', 'noopener');
    // v74: seeds carry no videoUrl, so with no candidates this link was
    // dead (it opened nothing). Fall back to the item's Archive page,
    // where the file itself is always reachable.
    else if (it && it.iaId) window.open('https://archive.org/details/' + encodeURIComponent(it.iaId), '_blank', 'noopener');
  };
  } catch (e) {} // v68: notice is already visible; extras must never hide it
  // v93 — the notice must never be a dead end. A live channel that
  // reached the notice (chain + auto-retry + surf all exhausted, or the
  // list was too small to surf) gets ONE automatic retry 15s later —
  // exactly what the manual "Try again" button does — and if that still
  // fails the chain surfs on. v116 — movies get the same timer now: a
  // VOD that reached the notice (chain + auto-retry exhausted) retries
  // itself 15s later instead of stranding the user on "Try again"
  // (Last Battle, 2026-12-07). One auto-retry per player open (openSeq
  // guard) so a fully dead item can never loop the notice for ever.
  try {
    const it0 = epItem || currentEpItem();
    // v94 — the notice timer is RE-ARMABLE (up to 3 auto-retries per
    // player open). v93 armed it once per open, so when the timer's own
    // retry chain landed on the notice again — a 3-channel category
    // (Kids) exhausts its surf hops in 2 hops, and any post-notice
    // playYoutube (e.g. a late ENDED event) eats the timer via
    // hideNotice() — the notice became a permanent dead end with no
    // timer left. Each re-arm is a fresh attempt: the retry chain gets
    // its full auto-retry budget back (ytRetried reset in the callback)
    // and the surf hops reset, so a dead channel keeps moving instead
    // of stranding. After the cap the notice stays with manual Retry.
    if (!P.ytRestricted && it0 && (it0.youtubeId || it0.liveChannel || P.liveList) && (P.noticeAutoCount || 0) < 3) { // v254: restricted will not fix itself by retrying // v116: movies included; v243: HLS live too
      P.noticeAutoForOpen = P.openSeq;
      P.noticeAutoCount = (P.noticeAutoCount || 0) + 1;
      clearTimeout(P.noticeAutoTimer);
      P.noticeAutoTimer = setTimeout(() => {
        P.noticeAutoTimer = null;
        try {
          if ($('#playerModal').hidden || $('#playerNotice').hidden) return;
          if (P.openSeq !== P.noticeAutoForOpen) return;
          // v159 — never reload a playing video: if the playhead is
          // advancing now, the earlier failure verdict was wrong.
          if (ytIsActuallyPlaying()) { hideNotice(); return; }
          hideNotice(); P.retried = false; P.ytFellBack = false; P.ytPlaylistTried = false; P.ytVideoTried = false; P.ytSurfHops = 0; P.ytReloadedOnce = false; P.ytRetried = false; // v94: the timer's retry gets a full chain + auto-retry budget again — without this the retry went straight to surf/notice
          const it = currentEpItem();
          if (it && (it.youtubeId || it.liveChannel)) { toast(t('retrying')); playYoutube(it); }
          else if (P.liveList) { toast(t('retrying')); loadCandidate(0); } // v243: HLS live retry
        } catch (e) {}
      }, 15000);
    }
  } catch (e) {}
}
function updateSeekUI() {
  const v = video();
  if (!v.duration) return;
  $('#timeCur').textContent = fmtTime(v.currentTime);
  const bar = $('#seekBar');
  // v262: live HLS reports duration=Infinity — show LIVE and disable
  // the seek bar (like YouTube live), not a bogus 0:00 duration.
  if (!isFinite(v.duration)) { $('#timeDur').textContent = 'LIVE'; bar.disabled = true; bar.value = '0'; return; }
  $('#timeDur').textContent = fmtTime(v.duration);
  bar.disabled = false;
  if (document.activeElement !== bar) bar.value = String((v.currentTime / v.duration) * 100);
}
function ytActive() { return !!(P.ytFrame && P.ytPlayer); } // v188: a YouTube frame with a live API player
// v188 — the site's own controls drive YouTube through the IFrame API
// (the embed hides YouTube's own control bar with controls=0). The
// poller mirrors state into the bottom bar every 500ms; live streams
// report duration 0/Infinity, so their seek bar is disabled.
function updateYtTimeUI() {
  if (!ytActive() || $('#playerModal').hidden) return;
  try {
    const st = P.ytPlayer.getPlayerState();
    const cur = P.ytPlayer.getCurrentTime() || 0;
    const d = P.ytPlayer.getDuration() || 0;
    $('#ctrlPlay').textContent = st === 1 ? '❚❚' : '▶';
    // v201: auto-hide follows YouTube state changes (edge-triggered).
    const playing = st === 1;
    if (playing && !P.ytWasPlaying) armAutoHide();
    // v207: only a genuine STOP (paused / ended) brings the UI back — a
    // BUFFERING blip (state 3) must never undo the user's tap-to-hide.
    // The v206 cloud tap-test found the 2nd tap "did nothing": the 260ms
    // hide fired, but the 500ms poller re-showed the UI on every
    // playing -> buffering edge, so the controls looked stuck visible
    // until the 3s auto-hide. A tap-hide also wins for 1.5s over any
    // state edge, so the user's tap is authoritative.
    if ((st === 2 || st === 0) && P.ytWasPlaying && !(P.uiTapHideAt && Date.now() - P.uiTapHideAt < 1500)) showControls();
    P.ytWasPlaying = playing;
    $('#timeCur').textContent = fmtTime(cur);
    $('#timeDur').textContent = (d && isFinite(d)) ? fmtTime(d) : 'LIVE';
    const bar = $('#seekBar');
    if (d && isFinite(d)) { bar.disabled = false; if (document.activeElement !== bar) bar.value = String((cur / d) * 100); }
    else { bar.disabled = true; bar.value = '0'; }
  } catch (e) {}
}
function startYtUiTimer() {
  clearInterval(P.ytUiTimer); P.ytUiTimer = null;
  P.ytUiTimer = setInterval(() => { if ($('#playerModal').hidden || !P.ytFrame) { clearInterval(P.ytUiTimer); P.ytUiTimer = null; return; } updateYtTimeUI(); }, 500);
}
// v262: the YouTube frame can exist before the IFrame API attaches
// (slow/blocked API script). Controls must never fall through to the
// hidden <video> element then — the centre ▶ looked dead. Attach the
// API player on demand; if the API truly is not there yet, re-arm it.
function ytEnsurePlayer() {
  if (ytActive()) return true;
  if (!P.ytFrame) return false;
  if (window.YT && window.YT.Player) { try { P.ytPlayer = new YT.Player(P.ytFrame, {}); return ytActive(); } catch (e) { return false; } }
  try { ensureYtApi(); } catch (e) {}
  return false;
}
function togglePlay() {
  if (P.embedFrame) { toast('এই সাইটের প্লেয়ারেই ▶ চাপুন'); return; } /* OWNER_ANY_SITE_LINK_V405 */
  if (P.ytFrame) { if (ytEnsurePlayer()) { try { const st = P.ytPlayer.getPlayerState(); if (st === 1) P.ytPlayer.pauseVideo(); else P.ytPlayer.playVideo(); } catch (e) {} updateYtTimeUI(); } return; }
  const v = video(); if (v.paused) v.play().catch(() => {}); else v.pause();
}
function skipBy(sec) {
  if (P.embedFrame) { toast('এই সাইটের প্লেয়ারেই সিক করুন'); return; } /* OWNER_ANY_SITE_LINK_V405 */
  if (P.ytFrame) { if (ytEnsurePlayer()) { try { const cur = P.ytPlayer.getCurrentTime() || 0; const d = P.ytPlayer.getDuration() || 0; P.ytPlayer.seekTo(Math.max(0, d && isFinite(d) ? Math.min(d, cur + sec) : cur + sec), true); } catch (e) {} } return; }
  const v = video();
  // v262: before metadata loads duration is 0/NaN — the old clamp
  // rewound the video to 0:00 when ±10s was tapped early.
  if (!v.duration || !isFinite(v.duration)) return;
  v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + sec));
}
let gestureToastTimer = null;
function showGesture(text) {
  // v205: the toast lives in its own overlay (playerGestureToast) — the
  // old version restyled #playerGesture itself with pointer-events:none
  // for 450ms, which silently swallowed the start of any pinch or tap
  // begun right after a swipe/seek toast. The gesture layer is never
  // touched now, so gestures always work.
  const t = $('#playerGestureToast'); if (!t) return;
  t.textContent = text; t.hidden = false;
  clearTimeout(gestureToastTimer);
  gestureToastTimer = setTimeout(() => { t.hidden = true; t.textContent = ''; }, 450);
}
/* v201 (Vega-style) — labeled-button values, screen lock, sleep timer,
   video fit, swipe volume/brightness, and control auto-hide. */
function setQualityLabel(txt) {
  const el = $('#ctrlQualityTxt'); if (el) el.textContent = txt || 'Auto';
  const b = $('#ctrlQualityBadge'); if (b) b.style.display = /^(4K|2K|1080)/.test(txt || '') ? '' : 'none'; // v208: HD badge for 4K/2K/1080p
}
function setSpeedLabel(rate) { const el = $('#ctrlSpeedTxt'); if (el) el.textContent = (rate || 1) + '×'; }
function setSubsLabel(label) { const el = $('#ctrlSubsTxt'); if (el) el.textContent = label || t('noSubs'); const cc = $('#ctrlCcTop'); if (cc) cc.classList.toggle('active', !!(label && label !== t('noSubs'))); }
// v281: YouTube online subtitles for English movies. Uses only the
// video's own caption tracks (direct Bengali, else English track with
// YouTube auto-translate to Bengali, else English/ASR). No scraping,
// no re-hosted subtitle files. User CC-off is respected per title.
function mgIsEnglishMovie() { return !P.liveList && P.item && (P.item.kind === 'movie' || P.item.kind === 'series') && !/বাংলা|bengali/i.test(P.item.language || ''); } // v287 any-language Bengali sub auto
function mgSubCurrentId() { const eps = P.item && P.item.episodes; return (eps && eps[P.epIndex || 0] && eps[P.epIndex || 0].youtubeId) || (P.item && P.item.youtubeId) || ''; }
function ytCaptionTrack() { try { return P.ytPlayer.getOption('captions', 'track') || null; } catch (e) { return null; } }
function ytSetCaption(lang) {
  if (!ytActive()) return false;
  P.ytSubOffFor = '';
  const w = $('#playerWrap'); if (w) w.classList.add('mg-sub-safe');
  if (P.ytFrame) P.ytFrame.classList.add('mg-sub-safe');
  mgSubFrameSize(); /* SUBTITLE_BELOW_WHITE_V407 */
  try { if (P.ytPlayer.loadModule) P.ytPlayer.loadModule('captions'); } catch (e) {}
  let tracks = null; try { tracks = P.ytPlayer.getOption('captions', 'tracklist'); } catch (e) {}
  const find = c => (tracks || []).find(x => x && String(x.languageCode || '').toLowerCase().startsWith(c));
  try { P.ytPlayer.setOption('captions', 'fontSize', 1); } catch (e) {}
  try {
    if (lang === 'bn') {
      const bn = find('bn'), en = find('en') || (tracks && tracks[0]) || null;
      if (bn) { P.ytPlayer.setOption('captions', 'track', bn); }
      else {
        // v282 correct order: FIRST switch the English/ASR track ON
        // (setting {languageCode:'bn'} alone silently fails when the
        // video has no Bengali track — that was the bug), THEN ask
        // YouTube to auto-translate that track to Bengali.
        P.ytPlayer.setOption('captions', 'track', en || { languageCode: 'en' });
        const id = mgSubCurrentId();
        setTimeout(() => {
          if (!ytActive() || P.ytSubOffFor === id || mgSubCurrentId() !== id) return;
          try { P.ytPlayer.setOption('captions', 'track', Object.assign({}, en || { languageCode: 'en' }, { translationLanguage: { languageCode: 'bn', languageName: 'Bengali' } })); } catch (e) {}
        }, 900);
      }
      setSubsLabel('বাংলা');
    } else {
      const en = find('en');
      P.ytPlayer.setOption('captions', 'track', en || { languageCode: 'en' });
      setSubsLabel('English');
    }
    return true;
  } catch (e) { return false; }
}
function ytEnableSubtitles(auto) {
  if (!auto || !mgIsEnglishMovie() || !ytActive()) return;
  const id = mgSubCurrentId();
  // v283 play-test bug: guard is per FRAME, not per title — the same
  // movie auto-retrying/reopening in a new frame must auto-enable
  // Bengali again (per-title guard left it with no subtitles).
  if (!id || P.ytSubOffFor === id || P.ytSubManualFor === id) return;
  if (P.ytSubAutoFor === id && P.ytSubAutoFrame === P.ytFrame) return;
  P.ytSubAutoFor = id; P.ytSubAutoFrame = P.ytFrame;
  ytSetCaption('bn');
  // v282: keep retrying while playing until YouTube confirms a
  // Bengali (or Bengali-translated) track — captions module/tracklist
  // often arrive seconds after PLAYING, and one early call was lost.
  let tries = 0;
  const iv = setInterval(() => {
    tries++;
    const cur = ytActive() ? ytCaptionTrack() : null;
    const ok = cur && (String(cur.languageCode || '').startsWith('bn') || (cur.translationLanguage && cur.translationLanguage.languageCode === 'bn'));
    if (ok || tries >= 15 || !mgIsEnglishMovie() || !ytActive() || P.ytSubOffFor === id || P.ytSubManualFor === id || mgSubCurrentId() !== id) {
      clearInterval(iv);
      // v283: honest label — no caption track at all must not claim বাংলা
      if (!ok && tries >= 15 && mgIsEnglishMovie() && mgSubCurrentId() === id) { let tl = null; try { tl = P.ytPlayer.getOption('captions', 'tracklist'); } catch (e) {} setSubsLabel(tl && tl.length && cur && cur.languageCode ? (cur.translationLanguage && cur.translationLanguage.languageCode === 'bn' ? 'বাংলা' : cur.languageCode) : t('noSubs')); }
      return;
    }
    ytSetCaption('bn');
  }, 2000);
}
function setAudioLabel(label) { const el = $('#ctrlAudioTxt'); if (el) el.textContent = label || 'Original'; }
function setFitLabel() { const el = $('#ctrlFitTxt'); if (el) el.textContent = P.fitMode === 'crop' ? t('fitCrop') : P.fitMode === 'stretch' ? t('fitStretch') : t('fitFit'); }
function updatePlayerLabels() {
  if ($('#playerModal').hidden || !P.item) return;
  try {
    const v = video();
    setSpeedLabel(ytActive() ? (function () { try { return P.ytPlayer.getPlaybackRate(); } catch (e) { return 1; } })() : v.playbackRate);
    if (ytActive()) {
      setQualityLabel(P.ytQuality === 'hd2160' ? '4K' : P.ytQuality === 'hd1440' ? '2K' : P.ytQuality === 'hd1080' ? '1080p' : P.ytQuality === 'hd720' ? '720p' : 'Auto');
      let cur = null; try { cur = P.ytPlayer.getOption('captions', 'track'); } catch (e) {}
      let tracks = null; try { tracks = P.ytPlayer.getOption('captions', 'tracklist'); } catch (e) {}
      if (cur && cur.languageCode) { const tr = (tracks || []).find(x => x.languageCode === cur.languageCode); setSubsLabel(cur.translationLanguage && cur.translationLanguage.languageCode === 'bn' ? 'বাংলা' : String(cur.languageCode).startsWith('bn') ? 'বাংলা' : (tr ? (tr.languageName || tr.languageCode) : cur.languageCode)); }
      else setSubsLabel(t('noSubs'));
    } else {
      setSubsLabel(P.subTrack ? (P.subTrack.label || t('subs')) : t('noSubs'));
      const tr = v.audioTracks; let al = null;
      if (tr && tr.length > 1) { for (let i = 0; i < tr.length; i++) if (tr[i].enabled) al = tr[i].label || tr[i].language || ('Track ' + (i + 1)); }
      setAudioLabel(al || P.item.language || 'Original');
    }
    setFitLabel();
  } catch (e) {}
}
function playerSubFor(item, epItem) {
  if (P.liveList) return t('live') + ' · ' + (epItem.name || '');
  if (item.episodes && item.episodes.length) return t('season') + ' ' + ((P.epIndex || 0) + 1) + ' / ' + item.episodes.length;
  return [item.year, item.language, item.providerName].filter(Boolean).join(' · ');
}
function setPlayerLock(on, silent) {
  /* SCREEN_LOCK_FINISH (owner order: finish screen lock completely).
     Same player for VOD + Live TV, so this covers both. While locked:
     top/center/bottom controls + menu are display:none (CSS), the
     transparent overlay swallows every tap (incl. YouTube/embed frames
     whose gesture layer is pointer-events:none), the failure notice
     below the video is hidden, and gesture/keyboard handlers already
     return early when P.locked. Only the floating unlock button (above
     the overlay) and Escape/Back (close; native fullscreen-exit first)
     still work. Unlock restores controls via showControls(). */
  P.locked = !!on;
  const wrap = $('#playerWrap'); if (wrap) wrap.classList.toggle('locked', P.locked);
  const modal = $('#playerModal'); if (modal) modal.classList.toggle('mg-locked', P.locked);
  const b = $('#playerLockBtn'); if (b) b.hidden = !P.locked;
  const ov = $('#playerLockOverlay'); if (ov) ov.hidden = !P.locked;
  const tb = $('#ctrlLock'); if (tb) { tb.classList.toggle('active', P.locked); tb.setAttribute('aria-pressed', P.locked ? 'true' : 'false'); }
  if (P.locked) {
    $('#playerMenu').hidden = true; P.menuKind = null;
    /* a tap/hold started just before locking must not seek or hold 2x */
    clearTimeout(P.tapTimer); P.tapTimer = null; P.tapCount = 0;
    if (P.holdCleanup) { try { P.holdCleanup(); } catch (e) {} }
    const gt = $('#playerGestureToast'); if (gt) gt.hidden = true;
    const hb = $('#holdSpeedBadge'); if (hb) hb.hidden = true;
    if (!silent) toast(t('lockedNote'));
  } else { if (!silent) toast(t('unlockedNote')); showControls(); }
}
// v209: default fit is 'fit' (Vega-style) — the whole picture is visible
// with a little black on the sides, in portrait AND in landscape
// fullscreen. The Fit button cycles fit → crop (full) → stretch → fit,
// so the user can make it full the moment he wants. This supersedes
// v204's landscape-cover rule, which forced 'crop' in landscape
// fullscreen. P.fitMode is always what is RENDERED now, so the Fit label
// and the picture always agree.
function applyFit() {
  mgSubFrameSize(); /* SUBTITLE_BELOW_WHITE_V407: rotation/resize/fullscreen */
  const mode = P.fitMode || 'fit';
  const v = video();
  const frame = P.ytFrame || P.embedFrame; /* OWNER_ANY_SITE_LINK_V405 */
  if (frame) {
    // v201: measure unscaled — getBoundingClientRect includes any old scale.
    frame.style.transform = '';
    const r = frame.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const a = 16 / 9;
      // v203: free pinch zoom (P.zoom) + pan compose on top of the Fit preset.
      const z = P.zoom || 1, px = P.panX || 0, py = P.panY || 0;
      const tr = (px || py) ? 'translate(' + px + 'px, ' + py + 'px) ' : '';
      if (mode === 'crop') {
        const s = Math.max(r.width / (r.height * a), (r.height * a) / r.width);
        frame.style.transform = tr + 'scale(' + (s * z).toFixed(3) + ')';
      } else if (mode === 'stretch') {
        const vw = Math.min(r.width, r.height * a), vh = Math.min(r.height, r.width / a);
        frame.style.transform = tr + 'scale(' + ((r.width / vw) * z).toFixed(3) + ', ' + ((r.height / vh) * z).toFixed(3) + ')';
      } else frame.style.transform = (z === 1 && !px && !py) ? '' : tr + 'scale(' + z + ')';
    }
  } else if (v) v.style.objectFit = mode === 'crop' ? 'cover' : mode === 'stretch' ? 'fill' : 'contain';
  setFitLabel();
}
function cycleFit() {
  P.fitMode = P.fitMode === 'fit' ? 'crop' : P.fitMode === 'crop' ? 'stretch' : 'fit';
  try { LS.set('fitMode', P.fitMode); } catch (e) {}
  resetZoom(); // v203: a Fit preset starts from normal size
  applyFit();
}
// v203: free pinch-to-resize (user asked 2026-12-09) — continuous 0.5x–3x
// zoom + two-finger pan, on top of the Fit preset. No new buttons.
function applyZoom() {
  if (P.ytFrame) { applyFit(); return; } // the iframe transform is owned by applyFit
  const v = video(); if (!v) return;
  const z = P.zoom || 1, px = P.panX || 0, py = P.panY || 0;
  v.style.transform = (z === 1 && !px && !py) ? '' : 'translate(' + px + 'px, ' + py + 'px) scale(' + z + ')';
  v.style.transformOrigin = 'center center';
}
function resetZoom() { P.zoom = 1; P.panX = 0; P.panY = 0; applyZoom(); }
function adjustVolume(deltaPct) {
  if (P.ytFrame) { if (!ytEnsurePlayer()) return;
    try { const cur = P.ytPlayer.getVolume(); P.ytPlayer.setVolume(Math.max(0, Math.min(100, cur + deltaPct))); showGesture('🔊 ' + Math.round(P.ytPlayer.getVolume()) + '%'); } catch (e) {}
    return;
  }
  const v = video(); if (v.muted) v.muted = false;
  v.volume = Math.max(0, Math.min(1, v.volume + deltaPct / 100));
  showGesture('🔊 ' + Math.round(v.volume * 100) + '%');
}
function adjustBrightness(deltaPct) {
  P.bright = Math.max(0.3, Math.min(2, (P.bright || 1) + deltaPct / 100));
  const el = P.ytFrame || P.embedFrame || video(); /* OWNER_ANY_SITE_LINK_V405 */
  if (el) el.style.filter = P.bright === 1 ? '' : 'brightness(' + P.bright.toFixed(2) + ')';
  showGesture('☀ ' + Math.round(P.bright * 100) + '%');
}
function playerIsPlaying() {
  if ($('#playerModal').hidden || !P.item) return false;
  if (ytActive()) { try { return P.ytPlayer.getPlayerState() === 1; } catch (e) { return false; } }
  return !video().paused;
}
function showControls() {
  const wrap = $('#playerWrap'); if (wrap) wrap.classList.remove('hide-ctrl');
  clearTimeout(P.ctrlTimer); P.ctrlTimer = null;
  if (playerIsPlaying()) armAutoHide();
}
function hideControls(force) {
  if (P.locked || P.menuKind) return;
  if (!force && !playerIsPlaying()) return;
  const wrap = $('#playerWrap'); if (wrap) wrap.classList.add('hide-ctrl');
}
function armAutoHide() {
  clearTimeout(P.ctrlTimer); P.ctrlTimer = null;
  if (!playerIsPlaying()) return;
  P.ctrlTimer = setTimeout(hideControls, 3000);
}
function openPlayerMenu(kind) {
  const menu = $('#playerMenu');
  menu.textContent = '';
  menu.classList.toggle('wide', kind === 'channels');
  P.menuKind = kind;
  const v = video();
  const add = (label, active, fn) => { const b = h('button', { type: 'button', class: active ? 'active' : '', text: label }); b.addEventListener('click', () => { menu.hidden = true; P.menuKind = null; fn(); }); menu.append(b); };
  if (kind === 'quality') {
    menu.append(h('div', { text: t('quality'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    // v188: YouTube has no file candidates — offer qualities through
    // the IFrame API. v208: Auto / 4K (hd2160) / 2K (hd1440) / 1080p /
    // 720p. DEFAULT is still 1080p (requested on start; steps down to
    // 720p only on sustained bad net, never lower) — a manual pick
    // sets P.ytQualityManual and sticks for the session; Auto hands
    // quality back to YouTube ('default'). A source without 4K/2K
    // simply has no such level, so the request is skipped and YouTube
    // falls back to the nearest available.
    if (ytActive()) {
      add('Auto', P.ytQuality === 'default' || !P.ytQuality, () => { P.ytQualityManual = true; ytSetQuality('default'); setQualityLabel('Auto'); });
      add('4K', P.ytQuality === 'hd2160', () => { P.ytQualityManual = true; ytSetQuality('hd2160'); setQualityLabel('4K'); });
      add('2K', P.ytQuality === 'hd1440', () => { P.ytQualityManual = true; ytSetQuality('hd1440'); setQualityLabel('2K'); });
      add('1080p', P.ytQuality === 'hd1080', () => { P.ytQualityManual = true; ytSetQuality('hd1080'); setQualityLabel('1080p'); });
      add('720p', P.ytQuality === 'hd720', () => { P.ytQualityManual = true; ytSetQuality('hd720'); setQualityLabel('720p'); });
    }
    // v61: never show another title's files — candidates are cleared on
    // every open and only stamped for the current item when the resolve
    // lands (P.candFor). While resolving, show Loading… instead.
    else if (!P.candidates.length || P.candFor !== P.item) add(t('loading'), false, () => {});
    // v63: Tayuu has two files of the same size (h.264 .ia.mp4 + original
    // MPEG4, both 1795 MB) — the menu showed "1795 MB" twice. Collapse
    // identical labels in the MENU only (P.candidates keeps both files, so
    // the stall fallback still has the second file). A row is active if its
    // own file is playing, or if a hidden same-label file is playing.
    else { const seen = new Set(); P.candidates.forEach((c, i) => { if (seen.has(c.label)) return; seen.add(c.label); add(c.label, i === P.candIdx || (P.candidates[P.candIdx] && P.candidates[P.candIdx].label === c.label), () => loadCandidate(i)); }); }
  } else if (kind === 'speed') {
    menu.append(h('div', { text: t('speed'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    // v188: YouTube speed goes through the IFrame API, not the <video>.
    const curRate = ytActive() ? (function () { try { return P.ytPlayer.getPlaybackRate(); } catch (e) { return 1; } })() : v.playbackRate;
    [0.5, 0.75, 1, 1.25, 1.5, 2].forEach(s => add(s + '×', curRate === s, () => { if (ytActive()) { try { P.ytPlayer.setPlaybackRate(s); } catch (e) {} } else v.playbackRate = s; setSpeedLabel(s); }));
  } else if (kind === 'subs') {
    menu.append(h('div', { text: t('subs'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    // v188: YouTube captions go through the IFrame API (the <video>
    // subtitle track cannot apply to an iframe).
    if (ytActive()) {
      let curTrack = null; try { curTrack = P.ytPlayer.getOption('captions', 'track'); } catch (e) {}
      const curLang = curTrack && curTrack.languageCode;
      add(t('noSubs'), !curLang, () => { P.ytSubOffFor = (P.item && P.item.youtubeId) || ''; P.ytSubAutoFor = ''; const w = $('#playerWrap'); if (w) w.classList.remove('mg-sub-safe'); if (P.ytFrame) P.ytFrame.classList.remove('mg-sub-safe'); try { P.ytPlayer.setOption('captions', 'track', {}); } catch (e) {} setSubsLabel(t('noSubs')); });
      // v281: always offer Bengali (direct or YouTube auto-translate)
      // + English for English movies, even before tracklist arrives.
      if (P.item && (P.item.kind === 'movie' || P.item.kind === 'series') && !/বাংলা|bengali/i.test(P.item.language || '')) { // v287
        add('বাংলা সাবটাইটেল', curLang === 'bn' || (curTrack && curTrack.translationLanguage && curTrack.translationLanguage.languageCode === 'bn'), () => { P.ytSubManualFor = (P.item && P.item.youtubeId) || ''; ytSetCaption('bn'); });
        add('English subtitle', curLang === 'en' && !(curTrack && curTrack.translationLanguage), () => { P.ytSubManualFor = (P.item && P.item.youtubeId) || ''; ytSetCaption('en'); });
      }
      let tracks = null; try { tracks = P.ytPlayer.getOption('captions', 'tracklist'); } catch (e) {}
      if (tracks && tracks.length) tracks.forEach(tr => add(tr.languageName || tr.languageCode, curLang === tr.languageCode && !(curTrack && curTrack.translationLanguage), () => { P.ytSubManualFor = (P.item && P.item.youtubeId) || ''; const w = $('#playerWrap'); if (w) w.classList.add('mg-sub-safe'); if (P.ytFrame) P.ytFrame.classList.add('mg-sub-safe'); mgSubFrameSize(); try { P.ytPlayer.setOption('captions', 'track', { languageCode: tr.languageCode }); } catch (e) {} setSubsLabel(tr.languageName || tr.languageCode); })); /* SUBTITLE_BELOW_WHITE_V407 */
      else add('English', curLang === 'en', () => { const w = $('#playerWrap'); if (w) w.classList.add('mg-sub-safe'); if (P.ytFrame) P.ytFrame.classList.add('mg-sub-safe'); mgSubFrameSize(); try { P.ytPlayer.setOption('captions', 'track', { languageCode: 'en' }); } catch (e) {} setSubsLabel('English'); }); /* SUBTITLE_BELOW_WHITE_V407 */
    } else {
      add(t('noSubs'), !P.subTrack, () => { if (P.subTrack) { P.subTrack.remove(); P.subTrack = null; } const w = $('#playerWrap'); if (w) w.classList.remove('mg-sub-safe'); setSubsLabel(t('noSubs')); }); /* SUBTITLE_BELOW_WHITE_V407 */
      add('＋ Upload .srt / .vtt…', false, () => pickSubtitleFile());
      const it = P.item;
      if (it && it.subs) it.subs.forEach(s => add(s.label || 'Subtitle', false, () => { attachSubtitle(s.text, s.label); setSubsLabel(s.label || 'Subtitle'); }));
    }
  } else if (kind === 'audio') {
    menu.append(h('div', { text: t('audio'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    const tracks = v.audioTracks;
    if (tracks && tracks.length > 1) {
      for (let i = 0; i < tracks.length; i++) {
        add((tracks[i].label || ('Track ' + (i + 1))) + (tracks[i].language ? ' · ' + tracks[i].language : ''), tracks[i].enabled, (() => { const idx = i; return () => { for (let j = 0; j < tracks.length; j++) tracks[j].enabled = j === idx; setAudioLabel(tracks[idx].label || tracks[idx].language || ('Track ' + (idx + 1))); }; })());
      }
    } else add(t('noAudioTracks'), true, () => {});
    // v201: sound boost (MP4/HLS only) lives here now — no 8th bottom
    // button. YouTube hides the Audio button, so this never runs for YT.
    if (!P.ytFrame) {
      menu.append(h('div', { text: 'Sound boost', style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
      BOOST_LEVELS.forEach((L, i) => add(i === 0 ? '🔊 Off' : L.label, (P.boostLevel || 0) === i, () => applyBoost(i)));
      if (!boostSafeSource()) menu.append(h('div', { text: 'এই ভিডিওতে বুস্ট হয় না (সার্ভার অনুমতি দেয় না) — Live TV-তে চলবে', style: 'padding:.4rem .7rem;color:var(--muted);font-size:.8rem;line-height:1.4' }));
    }
  } else if (kind === 'episodes') {
    menu.append(h('div', { text: t('episodes'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    (P.item.episodes || []).forEach((ep, i) => add('EP ' + (i + 1) + ' — ' + (ep.title || ''), i === P.epIndex, () => { P.epIndex = i; openPlayer(P.item, { episodeIndex: i }); }));
  } else if (kind === 'channels') {
    // Live channel picker (v21): jump straight to any channel in the
    // current Live TV list order; the playing channel is highlighted.
    menu.append(h('div', { text: t('channels'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    (P.liveList || []).forEach((ch, i) => add(ch.name + (ch.custom ? ' · ' + t('chMine') : ''), i === P.liveIdx, () => switchToLiveChannel(i)));
  } else if (kind === 'download') {
    menu.append(h('div', { text: t('download'), style: 'padding:.4rem .7rem;font-weight:700;color:var(--muted);font-size:.8rem' }));
    // v121: YouTube titles can never be downloaded (no download API) —
    // show the honest message instead of "Loading…" forever. Live
    // streams (.m3u8 playlists) are not downloadable files either.
    /* DOWNLOAD_QUALITY_V321: honest renditions 480p..4K from the real
       file list (IA metadata / Commons derivatives), never invented. */
    if (!P.item || P.item.youtubeId || !isDownloadableItem(P.item)) menu.append(h('div', { text: t('dlYt'), style: 'padding:.55rem .7rem;font-size:.85rem;color:var(--muted);line-height:1.45' }));
    else {
      const dlItem = P.item;
      const wait = h('div', { text: t('loading'), style: 'padding:.55rem .7rem;font-size:.85rem;color:var(--muted)' });
      menu.append(wait);
      resolveDownloadRenditions(dlItem).then(files => {
        wait.remove();
        if (P.menuKind !== 'download' || P.item !== dlItem) return;
        if (!files.length) { menu.append(h('div', { text: t('dlFailed'), style: 'padding:.55rem .7rem;font-size:.85rem;color:var(--muted)' })); return; }
        files.forEach(c => add('⬇ ' + c.label, false, () => startDownload(dlItem, c.url, c.label)));
      }).catch(() => { wait.textContent = t('dlFailed'); });
    }
  }
  menu.hidden = false;
}
function mgSubFrameSize() {
  // SUBTITLE_BELOW_WHITE_V407 (owner 2026-12-17): size the frame
  // as picture + black caption strip, centred in the wrap, so the
  // subtitle sits in the black just below the white picture area,
  // a little up — portrait and landscape. Portrait strip 128px
  // total (64 above + 64 below the picture), wide 112px total.
  try {
    const w = $('#playerWrap'); if (!w || !w.classList.contains('mg-sub-safe')) return;
    const r = w.getBoundingClientRect();
    if (!r || r.width <= 0 || r.height <= 0) return;
    let aspect = 16 / 9;
    const v = video();
    if (P.subTrack && v && v.videoWidth > 0 && v.videoHeight > 0) aspect = v.videoWidth / v.videoHeight;
    const wide = r.width / r.height >= aspect;
    const strip = wide ? Math.max(64, Math.min(112, r.height * 0.28))
                       : Math.max(72, Math.min(128, r.height * 0.22));
    const picH = Math.max(80, Math.min(r.width / aspect, r.height - strip));
    const frameW = Math.min(r.width, picH * aspect);
    const frameH = Math.min(r.height, picH + strip);
    w.style.setProperty('--mg-sub-frame-w', Math.round(frameW) + 'px');
    w.style.setProperty('--mg-sub-frame-h', Math.round(frameH) + 'px');
  } catch (e) {}
}
function mgSubLinePct() {
  // SUBTITLE_BELOW_WHITE_V407: native cue line just below the
  // white picture (picture bottom + 12px, a little up), inside
  // the black strip mgSubFrameSize() reserved — never on the
  // picture, never at the very bottom.
  try {
    mgSubFrameSize();
    const v = video(); const r = v && v.getBoundingClientRect();
    if (r && r.width > 0 && r.height > 0) {
      let aspect = 16 / 9;
      if (v.videoWidth > 0 && v.videoHeight > 0) aspect = v.videoWidth / v.videoHeight;
      const picH = (P.fitMode === 'crop' || P.fitMode === 'stretch')
        ? r.height : Math.min(r.height, r.width / aspect);
      const pct = (((r.height + picH) / 2 + 12) / r.height) * 100;
      return Math.max(80, Math.min(97, Math.round(pct)));
    }
  } catch (e) {}
  return 92;
}
function srtToVtt(text) {
  const mgLine = 'line:' + mgSubLinePct() + '%';
  let body = String(text || '').replace(/\r\n/g, '\n').replace(/^WEBVTT[^\n]*\n/, '')
    .replace(/(\d+:\d+:\d+),(\d+)/g, '$1.$2').replace(/^\d+\s*$/gm, '').trim();
  body = body.replace(/((?:\d+:)?\d{2}:\d{2}\.\d{3}\s*-->\s*(?:\d+:)?\d{2}:\d{2}\.\d{3})([^\n]*)/g,
    (m, timing, settings) => timing + (/line:/.test(settings) ? settings.replace(/line:[^\s]+/, mgLine) : ' ' + mgLine + ' position:50% size:92% align:center'));
  return 'WEBVTT\n\n' + body;
}
function attachSubtitle(text, label) {
  const v = video();
  if (P.subTrack) P.subTrack.remove();
  const w = $('#playerWrap'); if (w) w.classList.add('mg-sub-safe'); /* SUBTITLE_BELOW_WHITE_V407 */
  mgSubFrameSize();
  if (v && !(v.videoWidth > 0)) v.addEventListener('loadedmetadata', mgSubFrameSize, { once: true });
  const vtt = srtToVtt(text);
  const url = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
  const track = h('track', { kind: 'subtitles', label: label || 'Subtitle', srclang: 'bn', src: url });
  track.setAttribute('default', '');
  v.append(track);
  track.addEventListener('load', () => { try { track.track.mode = 'showing'; } catch (e) {} });
  P.subTrack = track;
  toast(t('subLoaded'));
}
function pickSubtitleFile() {
  const inp = h('input', { type: 'file', accept: '.srt,.vtt' });
  inp.addEventListener('change', async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (!/\.srt$|\.vtt$/i.test(f.name)) { toast(t('importFail')); return; }
    const text = await f.text();
    attachSubtitle(text, f.name);
  });
  inp.click();
}
/* Download (v121): direct files only — YouTube can never be downloaded
   from a web page (no download API; a page cannot fetch a YouTube video
   file), so YouTube titles get an honest message instead of a fake
   "Download failed". Direct files (Internet Archive MP4s, direct links)
   download as a real file: same-origin/CORS hosts stream into the
   in-app progress bar with Range-resume (a network drop resumes instead
   of restarting from 0); cross-origin files without CORS (IA's download
   datanodes send no Access-Control-Allow-Origin header, so fetch() can
   never read them) open the direct link in a new tab, where the
   browser's own download manager takes over — background download,
   system progress, and once saved the file plays offline with zero
   buffering. Files over 1 GB are never buffered in RAM (a phone tab
   would crash); they go straight to the direct link too. */
const DL_MAX_RAM = 1073741824; // 1 GB — never hold more than this in memory
function isM3u8Url(u) { try { return new URL(u, location.href).pathname.toLowerCase().endsWith('.m3u8'); } catch (e) { return false; } }
function isSameOriginOrBlob(u) {
  try { const url = new URL(u, location.href); return url.protocol === 'blob:' || url.protocol === 'data:' || url.origin === location.origin; } catch (e) { return false; }
}
function openDirectLink(url) {
  try { const w = window.open(url, '_blank', 'noopener'); if (w) return; } catch (e) {}
  const a = h('a', { href: url, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove();
}
function dlFileName(item, label, url) {
  const base = (item.name || 'video') + (label ? ' (' + String(label).split(' · ').join(' ') + ')' : '');
  const safe = [...base].map(ch => (/[A-Za-z0-9 _.()-]/.test(ch) || ch.codePointAt(0) > 127) ? ch : '_').join('');
  let ext = '.mp4';
  try { const m = new URL(url, location.href).pathname.match(/\.(mp4|webm|mov|ogv|mkv)$/i); if (m) ext = '.' + m[1].toLowerCase(); } catch (e) {}
  return safe + ext; /* DOWNLOAD_QUALITY_V321: real extension (webm stays webm) */
}
function isDownloadableItem(item) {
  return !!(item && !item.youtubeId && (item.iaId || item.localBlobUrl ||
    (item.videoUrl && (isAllowedVideoUrl(item.videoUrl) || item.ownerAdded) && !isM3u8Url(item.videoUrl)))); /* OWNER_ADD_ANYTHING_V338 */
}
/* DOWNLOAD_QUALITY_V321 — honest download renditions, 480p minimum,
   up to 4K where the source really has it. Quality class comes from
   the file's REAL width/height (IA metadata / Commons videoinfo
   derivatives), so a 640x360 file named "480p" is never offered as
   480p, and 240p/360p are never offered at all. Playback keeps its
   own 720p+ rule — this list is download-only. */
function dlQualityClass(w, hgt) {
  w = +w || 0; hgt = +hgt || 0;
  if (w >= 3840 || hgt >= 2000) return 2160;
  if (w >= 2560 || hgt >= 1400) return 1440;
  if (w >= 1900 || hgt >= 1000) return 1080;
  if (w >= 1260 || hgt >= 700) return 720;
  if (w >= 840 || hgt >= 460) return 480;
  return 0;
}
function dlQualityLabel(q, size, url) {
  const name = q >= 2160 ? '4K · 2160p' : q + 'p';
  let ext = '';
  try { const m = new URL(url, location.href).pathname.match(/\.(mp4|webm|mov|ogv|mkv)$/i); if (m) ext = m[1].toUpperCase(); } catch (e) {}
  return [name, size ? fmtMB(size) : '', ext].filter(Boolean).join(' · ');
}
function dlDedupeRenditions(list) {
  const byQ = new Map();
  for (const r of list) {
    if (!r.url || r.quality < 480) continue;
    const old = byQ.get(r.quality);
    const score = x => (/\.mp4(\?|$)/i.test(x.url) ? 2 : /\.webm(\?|$)/i.test(x.url) ? 1 : 0);
    if (!old || score(r) > score(old) || (score(r) === score(old) && (r.size || 0) > (old.size || 0))) byQ.set(r.quality, r);
  }
  return [...byQ.values()].sort((a, b) => b.quality - a.quality)
    .map(r => ({ label: dlQualityLabel(r.quality, r.size, r.url), url: r.url, size: r.size || 0, quality: r.quality }));
}
const dlRenditionCache = new Map();
async function resolveDownloadRenditions(item) {
  if (!isDownloadableItem(item)) return [];
  const key = item.iaId || item.videoUrl || item.name;
  if (dlRenditionCache.has(key)) return dlRenditionCache.get(key).slice();
  let out = [];
  const vu = item.videoUrl || '';
  try {
    if (/upload\.wikimedia\.org/i.test(vu)) {
      const path = new URL(vu).pathname;
      const tm = path.match(/\/transcoded\/(?:[^/]+\/){2}([^/]+)\//) || path.match(/\/([^/]+\.[a-z0-9]+)$/i);
      if (tm) {
        const file = decodeURIComponent(tm[1]);
        const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=videoinfo&viprop=derivatives|size|url&titles=' + encodeURIComponent('File:' + file);
        const data = await fetchJSON(api, 9000);
        const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
        const vi = pages.length && pages[0].videoinfo && pages[0].videoinfo[0];
        if (vi) {
          const list = (vi.derivatives || [])
            .filter(d => d.src && /^video\//i.test(d.type || ''))
            .map(d => ({ url: d.src, size: d.bandwidth > 0 && vi.duration ? Math.round(d.bandwidth * vi.duration / 8) : 0, quality: dlQualityClass(d.width, d.height) }));
          if (vi.url) list.push({ url: vi.url.split('?')[0], size: vi.size || 0, quality: dlQualityClass(vi.width, vi.height) });
          out = dlDedupeRenditions(list);
        }
      }
    }
    if (!out.length) {
      const iaId = item.iaId || ((vu.match(/archive\.org\/download\/([^/]+)\//) || [])[1] || '');
      if (iaId) {
        const meta = await fetchJSON(IA_META + encodeURIComponent(decodeURIComponent(iaId)), 9000);
        const list = ((meta && meta.files) || [])
          .filter(f => f.name && /\.(mp4|webm)$/i.test(f.name))
          .map(f => {
            let w = +f.width || 0, hgt = +f.height || 0;
            if (!w && !hgt) { const m = f.name.match(/(\d{3,4})p/i); if (m) { hgt = +m[1]; w = Math.round(hgt * 16 / 9); } }
            return { url: 'https://archive.org/download/' + encodeURIComponent(decodeURIComponent(iaId)) + '/' + encodeURIComponent(f.name).replace(/%2F/g, '/'),
                     size: +f.size || 0, quality: dlQualityClass(w, hgt) };
          });
        out = dlDedupeRenditions(list);
      }
    }
  } catch (e) { /* fall through to the stored file below */ }
  /* exact sizes for Wikimedia derivatives (bandwidth estimate is close
     but the picker must not state a wrong size) */
  if (out.length && /upload\.wikimedia\.org/i.test(vu)) {
    await Promise.all(out.map(async r => {
      try { const h = await fetch(r.url, { method: 'HEAD' });
        const len = parseInt(h.headers.get('content-length') || '0', 10);
        if (len > 0) { r.size = len; r.label = dlQualityLabel(r.quality, len, r.url); }
      } catch (e) {}
    }));
  }
  if (!out.length && vu && (isAllowedVideoUrl(vu) || item.ownerAdded) && !isM3u8Url(vu)) /* OWNER_ADD_ANYTHING_V338 */
    out = [{ label: 'Original', url: vu, size: 0, quality: 0 }];
  if (out.length) dlRenditionCache.set(key, out.slice());
  return out;
}
async function startDownload(item, url, label) {
  if (item.youtubeId) { toast(t('dlYt')); return; }
  if (!url) {
    const cands = await resolveCandidates(item);
    const files = cands.filter(c => !isM3u8Url(c.url));
    if (!files.length) { toast(cands.length ? t('dlLive') : t('dlFailed')); return; }
    url = files[files.length - 1].url; label = files[files.length - 1].label;
  }
  if (isM3u8Url(url)) { toast(t('dlLive')); return; }
  if (!isAllowedVideoUrl(url) && !(P.item && P.item.ownerAdded)) { toast(t('dlFailed')); return; } /* OWNER_ADD_ANYTHING_V338 */
  /* DOWNLOAD_QUALITY_V321 real routes, decided SYNCHRONOUSLY in the tap
     (the old code fetched first, failed CORS on Archive.org, then tried
     window.open after the gesture had expired — phones blocked it, so
     Download appeared to do nothing):
     - Wikimedia (CORS *) + service worker: stream through the SW with
       Content-Disposition attachment — a true one-tap download into
       Downloads, browser progress, no RAM buffering even for 4K.
     - Archive.org / other cross-origin (no CORS on the file host):
       open the direct file link right now in the tap; Chrome's own
       player/download manager takes it from there. */
  let dlHost = '';
  try { dlHost = new URL(url, location.href).hostname.toLowerCase(); } catch (e) {}
  if (dlHost === 'upload.wikimedia.org' && navigator.serviceWorker && navigator.serviceWorker.controller) {
    const a = h('a', { href: new URL('__mg_download?u=' + encodeURIComponent(url) + '&name=' + encodeURIComponent(dlFileName(item, label, url)), location.href).href,
                       download: dlFileName(item, label, url) });
    document.body.append(a); a.click(); a.remove();
    toast(t('dlStarted')); return;
  }
  if (!isSameOriginOrBlob(url) && dlHost !== 'upload.wikimedia.org') {
    openDirectLink(url); toast(t('dlOpenLink')); return;
  }
  const dl = $('#playerDl'); dl.hidden = false;
  $('#dlLabel').textContent = item.name + ' — ' + (label || '');
  const bar = $('#dlBar'); const pct = $('#dlPct');
  bar.value = 0; pct.textContent = '0%';
  const abort = new AbortController(); P.dlAbort = abort;
  $('#dlCancel').onclick = () => { abort.abort(); };
  const chunks = []; let got = 0, total = 0, rangeOk = false, resumes = 0, complete = false;
  const showProgress = () => { if (total) { const p = Math.round(got / total * 100); bar.value = p; pct.textContent = p + '%'; } else pct.textContent = fmtMB(got); };
  const readBody = async (r) => {
    const reader = r.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length; showProgress();
    }
  };
  try {
    const r = await fetch(url, { signal: abort.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    total = parseInt(r.headers.get('content-length') || '0', 10);
    rangeOk = (r.headers.get('accept-ranges') || '').toLowerCase() === 'bytes';
    if (total > DL_MAX_RAM) { dl.hidden = true; P.dlAbort = null; openDirectLink(url); toast(t('dlBig')); return; }
    try { await readBody(r); complete = true; }
    catch (readErr) {
      if (readErr.name === 'AbortError') throw readErr;
      // Network dropped mid-download: resume from the bytes we already
      // have (Range) instead of restarting from 0 — up to 2 resumes.
      while (!complete && resumes < 2 && rangeOk && got > 0 && total > got) {
        resumes++;
        const rr = await fetch(url, { signal: abort.signal, headers: { Range: 'bytes=' + got + '-' } });
        if (!rr.ok || rr.status !== 206) break;
        try { await readBody(rr); complete = true; } catch (e2) { if (e2.name === 'AbortError') throw e2; }
      }
      if (!complete) throw readErr;
    }
    const blob = new Blob(chunks, { type: 'video/mp4' });
    const a = h('a', { href: URL.createObjectURL(blob), download: dlFileName(item, label, url) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast(t('downloaded'));
  } catch (e) {
    if (e.name === 'AbortError') return; // user cancelled — stay silent
    // Cross-origin files (e.g. IA datanodes, no CORS header) can never be
    // read by fetch() — hand the direct link to the browser instead, so
    // the user can still save it (long-press the video → Download).
    if (!isSameOriginOrBlob(url)) { openDirectLink(url); toast(t('dlOpenLink')); }
    else toast(t('dlFailed'));
  } finally { dl.hidden = true; P.dlAbort = null; }
}
/* Detail-modal Download (v121): YouTube titles get the honest message;
   direct files with several sizes (IA renditions) offer a size picker;
   a single file downloads straight away. */
async function onDetailDownload(item) {
  if (!isDownloadableItem(item)) { toast(t('dlYt')); return; }
  /* DOWNLOAD_QUALITY_V321: always show the quality picker (even for a
     single rendition) with honest quality + size; the tap on a quality
     is the user gesture that lets the real download open. */
  const old = $('#dlPicker'); if (old) old.remove();
  const sheet = h('div', { id: 'dlPicker', class: 'dl-picker', role: 'dialog', 'aria-label': t('dlPick') });
  sheet.append(h('div', { text: '⬇ ' + (item.name || ''), class: 'dl-picker-title' }));
  sheet.append(h('div', { text: t('dlPick'), class: 'dl-picker-note' }));
  const wait = h('div', { text: t('loading'), class: 'dl-picker-note' });
  sheet.append(wait);
  const cancel = h('button', { type: 'button', text: t('cancel'), class: 'dl-picker-cancel' });
  cancel.addEventListener('click', () => sheet.remove());
  sheet.append(cancel);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
  document.body.append(sheet);
  let files = [];
  try { files = await resolveDownloadRenditions(item); } catch (e) {}
  wait.remove();
  if (!document.body.contains(sheet)) return;
  if (!files.length) { sheet.remove(); toast(t('dlFailed')); return; }
  files.forEach(c => {
    const b = h('button', { type: 'button', text: '⬇ ' + c.label });
    b.addEventListener('click', () => { sheet.remove(); startDownload(item, c.url, c.label); });
    sheet.insertBefore(b, cancel);
  });
}

// Fullscreen landscape (v115): the ⛶ button must actually play the video
// fullscreen in LANDSCAPE on phones. Android Chrome only allows
// screen.orientation.lock() while fullscreen, so: enter fullscreen
// first, then lock. Every step is guarded — a device that cannot lock
// (or cannot fullscreen the wrapper) still gets plain fullscreen, and
// iOS falls back to the native video fullscreen.
function lockLandscape() {
  try {
    if (screen.orientation && screen.orientation.lock) {
      const p = screen.orientation.lock('landscape');
      if (p && p.catch) p.catch(() => {});
    }
  } catch (e) {}
}
function unlockOrientation() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
}
function requestWrapFullscreen() {
  const wrap = $('#playerWrap');
  const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen || wrap.mozRequestFullScreen || wrap.msRequestFullscreen;
  if (req) {
    let p = null;
    try { p = req.call(wrap); } catch (e) {}
    if (p && p.then) p.then(() => lockLandscape()).catch(() => {});
    else setTimeout(lockLandscape, 60);
    return true;
  }
  // iOS fallback: native fullscreen on the <video> element (MP4/HLS only;
  // for YouTube on iOS, YouTube's own fullscreen button is the fallback).
  const v = video();
  if (v && v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); return true; } catch (e) {} }
  return false;
}
function toggleFullscreenLandscape() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) {
    try { const ex = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen(); if (ex && ex.catch) ex.catch(() => {}); } catch (e) {}
  } else requestWrapFullscreen();
}
// Exiting fullscreen by ANY path (button, Android back gesture, Esc)
// must release the orientation lock so the phone rotates normally again,
// and must clear the gold active state on both fullscreen buttons.
function onFullscreenChange() {
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
  const b1 = $('#ctrlFull'), b2 = $('#ctrlFullTop');
  if (b1) b1.classList.toggle('active', on);
  if (b2) b2.classList.toggle('active', on);
  if (!$('#playerModal').hidden) applyFit(); // v201: cover scale depends on the wrap size
  if (!on) unlockOrientation();
}
document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);
// v122: Android Back closes the player instead of leaving the site.
// The pushed entry (see openPlayer) is consumed by the Back press and
// this handler performs the actual close, returning to the browse list
// (the detail modal is already closed when Play is tapped). If the
// player is not open, the Back press is a normal navigation — do
// nothing, so Back on the browse list still leaves the site as before.
// Back while fullscreen exits fullscreen first (the browser handles
// that with no popstate), so the NEXT Back lands here and closes the
// player. v320: the detail view pushes an entry too, so Back steps
// player -> detail -> list and only leaves from the plain list.
window.addEventListener('popstate', () => {
  try {
    // v320: close only the topmost overlay. The entry was already
    // popped by the browser, so clear the flag first — closeModal
    // must not replaceState the entry we landed on (it is the
    // detail/home entry underneath, which stays valid).
    if (!$('#playerModal').hidden) {
      P.playerHistory = false;
      closeModal('playerModal');
    } else if (!$('#detailModal').hidden) {
      mgDetailHistory = false;
      closeModal('detailModal');
    }
  } catch (e) {}
});
function bindPlayer() {
  const v = video();
  // v68: repeating stuck watchdog (2s) — the one-shot 22s timer alone
  // proved losable (v66 tap-test: never fired). This checks the CURRENT
  // stuck state every 2s, so no single lost timer, supersede, or stale
  // currentSrc can silence the notice again. Cheap no-op when the modal
  // is closed; started once.
  if (!P.stuckWatch) P.stuckWatch = setInterval(() => { try { maybeShowStuckNotice(); } catch (e) {} }, 2000);
  // persistent video listeners (attached once — never inside loadCandidate)
  v.addEventListener('progress', () => { P.stallStart = null; P.lastProgress = Date.now(); try { const b = v.buffered; if (b.length) P.lastBuffered = b.end(b.length - 1); } catch (e) {} });
  v.addEventListener('timeupdate', () => {
    const now = Date.now();
    if (P.item && now - (P.lastSave || 0) > 5000) { P.lastSave = now; saveProgress(P.item, v.currentTime, v.duration); }
    P.stallStart = null;
    updateSeekUI();
  });
  // v60: `waiting` means playback was attempted but data is missing —
  // show the spinner again (the autoplay-block handler above hides it
  // while the video waits for a tap; a tap that finds no data yet must
  // show Loading… again instead of a frozen frame).
  v.addEventListener('waiting', () => { if (!P.stallStart) P.stallStart = Date.now(); if (!$('#playerModal').hidden && !P.ytFrame) $('#playerLoading').style.display = ''; });
  v.addEventListener('stalled', () => { if (!P.stallStart) P.stallStart = Date.now(); });
  v.addEventListener('canplay', () => { $('#playerLoading').style.display = 'none'; hideNotice(); }); // v69: a late-loading video clears a stale stuck notice
  v.addEventListener('playing', () => { P.firstPlayAt = Date.now(); /* PLAYBACK_NO_SPIN_V413 */ $('#playerLoading').style.display = 'none'; hideNotice(); $('#ctrlPlay').textContent = '❚❚'; P.stallStart = null; try { if (P.boostCtx && P.boostCtx.state === 'suspended') P.boostCtx.resume(); if ((P.boostLevel || 0) > 0 && !P.boostNodes && boostSafeSource()) applyBoost(P.boostLevel, { quiet: true }); } catch (e) {} armAutoHide(); }); // v119: boost context resumes on the play gesture if it started suspended
  v.addEventListener('pause', () => { $('#ctrlPlay').textContent = '▶'; if (P.openAt && Date.now() - P.openAt < 2000) return; showControls(); }); // v206: a stale pause from resetVideoElement() during a re-open must not re-show the UI the player just opened hidden with
  v.addEventListener('error', () => {
    if (P.resetting) return; // v61: the src-less load() in resetVideoElement fires an async error event — not a failure
    if ($('#playerModal').hidden || !P.item) return;
    if (P.ytFrame) return; // YouTube is the active player — a <video> error here is spurious
    const _yt = currentEpItem(); if (_yt && _yt.youtubeId) return; // YouTube item — the <video> element is not the player
    if (!v.currentSrc) return; // src-less video (player cleanup) is never a playback failure
    P.loadError = true; // v69: a failed load is stuck too — the 2s watchdog must rescue it even if this error is somehow swallowed
    if (!P.retried) { P.retried = true; const next = P.candIdx + 1; if (next < P.candidates.length) { loadCandidate(next); return; } }
    if (P.liveList && surfNextLiveChannel()) return; // v243: dead live channel auto-shifts
    // Genuine failure, all candidates exhausted: small non-blocking bar
    // BELOW the video — never an overlay over it.
    showPlayerNotice(currentEpItem());
  });
  v.addEventListener('ended', () => {
    if (!P.item) return;
    saveProgress(P.item, v.duration, v.duration);
    if (P.item.episodes && P.epIndex + 1 < P.item.episodes.length && S.settings.autoNext) { P.epIndex++; openPlayer(P.item, { episodeIndex: P.epIndex }); }
  });
  $('#playerBack').addEventListener('click', () => closeModal('playerModal'));
  $('#ctrlPlay').addEventListener('click', togglePlay);
  $('#ctrlBack10').addEventListener('click', () => skipBy(-10));
  $('#ctrlFwd10').addEventListener('click', () => skipBy(10));
  $('#ctrlSpeed').addEventListener('click', () => openPlayerMenu('speed'));
  $('#ctrlQuality').addEventListener('click', () => openPlayerMenu('quality'));
  // v204: CC moved to the top bar (ctrlCcTop) — same subtitles menu as
  // the old bottom button. Sleep timer removed (user: not needed).
  $('#ctrlCcTop').addEventListener('click', () => openPlayerMenu('subs'));
  $('#ctrlAudio').addEventListener('click', () => openPlayerMenu('audio'));
  // v201 (Vega-style): screen lock (top bar, like Vega), fit cycle,
  // episodes list. Sound boost lives in the Audio menu now (MP4/HLS
  // only) — no 8th bottom button. Next-episode buttons are gone; the
  // Episodes drawer + auto-next cover episode switching.
  $('#ctrlLock').addEventListener('click', () => setPlayerLock(!P.locked));
  // v202: landscape / fullscreen (top bar, top-right — user asked 2026-12-09).
  $('#ctrlFullTop').addEventListener('click', toggleFullscreenLandscape);
  $('#playerLockBtn').addEventListener('click', () => setPlayerLock(false));
  /* SCREEN_LOCK_FINISH: overlay swallows taps while locked (defense in
     depth — covering the wrap already blocks them reaching the video). */
  const lockOv = $('#playerLockOverlay');
  if (lockOv) ['pointerdown', 'pointerup', 'click', 'touchstart'].forEach((evName) =>
    lockOv.addEventListener(evName, (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { passive: false }));
  $('#ctrlFit').addEventListener('click', cycleFit);
  $('#ctrlEpisodes').addEventListener('click', () => openPlayerMenu('episodes'));
  // Live channel switching (v21): prev/next + channel picker, live only.
  $('#ctrlPrevCh').addEventListener('click', () => switchLiveChannel(-1));
  $('#ctrlNextCh').addEventListener('click', () => switchLiveChannel(1));
  $('#ctrlChList').addEventListener('click', () => { const m = $('#playerMenu'); if (!m.hidden && P.menuKind === 'channels') { m.hidden = true; P.menuKind = null; } else openPlayerMenu('channels'); });
  // Cast to TV (v25): MP4/HLS cast directly; YouTube shows the Chrome-menu note.
  $('#ctrlCast').addEventListener('click', onCastButton);
  $('#ctrlPip').addEventListener('click', async () => { try { if (document.pictureInPictureElement) await document.exitPictureInPicture(); else await v.requestPictureInPicture(); } catch (e) { toast(t('pipFailed')); } });
  $('#seekBar').addEventListener('input', ev => { if (P.ytFrame) { if (!ytEnsurePlayer()) return; try { const d = P.ytPlayer.getDuration() || 0; if (d && isFinite(d)) P.ytPlayer.seekTo((parseFloat(ev.target.value) / 100) * d, true); } catch (e) {} return; } if (v.duration) v.currentTime = (parseFloat(ev.target.value) / 100) * v.duration; });
  v.addEventListener('click', () => togglePlay());
  // v201 (Vega-style) gestures on the gesture layer — it now also sits
  // over the YouTube iframe, so every tap and swipe is the site's own:
  // tap = play/pause (or show controls when they are auto-hidden),
  // v205 (user asked 2026-12-09): a single tap on the video toggles the
  // whole UI (hidden = clean video, exactly like the Vega screenshot);
  // tap NEVER toggles play/pause. Double-tap left/right = ∓10s (never
  // touches the zoom — an enlarged video stays enlarged; only the Fit
  // button resets the size). Horizontal swipe = seek, vertical swipe
  // right = volume, vertical swipe left = brightness.
  const g = $('#playerGesture');
  const wrapEl = $('#playerWrap');
  let gStart = null, gSwiped = false;
  // v205: a press starting on a real control (button / seek bar / menu)
  // belongs to that control, not to the video — but it is still tracked
  // in gPointers so a second finger can join it into a pinch.
  const onPlayerControl = ev => { const t = ev.target; return !!(t && t.closest && t.closest('button, input, .player-menu')); };
  // v203: pinch tracking — two fingers on the video = free resize + pan.
  const gPointers = new Map(); // pointerId -> {x, y}
  let gPinch = null; // { startDist, startScale, startMidX, startMidY, startPanX, startPanY }
  // v203: press-and-hold for 2x speed (MX Player / YouTube / Vega behavior,
  // user asked 2026-12-09) — hold ~400ms on the video to play at 2x with a
  // "2×" badge; release restores the previous speed. A normal tap still
  // just toggles controls/play; a swipe still seeks / changes volume /
  // brightness. Never fires while locked, paused, or a menu/drawer is open.
  let gHoldTimer = null, gHoldActive = false, gHoldPrevRate = 1;
  const curRate = () => { if (ytActive()) { try { return P.ytPlayer.getPlaybackRate() || 1; } catch (e) { return 1; } } return video().playbackRate || 1; };
  const setRate = r => { if (ytActive()) { try { P.ytPlayer.setPlaybackRate(r); } catch (e) {} } else { try { video().playbackRate = r; } catch (e) {} } };
  const startHold2x = () => {
    if (gHoldActive || !playerIsPlaying() || P.locked || P.menuKind || !$('#playerMenu').hidden) return;
    gHoldPrevRate = curRate();
    gHoldActive = true;
    setRate(2); setSpeedLabel(2);
    const b = $('#holdSpeedBadge'); if (b) b.hidden = false;
  };
  const endHold2x = () => {
    if (!gHoldActive) return;
    gHoldActive = false;
    setRate(gHoldPrevRate); setSpeedLabel(gHoldPrevRate);
    const b = $('#holdSpeedBadge'); if (b) b.hidden = true;
  };
  const cancelHold = () => { clearTimeout(gHoldTimer); gHoldTimer = null; if (gHoldActive) endHold2x(); };
  P.holdCleanup = cancelHold; // v262: stopPlayer restores speed even if closed mid-hold
  wrapEl.addEventListener('pointerdown', ev => {
    if (P.locked) return;
    gPointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (gPointers.size >= 2) {
      // v203/v205: two fingers = pinch/pan only — never a tap, swipe, or
      // 2x hold. Cancel any pending single-tap so a pinch never ends up
      // toggling the UI.
      cancelHold(); gStart = null; gSwiped = false;
      P.tapCount = 0; if (P.tapTimer) { clearTimeout(P.tapTimer); P.tapTimer = null; }
      if (!gPinch && gPointers.size === 2 && !P.menuKind && $('#playerMenu').hidden) {
        const pts = [...gPointers.values()];
        gPinch = { startDist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), startScale: P.zoom || 1, startMidX: (pts[0].x + pts[1].x) / 2, startMidY: (pts[0].y + pts[1].y) / 2, startPanX: P.panX || 0, startPanY: P.panY || 0 };
      }
      return;
    }
    // v205: a press starting on a real control belongs to that control —
    // it is not a video tap, swipe or hold (it is still tracked above,
    // so a second finger can join it into a pinch).
    if (onPlayerControl(ev)) return;
    gStart = { x: ev.clientX, y: ev.clientY }; gSwiped = false;
    clearTimeout(gHoldTimer); gHoldTimer = null;
    if (playerIsPlaying() && !P.menuKind && $('#playerMenu').hidden) gHoldTimer = setTimeout(() => { gHoldTimer = null; startHold2x(); }, 400);
  });
  wrapEl.addEventListener('pointermove', ev => {
    if (P.locked || !gPointers.has(ev.pointerId)) return;
    gPointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (gPointers.size === 2 && gPinch) {
      // v203: free pinch-to-resize (0.5x–3x) + two-finger pan while zoomed.
      // The video stays at the chosen size when the fingers lift.
      const pts = [...gPointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2, midY = (pts[0].y + pts[1].y) / 2;
      if (gPinch.startDist > 0) {
        P.zoom = Math.max(0.5, Math.min(3, gPinch.startScale * d / gPinch.startDist));
        const wrap = $('#playerWrap').getBoundingClientRect();
        const maxX = Math.max(0, (P.zoom - 1) * wrap.width / 2), maxY = Math.max(0, (P.zoom - 1) * wrap.height / 2);
        P.panX = Math.max(-maxX, Math.min(maxX, gPinch.startPanX + (midX - gPinch.startMidX)));
        P.panY = Math.max(-maxY, Math.min(maxY, gPinch.startPanY + (midY - gPinch.startMidY)));
        applyZoom();
      }
      return;
    }
    if (!gStart) return;
    if (Math.abs(ev.clientX - gStart.x) > 24 || Math.abs(ev.clientY - gStart.y) > 24) { gSwiped = true; cancelHold(); }
  });
  wrapEl.addEventListener('pointercancel', ev => {
    cancelHold();
    if (ev && ev.pointerId != null) gPointers.delete(ev.pointerId);
    if (gPointers.size < 2) gPinch = null;
    gStart = null;
  });
  // v203: backstop — if the pointer is released anywhere else while a hold
  // is active (e.g. finger slid off the video), the speed must still restore.
  document.addEventListener('pointerup', ev => {
    if (gHoldActive) endHold2x();
    // v262: a finger released OUTSIDE the wrap never reached the wrap
    // pointerup, so its pointer stayed in gPointers for ever — the
    // next single tap then counted as a 2-finger pinch and taps broke.
    // (Release inside: wrap handler runs first and deletes it, so this
    // is a no-op there.)
    if (ev && ev.pointerId != null && gPointers.has(ev.pointerId)) {
      gPointers.delete(ev.pointerId);
      if (gPointers.size < 2) gPinch = null;
      gStart = null; cancelHold();
    }
  });
  document.addEventListener('pointercancel', ev => {
    if (ev && ev.pointerId != null && gPointers.has(ev.pointerId)) {
      gPointers.delete(ev.pointerId);
      if (gPointers.size < 2) gPinch = null;
      gStart = null; cancelHold();
    }
  });
  wrapEl.addEventListener('pointerup', ev => {
    clearTimeout(gHoldTimer); gHoldTimer = null;
    const wasPinch = gPointers.size >= 2;
    gPointers.delete(ev.pointerId);
    if (wasPinch) {
      // v203/v205: a pinch just ended — swallow the release (and the other
      // finger's later release) so a pinch never becomes a tap, a seek or
      // a UI toggle. The enlarged size STAYS (double-tap never resets it).
      if (gPointers.size < 2) gPinch = null;
      gStart = null;
      P.tapCount = 0; if (P.tapTimer) { clearTimeout(P.tapTimer); P.tapTimer = null; }
      return;
    }
    if (P.locked || !gStart) { gStart = null; return; }
    // v203: releasing a 2x hold only restores the speed — it must never
    // also toggle play/pause or fire a double-tap skip.
    if (gHoldActive) { endHold2x(); gStart = null; P.tapCount = 0; if (P.tapTimer) { clearTimeout(P.tapTimer); P.tapTimer = null; } return; }
    const dx = ev.clientX - gStart.x, dy = ev.clientY - gStart.y; gStart = null;
    const rect = g.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width;
    if (gSwiped) {
      P.tapCount = 0; if (P.tapTimer) { clearTimeout(P.tapTimer); P.tapTimer = null; }
      showControls(); // a swipe always brings the controls back
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 30) {
        if (x > 0.5) adjustVolume(-dy / 2); else adjustBrightness(-dy / 2);
      } else if (Math.abs(dx) > 40) { skipBy(dx > 0 ? 10 : -10); showGesture(dx > 0 ? '+10s' : '−10s'); }
      return;
    }
    // v205: a tap on the video toggles the whole UI (Vega clean look) —
    // tap NEVER toggles play/pause; play/pause is the center ▶/⏸ button
    // only. A tap while a menu is open just closes the menu.
    if (P.menuKind || !$('#playerMenu').hidden) { $('#playerMenu').hidden = true; P.menuKind = null; P.tapCount = 0; if (P.tapTimer) { clearTimeout(P.tapTimer); P.tapTimer = null; } return; }
    if ($('#playerWrap').classList.contains('hide-ctrl')) {
      showControls();
      // This tap may be the first half of a double-tap: wait the usual
      // window — a lone tap leaves the UI shown, a second tap seeks.
      P.tapCount = 1;
      if (P.tapTimer) clearTimeout(P.tapTimer);
      P.tapTimer = setTimeout(() => { P.tapCount = 0; P.tapTimer = null; }, 260);
      return;
    }
    P.tapCount++;
    if (P.tapTimer) clearTimeout(P.tapTimer);
    P.tapTimer = setTimeout(() => {
      if (P.tapCount === 1) { hideControls(true); P.uiTapHideAt = Date.now(); } // v207: stamp the tap-hide — the YT poller must not undo it on a state edge for 1.5s
      else if (P.tapCount >= 2) {
        // v205: double-tap seeks by half and NEVER changes the zoom —
        // after pinch-enlarging, the video stays enlarged no matter how
        // many times the user double-taps (user correction 2026-12-09).
        // The ONLY reset is the Fit button (cycle crop/fit/stretch).
        if (x < 0.35) { skipBy(-10); showGesture('−10s'); }
        else if (x > 0.65) { skipBy(10); showGesture('+10s'); }
        // center double-tap: nothing — play/pause is the center button only
      }
      P.tapCount = 0;
    }, 260);
  });
  // v201: any touch inside the player resets the auto-hide clock.
  $('#playerWrap').addEventListener('pointerdown', () => { if (!$('#playerModal').hidden && playerIsPlaying()) armAutoHide(); });
  document.addEventListener('keydown', ev => {
    if ($('#playerModal').hidden) return;
    if (playerIsPlaying()) armAutoHide(); // v201: any key resets the auto-hide clock
    if (ev.key === 'Escape') { if (document.fullscreenElement || document.webkitFullscreenElement) return; closeModal('playerModal'); }
    else if (P.locked) { /* v201: locked — only Back/Esc closes the player */ }
    else if (ev.key === ' ') { ev.preventDefault(); togglePlay(); }
    else if (ev.key === 'ArrowRight') skipBy(10);
    else if (ev.key === 'ArrowLeft') skipBy(-10);
    else if (ev.key === 'ArrowUp') { if (P.liveList) { ev.preventDefault(); switchLiveChannel(-1); } }
    else if (ev.key === 'ArrowDown') { if (P.liveList) { ev.preventDefault(); switchLiveChannel(1); } }
    else if (ev.key === 'f') toggleFullscreenLandscape();
  });
  // v201: rotation / window resize re-applies the fit.
  window.addEventListener('resize', () => { if (!$('#playerModal').hidden) applyFit(); });
}
/* ---------------- TMDb Discover (key in memory only, never saved) ---------------- */
function renderDiscoverState() {
  const box = $('#tmdbState');
  if (!S.tmdbKey) { box.textContent = t('tmdbNotConfigured'); box.className = 'notice warn'; $('#tmdbRow').textContent = ''; return; }
  box.textContent = t('discover') + ' · TMDb ● Connected';
  box.className = 'notice';
  loadTmdbTrending();
}
async function tmdbFetch(path) {
  return fetchJSON('https://api.themoviedb.org/3' + path + (path.includes('?') ? '&' : '?') + 'api_key=' + encodeURIComponent(S.tmdbKey) + '&language=' + encodeURIComponent(S.settings.lang), 10000);
}
async function loadTmdbTrending() {
  try {
    const data = await tmdbFetch('/trending/movie/week');
    S.tmdbTrending = (data.results || []).slice(0, 18).map(m => ({
      id: 'tmdb-' + m.id, tmdbId: m.id, name: m.title || m.name, kind: 'movie',
      genre: '', year: (m.release_date || '').slice(0, 4) ? parseInt((m.release_date || '').slice(0, 4), 10) : null,
      language: m.original_language || '', description: m.overview || '', rating: m.vote_average || null,
      videoUrl: '', poster: m.poster_path ? 'https://image.tmdb.org/t/p/w780' + m.poster_path : null,
      provider: 'tmdb-discover', providerName: 'TMDb Discover'
    }));
    const row = $('#tmdbRow'); row.textContent = '';
    for (const it of S.tmdbTrending) row.append(cardEl(it));
  } catch (e) { $('#tmdbState').textContent = t('loadError'); }
}
async function playTmdbTrailer(item) {
  try {
    const data = await tmdbFetch('/movie/' + item.tmdbId + '/videos');
    const v = (data.results || []).find(x => x.site === 'YouTube' && /trailer/i.test(x.type)) || (data.results || []).find(x => x.site === 'YouTube');
    if (!v) { toast(t('noResults')); return; }
    openPlayer(Object.assign({}, item, { youtubeId: v.key, name: item.name + ' — Trailer' }));
  } catch (e) { toast(t('loadError')); }
}
// TMDb items have no direct video: route their Play through the trailer lookup.
const _openPlayer = openPlayer;
openPlayer = async function (item, opts) {
  if (item && item.tmdbId && !item.videoUrl && !item.youtubeId) { playTmdbTrailer(item); return; }
  return _openPlayer(item, opts);
};

/* ---------------- Extensions: custom repos + JSON import ---------------- */
/* CloudStream-format repos ship plugins.json as a bare array and use
   `internalName` instead of `id`; Movieghar repos use { plugins: [...] }
   with `id`. Accept both, so any repo can be added. */
function normalizePluginList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.plugins)) return payload.plugins;
  return [];
}
function providerIdFor(p) {
  if (p.id) return String(p.id);
  const base = p.internalName || p.name || 'provider';
  return 'cs-' + String(base).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
async function addCustomRepo(url) {
  let canonicalUrl;
  try {
    const parsed = new URL(String(url || '').trim());
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) throw new Error('Use a valid HTTPS repository URL without embedded credentials.');
    parsed.hash = '';
    canonicalUrl = parsed.toString();
  } catch (error) {
    toast(t('importFail') + ' — ' + (error.message || 'Invalid repository URL'));
    return;
  }
  const existingRepo = S.customRepos.find(r => {
    try { const saved = new URL(r.url); saved.hash = ''; return saved.toString() === canonicalUrl; } catch (_) { return false; }
  });
  if (existingRepo) {
    existingRepo.enabled = true;
    for (const provider of S.providers) if (provider.repoUrl === existingRepo.url) provider.enabled = true;
    LS.set('repos', S.customRepos);
    saveProviderEnabled(); renderProviders(); renderRepoList(); renderAll();
    logSync('repo already added — enabled existing entry: ' + (existingRepo.name || canonicalUrl), 'info');
    toast('এই Repo আগে থেকেই যুক্ত আছে; পুনরায় ডুপ্লিকেট করা হয়নি।');
    return;
  }
  try {
    const repo = await fetchJSON(canonicalUrl, 10000);
    const listUrl = (repo.pluginLists || [])[0];
    if (typeof listUrl !== 'string') throw new Error('Repository pluginLists URL is missing.');
    const parsedListUrl = new URL(listUrl, canonicalUrl);
    if (parsedListUrl.protocol !== 'https:' || !parsedListUrl.hostname || parsedListUrl.username || parsedListUrl.password) throw new Error('Plugin list must use a valid HTTPS URL.');
    const safeListUrl = parsedListUrl.toString();
    if (!listUrl) throw new Error('no pluginLists');
    const plugins = await fetchJSON(safeListUrl, 10000);
    const list = normalizePluginList(plugins);
    if (!list.length) throw new Error('no plugins');
    const saved = LS.get('providerEnabled', {});
    let added = 0;
    for (const p of list) {
      // Ignore malformed entries and repeated providers from this same repo.
      if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
      const providerName = String(p.name || p.internalName || '').trim();
      if (!providerName) continue;
      const alreadyLoaded = S.providers.some(x =>
        x.repoUrl === canonicalUrl &&
        (x.name === providerName || (p.id && x.manifest && String(x.manifest.id || '') === String(p.id)))
      );
      if (alreadyLoaded) continue;
      // A repo may reuse a built-in or another repo's ID; keep every
      // provider by assigning a collision-free suffix within this session.
      let pid = providerIdFor(p);
      if (S.providers.some(x => x.id === pid)) { let n = 2; while (S.providers.some(x => x.id === pid + '@custom' + n)) n++; pid = pid + '@custom' + n; }
      const compatibility = window.MoviegharProviderAdapters.classify(p);
      const prov = { id: pid, name: providerName, type: p.type, cost: p.cost, status: p.status, enabled: saved[pid] !== false, health: !compatibility.supported ? 'incompatible' : p.requiresApiKey ? 'needs_key' : 'unknown', compatibility, description: p.description || '', source: 'custom', manifest: p, repoUrl: canonicalUrl };
      S.providers.push(prov);
      added++;
      loadProviderFeed(prov);
    }
    if (!added && !S.providers.some(x => x.repoUrl === canonicalUrl)) throw new Error('No valid new providers found in repository.');
    S.customRepos = S.customRepos.filter(r => r.url !== canonicalUrl);
    S.customRepos.push({ url: canonicalUrl, name: repo.name || canonicalUrl, enabled: true });
    LS.set('repos', S.customRepos);
    renderProviders(); renderRepoList(); renderSyncPill();
    logSync('repo added: ' + (repo.name || canonicalUrl) + ' — ' + added + ' providers', 'ok');
    toast(t('repoAdded'));
  } catch (e) { toast(t('importFail') + ' — ' + e.message); }
}
/* Load a provider's movie feed into the catalog (direct-mp4-feed providers). */
async function loadProviderFeed(provider) {
  const compatibility = window.MoviegharProviderAdapters.classify(provider.manifest || {});
  provider.compatibility = compatibility;
  // Only Movieghar-native direct-feed adapters may import catalogue entries.
  // CloudStream .cs3/Kotlin metadata is never treated as executable JavaScript.
  if (!compatibility.supported || compatibility.code !== 'direct-mp4-feed') {
    if (!compatibility.supported) provider.health = 'incompatible';
    return;
  }
  const feedUrl = provider.manifest && provider.manifest.adapter && provider.manifest.adapter.feedUrl;
  if (!feedUrl || !/^https:\/\//i.test(feedUrl)) return;
  try {
    const feed = await fetchJSON(feedUrl, 10000);
    const raw = Array.isArray(feed) ? feed : (feed.movies || feed.items || []);
    const eligible = raw.filter(isApprovedRepoFeedItem);
    const selected = eligible.slice(0, REPO_IMPORT_LIMIT);
    const items = selected.map((m, i) => feedItemToTitle(m, i, provider.id));
    if (!items.length) {
      logSync('repo feed held: ' + provider.name + ' — no entries passed year/license/720p/host checks', 'warn');
      return;
    }
    const previousCount = S.catalog.length;
    const merged = dedupe([...S.catalog, ...items]);
    const addedCount = merged.length - previousCount;
    S.catalog = merged;
    refreshLibrary();
    logSync('repo feed checked: ' + provider.name + ' — added ' + Math.max(0, addedCount) +
      ', duplicate/retained ' + Math.max(0, items.length - addedCount) +
      ' (eligible ' + eligible.length + ', rejected ' + (raw.length - eligible.length) +
      ', test cap ' + REPO_IMPORT_LIMIT + ')', 'ok');
  } catch (e) { logSync('feed failed: ' + provider.name + ' (' + e.message + ')', 'warn'); }
}
async function loadCustomRepos() {
  for (const r of S.customRepos) {
    try {
      const repo = await fetchJSON(r.url, 8000);
      const listUrl = (repo.pluginLists || [])[0];
      if (!listUrl) continue;
      const plugins = await fetchJSON(listUrl, 8000);
      const saved = LS.get('providerEnabled', {});
      for (const p of normalizePluginList(plugins)) {
        if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
        const providerName = String(p.name || p.internalName || '').trim();
        if (!providerName) continue;
        if (S.providers.some(x =>
          x.repoUrl === r.url &&
          (x.name === providerName || (p.id && x.manifest && String(x.manifest.id || '') === String(p.id)))
        )) continue;
        let pid = providerIdFor(p);
        if (S.providers.some(x => x.id === pid)) { let n = 2; while (S.providers.some(x => x.id === pid + '@custom' + n)) n++; pid = pid + '@custom' + n; }
        const compatibility = window.MoviegharProviderAdapters.classify(p);
        const prov = { id: pid, name: providerName, type: p.type, cost: p.cost, status: p.status, enabled: saved[pid] !== false && r.enabled !== false, health: !compatibility.supported ? 'incompatible' : p.requiresApiKey ? 'needs_key' : 'unknown', compatibility, description: p.description || '', source: 'custom', manifest: p, repoUrl: r.url };
        S.providers.push(prov);
        await loadProviderFeed(prov);
      }
    } catch (e) { logSync('custom repo failed: ' + r.url, 'warn'); }
  }
  renderProviders(); renderRepoList();
}
function removeCustomRepo(url) {
  S.customRepos = S.customRepos.filter(x => x.url !== url);
  const ids = S.providers.filter(p => p.repoUrl === url).map(p => p.id);
  S.providers = S.providers.filter(p => p.repoUrl !== url);
  // Keep already imported catalogue entries when a repository is removed.
  // providerEnabled() treats entries with no registered provider as visible,
  // so removing the adapter does not erase the user's previously imported titles.
  LS.set('repos', S.customRepos);
  saveProviderEnabled(); renderProviders(); refreshLibrary();
}
function renderRepoList() {
  const list = $('#repoList'); if (!list) return;
  list.textContent = '';
  for (const r of S.customRepos) {
    const row = h('div', { class: 'admin-item' });
    row.append(h('span', { text: (r.enabled === false ? '○ ' : '● ') + r.name + ' — ' + r.url }));
    const sw = h('input', { class: 'switch', type: 'checkbox', role: 'switch', 'aria-label': 'Enable ' + r.name });
    sw.checked = r.enabled !== false;
    sw.addEventListener('change', () => {
      r.enabled = sw.checked; LS.set('repos', S.customRepos);
      for (const p of S.providers) if (p.repoUrl === r.url) p.enabled = sw.checked;
      saveProviderEnabled(); renderProviders(); renderRepoList(); renderAll();
    });
    const edit = h('button', { class: 'btn ghost', type: 'button', text: 'Edit' });
    edit.addEventListener('click', () => {
      row.textContent = '';
      const inp = h('input', { type: 'url', value: r.url });
      const save = h('button', { class: 'btn primary', type: 'button', text: 'Save' });
      const cancel = h('button', { class: 'btn ghost', type: 'button', text: 'Cancel' });
      save.addEventListener('click', async () => {
        const nu = inp.value.trim();
        if (!nu || nu === r.url) { renderRepoList(); return; }
        removeCustomRepo(r.url);
        await addCustomRepo(nu);
        renderRepoList();
      });
      cancel.addEventListener('click', renderRepoList);
      row.append(inp, save, cancel);
      inp.focus();
    });
    const del = h('button', { class: 'btn danger oa-delete-btn', type: 'button', text: '🗑️ ডিলিট', 'aria-label': 'ডিলিট করুন: ' + it.name }); /* OWNER_DELETE_OBVIOUS_V409: big red labelled delete, was tiny ✕ owner could not find */
    del.addEventListener('click', () => { removeCustomRepo(r.url); renderRepoList(); toast(t('repoRemoved')); });
    row.append(sw, edit, del); list.append(row);
  }
}
function importJsonText(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) {
    // Not JSON — if a repo link was pasted here instead, add it as a repo,
    // so a repo can be added from either box.
    const m = String(text || '').match(/https?:\/\/[^\s"']+/i);
    if (m) { addCustomRepo(m[0].replace(/[),.]+$/, '')); return; }
    toast(t('importFail')); return;
  }
  const arr = Array.isArray(data) ? data : (data.movies || data.items || []);
  if (!Array.isArray(arr) || !arr.length) { toast(t('importFail')); return; }
  let added = 0;
  for (const m of arr.slice(0, 500)) {
    if (!m || typeof m.name !== 'string' || !m.name.trim()) continue;
    if (!m.videoUrl || !isAllowedVideoUrl(m.videoUrl)) continue;
    if (!isRealFilm(m)) continue;
    const item = {
      id: 'custom-' + Date.now() + '-' + added,
      name: m.name.slice(0, 200), kind: m.kind === 'series' ? 'series' : (m.kind === 'natok' ? 'natok' : (m.kind === 'other' ? 'other' : 'movie')),
      genre: String(m.genre || '').slice(0, 60), year: (m.year >= 1900 && m.year <= 2100) ? m.year : null,
      language: String(m.language || '').slice(0, 40), description: String(m.description || '').slice(0, 2000),
      rating: (typeof m.rating === 'number' && m.rating >= 0 && m.rating <= 10) ? m.rating : null,
      videoUrl: m.videoUrl, poster: m.poster && isAllowedImageUrl(m.poster) ? m.poster : null,
      provider: 'user-uploads', providerName: 'My Uploads — Own & Licensed Content', addedAt: Date.now()
    };
    if (typeof mgDupCheck === 'function' && mgDupCheck(item)) continue; /* STAGE5_IMPORTER_V472 same duplicate check */
    S.customTitles.push(item); added++;
  }
  LS.set('titles', S.customTitles);
  mgCloudSaveTitles(S.customTitles.slice(-added)).catch(error => toast('Cloud save failed: ' + (error.message || error)));
  refreshLibrary(); renderAll(); renderAdminTitles(); /* OWNER_ANY_SITE_LINK_V405: show on Home/Recently Added at once, no reload needed */
  if (typeof mgImportLogAdd === 'function') mgImportLogAdd('json', added, 0, []);
  toast(t('importOk') + ' — ' + added);
}

/* ---------------- Admin: PBKDF2 PIN ---------------- */
const WEAK_PINS = new Set(['1234', '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '123456', '000000', '1212', '1122', '4321', '12345', '0123']);
function isWeakPin(pin) {
  if (pin.length < 4) return true;
  if (WEAK_PINS.has(pin)) return true;
  if (/^(\d)\1+$/.test(pin)) return true;
  let asc = true, desc = true;
  for (let i = 1; i < pin.length; i++) { if (parseInt(pin[i], 10) !== parseInt(pin[i - 1], 10) + 1) asc = false; if (parseInt(pin[i], 10) !== parseInt(pin[i - 1], 10) - 1) desc = false; }
  return asc || desc;
}
function b64(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))); }
function unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
async function pbkdf2(pin, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return { salt: b64(salt), hash: b64(bits) };
}
function timingSafeEqual(x,y){if(x.length!==y.length)return false;let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0;}
function pinFails() { return LS.get('pinFails', { count: 0, lockUntil: 0 }); }
function adminSessionValid() { return (LS.get('adminSession', 0) || 0) > Date.now(); }
function setAdminSession() { LS.set('adminSession', Date.now() + 30 * 60 * 1000); }
function clearAdminSession() { LS.set('adminSession', 0); }
async function openAdmin() {
  showModal('adminModal');
  $('#adminPanel').hidden = true;
  $('#pinSetup').hidden = true;
  $('#pinUnlock').hidden = true;
  $('#supabaseAdminLogin').hidden = false;
  $('#adminAuthHint').textContent = '';
  try {
    if (await mgRequireAdmin()) {
      $('#supabaseAdminLogin').hidden = true;
      await showAdminPanel();
    }
  } catch (error) {
    $('#adminAuthHint').textContent = error.message || 'Admin যাচাই করা যায়নি।';
  }
}
async function showAdminPanel() {
  if (!(await mgRequireAdmin())) {
    $('#adminPanel').hidden = true;
    $('#supabaseAdminLogin').hidden = false;
    return;
  }
  if (window.__mg2faGate && !(await window.__mg2faGate())) { $('#adminPanel').hidden = true; return; }
  $('#pinSetup').hidden = true; $('#pinUnlock').hidden = true; $('#supabaseAdminLogin').hidden = true; $('#adminPanel').hidden = false;
  const cloudCount = await mgCloudLoadTitles();
  if (cloudCount >= 0) { refreshLibrary(); renderAll(); }
  renderAdminTitles(); renderRepoList(); renderProviders(); renderUploadList(); renderCustomChannels(); buildChannelForm();
  mgEnsureCloudTools();
  setAdminSession();
}
async function setupPin() {
  const a = $('#pinNew').value.trim(), b = $('#pinNew2').value.trim();
  if (a !== b) { toast(t('pinMismatch')); return; }
  if (!/^\d{4,12}$/.test(a) || isWeakPin(a)) { toast(t('pinWeak')); return; }
  const rec = await pbkdf2(a);
  LS.set('pin', rec);
  LS.set('pinFails', { count: 0, lockUntil: 0 });
  setAdminSession();
  toast(t('pinSet')); showAdminPanel();
}
async function unlockPin() {
  const fails = pinFails();
  if (fails.lockUntil > Date.now()) { $('#pinHint').textContent = t('lockedOut'); return; }
  const rec = LS.get('pin', null); if (!rec) return;
  const pin = $('#pinInput').value.trim();
  const chk = await pbkdf2(pin, rec.salt);
  if (timingSafeEqual(chk.hash, rec.hash)) {
    LS.set('pinFails', { count: 0, lockUntil: 0 });
    setAdminSession();
    $('#pinInput').value = '';
    toast(t('unlocked')); showAdminPanel();
  } else {
    $('#pinInput').value=''; const n = fails.count + 1;
    if (n >= 5) { LS.set('pinFails', { count: 0, lockUntil: Date.now() + 15 * 60 * 1000 }); $('#pinHint').textContent = t('lockedOut'); }
    else { LS.set('pinFails', { count: n, lockUntil: 0 }); $('#pinHint').textContent = t('pinWrong') + ' (' + (5 - n) + ' ' + t('retry') + ')'; }
    toast(t('pinWrong'));
  }
}

/* OWNER_ADD_ANYTHING_V338 (owner 2026-12-15: "আমি সব কিছু এড করতে
   পারো নিজের মতো করে" + "আমি যেখানে থেকে পারি আনবো").
   RULE: the OWNER may add anything himself through this Admin tool —
   any link he brings, from anywhere, through anyone. That is his
   decision and his responsibility. Muse and the free AI stay
   legal-only: they never preload piracy sources/links, never add
   unauthorized content, and never delete or hide ownerAdded titles.
   Nothing is preloaded here; the form starts empty. */
function mgOwnerExtractLink(raw) {
  let s = String(raw || '').trim().replace(/&amp;/gi, '&');
  if (!s) return '';
  const iframe = s.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i); /* OWNER_ANY_SITE_LINK_V405: pasted embed code */
  if (iframe) return iframe[1].trim();
  const urlInText = s.match(/https?:\/\/[^\s"'<>]+/i);
  if (urlInText) return urlInText[0].replace(/[),.]+$/, '');
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s; /* bare YouTube ID */
  if (/^(www\.|m\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s)) return 'https://' + s; /* bare link, no https:// */
  return s;
}
function mgOwnerParseLink(raw) {
  /* OWNER_ANY_SITE_LINK_V405 (owner 2026-12-17): copy a link from
     ANY site and add it. Known video sites become their official
     embed; direct files/HLS play natively; any other web page is
     accepted as a webpage embed (some sites block framing — the
     label + test button say so honestly). Owner lane only: Muse/
     free AI never preload anything here and stay legal-only. */
  const s = mgOwnerExtractLink(raw);
  if (!s) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) {
    return { type: 'youtube', youtubeId: s, videoUrl: '', embedUrl: '', sourceUrl: 'https://www.youtube.com/watch?v=' + s, poster: 'https://i.ytimg.com/vi/' + s + '/maxresdefault.jpg', label: '▶ YouTube ভিডিও' };
  }
  let u = null;
  try { u = new URL(s); } catch (e) { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, '');
  const path = u.pathname;
  const embed = (provider, embedUrl, label) => ({ type: 'embed', provider, youtubeId: '', videoUrl: '', embedUrl, sourceUrl: s, poster: '', label });
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    let id = u.searchParams.get('v') || '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
      const m = path.match(/\/(?:shorts|live|embed|v)\/([A-Za-z0-9_-]{11})/) || path.match(/^\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      id = m ? m[1] : '';
    }
    if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
      return { type: 'youtube', youtubeId: id, videoUrl: '', embedUrl: '', sourceUrl: s, poster: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', label: '▶ YouTube ভিডিও' };
    }
    const list = u.searchParams.get('list') || '';
    if (/^[A-Za-z0-9_-]{10,}$/.test(list)) return embed('youtube-playlist', 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(list) + '&autoplay=1&rel=0&playsinline=1', '▶ YouTube প্লেলিস্ট');
    return { type: 'unknown', youtubeId: '', videoUrl: '', embedUrl: '', sourceUrl: s, poster: '', label: '⚠ YouTube লিংক থেকে ভিডিও পাওয়া যায়নি — ভিডিওর লিংক দিন' };
  }
  if (host === 'archive.org' || host.endsWith('.archive.org')) {
    const dm = path.match(/\/(?:details|embed)\/([^/]+)/);
    const dl = path.match(/\/download\/([^/]+)\/(.+)/);
    if (dl) {
      const iaId = decodeURIComponent(dl[1]);
      return { type: 'file', youtubeId: '', videoUrl: s, embedUrl: '', sourceUrl: s, iaId, poster: 'https://archive.org/services/img/' + encodeURIComponent(iaId), label: '🎬 সরাসরি ভিডিও ফাইল (Archive.org)' };
    }
    if (dm) {
      const iaId = decodeURIComponent(dm[1]);
      return { type: 'archive', youtubeId: '', videoUrl: '', embedUrl: '', sourceUrl: s, iaId, poster: 'https://archive.org/services/img/' + encodeURIComponent(iaId), label: '🎬 Archive.org মুভি' };
    }
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = path.match(/(\d{6,})(?:\/([A-Za-z0-9]+))?\/?$/);
    if (m) {
      const h = u.searchParams.get('h') || (m[2] && !/^\d+$/.test(m[2]) ? m[2] : '');
      return embed('vimeo', 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1&title=0&byline=0' + (h ? '&h=' + encodeURIComponent(h) : ''), '▶ Vimeo ভিডিও');
    }
  }
  if (host === 'dailymotion.com' || host === 'dai.ly' || host === 'geo.dailymotion.com') {
    const m = path.match(/\/(?:video|embed\/video)\/([A-Za-z0-9]+)/) || (host === 'dai.ly' ? path.match(/^\/([A-Za-z0-9]+)/) : null);
    const id = (m && m[1]) || u.searchParams.get('video') || '';
    if (/^[A-Za-z0-9]{5,}$/.test(id)) return embed('dailymotion', 'https://www.dailymotion.com/embed/video/' + id + '?autoplay=1', '▶ Dailymotion ভিডিও');
  }
  if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com' || host === 'facebook.watch') {
    return embed('facebook', 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(s) + '&show_text=false&autoplay=true', '▶ Facebook ভিডিও');
  }
  if (host === 'instagram.com') {
    const m = path.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
    if (m) return embed('instagram', 'https://www.instagram.com/' + (m[1] === 'reels' ? 'reel' : m[1]) + '/' + m[2] + '/embed/', '▶ Instagram ভিডিও');
  }
  if (host === 'tiktok.com' || host === 'vm.tiktok.com' || host === 'vt.tiktok.com') {
    const m = path.match(/\/video\/(\d{10,})/) || path.match(/\/embed\/v2\/(\d{10,})/);
    if (m) return embed('tiktok', 'https://www.tiktok.com/embed/v2/' + m[1], '▶ TikTok ভিডিও');
    return embed('tiktok', s, '▶ TikTok লিংক — embed বন্ধ থাকলে টেস্টে দেখা যাবে');
  }
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const m = path.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/);
    const id = (m && m[1]) || u.searchParams.get('id') || '';
    if (/^[A-Za-z0-9_-]{10,}$/.test(id)) return embed('drive', 'https://drive.google.com/file/d/' + id + '/preview', '▶ Google Drive ভিডিও');
  }
  if (host === 'streamable.com') {
    const m = path.match(/\/(?:e\/)?([A-Za-z0-9]{4,})\/?$/);
    if (m) return embed('streamable', 'https://streamable.com/e/' + m[1] + '?autoplay=1', '▶ Streamable ভিডিও');
  }
  if (host === 'twitch.tv' || host === 'clips.twitch.tv' || host === 'player.twitch.tv') {
    const clip = path.match(/\/clip\/([A-Za-z0-9_-]+)/) || (host === 'clips.twitch.tv' ? path.match(/^\/([A-Za-z0-9_-]+)/) : null);
    if (clip && clip[1] !== 'embed') return embed('twitch', 'https://clips.twitch.tv/embed?clip=' + encodeURIComponent(clip[1]) + '&parent=__MG_PARENT__&autoplay=true', '▶ Twitch ক্লিপ');
    const vid = path.match(/\/videos\/(\d+)/);
    if (vid) return embed('twitch', 'https://player.twitch.tv/?video=' + vid[1] + '&parent=__MG_PARENT__&autoplay=true', '▶ Twitch ভিডিও');
    const ch = path.match(/^\/([A-Za-z0-9_]{3,})\/?$/);
    if (ch) return embed('twitch', 'https://player.twitch.tv/?channel=' + encodeURIComponent(ch[1]) + '&parent=__MG_PARENT__&autoplay=true', '▶ Twitch লাইভ');
  }
  if (host === 'ok.ru') {
    const m = path.match(/\/(?:video|videoembed)\/(\d+)/);
    if (m) return embed('okru', 'https://ok.ru/videoembed/' + m[1] + '?autoplay=1', '▶ OK.ru ভিডিও');
  }
  if (host === 'vk.com' || host === 'vkvideo.ru') {
    const m = path.match(/\/video(-?\d+)_(\d+)/);
    if (m) return embed('vk', 'https://vk.com/video_ext.php?oid=' + m[1] + '&id=' + m[2] + '&autoplay=1', '▶ VK ভিডিও');
  }
  if (host === 'bilibili.com' || host === 'player.bilibili.com') {
    const bv = path.match(/\/(BV[A-Za-z0-9]{8,})/) || [null, u.searchParams.get('bvid') || ''];
    if (bv[1]) return embed('bilibili', 'https://player.bilibili.com/player.html?bvid=' + encodeURIComponent(bv[1]) + '&autoplay=1', '▶ Bilibili ভিডিও');
    const av = path.match(/\/av(\d+)/);
    if (av) return embed('bilibili', 'https://player.bilibili.com/player.html?aid=' + av[1] + '&autoplay=1', '▶ Bilibili ভিডিও');
  }
  if (host === 'commons.wikimedia.org') {
    const m = path.match(/\/wiki\/File:(.+)$/);
    if (m) {
      const file = decodeURIComponent(m[1]);
      return { type: 'file', provider: 'wikimedia', youtubeId: '', videoUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file), embedUrl: '', sourceUrl: s, poster: '', label: '🎬 Wikimedia Commons ভিডিও' };
    }
  }
  const pt = path.match(/\/(?:videos\/embed|videos\/watch|w)\/([0-9a-fA-F-]{36}|[A-Za-z0-9_-]{20,})\/?$/); /* PeerTube instance (uuid/short-uuid only) */
  if (pt) return embed('peertube', u.origin + '/videos/embed/' + pt[1] + '?autoplay=1', '▶ PeerTube ভিডিও');
  if (/\.m3u8(\?|#|$)/i.test(s)) return { type: 'hls', youtubeId: '', videoUrl: s, embedUrl: '', sourceUrl: s, poster: '', label: '📡 HLS স্ট্রিম (.m3u8)' };
  if (/\.(mp4|webm|mov|ogv|mkv|m4v)(\?|#|$)/i.test(s)) return { type: 'file', youtubeId: '', videoUrl: s, embedUrl: '', sourceUrl: s, poster: '', label: '🎬 সরাসরি ভিডিও ফাইল' };
  return { type: 'webpage', provider: 'webpage', pageLink: true, youtubeId: '', videoUrl: '', embedUrl: s, sourceUrl: s, poster: '', label: '🌐 ওয়েবসাইটের পেজ লিংক — সেভ হবে; ভেতরে না চললে নিচের সোর্স খুলুন / ▶ লিংক টেস্ট করুন' }; /* OWNER_PAGE_LINK_V406 */
}
function mgOwnerNameFromLink(parsed, raw) {
  if (!parsed || parsed.type === 'youtube') return ''; /* OWNER_ADD_ANYTHING_V338: YT name comes from noembed, never 'Watch' */
  try {
    const u = new URL(mgOwnerExtractLink(raw)); /* OWNER_ANY_SITE_LINK_V405 */
    let last = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
    last = last.replace(/\.(mp4|webm|mov|ogv|mkv|m4v|m3u8|html?|php)$/i, '').replace(/[._-]+/g, ' ')
      .replace(/\b(720p|1080p|2160p|4k|hd|full movie|webrip|bluray|x264|x265|hevc)\b/gi, ' ')
      .replace(/\s+/g, ' ').trim();
    /* OWNER_PAGE_LINK_NAME_FIX_V407: token-like last segments (long gibberish
       words from download-page URLs) are NOT a movie name — fall through
       to the hostname label so the card is findable, and the owner can
       type the real name. Legit file names keep working. */
    const tokenLike = last.split(' ').some(w => w.length > 20) || (last.length > 60 && /[0-9]/.test(last));
    if (last && last.length > 2 && !tokenLike && !/^[a-z0-9]{8,}$/i.test(last)) return last.replace(/\b\w/g, c => c.toUpperCase());
  } catch (e) {}
  try { const u2 = new URL(mgOwnerExtractLink(raw)); if (parsed && parsed.pageLink) return 'ওয়েবসাইট লিংক — ' + u2.hostname.replace(/^www\./,''); } catch (e) {} /* OWNER_PAGE_LINK_V406: page link never blocked for missing name */
  return '';
}
/* OWNER_AUTOFILL_V359 (owner 2026-12-17: "আমি মুভি এড করলে বাদ বাকি
   ডিটেইলস তুমি এড করে দিবা অটোমেটিক, 4k ক্লিয়ার থাম্বনেইল পোস্টার
   অটোমেটেড এড হয়ে যাবে" + "শুধু মুভির নাম দিলেই সব ডিটেইলস").
   Link OR name alone -> name/year/language/genre/industry/country/
   cast/description + clearest poster auto-fill. Sources, verified
   only, never guessed: noembed title (explicit year/dub/genre words
   in the title itself), Wikipedia (exact title + film/year match),
   Archive.org metadata. Poster: YouTube maxresdefault 1280x720 is
   the clearest YouTube gives — true 4K posters do not exist there;
   we probe maxres->sd->hq and keep the largest that really exists
   (a missing size serves a 120x90 placeholder, rejected). Name-only
   adds use the Wikipedia poster when found. Owner-typed fields are
   never overwritten (only empty or previously auto-filled fields). */
function mgOwnerProbePoster(id) {
  return new Promise(resolve => {
    const sizes = ['maxresdefault', 'sddefault', 'hqdefault'];
    let i = 0;
    const tryNext = () => {
      if (i >= sizes.length) { resolve('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'); return; }
      const url = 'https://i.ytimg.com/vi/' + id + '/' + sizes[i++] + '.jpg';
      const img = new Image();
      const to = setTimeout(() => { img.onload = img.onerror = null; tryNext(); }, 6000);
      img.onload = () => { clearTimeout(to); if (img.naturalWidth > 120) resolve(url); else tryNext(); };
      img.onerror = () => { clearTimeout(to); tryNext(); };
      img.src = url;
    };
    tryNext();
  });
}
function mgOwnerTitleHints(title) {
  const t = String(title || '');
  const out = {};
  const ym = t.match(/\((19|20)\d{2}\)/) || t.match(/\b(19|20)\d{2}\b/);
  if (ym) { const y = parseInt(ym[0].replace(/[()]/g, ''), 10); if (y >= 1900 && y <= 2100) out.year = y; }
  if (/বাংলা\s*ডাব|bengali\s*dub|bangla\s*dub/i.test(t)) out.language = 'বাংলা ডাবড';
  else if (/হিন্দি\s*ডাব|hindi\s*dub/i.test(t)) out.language = 'হিন্দি ডাবড';
  else if (/উর্দু\s*ডাব|urdu\s*dub/i.test(t)) out.language = 'উর্দু ডাবড';
  const genres = ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 'Romance', 'Animation', 'Documentary', 'Adventure', 'Fantasy', 'Mystery', 'Crime', 'Family'];
  const found = genres.filter(g => new RegExp('\\b' + g + '\\b', 'i').test(t));
  if (found.length && /movie|film|মুভি/i.test(t)) out.genre = found.slice(0, 2).join(', ');
  if (/telefilm|টেলিফিল্ম/i.test(t)) { out.genre = 'Telefilm'; out.kind = 'natok'; }
  if (/natok|নাটক/i.test(t) && !/movie|film/i.test(t)) out.kind = 'natok';
  /* clean display name: drop year/dub/full-movie noise after separators */
  let name = t.split('|')[0].trim();
  name = name.replace(/\((19|20)\d{2}\)/g, ' ')
    .replace(/\b(new released|full movie|hindi dubbed|bengali dubbed|bangla dubbed|urdu dubbed|action movie|comedy movie|drama movie|thriller movie|horror movie|romantic movie|movie|film)\b/gi, ' ')
    .replace(/[-–—:]\s*$/, '').replace(/\s+/g, ' ').trim();
  if (name.length >= 2) out.cleanName = name.slice(0, 120);
  return out;
}
async function mgOwnerWikiMeta(name, year) {
  const clean = String(name || '').trim();
  if (clean.length < 2) return null;
  try {
    const q = clean + (year ? ' ' + year : '') + ' film';
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=' +
      encodeURIComponent(q) + '&gsrlimit=5&prop=extracts|pageimages&exintro=1&explaintext=1&exsentences=4&piprop=original|thumbnail&pithumbsize=1000';
    const d = await fetchJSON(url, 9000);
    const pages = Object.values((d && d.query && d.query.pages) || {});
    const normT = x => String(x || '').toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, ' ').trim();
    const target = normT(clean);
    let best = null;
    for (const pg of pages) {
      const pt = normT(String(pg.title || '').replace(/\([^)]*\)/g, ''));
      const ex = String(pg.extract || '');
      if (!/film|movie|television series|web series/i.test(ex)) continue;
      if (year && !ex.includes(String(year)) && !String(pg.title || '').includes(String(year))) continue;
      let score = (pt === target ? 3 : (pt.includes(target) || target.includes(pt) ? 2 : 0));
      if (/\((soundtrack|album|song|novel|book|disambiguation)\)/i.test(pg.title || '')) score = 0; /* OWNER_DETAILS_BACKFILL_V360: PK (film), not PK (soundtrack) */
      if (score && (!best || score > best.score)) best = { pg, score };
    }
    if (!best) return null;
    const pg = best.pg, ex = String(pg.extract || '').replace(/\s+/g, ' ').trim();
    const out = { description: ex.slice(0, 1200) };
    const ym = ex.match(/\bis an? ((?:19|20)\d{2})\b/) || String(pg.title || '').match(/\(((?:19|20)\d{2})/);
    if (ym) out.year = parseInt(ym[1], 10);
    const langM = ex.match(/\b(Hindi|Bengali|Urdu|Tamil|Telugu|Malayalam|Kannada|Marathi|Punjabi|English|Korean|Turkish|Japanese|Chinese)-language\b/i);
    const langMap = { hindi: 'হিন্দি', bengali: 'বাংলা', urdu: 'উর্দু', english: 'English' };
    if (langM) out.language = langMap[langM[1].toLowerCase()] || langM[1];
    const countryM = ex.match(/\bis an? (?:(?:19|20)\d{2} )?(Indian|Bangladeshi|American|British|Pakistani|South Korean|Turkish|Japanese|Chinese|French|Spanish)\b/i);
    const countryMap = { indian: 'ভারত', bangladeshi: 'বাংলাদেশ', american: 'আমেরিকা', british: 'ব্রিটেন', pakistani: 'পাকিস্তান', 'south korean': 'দক্ষিণ কোরিয়া', turkish: 'তুরস্ক', japanese: 'জাপান', chinese: 'চীন', french: 'ফ্রান্স', spanish: 'স্পেন' };
    if (countryM) out.country = countryMap[countryM[1].toLowerCase()] || countryM[1];
    if (out.country === 'বাংলাদেশ') out.industry = 'ঢালিউড';
    else if (out.language === 'হিন্দি' && out.country === 'ভারত') out.industry = 'বলিউড';
    else if (out.country === 'আমেরিকা') out.industry = 'হলিউড';
    const genreWords = ['action', 'comedy', 'drama', 'thriller', 'horror', 'romance', 'romantic', 'animation', 'animated', 'documentary', 'adventure', 'fantasy', 'mystery', 'crime', 'family', 'science fiction', 'war', 'western', 'musical', 'biographical'];
    const lead = ex.slice(0, 220).toLowerCase().replace(/-/g, ' ');
    const gs = genreWords.filter(g => lead.includes(g)).map(g => g === 'animated' ? 'Animation' : g === 'romantic' ? 'Romance' : g === 'science fiction' ? 'Sci-Fi' : g.replace(/\b\w/g, c => c.toUpperCase()));
    if (gs.length) out.genre = [...new Set(gs)].slice(0, 2).join(', ');
    const castM = ex.match(/starring ([^.]+)\./i) || ex.match(/stars ([^.]+)\./i);
    if (castM) {
      const cast = castM[1].replace(/^an ensemble cast of /i, '').replace(/\([^)]*\)/g, '').replace(/\band\b/g, ',').split(',').map(x => x.trim()).filter(x => x && x.length < 60 && !/directed|produced/i.test(x)).slice(0, 6);
      if (cast.length) out.cast = cast;
    }
    const img = (pg.original && pg.original.source) || (pg.thumbnail && pg.thumbnail.source) || '';
    if (img && isAllowedImageUrl(img)) out.poster = img;
    return out;
  } catch (e) { return null; }
}
async function mgOwnerFetchMeta(parsed) {
  const out = { name: '', poster: parsed.poster || '', year: null };
  try {
    if (parsed.type === 'youtube') {
      const [d, poster] = await Promise.all([
        fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + parsed.youtubeId)).then(r => r.json()).catch(() => null),
        mgOwnerProbePoster(parsed.youtubeId)
      ]);
      if (poster) out.poster = poster;
      if (d && d.title) {
        out.rawTitle = String(d.title).slice(0, 200);
        const hints = mgOwnerTitleHints(out.rawTitle);
        Object.assign(out, hints);
        out.name = hints.cleanName || out.rawTitle;
        const wiki = await mgOwnerWikiMeta(out.name, out.year);
        if (wiki) {
          for (const k of ['year', 'genre', 'country', 'industry', 'cast', 'description']) if (wiki[k] && !out[k]) out[k] = wiki[k];
          if (wiki.language && !/ডাবড/.test(out.language || '')) out.language = wiki.language;
          /* YouTube maxres stays primary (clearest, 1280x720); wiki poster only if YT thumb is small */
          if (wiki.poster && !/maxresdefault|sddefault/.test(out.poster || '')) out.poster = wiki.poster;
        }
      }
    } else if (parsed.iaId) {
      const d = await fetchJSON('https://archive.org/metadata/' + encodeURIComponent(parsed.iaId), 9000);
      const md = (d && d.metadata) || {};
      if (md.title) out.name = String(Array.isArray(md.title) ? md.title[0] : md.title).slice(0, 200);
      const y = parseInt(String(md.year || md.date || '').slice(0, 4), 10);
      if (y >= 1900 && y <= 2100) out.year = y;
      if (md.description) out.description = String(Array.isArray(md.description) ? md.description[0] : md.description).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1200);
      const subj = Array.isArray(md.subject) ? md.subject.join(', ') : String(md.subject || '');
      const g = ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 'Romance', 'Animation', 'Documentary'].find(x => new RegExp('\\b' + x + '\\b', 'i').test(subj));
      if (g) out.genre = g;
      const wiki = out.name ? await mgOwnerWikiMeta(out.name, out.year) : null;
      if (wiki) for (const k of ['year', 'genre', 'language', 'country', 'industry', 'cast', 'description']) if (wiki[k] && !out[k]) out[k] = wiki[k];
    } else {
      /* OWNER_ANY_SITE_LINK_V405: any-site links auto-fill too —
         noembed title/thumbnail where the site offers it (Vimeo,
         Dailymotion, Facebook…), Wikimedia Commons API for file
         pages, then Wikipedia details by the cleaned name. */
      const src = parsed.sourceUrl || parsed.embedUrl || parsed.videoUrl || '';
      if (parsed.provider === 'wikimedia' && src) {
        try {
          const file = decodeURIComponent(new URL(src).pathname.split('/wiki/')[1] || '');
          const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1280&titles=' + encodeURIComponent(file);
          const d = await fetchJSON(api, 9000);
          const pg = d && d.query && d.query.pages ? Object.values(d.query.pages)[0] : null;
          const ii = pg && pg.imageinfo && pg.imageinfo[0];
          if (ii) { if (ii.thumburl) out.poster = ii.thumburl; out.name = file.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim(); }
        } catch (e) {}
      }
      if (src && parsed.type === 'embed') {
        const d = await fetch('https://noembed.com/embed?url=' + encodeURIComponent(src)).then(r => r.json()).catch(() => null);
        if (d && d.title && !d.error) {
          out.rawTitle = String(d.title).slice(0, 200);
          const hints = mgOwnerTitleHints(out.rawTitle);
          Object.assign(out, hints);
          out.name = hints.cleanName || out.rawTitle;
          if (d.thumbnail_url && isAllowedImageUrl(d.thumbnail_url)) out.poster = d.thumbnail_url;
          if (d.author_name && !out.description) out.description = '';
        }
      }
      if (!out.name) out.name = mgOwnerNameFromLink(parsed, src);
      if (out.name) {
        const wiki = await mgOwnerWikiMeta(out.name, out.year);
        if (wiki) {
          for (const k of ['year', 'genre', 'country', 'industry', 'cast', 'description']) if (wiki[k] && !out[k]) out[k] = wiki[k];
          if (wiki.language && !/ডাবড/.test(out.language || '')) out.language = wiki.language;
          if (wiki.poster && !out.poster) out.poster = wiki.poster;
        }
      }
    }
  } catch (e) { /* auto-fill never blocks the owner */ }
  return out;
}
function mgOwnerSetAuto(sel, value) {
  const el = $(sel); if (!el || value == null || value === '') return false;
  if (el.value.trim() && el.dataset.oaAuto !== '1') return false; /* never overwrite owner-typed */
  el.value = Array.isArray(value) ? value.join(', ') : value;
  el.dataset.oaAuto = '1';
  return true;
}
function mgOwnerApplyMeta(meta) {
  if (!meta) return 0;
  let n = 0;
  if (mgOwnerSetAuto('#tfName', meta.name)) n++;
  if (mgOwnerSetAuto('#tfYear', meta.year)) n++;
  if (mgOwnerSetAuto('#tfLang', meta.language)) n++;
  if (mgOwnerSetAuto('#tfGenre', meta.genre)) n++;
  if (mgOwnerSetAuto('#tfIndustry', meta.industry)) n++;
  if (mgOwnerSetAuto('#tfCountry', meta.country)) n++;
  if (mgOwnerSetAuto('#tfCast', meta.cast)) n++;
  if (mgOwnerSetAuto('#tfDesc', meta.description)) n++;
  if (meta.kind && $('#tfKind') && $('#tfKind').dataset.oaAuto !== 'owner') { $('#tfKind').value = meta.kind; }
  if (meta.poster) {
    window.__oaAutoPoster = meta.poster;
    const img = $('#oaPosterPreview');
    if (img && !$('#tfPoster').value.trim()) { $('#oaPreview').hidden = false; img.style.display = ''; img.src = meta.poster; }
    const pEl = $('#tfPoster');
    if (pEl && !pEl.value.trim()) pEl.placeholder = 'সবচেয়ে ক্লিয়ার পোস্টার নিজে এসেছে ✓ (YouTube সর্বোচ্চ 1280×720)';
  }
  return n;
}
/* Name alone: typing just the movie name auto-fills every detail +
   poster from Wikipedia (verified match only). A playable link is
   still needed to watch — details fill either way. */
let mgOwnerNameSeq = 0;
async function mgOwnerNameAutoFill() {
  const nameEl = $('#tfName'); if (!nameEl) return;
  const name = nameEl.value.trim();
  if (name.length < 3) return;
  const seq = ++mgOwnerNameSeq;
  const year = parseInt($('#tfYear').value, 10) || null;
  const wiki = await mgOwnerWikiMeta(name, year);
  if (seq !== mgOwnerNameSeq || !wiki) return;
  const filled = mgOwnerApplyMeta(Object.assign({}, wiki, { name: '' }));
  const msg = $('#oaMsg');
  if (filled && msg) msg.textContent = '✅ নাম থেকে ডিটেইলস + পোস্টার নিজে বসে গেছে — এখন শুধু ভিডিও লিংকটা দিলেই যোগ হবে।';
}
let mgOwnerAutoSeq = 0;
async function mgOwnerAutoFill() {
  const linkEl = $('#tfVideo'); if (!linkEl) return null;
  const raw = linkEl.value.trim();
  const box = $('#oaPreview'), msg = $('#oaMsg');
  const parsed = mgOwnerParseLink(raw);
  if (!parsed) { if (box) box.hidden = true; return null; }
  const seq = ++mgOwnerAutoSeq;
  if (box) box.hidden = false;
  $('#oaDetect').textContent = parsed.label;
  $('#oaDetectTitle').textContent = $('#tfName').value.trim() || 'নাম খুঁজছি…';
  const poster = $('#tfPoster').value.trim() || parsed.poster;
  const img = $('#oaPosterPreview');
  if (img) { img.style.display = poster ? '' : 'none'; if (poster) img.src = poster; }
  const meta = await mgOwnerFetchMeta(parsed);
  if (seq !== mgOwnerAutoSeq) return parsed;
  if (!meta.name) meta.name = mgOwnerNameFromLink(parsed, raw);
  mgOwnerApplyMeta(meta); /* OWNER_AUTOFILL_V359: every detail + clearest poster */
  $('#oaDetectTitle').textContent = $('#tfName').value.trim() || 'নামটা নিজে লিখুন';
  const p2 = $('#tfPoster').value.trim() || meta.poster || parsed.poster;
  if (img && p2) { img.style.display = ''; img.src = p2; }
  const srcBtn = $('#oaSourceBtn'); if (srcBtn) { srcBtn.hidden = !parsed.sourceUrl; srcBtn.onclick = () => window.open(parsed.sourceUrl, '_blank', 'noopener'); } /* OWNER_PAGE_LINK_V406 */
  if (msg && parsed.type === 'unknown') msg.textContent = parsed.label;
  else if (msg && parsed.pageLink) msg.textContent = '🌐 এটা ওয়েবসাইটের পেজ লিংক (সরাসরি ভিডিও ফাইল নয়) — তবু সেভ হবে ও সাইটে দেখাবে। ভেতরে না চললে “সোর্স খুলুন” চাপলেই ওই পেজ খুলবে। নাম না থাকলে নিজে বসে যাবে।';
  else if (msg) msg.textContent = '✅ ডিটেইলস + সবচেয়ে ক্লিয়ার পোস্টার নিজে বসে গেছে — নিচের সবুজ বোতাম চাপলেই যোগ হবে।';
  return parsed;
}
function mgOwnerEpisodes(text) {
  const eps = [];
  for (const line of String(text || '').split(/\n+/)) {
    const t = line.trim(); if (!t) continue;
    let title = '', link = t;
    const bar = t.indexOf('|');
    if (bar > 0) { title = t.slice(0, bar).trim(); link = t.slice(bar + 1).trim(); }
    const p = mgOwnerParseLink(link);
    if (!p || p.type === 'unknown') continue;
    eps.push({ title: title || ('Episode ' + (eps.length + 1)), youtubeId: p.youtubeId || '', videoUrl: p.videoUrl || '', embedUrl: p.embedUrl || '', sourceUrl: p.sourceUrl || '', pageLink: !!p.pageLink, linkType: p.type || '', poster: p.poster || '' }); /* OWNER_PAGE_LINK_V406 */
  }
  return eps;
}
function mgOwnerBuildItem(parsed, eps) {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  const cartoon = $('#tfCartoon') && $('#tfCartoon').checked;
  const rating = parseFloat($('#tfRating').value);
  const item = {
    id: window.__oaEditId || ('owner-' + Date.now()),
    name: $('#tfName').value.trim().slice(0, 200),
    kind: $('#tfKind').value,
    genre: cartoon ? 'Animation' : $('#tfGenre').value.trim().slice(0, 60),
    year: parseInt($('#tfYear').value, 10) || null,
    language: $('#tfLang').value.trim().slice(0, 40),
    industry: $('#tfIndustry').value.trim().slice(0, 40),
    country: $('#tfCountry').value.trim().slice(0, 40),
    cast: $('#tfCast').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 10),
    description: $('#tfDesc').value.trim().slice(0, 2000),
    rating: (rating > 0 && rating <= 10) ? rating : null,
    adult: !!($('#tfAdult') && $('#tfAdult').checked),
    aRated: !!($('#tfARated') && $('#tfARated').checked),
    youtubeId: parsed.youtubeId || (eps[0] && eps[0].youtubeId) || '',
    videoUrl: parsed.videoUrl || (eps[0] && eps[0].videoUrl) || '',
    embedUrl: parsed.embedUrl || (eps[0] && eps[0].embedUrl) || '', /* OWNER_ANY_SITE_LINK_V405 */
    sourceUrl: parsed.sourceUrl || (eps[0] && eps[0].sourceUrl) || '',
    pageLink: !!(parsed.pageLink || (eps[0] && eps[0].pageLink)), linkType: parsed.type || (eps[0] && eps[0].linkType) || '', /* OWNER_PAGE_LINK_V406 */
    iaId: parsed.iaId || '',
    poster: $('#tfPoster').value.trim() || window.__oaAutoPoster || parsed.poster || (eps[0] && eps[0].poster) || null, /* OWNER_AUTOFILL_V359 */
    episodes: eps.length ? eps : undefined,
    totalEpisodes: eps.length || null,
    custom: true, ownerAdded: true,
    provider: 'owner-added', providerName: 'মালিকের যোগ করা',
    addedAt: Date.now(), addedDate: today
  };
  if (item.poster && !isAllowedImageUrl(item.poster)) item.poster = parsed.poster || null;
  return item;
}

/* DUPLICATE_WARNING_V409: warn before adding a movie that already exists;
   different dub versions (বাংলা/হিন্দি/উর্দু ডাবড) both allowed. */
function mgDupNormName(s) {
  return String(s || '').toLowerCase()
    .replace(/bengali|bangla|hindi|urdu|dubbed|dub|বাংলা|হিন্দি|উর্দু|ডাবড|ডাব/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}
function mgDupLangKey(it) {
  const l = String((it && it.language) || '').toLowerCase() + ' ' + String((it && it.name) || '').toLowerCase();
  const dub = /dub|ডাব/.test(l);
  if (/বাংলা|bengali|bangla/.test(l)) return dub ? 'bn-dub' : 'bn';
  if (/হিন্দি|hindi/.test(l)) return dub ? 'hi-dub' : 'hi';
  if (/উর্দু|urdu/.test(l)) return dub ? 'ur-dub' : 'ur';
  if (/english|ইংরেজি/.test(l)) return 'en';
  return '';
}
function mgDupCheck(item, extra) {
  const pool = [...(S.library || []), ...(S.customTitles || []), ...(extra || [])];
  const name = mgDupNormName(item.name);
  for (const x of pool) {
    if (!x || (item.id && x.id === item.id)) continue;
    const sameLink = (item.youtubeId && x.youtubeId === item.youtubeId) ||
      (item.videoUrl && x.videoUrl === item.videoUrl) ||
      (item.embedUrl && x.embedUrl === item.embedUrl) ||
      (item.sourceUrl && x.sourceUrl === item.sourceUrl);
    if (sameLink) return x;
    if (!name || mgDupNormName(x.name) !== name) continue;
    if (item.year && x.year && Number(item.year) !== Number(x.year)) continue;
    const a = mgDupLangKey(item), b = mgDupLangKey(x);
    if (a && b && a !== b) continue; /* different dub/language version: both allowed */
    return x;
  }
  return null;
}
function mgDupConfirm(item, dup) {
  return confirm('⚠️ এই মুভি আগে থেকেই এড আছে: ' + dup.name +
    (dup.year ? ' (' + dup.year + (dup.language ? ', ' + dup.language : '') + ')' : (dup.language ? ' (' + dup.language + ')' : '')) +
    '\n\nতবুও আবার যোগ করবেন?');
}

/* STAGE5_IMPORTER_V472: one shared duplicate check for every lane
   (manual owner-add, any-AI import, bulk, JSON) + import history /
   error log + review queue. Owner settlement unchanged: owner items
   are never deleted/hidden by this; suspect items wait in review,
   owner decides. Muse/free-AI lane stays legal-only, separate. */
function mgImportLogAdd(lane, added, dup, errors) {
  try {
    const log = LS.get('mgImportLog', []);
    log.unshift({ t: new Date().toISOString(), lane, added, dup,
      errors: (errors || []).slice(0, 10).map(e => String(e).slice(0, 160)) });
    LS.set('mgImportLog', log.slice(0, 50));
  } catch (e) {}
  mgRenderImportLog();
}
function mgReviewQueueAdd(lane, items, reason) {
  if (!items || !items.length) return;
  try {
    const q = LS.get('mgReviewQueue', []);
    for (const it of items.slice(0, 50)) q.unshift({ t: new Date().toISOString(),
      lane, reason, name: String(it.name || '').slice(0, 120),
      year: it.year || null, kind: it.kind || '',
      link: String(it.sourceUrl || it.videoUrl || it.embedUrl || (it.youtubeId ? 'https://youtu.be/' + it.youtubeId : '')).slice(0, 300) });
    LS.set('mgReviewQueue', q.slice(0, 100));
  } catch (e) {}
}
function mgImportSuspect(it) {
  const why = [];
  if (!it.name || it.name === 'নাম ছাড়া') why.push('নাম নেই');
  if (!it.year) why.push('বছর নেই');
  if (!it.youtubeId && !it.videoUrl && !it.embedUrl && !it.iaId) why.push('চালানোর লিংক নেই');
  return why;
}
function mgRenderImportLog() {
  const box = document.getElementById('mgImportLogBox');
  if (!box) return;
  const log = LS.get('mgImportLog', []), q = LS.get('mgReviewQueue', []);
  box.textContent = '';
  const mk = (txt) => { const d = document.createElement('p'); d.className = 'hint'; d.textContent = txt; box.append(d); };
  mk('🕘 Import history (শেষ ' + Math.min(log.length, 10) + 'টা):');
  if (!log.length) mk('এখনো কোনো import হয়নি।');
  for (const e of log.slice(0, 10)) mk('• ' + String(e.t).slice(0, 16).replace('T', ' ') + ' [' + e.lane + '] যোগ ' + e.added + ', duplicate বাদ ' + e.dup + ((e.errors || []).length ? ', ভুল: ' + e.errors.slice(0, 2).join(' · ') : ''));
  mk('🔎 Review queue (' + q.length + 'টা সন্দেহজনক — auto যোগ হয়নি, আপনি দেখে সিদ্ধান্ত নিন):');
  for (const r of q.slice(0, 10)) mk('• ' + r.name + (r.year ? ' (' + r.year + ')' : '') + ' — ' + r.reason);
  if (q.length) {
    const b = document.createElement('button'); b.className = 'btn ghost'; b.type = 'button';
    b.textContent = 'Review queue খালি করুন';
    b.addEventListener('click', () => { LS.set('mgReviewQueue', []); mgRenderImportLog(); });
    box.append(b);
  }
}

async function mgOwnerSaveItem(item) {
  const dup = mgDupCheck(item); /* DUPLICATE_WARNING_V409: feed + owner-added, dub exception */
  if (dup && !window.__oaEditId && !mgDupConfirm(item, dup)) return { dup };
  const ix = S.customTitles.findIndex(x => x.id === item.id);
  if (ix >= 0) S.customTitles[ix] = item; else S.customTitles.unshift(item);
  LS.set('titles', S.customTitles);
  refreshLibrary(); renderAll(); renderAdminTitles(); /* OWNER_ANY_SITE_LINK_V405: show on Home/Recently Added at once, no reload needed */
  let cloud = true;
  try { await mgCloudSaveTitles([item]); } catch (e) { cloud = false; }
  mgImportLogAdd('manual', 1, 0, cloud ? [] : ['cloud save হয়নি']); /* STAGE5_IMPORTER_V472 */
  return { cloud };
}
function mgOwnerResetForm() {
  window.__oaEditId = null;
  const f = $('#titleForm'); if (f) f.reset();
  const box = $('#oaPreview'); if (box) box.hidden = true;
  const btn = $('#tfSubmitBtn'); if (btn) btn.textContent = '➕ সাইটে যোগ করুন';
  const cancel = $('#tfCancelEditBtn'); if (cancel) cancel.hidden = true;
}
function mgOwnerEditItem(it) {
  window.__oaEditId = it.id;
  $('#tfVideo').value = it.sourceUrl || (it.youtubeId ? ('https://www.youtube.com/watch?v=' + it.youtubeId) : (it.videoUrl || it.embedUrl || (it.iaId ? 'https://archive.org/details/' + it.iaId : ''))); /* OWNER_ANY_SITE_LINK_V405 */
  $('#tfName').value = it.name || ''; $('#tfKind').value = it.kind || 'movie';
  $('#tfYear').value = it.year || ''; $('#tfPoster').value = (it.poster && !/^data:/.test(it.poster)) ? it.poster : '';
  $('#tfLang').value = it.language || ''; $('#tfGenre').value = it.genre || '';
  $('#tfIndustry').value = it.industry || ''; $('#tfCountry').value = it.country || '';
  $('#tfCast').value = (it.cast || []).join(', '); $('#tfRating').value = it.rating || '';
  $('#tfAdult').checked = !!it.adult; $('#tfARated').checked = !!it.aRated;
  $('#tfCartoon').checked = it.genre === 'Animation';
  $('#tfDesc').value = it.description || '';
  $('#tfEpisodes').value = (it.episodes || []).map(ep => ep.title + ' | ' + (ep.sourceUrl || (ep.youtubeId ? 'https://www.youtube.com/watch?v=' + ep.youtubeId : (ep.videoUrl || ep.embedUrl || '')))).join('\n'); /* OWNER_ANY_SITE_LINK_V405 */
  $('#tfSubmitBtn').textContent = '💾 বদল সেভ করুন';
  $('#tfCancelEditBtn').hidden = false;
  mgOwnerAutoFill();
  $('#titleForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* AI_IMPORT_V339 (owner 2026-12-15: "আমি অন্য এআই কে যা এড করতে
   বলবো সে তাই করবে এমন আপডেট করো"). The owner asks ANY other AI
   for titles, copies its JSON/list answer, pastes it here, previews,
   and adds. Format spec: docs/AI_IMPORT_GUIDE.md. Same rule as
   OWNER_ADD_ANYTHING_V338: what the owner imports is his decision;
   Muse/free AI never preload anything into this box and stay
   legal-only themselves. Imported items: custom+ownerAdded.
   OWNER_ANY_AI_RULE_V340 (owner 2026-12-15: "তোমার ফ্রি এআই কিন্তু
   আমি অন্য কোন এআই দিয়ে আনতে পারবো" + unofficial = his decision):
   official or unofficial, whatever the OWNER brings himself or
   through ANY other AI of his choice (not Muse's free AI) is
   entirely his decision; Muse/free AI never delete or hide it.
   Muse and its free AI themselves stay legal-only and preload
   nothing into the owner tools.
   CHATGPT_ANY_AI_V346 (owner 2026-12-16): ChatGPT named explicitly
   alongside ANY other AI. Two isolated lanes, never mixed:
   (1) Muse/free-AI lane = legal-only hunting, own gates;
   (2) owner lane = whatever the owner brings himself or through
   ChatGPT/any AI via this box, saved ownerAdded, never deleted,
   hidden or rewritten by Muse/free AI. Duplicates are skipped
   at import so the lanes cannot collide or break the feed. */
const MG_AI_IMPORT_PROMPT = [
  'তুমি ChatGPT বা যেকোনো AI — আমার মুভিঘর সাইটের জন্য মুভি/সিরিজ/নাটকের লিস্ট দাও। আমি যা চাইবো, ঠিক সেগুলোই দাও।',
  'শুধু নিচের JSON ফরম্যাটে উত্তর দাও — আগে-পরে কোনো ব্যাখ্যা, ভূমিকা বা markdown লেখা নয়, শুধু JSON array:',
  '[',
  '  {',
  '    "name": "মুভির নাম",',
  '    "link": "https://www.youtube.com/watch?v=VIDEO_ID",',
  '    "kind": "movie",',
  '    "year": 2025,',
  '    "language": "বাংলা ডাবড",',
  '    "genre": "Action",',
  '    "industry": "ঢালিউড",',
  '    "country": "বাংলাদেশ",',
  '    "poster": "https://…/poster.jpg",',
  '    "rating": 7.5,',
  '    "cast": ["নায়কের নাম"],',
  '    "adult": false,',
  '    "aRated": false,',
  '    "description": "দুই লাইনে গল্প",',
  '    "episodes": [{ "title": "Episode 1", "link": "https://…" }]',
  '  }',
  ']',
  'নিয়ম:',
  '- kind: movie / series / natok (টেলিফিল্ম হলে natok, কার্টুন হলে genre: Animation)',
  '- link: যেকোনো সাইটের চলবে এমন লিংক — YouTube, Facebook, Vimeo, Dailymotion, Instagram, TikTok, Google Drive, Twitch, Streamable, PeerTube, Archive.org, MP4/WebM ফাইল বা HLS (.m3u8)।', /* OWNER_ANY_SITE_LINK_V405 */
  '- সিরিজ হলে episodes-এ সব পর্বের লিংক দাও, একটা পর্ব দিয়ে রেখে দিও না।',
  '- 18+ হলে "adult": true দাও।',
  '- যা জানো না তা বাদ দাও, বানিয়ে দিও না — ভুয়া/অনুমান করা লিংক দিও না। name আর link অবশ্যই লাগবে।',
  '- একবারে সর্বোচ্চ ৫০০টা। একই টাইটেল দুইবার দিও না।',
  '- A-rated হলে "aRated": true, কার্টুন/অ্যানিমে হলে genre: "Animation" দাও।'
].join('\n');
function mgAiPick(o, keys) {
  for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
  return '';
}
function mgAiBool(v) { return v === true || v === 1 || /^(true|yes|1|হ্যাঁ)$/i.test(String(v || '').trim()); }
function mgAiKind(rawKind, genre) {
  const k = String(rawKind || '').trim().toLowerCase();
  if (/series|web|tv|serial|সিরিজ/.test(k)) return 'series';
  if (/natok|telefilm|নাটক|টেলিফিল্ম/.test(k)) return 'natok';
  if (/other|অন্য/.test(k)) return 'other';
  return 'movie';
}
function mgAiEpisodes(raw) {
  if (!raw) return [];
  if (typeof raw === 'string') return mgOwnerEpisodes(raw);
  if (!Array.isArray(raw)) return [];
  const eps = [];
  for (const e of raw.slice(0, 2000)) {
    if (typeof e === 'string') {
      const p = mgOwnerParseLink(e);
      if (p && p.type !== 'unknown') eps.push({ title: 'Episode ' + (eps.length + 1), youtubeId: p.youtubeId || '', videoUrl: p.videoUrl || '', embedUrl: p.embedUrl || '', sourceUrl: p.sourceUrl || '', pageLink: !!p.pageLink, linkType: p.type || '', poster: p.poster || '' }); /* OWNER_PAGE_LINK_V406 */
    } else if (e && typeof e === 'object') {
      const link = String(mgAiPick(e, ['link', 'url', 'video', 'videoUrl', 'video_url', 'youtube', 'href']) || '');
      const yt = String(mgAiPick(e, ['youtubeId', 'youtube_id', 'ytId']) || '');
      const p = mgOwnerParseLink(/^[A-Za-z0-9_-]{11}$/.test(yt) ? yt : link);
      if (p && p.type !== 'unknown') eps.push({ title: String(mgAiPick(e, ['title', 'name']) || ('Episode ' + (eps.length + 1))).slice(0, 200), youtubeId: p.youtubeId || '', videoUrl: p.videoUrl || '', embedUrl: p.embedUrl || '', sourceUrl: p.sourceUrl || '', pageLink: !!p.pageLink, linkType: p.type || '', poster: p.poster || '' }); /* OWNER_PAGE_LINK_V406 */
    }
  }
  return eps;
}
function mgAiNormalize(raw, idx) {
  if (typeof raw === 'string') raw = { link: raw };
  if (!raw || typeof raw !== 'object') return { error: 'খালি/ভুল এন্ট্রি' };
  const yt = String(mgAiPick(raw, ['youtubeId', 'youtube_id', 'ytId']) || '').trim();
  let link = String(mgAiPick(raw, ['link', 'url', 'video', 'videoUrl', 'video_url', 'youtube', 'youtubeUrl', 'watch', 'href', 'stream', 'source']) || '').trim();
  if (!link && /^[A-Za-z0-9_-]{11}$/.test(yt)) link = yt;
  const ia = String(mgAiPick(raw, ['iaId', 'archiveId', 'archive_id']) || '').trim();
  if (!link && ia) link = 'https://archive.org/details/' + ia;
  const eps = mgAiEpisodes(mgAiPick(raw, ['episodes', 'episode', 'parts']));
  let parsed = link ? mgOwnerParseLink(link) : null;
  if ((!parsed || parsed.type === 'unknown') && eps.length) {
    parsed = { type: eps[0].youtubeId ? 'youtube' : 'file', youtubeId: eps[0].youtubeId, videoUrl: eps[0].videoUrl, embedUrl: eps[0].embedUrl || '', sourceUrl: eps[0].sourceUrl || '', poster: eps[0].poster, iaId: '' }; /* OWNER_ANY_SITE_LINK_V405 */
  }
  if (!parsed || parsed.type === 'unknown') return { error: 'লিংক চেনা যায়নি: ' + String(mgAiPick(raw, ['name', 'title']) || link || ('#' + (idx + 1))).slice(0, 80) };
  const rawKind = String(mgAiPick(raw, ['kind', 'type', 'category']) || '');
  let genre = String(mgAiPick(raw, ['genre', 'genres']) || '').slice(0, 60);
  if (Array.isArray(mgAiPick(raw, ['genre', 'genres']))) genre = mgAiPick(raw, ['genre', 'genres']).join(', ').slice(0, 60);
  if (/cartoon|anime|কার্টুন/i.test(rawKind) && !genre) genre = 'Animation';
  if (/telefilm|টেলিফিল্ম/i.test(rawKind) && !genre) genre = 'Telefilm';
  let kind = mgAiKind(rawKind, genre);
  if (eps.length > 1 && kind === 'movie') kind = 'series';
  const year = parseInt(String(mgAiPick(raw, ['year', 'releaseYear', 'release_year']) || '').slice(0, 4), 10);
  const rating = parseFloat(mgAiPick(raw, ['rating', 'imdb', 'imdbRating']));
  let cast = mgAiPick(raw, ['cast', 'actors', 'starring']);
  if (typeof cast === 'string') cast = cast.split(',').map(s => s.trim()).filter(Boolean);
  if (!Array.isArray(cast)) cast = [];
  let poster = String(mgAiPick(raw, ['poster', 'image', 'thumbnail', 'thumb', 'cover']) || '').trim();
  if (poster && !isAllowedImageUrl(poster)) poster = '';
  const now = new Date(); const pad = n => String(n).padStart(2, '0');
  const item = {
    id: 'owner-' + Date.now() + '-' + idx + '-' + Math.floor(Math.random() * 1e6),
    name: String(mgAiPick(raw, ['name', 'title']) || mgOwnerNameFromLink(parsed, link) || '').trim().slice(0, 200),
    kind, genre,
    year: (year >= 1900 && year <= 2100) ? year : null,
    language: String(mgAiPick(raw, ['language', 'lang']) || '').slice(0, 40),
    industry: String(mgAiPick(raw, ['industry']) || '').slice(0, 40),
    country: String(mgAiPick(raw, ['country']) || '').slice(0, 40),
    cast: cast.map(s => String(s).slice(0, 80)).slice(0, 10),
    description: String(mgAiPick(raw, ['description', 'overview', 'story', 'synopsis']) || '').slice(0, 2000),
    rating: (rating > 0 && rating <= 10) ? rating : null,
    adult: mgAiBool(mgAiPick(raw, ['adult', 'isAdult', 'adult18', 'age18'])) || /18\+/.test(rawKind),
    aRated: mgAiBool(mgAiPick(raw, ['aRated', 'a_rated', 'arated'])),
    youtubeId: parsed.youtubeId || (eps[0] && eps[0].youtubeId) || '',
    videoUrl: parsed.videoUrl || (eps[0] && eps[0].videoUrl) || '',
    embedUrl: parsed.embedUrl || (eps[0] && eps[0].embedUrl) || '', /* OWNER_ANY_SITE_LINK_V405 */
    sourceUrl: parsed.sourceUrl || (eps[0] && eps[0].sourceUrl) || '',
    pageLink: !!(parsed.pageLink || (eps[0] && eps[0].pageLink)), linkType: parsed.type || (eps[0] && eps[0].linkType) || '', /* OWNER_PAGE_LINK_V406 */
    iaId: parsed.iaId || ia || '',
    poster: poster || parsed.poster || (eps[0] && eps[0].poster) || null,
    episodes: eps.length ? eps : undefined,
    totalEpisodes: eps.length || null,
    custom: true, ownerAdded: true, aiImported: true,
    provider: 'owner-added', providerName: 'মালিকের যোগ করা',
    addedAt: Date.now(),
    addedDate: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
  };
  return { item };
}
function mgAiParseImport(text) {
  let s = String(text || '').trim();
  const errors = []; let list = null;
  if (!s) return { items: [], errors: ['আগে অন্য AI-এর উত্তরটা পেস্ট করুন।'] };
  s = s.replace(/```(?:json)?/gi, '').trim();
  const tryJson = t => { try { return JSON.parse(t); } catch (e) { return undefined; } };
  let data = tryJson(s);
  if (data === undefined) {
    const a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a >= 0 && b > a) data = tryJson(s.slice(a, b + 1));
  }
  if (data === undefined) {
    const a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) data = tryJson(s.slice(a, b + 1));
  }
  if (Array.isArray(data)) list = data;
  else if (data && typeof data === 'object') {
    for (const k of ['movies', 'items', 'titles', 'data', 'results', 'list', 'content', 'series', 'natoks']) {
      if (Array.isArray(data[k])) { list = data[k]; break; }
    }
    if (!list) list = [data];
  }
  if (!list) {
    list = [];
    for (const rawLine of s.split(/\n+/)) {
      let line = rawLine.trim().replace(/^[-*•]\s*/, '').replace(/^\d+[.)]\s*/, '');
      if (!line) continue;
      if (line.startsWith('{')) { const o = tryJson(line.replace(/,$/, '')); if (o) { list.push(o); continue; } }
      const urlM = line.match(/https?:\/\/[^\s"'<>]+/i);
      if (!urlM) { errors.push('লিংক নেই: ' + line.slice(0, 80)); continue; }
      const link = urlM[0].replace(/[),.]+$/, '');
      const parts = line.split('|').map(x => x.trim());
      if (parts.length > 1 && parts.some(p => p.includes(link))) {
        const name = parts.find(p => p && !p.includes('http')) || '';
        const yr = parts.map(p => p.match(/\b(19|20)\d{2}\b/)).find(Boolean);
        list.push({ name, link, year: yr ? yr[0] : '' });
      } else {
        let name = line.slice(0, urlM.index).trim().replace(/[:\-–—|]+$/, '').trim();
        const yr = name.match(/\((\d{4})\)\s*$/);
        list.push({ name: name.replace(/\(\d{4}\)\s*$/, '').trim(), link, year: yr ? yr[1] : '' });
      }
    }
  }
  const items = [];
  list.slice(0, 500).forEach((raw, i) => {
    const r = mgAiNormalize(raw, i);
    if (r.item) items.push(r.item); else errors.push(r.error);
  });
  return { items, errors };
}
async function mgAiPreviewImport() {
  const msg = $('#aiImportMsg'), box = $('#aiImportPreview');
  const { items, errors } = mgAiParseImport($('#aiImportText').value);
  for (const it of items) {
    /* OWNER_AUTOFILL_V359: imported titles missing details get them auto-filled */
    if ((it.youtubeId || it.embedUrl) && (!it.name || !it.year || !it.genre || !it.description || !it.poster)) { /* OWNER_ANY_SITE_LINK_V405 */
      const meta = await mgOwnerFetchMeta(it.youtubeId ? { type: 'youtube', youtubeId: it.youtubeId, poster: it.poster } : { type: 'embed', embedUrl: it.embedUrl, sourceUrl: it.sourceUrl, poster: it.poster });
      if (meta.name && !it.name) it.name = meta.name;
      if (meta.year && !it.year) it.year = meta.year;
      if (meta.language && !it.language) it.language = meta.language;
      if (meta.genre && !it.genre) it.genre = meta.genre;
      if (meta.industry && !it.industry) it.industry = meta.industry;
      if (meta.country && !it.country) it.country = meta.country;
      if (meta.cast && !(it.cast || []).length) it.cast = meta.cast;
      if (meta.description && !it.description) it.description = meta.description;
      if (meta.poster && (!it.poster || /hqdefault|mqdefault/.test(it.poster))) it.poster = meta.poster;
    } else if (it.name && (!it.year || !it.genre || !it.description)) {
      const wiki = await mgOwnerWikiMeta(it.name, it.year);
      if (wiki) {
        if (wiki.year && !it.year) it.year = wiki.year;
        if (wiki.genre && !it.genre) it.genre = wiki.genre;
        if (wiki.language && !it.language) it.language = wiki.language;
        if (wiki.country && !it.country) it.country = wiki.country;
        if (wiki.industry && !it.industry) it.industry = wiki.industry;
        if (wiki.cast && !(it.cast || []).length) it.cast = wiki.cast;
        if (wiki.description && !it.description) it.description = wiki.description;
        if (wiki.poster && !it.poster) it.poster = wiki.poster;
      }
    }
    if (!it.name) it.name = 'নাম ছাড়া';
  }
  window.__aiImportItems = items;
  if (box) {
    box.textContent = '';
    items.forEach((it, i) => {
      const row = h('label', { class: 'admin-item ai-import-row' });
      const cb = h('input', { type: 'checkbox', class: 'ai-import-check' });
      const suspect = mgImportSuspect(it); cb.checked = !suspect.length; cb.dataset.idx = i; if (suspect.length) it.__suspect = suspect.join(', '); /* STAGE5_IMPORTER_V472: suspect = review, not auto */
      row.append(cb);
      const thumb = posterFor(it, true);
      if (thumb) row.append(h('img', { class: 'oa-thumb', src: thumb, alt: '', loading: 'lazy' }));
      row.append(h('span', { text: (it.adult ? '🔞 ' : '') + it.name + ' · ' + it.kind + (it.year ? ' · ' + it.year : '') + (it.episodes && it.episodes.length ? ' · ' + it.episodes.length + ' পর্ব' : '') + (it.__suspect ? ' ⚠ review: ' + it.__suspect : '') }));
      box.append(row);
    });
  }
  if (msg) msg.textContent = items.length
    ? '👁 ' + items.length + 'টা পাওয়া গেছে — ঠিক থাকলে নিচের সবুজ বোতাম চাপুন।' + (errors.length ? ' ⚠ ' + errors.length + 'টা বাদ: ' + errors.slice(0, 3).join(' · ') : '')
    : '⚠ কিছু পাওয়া যায়নি। ' + errors.slice(0, 3).join(' · ');
  mgRenderImportLog(); /* STAGE5_IMPORTER_V472 */
  return items;
}
async function mgAiRunImport() {
  const msg = $('#aiImportMsg');
  let items = window.__aiImportItems;
  if (!items || !items.length) items = await mgAiPreviewImport();
  const checks = document.querySelectorAll('.ai-import-check');
  const chosen = checks.length
    ? Array.from(checks).filter(c => c.checked).map(c => items[Number(c.dataset.idx)]).filter(Boolean)
    : items;
  if (!chosen.length) { if (msg) msg.textContent = '⚠ অন্তত একটায় টিক দিন।'; return; }
  const added = []; let dup = 0;
  for (const it of chosen) {
    const existing = mgDupCheck(it, added); /* DUPLICATE_WARNING_V409 */
    if (existing && !mgDupConfirm(it, existing)) { dup++; continue; }
    added.push(it);
  }
  if (!added.length) { if (msg) msg.textContent = 'ℹ️ সবগুলোই আগেই সাইটে আছে (' + dup + 'টা)।'; return; }
  S.customTitles = [...added, ...S.customTitles];
  LS.set('titles', S.customTitles);
  refreshLibrary(); renderAll(); renderAdminTitles(); /* OWNER_ANY_SITE_LINK_V405: show on Home/Recently Added at once, no reload needed */
  let cloud = true;
  try { await mgCloudSaveTitles(added); } catch (e) { cloud = false; }
  mgReviewQueueAdd('ai', items.filter(it => it.__suspect && !added.includes(it)), 'সন্দেহজনক তথ্য'); mgImportLogAdd('ai', added.length, dup, []); /* STAGE5_IMPORTER_V472 */
  window.__aiImportItems = null;
  $('#aiImportText').value = '';
  const box = $('#aiImportPreview'); if (box) box.textContent = '';
  toast('✅ ' + added.length + 'টা যোগ হয়েছে');
  if (msg) msg.textContent = '✅ ' + added.length + 'টা যোগ হয়েছে' + (dup ? ' · ' + dup + 'টা আগেই ছিল' : '') +
    (cloud ? ' — সবার জন্য সেভ হয়েছে।' : ' — এই ফোনে হয়েছে; সবার জন্য Admin লগইন লাগবে।');
}


function renderAdminTitles() {
  const list = $('#adminTitleList'); if (!list) return;
  list.textContent = '';
  const items = [...S.customTitles, ...(S.uploadItems || [])];
  if (!items.length) { list.append(h('p', { class: 'hint', text: 'এখনো কিছু যোগ করেননি — উপরে লিংক পেস্ট করে যোগ করুন।' })); return; }
  for (const it of items) {
    const row = h('div', { class: 'admin-item' });
    const thumb = posterFor(it, true);
    if (thumb) row.append(h('img', { class: 'oa-thumb', src: thumb, alt: '', loading: 'lazy' }));
    row.append(h('span', { text: (it.adult ? '🔞 ' : '') + it.name + ' · ' + it.kind + (it.year ? ' · ' + it.year : '') + (it.episodes && it.episodes.length ? ' · ' + it.episodes.length + ' পর্ব' : '') }));
    const play = h('button', { class: 'btn ghost oa-play-btn', type: 'button', text: '▶ চালান' }); /* OWNER_DELETE_OBVIOUS_V409 */
    play.addEventListener('click', () => openPlayer(it));
    row.append(play);
    if (!it.uploadId) {
      const edit = h('button', { class: 'btn ghost oa-edit-btn', type: 'button', text: '✏️ বদলান' }); /* OWNER_DELETE_OBVIOUS_V409 */
      edit.addEventListener('click', () => mgOwnerEditItem(it));
      row.append(edit);
    }
    const del = h('button', { class: 'btn ghost', type: 'button', text: '✕' });
    del.addEventListener('click', async () => {
      if (!confirm('🗑️ ডিলিট করবেন?\n' + it.name)) return;
      if (it.uploadId) { await IDB.del(it.uploadId); await loadUploads(); }
      else { S.customTitles = S.customTitles.filter(x => x.id !== it.id); LS.set('titles', S.customTitles); try { await mgCloudDeleteTitle(it.id); } catch (error) { toast('Cloud delete failed: ' + (error.message || error)); } refreshLibrary(); renderAll(); } /* OWNER_ANY_SITE_LINK_V405 */
      renderAdminTitles(); renderUploadList();
      toast(t('titleDeleted'));
    });
    row.append(del); list.append(row);
  }
}
function buildChannelForm() {
  const cat = $('#cfCat'); if (!cat) return;
  const curCat = cat.value || 'bd', curType = $('#cfType').value || 'youtube';
  cat.textContent = '';
  for (const c of ['bd', 'pk', 'in', 'intl', 'rel', 'ent', 'music', 'kids']) cat.append(h('option', { value: c, text: t(catKey(c)) }));
  cat.value = curCat;
  const ty = $('#cfType');
  ty.textContent = '';
  ty.append(h('option', { value: 'youtube', text: t('cfTypeYt') }));
  ty.append(h('option', { value: 'hls', text: t('cfTypeHls') }));
  ty.value = curType;
  $('#cfSrc').placeholder = curType === 'hls' ? t('cfSrcHls') : t('cfSrcYt');
  syncHlsTestRow();
}
/* v28: "Test link" — tries loading the pasted .m3u8 with the same hls.js
   load path the player uses (ensureHls + new Hls + loadSource +
   MANIFEST_PARSED), on a detached <video> so the player is never
   disturbed. Reports in Bengali/English via #hlsTestStatus.
   v34: the probe is factored out as probeHlsUrl() so the "check MY
   channels" batch checker can reuse this exact path. */
async function probeHlsUrl(url, timeoutMs) {
  const wait = timeoutMs || 20000;
  try {
    const hasHls = await ensureHls();
    if (hasHls && window.Hls && Hls.isSupported()) {
      return await new Promise((resolve) => {
        const hls = new Hls({ maxBufferLength: 10, startLevel: 0 });
        const v = document.createElement('video');
        v.muted = true; v.playsInline = true;
        let settled = false;
        const finish = (ok) => {
          if (settled) return; settled = true;
          clearTimeout(timer);
          try { hls.destroy(); } catch (e) {}
          resolve(ok);
        };
        const timer = setTimeout(() => finish(false), wait);
        hls.on(Hls.Events.MANIFEST_PARSED, () => finish(true));
        hls.on(Hls.Events.ERROR, (ev, data) => { if (data && data.fatal) finish(false); });
        try { hls.loadSource(url); hls.attachMedia(v); } catch (e) { finish(false); }
      });
    }
    if (document.createElement('video').canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS fallback — same as the player's fallback path.
      return await new Promise((resolve) => {
        const v = document.createElement('video');
        v.muted = true;
        let settled = false;
        const finish = (ok) => { if (settled) return; settled = true; clearTimeout(timer); v.removeAttribute('src'); resolve(ok); };
        const timer = setTimeout(() => finish(false), wait);
        v.addEventListener('loadedmetadata', () => finish(true));
        v.addEventListener('error', () => finish(false));
        v.src = url;
      });
    }
  } catch (e) { /* fall through to false */ }
  return false;
}
let hlsTestSeq = 0;
async function testHlsLink() {
  const st = $('#hlsTestStatus'); if (!st) return;
  const type = $('#cfType').value, src = $('#cfSrc').value.trim();
  if (type !== 'hls' || !src) { st.textContent = t('testNeedUrl'); return; }
  if (!/^https?:\/\/.+\.m3u8(\?[^#]*)?(#.*)?$/i.test(src)) { st.textContent = t('testFail'); return; }
  const seq = ++hlsTestSeq;
  st.textContent = t('testingLink');
  const ok = await probeHlsUrl(src, 20000);
  if (seq !== hlsTestSeq) return;
  st.textContent = ok ? t('testOk') : t('testFail');
}
function syncHlsTestRow() {
  const row = $('#hlsTestRow'); if (!row) return;
  row.hidden = $('#cfType').value !== 'hls';
  if (row.hidden) { const st = $('#hlsTestStatus'); if (st) st.textContent = ''; }
}
/* v29: M3U playlist import — owner tool only (admin PIN). The owner
   pastes a playlist URL or raw M3U text, or taps a built-in preset;
   the playlist is fetched and parsed in the browser. NO playlist is
   ever pre-loaded into the site. A preview list with checkboxes is
   shown (cap 200 per import) with a group filter; only the channels
   the owner ticks are added, saved as custom channels in localStorage
   (per-device, "আমার" badge), playable via the existing HLS/MP4 paths.
   .mp4 stream URLs are stored in the same hlsUrl field the player
   already plays as a direct video URL. */
const PL_CAP = 200;
let plParsed = []; // {name, group, logo, url} — valid + not duplicate only
function parseM3U(text) {
  const out = [];
  let pending = null;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF:')) {
      const attrs = {};
      const re = /([A-Za-z0-9_-]+)="([^"]*)"/g;
      let m;
      while ((m = re.exec(line))) attrs[m[1]] = m[2];
      const comma = line.indexOf(',');
      const name = (comma >= 0 ? line.slice(comma + 1).trim() : '') || attrs['tvg-name'] || '';
      pending = { name, group: attrs['group-title'] || '', logo: attrs['tvg-logo'] || '', tvgId: attrs['tvg-id'] || '', country: attrs['tvg-country'] || '', language: attrs['tvg-language'] || '', url: '' };
    } else if (line.startsWith('#')) continue; // #EXTGRP, #PLAYLIST, #EXTVLCOPT…
    else if (pending) { pending.url = line; out.push(pending); pending = null; }
  }
  return out;
}
function isImportableStreamUrl(u) {
  if (!/^https?:\/\//i.test(u)) return false;
  if (/\.m3u8(\?[^#]*)?(#.*)?$/i.test(u)) return true;
  if (/\.mp4(\?[^#]*)?(#.*)?$/i.test(u)) return true;
  return /\.(ts|mpd)(\?[^#]*)?(#.*)?$/i.test(u) || /\/(live|stream)\//i.test(u) || /manifest/i.test(u);
}
function plSetStatus(msg) { const st = $('#plStatus'); if (st) st.textContent = msg || ''; }
function plAnalyze(list) {
  const seen = new Set();
  for (const x of customChannels()) {
    const url = String(x.hlsUrl || x.youtubeId || '').toLowerCase();
    const id = String(x.tvgId || x.epgId || '').trim().toLowerCase();
    if (url) seen.add('url:' + url);
    if (id) seen.add('id:' + id);
  }
  let skipped = 0;
  plParsed = list.map(e => {
    const url = String(e.url || '').toLowerCase();
    const id = String(e.tvgId || '').trim().toLowerCase();
    const ok = !!e.name && isImportableStreamUrl(e.url);
    const dup = ok && (seen.has('url:' + url) || (id && seen.has('id:' + id)));
    if (!ok || dup) skipped++;
    if (ok) { seen.add('url:' + url); if (id) seen.add('id:' + id); }
    return { name: e.name, group: e.group, logo: e.logo, tvgId: e.tvgId || '', country: e.country || '', language: e.language || '', url: e.url, ok, dup };
  }).filter(e => e.ok && !e.dup);
  const total = list.length;
  if (!total) plSetStatus(t('plEmpty'));
  else {
    let msg = t('plFound').replace('{n}', String(total));
    if (skipped) msg += ' ' + t('plSkipped').replace('{n}', String(skipped));
    if (total - skipped > PL_CAP) msg += ' ' + t('plTruncated');
    plSetStatus(msg);
  }
  plRenderGroups();
  plRenderPreview();
}
function plRenderGroups() {
  const sel = $('#plGroup'); if (!sel) return;
  const cur = sel.value || 'all';
  const groups = [...new Set(plParsed.map(e => e.group).filter(Boolean))].sort();
  sel.textContent = '';
  sel.append(h('option', { value: 'all', text: t('plAllGroups') }));
  for (const g of groups) sel.append(h('option', { value: g, text: g }));
  sel.value = groups.includes(cur) ? cur : 'all';
}
function plVisible() {
  const g = ($('#plGroup') && $('#plGroup').value) || 'all';
  return plParsed.filter(e => g === 'all' || e.group === g).slice(0, PL_CAP);
}
function plRenderPreview() {
  const box = $('#plPreview'); if (!box) return;
  box.textContent = '';
  const vis = plVisible();
  for (const e of vis) {
    const row = h('label', { class: 'pl-item' });
    const cb = h('input', { type: 'checkbox', checked: 'checked' });
    cb.dataset.url = e.url;
    row.append(cb);
    row.append(h('span', { text: e.name + (e.group ? ' · ' + e.group : '') }));
    box.append(row);
  }
  const row = $('#plActionsRow'); if (row) row.hidden = !vis.length;
  plUpdateCount();
}
function plUpdateCount() {
  const n = $$('#plPreview input[type=checkbox]:checked').length;
  const c = $('#plCount'); if (c) c.textContent = t('plSelected').replace('{n}', String(n));
}
async function plLoadFromUrl() {
  const url = $('#plUrl').value.trim();
  if (!url) { plSetStatus(t('plNoUrl')); return; }
  if (!/^https?:\/\//i.test(url)) { plSetStatus(t('plFetchFail')); return; }
  plSetStatus(t('loading'));
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 30000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(to);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    plAnalyze(parseM3U(await res.text()));
  } catch (e) { plSetStatus(t('plFetchFail')); }
}
function plLoadFromText() {
  const text = $('#plText').value;
  if (!text.trim()) { plSetStatus(t('plNoText')); return; }
  plAnalyze(parseM3U(text));
}
function plImportSelected() {
  const checked = $$('#plPreview input[type=checkbox]:checked');
  if (!checked.length) return;
  const cat = ($('#cfCat') && $('#cfCat').value) || 'intl';
  const have = new Set(customChannels().map(x => (x.hlsUrl || '').toLowerCase()));
  let added = 0;
  const now = Date.now();
  for (const cb of checked) {
    const url = cb.dataset.url;
    const e = plParsed.find(x => x.url === url);
    if (!e || have.has(url.toLowerCase())) continue;
    customChannels().push({ id: 'live-custom-pl-' + now + '-' + added, name: e.name.slice(0, 200), nameBn: e.name.slice(0, 200), cat, hlsUrl: url, tvgId: e.tvgId || '', epgId: e.tvgId || '', logo: e.logo || '', group: e.group || '', country: e.country || '', language: e.language || '', source: 'm3u-import', custom: true });
    have.add(url.toLowerCase());
    added++;
  }
  if (!added) return;
  LS.set('customChannels', customChannels());
  renderCustomChannels(); if (S.tab === 'livetv') renderLiveTv();
  plSetStatus(t('plAdded').replace('{n}', String(added)));
  toast(t('plAdded').replace('{n}', String(added)));
  // Imported rows leave the preview (they are now "already added").
  plParsed = plParsed.filter(e => !have.has(e.url.toLowerCase()));
  plRenderGroups(); plRenderPreview();
}
function renderCustomChannels() {
  const list = $('#customChannelList'); if (!list) return;
  list.textContent = '';
  if (!customChannels().length) { list.append(h('p', { class: 'hint', text: '—' })); return; }
  for (const ch of customChannels()) {
    const row = h('div', { class: 'admin-item' });
    row.append(h('span', { text: ch.name + ' · ' + t(catKey(ch.cat)) + (ch.youtubeId ? ' · YouTube' : ' · HLS') }));
    const del = h('button', { class: 'btn ghost', type: 'button', text: '✕' });
    del.addEventListener('click', () => {
      if (!confirm(t('confirmDelete'))) return;
      S.customChannels = customChannels().filter(x => x.id !== ch.id);
      LS.set('customChannels', customChannels());
      renderCustomChannels(); if (S.tab === 'livetv') renderLiveTv();
      toast(t('chRemoved'));
    });
    row.append(del); list.append(row);
  }
}
/* v34: "Check MY channels" — one prominent "সব যাচাই করুন" (Check all)
   button in admin → চ্যানেল tab. The owner taps it once and it checks
   EVERY custom ("আমার") channel saved in this device's localStorage —
   the built-in channels are never touched — then lists ✅ চলে / ❌ চলে না /
   ⚠️ যাচাই হয়নি per channel, with totals. A single "চলে না এমন সব
   ডিলিট করুন" button (one confirmation) then deletes all the dead ones
   at once; "আমার সব চ্যানেল ডিলিট করুন" clears every custom channel for
   a clean slate (also confirmed). Only custom channels are ever deleted.
   Honest limits (shown in the UI via myCheckLimit): the YouTube check
   proves the video exists and starts playing, not that it is live right
   now (no API key); the HLS check proves the playlist loads. Channels
   that could not be verified are KEPT, never deleted. */
let myCheckRunning = false, myCheckStop = false, myCheckResults = []; // {ch, ok: true|false|null, reason}
let myCheckRowEls = []; // per-result status <span> elements, updated in place
function probeImage(url, timeoutMs) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (ok) => { if (settled) return; settled = true; clearTimeout(timer); resolve(ok); };
    const timer = setTimeout(() => finish(false), timeoutMs || 6000);
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    img.src = url;
  });
}
async function probeYtPlayer(id, timeoutMs) {
  // Hidden nocookie embed via the IFrame API (same host the player uses,
  // so the existing CSP frame-src already allows it). Muted autoplay:
  // PLAYING/BUFFERING proves the video starts; onError proves it cannot
  // play (gone / private / embedding disabled); silence until the timeout
  // proves nothing, so it returns "unknown", never "dead".
  const apiOk = await ensureYtApi();
  if (!apiOk) return { ok: null, reason: 'apiFail' };
  return await new Promise((resolve) => {
    let settled = false, player = null;
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;';
    document.body.appendChild(host);
    const finish = (res) => {
      if (settled) return; settled = true;
      clearTimeout(timer);
      try { if (player) player.destroy(); } catch (e) {}
      host.remove();
      resolve(res);
    };
    const timer = setTimeout(() => finish({ ok: null, reason: 'timeout' }), timeoutMs || 12000);
    try {
      player = new YT.Player(host, {
        host: 'https://www.youtube-nocookie.com',
        videoId: id,
        playerVars: { autoplay: 1, mute: 1, playsinline: 1 },
        events: {
          onReady: (ev) => { try { ev.target.mute(); ev.target.playVideo(); } catch (e) {} },
          onStateChange: (ev) => {
            const st = window.YT && window.YT.PlayerState;
            if (st && (ev.data === st.PLAYING || ev.data === st.BUFFERING)) finish({ ok: true, reason: '' });
          },
          onError: () => finish({ ok: false, reason: 'ytError' })
        }
      });
    } catch (e) { finish({ ok: null, reason: 'apiFail' }); }
  });
}
async function probeYtLiveChannel(cid, timeoutMs) {
  // Channel-only entry (no video ID): the live_stream embed. PLAYING
  // means the channel is live right now; anything else means "not live
  // now" — which is normal for a channel, so it is "unknown", never dead.
  const apiOk = await ensureYtApi();
  if (!apiOk) return { ok: null, reason: 'apiFail' };
  return await new Promise((resolve) => {
    let settled = false, player = null;
    const fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;';
    fr.setAttribute('allow', 'autoplay');
    fr.src = 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + encodeURIComponent(cid) + '&autoplay=1&mute=1&playsinline=1';
    document.body.appendChild(fr);
    const finish = (res) => {
      if (settled) return; settled = true;
      clearTimeout(timer);
      try { if (player) player.destroy(); } catch (e) {}
      fr.remove();
      resolve(res);
    };
    const timer = setTimeout(() => finish({ ok: null, reason: 'notLive' }), timeoutMs || 12000);
    fr.addEventListener('load', () => {
      try {
        player = new YT.Player(fr, {
          events: {
            onStateChange: (ev) => {
              const st = window.YT && window.YT.PlayerState;
              if (st && (ev.data === st.PLAYING || ev.data === st.BUFFERING)) finish({ ok: true, reason: '' });
            },
            onError: () => finish({ ok: null, reason: 'notLive' })
          }
        });
      } catch (e) { finish({ ok: null, reason: 'apiFail' }); }
    });
  });
}
async function probeUrlChannel(ch) {
  const url = ch.hlsUrl || '';
  if (/\.m3u8(\?[^#]*)?(#.*)?$/i.test(url)) {
    const ok = await probeHlsUrl(url, 20000);
    return ok ? { ok: true, reason: '' } : { ok: false, reason: 'hlsFail' };
  }
  if (/\.mp4(\?[^#]*)?(#.*)?$/i.test(url)) {
    // Direct MP4: a detached <video> needs no CORS for playback.
    const ok = await new Promise((resolve) => {
      const v = document.createElement('video');
      v.muted = true; v.preload = 'metadata';
      let settled = false;
      const finish = (r) => { if (settled) return; settled = true; clearTimeout(timer); v.removeAttribute('src'); resolve(r); };
      const timer = setTimeout(() => finish(false), 15000);
      v.addEventListener('loadedmetadata', () => finish(true));
      v.addEventListener('error', () => finish(false));
      v.src = url;
    });
    return ok ? { ok: true, reason: '' } : { ok: false, reason: 'hlsFail' };
  }
  // Other stream-like URLs (.ts/.mpd//live//manifest): try a plain fetch;
  // many IPTV hosts block CORS, so a blocked fetch proves nothing — it is
  // "unknown", never "dead". A 405 (HEAD not allowed) still proves the
  // server answered, so it counts as alive.
  try {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), 10000);
    const r = await fetch(url, { method: 'HEAD', signal: c.signal, redirect: 'follow' });
    clearTimeout(timer);
    return (r.ok || r.status === 405) ? { ok: true, reason: '' } : { ok: false, reason: 'hlsFail' };
  } catch (e) {
    return { ok: null, reason: 'apiFail' };
  }
}
function myCheckTally(results) {
  let ok = 0, bad = 0, unk = 0;
  for (const r of results) { if (r.ok === true) ok++; else if (r.ok === false) bad++; else unk++; }
  return { ok, bad, unk };
}
function myCheckStatusText(r) {
  const reason = r.reason ? ' — ' + t('myReason' + r.reason[0].toUpperCase() + r.reason.slice(1)) : '';
  if (r.ok === true) return t('myCheckOk');
  if (r.ok === false) return t('myCheckBad') + reason;
  return t('myCheckUnknown') + reason;
}
function renderMyCheckResults() {
  const box = $('#myCheckResults'); if (!box) return;
  box.textContent = '';
  myCheckRowEls = [];
  if (!myCheckResults.length) { box.hidden = true; return; }
  box.hidden = false;
  for (const r of myCheckResults) {
    const row = h('div', { class: 'admin-item' });
    row.append(h('span', { text: r.ch.name }));
    const st = h('span', { class: 'my-status my-unk', text: '…' });
    row.append(st);
    myCheckRowEls.push(st);
    box.append(row);
  }
}
function updateMyCheckRow(i) {
  const r = myCheckResults[i], el = myCheckRowEls[i];
  if (!r || !el) return;
  el.textContent = myCheckStatusText(r);
  el.className = 'my-status ' + (r.ok === true ? 'my-ok' : r.ok === false ? 'my-bad' : 'my-unk');
}
function myCheckSetStatus(msg) { const st = $('#myCheckStatus'); if (st) st.textContent = msg || ''; }
async function myCheckAll() {
  if (myCheckRunning) return;
  const list = customChannels();
  if (!list.length) { myCheckSetStatus(t('myCheckEmpty')); return; }
  myCheckRunning = true; myCheckStop = false;
  myCheckResults = list.map(ch => ({ ch, ok: null, reason: '' }));
  renderMyCheckResults();
  const btn = $('#myCheckBtn'), stopBtn = $('#myCheckStopBtn'), delRow = $('#myDelDeadRow');
  if (btn) btn.disabled = true;
  if (stopBtn) stopBtn.hidden = false;
  if (delRow) delRow.hidden = true;
  let done = 0;
  const total = list.length;
  const tick = () => myCheckSetStatus(t('myCheckProgress').replace('{done}', String(done)).replace('{total}', String(total)));
  tick();
  const mark = (idx, res) => { myCheckResults[idx] = { ch: list[idx], ok: res.ok, reason: res.reason || '' }; done++; updateMyCheckRow(idx); tick(); };
  // Phase 1: URL channels (HLS/MP4/other) — 5 at a time so the phone
  // never freezes, but a ~1,200-item list still finishes in minutes
  // (most manifests answer in 1–3s; only dead servers hit the 20s cap).
  const urlIdx = list.map((ch, i) => ({ ch, i })).filter(x => !x.ch.youtubeId && !x.ch.liveChannel);
  let next = 0;
  const worker = async () => {
    while (next < urlIdx.length) {
      if (myCheckStop) return;
      const item = urlIdx[next++];
      try { mark(item.i, await probeUrlChannel(item.ch)); } catch (e) { mark(item.i, { ok: null, reason: 'apiFail' }); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker(), worker()]);
  // Phase 2a: YouTube thumbnails — 5 at a time. A missing thumbnail
  // means the video is gone/private, so those are dead immediately
  // without ever creating a player.
  const ytIdx = list.map((ch, i) => ({ ch, i })).filter(x => x.ch.youtubeId || x.ch.liveChannel);
  const ytSurvivors = [];
  let n2 = 0;
  const thumbWorker = async () => {
    while (n2 < ytIdx.length) {
      if (myCheckStop) return;
      const item = ytIdx[n2++];
      const ch = item.ch;
      if (ch.liveChannel && !ch.youtubeId) { ytSurvivors.push(item); continue; } // channel-only: no thumbnail to check
      try {
        const thumbOk = await probeImage('https://i.ytimg.com/vi/' + ch.youtubeId + '/mqdefault.jpg', 6000);
        if (!thumbOk) mark(item.i, { ok: false, reason: 'noVideo' });
        else ytSurvivors.push(item);
      } catch (e) { ytSurvivors.push(item); } // thumbnail error proves nothing — let the player check decide
    }
  };
  await Promise.all([thumbWorker(), thumbWorker(), thumbWorker(), thumbWorker(), thumbWorker()]);
  // Phase 2b: YouTube playback probe — one hidden player at a time,
  // only for the survivors of the thumbnail sweep.
  for (const item of ytSurvivors) {
    if (myCheckStop) break;
    const ch = item.ch;
    try {
      mark(item.i, (ch.liveChannel && !ch.youtubeId)
        ? await probeYtLiveChannel(ch.liveChannel, 12000)
        : await probeYtPlayer(ch.youtubeId, 12000));
    } catch (e) { mark(item.i, { ok: null, reason: 'apiFail' }); }
  }
  myCheckRunning = false;
  if (btn) btn.disabled = false;
  if (stopBtn) stopBtn.hidden = true;
  const tally = myCheckTally(myCheckResults);
  myCheckSetStatus(
    (myCheckStop ? t('myCheckStopped').replace('{done}', String(done)) + ' ' : '') +
    t('myCheckDone').replace('{ok}', String(tally.ok)).replace('{bad}', String(tally.bad)).replace('{unk}', String(tally.unk))
  );
  if (delRow) delRow.hidden = tally.bad === 0;
}
function myDeleteDead() {
  const deadIds = new Set(myCheckResults.filter(r => r.ok === false).map(r => r.ch.id));
  if (!deadIds.size) return;
  if (!confirm(t('myDelDeadConfirm').replace('{n}', String(deadIds.size)))) return;
  S.customChannels = customChannels().filter(x => !deadIds.has(x.id));
  LS.set('customChannels', customChannels());
  myCheckResults = myCheckResults.filter(r => !deadIds.has(r.ch.id));
  renderMyCheckResults();
  myCheckResults.forEach((r, i) => updateMyCheckRow(i));
  const tally = myCheckTally(myCheckResults);
  myCheckSetStatus(t('myCheckDone').replace('{ok}', String(tally.ok)).replace('{bad}', String(tally.bad)).replace('{unk}', String(tally.unk)));
  const delRow = $('#myDelDeadRow'); if (delRow) delRow.hidden = true;
  renderCustomChannels(); if (S.tab === 'livetv') renderLiveTv();
  toast(t('myDelDeadDone').replace('{n}', String(deadIds.size)));
}
function myDeleteAll() {
  const n = customChannels().length;
  if (!n) { myCheckSetStatus(t('myCheckEmpty')); return; }
  if (!confirm(t('myDelAllConfirm').replace('{n}', String(n)))) return;
  // ONLY the owner's custom channels — built-in channels, movies,
  // settings and the PIN are never touched here.
  S.customChannels = [];
  LS.set('customChannels', S.customChannels);
  myCheckResults = [];
  renderMyCheckResults();
  myCheckSetStatus('');
  const delRow = $('#myDelDeadRow'); if (delRow) delRow.hidden = true;
  renderCustomChannels(); if (S.tab === 'livetv') renderLiveTv();
  toast(t('myDelAllDone'));
}
function myExportSetStatus(msg) { const st = $('#myExportStatus'); if (st) st.textContent = msg || ''; }
/* v34 export: one tap downloads the owner's custom-channel list as a JSON
   file (names + links only) that they can send to Muse, so Muse can check
   every channel and say exactly which are dead — the owner then deletes
   them with the one-tap delete button. The channels themselves NEVER
   leave this phone: the file is only a list. If the download fails, the
   JSON is copied to the clipboard instead. */
function myExportChannels() {
  const list = customChannels();
  if (!list.length) { myExportSetStatus(t('myExportEmpty')); return; }
  const data = {
    exportedAt: new Date().toISOString(),
    note: 'Local custom channels from this device only — for checking, not for publishing.',
    count: list.length,
    channels: list.map(ch => ({
      name: ch.name,
      category: ch.cat,
      type: ch.youtubeId ? 'youtube' : 'hls',
      youtubeId: ch.youtubeId || undefined,
      liveChannel: ch.liveChannel || undefined,
      url: ch.hlsUrl || undefined
    }))
  };
  const json = JSON.stringify(data, null, 2);
  try {
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'amar-channel.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (e) {} a.remove(); }, 5000);
    myExportSetStatus(t('myExportDone').replace('{n}', String(list.length)));
    toast(t('myExportDone').replace('{n}', String(list.length)));
    return;
  } catch (e) { /* fall through to clipboard */ }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(json).then(
      () => myExportSetStatus(t('myExportCopy')),
      () => myExportSetStatus(t('myExportEmpty'))
    );
  }
}
function renderUploadList() {
  const list = $('#uploadList'); if (!list) return;
  list.textContent = '';
  for (const it of (S.uploadItems || [])) {
    const row = h('div', { class: 'admin-item' });
    row.append(h('span', { text: it.name + ' · ' + fmtMB(it.localSize || 0) }));
    const del = h('button', { class: 'btn ghost', type: 'button', text: '✕' });
    del.addEventListener('click', async () => { if (!confirm(t('confirmDelete'))) return; await IDB.del(it.uploadId); await loadUploads(); renderAdminTitles(); renderUploadList(); });
    row.append(del); list.append(row);
  }
}
async function loadUploads() {
  try {
    const recs = await IDB.all();
    S.uploadItems = recs.map(r => ({
      id: 'upload-' + r.id, uploadId: r.id, name: r.name, kind: r.kind || 'movie',
      genre: '', year: r.year || null, language: '', description: r.description || '',
      rating: null, videoUrl: '', poster: null, provider: 'user-uploads',
      providerName: 'My Uploads — Own & Licensed Content',
      localBlobUrl: URL.createObjectURL(r.videoBlob), localSize: r.videoBlob.size,
      localPosterUrl: r.posterBlob ? URL.createObjectURL(r.posterBlob) : null,
      subs: r.subText ? [{ label: 'Subtitle', text: r.subText }] : []
    }));
    for (const it of S.uploadItems) if (it.localPosterUrl) it.poster = it.localPosterUrl;
  } catch (e) { S.uploadItems = []; }
  refreshLibrary();
}
async function saveUpload() {
  const vf = $('#upVideo').files[0];
  const pf = $('#upPoster').files[0];
  const sf = $('#upSub').files[0];
  if (!vf) { toast(t('videoFile')); return; }
  if (vf.type && !vf.type.startsWith('video/')) { toast(t('importFail')); return; }
  if (vf.size > 200 * 1024 * 1024) { toast(t('importFail')); return; }
  if (pf && pf.type && !pf.type.startsWith('image/')) { toast(t('importFail')); return; }
  const id = 'u' + Date.now();
  const name = vf.name.replace(/\.[^.]+$/, '') || 'Upload';
  let subText = '';
  if (sf) { if (!/\.srt$|\.vtt$/i.test(sf.name)) { toast(t('importFail')); return; } subText = await sf.text(); }
  await IDB.put({ id, name, kind: 'movie', videoBlob: vf, posterBlob: pf || null, subText, created: Date.now() });
  $('#upVideo').value = ''; $('#upPoster').value = ''; $('#upSub').value = '';
  await loadUploads(); renderUploadList(); renderAdminTitles();
  toast(t('uploadSaved'));
}

/* ---------------- settings modal ---------------- */
function buildSettingsModal() {
  const langSel = $('#setLang');
  langSel.textContent = '';
  for (const [code, label] of LANGS) langSel.append(h('option', { value: code, text: label }));
  langSel.value = S.settings.lang;
  const sw = $('#themeSwatches'); sw.textContent = '';
  for (const [name, color] of THEMES) {
    const b = h('button', { type: 'button', class: 'swatch' + (S.settings.theme === name ? ' active' : ''), 'aria-label': name });
    b.style.background = color;
    b.addEventListener('click', () => { S.settings.theme = name; saveSettings(); applySettings(); buildSettingsModal(); renderAll(); });
    sw.append(b);
  }
  $('#setDensity').value = S.settings.density;
  $('#setHero').checked = S.settings.hero;
  $('#setAutoNext').checked = S.settings.autoNext;
}

/* ---------------- init & wiring ---------------- */
function renderSearchIa() {
  if (!S.query || S.tab === 'archive' || S.tab === 'adult') return;
  S.iaQuery = S.query;
  loadIaPage(1, S.query);
}
  /* v256: Voice search — mic button in the search bar (any language).
     Web Speech API with interim results + up to 5 alternatives. Even if the
     recogniser hears a title wrong, the transcript is auto-corrected against
     the real catalog: Bengali/Devanagari are transliterated to Latin sounds,
     then fuzzy + phonetic (skeleton) matching picks the closest real title.
     Unsupported browsers get an honest toast; typing search is untouched. */
  const VOICE_LANGS = { bn: 'bn-BD', en: 'en-US', hi: 'hi-IN', es: 'es-ES', ar: 'ar-SA', pt: 'pt-PT', fr: 'fr-FR', de: 'de-DE', tr: 'tr-TR', ru: 'ru-RU' };
  const BN_MAP = { 'অ':'o','আ':'a','ই':'i','ঈ':'i','উ':'u','ঊ':'u','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou',
    'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'n','ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n',
    'ত':'t','থ':'th','দ':'d','ধ':'dh','ন':'n','প':'p','ফ':'f','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ল':'l','শ':'sh','ষ':'sh','স':'s','হ':'h','য়':'y','ড়':'r','ঢ়':'rh','ৎ':'t','ং':'ng','ঃ':'h' };
  const BN_MATRA = { 'া':'a','ি':'i','ী':'i','ু':'u','ূ':'u','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou' };
  const HI_MAP = { 'अ':'a','आ':'aa','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au',
    'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n',
    'त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'f','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','ड़':'r','ढ़':'rh','ं':'ng','ः':'h' };
  const HI_MATRA = { 'ा':'aa','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au' };
  const BN_DIGITS = '০১২৩৪৫৬৭৮৯', HI_DIGITS = '०१२३४५६७८९';
  function translitIndic(s) {
    s = String(s || '');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], next = s[i + 1] || '';
      const bi = BN_DIGITS.indexOf(ch), hi = HI_DIGITS.indexOf(ch);
      if (bi >= 0) { out += bi; continue; }
      if (hi >= 0) { out += hi; continue; }
      const cons = BN_MAP[ch] !== undefined && !'অআইঈউঊঋএঐওঔ'.includes(ch) ? BN_MAP[ch]
        : (HI_MAP[ch] !== undefined && !'अआइईउऊऋएऐओऔ'.includes(ch) ? HI_MAP[ch] : null);
      if (cons !== null) {
        out += cons;
        const matra = BN_MATRA[next] !== undefined ? BN_MATRA[next] : HI_MATRA[next];
        if (matra !== undefined) { out += matra; i++; }
        else if (next === '্' || next === '्') { i++; } /* virama: no inherent vowel */
        else if (next && !/[\s\-—–:,.!?()[\]'"]/.test(next)) out += 'o'; /* inherent vowel mid-word */
        continue;
      }
      if (BN_MAP[ch] !== undefined) { out += BN_MAP[ch]; continue; }
      if (HI_MAP[ch] !== undefined) { out += HI_MAP[ch]; continue; }
      if (BN_MATRA[ch] !== undefined) { out += BN_MATRA[ch]; continue; }
      if (HI_MATRA[ch] !== undefined) { out += HI_MATRA[ch]; continue; }
      if (ch === 'ঁ' || ch === 'ँ' || ch === '্' || ch === '्' || ch === '়' || ch === '़') continue;
      out += ch;
    }
    return out;
  }
  const VOICE_FILLER = new Set(['movie','movies','film','natok','series','drama','cartoon','anime','the','a','an','please','play','search','show','watch','chalao','dekhao','mujhe','chahiye','mubi','sinema','natokta','mubita']);
  const VOICE_NUMBERS = { one:'1', oyan:'1', wan:'1', ek:'1', two:'2', tu:'2', dui:'2', three:'3', tin:'3', four:'4', char:'4', five:'5', panch:'5', pach:'5', six:'6', chhoy:'6', seven:'7', sat:'7', eight:'8', aat:'8', nine:'9', noy:'9', ten:'10', dosh:'10', number:'no', nambar:'no', numbar:'no' };
  function voiceTokens(s) {
    return translitIndic(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
      .map(w => VOICE_NUMBERS[w] || w)
      .filter(w => w && !VOICE_FILLER.has(w));
  }
  function phonKey(w) {
    return w.replace(/ph/g, 'f').replace(/chh/g, 'ch').replace(/sh/g, 's').replace(/zh/g, 'j')
      .replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/th/g, 't').replace(/dh/g, 'd')
      .replace(/bh/g, 'b').replace(/jh/g, 'j').replace(/ch/g, 'c').replace(/w/g, 'v')
      .replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/y/g, 'i')
      .replace(/([bcdfgklmnpqrstv])j(?=[aeiou])/g, '$1').replace(/ow/g, 'au').replace(/ou/g, 'au').replace(/([bcdfgjklmnpqrstv])y(?=[aeiou])/g, '$1').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a').replace(/ai/g, 'oi')
      .replace(/au/g, 'ou').replace(/(.)\1+/g, '$1').replace(/h(?=[bcdfgjklmnpqrstv])/g, '');
  }
  function skeleton(w) { const p = phonKey(w); return p.length <= 2 ? p : p[0] + p.slice(1).replace(/[aeiou]/g, ''); }
  function levRatio(a, b) {
    if (a === b) return 1;
    if (!a.length || !b.length) return 0;
    const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = dp[0]; dp[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cur = dp[j];
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
    }
    return 1 - dp[b.length] / Math.max(a.length, b.length);
  }
  function tokenSim(a, b) {
    if (a === b) return 1;
    const pa = phonKey(a), pb = phonKey(b);
    if (pa === pb) return 0.97;
    let s = Math.max(levRatio(a, b), levRatio(pa, pb));
    const skA = skeleton(a).replace(/j/g, 'g'), skB = skeleton(b).replace(/j/g, 'g');
    if (skA === skB && skA.length >= 2 && Math.min(a.length, b.length) <= 4) s = Math.max(s, 0.9); /* কেজিএফ -> kjf == KGF */
    if ((a.length >= 3 && b.startsWith(a)) || (b.length >= 3 && a.startsWith(b))) s = Math.max(s, 0.85);
    if (a.length >= 4 && b.includes(a)) s = Math.max(s, 0.82);
    return s;
  }
  function titleScore(queryTokens, titleTokens) {
    if (!queryTokens.length || !titleTokens.length) return 0;
    let sum = 0;
    for (const q of queryTokens) {
      let best = 0;
      for (const t of titleTokens) best = Math.max(best, tokenSim(q, t));
      sum += best;
    }
    let score = sum / queryTokens.length;
    /* Prefer titles the query covers fully (short exact title > long partial). */
    const covered = queryTokens.filter(q => titleTokens.some(t => tokenSim(q, t) >= 0.8)).length;
    score = score * 0.85 + (covered / Math.max(queryTokens.length, titleTokens.length)) * 0.15;
    const joined = queryTokens.join(''), tJoined = titleTokens.join('');
    if (joined.length >= 4 && tJoined.includes(joined)) score = Math.max(score, 0.95);
    else if (joined.length >= 4) score = Math.max(score, levRatio(phonKey(joined), phonKey(tJoined)) * 0.92);
    return score;
  }
  const voiceTokenCache = new Map();
  function cachedTokens(name) {
    let t = voiceTokenCache.get(name);
    if (!t) { t = voiceTokens(name); if (voiceTokenCache.size > 8000) voiceTokenCache.clear(); voiceTokenCache.set(name, t); }
    return t;
  }
  const hayCache = new WeakMap();
  function hayTokens(item) {
    let t = hayCache.get(item);
    if (!t) { t = voiceTokens((item.name || '') + ' ' + (item.cast || []).join(' ')); hayCache.set(item, t); }
    return t;
  }
  let catalogIndexCache = null;
  function catalogCandidates(qt, catalog) {
    if (!catalogIndexCache || catalogIndexCache.len !== (catalog || []).length) {
      const byKey = new Map();
      (catalog || []).forEach((item, idx) => {
        if (!item || item.adult || !item.name) return;
        for (const tok of new Set(hayTokens(item))) {
          for (const k of [phonKey(tok), 'sk:' + skeleton(tok)]) {
            if (!byKey.has(k)) byKey.set(k, []);
            byKey.get(k).push(idx);
          }
        }
      });
      catalogIndexCache = { len: (catalog || []).length, byKey };
    }
    const cand = new Set();
    for (const tok of qt) {
      for (const k of [phonKey(tok), 'sk:' + skeleton(tok)])
        for (const idx of catalogIndexCache.byKey.get(k) || []) cand.add(idx);
    }
    return cand;
  }
  function bestVoiceMatch(transcripts, catalog) {
    let best = null;
    for (const tr of transcripts) {
      const qt = voiceTokens(tr.text);
      if (!qt.length) continue;
      const cand = catalogCandidates(qt, catalog);
      const idxs = cand.size ? cand : (catalog || []).keys();
      for (const idx of idxs) {
        const item = catalog[idx];
        if (!item || !item.name || item.adult) continue;
        let score = titleScore(qt, cachedTokens(item.name));
        if (item.cast && item.cast.length) score = Math.max(score, titleScore(qt, cachedTokens(item.cast.join(' '))) * 0.9);
        score *= 0.92 + 0.08 * (tr.confidence == null ? 0.7 : Math.min(1, tr.confidence));
        if (!best || score > best.score) best = { item, score, heard: tr.text };
      }
    }
    return best;
  }
  /* v257: spoken actor/character/franchise name -> ALL related titles.
     bestActorMatch scores each individual cast name; relatedCount counts
     titles whose name/cast contains every spoken token. */
  let actorIndexCache = null;
  function actorIndex(catalog) {
    if (actorIndexCache && actorIndexCache.len === (catalog || []).length) return actorIndexCache;
    const counts = new Map(), byPhon = new Map();
    for (const item of catalog || []) {
      if (!item || item.adult || !item.cast) continue;
      for (const nm of new Set(item.cast.filter(Boolean))) counts.set(nm, (counts.get(nm) || 0) + 1);
    }
    for (const [nm, count] of counts) {
      if (count < 2) continue;
      for (const tok of cachedTokens(nm)) {
        const k = phonKey(tok);
        if (!byPhon.has(k)) byPhon.set(k, []);
        byPhon.get(k).push(nm);
      }
    }
    actorIndexCache = { len: (catalog || []).length, counts, byPhon };
    return actorIndexCache;
  }
  function bestActorMatch(transcripts, catalog) {
    const { counts, byPhon } = actorIndex(catalog);
    let best = null;
    for (const tr of transcripts) {
      const qt = voiceTokens(tr.text);
      if (!qt.length) continue;
      const cand = new Set();
      for (const tok of qt) for (const nm of byPhon.get(phonKey(tok)) || []) cand.add(nm);
      for (const nm of cand) {
        const score = titleScore(qt, cachedTokens(nm)) * (0.92 + 0.08 * (tr.confidence == null ? 0.7 : Math.min(1, tr.confidence)));
        if (!best || score > best.score) best = { name: nm, score, count: counts.get(nm), heard: tr.text };
      }
    }
    return best;
  }
  function relatedCount(text, catalog) {
    const qt = voiceTokens(text);
    if (!qt.length) return 0;
    let n = 0;
    for (const idx of catalogCandidates(qt, catalog)) {
      const item = catalog[idx];
      if (!item || item.adult) continue;
      const hay = hayTokens(item);
      if (qt.every(tok => hay.some(ht => tokenSim(tok, ht) >= 0.85))) n++;
    }
    return n;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { translitIndic, voiceTokens, phonKey, skeleton, tokenSim, titleScore, bestVoiceMatch, bestActorMatch, relatedCount };
  function setupVoiceSearch() {
    const btn = $('#voiceSearchBtn'), input = $('#searchInput');
    if (!btn || !input) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      btn.classList.add('voice-unsupported');
      btn.addEventListener('click', () => toast(S.settings.lang === 'bn'
        ? 'এই ব্রাউজারে ভয়েস সার্চ নেই — Chrome-এ খুলুন, অথবা টাইপ করে খুঁজুন।'
        : 'Voice search is not supported in this browser — open in Chrome, or type to search.'));
      return;
    }
    let rec = null, listening = false;
    const setListening = on => {
      listening = on;
      btn.classList.toggle('listening', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Stop voice search' : 'Voice search');
    };
    btn.addEventListener('click', () => {
      if (listening && rec) { try { rec.stop(); } catch (e) { /* already stopped */ } return; }
      rec = new SR();
      /* Site language first; browser language otherwise — bn/en/hi all work. */
      rec.lang = VOICE_LANGS[S.settings.lang] || navigator.language || 'bn-BD';
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.continuous = false;
      const prevValue = input.value;
      let finals = [];
      rec.onstart = () => {
        setListening(true);
        toast(S.settings.lang === 'bn' ? '🎤 বলুন… মুভি/নাটকের নাম বলুন' : '🎤 Listening… say a movie or natok name');
      };
      rec.onresult = ev => {
        let interim = '';
        finals = [];
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          if (res.isFinal) {
            for (let j = 0; j < res.length; j++) finals.push({ text: res[j].transcript, confidence: res[j].confidence });
          } else interim += res[0].transcript;
        }
        if (interim) input.value = interim; /* live interim text in the bar */
        if (finals.length) {
          const heard = finals[0].text.trim();
          const actor = bestActorMatch(finals, S.catalog);
          const match = bestVoiceMatch(finals, S.catalog);
          if (actor && actor.score >= 0.8 && (!match || actor.score >= match.score - 0.05)) {
            /* Actor name spoken: search the actor, ALL their titles come. */
            input.value = actor.name;
            toast('🎤 ' + actor.name + ' — ' + actor.count + (S.settings.lang === 'bn' ? 'টি টাইটেল' : ' titles'));
          } else if (match && match.score >= 0.58 && relatedCount(heard, S.catalog) >= 2
              && voiceTokens(heard).join(' ') !== voiceTokens(match.item.name).join(' ')) {
            /* Series/anime/character/franchise name: keep the spoken name so
               every related title shows, not just one exact title. */
            input.value = heard;
            toast('🎤 “' + heard + '” — ' + relatedCount(heard, S.catalog) + (S.settings.lang === 'bn' ? 'টি সম্পর্কিত' : ' related'));
          } else if (match && match.score >= 0.58) {
            input.value = match.item.name;
            const corrected = voiceTokens(heard).join(' ') !== voiceTokens(match.item.name).join(' ');
            toast(corrected
              ? '🎤 শুনলাম: “' + heard + '” → ' + match.item.name
              : '🎤 ' + match.item.name);
          } else {
            input.value = heard; /* no confident title — search exactly what was said */
            toast('🎤 “' + heard + '”');
          }
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      };
      rec.onerror = ev => {
        setListening(false);
        if (!finals.length) input.value = prevValue;
        const bn = S.settings.lang === 'bn';
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')
          toast(bn ? '🎤 মাইক্রোফোনের অনুমতি দিন — ব্রাউজার চাইলে Allow চাপুন।' : '🎤 Please allow microphone permission.');
        else if (ev.error === 'no-speech')
          toast(bn ? '🎤 কিছু শোনা যায়নি — আবার চাপ দিয়ে বলুন।' : '🎤 Nothing heard — tap and try again.');
        else if (ev.error !== 'aborted')
          toast(bn ? '🎤 ভয়েস সার্চ হয়নি — আবার চেষ্টা করুন বা টাইপ করুন।' : '🎤 Voice search failed — try again or type.');
      };
      rec.onend = () => setListening(false);
      try { rec.start(); } catch (e) { setListening(false); }
    });
  }
function bindEvents() {
  $$('#tabs .tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $$('.admin-tabs .tab').forEach(b => b.addEventListener('click', () => {
    $$('.admin-tabs .tab').forEach(x => x.classList.toggle('active', x === b));
    ['titles', 'upload', 'repos', 'mega', 'security', 'channels'].forEach(k => { $('#admin' + k[0].toUpperCase() + k.slice(1)).hidden = b.dataset.atab !== k; });
  }));
  $$('[data-close]').forEach(b => b.addEventListener('click', () => { closeModal(b.dataset.close); if (b.dataset.close !== 'playerModal') document.body.style.overflow = ''; }));
  $('#brandBtn').addEventListener('click', () => setTab('home'));
  $('#adultGateYes').addEventListener('click', () => { S.adultEntered = true; closeModal('adultGateModal'); setTab('adult'); }); /* v135: session-only — no longer remembered */
  $('#adultGateNo').addEventListener('click', () => { closeModal('adultGateModal'); document.body.style.overflow = ''; toast(t('adultGateDeny')); });
  /* v139: Clear History — confirm modal, then wipe local history only. */
  $('#clearHistoryBtn').addEventListener('click', () => showModal('clearHistoryModal'));
  $('#clearHistoryOk').addEventListener('click', () => { S.history = []; LS.set('history', S.history); closeModal('clearHistoryModal'); renderGrid(); });
  $('#clearHistoryCancel').addEventListener('click', () => closeModal('clearHistoryModal'));
  // v215: actor search — the search box now names actors in its placeholder.
  // The cast match itself is v146: filteredItems() + feedAdultItems() already
  // match (it.cast || []).join(' '); v215 backfills cast for the newest 200
  // movies so that match has data to find. No player code touched.
  $('#searchInput').addEventListener('input', debounce(ev => {
    S.query = ev.target.value.trim(); S.gridShown = 24;
    if (S.tab === 'archive') { S.iaItems = []; S.iaPage = 0; S.iaDone = false; S.iaQuery = S.query; loadIaPage(1, S.query); }
    else if (S.tab === 'adult') { S.adultItems = []; S.adultPage = 0; S.adultDone = false; S.adultQuery = S.query; const g = $('#grid'); if (g) g.textContent = ''; const ge = $('#gridEmpty'); if (ge) ge.hidden = true; loadAdultPage(1, S.query); }
    else if (S.tab === 'livetv') { renderLiveTv(); } /* LIVE_TV_ONLY_V324 */
    else { renderGrid(); if (S.query.length >= 2) renderSearchIa(); }
  }, 350));
  $('#searchClear').addEventListener('click', () => { $('#searchInput').value = ''; S.query = ''; if (S.tab === 'adult') { S.adultItems = []; S.adultPage = 0; S.adultDone = false; S.adultQuery = ''; const g = $('#grid'); if (g) g.textContent = ''; loadAdultPage(1, ''); } else renderGrid(); });
  setupVoiceSearch(); /* v256 */
  /* DESKTOP_CLEAR_SEARCH_V395: / or Ctrl/Cmd+K jumps to search from anywhere
     (not while typing or in the player); Escape inside search clears it. */
  document.addEventListener('keydown', ev => {
    const inp = $('#searchInput'); if (!inp) return;
    const tag = ev.target && ev.target.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable);
    if (ev.key === 'Escape' && ev.target === inp && inp.value) { ev.preventDefault(); $('#searchClear').click(); inp.focus(); return; }
    if (typing || !$('#playerModal').hidden) return;
    if (ev.key === '/' || ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k')) { ev.preventDefault(); inp.focus(); inp.select(); }
  });
  // v172: infinite scroll — one loader for every tab. #loadMore is now a
  // hidden sentinel (kept in layout so the observer can see it): scrolling
  // near it loads the next batch, no tap needed. A tap still works as a
  // fallback (e.g. where IntersectionObserver is unavailable). Batch size
  // stays 24 (50 for Live TV custom channels).
  function loadMoreItems() {
    if (S.tab === 'archive') { if (!S.iaDone && !S.iaLoading) loadIaPage(S.iaPage + 1, S.iaQuery); }
    else if (S.tab === 'adult') { if (!S.adultDone && !S.adultLoading) loadAdultPage(S.adultPage + 1, S.adultQuery); }
    else if (S.tab === 'livetv') { S.liveCustomShown += 50; renderLiveTv(); } /* LIVE_TV_ONLY_V324 */
    else { S.gridShown += 24; renderGrid(); }
  }
  $('#loadMore').addEventListener('click', loadMoreItems);
  let lmObs = null;
  function armInfiniteScroll() {
    const btn = $('#loadMore');
    if (!btn || !('IntersectionObserver' in window)) return; // no IO: tap-to-load stays
    btn.style.visibility = 'hidden'; // sentinel stays in layout, so it can be observed
    if (lmObs) lmObs.disconnect();
    lmObs = new IntersectionObserver(entries => {
      if (!entries.some(en => en.isIntersecting)) return;
      const b = $('#loadMore');
      if (!b || b.style.display === 'none') return; // nothing more to load
      lmObs.unobserve(b); // re-arm after this batch renders, so a still-visible sentinel keeps loading
      loadMoreItems();
      setTimeout(() => { if (b.isConnected && lmObs) lmObs.observe(b); }, 300);
    }, { rootMargin: '600px' });
    lmObs.observe(btn);
  }
  armInfiniteScroll();
  [['#filterGenre', 'genre'], ['#filterLang', 'lang'], ['#filterIndustry', 'industry'], ['#filterCountry', 'country'], ['#filterYear', 'year'], ['#filterProvider', 'provider'], ['#filterStudio', 'studio'], ['#filterSort', 'sort']].forEach /* MASTER_PLAN_STAGE21_V383 */(([sel, key]) => {
    $(sel).addEventListener('change', ev => { S.filters[key] = ev.target.value; S.gridShown = 24; renderGrid(); });
  });
  const _fa=$('#filterARated'); if(_fa)_fa.addEventListener('change',ev=>{S.filters.aRated=ev.target.value==='1';S.gridShown=24;renderAll();}); /* MASTER_PLAN_STAGE25_V387 */
  $('#filterSort').value = S.filters.sort; // v130: default sort is 'newest' — show it in the dropdown, not the HTML first option ('rating')
  // v317 TRENDING_LABEL_V317: "সব দেখুন / View all ›" premium pills (was odd "Show All" even in Bengali)
  // v110: section pills on the section headers — Trending opens the
  // Movies tab newest-first, Continue opens History, the grid reveals all
  // filtered titles at once.
  const showAll = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
  showAll('#trendingShowAll', () => { S.filters.sort = 'newest'; $('#filterSort').value = 'newest'; setTab('movies'); });
  showAll('#continueShowAll', () => setTab('history'));
  /* MASTER_PLAN_STAGE9_V371 (master plan §2 See All for every Home row):
     each pill opens the real full list — Recently = newest sort,
     Downloadable = real downloadable-only filter, Top Rated = rating
     sort, Hidden Gems = year sort. No fake lists. */
  const mgSeeAll=(sort,dl,ar)=>{S.filters.downloadable=!!dl;S.filters.aRated=!!ar;const fa=$('#filterARated');if(fa)fa.value=ar?'1':'';if(sort){S.filters.sort=sort;const fs=$('#filterSort');if(fs)fs.value=sort;}S.gridShown=48;renderAll();const g=$('#gridSec')||$('#grid');if(g)g.scrollIntoView({behavior:'smooth',block:'start'});}; /* MASTER_PLAN_STAGE25_V387 */
  showAll('#recentShowAll', () => mgSeeAll('newest',false));
  showAll('#latestSeriesShowAll', () => setTab('series')); /* ROADMAP_PHASE56_V437 */
  showAll('#latestNatokShowAll', () => setTab('natok')); /* ROADMAP_PHASE56_V437 */
  showAll('#downloadShowAll', () => mgSeeAll('newest',true));
  showAll('#topRatedShowAll', () => mgSeeAll('rating',false));
  showAll('#gemsShowAll', () => mgSeeAll('year',false));
  showAll('#telefilmShowAll', () => { S.filters.genre='Telefilm'; const fg=$('#filterGenre'); if(fg)fg.value='Telefilm'; S.filters.sort='newest'; const fs=$('#filterSort'); if(fs)fs.value='newest'; S.gridShown=48; renderAll(); const g=$('#gridSec')||$('#grid'); if(g)g.scrollIntoView({behavior:'smooth',block:'start'}); }); /* MASTER_PLAN_STAGE26_V388 */
  showAll('#docuShowAll', () => { S.filters.genre='Documentary'; const fg=$('#filterGenre'); if(fg)fg.value='Documentary'; S.filters.sort='newest'; const fs=$('#filterSort'); if(fs)fs.value='newest'; S.gridShown=48; renderAll(); const g=$('#gridSec')||$('#grid'); if(g)g.scrollIntoView({behavior:'smooth',block:'start'}); }); /* MASTER_PLAN_STAGE27_V389 */
  showAll('#horrorShowAll', () => { S.filters.genre='Horror'; const fg=$('#filterGenre'); if(fg)fg.value='Horror'; S.filters.sort='newest'; const fs=$('#filterSort'); if(fs)fs.value='newest'; S.gridShown=48; renderAll(); const g=$('#gridSec')||$('#grid'); if(g)g.scrollIntoView({behavior:'smooth',block:'start'}); }); /* MASTER_PLAN_STAGE29_V391 */
  showAll('#comedyShowAll', () => { S.filters.genre='Comedy'; const fg=$('#filterGenre'); if(fg)fg.value='Comedy'; S.filters.sort='newest'; const fs=$('#filterSort'); if(fs)fs.value='newest'; S.gridShown=48; renderAll(); const g=$('#gridSec')||$('#grid'); if(g)g.scrollIntoView({behavior:'smooth',block:'start'}); }); /* MASTER_PLAN_STAGE30_V392 */
  showAll('#animationShowAll', () => { S.filters.genre='Animation'; const fg=$('#filterGenre'); if(fg)fg.value='Animation'; S.filters.sort='newest'; const fs=$('#filterSort'); if(fs)fs.value='newest'; S.gridShown=48; renderAll(); const g=$('#gridSec')||$('#grid'); if(g)g.scrollIntoView({behavior:'smooth',block:'start'}); }); /* MASTER_PLAN_STAGE28_V390 */
  showAll('#aRatedShowAll', () => mgSeeAll('rating',false,true)); /* MASTER_PLAN_STAGE25_V387 */
  showAll('#gridShowAll', () => { S.gridShown = filteredItems().length; renderGrid(); });
  const ps = $('#providerSearch'); if (ps) ps.addEventListener('input', ev => { S.providerQuery = ev.target.value.trim(); renderProviders(); });
  $('#settingsBtn').addEventListener('click', () => { buildSettingsModal(); showModal('settingsModal'); });
  $('#adminBtn').addEventListener('click', openAdmin);
  $('#setLang').addEventListener('change', ev => { S.settings.lang = ev.target.value; saveSettings(); applySettings(); buildFilterOptions(); renderAll(); buildSettingsModal(); });
  $('#setDensity').addEventListener('change', ev => { S.settings.density = ev.target.value; saveSettings(); applySettings(); });
  $('#setHero').addEventListener('change', ev => { S.settings.hero = ev.target.checked; saveSettings(); applySettings(); renderHero(); restartHeroTimer(); });
  $('#setAutoNext').addEventListener('change', ev => { S.settings.autoNext = ev.target.checked; saveSettings(); });
  // v116: TMDb connect button removed with the Discover tab (discoverSec
  // is gone from index.html, so $('#tmdbConnect') would be null here).
  $('#adminLoginBtn').addEventListener('click', mgAdminLogin);
  $('#adminPassword').addEventListener('keydown', ev => { if (ev.key === 'Enter') mgAdminLogin(); });
  $('#adminLockBtn').addEventListener('click', async () => { clearAdminSession(); try { await (await mgSupabase()).auth.signOut(); } catch (_) {} $('#adminPanel').hidden = true; $('#supabaseAdminLogin').hidden = false; closeModal('adminModal'); toast(t('lockNow')); });
  $('#wipeBtn').addEventListener('click', async () => {
    if (!confirm(t('confirmDelete'))) return;
    Object.keys(localStorage).filter(k => k.startsWith('cg_')).forEach(k => localStorage.removeItem(k));
    await IDB.clear();
    location.reload();
  });
  $('#titleForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    const msg = $('#oaMsg');
    const parsed = mgOwnerParseLink($('#tfVideo').value);
    const eps = mgOwnerEpisodes($('#tfEpisodes').value);
    if ((!parsed || parsed.type === 'unknown') && !eps.length) {
      if (msg) msg.textContent = '⚠ লিংকটা চেনা যায়নি — যেকোনো সাইটের ভিডিও লিংক পেস্ট করুন (YouTube / Facebook / Vimeo / Drive / MP4 / .m3u8)।'; /* OWNER_ANY_SITE_LINK_V405 */
      toast('লিংকটা ঠিক করুন'); return;
    }
    const base = (parsed && parsed.type !== 'unknown') ? parsed
      : { type: eps[0].youtubeId ? 'youtube' : 'file', youtubeId: eps[0].youtubeId, videoUrl: eps[0].videoUrl, embedUrl: eps[0].embedUrl || '', sourceUrl: eps[0].sourceUrl || '', poster: eps[0].poster }; /* OWNER_ANY_SITE_LINK_V405 */
    await mgOwnerAutoFill(); if (!$('#tfVideo').value.trim()) await mgOwnerNameAutoFill(); /* OWNER_AUTOFILL_V359 */
    if (!$('#tfName').value.trim() && base.pageLink) $('#tfName').value = mgOwnerNameFromLink(base, $('#tfVideo').value) || 'ওয়েবসাইট লিংক'; /* OWNER_PAGE_LINK_V406 */
    if (!$('#tfName').value.trim()) { if (msg) msg.textContent = '⚠ নামটা লিখুন।'; $('#tfName').focus(); return; }
    if (eps.length && $('#tfKind').value === 'movie') $('#tfKind').value = 'series';
    const item = mgOwnerBuildItem(base, eps);
    const res = await mgOwnerSaveItem(item);
    if (res.dup) { if (msg) msg.textContent = 'ℹ️ এটা আগেই যোগ করা আছে: ' + res.dup.name; toast('আগেই আছে'); return; }
    mgOwnerResetForm();
    toast('✅ যোগ হয়েছে: ' + item.name);
    if (msg && item.pageLink) msg.textContent = item.adult
      ? '✅ পেজ লিংক সেভ হয়েছে — 🔞 18+ ট্যাবে সবার আগে দেখাবে (Recently Added-এ আসবে না)। Admin-এর নিচের তালিকায় ✏️ চেপে আসল নাম লিখে দিলে খুঁজে পাওয়া সহজ হবে।'
      : '✅ পেজ লিংক সেভ হয়েছে — Home-এর Recently Added-এ সবার আগে দেখাবে। নামটা ঠিক না থাকলে Admin-এর নিচের তালিকায় ✏️ চেপে আসল নাম লিখে দিন। ভেতরে না চললে মুভিতে টাপ করে সোর্স খুলুন।'; /* OWNER_PAGE_LINK_NAME_FIX_V407 */
    else if (msg) msg.textContent = res.cloud
      ? '✅ সাইটে যোগ হয়েছে, সবার জন্য সেভ হয়েছে। Home-এর Recently Added-এ সবার আগে দেখাবে, নিচের তালিকায় ▶ চাপলেই চলবে।'
      : '✅ এই ফোনে যোগ হয়েছে — Home-এর Recently Added-এ সবার আগে দেখাবে। সবার জন্য যেতে Admin লগইন লাগবে — লগইন করে আবার সেভ করুন।';
  });
  /* OWNER_ADD_ANYTHING_V338 bindings */
  let oaDebounce = null;
  const oaLink = $('#tfVideo');
  if (oaLink) {
    oaLink.addEventListener('input', () => { clearTimeout(oaDebounce); oaDebounce = setTimeout(mgOwnerAutoFill, 450); });
    oaLink.addEventListener('paste', () => setTimeout(mgOwnerAutoFill, 60));
  }
  const oaName = $('#tfName');
  if (oaName) { let oaNameT = null; oaName.addEventListener('input', () => { oaName.dataset.oaAuto = ''; clearTimeout(oaNameT); oaNameT = setTimeout(mgOwnerNameAutoFill, 700); }); }
  ['#tfYear', '#tfLang', '#tfGenre', '#tfIndustry', '#tfCountry', '#tfCast', '#tfDesc'].forEach(sel => { const el = $(sel); if (el) el.addEventListener('input', () => { el.dataset.oaAuto = ''; }); });
  const oaPoster = $('#tfPoster');
  if (oaPoster) oaPoster.addEventListener('input', () => {
    const img = $('#oaPosterPreview'); const v = oaPoster.value.trim();
    if (img && v) { $('#oaPreview').hidden = false; img.style.display = ''; img.src = v; }
  });
  const oaPosterFile = $('#tfPosterFile');
  if (oaPosterFile) oaPosterFile.addEventListener('change', () => {
    const file = oaPosterFile.files && oaPosterFile.files[0]; if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 720 / (img.naturalWidth || 720));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.82);
      $('#tfPoster').value = data;
      $('#oaPreview').hidden = false;
      const prev = $('#oaPosterPreview'); prev.style.display = ''; prev.src = data;
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  });
  const oaPaste = $('#tfPasteBtn');
  if (oaPaste) oaPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) { $('#tfVideo').value = text.trim(); mgOwnerAutoFill(); }
      else toast('কপি করা কিছু নেই — লিংকটা কপি করে আসুন');
    } catch (e) { $('#tfVideo').focus(); toast('বক্সে লং-প্রেস করে Paste চাপুন'); }
  });
  const oaTest = $('#tfTestBtn');
  if (oaTest) oaTest.addEventListener('click', async () => {
    const parsed = await mgOwnerAutoFill();
    const eps = mgOwnerEpisodes($('#tfEpisodes').value);
    if ((!parsed || parsed.type === 'unknown') && !eps.length) { toast('আগে ঠিক লিংক দিন'); return; }
    const base = (parsed && parsed.type !== 'unknown') ? parsed
      : { type: 'file', youtubeId: eps[0].youtubeId, videoUrl: eps[0].videoUrl, embedUrl: eps[0].embedUrl || '', sourceUrl: eps[0].sourceUrl || '', poster: eps[0].poster }; /* OWNER_ANY_SITE_LINK_V405 */
    if (!$('#tfName').value.trim()) $('#tfName').value = mgOwnerNameFromLink(base, $('#tfVideo').value) || 'টেস্ট';
    if (base.pageLink) toast('🌐 পেজ লিংক টেস্ট — ভেতরে না চললে সোর্স খুলুন');
    openPlayer(mgOwnerBuildItem(base, eps));
  });
  const oaCancel = $('#tfCancelEditBtn');
  if (oaCancel) oaCancel.addEventListener('click', mgOwnerResetForm);
  const oaBulk = $('#oaBulkBtn');
  if (oaBulk) oaBulk.addEventListener('click', async () => {
    const lines = $('#oaBulkText').value.split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 100);
    const bmsg = $('#oaBulkMsg');
    if (!lines.length) { bmsg.textContent = 'আগে লিংকগুলো দিন।'; return; }
    oaBulk.disabled = true;
    let added = 0, dup = 0, bad = 0;
    const savedName = $('#tfName').value, savedLink = $('#tfVideo').value, savedPoster = $('#tfPoster').value;
    for (const line of lines) {
      const parsed = mgOwnerParseLink(line);
      if (!parsed || parsed.type === 'unknown') { bad++; continue; }
      const meta = await mgOwnerFetchMeta(parsed);
      $('#tfName').value = (meta.name || mgOwnerNameFromLink(parsed, line) || 'নাম ছাড়া').slice(0, 200);
      $('#tfVideo').value = line; $('#tfPoster').value = '';
      const item = mgOwnerBuildItem(parsed, []);
      /* OWNER_AUTOFILL_V359: bulk adds get full details + clearest poster too */
      if (meta.year) item.year = meta.year;
      if (meta.language && !item.language) item.language = meta.language;
      if (meta.genre && !item.genre) item.genre = meta.genre;
      if (meta.industry && !item.industry) item.industry = meta.industry;
      if (meta.country && !item.country) item.country = meta.country;
      if (meta.cast && !(item.cast || []).length) item.cast = meta.cast;
      if (meta.description && !item.description) item.description = meta.description;
      if (meta.poster) item.poster = meta.poster;
      item.id = 'owner-' + Date.now() + '-' + added + '-' + Math.floor(Math.random() * 1e6);
      const res = await mgOwnerSaveItem(item);
      if (res.dup) dup++; else added++;
      bmsg.textContent = 'যোগ হচ্ছে… ' + added + 'টা হয়েছে';
    }
    $('#tfName').value = savedName; $('#tfVideo').value = savedLink; $('#tfPoster').value = savedPoster;
    oaBulk.disabled = false;
    bmsg.textContent = '✅ ' + added + 'টা যোগ হয়েছে' + (dup ? ' · ' + dup + 'টা আগেই ছিল' : '') + (bad ? ' · ' + bad + 'টা লিংক চেনা যায়নি' : '');
    if (added) $('#oaBulkText').value = '';
  });

  /* AI_IMPORT_V339 bindings */
  const aiPrompt = $('#aiPromptBtn');
  if (aiPrompt) aiPrompt.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(MG_AI_IMPORT_PROMPT); toast('✅ কপি হয়েছে — ChatGPT / যেকোনো AI-কে পাঠান'); }
    catch (e) { $('#aiImportText').value = MG_AI_IMPORT_PROMPT; toast('লেখাটা বক্সে দিয়েছি — কপি করে নিন'); }
  });
  const aiPaste = $('#aiPasteBtn');
  if (aiPaste) aiPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) { $('#aiImportText').value = text; window.__aiImportItems = null; mgAiPreviewImport(); }
      else toast('কপি করা কিছু নেই — AI-এর উত্তরটা কপি করে আসুন');
    } catch (e) { $('#aiImportText').focus(); toast('বক্সে লং-প্রেস করে Paste চাপুন'); }
  });
  const aiPrev = $('#aiPreviewBtn');
  if (aiPrev) aiPrev.addEventListener('click', () => { window.__aiImportItems = null; mgAiPreviewImport(); });
  const aiImp = $('#aiImportBtn');
  if (aiImp) aiImp.addEventListener('click', mgAiRunImport);
  const aiText = $('#aiImportText');
  if (aiText) aiText.addEventListener('input', () => { window.__aiImportItems = null; });
  buildChannelForm();
  $('#cfType').addEventListener('change', () => { $('#cfSrc').placeholder = $('#cfType').value === 'hls' ? t('cfSrcHls') : t('cfSrcYt'); syncHlsTestRow(); });
  $('#hlsTestBtn').addEventListener('click', testHlsLink);
  // v34: check my channels + delete dead ones / delete all my channels
  $('#myCheckBtn').addEventListener('click', myCheckAll);
  $('#myCheckStopBtn').addEventListener('click', () => { myCheckStop = true; });
  $('#myDelDeadBtn').addEventListener('click', myDeleteDead);
  $('#myDelAllBtn').addEventListener('click', myDeleteAll);
  $('#myExportBtn').addEventListener('click', myExportChannels);
  // v29: playlist import
  $('#plFetchBtn').addEventListener('click', plLoadFromUrl);
  $('#plPasteBtn').addEventListener('click', plLoadFromText);
  $('#plImportBtn').addEventListener('click', plImportSelected);
  $('#plGroup').addEventListener('change', plRenderPreview);
  $('#plPreview').addEventListener('change', plUpdateCount);
  $('#plPresets').addEventListener('click', (ev) => {
    const b = ev.target.closest('.pl-preset'); if (!b) return;
    $('#plUrl').value = b.dataset.url;
    plLoadFromUrl();
  });
  $('#channelForm').addEventListener('submit', ev => {
    ev.preventDefault();
    const name = $('#cfName').value.trim();
    const cat = $('#cfCat').value;
    const type = $('#cfType').value;
    const src = $('#cfSrc').value.trim();
    if (!name) return;
    let ch = null;
    if (type === 'youtube') {
      // Accept a bare 11-char ID, a watch?v=… link, or a youtu.be/… link.
      const vm = src.match(/[?&]v=([A-Za-z0-9_-]{11})(?:[&#]|$)/) || src.match(/youtu\.be\/([A-Za-z0-9_-]{11})(?:[?&#]|$)/) || src.match(/^([A-Za-z0-9_-]{11})$/);
      if (!vm) { toast(t('chInvalid')); return; }
      const id = vm[1];
      if (customChannels().some(x => x.youtubeId === id)) { toast(t('chExists')); return; }
      ch = { id: 'live-custom-' + id, name: name.slice(0, 200), nameBn: name.slice(0, 200), cat, youtubeId: id, custom: true };
    } else {
      if (!/^https?:\/\/.+\.m3u8(\?[^#]*)?(#.*)?$/i.test(src)) { toast(t('chInvalid')); return; }
      if (customChannels().some(x => x.hlsUrl === src)) { toast(t('chExists')); return; }
      ch = { id: 'live-custom-' + Date.now(), name: name.slice(0, 200), nameBn: name.slice(0, 200), cat, hlsUrl: src, custom: true };
    }
    customChannels().push(ch);
    LS.set('customChannels', customChannels());
    ev.target.reset();
    buildChannelForm();
    renderCustomChannels(); if (S.tab === 'livetv') renderLiveTv();
    toast(t('chAdded'));
  });
  $('#upAddBtn').addEventListener('click', saveUpload);
  $('#repoAddBtn').addEventListener('click', () => { const u = $('#repoUrl').value.trim(); if (u) addCustomRepo(u); });
  $('#jsonImportBtn').addEventListener('click', () => importJsonText($('#jsonImport').value));
  $('#megaSyncBtn').addEventListener('click', () => syncMegaRepo(true));
  // v172: the old scroll listener that auto-loaded adult/archive pages is
  // gone — the #loadMore IntersectionObserver above owns every tab now, so
  // adult/archive cannot double-fire from two triggers.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderContinue(); });
}
/* ---------------- Guide + Site Status (v155) ---------------- */
/* In-site helper (user 2026-12-08): a floating "?" opens a guide panel
   with plain-language steps, plus the site's live status — so the site
   guides visitors and shows what's wrong where even when the owner is
   away. Status comes from data/status.json (refreshed by the 15-min
   health watch); local counts are the fallback when the fetch fails. */
const GUIDE_TOPICS = [
  { key: 'guidePlay', steps: ['guidePlayS1', 'guidePlayS2', 'guidePlayS3'] },
  { key: 'guideContinue', steps: ['guideContinueS1', 'guideContinueS2', 'guideContinueS3', 'guideContinueS4'] },
  { key: 'guideLive', steps: ['guideLiveS1', 'guideLiveS2', 'guideLiveS3'] },
  { key: 'guideStuck', steps: ['guideStuckS1', 'guideStuckS2', 'guideStuckS3', 'guideStuckS4'] },
  { key: 'guideSearch', steps: ['guideSearchS1', 'guideSearchS2'] },
  { key: 'guideWatch', steps: ['guideWatchS1', 'guideWatchS2', 'guideWatchS3'] },
  { key: 'guideDownload', steps: ['guideDownloadS1', 'guideDownloadS2'] },
  { key: 'guideAdult', steps: ['guideAdultS1', 'guideAdultS2', 'guideAdultS3'] },
];
let siteStatus = null; // parsed data/status.json, or null (fallback below)
let guideTopic = null; // currently open topic key, or null
function statusFallback() {
  const c = S.catalog || [];
  const n = k => c.filter(x => x.kind === k).length;
  return { version: APP_VERSION, checkedAt: null, titles: { total: c.length, movies: n('movie'), series: n('series'), natoks: n('natok') }, liveChannels: (typeof LIVE_CHANNELS !== 'undefined' ? LIVE_CHANNELS.length : 0), recentFixes: [] };
}
function fmtCheckedAt(iso) {
  if (!iso) return t('statusUnknown');
  try { return new Date(iso).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return String(iso); }
}
async function loadSiteStatus() {
  try {
    const d = await fetchJSON('data/status.json?v=' + Date.now(), 8000);
    if (d && typeof d === 'object' && d.titles) siteStatus = d;
  } catch (e) { /* offline/stale — fallback below */ }
  renderSiteStatus();
}
function renderSiteStatus() {
  const st = Object.assign({}, siteStatus || statusFallback());
  const _c = mgCatalogCounts(); /* PROBLEM_FIX_V325: counts/version/channels always from loaded data, checkedAt/fixes from status.json */
  if (_c.total > 0) st.titles = _c;
  st.version = APP_VERSION;
  if (typeof LIVE_CHANNELS !== 'undefined' && LIVE_CHANNELS.length) st.liveChannels = LIVE_CHANNELS.length;
  const strip = $('#statusStrip');
  if (strip) strip.textContent = st.version + ' \u00b7 ' + st.titles.total + ' ' + t('statusTitles') + ' \u00b7 ' + st.liveChannels + ' ' + t('statusChannels') + ' \u00b7 ' + t('statusChecked') + ': ' + fmtCheckedAt(st.checkedAt);
  const sec = $('#statusStripSec'); if (sec) sec.hidden = !(st.titles.total > 0); // stay hidden until real counts exist
}
function renderGuide() {
  const list = $('#guideTopics'); if (!list) return;
  list.textContent = '';
  for (const tp of GUIDE_TOPICS) {
    const b = h('button', { type: 'button', class: 'guide-topic' + (guideTopic === tp.key ? ' open' : '') });
    b.append(h('span', { class: 'guide-topic-t', text: t(tp.key) }));
    b.append(h('span', { class: 'guide-topic-c', text: guideTopic === tp.key ? '\u25be' : '\u203a' }));
    b.addEventListener('click', () => { guideTopic = guideTopic === tp.key ? null : tp.key; renderGuide(); });
    list.append(b);
  }
  const wrap = $('#guideStepsWrap');
  if (wrap) {
    const tp = GUIDE_TOPICS.find(x => x.key === guideTopic);
    wrap.hidden = !tp;
    if (tp) {
      $('#guideStepsTitle').textContent = t(tp.key);
      const ol = $('#guideSteps'); ol.textContent = '';
      for (const s of tp.steps) ol.append(h('li', { text: t(s) }));
    }
  }
}
function openGuide() { renderSiteStatus(); renderGuide(); showModal('guideModal'); }
function bindGuideFab() {
  const fab = $('#guideFab'); if (!fab) return;
  fab.setAttribute('aria-label', t('guideTitle'));
  fab.addEventListener('click', openGuide);
  // Hide the button while the player is open — it must never cover player controls.
  const pm = $('#playerModal');
  const sync = () => { fab.hidden = !pm.hidden; };
  if (pm && window.MutationObserver) new MutationObserver(sync).observe(pm, { attributes: true, attributeFilter: ['hidden'] });
  sync();
}

/* v180: #play= handoff from player.html — every video plays in the site's
   own main player. player.html only finds/chooses videos; playback lives
   here. Local files never arrive here (blob URLs die on navigation). */
function hashStr(s) { // same algorithm as player.js hash() — 'pl:' ids must match
  let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return 'h' + Math.abs(h).toString(36);
}
function handlePlayHash() {
  const m = (location.hash || '').match(/^#play=(yt:.+|url:.+)$/);
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  // v185: a video chosen in the embedded finder — close the finder modal
  // so the main player opens on top (finder playback stops via its observer).
  const fm = document.getElementById('finderModal');
  if (fm && !fm.hidden) { fm.hidden = true; document.body.style.overflow = ''; }
  const raw = m[1];
  const today = new Date(); const pad = n => String(n).padStart(2, '0');
  const addedDate = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  let item = null;
  if (raw.startsWith('yt:')) {
    const id = raw.slice(3);
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    const played = (LS.get('played', []) || []).find(r => r.id === 'yt:' + id);
    item = { id: 'yt:' + id, youtubeId: id, name: (played && played.name) || 'YouTube ভিডিও', poster: (played && played.poster) || ('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'), kind: 'movie', language: '', addedDate };
    // Resolve the real title via oEmbed so the player + History show the
    // video's name instead of the placeholder.
    fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id) + '&format=json').then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.title) return;
      item.name = j.title;
      if (j.thumbnail_url) item.poster = j.thumbnail_url;
      if (P.item === item) { const t = document.getElementById('playerTitle'); if (t) t.textContent = j.title; }
      const played2 = LS.get('played', []) || [];
      const i = played2.findIndex(r => r.id === item.id);
      if (i >= 0) { played2[i].name = j.title; if (j.thumbnail_url) played2[i].poster = j.thumbnail_url; LS.set('played', played2); }
    }).catch(() => {});
  } else {
    let url = '';
    try { url = decodeURIComponent(raw.slice(4)); } catch (e) { return; }
    if (!/^https?:\/\//i.test(url)) return;
    const pid = 'pl:' + hashStr(url);
    const played = (LS.get('played', []) || []).find(r => r.id === pid);
    let name = (played && played.name) || '';
    if (!name) { try { name = decodeURIComponent(url.split('/').pop().split('?')[0] || url); } catch (e) { name = url; } }
    // custom:true — a video the user chose in the Player page, same trust
    // as a user upload: resolveCandidates accepts any https videoUrl.
    item = { id: pid, videoUrl: url, name, poster: null, kind: 'movie', language: '', custom: true, addedDate };
  }
  if (!item) return;
  // Safety net — player.html normally mirrors the record before navigating —
  // so History + Continue Watching pick the video up even from a bare link.
  const playedAll = LS.get('played', []) || [];
  if (!playedAll.some(r => r.id === item.id)) {
    playedAll.unshift({ id: item.id, youtubeId: item.youtubeId || '', videoUrl: item.videoUrl || '', name: item.name, poster: item.poster || null, kind: 'movie', language: '', custom: !!item.custom, addedDate });
    LS.set('played', playedAll.slice(0, 50));
  }
  openPlayer(item);
}

async function init() {
  S.library = []; S.uploadItems = [];
  applySettings();
  bindEvents(); bindPlayer();
  setTimeout(()=>{try{ensureYtApi()}catch(e){}},2500); /* PERF_DEEP_V323: YT API warm-up after first paint, not during entry */
  bindGuideFab(); loadSiteStatus(); // v155: guide button + status fetch (background; fallback shows first)
  // Start the shared cloud catalog request immediately, but never make
  // visitors wait for thousands of remote rows before seeing the site.
  // The baked catalog is the fast first paint; cloud-only titles merge in
  // as soon as the background request finishes.
  await Promise.all([loadBakedProviders(), loadBakedCatalog()]); /* LOAD_FIX_V434: parallel, providers fetch no longer serial-blocks catalog */
  await loadUploads();
  LS.set('repos', S.customRepos); // persist the owner's pre-loaded repos
  /* MASTER_PLAN_STAGE4_V366: import a shared watchlist link (?wl=...). */
  try{
    const _wl=new URLSearchParams(location.search).get('wl');
    if(_wl){
      const dec=decodeURIComponent(escape(atob(_wl.replace(/-/g,'+').replace(/_/g,'/'))));
      const keys=dec.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,200);
      let added=0;
      for(const k of keys){ if(!S.watchlist.has(k)){S.watchlist.add(k);added++} }
      if(added){LS.set('watchlist',[...S.watchlist]);toast('🔗 Shared watchlist থেকে '+added+'টি যোগ হয়েছে')}
      history.replaceState(null,'',location.pathname+location.hash);
    }
  }catch(e){}
  renderAll();
  restartHeroTimer();
  const _idle=window.requestIdleCallback?cb=>requestIdleCallback(cb,{timeout:4000}):cb=>setTimeout(cb,1500);
  _idle(()=>{ /* PERF_DEEP_V323: heavy background loads only when phone is idle */
    loadOpenMoviesFeed(); mgLoadDeadLinks(); /* DEAD_LINK_AUTO_RESTORE_V360 */
    mgCloudLoadTitles().then((count)=>{if(count>0){refreshLibrary();renderAll()}}).catch(()=>{});
    syncMegaRepo(true);
    loadCustomRepos();
  });
  // v171: restore the tab the user was on (saved by setTab) so a refresh
  // stays on the same tab instead of Home. Unknown/stale names fall back
  // to Home; 'discover'/'archive' are normalised inside setTab. 18+ still
  // goes through its every-tap age gate (v135) — setTab('adult') shows the
  // modal and stays on Home until Yes is tapped.
  // v173: a saved 'adult' tab restores ONLY on a reload. On a fresh entry
  // the 18+ warning must not pop up uninvited — the user opens the site
  // and gets the gate before tapping anything. A reload from 18+ still
  // returns there (through the v135 gate, Yes to enter). Other tabs
  // restore as before.
  const VALID_TABS = ['home', 'movies', 'series', 'natok', 'cartoon', 'livetv', 'watchlist', 'history', 'adult'];
  const savedTab = LS.get('tab', 'home');
  const navType = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
  const restoreTab = (savedTab === 'adult' && navType !== 'reload') ? 'home' : savedTab;
  /* TAB_DEEPLINK_V490: ?tab= deep link (APK shortcuts / shared links).
     Explicit URL wins over the saved tab; aliases live->livetv etc.;
     unknown values fall back to the saved tab. 'adult' still goes
     through the every-tap age gate inside setTab (never bypassed).
     A ?watch= title link keeps priority for its detail modal. */
  const TAB_ALIASES = { live: 'livetv', 'live-tv': 'livetv', tv: 'livetv', movie: 'movies', natoks: 'natok', serieses: 'series', cartoons: 'cartoon', list: 'watchlist' };
  let urlTab = '';
  try { urlTab = (new URLSearchParams(location.search).get('tab') || '').toLowerCase().trim(); } catch (e) {}
  urlTab = TAB_ALIASES[urlTab] || urlTab;
  const startTab = VALID_TABS.includes(urlTab) ? urlTab
    : (VALID_TABS.includes(restoreTab) ? restoreTab : 'home');
  setTab(startTab);
  // v23: custom repos used to be fetched (up to 6 sequential network
  // round-trips) BEFORE the first paint. They only feed the providers
  // section below the fold, so load them after the first render instead;
  // loadProviderFeed re-renders the library when a feed arrives.
  // v180: a video chosen in player.html opens here in the main player.
  try { handlePlayHash(); } catch (e) {}
}
document.addEventListener('DOMContentLoaded', init);
// v185: the embedded finder hands off with location.hash = 'play=...' (no
// reload) — handle it the same way as the init-time #play= hash.
window.addEventListener('hashchange', () => { try { handlePlayHash(); } catch (e) {} });

// v236: "Install app" button — captures Chrome's install prompt so visitors
// can install from the site itself (header pill + Guide panel). Hidden when
// already running as the installed app; if no prompt is available (iOS,
// already dismissed, desktop), the tap shows manual instructions instead.
(function () {
  let deferredPrompt = null;
  const btns = () => [$('#installBtn'), $('#installBtnGuide')].filter(Boolean);
  const isStandalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  // Header pill hides only inside the installed app; the Guide button
  // always stays so the install option is always findable (v266).
  const refresh = () => {
    const h = $('#installBtn'); if (h) h.hidden = isStandalone();
    const g = $('#installBtnGuide'); if (g) g.hidden = false;
  };
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const h = $('#installBtn'); if (h) h.hidden = true;
    toast(t('installDone'));
  });
  const onTap = async () => {
    if (isStandalone()) { toast(t('installDone')); return; }
    if (deferredPrompt) {
      const p = deferredPrompt; deferredPrompt = null;
      try {
        p.prompt();
        const choice = await p.userChoice;
        if (choice && choice.outcome === 'accepted') { const h = $('#installBtn'); if (h) h.hidden = true; }
      } catch (e) { toast(t('installHint'), 7000); }
    } else {
      toast(t('installHint'), 7000);
    }
  };
  btns().forEach(b => b.addEventListener('click', onTap));
  refresh();
  window.addEventListener('load', refresh);
})();


// v238: complaint box — visitors report a problem / request a title.
// Instant auto-reply with real fix steps per category, the message is
// kept on this device (cg_complaints) and emailed to the owner via
// FormSubmit's free AJAX endpoint (no secret in the page; the owner
// activates the address once from the first activation email).
// Movie requests are also queued on-device (cg_requests); the owner /
// Muse copies them into data/requests.json, which the free AI hunts
// every hour. Player code is untouched.
(function () {
  const REPLIES = {
    bn: {
      greet: n => n ? `প্রিয় ${n}, মন থেকে ধন্যবাদ জানাচ্ছি 🙏` : 'মন থেকে ধন্যবাদ জানাচ্ছি 🙏',
      echo: m => `আপনি লিখেছেন: “${m}” — কথাটা আমরা মন দিয়ে পড়েছি।`,
      empathy: {
        notPlaying: 'সিনেমা দেখতে বসে ভিডিও না চললে কতটা বিরক্ত লাগে, সেটা আমরা বুঝি — দুঃখিত আপনাকে এই ঝামেলায় পড়তে হলো। চিন্তা করবেন না, বেশিরভাগ সময় নিচের ধাপগুলোতেই ঠিক হয়ে যায়।',
        movieRequest: 'আপনার পছন্দের মুভিটা খুঁজে না পেলে মন খারাপ হওয়াটাই স্বাভাবিক। আপনি চেয়েছেন বলেই আমরা খুশি — আপনার অনুরোধটা আমাদের কাছে সত্যিই মূল্যবান।',
        liveTv: 'লাইভ চ্যানেল আটকে গেলে মুহূর্তটাই নষ্ট হয়ে যায় — দুঃখিত। চিন্তা নেই, নিচের ধাপগুলো চেষ্টা করলেই সাধারণত আবার চলতে শুরু করে।',
        soundQuality: 'ছবি ঝাপসা বা সাউন্ড কম হলে সিনেমার মজাটাই থাকে না — দুঃখিত। নিচের ধাপগুলোতে সহজেই ঠিক হয়ে যাওয়ার কথা।',
        other: 'সমস্যায় পড়ে আমাদের জানিয়েছেন বলে ধন্যবাদ — দুঃখিত ঝামেলাটার জন্য। আপনার কথাটা আমরা গুরুত্ব দিয়ে দেখবো।'
      },
      stepsHead: 'এখনই এই ধাপগুলো চেষ্টা করে দেখুন:',
      notPlaying: ['ট্যাবটা বন্ধ করে সাইট আবার খুলুন — বেশিরভাগ সময় এতেই ঠিক হয়ে যায়।',
        'Chrome-এ Restricted Mode চালু থাকলে কিছু ভিডিও আটকে যায়: Chrome ⋮ → Settings → Privacy and security → “Use Restricted Mode” বন্ধ করুন।',
        'নেট ধীর হলে প্লেয়ারে Quality 720p করে দেখুন, অথবা Wi-Fi / অন্য নেটে চেষ্টা করুন।',
        'তবু না চললে অন্য লিংকে খুলুন: anxietyovrof-code.github.io/Movieghar অথবা movieghar-32l.pages.dev — একটা না চললে অন্যটা চলবে।'],
      movieRequest: ['আপনার অনুরোধটা লাইনে রাখা হয়েছে 🎬',
        'আমাদের এআই প্রতি ঘণ্টায় অফিসিয়াল ফ্রি ভার্সন খোঁজে — পেলেই সাইটে যোগ হয়ে যাবে, Home-এর নতুন তালিকায় সবার আগে দেখতে পাবেন।',
        'একটা সৎ কথা: শুধু অফিসিয়াল ফ্রি ভার্সন থাকলেই যোগ করা যায় — পেইড মুভির ফ্রি অফিসিয়াল কপি না থাকলে যোগ করা সম্ভব হয় না। তবু আমরা চেষ্টা চালিয়ে যাবো।'],
      liveTv: ['একটু অপেক্ষা করুন — চ্যানেল না চললে সিস্টেম নিজে পরের চলমান চ্যানেলে চলে যায়।',
        'ট্যাব বন্ধ করে সাইট আবার খুলুন, তারপর Live TV-তে চ্যানেলটায় আবার চাপ দিন।',
        'কিছু চ্যানেল শুধু নির্দিষ্ট সময়ে লাইভ থাকে (খেলা/অনুষ্ঠান) — তখন অন্য চ্যানেল দেখুন, একটু পরে আবার আসুন।'],
      soundQuality: ['প্লেয়ারে Quality বাটনে 1080p বেছে নিন — নেট ধীর হলে 720p-তে সবচেয়ে মসৃণ চলবে।',
        'সাউন্ড কম হলে প্লেয়ারের সাউন্ড বুস্টার চালু করুন, আর ফোনের মিডিয়া ভলিউম বাড়ান।',
        'ট্যাব বন্ধ করে আবার খুললে অনেক সময় কোয়ালিটি নিজে ঠিক হয়ে যায়।'],
      other: ['ট্যাব বন্ধ করে সাইট আবার খুলে দেখুন — বেশিরভাগ সমস্যা এতেই মিটে যায়।',
        'উপরে “?” বাটনে সাইটের অবস্থা আর গাইডও দেখতে পাবেন।'],
      reassure: 'আর নিশ্চিন্ত থাকুন — আমাদের অটো-সিস্টেম প্রতি ঘণ্টায় মরা লিংক খুঁজে বদলে দেয় আর নতুন মুভি-নাটক যোগ করে, তাই সাইটটা প্রতিদিনই ভালো হচ্ছে। আপনার মতো দর্শকের জন্যই এই পরিশ্রম। ❤️',
      meanwhile: 'এর মধ্যে মন ভালো করতে Home-এর Trending থেকে আজকের নতুন মুভি দেখুন, অথবা Live TV-তে পছন্দের চ্যানেল চালিয়ে দিন — মুভিঘর আপনারই ঘর। 🍿',
      sent: '✅ আপনার বার্তা আমাদের কাছে পৌঁছে গেছে।',
      savedOnly: '✅ আপনার বার্তা সেভ করা হয়েছে — আমরা দেখবো।',
      closing: 'আবার আসবেন কিন্তু! ভালো থাকুন, সিনেমা উপভোগ করুন। 🎬'
    },
    en: {
      greet: n => n ? `Dear ${n}, thank you from the heart 🙏` : 'Thank you from the heart 🙏',
      echo: m => `You wrote: “${m}” — we have read it carefully.`,
      empathy: {
        notPlaying: 'We know how frustrating it is when a video will not play just as you sit down to watch — sorry for the trouble. Do not worry, the steps below fix it most of the time.',
        movieRequest: 'It is only natural to feel disappointed when you cannot find the movie you want. We are glad you asked — your request truly matters to us.',
        liveTv: 'A stuck live channel spoils the moment — sorry about that. The steps below usually get it playing again.',
        soundQuality: 'Blurry picture or low sound takes the joy out of a film — sorry. These steps should sort it out easily.',
        other: 'Thank you for telling us — sorry for the trouble. We will look into it with care.'
      },
      stepsHead: 'Please try these steps now:',
      notPlaying: ['Close the tab and reopen the site — this fixes it most of the time.',
        'Chrome Restricted Mode blocks some videos: Chrome ⋮ → Settings → Privacy and security → turn off “Use Restricted Mode”.',
        'On slow internet set Quality to 720p in the player, or try Wi-Fi / another network.',
        'Still stuck? Open the other address: anxietyovrof-code.github.io/Movieghar or movieghar-32l.pages.dev.'],
      movieRequest: ['Your request is in the queue 🎬',
        'Our AI hunts for an official free version every hour — once found it appears on the site, first in the new list on Home.',
        'Honestly: we can only add titles with an official free version; paid titles without one cannot be added. We will keep trying.'],
      liveTv: ['Wait a moment — if a channel does not play, the system auto-shifts to the next working channel.',
        'Close the tab, reopen the site, then tap the channel again.',
        'Some channels are live only at certain times (matches/shows) — try another channel and come back a little later.'],
      soundQuality: ['Pick 1080p from the Quality button — on slow internet 720p plays smoothest.',
        'For low sound, turn on the player sound booster and raise the phone media volume.',
        'Closing and reopening the tab often fixes quality by itself.'],
      other: ['Close the tab and reopen the site — most problems clear that way.',
        'The “?” button shows site status and guides.'],
      reassure: 'And rest assured — our auto-system replaces dead links and adds new movies and natoks every hour, so the site gets better every day. This effort is for viewers like you. ❤️',
      meanwhile: 'Meanwhile, lift your mood with today\u2019s new movies in Trending on Home, or put on a favourite Live TV channel — Movieghar is your home. 🍿',
      sent: '✅ Your message has reached us.',
      savedOnly: '✅ Your message is saved — we will look into it.',
      closing: 'Please come back again! Take care and enjoy the movies. 🎬'
    }
  };
  const open = () => { const r = $('#complaintReply'); if (r) r.hidden = true; showModal('complaintModal'); };
  ['complaintBtnGuide', 'complaintBtnFooter'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => { closeModal('guideModal'); open(); });
  });
  // v349 COMPLAINT_FIX_V349: FormSubmit can return HTTP 200 with success:false.
  const complaintEmailOk = async (r) => { if (!r || !r.ok) return false; try { const j = await r.json(); return j && (j.success === true || j.success === 'true'); } catch (e) { return false; } };
  // v251: retry queued complaints whose email failed last time.
  (async () => {
    const pend = LS.get('pendingComplaints', []);
    if (!pend.length) return;
    const left = [];
    for (const e of pend.slice(-20)) {
      try {
        const r = await fetch('https://formsubmit.co/ajax/anxietyovrof@gmail.com', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ _subject: 'মুভিঘর অভিযোগ (আবার পাঠানো): ' + e.cat, _template: 'table', _captcha: 'false', category: e.cat, message: e.msg, name_contact: e.name || '(দেওয়া হয়নি)', page: location.href, time: e.at })
        });
        if (!(await complaintEmailOk(r))) left.push(e);
      } catch (err) { left.push(e); }
    }
    LS.set('pendingComplaints', left);
  })();
  const sendBtn = $('#complaintSend');
  if (!sendBtn) return;
  sendBtn.addEventListener('click', async () => {
    const cat = ($('#complaintCat') || {}).value || 'other';
    const msg = (($('#complaintMsg') || {}).value || '').trim();
    const name = (($('#complaintName') || {}).value || '').trim();
    if (!msg) { toast(t('complaintNeedMsg')); return; }
    const lang = (S.settings.lang === 'bn') ? 'bn' : 'en';
    const R = REPLIES[lang];
    const entry = { cat, msg, name, at: new Date().toISOString(), lang: S.settings.lang };
    const all = LS.get('complaints', []); all.push(entry);
    LS.set('complaints', all.slice(-50));
    if (cat === 'movieRequest') {
      const reqs = LS.get('requests', []); reqs.push(entry);
      LS.set('requests', reqs.slice(-50));
    }
    // v239: show success + auto-reply IMMEDIATELY; email goes in the
    // background with a timeout (FormSubmit can be very slow / held
    // until the owner activates), so the visitor always sees a clear
    // green confirmation with the time instead of a stuck button.
    const origBtnText = sendBtn.textContent;
    sendBtn.disabled = true;
    sendBtn.textContent = lang === 'bn' ? '✅ পাঠানো হয়েছে' : '✅ Sent';
    const box = $('#complaintReply');
    box.textContent = '';
    const nowStr = new Date().toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { hour12: true });
    const banner = document.createElement('div');
    banner.setAttribute('style', 'background:#0d3b1e;border:2px solid #2ecc71;color:#d6ffe2;border-radius:12px;padding:14px 16px;margin:0 0 14px;text-align:center;font-size:1.05em;line-height:1.5');
    banner.innerHTML = '<div style="font-size:2em;line-height:1">✅</div><strong></strong><div class="complaint-time"></div><div class="complaint-mail-status"></div>';
    banner.querySelector('strong').textContent = lang === 'bn' ? 'আপনার রিপোর্ট পাঠানো হয়েছে' : 'Your report has been sent';
    banner.querySelector('.complaint-time').textContent = (lang === 'bn' ? 'সময়: ' : 'Time: ') + nowStr;
    const mailStatus = banner.querySelector('.complaint-mail-status');
    mailStatus.textContent = lang === 'bn' ? '📩 ইমেইলে পাঠানো হচ্ছে…' : '📩 Sending by email…';
    box.appendChild(banner);
    const firstName = name ? name.split(/[\s,|/]+/)[0].slice(0, 30) : '';
    const h = document.createElement('h3'); h.textContent = R.greet(firstName); box.appendChild(h);
    const para = txt => { const el = document.createElement('p'); el.textContent = txt; box.appendChild(el); return el; };
    para(R.echo(msg.length > 140 ? msg.slice(0, 140) + '…' : msg));
    para(R.empathy[cat] || R.empathy.other);
    const sh = document.createElement('p'); sh.innerHTML = '<strong></strong>';
    sh.querySelector('strong').textContent = R.stepsHead; box.appendChild(sh);
    const ol = document.createElement('ol');
    (R[cat] || R.other).forEach(step => {
      const li = document.createElement('li'); li.textContent = step; ol.appendChild(li);
    });
    box.appendChild(ol);
    para(R.reassure);
    para(R.meanwhile);
    para(R.closing);
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const msgEl = $('#complaintMsg'); if (msgEl) msgEl.value = '';
    toast(lang === 'bn' ? '✅ রিপোর্ট পাঠানো হয়েছে' : '✅ Report sent', 5000);
    (async () => {
      let emailed = false;
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 15000);
        const r = await fetch('https://formsubmit.co/ajax/anxietyovrof@gmail.com', {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: 'মুভিঘর অভিযোগ: ' + cat,
            _template: 'table', _captcha: 'false',
            category: cat, message: msg, name_contact: name || '(দেওয়া হয়নি)',
            page: location.href, time: entry.at
          })
        });
        clearTimeout(timer);
        emailed = await complaintEmailOk(r);
      } catch (e) { emailed = false; }
      if (!emailed) {
        // v251 honest failure: email did NOT reach us. Keep it queued on
        // this device and retry automatically next visit; tell the truth.
        const pend = LS.get('pendingComplaints', []); pend.push(entry);
        LS.set('pendingComplaints', pend.slice(-20));
        banner.style.background = '#3b2a0d'; banner.style.borderColor = '#e6a817'; banner.style.color = '#ffe9b8';
        banner.querySelector('strong').textContent = lang === 'bn' ? 'বার্তা এই ফোনে সেভ হয়েছে' : 'Saved on this phone';
      }
      mailStatus.textContent = emailed
        ? (lang === 'bn' ? '✅ ইমেইলেও পৌঁছে গেছে' : '✅ Also delivered by email')
        : (lang === 'bn' ? '⚠️ দুঃখিত, ইমেইল পাঠানো যায়নি (নেট/সার্ভার সমস্যা)। বার্তাটি এই ফোনে সেভ আছে — পরেরবার সাইট খুললেই আবার পাঠানোর চেষ্টা হবে। চাইলে এখন আবার পাঠান।' : '⚠️ Sorry, the email could not be sent (network/server issue). Your message is saved on this phone and will be retried next visit. You can also send again now.');
      sendBtn.disabled = false;
      setTimeout(() => { sendBtn.textContent = origBtnText; }, 4000);
    })();
  });
})();

// PWA: register the service worker so the app can be installed (Add to Home Screen) and loads fast on repeat visits.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => { /* STAGE2_CACHE_UPDATE_V470: update check bypasses HTTP cache (GitHub Pages serves sw.js max-age=600) */
      // v185 auto-update: check for a new worker on every load (the
      // browser otherwise throttles update checks). sw.js already
      // skipWaits + claims, so when the new worker takes over, reload
      // once — one refresh then shows the new version, no tab-close
      // needed. First install has no controller yet, so no reload then;
      // the in-memory flag makes a reload loop impossible (after the
      // reload the new controller is already in place, so no second
      // controllerchange fires).
      try { reg.update(); } catch (e) {}
      let lastSwCheck = Date.now();
      document.addEventListener('visibilitychange', () => { /* STAGE2_CACHE_UPDATE_V470: long-open tab/PWA picks up updates on return, throttled */
        if (document.visibilityState !== 'visible' || Date.now() - lastSwCheck < 15 * 60 * 1000) return;
        lastSwCheck = Date.now();
        try { reg.update(); } catch (e) {}
      });
      const hadController = !!navigator.serviceWorker.controller;
      let swReloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || swReloaded) return;
        swReloaded = true;
        location.reload();
      });
    }).catch(() => {});
  });
}


/* v246: view counting (owner request 2026-12-13) — privacy-friendly,
   no cookies, no personal data. Counters live on the free Abacus API
   (abacus.jasoncameron.dev, no key needed): one site-total counter,
   one per-day counter, one per-title counter. Guards: site total once
   per session, day + title once per device per day (localStorage), so
   refresh spam does not inflate numbers. Admin stats live in the ?
   guide panel. Player code untouched. */
(function () {
  const NS = 'cinemajhuli-ovro-2026';
  const API = 'https://abacus.jasoncameron.dev';
  const bn = () => (document.documentElement.lang || '').startsWith('bn') || (typeof S !== 'undefined' && S.lang === 'bn');
  const today = (off) => { const d = new Date(Date.now() - (off || 0) * 864e5); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  async function hit(key) { try { const r = await fetch(API + '/hit/' + NS + '/' + key); const j = await r.json(); return j && typeof j.value === 'number' ? j.value : null; } catch (e) { return null; } }
  async function get(key) { try { const r = await fetch(API + '/get/' + NS + '/' + key); if (!r.ok) return 0; const j = await r.json(); return j && typeof j.value === 'number' ? j.value : 0; } catch (e) { return null; } }
  const titleKey = (item) => {
    if (item && item.youtubeId && /^[A-Za-z0-9_-]{6,20}$/.test(item.youtubeId)) return 't-' + item.youtubeId;
    const base = ((item && item.name) || '') + '|' + ((item && item.year) || '');
    let h = 0; for (let i = 0; i < base.length; i++) h = ((h << 5) - h + base.charCodeAt(i)) | 0;
    return 't-h' + Math.abs(h).toString(36);
  };
  // Site + day counters
  try {
    if (!sessionStorage.getItem('cg_vc_site')) { sessionStorage.setItem('cg_vc_site', '1'); hit('site-total'); }
  } catch (e) { hit('site-total'); }
  if (lsGet('cg_vc_day', '') !== today()) { lsSet('cg_vc_day', today()); hit('day-' + today()); }
  // Per-title counter, called from openDetail
  window.__cgCountView = function (item) {
    if (!item || item.adult) return;
    const key = titleKey(item);
    const seen = lsGet('cg_vc_seen', {});
    if (!seen[key]) { seen[key] = item.name || key; const ks = Object.keys(seen); if (ks.length > 200) delete seen[ks[0]]; lsSet('cg_vc_seen', seen); }
    const counted = lsGet('cg_vc_titles', {});
    const show = (v) => {
      if (v == null) return;
      const meta = document.getElementById('detailMeta');
      if (meta && S.detailItem === item && !meta.textContent.includes('👁')) meta.textContent += ' · 👁 ' + v.toLocaleString() + (bn() ? ' ভিউ' : ' views');
    };
    if (counted[key] === today()) { get(key).then(show); return; }
    counted[key] = today();
    const ks = Object.keys(counted); if (ks.length > 300) delete counted[ks[0]];
    lsSet('cg_vc_titles', counted);
    hit(key).then(show);
  };
  // Admin stats in the ? guide panel
  async function renderStats() {
    const box = document.getElementById('viewStatsBox'); if (!box) return;
    box.hidden = false;
    box.textContent = bn() ? '⏳ হিসাব আনা হচ্ছে…' : '⏳ Loading stats…';
    const [total, t0, t1, d2, d3, d4, d5, d6] = await Promise.all([
      get('site-total'), get('day-' + today()), get('day-' + today(1)),
      get('day-' + today(2)), get('day-' + today(3)), get('day-' + today(4)), get('day-' + today(5)), get('day-' + today(6))
    ]);
    const week = [t0, t1, d2, d3, d4, d5, d6].reduce((a, b) => a + (b || 0), 0);
    // Top titles: locally seen registry + newest 60 catalog titles
    const cand = new Map();
    const seen = lsGet('cg_vc_seen', {});
    Object.keys(seen).forEach(k => cand.set(k, seen[k]));
    /* BUGFIX_ROUND2_V492: seen-registry only — guessing newest titles
       404'd on Abacus for every never-viewed key. */
    const entries = [...cand.entries()].slice(0, 80);
    const counts = await Promise.all(entries.map(([k]) => get(k)));
    const top = entries.map(([k, name], i) => ({ name, v: counts[i] || 0 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10);
    const fmt = v => v == null ? '—' : v.toLocaleString();
    box.textContent = '';
    const lines = bn()
      ? ['👁 মোট ভিউ: ' + fmt(total), '📅 আজ: ' + fmt(t0) + ' · গতকাল: ' + fmt(t1) + ' · শেষ ৭ দিন: ' + fmt(week)]
      : ['👁 Total views: ' + fmt(total), '📅 Today: ' + fmt(t0) + ' · Yesterday: ' + fmt(t1) + ' · Last 7 days: ' + fmt(week)];
    lines.forEach(l => { const p = document.createElement('p'); p.textContent = l; p.style.margin = '4px 0'; box.append(p); });
    const head = document.createElement('p');
    head.textContent = bn() ? '🏆 সবচেয়ে বেশি দেখা:' : '🏆 Most viewed:';
    head.style.margin = '8px 0 4px'; box.append(head);
    if (!top.length) { const p = document.createElement('p'); p.textContent = bn() ? 'এখনো কোনো টাইটেলের ভিউ জমেনি — মানুষ দেখা শুরু করলেই এখানে আসবে।' : 'No title views yet.'; box.append(p); }
    top.forEach((x, i) => { const p = document.createElement('p'); p.textContent = (i + 1) + '. ' + x.name + ' — ' + x.v.toLocaleString(); p.style.margin = '2px 0'; box.append(p); });
  }
  const btn = document.getElementById('viewStatsBtn');
  if (btn) btn.addEventListener('click', renderStats);
})();

/* v272: video-list A-Z remaining feasible items (2-5,13,29-30,35,38,49-51,55-56,58) */
(function(){
 try{
  const slug=s=>(s||'title').toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'title';
  window.__mgSlug=it=>slug(it.name)+'-'+(it.youtubeId||'');
  const origOpen=window.openDetail|| (typeof openDetail==='function'?openDetail:null);
  // dynamic meta/schema/breadcrumb + deep link on detail open via observer on title
  const setMeta=(it)=>{
    if(!it||it.adult)return;
    const url=location.origin+location.pathname+'?watch='+encodeURIComponent(window.__mgSlug(it));
    document.title=(it.name||'মুভিঘর')+' | মুভিঘর Movieghar';
    const desc=((it.description||it.name||'')+' — মুভিঘর Movieghar-এ ফ্রি দেখুন।').slice(0,160);
    const m=(sel,attr,val)=>{let e=document.querySelector(sel);if(!e){e=document.createElement('meta');const p=sel.match(/\[(.+?)="(.+?)"\]/);if(p)e.setAttribute(p[1],p[2]);document.head.append(e);}e.setAttribute(attr,val);};
    m('meta[name="description"]','content',desc);m('meta[property="og:title"]','content',document.title);m('meta[property="og:description"]','content',desc);m('meta[property="og:url"]','content',url);
    if(it.poster)m('meta[property="og:image"]','content',it.poster);
    let can=document.querySelector('link[rel="canonical"]');if(can)can.href=url;
    let sc=document.getElementById('mgSchema');if(!sc){sc=document.createElement('script');sc.id='mgSchema';sc.type='application/ld+json';document.head.append(sc);}
    sc.textContent=JSON.stringify([{"@context":"https://schema.org","@type":it.kind==='series'?'TVSeries':'Movie',name:it.name,description:desc,image:it.poster,datePublished:it.year?String(it.year):undefined,genre:it.genre,url},{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:'মুভিঘর',item:location.origin+location.pathname},{"@type":"ListItem",position:2,name:it.kind||'Movies',item:url},{"@type":"ListItem",position:3,name:it.name,item:url}]}]);
    history.replaceState(null,'',url);
    // source switching: same-name alternates
    try{const lib=(typeof S!=='undefined'&&S.library)||[];const alt=lib.filter(x=>x&&x!==it&&!x.adult&&x.name===it.name&&x.youtubeId&&x.youtubeId!==it.youtubeId);
      let b=document.getElementById('mgAltSource');if(b)b.remove();
      if(alt.length&&origOpen){b=document.createElement('button');b.id='mgAltSource';b.textContent='🔀 অন্য সোর্স ('+alt.length+')';b.style.cssText='margin:.5rem 0;padding:.5rem 1rem;border-radius:999px;background:#222;color:#f5c518;border:1px solid #f5c518';
        b.onclick=()=>origOpen(alt[0]);const host=document.getElementById('detailShare');if(host)host.after(b);}
    }catch(e){}
  };
  if(origOpen){const wrapped=function(it){const r=origOpen.apply(this,arguments);setTimeout(()=>setMeta(it),50);return r;};window.openDetail=wrapped;}
  // deep link on load
  const q=new URLSearchParams(location.search).get('watch');
  if(q){let tries=0;const iv=setInterval(()=>{tries++;const lib=(typeof S!=='undefined'&&S.library)||[];
    const it=lib.find(x=>x&&!x.adult&&window.__mgSlug(x)===q);
    if(it&&origOpen){clearInterval(iv);origOpen(it);setMeta(it);}else if(tries>40)clearInterval(iv);},500);}
  // subtitle size/color/sync prefs (native ::cue + stored offset)
  const prefs=JSON.parse(localStorage.getItem('mgSubPrefs')||'{"size":100,"color":"#ffffff","sync":0}');
  const applySub=()=>{let st=document.getElementById('mgCueStyle');if(!st){st=document.createElement('style');st.id='mgCueStyle';document.head.append(st);}
    st.textContent='video::cue{font-size:'+prefs.size+'%;color:'+prefs.color+';background:rgba(0,0,0,.78);line-height:1.35;font-weight:600;text-shadow:0 1px 3px #000}';localStorage.setItem('mgSubPrefs',JSON.stringify(prefs));window.__mgSubSync=prefs.sync;};
  applySub();
  // admin activity/feedback/update-history (local, PIN panel if present)
  const log=JSON.parse(localStorage.getItem('mgAdminLog')||'[]');
  window.__mgLog=a=>{log.unshift({t:new Date().toISOString(),a});localStorage.setItem('mgAdminLog',JSON.stringify(log.slice(0,100)));};
  window.__mgLog('v272 loaded');
 }catch(e){}
})();

/* v273: remaining video-list items 67,68,73,49-51,55,58 — static/free
   alternatives. Honest limits: no server, so auth = client PIN session
   guard + auto-lock; rate-limit = per-device throttle; rollback = git
   history + backup export + docs/ROLLBACK.md. Player untouched. */
(function(){
 try{
  const $=id=>document.getElementById(id);
  const ls=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const log=a=>{try{window.__mgLog&&window.__mgLog(a)}catch(e){}};

  /* 68: per-device rate limit — complaint max 1/60s and 5/day;
     PIN unlock attempts get a growing delay. Stops accidental spam and
     slows guessing on this device (server limit impossible on static). */
  const cs=$('complaintSend');
  if(cs)cs.addEventListener('click',e=>{
    if(!(($('complaintMsg')||{}).value||'').trim())return;
    const now=Date.now(),day=new Date().toISOString().slice(0,10);
    const r=ls('mgRate',{day,count:0,last:0}); if(r.day!==day){r.day=day;r.count=0}
    if(now-r.last<60000||r.count>=5){e.stopImmediatePropagation();e.preventDefault();
      const rep=$('complaintReply'); if(rep){rep.hidden=false;rep.textContent='⏳ একটু অপেক্ষা করুন — অল্প সময়ে অনেক বার পাঠানো হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।';}
      log('rate-limit: complaint blocked'); return;}
    r.last=now;r.count++;set('mgRate',r);
    /* 55: keep a local feedback copy for the admin inbox */
    const msg=($('complaintMsg')||{}).value||''; if(msg.trim()){
      const fb=ls('mgFeedback',[]);fb.unshift({t:new Date().toISOString(),cat:($('complaintCat')||{}).value||'',msg:msg.slice(0,1000),done:false});
      set('mgFeedback',fb.slice(0,50));}
  },true);
  const pu=$('pinUnlockBtn');
  if(pu)pu.addEventListener('click',()=>{
    const n=(ls('mgPinTry',0)||0)+1;set('mgPinTry',n);
    if(n>3){pu.disabled=true;setTimeout(()=>{pu.disabled=false},Math.min(30000,2000*(n-3)));log('rate-limit: PIN delay '+n);}
  },true);

  /* 67: admin session guard — auto-lock after 5 min idle or when the
     tab is hidden for 2 min; activity resets the timer. */
  let idleT=null,hidT=null;
  const lockNow=why=>{const p=$('adminPanel');if(p&&!p.hidden){const b=$('adminLockBtn');if(b)b.click();log('admin auto-lock: '+why);}};
  const arm=()=>{clearTimeout(idleT);idleT=setTimeout(()=>lockNow('5min idle'),5*60000);};
  ['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{const p=$('adminPanel');if(p&&!p.hidden)arm();},{passive:true}));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hidT=setTimeout(()=>lockNow('tab hidden'),2*60000);}
    else clearTimeout(hidT);});

  /* 49-51 bulk tools + 55 feedback inbox + 58 update history +
     73 backup/rollback — injected into the existing admin panel. */
  const build=()=>{
    const panel=$('adminPanel'); if(!panel||$('mgBulkBox'))return;
    const box=document.createElement('div');box.id='mgBulkBox';
    box.style.cssText='margin-top:1rem;border-top:1px solid #444;padding-top:1rem';
    box.innerHTML='<h3>🛠 Bulk / Feedback / Backup (v273)</h3>'
      +'<p class="hint">Static সাইট: server auth/rate-limit নেই — PIN session auto-lock (৫ মিনিট), অভিযোগে rate-limit, rollback = git history + backup। গাইড: docs/ROLLBACK.md</p>'
      +'<input id="mgBulkQ" placeholder="টাইটেল খুঁজুন (bulk বাছাই)" style="width:100%;margin:.4rem 0">'
      +'<div id="mgBulkList" style="max-height:180px;overflow:auto"></div>'
      +'<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0">'
      +'<button class="btn" id="mgBulkExport" type="button">⬇ বাছাই export (JSON)</button> <button class="btn" id="mgBulkDelete" type="button">🗑 বাছাই delete/hide</button>'
      +'<button class="btn" id="mgBulkReport" type="button">🐞 বাছাই broken-report কপি</button>'
      +'<button class="btn" id="mgBackupBtn" type="button">💾 Backup download</button></div>'
      +'<textarea id="mgBulkImport" placeholder="Bulk import: JSON array পেস্ট করুন [{name,youtubeId,kind}] — যাচাই করে local titles-এ যোগ হবে" style="width:100%;min-height:60px"></textarea>'
      +'<button class="btn" id="mgBulkImportBtn" type="button">Bulk import যাচাই+যোগ</button> <span id="mgBulkMsg" class="hint"></span>'
      +'<h4>📩 Feedback inbox (এই ডিভাইস)</h4><div id="mgFbList"></div>'
      +'<h4>🕘 Update history</h4><div id="mgHistList" class="hint">লোড হচ্ছে…</div>';
    panel.append(box);
    const lib=()=>((typeof S!=='undefined'&&S.library)||[]).filter(x=>x&&!x.adult);
    const renderList=()=>{
      const q=($('mgBulkQ').value||'').toLowerCase();
      const items=lib().filter(x=>!q||(x.name||'').toLowerCase().includes(q)).slice(0,50);
      $('mgBulkList').innerHTML=items.map((x,i)=>'<label style="display:block"><input type="checkbox" class="mgBulkChk" data-id="'+(x.youtubeId||'')+'" data-name="'+String(x.name||'').replace(/"/g,'&quot;')+'"> '+String(x.name||'').replace(/</g,'&lt;')+' <small>('+(x.kind||'')+')</small></label>').join('')||'<p class="hint">কিছু পাওয়া যায়নি</p>';
    };
    $('mgBulkQ').addEventListener('input',renderList);renderList();
    const picked=()=>[...box.querySelectorAll('.mgBulkChk:checked')].map(c=>({name:c.dataset.name,youtubeId:c.dataset.id}));
    const dl=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
    $('mgBulkExport').onclick=()=>{const p=picked();dl('movieghar-bulk.json',JSON.stringify(p,null,1));log('bulk export '+p.length);};
    $('mgBulkDelete').onclick=()=>{const p=picked();if(!p.length)return;const hid=new Set(JSON.parse(localStorage.getItem('mgHiddenTitles')||'[]'));p.forEach(x=>hid.add(x.youtubeId||x.name));localStorage.setItem('mgHiddenTitles',JSON.stringify([...hid]));dl('movieghar-delete-list.json',JSON.stringify(p,null,1));log('bulk delete/hide '+p.length);$('mgBulkMsg').textContent='✅ '+p.length+'টা এই ডিভাইসে hide + delete-list ডাউনলোড হয়েছে';};
    $('mgBulkReport').onclick=async()=>{const p=picked();const txt='Broken/check report:\n'+p.map(x=>'- '+x.name+' ('+x.youtubeId+')').join('\n');
      try{await navigator.clipboard.writeText(txt);$('mgBulkMsg').textContent='✅ কপি হয়েছে ('+p.length+')';}catch(e){$('mgBulkMsg').textContent=txt;}};
    $('mgBackupBtn').onclick=()=>{const data={t:new Date().toISOString(),version:APP_VERSION,settings:{}};
      Object.keys(localStorage).filter(k=>/^(cg_|mg)/.test(k)&&!/pin|hash|secret/i.test(k)).forEach(k=>data.settings[k]=localStorage.getItem(k));
      dl('movieghar-backup.json',JSON.stringify(data,null,1));log('backup downloaded');};
    $('mgBulkImportBtn').onclick=()=>{
      let arr;try{arr=JSON.parse($('mgBulkImport').value)}catch(e){$('mgBulkMsg').textContent='❌ JSON ঠিক নেই';return}
      if(!Array.isArray(arr)){$('mgBulkMsg').textContent='❌ JSON array লাগবে';return}
      const have=new Set(lib().map(x=>x.youtubeId));let ok=0,skip=0;const add=[];
      arr.slice(0,200).forEach(x=>{if(x&&x.name&&/^[A-Za-z0-9_-]{11}$/.test(x.youtubeId||'')&&!have.has(x.youtubeId)){add.push({name:String(x.name).slice(0,200),youtubeId:x.youtubeId,kind:['movie','series','natok'].includes(x.kind)?x.kind:'movie'});ok++;}else skip++;});
      const cur=ls('mgBulkImported',[]);set('mgBulkImported',cur.concat(add).slice(-500));
      $('mgBulkMsg').textContent='✅ যাচাই পাস '+ok+', বাদ '+skip+' (local-এ সংরক্ষিত; সাইটে তুলতে feed-এ যোগ লাগবে)';
      log('bulk import ok='+ok+' skip='+skip);};
    const renderFb=()=>{const fb=ls('mgFeedback',[]);
      $('mgFbList').innerHTML=fb.length?fb.map((f,i)=>'<p>'+(f.done?'✅':'🆕')+' '+String(f.msg).replace(/</g,'&lt;').slice(0,140)+' <button class="btn" data-fb="'+i+'" type="button">'+(f.done?'আবার খুলুন':'সমাধান হয়েছে')+'</button></p>').join(''):'<p class="hint">এই ডিভাইসে কোনো feedback নেই। আসল অভিযোগ email-এ যায়।</p>';
      box.querySelectorAll('[data-fb]').forEach(b=>b.onclick=()=>{const fb2=ls('mgFeedback',[]);fb2[+b.dataset.fb].done=!fb2[+b.dataset.fb].done;set('mgFeedback',fb2);renderFb();});};
    renderFb();
    fetch('data/status.json',{cache:'no-store'}).then(r=>r.json()).then(s=>{
      const logArr=ls('mgAdminLog',[]).slice(0,8);
      $('mgHistList').innerHTML='Version '+(s.version||'')+' · '+(s.titles?s.titles.total+' titles':'')+' · checked '+(s.checkedAt||'')
        +'<br>'+(s.recentFixes||[]).map(x=>'• '+String(x).replace(/</g,'&lt;')).join('<br>')
        +'<br>'+logArr.map(x=>'• '+x.t.slice(0,16).replace('T',' ')+' '+String(x.a).replace(/</g,'&lt;')).join('<br>');
    }).catch(()=>{$('mgHistList').textContent='status আনা যায়নি';});
  };
  const iv=setInterval(()=>{if(document.hidden)return;const p=$('adminPanel');if(p&&!p.hidden){build();arm();}},5000); /* PERF_SMOOTH_V347 */
  setTimeout(()=>clearInterval(iv),10*60000);
  log('v273 guards loaded');
 }catch(e){}
})();

/* ROADMAP_V300_V310 — owner 2026-12-14: 120-point roadmap.
   Player design stays frozen: no new player buttons/visuals.
   Static-site honest limits: no server account/2FA/cross-device
   sync — profile, backup/restore and security audit are on-device. */
(function(){try{
 const K='mgRoadmapV310';const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const S=Object.assign({profile:'Main',kids:false,dataSaver:false,amoled:true,bigText:false,reduceMotion:false,skipIntro:false,favGenre:'',hideTrending:false,hideGems:false},ls(K,{}));
 const save=()=>set(K,S);
 const logErr=m=>{const a=ls('mgErrorLog',[]);a.push({t:new Date().toISOString(),m:String(m).slice(0,200)});set('mgErrorLog',a.slice(-50))};
 window.addEventListener('error',e=>logErr(e.message||'error'));
 window.addEventListener('unhandledrejection',e=>logErr((e.reason&&e.reason.message)||e.reason||'rejection'));
 // Core Web Vitals (LCP/CLS) stored locally for the dashboard
 try{const v=ls('mgVitals',{});new PerformanceObserver(l=>{l.getEntries().forEach(en=>{v.lcp=Math.round(en.startTime)})}).observe({type:'largest-contentful-paint',buffered:true});
 let cls=0;new PerformanceObserver(l=>{l.getEntries().forEach(en=>{if(!en.hadRecentInput)cls+=en.value});v.cls=Math.round(cls*1000)/1000;set('mgVitals',v)}).observe({type:'layout-shift',buffered:true});}catch(e){}
 const apply=()=>{document.body.classList.toggle('mg-kids',!!S.kids);
  document.body.classList.toggle('mg-datasaver',!!S.dataSaver);
  document.body.classList.toggle('mg-amoled',!!S.amoled);
  document.body.classList.toggle('mg-bigtext',!!S.bigText);
  document.body.classList.toggle('mg-reduce-motion',!!S.reduceMotion);
  const tr=document.getElementById('trendingSec');if(tr&&S.hideTrending)tr.style.display='none';else if(tr)tr.style.display='';
  const gm=document.getElementById('gemsSec');if(gm&&S.hideGems)gm.style.display='none';else if(gm)gm.style.display='';
  const _at=document.querySelector('#tabs .tab[data-tab="adult"]');if(_at)_at.style.display=S.kids?'none':''; /* KIDS_GATE_V490 */
  document.querySelectorAll('img').forEach(im=>{if(!im.loading)im.loading='lazy';im.decoding='async';
   /* DATASAVER_V490: never downgrade hero/detail posters (big surfaces) */
   if(S.dataSaver&&im.src&&im.src.includes('maxresdefault')&&!(im.closest&&im.closest('#hero,#detailModal')))im.src=im.src.replace('maxresdefault','hqdefault')});
  if(S.kids)document.querySelectorAll('.card,.row .card').forEach(c=>{if(/A rated|18\+/.test(c.textContent||''))c.style.display='none'});};
 // auto skip-intro (native video only, no UI change — player freeze)
 document.addEventListener('play',e=>{const v=e.target;if(S.skipIntro&&v&&v.tagName==='VIDEO'&&v.currentTime<5&&v.duration>600&&!v.dataset.mgSkipped){v.dataset.mgSkipped='1';try{v.currentTime=85}catch(err){}}},true);
 // Live TV favourite/recent channel tracking (card clicks)
 document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-channel],[data-live]');if(!c)return;
  const name=(c.getAttribute('data-channel')||c.textContent||'').trim().slice(0,80);if(!name)return;
  const r=ls('mgRecentChannels',[]).filter(x=>x!==name);r.unshift(name);set('mgRecentChannels',r.slice(0,12));},true);
 const esc=s=>String(s).replace(/[<>&"]/g,'');
 const health=async box=>{box.innerHTML='⏳ Checking…';let feed=[];try{feed=await(await fetch('data/feed.json')).json()}catch(e){logErr('feed fetch')}
  const ids={},dups=[];feed.forEach(x=>{if(x.youtubeId){if(ids[x.youtubeId])dups.push(x.name);ids[x.youtubeId]=1}});
  const eps=feed.reduce((a,x)=>a+((x.episodes||[]).length),0);
  const miss=f=>feed.filter(x=>!x[f]).length;
  const conn=navigator.connection||{};const vit=ls('mgVitals',{});
  const canon=(document.querySelector('link[rel="canonical"]')||{}).href||'';
  const _today=new Date(Date.now()+6*3600e3).toISOString().slice(0,10);const _yday=new Date(Date.now()+6*3600e3-86400e3).toISOString().slice(0,10);
  const _addedToday=feed.filter(x=>x.addedDate===_today).length;const _addedYday=feed.filter(x=>x.addedDate===_yday).length;
  let _dep='—';try{const _st=await(await fetch('data/status.json?cb='+Date.now())).json();_dep=esc(_st.version||'?')+' · '+esc((_st.titles||{}).total||'?')+' titles · checked '+esc(String(_st.checkedAt||'').slice(0,16).replace('T',' '))+((_st.version===(typeof APP_VERSION!=='undefined'?APP_VERSION:''))?' ✅ live':' ⚠️ version mismatch')}catch(e){_dep='status.json পড়া যায়নি'}
  box.innerHTML='<b>🩺 System Health (v483)</b><br>'
   +'🚀 Deployment: '+_dep+'<br>'
   +'🆕 Added today/yesterday: '+_addedToday+'/'+_addedYday+' · Missing country/poster: '+miss('country')+'/'+feed.filter(x=>!x.poster&&!x.youtubeId).length+'<br>' /* MASTER_CHECKLIST_V481 admin daily-added/deployment/content-quality */

   +'Version: '+esc(typeof APP_VERSION!=='undefined'?APP_VERSION:'')+' · Titles: '+feed.length+' · Episodes: '+eps+'<br>'
   +'IMDb rated: '+feed.filter(x=>x.rating).length+' · Duplicates: '+dups.length+' · Missing year/genre/industry: '+miss('year')+'/'+miss('genre')+'/'+miss('industry')+'<br>'
   +'Online: '+(navigator.onLine?'yes':'no')+' · Network: '+esc(conn.effectiveType||'?')+(conn.downlink?' ~'+conn.downlink+' Mbps':'')+'<br>'
   +'LCP: '+(vit.lcp?vit.lcp+'ms':'—')+' · CLS: '+(vit.cls!=null?vit.cls:'—')+' · Errors logged: '+ls('mgErrorLog',[]).length+'<br>'
   +'HTTPS: '+(location.protocol==='https:'?'yes':'no')+' · Canonical: '+esc(canon)+'<br>'
   +'Profile: '+esc(S.profile)+' · Recent channels: '+esc(ls('mgRecentChannels',[]).join(', ')||'—');};
 const build=()=>{const card=document.querySelector('#settingsModal .modal-card');if(!card||document.getElementById('mgRoadmapBox'))return;
  const d=document.createElement('div');d.id='mgRoadmapBox';d.className='mg-roadmap';
  d.innerHTML='<hr><h3>✨ Movieghar '+APP_VERSION+'</h3>' /* BUGFIX_ROUND2_V492 stale v312 label */
  +'<label class="field"><span>Profile</span><select id="mgProfile"><option>Main</option><option>Family</option><option>Kids</option><option>Guest</option></select></label>'
  +'<label class="check"><input type="checkbox" id="mgKids"> 👶 Kids Mode (hide 18+ / A-rated)</label>'
  +'<label class="check"><input type="checkbox" id="mgDataSaver"> 📉 Reduced data mode (lighter posters)</label>'
  +'<label class="check"><input type="checkbox" id="mgAmoled"> ⚫ AMOLED pure black</label>'
  +'<label class="check"><input type="checkbox" id="mgBigText"> 🔠 Bigger text (accessibility)</label>'
  +'<label class="check"><input type="checkbox" id="mgReduceMotion"> 🧘 Reduce motion</label>'
  +'<label class="check"><input type="checkbox" id="mgSkipIntro"> ⏭ Auto skip intro (long videos)</label>'
  +'<label class="check"><input type="checkbox" id="mgHideTrending"> Hide Trending on Home</label>'
  +'<label class="check"><input type="checkbox" id="mgHideGems"> Hide Hidden Gems on Home</label>'
  +'<label class="field"><span>Favourite genre</span><input id="mgFavGenre" type="text" placeholder="e.g. Thriller"></label>'
  +'<div class="detail-actions"><button class="btn" id="mgHealthBtn" type="button">🩺 Health dashboard</button>'
  +'<button class="btn" id="mgExportBtn" type="button">💾 Backup watchlist/settings</button>'
  +'<button class="btn" id="mgShareWlBtn" type="button">🔗 Share watchlist link</button>'
  +'<button class="btn" id="mgMyStatsBtn" type="button">📊 My stats</button>' /* MASTER_PLAN_STAGE11_V373 */
  +'<label class="btn">♻ Restore<input id="mgImportFile" type="file" accept=".json" hidden></label></div>'
  +'<p class="hint" id="mgHealthOut" aria-live="polite"></p>';
  card.appendChild(d);
  const bind=(id,key)=>{const el=document.getElementById(id);el.checked=!!S[key];el.onchange=()=>{S[key]=el.checked;if(key==='kids'&&el.checked)S.profile='Kids';save();apply()}};
  bind('mgKids','kids');bind('mgDataSaver','dataSaver');bind('mgAmoled','amoled');bind('mgBigText','bigText');
  bind('mgReduceMotion','reduceMotion');bind('mgSkipIntro','skipIntro');bind('mgHideTrending','hideTrending');bind('mgHideGems','hideGems');
  const pf=document.getElementById('mgProfile');pf.value=S.profile;pf.onchange=()=>{S.profile=pf.value;S.kids=(pf.value==='Kids');save();apply();build2()};
  const fg=document.getElementById('mgFavGenre');fg.value=S.favGenre||'';fg.onchange=()=>{S.favGenre=fg.value.trim();save();
   const sel=document.getElementById('filterGenre');if(sel&&S.favGenre){[...sel.options].forEach(o=>{if(o.value.toLowerCase()===S.favGenre.toLowerCase()){sel.value=o.value;sel.dispatchEvent(new Event('change'))}})}};
  document.getElementById('mgHealthBtn').onclick=()=>health(document.getElementById('mgHealthOut'));
  document.getElementById('mgExportBtn').onclick=()=>{const data={t:new Date().toISOString(),version:APP_VERSION,store:{}};
   /* BUGFIX_ROUND2_V492: old regex missed every cg_* key, so the backup
      lost watchlist/favorites/history/settings/progress it promises.
      Include cg_+mg keys; exclude secrets and huge derived caches. */
   for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(cg_|mg|settings|watch|hist|fav)/i.test(k)&&!/pin|hash|secret|2fa|mg_seenTitleHashes|mgSnapshot/i.test(k))data.store[k]=localStorage.getItem(k)}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='movieghar-backup.json';a.click()};
  /* MASTER_PLAN_STAGE4_V366 (master plan §13 public watchlist sharing):
     encodes this device's watchlist keys into a link; opening it imports
     matching titles into the opener's watchlist. No server, no fake. */
  document.getElementById('mgShareWlBtn').onclick=async()=>{
    const keys=[...S.watchlist].slice(0,200);
    if(!keys.length){toast('Watchlist খালি — আগে কিছু যোগ করুন');return}
    const enc=btoa(unescape(encodeURIComponent(keys.join('\n')))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const url=location.origin+location.pathname+'?wl='+enc;
    try{ if(navigator.share){await navigator.share({title:'মুভিঘর Watchlist',url});return} throw 0 }
    catch(e){ try{await navigator.clipboard.writeText(url);toast('🔗 Watchlist লিংক কপি হয়েছে')}catch(_){toast(url)} }
  };
  /* MASTER_PLAN_STAGE11_V373 (master plan §17/§12 advanced analytics, honest local version):
     real counts from this device only — watchlist, favorites, history, likes,
     my reviews, favorite channels. No server, no fake visitor numbers. */
  document.getElementById('mgMyStatsBtn').onclick=()=>{
    const cnt=v=>{try{const x=typeof v==='string'?JSON.parse(localStorage.getItem(v)||'null'):v;return Array.isArray(x)?x.length:(x&&typeof x==='object'?Object.keys(x).length:0)}catch(e){return 0}};
    const likes=(()=>{try{return JSON.parse(localStorage.getItem('cg_likes')||'{}')}catch(e){return{}}})();
    const lv=Object.values(likes);
    document.getElementById('mgHealthOut').innerHTML='<b>📊 My stats (this device)</b><br>'
     +'Watchlist: '+(S.watchlist?S.watchlist.size:0)+' · Favorites: '+(S.favorites?S.favorites.size:0)+'<br>'
     +'History: '+cnt(S.history)+' · Continue watching: '+cnt(S.progress||S.resume||{})+'<br>'
     +'👍 '+lv.filter(x=>x===1||x==='like').length+' · 👎 '+lv.filter(x=>x===-1||x==='dislike').length
     +' · My reviews: '+cnt('cg_myReviews')+'<br>'
     +'⭐ Favorite channels: '+cnt('cg_favChannels')+' · Recent channels: '+cnt('mgRecentChannels');
  };
  document.getElementById('mgImportFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const data=JSON.parse(t);
   Object.entries(data.store||{}).forEach(([k,v])=>{if(/^(cg_|mg|settings|watch|hist|fav)/i.test(k)&&!/pin|hash|secret|2fa|mg_seenTitleHashes|mgSnapshot/i.test(k))localStorage.setItem(k,v)}); /* BUGFIX_ROUND2_V492 restore allowlist matches export */
   document.getElementById('mgHealthOut').textContent='✅ Restore done — reopen the site.'}catch(err){document.getElementById('mgHealthOut').textContent='❌ Bad backup file'}})};};
 const build2=()=>{const k=document.getElementById('mgKids');if(k)k.checked=!!S.kids};
 let _p=false;const _sched=()=>{if(_p)return;_p=true;setTimeout(()=>{_p=false;build();apply()},400)};new MutationObserver(_sched).observe(document.body,{childList:true,subtree:true}); /* PERF_DEEP_V323: debounced, was full-page scan per mutation batch */
 document.addEventListener('DOMContentLoaded',()=>{build();apply()});build();apply();
 /* SETTINGS_BOX_V490: rebuild the settings box when Settings opens, in
    case the modal content was re-rendered after first build. */
 document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#settingsBtn'))setTimeout(()=>{build();apply()},60)});
}catch(e){}})();

/* ROADMAP_REMAINING_V312 — owner 2026-12-14 "যা যা হয় না চেষ্টা করুন".
   Free/static alternatives for the partial/missing roadmap points.
   Player design frozen: no new player buttons/visuals (countdown is
   a toast only). Honest limits stay: no server account, no true
   cross-device sync, 2FA secret lives on this device only. */
(function(){try{
 const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,'');
 const out=()=>document.getElementById('mg312Out');
 const say=m=>{const o=out();if(o)o.innerHTML=m;};
 const storeDump=()=>{const s={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
   if(/^(cg_|mg)/.test(k)&&!/pin|hash|secret|2fa/i.test(k))s[k]=localStorage.getItem(k)}return s};
 const storeLoad=s=>{let n=0;Object.entries(s||{}).forEach(([k,v])=>{
   if(/^(cg_|mg)/.test(k)&&!/pin|hash|secret|2fa/i.test(k)){localStorage.setItem(k,v);n++}});return n};
 const dl=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
 const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 /* daily local snapshot for one-click recovery (point 10) */
 try{const today=new Date().toISOString().slice(0,10);const snap=ls('mgSnapshot',null);
  if(!snap||snap.day!==today)set('mgSnapshot',{day:today,store:storeDump()});}catch(e){}
 /* playback diagnostics (29): native video error/stall log */
 ['error','stalled','waiting'].forEach(ev=>document.addEventListener(ev,e=>{
   const v=e.target;if(!v||v.tagName!=='VIDEO')return;
   const a=ls('mgPlayDiag',[]);a.push({t:new Date().toISOString(),ev,code:v.error?v.error.code:null,
     at:Math.round(v.currentTime||0)});set('mgPlayDiag',a.slice(-30));},true));
 /* next-episode countdown toast (26), native video, no UI change */
 let lastCd=0;
 document.addEventListener('timeupdate',e=>{const v=e.target;
   if(!v||v.tagName!=='VIDEO'||!isFinite(v.duration)||v.duration<120)return;
   /* STAGE6_PLAYER_UI_V458: countdown only when a next episode truly follows (series + autoNext on) — never at a movie's end. */
   try{ if(!P.item||!P.item.episodes||P.epIndex+1>=P.item.episodes.length||!S.settings.autoNext)return; }catch(e){ return; }
   const left=Math.ceil(v.duration-v.currentTime);
   if(left<=10&&left>0&&left!==lastCd){lastCd=left;
     if(typeof toast==='function')toast('⏭ Next episode in '+left+'s',1100);}},true);
 /* WebP posters with JPG fallback (104) */
 const webp=()=>{document.querySelectorAll('img[src*="i.ytimg.com/vi/"]').forEach(im=>{
   if(im.dataset.mgWebp)return;im.dataset.mgWebp='1';const orig=im.src;
   im.addEventListener('error',()=>{if(im.src!==orig)im.src=orig},{once:true});
   im.src=orig.replace('/vi/','/vi_webp/').replace(/\.jpg($|\?)/,'.webp$1');});};
 /* Live TV: favourite star (63), uptime attempts (59), toolbar (60/66) */
 const favs=()=>ls('mgFavChannels',[]);
 const decorateLive=()=>{
   document.querySelectorAll('#grid .card').forEach(card=>{
     const nameEl=card.querySelector('.card-name');if(!nameEl||card.dataset.mgFav)return;
     if(!card.querySelector('.live-badge'))return;card.dataset.mgFav='1';
     const name=nameEl.textContent.trim();card.style.position='relative';
     const star=document.createElement('button');star.type='button';star.className='mg-fav-star';
     star.setAttribute('aria-label','Favourite channel');
     const paint=()=>{star.textContent=favs().includes(name)?'★':'☆'};
     paint();
     star.onclick=e=>{e.stopPropagation();e.preventDefault();
       let f=favs();f=f.includes(name)?f.filter(x=>x!==name):[...f,name];set('mgFavChannels',f);paint();};
     card.appendChild(star);
     card.addEventListener('click',()=>{const u=ls('mgChannelUptime',{});
       const r=u[name]||{tries:0,last:null};r.tries++;r.last=new Date().toISOString();
       u[name]=r;set('mgChannelUptime',u);},true);
   });
   const note=document.getElementById('liveTvNote');
   if(note&&!note.hidden&&!document.getElementById('mgLiveBar')){
     const bar=document.createElement('div');bar.id='mgLiveBar';bar.className='mg-live-bar';
     const conn=navigator.connection||{};
     bar.innerHTML='<button class="btn" id="mgLiveRefresh" type="button">🔄 Refresh channels</button>'
       +'<button class="btn" id="mgLiveFavOnly" type="button">★ Favourites only</button>'
       +'<span class="hint">📶 '+esc(conn.effectiveType||'?')+(conn.downlink?' ~'+conn.downlink+' Mbps':'')
       +' · target '+(conn.downlink&&conn.downlink<2?'720p':'1080p')+'</span>';
     note.after(bar);
     document.getElementById('mgLiveRefresh').onclick=()=>{
       const tab=document.querySelector('[data-tab="livetv"]');if(tab)tab.click();
       if(typeof toast==='function')toast('🔄 Channels refreshed');};
     let favOnly=false;
     document.getElementById('mgLiveFavOnly').onclick=e=>{favOnly=!favOnly;
       e.target.textContent=favOnly?'★ Showing favourites':'★ Favourites only';
       document.querySelectorAll('#grid .card').forEach(c=>{
         const n=(c.querySelector('.card-name')||{}).textContent||'';
         c.style.display=(!favOnly||favs().includes(n.trim()))?'':'none';});};
   }
 };
 /* Trending by country (44) */
 const trendCountry=()=>{
   const head=document.querySelector('#trendingSec .row-head');
   if(!head||document.getElementById('mgTrendCountry'))return;
   const sel=document.createElement('select');sel.id='mgTrendCountry';
   sel.setAttribute('aria-label','Trending by country');
   sel.innerHTML='<option value="">🌍 All countries</option>'
     +['বাংলাদেশ','ভারত','আমেরিকা','পাকিস্তান','তুরস্ক','চীন','যুক্তরাজ্য','কোরিয়া','দক্ষিণ কোরিয়া']
       .map(c=>'<option>'+c+'</option>').join('');
   head.appendChild(sel);
   sel.onchange=async()=>{const row=document.getElementById('trendingRow');if(!row||!sel.value)return;
     try{const feed=await(await fetch('data/feed.json')).json();
       const items=feed.filter(x=>!x.adult&&Number(x.year)>=2010&&x.country===sel.value)
         .sort((a,b)=>String(b.addedDate||'').localeCompare(String(a.addedDate||''))||((b.rating||0)-(a.rating||0))).slice(0,24); /* v319 */
       row.innerHTML=items.map(x=>'<div class="card" role="button" tabindex="0" data-mg-name="'+esc(x.name)+'">'
         +'<div class="card-poster"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(x.poster||'')+'" alt=""></div>'
         +'<div class="card-body"><p class="card-name">'+esc(x.name)+'</p>'
         +'<p class="card-sub">'+esc(x.year||'')+' · '+esc(x.country||'')+'</p></div></div>').join('')
         ||'<p class="hint">No titles</p>';
       row.querySelectorAll('[data-mg-name]').forEach(c=>c.onclick=()=>{
         const si=document.getElementById('searchInput');
         if(si){si.value=c.dataset.mgName;si.dispatchEvent(new Event('input',{bubbles:true}));}
         window.scrollTo({top:0});});
     }catch(e){}};
 };
 /* profile watchlists (48): swap cg_* lists per profile, then reload */
 const profileSwap=()=>{
   const pf=document.getElementById('mgProfile');if(!pf||pf.dataset.mgSwap)return;pf.dataset.mgSwap='1';
   if(!localStorage.getItem('mgActiveProfile'))set('mgActiveProfile',pf.value||'Main');
   pf.addEventListener('change',()=>{
     const old=ls('mgActiveProfile','Main'),neu=pf.value;
     if(old===neu)return;
     const all=ls('mgProfileData',{});const keys=['cg_watchlist','cg_favorites','cg_history','cg_progress'];
     all[old]={};keys.forEach(k=>all[old][k]=localStorage.getItem(k));
     const data=all[neu]||{};keys.forEach(k=>{if(data[k]!=null)localStorage.setItem(k,data[k]);
       else localStorage.removeItem(k)});
     set('mgProfileData',all);set('mgActiveProfile',neu);
     setTimeout(()=>location.reload(),350);});
 };
 /* encrypted backup (71): AES-GCM + PBKDF2, password never stored */
 const keyFrom=async(pw,salt)=>{const km=await crypto.subtle.importKey('raw',
     new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
   return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},
     km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
 const encExport=async pw=>{const salt=crypto.getRandomValues(new Uint8Array(16));
   const iv=crypto.getRandomValues(new Uint8Array(12));const key=await keyFrom(pw,salt);
   const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,
     new TextEncoder().encode(JSON.stringify({t:new Date().toISOString(),store:storeDump()})));
   dl('movieghar-backup-encrypted.json',JSON.stringify({mgEnc:1,salt:b64(salt),iv:b64(iv),data:b64(ct)}));};
 const encImport=async(pw,text)=>{const d=JSON.parse(text);if(!d.mgEnc)throw new Error('not encrypted');
   const key=await keyFrom(pw,unb64(d.salt));
   const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(d.iv)},key,unb64(d.data));
   return storeLoad(JSON.parse(new TextDecoder().decode(pt)).store)};
 /* local TOTP 2FA (69, on-device secret — honest static alternative) */
 const b32enc=buf=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0,out='';
   new Uint8Array(buf).forEach(b=>{val=(val<<8)|b;bits+=8;
     while(bits>=5){out+=A[(val>>>(bits-5))&31];bits-=5}});return out};
 const b32dec=s=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0;const out=[];
   s.toUpperCase().replace(/[^A-Z2-7]/g,'').split('').forEach(c=>{val=(val<<5)|A.indexOf(c);bits+=5;
     if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}});return new Uint8Array(out)};
 const totp=async(secret,when)=>{const counter=Math.floor((when||Date.now())/30000);
   const msg=new DataView(new ArrayBuffer(8));msg.setUint32(4,counter);
   const key=await crypto.subtle.importKey('raw',b32dec(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);
   const sig=new Uint8Array(await crypto.subtle.sign('HMAC',key,msg.buffer));
   const o=sig[19]&15;const code=((sig[o]&127)<<24|(sig[o+1]&255)<<16|(sig[o+2]&255)<<8|(sig[o+3]&255))%1000000;
   return String(code).padStart(6,'0')};
 const totpOk=async code=>{const secret=localStorage.getItem('mg2faSecret');if(!secret)return false;
   for(const dt of[-30000,0,30000])if(await totp(secret,Date.now()+dt)===String(code).trim())return true;
   return false};
 /* admin gate: roles (76) + 2FA + AI proposal approval (89) */
 const adminExtras=()=>{
   const panel=document.getElementById('adminPanel');
   if(!panel||panel.hidden||document.getElementById('mg312Admin'))return;
   const box=document.createElement('div');box.id='mg312Admin';
   box.style.cssText='margin-top:1rem;border-top:1px solid #444;padding-top:1rem';
   const role=ls('mgAdminRole','Owner');
   box.innerHTML='<h3>🔐 Roles / 2FA / AI approval (v312)</h3>'
     +'<label class="field"><span>Admin role (this device)</span><select id="mgRole">'
     +['Owner','Editor','Viewer'].map(r=>'<option'+(r===role?' selected':'')+'>'+r+'</option>').join('')
     +'</select></label><p class="hint">Viewer = দেখা শুধু · Editor = delete ছাড়া · Owner = সব। Server permission নয়, এই ডিভাইসের গেট।</p>'
     +(localStorage.getItem('mg2faSecret')&&!sessionStorage.getItem('mg2faOk')
       ?'<label class="field"><span>🔑 2FA code (authenticator app)</span><input id="mg2faCode" inputmode="numeric" placeholder="123456"></label>'
        +'<button class="btn" id="mg2faVerify" type="button">Verify 2FA</button> <span class="hint" id="mg2faMsg"></span>'
       :'<p class="hint">2FA: '+(localStorage.getItem('mg2faSecret')?'✅ verified this session':'off — Settings থেকে চালু করা যাবে')+'</p>')
     +'<h4>🤖 AI proposal approval</h4><div id="mgAiProp" class="hint">লোড হচ্ছে…</div>'
     +'<div class="detail-actions"><button class="btn" id="mgAiApprove" type="button">✅ Approve</button>'
     +'<button class="btn" id="mgAiReject" type="button">❌ Reject</button>'
     +'<button class="btn" id="mgAuditExport" type="button">⬇ Audit log export</button></div>'
     +'<p class="hint" id="mgAiMsg"></p>';
   panel.appendChild(box);
   const applyRole=()=>{const r=ls('mgAdminRole','Owner');
     const del=document.getElementById('mgBulkDelete'),imp=document.getElementById('mgBulkImportBtn');
     if(del)del.disabled=(r!=='Owner');if(imp)imp.disabled=(r==='Viewer');};
   document.getElementById('mgRole').onchange=e=>{set('mgAdminRole',e.target.value);applyRole()};
   applyRole();
   const vb=document.getElementById('mg2faVerify');
   if(vb)vb.onclick=async()=>{if(await totpOk(document.getElementById('mg2faCode').value)){
       sessionStorage.setItem('mg2faOk','1');document.getElementById('mg2faMsg').textContent='✅ 2FA OK';
     }else document.getElementById('mg2faMsg').textContent='❌ ভুল code';};
   fetch('data/ai-report.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{
     const sd=d.selfDiagnosis||{};
     document.getElementById('mgAiProp').innerHTML='Date: '+esc(d.generatedDate||'—')
       +'<br>Status: '+esc(sd.status||'—')+'<br>Proposal: '+esc(sd.proposal||'none')
       +'<br>আগের সিদ্ধান্ত: '+esc(ls('mgAiDecision','—'));})
     .catch(()=>{document.getElementById('mgAiProp').textContent='ai-report আনা যায়নি';});
   const decide=v=>{set('mgAiDecision',v+' · '+new Date().toISOString());
     document.getElementById('mgAiMsg').textContent='✅ সিদ্ধান্ত সেভ: '+v+' (code বদল Muse/owner review-তেই হবে)';};
   document.getElementById('mgAiApprove').onclick=()=>decide('APPROVED');
   document.getElementById('mgAiReject').onclick=()=>decide('REJECTED');
   document.getElementById('mgAuditExport').onclick=()=>dl('movieghar-audit-log.json',
     JSON.stringify({adminLog:ls('mgAdminLog',[]),errors:ls('mgErrorLog',[]),
       playDiag:ls('mgPlayDiag',[]),aiDecision:ls('mgAiDecision',null)},null,1));
 };
 /* settings extra box: recovery, encrypted backup, sync code, checks */
 const build=()=>{
   const card=document.querySelector('#settingsModal .modal-card');
   if(!card||document.getElementById('mg312Box'))return;
   const d=document.createElement('div');d.id='mg312Box';d.className='mg-roadmap';
   d.innerHTML='<hr><h3>🛠 More tools (v312)</h3>'
     +'<label class="field"><span>🔒 Backup password (encrypted backup)</span>'
     +'<input id="mg312Pw" type="password" autocomplete="new-password" placeholder="password"></label>'
     +'<div class="detail-actions">'
     +'<button class="btn" id="mgEncExport" type="button">🔒 Encrypted backup</button>'
     +'<label class="btn">🔓 Restore encrypted<input id="mgEncFile" type="file" accept=".json" hidden></label>'
     +'<button class="btn" id="mgSyncCopy" type="button">📋 Copy sync code</button>'
     +'<button class="btn" id="mgSyncPaste" type="button">📥 Paste sync code</button></div>'
     +'<div class="detail-actions">'
     +'<button class="btn" id="mgRecover" type="button">♻ One-click recovery</button>'
     +'<button class="btn" id="mgSnapshotRestore" type="button">↩ Restore today\'s snapshot</button>'
     +'<button class="btn" id="mgApiCheck" type="button">🌐 API / repo check</button>'
     +'<button class="btn" id="mgSeoCheck" type="button">🔍 SEO / indexing check</button></div>'
     +'<div class="detail-actions">'
     +'<button class="btn" id="mg2faSetup" type="button">🔑 Setup local 2FA</button>'
     +'<button class="btn" id="mg2faOff" type="button">2FA off</button></div>'
     +'<p class="hint">Sync code / encrypted backup দিয়ে অন্য ফোনে watchlist+settings তোলা যায় — server sync নয়। '
     +'2FA secret এই ফোনেই থাকে (static site-এর সৎ সীমা)।</p>'
     +'<p class="hint" id="mg312Out" aria-live="polite"></p>';
   card.appendChild(d);
   const pw=()=>document.getElementById('mg312Pw').value;
   document.getElementById('mgEncExport').onclick=async()=>{
     if(pw().length<4){say('❌ অন্তত ৪ অক্ষরের password দাও');return}
     await encExport(pw());say('✅ Encrypted backup ডাউনলোড হয়েছে');};
   document.getElementById('mgEncFile').onchange=e=>{const f=e.target.files[0];if(!f)return;
     f.text().then(async t=>{try{const n=await encImport(pw(),t);
       say('✅ Restore হয়েছে ('+n+'টা) — সাইট আবার খুলো');}
       catch(err){say('❌ Password ভুল বা ফাইল ঠিক নেই')}});};
   document.getElementById('mgSyncCopy').onclick=async()=>{
     const code=b64(new TextEncoder().encode(JSON.stringify(storeDump())));
     try{await navigator.clipboard.writeText(code);
       say('✅ Sync code কপি হয়েছে ('+Math.round(code.length/1024)+' KB) — অন্য ফোনে paste করো');}
     catch(e){say('❌ কপি হয়নি — encrypted backup ব্যবহার করো')}};
   document.getElementById('mgSyncPaste').onclick=async()=>{
     try{const code=await navigator.clipboard.readText();
       const n=storeLoad(JSON.parse(new TextDecoder().decode(unb64(code.trim()))));
       say('✅ Sync হয়েছে ('+n+'টা) — সাইট আবার খুলো');}
     catch(e){say('❌ Clipboard-এ ঠিক sync code নেই')}};
   document.getElementById('mgRecover').onclick=async()=>{
     say('♻ Recovery চলছে…');
     try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}
       if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();
         await Promise.all(rs.map(r=>r.unregister()))}}catch(e){}
     location.reload();};
   document.getElementById('mgSnapshotRestore').onclick=()=>{
     const snap=ls('mgSnapshot',null);
     if(!snap){say('❌ Snapshot নেই');return}
     say('✅ Snapshot restore হয়েছে ('+storeLoad(snap.store)+'টা) — সাইট আবার খুলো');};
   document.getElementById('mgApiCheck').onclick=async()=>{
     say('⏳ Checking…');const lines=[];
     for(const u of['data/feed.json','data/status.json','data/ai-report.json','manifest.webmanifest','sw.js','robots.txt','sitemap.xml']){
       let ok=false,tries=0;
       while(!ok&&tries<3){tries++;try{const r=await fetch(u,{cache:'no-store'});ok=r.ok}catch(e){}
         if(!ok)await new Promise(r=>setTimeout(r,600*tries));}
       lines.push((ok?'✅':'❌')+' '+u+(tries>1?' (retry '+tries+')':''));}
     const up=ls('mgChannelUptime',{});const top=Object.entries(up)
       .sort((a,b)=>b[1].tries-a[1].tries).slice(0,5)
       .map(([n,r])=>esc(n)+': '+r.tries+' tries').join(' · ');
     const diag=ls('mgPlayDiag',[]);
     say(lines.join('<br>')+'<br>📺 Channel tries: '+(top||'—')
       +'<br>▶ Playback diagnostics: '+diag.length+' events'
       +(diag.length?' · last '+esc(diag[diag.length-1].ev):'')
       +'<br>Repo: github.com/anxietyovrof-code/Movieghar');};
   document.getElementById('mgSeoCheck').onclick=()=>{
     const q=s=>document.querySelector(s);
     const checks=[['Title',!!document.title],['Meta description',!!q('meta[name="description"]')],
       ['Canonical (own host)',!!q('link[rel="canonical"]')],['OG title',!!q('meta[property="og:title"]')],
       ['Schema JSON-LD',!!q('script[type="application/ld+json"]')],['lang=bn',document.documentElement.lang==='bn'],
       ['Favicon 4K',!!q('link[rel="icon"]')],['HTTPS',location.protocol==='https:']];
     say(checks.map(([n,ok])=>(ok?'✅':'❌')+' '+n).join('<br>')
       +'<br>🔍 Indexing: <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a>'
       +' (দুই হোস্টই verified; তারিখের প্রতিশ্রুতি নয়)');};
   document.getElementById('mg2faSetup').onclick=()=>{
     const secret=b32enc(crypto.getRandomValues(new Uint8Array(20)));
     localStorage.setItem('mg2faSecret',secret);sessionStorage.removeItem('mg2faOk');
     say('🔑 Authenticator app-এ এই secret বসাও (একবারই দেখাচ্ছি):<br><b>'+esc(secret)+'</b>'
       +'<br>তারপর Admin প্যানেলে ৬-সংখ্যার code দিয়ে verify করো।');};
   document.getElementById('mg2faOff').onclick=()=>{
     localStorage.removeItem('mg2faSecret');sessionStorage.removeItem('mg2faOk');say('2FA off করা হয়েছে');};
 };
 const tick=()=>{build();profileSwap();decorateLive();trendCountry();webp();adminExtras();};
 let _p=false;const _sched=()=>{if(_p)return;_p=true;setTimeout(()=>{_p=false;tick()},400)};new MutationObserver(_sched).observe(document.body,{childList:true,subtree:true}); /* PERF_DEEP_V323 */
 document.addEventListener('DOMContentLoaded',tick);tick();
}catch(e){}})();

/* ROADMAP_MISSING_V313 — owner 2026-12-14 "যা যা বাদ গেছে সেগুলোর কাজ
   কাম শুরু করে দাও". Remaining partial/missing points, free/static
   only, honest limits unchanged (no server account/sync/2FA).
   Player design frozen: skip-recap is a seek + toast, no new buttons. */
(function(){try{
  const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,'');
  const profile=()=>{try{return (ls('mgRoadmap',{}).profile)||'Main'}catch(e){return 'Main'}};
  const SKEY=()=>'mg313_'+profile();
  const S=Object.assign({skipRecap:false,avif:false,hideRecent:false,hideForYou:false,hideViewed:false,order:[]},ls(SKEY(),{}));
  const save=()=>set(SKEY(),S);
  const toast313=m=>{let t=document.getElementById('mg313Toast');if(!t){t=document.createElement('div');t.id='mg313Toast';t.className='mg313-toast';document.body.appendChild(t)}t.textContent=m;t.style.opacity='1';setTimeout(()=>{t.style.opacity='0'},2600)};
  /* --- 69: 2FA gate BEFORE admin panel opens (on-device secret) --- */
  const b32dec=s=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,val=0;const out=[];s.toUpperCase().replace(/[^A-Z2-7]/g,'').split('').forEach(c=>{val=(val<<5)|A.indexOf(c);bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}});return new Uint8Array(out)};
  const totp=async(secret,when)=>{const counter=Math.floor((when||Date.now())/30000);const msg=new DataView(new ArrayBuffer(8));msg.setUint32(4,counter);const key=await crypto.subtle.importKey('raw',b32dec(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);const sig=new Uint8Array(await crypto.subtle.sign('HMAC',key,msg.buffer));const o=sig[19]&15;return String((((sig[o]&127)<<24|(sig[o+1]&255)<<16|(sig[o+2]&255)<<8|(sig[o+3]&255))%1000000)).padStart(6,'0')};
  window.__mg2faGate=async()=>{const secret=localStorage.getItem('mg2faSecret');if(!secret)return true;
    if(sessionStorage.getItem('mg2faOk')==='1')return true;
    const code=prompt('🔐 2FA code (authenticator app-এর ৬-সংখ্যার code):');if(!code)return false;
    for(const dt of[-30000,0,30000]){try{if(await totp(secret,Date.now()+dt)===String(code).trim()){sessionStorage.setItem('mg2faOk','1');return true}}catch(e){}}
    toast313('❌ 2FA code মেলেনি');return false};
  /* --- 25: Skip Recap (native long video, seek + toast only) --- */
  const recapDone=new WeakSet();
  document.addEventListener('playing',e=>{const v=e.target;if(!S.skipRecap||!v||v.tagName!=='VIDEO')return;
    if(recapDone.has(v)||!(v.duration>600)||v.currentTime>8)return;recapDone.add(v);
    try{v.currentTime=Math.min(60,v.duration-5);toast313('⏭ Recap skip করা হয়েছে')}catch(err){}},true);
  /* --- 59/60/64: Live TV recent row, favourite pin, ok/fail uptime --- */
  let lastChannel='';
  const liveDecorate=()=>{
    const grid=document.getElementById('grid');if(!grid)return;
    const cards=[...grid.querySelectorAll('.card')].filter(c=>c.querySelector('.live-badge'));
    if(!cards.length)return;
    const favs=ls('mgFavChannels',[]);
    const _sorted=cards.slice().sort((a,b)=>{const an=(a.querySelector('.card-name')||{}).textContent||'',bn=(b.querySelector('.card-name')||{}).textContent||'';
      return (favs.includes(bn.trim())?1:0)-(favs.includes(an.trim())?1:0)});
    if(_sorted.some((c,i)=>c!==cards[i]))_sorted.forEach(c=>grid.appendChild(c)); /* PERF_DEEP_V323: was infinite MutationObserver loop on Live TV */
    cards.forEach(c=>{if(c.dataset.mg313)return;c.dataset.mg313='1';
      c.addEventListener('click',()=>{const n=((c.querySelector('.card-name')||{}).textContent||'').trim();lastChannel=n;
        let r=ls('mgRecentChannels',[]).filter(x=>x!==n);r.unshift(n);set('mgRecentChannels',r.slice(0,8))})});
    let row=document.getElementById('mgRecentRow');
    const recent=ls('mgRecentChannels',[]);
    if(recent.length){if(!row){row=document.createElement('div');row.id='mgRecentRow';row.className='mg313-recent';grid.parentNode.insertBefore(row,grid)}
      const html='<span>🕘 Recent:</span>'+recent.map(n=>'<button type="button" class="mg313-chip" data-ch="'+esc(n)+'">'+esc(n)+'</button>').join('');
      if(row.innerHTML!==html){row.innerHTML=html;row.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{
        const c=cards.find(x=>(((x.querySelector('.card-name')||{}).textContent||'').trim())===b.dataset.ch);if(c)c.click()})}}
  };
  const uptimeMark=ok=>{if(!lastChannel)return;const u=ls('mgChannelUptime',{});const r=u[lastChannel]||{tries:0};
    r[ok?'ok':'fail']=(r[ok?'ok':'fail']||0)+1;r.lastOk=ok;r.last=new Date().toISOString();u[lastChannel]=r;set('mgChannelUptime',u)};
  document.addEventListener('playing',e=>{if(e.target&&e.target.tagName==='VIDEO')uptimeMark(true)},true);
  document.addEventListener('error',e=>{if(e.target&&e.target.tagName==='VIDEO')uptimeMark(false)},true);
  /* --- 53: Home section hide + order --- */
  const SECTIONS=['continueSec','trendingSec','recentSec','gemsSec','forYouSec','viewedSec','collectionsSec'];
  const applyHome=()=>{const _tab=(document.querySelector('#tabs .tab.active')||{}).dataset?.tab; /* LIVE_TV_ONLY_V324: observer must never resurrect movie sections on Live TV/18+ */
    if(_tab==='livetv'||_tab==='adult'){SECTIONS.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none'});['providersSec','filters','hero','statusStripSec','downloadSec'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none'});return}
    const hide={recentSec:S.hideRecent,forYouSec:S.hideForYou,viewedSec:S.hideViewed};
    SECTIONS.forEach(id=>{const el=document.getElementById(id);if(el&&hide[id])el.style.display='none';
      else if(el&&el.style.display==='none'&&hide[id]===false)el.style.display=''});
    if(S.order&&S.order.length){const first=document.getElementById(SECTIONS.find(id=>document.getElementById(id)));
      if(first&&first.parentNode){const parent=first.parentNode;
        S.order.forEach(id=>{const el=document.getElementById(id);if(el&&el.parentNode===parent)parent.appendChild(el)})}}};
  /* --- 104: AVIF poster via free proxy, opt-in, JPG fallback --- */
  const avif=()=>{if(!S.avif)return;document.querySelectorAll('img[src*="i.ytimg.com"]').forEach(im=>{
    if(im.dataset.mgAvif)return;im.dataset.mgAvif='1';const orig=im.src;
    im.addEventListener('error',()=>{if(im.src!==orig)im.src=orig},{once:true});
    im.src='https://images.weserv.nl/?url='+encodeURIComponent(orig.replace(/^https?:\/\//,''))+'&output=avif'})};
  /* --- settings box --- */
  const build=()=>{const card=document.querySelector('#settingsModal .modal-card');
    if(!card||document.getElementById('mg313Box'))return;
    const d=document.createElement('div');d.id='mg313Box';d.className='mg-roadmap';
    d.innerHTML='<hr><h3>🛠 More tools (v313)</h3>'
      +'<label class="field"><span>⏭ Skip Recap (লম্বা ভিডিও)</span><input id="mgSkipRecap" type="checkbox"></label>'
      +'<label class="field"><span>🖼 AVIF poster (proxy, ঐচ্ছিক)</span><input id="mgAvif" type="checkbox"></label>'
      +'<label class="field"><span>🙈 Hide Recently Added</span><input id="mgHideRecent" type="checkbox"></label>'
      +'<label class="field"><span>🙈 Hide For You</span><input id="mgHideForYou" type="checkbox"></label>'
      +'<label class="field"><span>🙈 Hide Recently Viewed</span><input id="mgHideViewed" type="checkbox"></label>'
      +'<div class="detail-actions"><button class="btn" id="mgOrderReset" type="button">↕ Home order reset</button>'
      +'<button class="btn" id="mgSeoDeep" type="button">🔍 SEO duplicate + render test</button>'
      +'<button class="btn" id="mgIndexDash" type="button">🌐 Indexing dashboard</button></div>'
      +'<label class="field"><span>🔒 Sync password (encrypted sync code)</span><input id="mg313Pw" type="password" autocomplete="new-password" placeholder="password"></label>'
      +'<div class="detail-actions"><button class="btn" id="mgEncSyncCopy" type="button">🔒 Copy encrypted sync</button>'
      +'<button class="btn" id="mgEncSyncPaste" type="button">🔓 Paste encrypted sync</button></div>'
      +'<p id="mg313Out" style="font-size:.85rem;line-height:1.6"></p>';
    card.appendChild(d);
    const out=()=>document.getElementById('mg313Out');const say=m=>{const o=out();if(o)o.innerHTML=m};
    const bind=(id,key,fn)=>{const el=document.getElementById(id);el.checked=!!S[key];
      el.onchange=()=>{S[key]=el.checked;save();if(fn)fn()}};
    bind('mgSkipRecap','skipRecap');bind('mgAvif','avif',avif);
    bind('mgHideRecent','hideRecent',applyHome);bind('mgHideForYou','hideForYou',applyHome);bind('mgHideViewed','hideViewed',applyHome);
    document.getElementById('mgOrderReset').onclick=()=>{S.order=[];save();say('✅ Home order reset — সাইট আবার খুললেই আগের মতো')};
    /* 99/100: rendering test + duplicate SEO content detection */
    document.getElementById('mgSeoDeep').onclick=async()=>{say('⏳ Checking…');try{
      const [feed,htmlText,sm]=await Promise.all([
        fetch('data/feed.json').then(r=>r.json()),
        fetch(location.pathname,{cache:'no-store'}).then(r=>r.text()),
        fetch('sitemap.xml',{cache:'no-store'}).then(r=>r.text()).catch(()=> '')]);
      const seen={},dup=[];feed.forEach(it=>{const k=(it.name||'').toLowerCase()+'|'+(it.year||'');
        if(seen[k])dup.push(it.name);seen[k]=1});
      const descSeen={},descDup=[];feed.forEach(it=>{const k=(it.description||'').slice(0,80);
        if(k&&descSeen[k]&&descSeen[k]!==it.name)descDup.push(it.name);descSeen[k]=it.name});
      const dir=feed.filter(x=>x.director).length;
      say('🖥 Static render: title '+( /<title>[^<]*মুভিঘর/.test(htmlText)?'✅':'❌')
        +' · meta description '+(/name="description"/.test(htmlText)?'✅':'❌')
        +' · canonical '+(/rel="canonical"/.test(htmlText)?'✅':'❌')
        +' · schema '+(/application\/ld\+json/.test(htmlText)?'✅':'❌')
        +'<br>🗺 Sitemap URLs: '+((sm.match(/<loc>/g)||[]).length)
        +'<br>👥 Duplicate name+year: '+dup.length+(dup.length?' ('+esc(dup.slice(0,5).join(', '))+')':'')
        +'<br>📝 Same-description titles: '+descDup.length
        +'<br>🎬 Director তথ্য আছে: '+dir+'/'+feed.length+' টাইটেলে (বাকি ফ্রি এআই প্রতি ঘণ্টায় যাচাই করে পূরণ করছে)');
    }catch(e){say('❌ Check হয়নি: '+esc(e.message))}};
    /* 95: indexing dashboard (static: sitemap/canonical + Console links) */
    document.getElementById('mgIndexDash').onclick=async()=>{say('⏳ Checking…');try{
      const sm=await fetch('sitemap.xml',{cache:'no-store'}).then(r=>r.text());
      const can=(document.querySelector('link[rel="canonical"]')||{}).href||'—';
      say('🌐 এই হোস্ট: '+esc(location.origin)+'<br>🔗 Canonical: '+esc(can)
        +'<br>🗺 Sitemap URLs: '+((sm.match(/<loc>/g)||[]).length)+' (প্রতি টাইটেলের deep linkসহ, দুই হোস্ট)'
        +'<br>🔍 <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Google Search Console</a>'
        +' — দুই হোস্টই verified; আসল index অবস্থা ওখানেই দেখা যায়, সাইটের ভিতরে Google-এর data আসে না (static সীমা)।');
    }catch(e){say('❌ Check হয়নি: '+esc(e.message))}};
    /* 49: encrypted sync code (AES-GCM, password never saved) */
    const storeDump=()=>{const s={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
      if(/^(cg_|mg)/.test(k)&&!/pin|hash|secret|2fa/i.test(k))s[k]=localStorage.getItem(k)}return s};
    const keyFrom=async(pw,salt)=>{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
      return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
    const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
    const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    document.getElementById('mgEncSyncCopy').onclick=async()=>{const pw=document.getElementById('mg313Pw').value;
      if(!pw){say('❌ আগে password দাও');return}
      const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const key=await keyFrom(pw,salt);
      const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({store:storeDump()})));
      const code='MG313:'+b64(new TextEncoder().encode(JSON.stringify({salt:b64(salt),iv:b64(iv),data:b64(data)})));
      try{await navigator.clipboard.writeText(code);say('✅ Encrypted sync code copy হয়েছে — অন্য ফোনে password দিয়ে paste করো')}catch(e){prompt('Sync code copy করো:',code)}};
    document.getElementById('mgEncSyncPaste').onclick=async()=>{const pw=document.getElementById('mg313Pw').value;
      if(!pw){say('❌ আগে password দাও');return}
      const code=prompt('Encrypted sync code paste করো:');if(!code)return;
      try{const d=JSON.parse(new TextDecoder().decode(unb64(code.trim().replace(/^MG313:/,''))));
        const key=await keyFrom(pw,unb64(d.salt));
        const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(d.iv)},key,unb64(d.data));
        const store=JSON.parse(new TextDecoder().decode(pt)).store;let n=0;
        Object.entries(store).forEach(([k,v])=>{if(/^(cg_|mg)/.test(k)&&!/pin|hash|secret|2fa/i.test(k)){localStorage.setItem(k,v);n++}});
        say('✅ Sync হয়েছে ('+n+'টা) — সাইট আবার খুলো');
      }catch(e){say('❌ Sync হয়নি — password/code মেলেনি')}};
  };
  const tick=()=>{build();applyHome();liveDecorate();avif()};
  let _p=false;const _sched=()=>{if(_p)return;_p=true;setTimeout(()=>{_p=false;tick()},400)};new MutationObserver(_sched).observe(document.body,{childList:true,subtree:true}); /* PERF_DEEP_V323 */
  document.addEventListener('DOMContentLoaded',tick);tick();
}catch(e){}})();

/* MASTER_PLAN_STAGE1_V363 (owner 2026-12-17): search history chips,
   offline/online notice, Terms notice. Real local features only, no fake
   buttons, player code untouched. */
(function(){
  try{
    var KEY='mg_search_history_v363';
    var load=function(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(function(x){return typeof x==='string'&&x.trim()}).slice(0,8):[]}catch(e){return[]}};
    var save=function(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,8)))}catch(e){}};
    var input=document.getElementById('searchInput');
    if(input&&!document.getElementById('searchHistoryBar')){
      var bar=document.createElement('div');bar.id='searchHistoryBar';bar.className='search-history-bar';bar.setAttribute('aria-label','Recent searches');bar.hidden=true;
      var wrap=input.closest('.search-wrap');if(wrap&&wrap.parentNode)wrap.parentNode.insertBefore(bar,wrap.nextSibling);
      var render=function(){
        var items=load();bar.textContent='';bar.hidden=!items.length;if(!items.length)return;
        var label=document.createElement('span');label.className='sh-label';label.textContent='🕘';bar.appendChild(label);
        items.forEach(function(q){
          var b=document.createElement('button');b.type='button';b.className='sh-chip';b.textContent=q;
          b.onclick=function(){input.value=q;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();};
          bar.appendChild(b);
        });
        var c=document.createElement('button');c.type='button';c.className='sh-chip sh-clear';c.textContent='✕';
        c.setAttribute('aria-label','Clear search history');
        c.onclick=function(){save([]);render();};bar.appendChild(c);
      };
      var timer=null;
      input.addEventListener('input',function(){
        clearTimeout(timer);
        timer=setTimeout(function(){
          var q=input.value.trim();if(q.length<2)return;
          var items=load().filter(function(x){return x.toLowerCase()!==q.toLowerCase()});
          items.unshift(q);save(items);render();
        },1200);
      });
      input.addEventListener('focus',render);render();
    }
    if(!document.getElementById('mgOfflineNotice')){
      var note=document.createElement('div');note.id='mgOfflineNotice';note.className='mg-offline-notice';note.hidden=true;
      note.setAttribute('role','status');document.body.appendChild(note);
      var show=function(on){
        note.hidden=false;
        note.textContent=on?'✅ ইন্টারনেট ফিরেছে / Back online':'⚠️ ইন্টারনেট নেই — সেভ করা পেজ দেখাচ্ছে / Offline — showing saved pages';
        if(on)setTimeout(function(){note.hidden=true},3500);
      };
      window.addEventListener('offline',function(){show(false)});
      window.addEventListener('online',function(){show(true)});
      if(!navigator.onLine)show(false);
    }
    var priv=document.getElementById('privacyNotice');
    if(priv&&!document.getElementById('termsNotice')){
      var t=document.createElement('p');t.className='hint';t.id='termsNotice';
      t.textContent='📜 Terms / শর্ত: মুভিঘর শুধু অফিসিয়াল/অনুমোদিত ফ্রি সোর্সের লিংক দেখায়; ভিডিওর অধিকার মূল মালিকের। 18+ অংশ শুধু প্রাপ্তবয়স্কদের জন্য। ভাঙা লিংক বা অভিযোগ থাকলে অভিযোগ বক্সে জানান — যাচাই করে ঠিক করা হবে।';
      priv.parentNode.insertBefore(t,priv.nextSibling);
    }
  }catch(e){}
})();

/* MASTER_PLAN_STAGE2_V364 (owner 2026-12-17): maintenance mode (owner
   switch in data/ai-control.json), analytics export in ? panel.
   Real features only, player untouched. */
(function(){
  try{
    fetch('data/ai-control.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(c){
      if(!c||c.maintenanceMode!==true)return;
      if(sessionStorage.getItem('mg_maint_bypass')==='1')return;
      var o=document.createElement('div');o.id='mgMaintenance';o.setAttribute('role','alertdialog');o.setAttribute('aria-label','Maintenance');
      var card=document.createElement('div');card.className='mg-maint-card';
      var h=document.createElement('h2');h.textContent='🛠️ রক্ষণাবেক্ষণ চলছে / Maintenance';
      var m=document.createElement('p');m.textContent=(typeof c.maintenanceMessage==='string'&&c.maintenanceMessage.trim())?c.maintenanceMessage:'সাইট আপডেট হচ্ছে, একটু পরে আবার আসুন। / Updating — please come back soon.';
      var b=document.createElement('button');b.type='button';b.className='sh-chip';b.textContent='Admin প্রবেশ';
      b.onclick=function(){try{sessionStorage.setItem('mg_maint_bypass','1')}catch(e){}o.remove();};
      card.append(h,m,b);o.appendChild(card);document.body.appendChild(o);
    }).catch(function(){});
    var statsBtn=document.getElementById('viewStatsBtn');
    if(statsBtn&&!document.getElementById('mgStatsExportBtn')){
      var eb=document.createElement('button');eb.type='button';eb.id='mgStatsExportBtn';eb.className='sh-chip';eb.textContent='⬇ Analytics export';
      eb.onclick=function(){
        var box=document.getElementById('viewStatsBox');
        var text='Movieghar analytics '+new Date().toISOString()+'\n'+((box&&box.textContent.trim())||'No stats loaded yet — open view stats first.');
        var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='movieghar-analytics.txt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
      };
      statsBtn.parentNode.insertBefore(eb,statsBtn.nextSibling);
    }
  }catch(e){}
})();

/* SMART_CHIPS_REMOVE_V400 (owner 2026-12-17): smart-search
   example chips row removed at owner's order — it must NOT come
   back. Typing a natural-language query still works (mgSmartParse
   MASTER_PLAN_STAGE5_V367); dub chips under search (mgDubBar
   DUB_SEARCH_CHIPS_V394) and search suggestions (SEARCH_SUGGEST_V397)
   stay. */



/* DUB_SEARCH_CHIPS_V394 (owner 2026-12-17): Hindi/Bengali/Urdu dub
   chips removed from Home top; they show only under the search box
   when search is opened/focused. Tap applies the real language
   filter (all kinds, Urdu includes Pakistani drama via langMatches
   upstream) and clears the typed query. */
(function(){
  try{
    var input=document.getElementById('searchInput');
    if(!input||document.getElementById('mgDubBar'))return;
    var bar=document.createElement('div');bar.id='mgDubBar';bar.className='search-history-bar mg-dub-bar';
    bar.setAttribute('aria-label','Dubbed filters');bar.hidden=true;
    var label=document.createElement('span');label.className='sh-label';label.textContent='🎙️';bar.appendChild(label);
    [['হিন্দি ডাবড','🎥 Hindi Dubbed'],['বাংলা ডাবড','🎭 Bengali Dubbed'],['উর্দু ডাবড','🌙 Urdu Dubbed']].forEach(function(pair){
      var b=document.createElement('button');b.type='button';b.className='sh-chip';b.textContent=pair[1];
      b.setAttribute('aria-label','Show only '+pair[1]);
      b.addEventListener('mousedown',function(ev){ev.preventDefault();});
      b.onclick=function(){
        Object.assign(S.filters,{genre:'',lang:pair[0],industry:'',country:'',year:'',provider:'',studio:''});
        input.value='';S.query='';S.gridShown=24;
        [['#filterGenre','genre'],['#filterLang','lang'],['#filterIndustry','industry'],['#filterCountry','country'],['#filterYear','year'],['#filterProvider','provider'],['#filterStudio','studio']].forEach(function(x){
          var el=document.querySelector(x[0]);if(el)el.value=S.filters[x[1]]||'';
        });
        bar.hidden=true;input.blur();
        setTab('home');
        var g=document.getElementById('gridTitle');if(g)g.scrollIntoView({behavior:'smooth',block:'start'});
      };
      bar.appendChild(b);
    });
    var wrap=input.closest('.search-wrap');
    if(wrap&&wrap.parentNode)wrap.parentNode.insertBefore(bar,wrap.nextSibling);
    var hideTimer=null;
    input.addEventListener('focus',function(){clearTimeout(hideTimer);bar.hidden=false;});
    input.addEventListener('input',function(){bar.hidden=false;});
    input.addEventListener('blur',function(){hideTimer=setTimeout(function(){bar.hidden=true;},180);});
  }catch(e){}
})();


/* MASTER_PLAN_STAGE7_V369 (master plan §11 cookie/storage consent +
   §10 app-update notice): honest notice — no tracking cookies, only
   this-device storage for watchlist/history/settings; OK dismisses
   for good on this device. Update notice shows once after a service
   worker update reload (flag set before reload). Player untouched,
   no login/mail wall for visitors. */
(function(){
  try{
    if(sessionStorage.getItem('mg_updated_notice')==='1'){
      sessionStorage.removeItem('mg_updated_notice');
      var u=document.createElement('div');u.className='mg-offline-notice';u.setAttribute('role','status');
      u.textContent='✅ সাইট আপডেট হয়েছে / Site updated to the latest version';
      document.body.appendChild(u);setTimeout(function(){u.remove()},4000);
    }
    if('serviceWorker' in navigator){
      var had=!!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange',function(){
        if(had){try{sessionStorage.setItem('mg_updated_notice','1')}catch(e){}}
      });
    }
    if(localStorage.getItem('mg_storage_notice_v369')==='1')return;
    var bar=document.createElement('div');bar.id='mgStorageNotice';bar.setAttribute('role','region');
    bar.setAttribute('aria-label','Storage notice');
    var txt=document.createElement('span');
    txt.textContent='🍪 আমরা tracking cookie ব্যবহার করি না। Watchlist, history আর settings শুধু এই ডিভাইসেই সেভ থাকে — লগইন/মেইল ছাড়াই সব দেখা যাবে। / No tracking cookies; your lists stay on this device. No login needed.';
    var ok=document.createElement('button');ok.type='button';ok.className='sh-chip';ok.textContent='ঠিক আছে / OK';
    ok.onclick=function(){try{localStorage.setItem('mg_storage_notice_v369','1')}catch(e){}bar.remove();};
    bar.append(txt,ok);document.body.appendChild(bar);
  }catch(e){}
})();


/* MASTER_PLAN_STAGE8_V370 (master plan §17 Android/Google TV +
   §15 keyboard navigation): TV-remote / keyboard arrow keys move
   focus spatially between visible cards and controls. Typing in a
   field and the open player keep their own arrow behaviour (player
   seek untouched); Enter/Space already open the focused card. */
(function(){
  try{
    function visible(el){
      if(!el||el.disabled||el.hidden)return false;
      var r=el.getBoundingClientRect();
      if(r.width<8||r.height<8)return false;
      var st=getComputedStyle(el);
      return st.display!=='none'&&st.visibility!=='hidden';
    }
    function candidates(){
      return Array.prototype.slice.call(document.querySelectorAll(
        '.card[tabindex],button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]'
      )).filter(visible);
    }
    function move(dir){
      var list=candidates(); if(!list.length)return false;
      var cur=document.activeElement;
      if(!cur||list.indexOf(cur)<0){list[0].focus({preventScroll:true});list[0].scrollIntoView({block:'nearest',inline:'nearest'});return true;}
      var c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2,best=null,bestScore=1e18;
      list.forEach(function(el){
        if(el===cur)return;
        var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,dx=x-cx,dy=y-cy;
        var primary=(dir==='right')?dx:(dir==='left')?-dx:(dir==='down')?dy:-dy;
        if(primary<=4)return;
        var cross=(dir==='left'||dir==='right')?Math.abs(dy):Math.abs(dx);
        var score=primary+cross*2.2;
        if(score<bestScore){bestScore=score;best=el;}
      });
      if(!best)return false;
      best.focus({preventScroll:true});
      best.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
      return true;
    }
    document.addEventListener('keydown',function(ev){
      var dir={ArrowRight:'right',ArrowLeft:'left',ArrowDown:'down',ArrowUp:'up'}[ev.key];
      if(!dir||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      var t=ev.target,tag=t&&t.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
      var player=document.getElementById('playerModal')||document.querySelector('.player-modal,.player-overlay');
      if(player&&visible(player))return;
      if(move(dir))ev.preventDefault();
    });
  }catch(e){}
})();


/* MASTER_PLAN_STAGE12_V374 (master plan §17 personalized notifications,
   honest local version): on a return visit, count non-adult titles that
   were not in this device's last-seen set and toast the real number.
   No server, no push permission, no login/mail wall. First visit only
   seeds the set. Player untouched. */
(function(){try{
  var KEY='mg_seenTitleHashes_v374';
  function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
  function run(tries){
    /* BUGFIX_ROUND2_V492: compute from the already-loaded catalog.
       This used to fetch the whole data/feed.json again (~4.6MB) on
       every load just to hash titles, defeating the split feed. */
    var feed=(typeof S!=='undefined'&&Array.isArray(S.catalog))?S.catalog:[];
    if(feed.length<100){if((tries||0)<30)setTimeout(function(){run((tries||0)+1)},1000);return;}
    (function(){
      var keys=feed.filter(function(x){return x&&!x.adult}).map(function(x){return hash(String(x.youtubeId||((x.name||'')+'|'+(x.year||''))))});
      var prev=null;try{prev=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
      try{localStorage.setItem(KEY,JSON.stringify(keys))}catch(e){}
      if(!Array.isArray(prev)||!prev.length)return;
      var seen={};prev.forEach(function(k){seen[k]=1});
      var fresh=keys.filter(function(k){return !seen[k]}).length;
      if(fresh>0&&fresh<=250&&typeof toast==='function')toast('🆕 '+fresh+'টি নতুন টাইটেল এসেছে — Recently Added-এ দেখুন',5200);
    })();
  }
  if('requestIdleCallback' in window)requestIdleCallback(function(){setTimeout(run,1200)},{timeout:4000});
  else setTimeout(run,2500);
}catch(e){}})();

/* SEARCH_SUGGEST_V397 (owner 2026-12-17): typing in search shows similar
   titles right under the search box; tapping one opens it directly.
   Matches name + cast with the same fuzzy/transliterated tokens as voice
   search, so Bengali typing finds English titles and small spelling
   mistakes still match. Adult titles never appear (visibleLibrary). */
(function(){
  try{
    var input=document.getElementById('searchInput');
    if(!input||document.getElementById('mgSuggest'))return;
    var box=document.createElement('div');box.id='mgSuggest';box.className='mg-suggest';
    box.setAttribute('role','listbox');box.setAttribute('aria-label','Search suggestions');box.hidden=true;
    var wrap=input.closest('.search-wrap');
    if(wrap&&wrap.parentNode)wrap.parentNode.insertBefore(box,wrap.nextSibling);
    input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','mgSuggest');
    var items=[],active=-1,timer=null;
    function hide(){box.hidden=true;box.textContent='';items=[];active=-1;input.setAttribute('aria-expanded','false');}
    function score(it,q,qt){
      var name=(it.name||'').toLowerCase(),cast=((it.cast||[]).join(' ')+' '+((it.director||[]).join? (it.director||[]).join(' '):(it.director||''))).toLowerCase(),best=0; /* MASTER_CHECKLIST_V481 director search */
      if(name.indexOf(q)===0)best=100;
      else if(name.indexOf(q)>-1)best=80;
      else if(cast.indexOf(q)>-1)best=60;
      if(best<80&&qt.length&&typeof voiceTokens==='function'&&typeof tokenSim==='function'){
        var hay=voiceTokens((it.name||'')+' '+((it.cast||[]).join(' '))+' '+((it.director||[]).join?(it.director||[]).join(' '):(it.director||'')));
        var sim=0;qt.forEach(function(t){var m=0;hay.forEach(function(h){var v=tokenSim(t,h);if(v>m)m=v;});sim+=m;});
        sim=sim/qt.length;
        if(sim>=0.72)best=Math.max(best,Math.round(sim*70));
      }
      if(best&&it.rating)best+=Math.min(5,Number(it.rating)/2);
      return best;
    }
    function render(){
      var q=input.value.trim().toLowerCase();
      if(q.length<2||typeof visibleLibrary!=='function'){hide();return;}
      var qt=(typeof voiceTokens==='function')?voiceTokens(input.value.trim()):[];
      var scored=[];
      visibleLibrary().forEach(function(it){
        if(!it||!it.name)return;
        var s=score(it,q,qt);if(s>=50)scored.push([s,it]);
      });
      scored.sort(function(a,b){return b[0]-a[0]||String(b[1].year||'').localeCompare(String(a[1].year||''));});
      items=scored.slice(0,8).map(function(x){return x[1];});
      box.textContent='';active=-1;
      if(!items.length){hide();return;}
      items.forEach(function(it,idx){
        var b=document.createElement('button');b.type='button';b.className='mg-suggest-row';
        b.setAttribute('role','option');b.setAttribute('aria-selected','false');
        var img=document.createElement('img');img.className='mg-suggest-thumb';img.alt='';img.loading='lazy';
        var poster=(typeof posterFor==='function')?posterFor(it):(it.poster||'');
        if(poster)img.src=poster;else img.style.visibility='hidden';
        img.onerror=function(){img.style.visibility='hidden';};
        var tx=document.createElement('span');tx.className='mg-suggest-text';
        var nm=document.createElement('span');nm.className='mg-suggest-name';nm.textContent=it.name;
        var meta=document.createElement('span');meta.className='mg-suggest-meta';
        meta.textContent=[it.year||'',it.kind==='natok'?'Natok':it.kind==='series'?'Series':'Movie',it.genre||'',it.rating?'★'+it.rating:''].filter(Boolean).join(' · ');
        tx.append(nm,meta);b.append(img,tx);
        b.addEventListener('mousedown',function(ev){ev.preventDefault();});
        b.onclick=function(){hide();input.blur();if(typeof openDetail==='function')openDetail(it);};
        box.appendChild(b);
      });
      box.hidden=false;input.setAttribute('aria-expanded','true');
    }
    input.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(render,120);});
    input.addEventListener('focus',function(){if(input.value.trim().length>=2)render();});
    input.addEventListener('blur',function(){setTimeout(hide,180);});
    input.addEventListener('keydown',function(ev){
      if(box.hidden||!items.length)return;
      if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
        ev.preventDefault();
        active=ev.key==='ArrowDown'?Math.min(items.length-1,active+1):Math.max(0,active-1);
        Array.prototype.forEach.call(box.children,function(el,i){
          el.classList.toggle('active',i===active);el.setAttribute('aria-selected',i===active?'true':'false');
        });
      }else if(ev.key==='Enter'&&active>=0){
        ev.preventDefault();var it=items[active];hide();input.blur();
        if(typeof openDetail==='function')openDetail(it);
      }else if(ev.key==='Escape'){hide();}
    });
    var clear=document.getElementById('searchClear');
    if(clear)clear.addEventListener('click',hide);
  }catch(e){}
})();


/* TV_INTERFACE_V398 (owner 2026-12-17: test TV first): thorough TV-remote
   pass on top of MASTER_PLAN_STAGE8_V370 spatial arrows.
   - First arrow press adds html.mg-tv so focus is always clearly visible
     (programmatic focus does not always trigger :focus-visible on Tizen).
   - An open modal traps arrows inside it (background cards unreachable).
   - Search/select: ArrowDown/Up leave the field (suggestions keep theirs).
   - Remote Back: Escape / GoBack / BrowserBack / Tizen 10009 / webOS 461
     closes the topmost modal instead of leaving the site.
   - Media keys in the player: play/pause/stop/ff/rewind. Player look frozen. */
(function(){
  try{
    var SEL='.card[tabindex],button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]';
    function visible(el){
      if(!el||el.disabled||el.hidden)return false;
      var r=el.getBoundingClientRect(); if(r.width<8||r.height<8)return false;
      var st=getComputedStyle(el); return st.display!=='none'&&st.visibility!=='hidden';
    }
    function topModal(){
      var ms=document.querySelectorAll('.modal:not([hidden])');
      for(var i=ms.length-1;i>=0;i--){ if(visible(ms[i]))return ms[i]; }
      return null;
    }
    function move(dir,scope){
      var list=Array.prototype.slice.call((scope||document).querySelectorAll(SEL)).filter(visible);
      if(!list.length)return false;
      var cur=document.activeElement;
      if(!cur||list.indexOf(cur)<0){
        var first=scope?list[0]:(document.querySelector('.tab.active')||list[0]);
        if(list.indexOf(first)<0)first=list[0];
        first.focus({preventScroll:true});
        first.scrollIntoView({block:'nearest',inline:'nearest'});
        return true;
      }
      var c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2,best=null,bestScore=1e18;
      list.forEach(function(el){
        if(el===cur)return;
        var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,dx=x-cx,dy=y-cy;
        var primary=(dir==='right')?dx:(dir==='left')?-dx:(dir==='down')?dy:-dy;
        if(primary<=4)return;
        var cross=(dir==='left'||dir==='right')?Math.abs(dy):Math.abs(dx);
        var score=primary+cross*2.2;
        if(score<bestScore){bestScore=score;best=el;}
      });
      if(!best)return false;
      best.focus({preventScroll:true});
      best.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
      return true;
    }
    document.addEventListener('keydown',function(ev){
      var key=ev.key||'',code=ev.keyCode||ev.which||0;
      var dir={ArrowRight:'right',ArrowLeft:'left',ArrowDown:'down',ArrowUp:'up'}[key];
      var modal=topModal();
      var playerOpen=modal&&modal.id==='playerModal';
      /* media keys (player only) */
      if(playerOpen&&/^(MediaPlayPause|MediaPlay|MediaPause|MediaStop|MediaFastForward|MediaRewind)$/.test(key)){
        ev.preventDefault();ev.stopPropagation();
        try{
          if(key==='MediaFastForward'&&typeof skipBy==='function')skipBy(10);
          else if(key==='MediaRewind'&&typeof skipBy==='function')skipBy(-10);
          else if(typeof togglePlay==='function')togglePlay();
        }catch(e){}
        return;
      }
      /* remote Back */
      var isBack=(key==='GoBack'||key==='BrowserBack'||code===10009||code===461);
      var isEsc=(key==='Escape'||code===27);
      if(isBack||isEsc){
        if(document.fullscreenElement||document.webkitFullscreenElement)return;
        var t=ev.target;
        if(isEsc&&!modal&&t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return; /* search-clear keeps Escape */
        if(modal){
          ev.preventDefault();ev.stopPropagation();
          if(typeof closeModal==='function')closeModal(modal.id);
          else modal.hidden=true;
        }
        return;
      }
      if(!dir||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      document.documentElement.classList.add('mg-tv');
      if(playerOpen)return; /* player arrows: seek / live channel, untouched */
      var t2=ev.target,tag=t2&&t2.tagName;
      if(modal){
        if(tag==='SELECT'||((tag==='INPUT'||tag==='TEXTAREA')&&(dir==='down'||dir==='up'))){
          if(move(dir,modal)){ev.preventDefault();ev.stopPropagation();}
          return;
        }
        if(tag==='INPUT'||tag==='TEXTAREA'||(t2&&t2.isContentEditable))return;
        if(move(dir,modal)){ev.preventDefault();ev.stopPropagation();}
        return;
      }
      if(tag==='SELECT'){
        if(move(dir,null)){ev.preventDefault();ev.stopPropagation();}
        return;
      }
      if(tag==='INPUT'||tag==='TEXTAREA'){
        if(dir==='left'||dir==='right')return; /* text cursor */
        var sug=document.getElementById('mgSuggest');
        if(t2.id==='searchInput'&&sug&&!sug.hidden)return; /* suggestions own Up/Down */
        if(move(dir,null)){ev.preventDefault();ev.stopPropagation();}
        return;
      }
      /* plain page: if nothing focused yet, start on the active tab */
      var cur=document.activeElement;
      if(!cur||cur===document.body){ if(move(dir,null)){ev.preventDefault();ev.stopPropagation();} }
    },true);
  }catch(e){}
})();

/* ROADMAP_PHASE34_V436 offline notice; playback recovery stays in frozen player */
try{window.addEventListener('offline',function(){if(typeof toast==='function')toast('Offline — cached titles still open / অফলাইন, ক্যাশ থেকে খুলবে',3500)});window.addEventListener('online',function(){if(typeof toast==='function')toast('Back online / আবার অনলাইন',2000)});}catch(e){}

/* ROADMAP_PHASE78_V438 Phase7-8: AI provider status + analytics dashboard (safe local/static).
   Reads public data/ai-report.json only (no secrets in frontend, keys stay in GitHub secrets).
   Shows provider health/failover/quota-budget info when the free AI reports it, duplicate
   detection count, dead-link count, catalog totals, local search terms, player diagnostics
   count and page load time. No visitor login wall; player untouched. */
(function(){try{
  const esc=v=>String(v==null?'':v).replace(/[<>&"]/g,'');
  const build=()=>{
    const anchor=document.getElementById('viewStatsBtn');
    if(!anchor||document.getElementById('mgAiAnalyticsBtn'))return;
    const btn=document.createElement('button');btn.id='mgAiAnalyticsBtn';btn.type='button';
    btn.className=anchor.className;btn.textContent='🤖 AI + Analytics / AI ও হিসাব';
    const box=document.createElement('div');box.id='mgAiAnalyticsBox';box.className='hint';box.hidden=true;
    anchor.after(box);anchor.after(btn);
    btn.onclick=async()=>{
      box.hidden=false;box.textContent='⏳ হিসাব আনা হচ্ছে…';
      const lib=(typeof S!=='undefined'&&S.library)||[];
      const eps=lib.reduce((a,x)=>a+((x.episodes&&x.episodes.length)||0),0);
      const ids=new Map();let dup=0;lib.forEach(x=>{if(x.youtubeId){if(ids.has(x.youtubeId))dup++;else ids.set(x.youtubeId,1)}});
      let searches=[];try{searches=JSON.parse(localStorage.getItem('cg_searchHistory')||localStorage.getItem('mgSearchHistory')||'[]')}catch(e){}
      let diag=[];try{diag=JSON.parse(localStorage.getItem('mgPlayDiag')||'[]')}catch(e){}
      const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
      let ai='ai-report আনা যায়নি';
      try{const d=await (await fetch('data/ai-report.json',{cache:'no-store'})).json();
        const ph=d.providerHealth||{};const div=(d.bugScan&&d.bugScan.aiDivision)||{};
        const prov=Object.keys(ph).length?Object.entries(ph).map(([k,v])=>esc(k)+': '+(v&&typeof v==='object'?esc(JSON.stringify(v).slice(0,120)):esc(v))).join('<br>'):'provider health এখনো রিপোর্ট হয়নি';
        ai='AI report: '+esc(d.generatedDate||'—')+'<br>'+prov
          +'<br>Roles/failover: '+esc(JSON.stringify(div.failover||div.roles||div).slice(0,300))
          +'<br>Dead links tracked: '+(((d.deadLinks&&d.deadLinks.entries)||[]).length)
          +'<br>Quota budget: প্রতি provider প্রতি রানে সর্বোচ্চ 40 call (v430)';
      }catch(e){}
      box.innerHTML='<b>📊 Analytics</b><br>Titles: '+lib.length+' · Episodes: '+eps
        +' · Duplicate YouTube IDs: '+dup
        +'<br>Popular searches (this device): '+esc((Array.isArray(searches)?searches.slice(0,8).join(', '):'')||'—')
        +'<br>Player diagnostics (this device): '+diag.length
        +'<br>Page load: '+(nav?Math.round(nav.duration)+'ms':'—')
        +'<br><b>🤖 AI providers</b><br>'+ai;
    };
  };
  let _bp=false;new MutationObserver(()=>{if(_bp)return;_bp=true;setTimeout(()=>{_bp=false;build()},400)}).observe(document.body,{childList:true,subtree:true}); /* STAGE6_MOBILE_PERF_V473: debounced, was a DOM scan on every mutation */
  document.addEventListener('DOMContentLoaded',build);build();
}catch(e){}})();
