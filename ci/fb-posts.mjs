// FaktaMantra Facebook fact posts + page tracking (P-1209-c item 2, owner 9 Dec 2026). No Claude here.
//
//   node ci/fb-posts.mjs next [--episode EpNNN]      build the next post (picture + caption) into ci-out/fb-post/, print it
//   node ci/fb-posts.mjs post [--test] [--episode EpNNN]
//        post it on the FaktaMantra Page (photo + caption). --test: uploaded UNPUBLISHED, then deleted; nothing recorded.
//   node ci/fb-posts.mjs stats                        Page followers, reach and engagement -> ci/stock/fb-page.json
//                                                     (one row per WIB day) and the date it reaches 500 followers (Stars)
//
// Why: FaktaMantra's money path is Facebook Content Monetization (invite-only; pays for Reels, photos and text posts;
// templated or reposted content is demonetized). Each post is one of OUR published episodes turned into a photo post:
// a frame of the video at its question (or a story line) + a caption made from that episode's own script lines
// (ci/rules.mjs factPost: its own hook, facts, question and answer, numbers as digits, dated episodes skipped).
// Pace: FB_POSTS_PER_DAY (default 1) per WIB day, at least 4 h apart, oldest episode first, never the same episode
// twice, only episodes public on YouTube for 2+ days. Record: ci/meta/fb-posts.json (the workflow commits it).
//
// Environment: META_TOKEN (system user token, as ci/meta.mjs), GH_TOKEN + GITHUB_REPOSITORY (release list and
// download), FB_POSTS_PER_DAY.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { factPost, faktaSegments, followerEta } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const GRAPH = "https://graph.facebook.com/v27.0";
const EPS = path.join(repo, "fakta-video", "src", "episodes");
const RECORD = path.join(repo, "ci", "meta", "fb-posts.json");
const PAGE_LOG = path.join(repo, "ci", "stock", "fb-page.json");
const OUT = path.join(repo, "ci-out", "fb-post");
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const TEST = args.includes("--test");
const fail = (m) => {
  console.log(`::error::fb-posts: ${m}`);
  process.exit(1);
};
const need = (k) => process.env[k] || fail(`${k} is not set`);
const readJson = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : d);
const wib = (t = Date.now()) => new Date(t + 7 * 3600000).toISOString();
const summary = (l) => {
  console.log(l);
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${l}\n`, { flag: "a" });
};

// ---------- GitHub releases: which episodes are public, and their MP4 ----------
const gh = async (url) => {
  const r = await fetch(`https://api.github.com/repos/${need("GITHUB_REPOSITORY")}/${url}`, { headers: { authorization: `Bearer ${need("GH_TOKEN")}`, accept: "application/vnd.github+json" } });
  if (!r.ok) fail(`GitHub API ${url}: HTTP ${r.status}`);
  return r.json();
};
// { Ep032: { tag, publishAt (ms), asset } }: the newest version per episode (fakta-Ep030-v2 beats fakta-Ep030)
const releases = async () => {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const r = await gh(`releases?per_page=100&page=${page}`);
    all.push(...r);
    if (r.length < 100) break;
  }
  const out = {};
  for (const r of all) {
    const m = /^fakta-(Ep\d{3})(?:-v(\d+))?$/.exec(r.tag_name);
    if (!m || r.prerelease) continue;
    const v = Number(m[2] ?? 1);
    const asset = r.assets.find((a) => a.name === `Fakta_${m[1]}.mp4`);
    const at = Date.parse(/Queued for (\S+?)\.?(\s|$)/.exec(r.body ?? "")?.[1] ?? "");
    if (!asset || !Number.isFinite(at)) continue;
    if (!out[m[1]] || out[m[1]].v < v) out[m[1]] = { tag: r.tag_name, v, publishAt: at, asset };
  }
  return out;
};

// ---------- building a post ----------
const record = () => readJson(RECORD, { posts: [], failures: {} });
const candidates = (rel, rec) => {
  const done = new Set(rec.posts.map((p) => p.ep));
  return readdirSync(EPS)
    .filter((f) => /^ep\d{3}-script\.ts$/.test(f))
    .map((f) => `Ep${f.slice(2, 5)}`)
    .filter((ep) => !done.has(ep) && (rec.failures[ep] ?? 0) < 3 && rel[ep] && rel[ep].publishAt < Date.now() - 2 * 86400000)
    .sort();
};
const build = async (ep, rel) => {
  const n = Number(ep.slice(2));
  const post = factPost(faktaSegments(readFileSync(path.join(EPS, `ep${ep.slice(2)}-script.ts`), "utf8")), n);
  if (!post) return null;
  const timing = readJson(path.join(EPS, `ep${ep.slice(2)}-timing.json`), []);
  const seg = timing.find((t) => t.id === post.frame) ?? timing[1];
  if (!seg) return null;
  mkdirSync(OUT, { recursive: true });
  const mp4 = path.join(OUT, `Fakta_${ep}.mp4`);
  if (!existsSync(mp4)) {
    const r = await fetch(rel[ep].asset.url, { headers: { authorization: `Bearer ${need("GH_TOKEN")}`, accept: "application/octet-stream" } });
    if (!r.ok) throw new Error(`download ${rel[ep].tag}: HTTP ${r.status}`);
    writeFileSync(mp4, Buffer.from(await r.arrayBuffer()));
  }
  // the frame in the middle of the line (the question for a quiz), full 1080x1920 (Facebook shows tall photos whole)
  const jpg = path.join(OUT, `${ep}.jpg`);
  const at = ((seg.start + seg.end) / 2).toFixed(2);
  const f = spawnSync("ffmpeg", ["-y", "-v", "error", "-ss", at, "-i", mp4, "-frames:v", "1", "-q:v", "2", jpg], { encoding: "utf8" });
  if (f.status !== 0 || !existsSync(jpg)) throw new Error(`frame at ${at} s: ${(f.stderr ?? "").slice(0, 200)}`);
  // a black or washed-out frame is never posted (mean brightness 16-240 of 255)
  const s = spawnSync("ffmpeg", ["-v", "error", "-i", jpg, "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"], { encoding: "utf8" });
  const yavg = Number(/YAVG=([\d.]+)/.exec(s.stdout ?? "")?.[1]);
  if (!(yavg > 16 && yavg < 240)) throw new Error(`frame at ${at} s looks blank (mean brightness ${yavg})`);
  writeFileSync(path.join(OUT, `${ep}.txt`), `${post.caption}\n`);
  return { ep, jpg, caption: post.caption, quiz: post.quiz, frameAt: Number(at) };
};
const pick = async (rel, rec) => {
  const list = opt("episode") ? [opt("episode")] : candidates(rel, rec);
  for (const ep of list) {
    if (!rel[ep]) fail(`${ep}: no published release`);
    try {
      const b = await build(ep, rel);
      if (b) return b;
      console.log(`${ep}: skipped (dated or too short for a post)`);
      rec.failures[ep] = 3; // never a post; don't look at it again
    } catch (e) {
      console.log(`${ep}: ${e.message}`);
      rec.failures[ep] = (rec.failures[ep] ?? 0) + 1;
    }
  }
  return null;
};

// ---------- Meta ----------
const graph = async (method, url, params = {}, token = need("META_TOKEN"), form) => {
  const q = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(method === "GET" || form ? `${GRAPH}/${url}?${q}` : `${GRAPH}/${url}`, { method, body: form ?? (method === "GET" ? undefined : q) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Meta ${url.split("?")[0]}: HTTP ${r.status} ${j.error?.code ?? ""} ${(j.error?.message ?? "").slice(0, 200)}`);
  return j;
};
const page = async () => {
  const pages = (await graph("GET", "me/accounts", { fields: "id,name,access_token", limit: "100" })).data ?? [];
  const p = pages.find((x) => /fakta/i.test(x.name ?? ""));
  if (!p) fail(`no FaktaMantra Page among the token's ${pages.length} Page(s)`);
  return p;
};

// ---------- commands ----------
if (cmd === "next") {
  const rec = record();
  const b = await pick(await releases(), rec);
  if (!b) fail("no episode left for a post");
  console.log(`next post: ${b.ep} (frame at ${b.frameAt} s, ${b.quiz ? "quiz" : "fact"}) -> ${path.relative(repo, b.jpg)}\n\n${b.caption}`);
} else if (cmd === "post") {
  const rec = record();
  const perDay = Number(process.env.FB_POSTS_PER_DAY ?? 1);
  const today = wib().slice(0, 10);
  const mine = rec.posts.filter((p) => !p.test);
  const todayCount = mine.filter((p) => wib(Date.parse(p.at)).slice(0, 10) === today).length;
  const last = Math.max(0, ...mine.map((p) => Date.parse(p.at)));
  if (!TEST && !opt("episode") && todayCount >= perDay) { summary(`Facebook fact post: ${todayCount} of ${perDay} today already, nothing to do`); process.exit(0); }
  if (!TEST && !opt("episode") && Date.now() - last < 4 * 3600000) { summary("Facebook fact post: the last one is under 4 h old, next run"); process.exit(0); }
  const pg = await page();
  const b = await pick(await releases(), rec);
  if (!b) { summary("Facebook fact post: no episode left (all posted or skipped)"); if (!TEST) writeFileSync(RECORD, `${JSON.stringify(rec, null, 2)}\n`); process.exit(0); }
  const form = new FormData();
  form.append("source", new Blob([readFileSync(b.jpg)], { type: "image/jpeg" }), `${b.ep}.jpg`);
  form.append("message", b.caption);
  form.append("published", TEST ? "false" : "true");
  let res;
  try {
    res = await graph("POST", `${pg.id}/photos`, {}, pg.access_token, form);
  } catch (e) {
    if (!TEST) { rec.failures[b.ep] = (rec.failures[b.ep] ?? 0) + 1; writeFileSync(RECORD, `${JSON.stringify(rec, null, 2)}\n`); }
    fail(`${b.ep}: ${e.message}`);
  }
  if (TEST) {
    // proof it would have worked, then remove the unpublished photo again
    await graph("DELETE", res.id, {}, pg.access_token).then(() => summary(`TEST ok: ${b.ep} uploaded unpublished to "${pg.name}" (photo ${res.id}) and deleted again; picture + caption in the run's artifact`))
      .catch((e) => summary(`TEST: ${b.ep} uploaded unpublished (photo ${res.id}) but NOT deleted: ${e.message}`));
  } else {
    const link = `https://www.facebook.com/${res.post_id ?? res.id}`;
    rec.posts.push({ ep: b.ep, at: new Date().toISOString(), id: res.post_id ?? res.id, photo: res.id, link, quiz: b.quiz });
    writeFileSync(RECORD, `${JSON.stringify(rec, null, 2)}\n`);
    summary(`Facebook fact post: ${b.ep} ${b.quiz ? "quiz" : "fact"} posted on "${pg.name}": ${link}`);
  }
} else if (cmd === "stats") {
  const pg = await page();
  const info = await graph("GET", pg.id, { fields: "followers_count,fan_count,name" }, pg.access_token);
  const row = { date: wib().slice(0, 10), followers: Number(info.followers_count ?? info.fan_count ?? NaN), likes: Number(info.fan_count ?? NaN) };
  // Page insights (yesterday, day totals); Meta renames these now and then, so each one is optional
  for (const m of ["page_impressions_unique", "page_post_engagements", "page_daily_follows_unique", "page_media_view", "page_total_media_view_unique"]) {
    try {
      const j = await graph("GET", `${pg.id}/insights`, { metric: m, period: "day" }, pg.access_token);
      const v = j.data?.[0]?.values?.slice(-1)[0]?.value;
      if (typeof v === "number") row[m] = v;
    } catch (e) { console.log(`insight ${m}: not available (${e.message.slice(0, 90)})`); }
  }
  const log = readJson(PAGE_LOG, { note: "FaktaMantra Facebook Page, one row per WIB day (ci/fb-posts.mjs stats). Stars need 500 followers.", rows: [] });
  log.rows = [...log.rows.filter((r) => r.date !== row.date), row].sort((a, b) => a.date.localeCompare(b.date));
  const eta = followerEta(log.rows, 500);
  log.eta500 = eta;
  mkdirSync(path.dirname(PAGE_LOG), { recursive: true });
  writeFileSync(PAGE_LOG, `${JSON.stringify(log, null, 2)}\n`);
  summary(`FaktaMantra Facebook: ${row.followers} followers${eta.perDay !== null ? `, ${eta.perDay}/day over 14 days` : ""}; 500 (Stars): ${eta.eta ?? "not enough data yet"}; ${Object.entries(row).filter(([k]) => k.startsWith("page_")).map(([k, v]) => `${k} ${v}`).join(", ") || "no insights"}`);
} else if (cmd === "audit") {
  // READ-ONLY (owner 9 Dec 2026: "FaktaMantra Page has 0 followers and ~8-9 media views a day; why?"): every Page the
  // token manages, its followers and 28-day views, how its last videos were published (Reels or plain videos) with
  // their plays/reach, and Instagram views for the same videos. Writes ci-out/fb-audit.json; changes nothing.
  const pages = (await graph("GET", "me/accounts", { fields: "id,name,access_token,followers_count,fan_count,category,instagram_business_account{id,username,followers_count,media_count}", limit: "100" })).data ?? [];
  const tryGet = (url, params, token) => graph("GET", url, params, token).catch((e) => ({ error: e.message.slice(0, 160) }));
  const out = [];
  const since = Math.floor(Date.now() / 1000) - 28 * 86400, until = Math.floor(Date.now() / 1000);
  for (const p of pages) {
    const t = p.access_token;
    const row = { page: p.name, id: p.id, category: p.category, followers: p.followers_count, likes: p.fan_count, settings: {}, insights28: {}, reels: [], videos: [], posts: [], instagram: null };
    // Page-level limits the API can show (10 Dec 2026: FaktaMantra Reels get 0-17 plays, PomProds' hundreds); each
    // field asked alone so one unknown field does not hide the others
    for (const f of ["is_published", "verification_status", "has_transitioned_to_new_page_experience", "category_list", "about", "description", "username", "website", "picture{url,is_silhouette,width}", "cover{source,offset_y}", "instagram_business_account{username}", "rating_count", "were_here_count", "link"]) {
      const j = await tryGet(p.id, { fields: f }, t);
      row.settings[f.split("{")[0]] = j.error ? `n/a (${j.error.slice(0, 60)})` : j[f.split("{")[0]] ?? null;
    }
    for (const m of ["page_media_view", "page_total_media_view_unique", "page_views_total", "page_daily_follows_unique", "page_post_engagements", "page_video_views"]) {
      const j = await tryGet(`${p.id}/insights`, { metric: m, period: "day", since, until }, t);
      row.insights28[m] = j.error ? `n/a (${j.error.slice(0, 60)})` : (j.data?.[0]?.values ?? []).reduce((s, v) => s + (typeof v.value === "number" ? v.value : 0), 0);
    }
    const reels = await tryGet(`${p.id}/video_reels`, { fields: "id,created_time,permalink_url,length", limit: "10" }, t);
    for (const r of (reels.data ?? []).slice(0, 8)) {
      const ins = {};
      for (const m of ["blue_reels_play_count", "fb_reels_total_plays", "post_impressions_unique", "post_video_avg_time_watched", "post_video_followers"]) {
        const j = await tryGet(`${r.id}/video_insights`, { metric: m }, t);
        ins[m] = j.error ? "n/a" : j.data?.[0]?.values?.[0]?.value ?? null;
      }
      const meta = await tryGet(r.id, { fields: "status,privacy,published,content_category,title,description,length,created_time,format{width,height,filter},thumbnails{uri,is_preferred,width,height},is_crossposting_eligible,is_instagram_eligible" }, t);
      row.reels.push({ id: r.id, at: r.created_time, link: r.permalink_url, ...ins, status: meta.error ?? meta.status, privacy: meta.privacy?.value ?? meta.privacy, published: meta.published, contentCategory: meta.content_category,
        title: meta.title, caption: meta.description, captionChars: meta.description?.length, hashtags: (meta.description?.match(/#\w+/g) ?? []).length,
        seconds: meta.length, size: (meta.format ?? []).map((f) => `${f.width}x${f.height}`).at(-1), thumbs: (meta.thumbnails?.data ?? []).length,
        thumbPreferred: (meta.thumbnails?.data ?? []).find((x) => x.is_preferred)?.uri ? "yes" : "no", crosspostOk: meta.is_crossposting_eligible, igOk: meta.is_instagram_eligible,
        hourWIB: meta.created_time ? (new Date(meta.created_time).getUTCHours() + 7) % 24 : null });
    }
    if (reels.error) row.reels = reels.error;
    const vids = await tryGet(`${p.id}/videos`, { fields: "id,created_time,permalink_url,published,is_crosspost_video", limit: "10" }, t);
    row.videos = vids.error ?? (vids.data ?? []).map((v) => ({ id: v.id, at: v.created_time, link: v.permalink_url, published: v.published }));
    const posts = await tryGet(`${p.id}/published_posts`, { fields: "id,created_time,permalink_url,status_type", limit: "10" }, t);
    row.posts = posts.error ?? (posts.data ?? []).map((x) => ({ at: x.created_time, type: x.status_type, link: x.permalink_url }));
    const ig = p.instagram_business_account;
    if (ig) {
      const media = await tryGet(`${ig.id}/media`, { fields: "id,media_product_type,timestamp,permalink,like_count,comments_count", limit: "8" }, t);
      const items = [];
      for (const m of media.data ?? []) {
        const ins = {};
        for (const k of ["views", "reach", "ig_reels_avg_watch_time"]) {
          const j = await tryGet(`${m.id}/insights`, { metric: k }, t);
          ins[k] = j.error ? "n/a" : j.data?.[0]?.values?.[0]?.value ?? j.data?.[0]?.total_value?.value ?? null;
        }
        items.push({ at: m.timestamp, type: m.media_product_type, link: m.permalink, likes: m.like_count, comments: m.comments_count, ...ins });
      }
      row.instagram = { username: ig.username, followers: ig.followers_count, media: ig.media_count, recent: media.error ?? items };
    }
    out.push(row);
    const med = (a) => { const v = a.filter((x) => typeof x === "number").sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : "-"; };
    summary(`AUDIT ${p.name}: ${p.followers_count} followers; settings ${JSON.stringify(row.settings)}; 28 d ${Object.entries(row.insights28).map(([k, v]) => `${k.replace("page_", "")} ${v}`).join(", ")}; Reels endpoint ${Array.isArray(row.reels) ? row.reels.length : "error"} (median plays ${Array.isArray(row.reels) ? med(row.reels.map((r) => r.blue_reels_play_count)) : "-"}, median reach ${Array.isArray(row.reels) ? med(row.reels.map((r) => r.post_impressions_unique)) : "-"}); published posts ${Array.isArray(row.posts) ? row.posts.map((x) => x.type).join("/") : "error"}${ig ? `; Instagram @${ig.username} ${ig.followers_count} followers, median views ${Array.isArray(row.instagram.recent) ? med(row.instagram.recent.map((r) => r.views)) : "-"}` : "; no Instagram"}`);
  }
  mkdirSync(path.join(repo, "ci-out"), { recursive: true });
  writeFileSync(path.join(repo, "ci-out", "fb-audit.json"), `${JSON.stringify(out, null, 2)}\n`);
} else fail("usage: fb-posts.mjs next [--episode EpNNN] | post [--test] [--episode EpNNN] | stats | audit");
