// Pure decision rules shared by the pipeline scripts, kept here so ci/test/ can test every one of them
// (reliability plan, owner 7 Dec 2026: "an error that happened once never happens again"; shared/RELIABILITY_PLAN.md).
// No network, no spreadsheet. Every bug fixed in a decision gets a test in ci/test/ first.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const repo = path.resolve(import.meta.dirname, "..");
export const WIB = 7 * 3600 * 1000;
export const wibDate = (d) => new Date(d.getTime() + WIB).toISOString().slice(0, 10);
export const wibHour = (d) => new Date(d.getTime() + WIB).getUTCHours() + new Date(d.getTime() + WIB).getUTCMinutes() / 60;
export const GEMINI_CHANNELS = new Set(["whatif", "fakta"]);
export const GEMINI_LIMIT = 10;
export const QUOTA_FILES = ["fakta-video", "whatif-video", "my-video"];

// ---------- Gemini quota (free tier: 10 requests per model per Pacific-time day) ----------
export const pacificDay = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(now);
// The next Pacific midnight (15:00 WIB in winter, 14:00 WIB in summer), as a Date.
export const geminiResetAt = (now = new Date()) => {
  const day = pacificDay(now);
  for (let h = 0; h <= 26; h++) {
    const t = new Date(Math.floor(now.getTime() / 3600000) * 3600000 + h * 3600000);
    if (pacificDay(t) !== day) return t;
  }
  throw new Error("no Pacific midnight found");
};
// Requests used today for one model, summed over every channel's counter file (like gemini-voice.mts does).
export const geminiUsed = (model, now = new Date(), root = repo, files = QUOTA_FILES) => {
  const pday = pacificDay(now);
  return files.reduce((a, p) => {
    const f = path.join(root, p, ".tts-quota.json");
    if (!existsSync(f)) return a;
    return a + (JSON.parse(readFileSync(f, "utf8")).days?.[pday]?.[model]?.used ?? 0);
  }, 0);
};
// The busiest model of a project's own counter today (the one its episodes use); "" when nothing was used yet.
export const projectModel = (project, now = new Date(), root = repo) => {
  const f = path.join(root, project, ".tts-quota.json");
  if (!existsSync(f)) return "";
  const q = JSON.parse(readFileSync(f, "utf8"));
  const days = Object.keys(q.days ?? {}).sort();
  for (const d of [pacificDay(now), ...days.reverse()]) {
    const m = Object.keys(q.days?.[d] ?? {})[0];
    if (m) return m;
  }
  return "";
};
// 11 Dec 2026 (test door-fakta-quota): for FaktaMantra pass the FAKTA_VOICE_B switch: "off" = voice A is the only voice
// (the first model of the day may be voice B's), "on" = the better of the two voices
export const geminiLeft = (project, now = new Date(), root = repo, { voiceB } = {}) => {
  if (project === "fakta-video" && voiceB !== undefined) {
    const a = Math.max(0, GEMINI_LIMIT - geminiUsed(FAKTA_MAIN_MODEL, now, root));
    return voiceB === "on" ? Math.max(a, GEMINI_LIMIT - geminiUsed(FAKTA_FALLBACK_MODEL, now, root)) : a;
  }
  const model = projectModel(project, now, root);
  return model ? Math.max(0, GEMINI_LIMIT - geminiUsed(model, now, root)) : GEMINI_LIMIT;
};

// ---------- stops ----------
// (owner 4 Dec 2026) a stop caused only by the Gemini quota or the per-run request cap is "waiting-quota", not a problem.
export const isQuotaStop = (reason) =>
  /\b(quota|429|RESOURCE_EXHAUSTED|request cap|requests? cap|cap reached|cap\b[^.;]{0,40}\bused up)\b/i.test(String(reason ?? ""));

// ---------- redo ----------
// A state file that is a redo (a stopped redo being resumed): its episode, else "".
export const resumedRedoEpisode = (state) => (state?.redo === true && /^Ep\d{3}$/.test(state.episode ?? "") ? state.episode : "");
// A redo keeps the episode's queued Publish at while it is at least 1 h after the run start; else the next free slot.
export const redoPublishAt = (queuedAt, runStart, next) => {
  const ahead = Date.parse(queuedAt) > runStart.getTime() + 3600 * 1000;
  return { publishAt: ahead ? queuedAt : next(), kept: ahead };
};
// (7 Dec 2026) a redo that stopped for the quota and must replace a video queued for TODAY is restarted by the
// health catch-up even when tomorrow is covered: Gemini channels only after the quota reset.
export const redoDue = (state, channel, now = new Date()) => {
  if (!resumedRedoEpisode(state) || !/quota/i.test(String(state.status ?? ""))) return false;
  if (GEMINI_CHANNELS.has(channel) && wibHour(now) < 15.1) return false;
  const at = Date.parse(state.publishAt ?? "");
  return at > now.getTime() + 3600000 && wibDate(new Date(at)) === wibDate(now);
};
// ---------- auto-fix (owner 7 Dec 2026: errors are repaired without the owner's prompt) ----------
// Started only outside 17:30-23:30 WIB (a run takes up to 55 min and must not push in the 18:30-23:30 window), at most
// AUTOFIX_PER_DAY in 24 h, each problem at most twice with 6 h between the attempts.
export const AUTOFIX_PER_DAY = 3;
export const autofixWindowOpen = (now = new Date()) => { const h = wibHour(now); return h < 17.5 || h >= 23.5; };
// Problems an auto-fix run can work on (a late redo or a wrong repository variable it cannot change: report only).
export const autofixable = (key) => !/^(redo-late|var|exp-risk|dup|empty|views0):/.test(key); // dup, views0: public content, the owner decides; empty: the episode runs fill it
export const autofixPick = (alerts, attempts = {}, now = new Date()) =>
  alerts.filter((a) => autofixable(a.key) && (attempts[a.key]?.n ?? 0) < 2 && (!attempts[a.key] || now.getTime() - Date.parse(attempts[a.key].at) >= 6 * 3600000));
// ---------- videos for the owner to watch (owner 7 Dec 2026: "Yes, email me") ----------
// releases: GitHub releases ({ tag_name, prerelease, body, assets: [{ name, updated_at, browser_download_url }] });
// seen: { tag: updated_at of its main MP4 } from earlier checks; watchRuns: run ids of test-queue tests (tests the
// owner asked for; the weekly self-test's videos are not mailed). Returns { mail: [...], seen } where a mail item is
// { tag, kind: "redo" | "test", url, publishAt }. A live release seen for the first time is a normal daily episode (no
// mail); the same tag with a NEW MP4 is a redo.
// A redo is delivered as a NEW release "<tag>-v2" (ci/CLOUD_RULES.md 2b); both count as the episode's release.
export const releaseMatches = (tag, candidate) => candidate === tag || new RegExp(`^${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-v\\d+$`).test(candidate);
export const watchItems = (releases, seen = {}, watchRuns = []) => {
  const next = { ...seen };
  const mail = [];
  for (const r of releases) {
    const mp4 = (r.assets ?? []).find((a) => /\.mp4$/i.test(a.name) && !/reels/i.test(a.name));
    if (!mp4) continue;
    const before = seen[r.tag_name];
    next[r.tag_name] = mp4.updated_at;
    const publishAt = (String(r.body ?? "").match(/Queued for (\S+?)\.?(\s|$)/) ?? [])[1] ?? "";
    if (r.prerelease) {
      const run = (r.tag_name.match(/-r(\d+)$/) ?? [])[1];
      if (!before && run && watchRuns.map(String).includes(run)) mail.push({ tag: r.tag_name, kind: "test", url: mp4.browser_download_url, publishAt: "" });
    } else if ((before && before !== mp4.updated_at) || (!before && /-v\d+$/.test(r.tag_name))) mail.push({ tag: r.tag_name, kind: "redo", url: mp4.browser_download_url, publishAt });
  }
  return { mail, seen: next };
};
// Typical length of an episode run, start to release (minutes), with margin; used by the deadline checks.
export const RUN_MINUTES = { countryballs: 60, fakta: 75, whatif: 90 };
// Can an unfinished episode still be delivered before its publish time? The earliest start is now, or the Gemini reset
// when the run waits for the quota; it then needs RUN_MINUTES plus 30 min for the upload.
export const canMakeDeadline = (state, channel, now = new Date(), quotaLeft = GEMINI_LIMIT) => {
  const at = Date.parse(state?.publishAt ?? "");
  if (!at) return { ok: true, why: "no publish time" };
  // only the quota that is actually left decides (7 Dec 2026: after the 15:00 reset the state still said
  // "waiting-quota", and the redo was wrongly told to wait for the NEXT day's reset)
  const waits = GEMINI_CHANNELS.has(channel) && quotaLeft < 2;
  const start = waits ? Math.max(now.getTime(), geminiResetAt(now).getTime() + 10 * 60000) : now.getTime();
  const done = start + ((RUN_MINUTES[channel] ?? 90) + 30) * 60000;
  return { ok: done <= at, start: new Date(start), done: new Date(done), waits };
};

// ---------- YouTube uploads vs the queue (7 Dec 2026: both Bogor versions went public at 19:30) ----------
// videos: { id, title, privacy, publishAt (status.publishAt or null), snippetAt (snippet.publishedAt: the UPLOAD time
// while a video is scheduled, the publish time once public) }. queue rows: { ep, title, added "YYYY-MM-DD HH:MM", at }.
const normTitle = (s) => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
const addedAt = (cell) => {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})/.exec(String(cell ?? ""));
  return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:00+07:00`) : NaN;
};
const scheduled = (v) => v.privacy === "private" && !!v.publishAt;
const liveUpload = (v) => v.privacy === "public" || v.privacy === "unlisted" || scheduled(v);
// Zapier uploads a row after it is added; a video uploaded before that belongs to an earlier row (a redo's old version).
const SKEW_MS = 10 * 60000;
const uploadedAfter = (v, ms) => Number.isNaN(ms) || Date.parse(v.snippetAt) >= ms - SKEW_MS;

// The video a live queue row was uploaded as, or null (the upload watchdog's match).
export const queueRowVideo = (videos, row) => {
  const ms = addedAt(row.added);
  const ok = videos.filter((v) => liveUpload(v) && uploadedAfter(v, ms));
  const t = Date.parse(row.at);
  return ok.find((v) => normTitle(v.title) === normTitle(row.title))
    ?? ok.find((v) => { const p = Date.parse(v.publishAt ?? (v.privacy === "public" ? v.snippetAt : "")); return Math.abs(p - t) < 90000; })
    ?? null;
};

// ---------- direct upload of the dailies (owner 21 Dec 2026; ci/yt-queue.mjs; test direct-upload) ----------
// Column G of a queue row records its upload: "" new | "claim <who> <try> <ISO>" a job is on it | "failed <tries> <ISO>
// <why>" | "api <video id> <ISO>" | "found <video id> <ISO>" already on the channel | "zapier <ISO>" handed to Zapier.
export const CLAIM_MIN = 45;
export const UPLOAD_TRIES = 2;
export const uploadRecord = (cell) => {
  const s = String(cell ?? "").trim();
  if (!s) return { kind: "" };
  const p = s.split(/\s+/);
  const ms = (x) => Date.parse(x ?? "");
  if ((p[0] === "api" || p[0] === "found") && p[1]) return { kind: p[0], id: p[1], ms: ms(p[2]) };
  if (p[0] === "zapier") return { kind: "zapier", ms: ms(p[1]) };
  if (p[0] === "claim") return { kind: "claim", who: p[1], tries: Number(p[2]) || 1, ms: ms(p[3]) };
  if (p[0] === "failed") return { kind: "failed", tries: Number(p[1]) || 1, ms: ms(p[2]) };
  return { kind: "other" };
};
export const uploadAction = ({ record, at, now, mode }) => {
  const r = uploadRecord(record);
  if (["api", "found", "zapier", "other"].includes(r.kind)) return { do: "done" };
  if (r.kind === "claim" && now - r.ms < CLAIM_MIN * 60000) return { do: "busy" };
  const tries = r.tries ?? 0;
  if (mode !== "api") return { do: "zapier", tries };
  const near = Date.parse(at) - now < 4 * 3600000;
  return tries >= UPLOAD_TRIES || (tries >= 1 && near) ? { do: "zapier", tries } : { do: "upload", tries };
};
// Is this row's video already on the channel (public or scheduled, same title)? A redo has the title of its old upload,
// so only a video uploaded after the redo's row counts there.
export const existingUpload = (videos, row, rows = []) => {
  const redo = rows.some((r) => String(r.ep ?? "").startsWith(`${row.ep} (REMOVED `));
  return videos.find((v) => liveUpload(v) && normTitle(v.title) === normTitle(row.title) && (!redo || uploadedAfter(v, addedAt(row.added)))) ?? null;
};
// Upload watchdog: since when should the row be on YouTube? null = the direct upload still owns it.
export const watchdogSince = ({ added, record }) => {
  const r = uploadRecord(record);
  if (["", "claim", "failed"].includes(r.kind)) return null;
  return r.kind === "zapier" && !Number.isNaN(r.ms) ? r.ms : addedAt(added);
};
export const uploadStuck = ({ added, record, at, now }) =>
  watchdogSince({ added, record }) === null && now - addedAt(added) > 2 * 3600000 && Date.parse(at) > now - 86400000;

// Old uploads of redone episodes that are still SCHEDULED: they must be unscheduled (private, no publish time) so only
// the redo publishes. A queue row "EpNNN (REMOVED ...)" plus the live "EpNNN" row added later = a redo. Public videos
// are never returned (changing public content is the owner's call; publicDuplicates reports them).
export const oldRedoUploads = (videos, rows) => {
  const out = [];
  for (const r of rows) {
    const m = /^(Ep\d{3}) \(REMOVED /.exec(r.ep ?? "");
    if (!m) continue;
    const redo = rows.find((x) => x.ep === m[1] && addedAt(x.added) > addedAt(r.added));
    if (!redo) continue;
    const since = addedAt(redo.added);
    for (const v of videos)
      if (scheduled(v) && normTitle(v.title) === normTitle(r.title) && Date.parse(v.snippetAt) < since - SKEW_MS && !out.includes(v)) out.push(v);
  }
  return out;
};

// Public videos of one channel sharing a title and published within 3 days of each other.
export const publicDuplicates = (videos) => {
  const groups = new Map();
  for (const v of videos.filter((x) => x.privacy === "public")) {
    const k = normTitle(v.title);
    groups.set(k, [...(groups.get(k) ?? []), v]);
  }
  const out = [];
  for (const g of groups.values()) {
    const close = g.filter((v) => g.some((w) => w !== v && Math.abs(Date.parse(v.snippetAt) - Date.parse(w.snippetAt)) < 3 * 86400000));
    if (close.length > 1) out.push({ title: close[0].title, ids: close.map((v) => v.id) });
  }
  return out;
};

// ---------- FaktaMantra voice words (owner 7 Dec 2026, OWNER_RULES F9: "lho" sounds odd; "kok bisa" is the reaction) ----------
// src: an episode script source (lines with say: "..."). Returns one message per line that says "lho".
export const faktaVoiceProblems = (src) => {
  const out = [];
  for (const m of String(src).matchAll(/say:\s*(["'`])((?:\.|(?!\1).)*)\1/g))
    if (/(^|[^\p{L}])lho(?!\p{L})/iu.test(m[2])) out.push(`says "lho" (owner rule F9: the voice says it oddly; end on "!" or "?", the reaction is "Kok bisa ...?"): "${m[2]}"`);
  return out;
};

// ---------- which YouTube video is this Uploads row? (moved from ci/youtube.mjs, 8 Dec 2026) ----------
// By the link in column M, else by exact title, else by the publish day. Several with one title (a redo and the old
// upload made private, 7-8 Dec 2026): public first, then scheduled, then the rest, each preferring the row's day.
// videos: { id, title, publishedAt (publish time, or upload time), privacy }; row: { link, title, date "YYYY-MM-DD" WIB }.
const linkId = (s) => /(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/.exec(String(s ?? ""))?.[1];
// P-1208-b: long-form compilations (over 3 min; no Short is that long) never stand for a Short's Uploads row.
export const SHORT_MAX_SEC = 180;
export const findVideo = (allVideos, row) => {
  const videos = allVideos.filter((v) => !(v.durationSec > SHORT_MAX_SEC));
  const linked = linkId(row.link);
  if (linked) return { video: videos.find((v) => v.id === linked) ?? { id: linked, title: row.title, publishedAt: null, privacy: "unknown" }, how: "link" };
  const sameDay = (v) => v.publishedAt && wibDate(new Date(v.publishedAt)) === row.date;
  const byTitle = videos.filter((v) => normTitle(v.title) === normTitle(row.title));
  if (byTitle.length === 1) return { video: byTitle[0], how: "title" };
  if (byTitle.length > 1) {
    const rank = (v) => (v.privacy === "public" ? 0 : v.publishAt || (v.privacy === "private" && v.publishedAt && Date.parse(v.publishedAt) > Date.now()) ? 1 : 2);
    const sorted = [...byTitle].sort((a, b) => rank(a) - rank(b) || Number(!sameDay(a)) - Number(!sameDay(b)));
    return { video: sorted[0], how: "title (several, picked by privacy and day)" };
  }
  const byDay = videos.filter(sameDay);
  if (byDay.length === 1) return { video: byDay[0], how: "publish day (the title on YouTube differs)" };
  return { video: null, how: "" };
};

// ---------- Country Flux cast beat live (owner 8 Dec 2026: "Yes, go live"; shared/CF_CAST_BANK.md "Measuring") ----------
// With CF_CAST=on, live episodes whose number % 4 is 0 or 3 get the cast beat + "our take": 2 of every 4 episodes, one
// odd and one even, so with 2 videos a day both time slots get cast and no-cast videos (a fair comparison even when
// held stock shifts episodes between slots). A "- cast dropped: ..." line in CF_CAST_BANK.md (the weekly review's
// auto-drop, ci/WEEKLY_REVIEW.md 2d) turns it off without a session.
export const cfCast = (n, bankText = "") => !/^- cast dropped:/m.test(bankText) && (n % 4 === 0 || n % 4 === 3);

// P-1208-a A2 (owner via planning chat, 8 Dec 2026): a FaktaMantra test only starts when FaktaMantra has at least
// 2 days of stock (consecutive queued days from tomorrow + held episodes), so tests never take the Gemini 3.1 quota
// that live episodes need. Other channels: no extra condition.
export const TEST_MIN_STOCK = { fakta: 2 };
// owner 21 Dec 2026: ... and one emergency episode, "before any compilation or test uses voice quota".
export const testStockOk = (channel, stockDays, emergency = 0) => stockDays >= (TEST_MIN_STOCK[channel] ?? 0) && (channel !== "fakta" || emergency >= 1);
// 18-20 Dec 2026 (test fakta-stock-first): GitHub starts the evening schedule after midnight nearly every night. Such a
// run may only skip itself when the channel has 2 days ready (queued ahead + held), not merely because today is queued.
export const LATE_RUN_STOCK = 2;
export const lateRunSkip = ({ scheduled, test, lateNight, needed, level }) => scheduled && !test && lateNight && !needed && level >= LATE_RUN_STOCK;
// The hourly health job starts a FaktaMantra run for STOCK after the 15:00 WIB reset (until 06:00, the same quota day)
// while it has under 2 days or no emergency episode and voice A has an episode's worth + 2 spare.
export const faktaStockCatchup = ({ level, emergency, left31, hour, need = 4, spare = 2 }) => {
  if (level >= 2 && emergency >= 1) return { start: false, why: `${level} days of stock and ${emergency} emergency episode(s)` };
  const why = `${level} day(s) of stock, ${emergency} emergency episode(s), voice A ${left31} left`;
  if (hour >= 6 && hour < 15.1) return { start: false, why: `${why}; waits for the 15:00 WIB reset` };
  return { start: left31 >= need + spare, why };
};
// With 2 days of stock and no emergency episode, the first round makes the emergency episode (owner 21 Dec 2026:
// "rebuild stock to 2 days and the first emergency episode before any compilation or test uses voice quota").
export const emergencyFirst = ({ channel, test, stockOn, ahead, level, emergency, left31, need = 4 }) =>
  channel === "fakta" && !test && stockOn === true && ahead >= 1 && level >= 2 && emergency === 0 && left31 >= need;
// YouTube status for "make private": the video's own settings stay, the publish time goes (never publishes later).
export const privateStatus = (st = {}) => ({ privacyStatus: "private", license: st.license, embeddable: st.embeddable, publicStatsViewable: st.publicStatsViewable, selfDeclaredMadeForKids: st.selfDeclaredMadeForKids, ...(st.containsSyntheticMedia !== undefined ? { containsSyntheticMedia: st.containsSyntheticMedia } : {}) });
// Doctor: nothing for tomorrow. A session (local) always sees it; the cloud alerts from 17:00 WIB (the runs after the
// 15:00 reset get their chance first).
export const emptyTomorrow = ({ name, day, covered, hour, local = false }) =>
  !covered && (local || hour >= 17) ? `${name} has nothing for ${day} yet (no queued and no held episode).` : "";
// Doctor: a public video YouTube never showed to anyone (FaktaMantra Ep042, 18 Dec 2026: 0 views after 49 h). Uploads
// rows; column T = "<views> @<h>h".
// Owner 23 Dec 2026 (Ep042 was re-uploaded once): the next video stuck at 0 views gets a cause investigation, no re-upload.
export const ZERO_VIEWS_ACTION = "none: a session investigates the cause (owner 23 Dec 2026: no more re-uploads; check processing, restrictions, a duplicate or claim, the title and the first frame, Studio traffic sources)";
export const zeroViews = (rows = [], now = new Date()) => rows
  .filter((r) => !/^Removed/i.test(String(r?.[9] ?? "")))
  .filter((r) => /^0 @/.test(String(r?.[19] ?? "")) && now.getTime() - Date.parse(`${String(r[10]).slice(0, 10)}T00:00:00+07:00`) < 6 * 86400000)
  .map((r) => ({ channel: r[0], episode: r[1], title: r[4], link: r[12] ?? "" }));

// P-1208-a A1 (8 Dec 2026): FaktaMantra's voice model. Voice A = gemini-3.1 (Puck) stays the main voice. When 3.1 has
// fewer requests left than an episode needs and the fallback is allowed (see faktaFallbackAllowed), gemini-3.8 (the
// idle quota of paused PomProds) voices the episode instead of a quota stop. One model per episode: a choice already
// made (data/tts/<ep>/model.json) or takes already made with 3.1 are kept.
export const FAKTA_MAIN_MODEL = "gemini-3.1-flash-tts-preview";
export const FAKTA_FALLBACK_MODEL = "gemini-3.8-flash-tts";
export const FAKTA_NEED = 4; // requests an episode needs (1 take + re-takes), the same as ci/stock.mjs NEED.fakta
// preferB (owner 9 Dec 2026): an emergency (evergreen) episode uses voice B's quota first, so voice A stays for the dailies
export const faktaVoiceModel = ({ chosen, hasTake = false, left31, left38, fallback = false, preferB = false, need = FAKTA_NEED }) => {
  if (chosen === FAKTA_MAIN_MODEL || chosen === FAKTA_FALLBACK_MODEL)
    return { model: chosen, fallback: chosen === FAKTA_FALLBACK_MODEL, why: "kept: this episode already uses it" };
  if (hasTake) return { model: FAKTA_MAIN_MODEL, fallback: false, why: "kept: this episode's takes were made with 3.1" };
  if (preferB && left38 >= need) return { model: FAKTA_FALLBACK_MODEL, fallback: true, why: `emergency episode: voice B first (3.8 has ${left38}), voice A kept for the dailies` };
  if (left31 >= need) return { model: FAKTA_MAIN_MODEL, fallback: false, why: `3.1 has ${left31} requests left` };
  if (fallback && left38 >= need)
    return { model: FAKTA_FALLBACK_MODEL, fallback: true, why: `3.1 has only ${left31} left (needs ${need}); 3.8 has ${left38}` };
  // P-1208-c: both short: the voice with the most left (wait only when every good voice is out)
  if (fallback && left38 > left31) return { model: FAKTA_FALLBACK_MODEL, fallback: true, why: `both short (3.1: ${left31}, 3.8: ${left38}); 3.8 has more` };
  return { model: FAKTA_MAIN_MODEL, fallback: false, why: `3.1 has only ${left31} left; ${fallback ? `3.8 has only ${left38}` : "fallback not allowed for this episode"}` };
};
// P-1208-c voice policy (owner 8 Dec 2026, "bodo amat, pake suara yang ada, asal masih bagus"): EVERY Fakta video
// (daily, stock, compilation, test) uses voice A first and switches to voice B (3.8) when A is short, without waiting
// for the owner; only while PomProds (3.8's owner) is paused. One voice per video. (P-1208-a allowed it only for a live
// episode needed tomorrow or the stock episode, never in tests.)
export const FAKTA_STOCK_MIN = 2;
// P-1208-b item 3 (owner 8 Dec 2026): until the 2/day gate (3 days of stock for 3 days in a row) all spare quota builds
// Fakta stock, so the spare-quota stock round runs up to 3 days now (P-1208-a A3 stopped at 2). FAKTA_STOCK_MIN (2)
// stays the bar for tests and for the compilation's Gemini voice.
export const FAKTA_SPARE_STOCK = 3;
// voiceB (repository variable FAKTA_VOICE_B, owner 10 Dec 2026): voice B ad-libbed extra words at the start of its
// takes, whisper failed, Ep034 was parked and 11 Dec had nothing; until a fix is proven it is "off" (callers pass the
// variable; the default "on" keeps the older rules' tests meaningful).
export const faktaFallbackAllowed = ({ whatifPaused, voiceB = "on" }) => whatifPaused === true && voiceB === "on";
// P-1208-a A3: until Fakta has FAKTA_SPARE_STOCK days (queued + held), round 2 makes a second Fakta episode as STOCK
// (never a second daily video) from spare quota: 3.1 left after the live episode (need + 2 spare), else idle 3.8.
export const faktaStockRound = ({ level, used, whatifPaused, voiceB = "on", need = FAKTA_NEED, spare = 2, limit = 10 }) => {
  if (level >= FAKTA_SPARE_STOCK) return { make: false, viaFallback: false };
  if ((used[FAKTA_MAIN_MODEL] ?? 0) + need + spare <= limit) return { make: true, viaFallback: false };
  if (voiceB === "on" && whatifPaused && (used[FAKTA_FALLBACK_MODEL] ?? 0) + need + spare <= limit) return { make: true, viaFallback: true };
  return { make: false, viaFallback: false };
};

// P-1208-a B3-B5 (owner via the planning chat, 8 Dec 2026): Fakta Ep031 (Poland vs Indonesia) restated the obvious,
// asked "Kok bisa mirip?" without answering it, and its "tebak" was plain subtraction. From Ep033 the script file
// exports, checked by fakta-video/scripts/story-check.mjs --script BEFORE any Gemini request:
//   WOW = [{ line, fact, guessable: false, why }]   >= 1 fact a viewer could NOT guess alone or find in a 5-second
//         search ("why" says why not); `line` = the SEGMENTS id that says it (context/story/twist/today)
//   PAYOFF = { question, asks, answers: [ids] }      when the hook asks something ("?", "kok bisa", "kenapa"): the
//         hook line that asks, and the line(s) after it that actually answer WHY (context/story/twist)
//   a "tebak" line: the reveal after it must be a WOW line (a surprising answer, never obvious maths)
const BODY = ["context", "story", "twist", "today"];
const wordsIn = (s) => String(s ?? "").trim().split(/\s+/).filter(Boolean).length;
const content = (s) => new Set(String(s ?? "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4));
export const faktaWowProblems = ({ segments = [], wow, payoff }) => {
  const p = [];
  const byId = new Map(segments.map((s, i) => [s.id, { ...s, i }]));
  if (!Array.isArray(wow) || !wow.length)
    p.push("no WOW export: name at least one fact the viewer could NOT guess alone or find in a 5-second search (export const WOW = [{ line, fact, guessable: false, why }]); restating the obvious is not content");
  for (const [n, w] of (Array.isArray(wow) ? wow : []).entries()) {
    const seg = byId.get(w?.line);
    const tag = `WOW ${n + 1}`;
    if (!seg) p.push(`${tag}: line "${w?.line}" is not a SEGMENTS id`);
    else if (!BODY.includes(seg.part)) p.push(`${tag}: line "${w.line}" is a ${seg.part} line; a wow fact is told in context/story/twist/today`);
    if (w?.guessable !== false) p.push(`${tag}: guessable must be false. Could a viewer guess "${w?.fact ?? ""}" alone? If yes, dig deeper or pick another angle`);
    if (wordsIn(w?.fact) < 5) p.push(`${tag}: "fact" must say the fact (5+ words)`);
    if (wordsIn(w?.why) < 5) p.push(`${tag}: "why" must say why a viewer could not guess it or find it in 5 seconds (5+ words)`);
    if (seg && w?.fact && ![...content(w.fact)].some((x) => content(seg.say).has(x))) p.push(`${tag}: its line "${w.line}" ("${seg.say}") does not say it (no shared word)`);
  }
  const asking = segments.filter((s) => s.part === "hook" && /\?|\bkok bisa\b|\bkenapa\b|\bgimana\b|\bbagaimana\b/i.test(s.say));
  if (asking.length) {
    if (!payoff || typeof payoff !== "object") p.push(`no PAYOFF export: the hook asks ("${asking.map((s) => s.say).join(" ")}"); name the line that asks and the line(s) that answer WHY (export const PAYOFF = { question, asks, answers: [ids] })`);
    else {
      const a = byId.get(payoff.asks);
      if (!a || a.part !== "hook") p.push(`PAYOFF.asks "${payoff.asks}" must be the hook line that asks the question`);
      if (wordsIn(payoff.question) < 2) p.push("PAYOFF.question must repeat the hook's question");
      const ans = Array.isArray(payoff.answers) ? payoff.answers : [];
      if (!ans.length) p.push("PAYOFF.answers: list the line(s) that answer the hook's question");
      for (const id of ans) {
        const s = byId.get(id);
        if (!s) p.push(`PAYOFF.answers: "${id}" is not a SEGMENTS id`);
        else if (!["context", "story", "twist"].includes(s.part)) p.push(`PAYOFF.answers: "${id}" is a ${s.part} line; the answer comes in context/story/twist`);
        else if (a && s.i <= a.i) p.push(`PAYOFF.answers: "${id}" comes before the question`);
      }
    }
  }
  const wowLines = new Set((Array.isArray(wow) ? wow : []).map((w) => w?.line));
  segments.forEach((s, i) => {
    if (!/\btebak\b/i.test(s.say)) return;
    const rev = segments.slice(i + 1).find((x) => x.reveal);
    if (!rev) p.push(`line "${s.id}" asks to guess ("tebak") but no reveal line follows`);
    else if (!wowLines.has(rev.id)) p.push(`the reveal "${rev.id}" after the tebak is not a WOW fact: ask a guess only when the answer surprises (no obvious maths)`);
  });
  return p;
};
// Owner 8 Dec 2026 (Ep032 Danau Matano: "the fact is rare, but the video didn't make it feel rare; isn't every lake
// like that?"), OWNER_RULES F19: every WOW fact is framed with a contrast the viewer already knows, said in a line
// BEFORE the wow line and shown on screen: WOW[].contrast = { line, known, screen } (e.g. Toba: bottom still ~400 m
// ABOVE sea level, then Matano: in the mountains yet ~200 m BELOW).
export const faktaContrastProblems = ({ segments = [], wow }) => {
  const p = [];
  const idx = new Map(segments.map((s, i) => [s.id, i]));
  for (const [n, w] of (Array.isArray(wow) ? wow : []).entries()) {
    const tag = `WOW ${n + 1}`;
    const c = w?.contrast;
    if (!c || typeof c !== "object") {
      p.push(`${tag}: no contrast. Frame the wow fact with something the viewer already knows, said and shown before it (contrast: { line, known, screen }; e.g. Toba's bottom is still ~400 m ABOVE sea level, Matano's ~200 m BELOW)`);
      continue;
    }
    const at = idx.get(c.line);
    const seg = segments[at];
    if (!seg) p.push(`${tag}: contrast line "${c.line}" is not a SEGMENTS id`);
    else if (!(at < (idx.get(w.line) ?? -1))) p.push(`${tag}: the contrast ("${c.line}") must come before the wow line ("${w.line}")`);
    if (wordsIn(c.known) < 5) p.push(`${tag}: contrast.known must say what the viewer already knows (5+ words)`);
    else if (seg && ![...content(c.known)].some((x) => content(seg.say).has(x))) p.push(`${tag}: the contrast line "${c.line}" ("${seg.say}") does not say "${c.known}" (no shared word)`);
    if (typeof c.screen !== "string" || c.screen.trim().length < 2) p.push(`${tag}: contrast.screen must give the on-screen text that shows the contrast (a pill, label or bar)`);
  }
  return p;
};
// (full story-check) the contrast's on-screen text must be in the episode's source
export const faktaContrastOnScreen = (wow, source = "") => {
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  const src = norm(source);
  return (Array.isArray(wow) ? wow : [])
    .map((w, n) => [n, w?.contrast?.screen])
    .filter(([, s]) => typeof s === "string" && s.trim() && !src.includes(norm(s)))
    .map(([n, s]) => `WOW ${n + 1}: contrast text "${s}" is not on screen (not found in the episode file)`);
};
// P-1208-a B6: the format follows the topic. SHAPE in the script file names the topic's shape; the episode must use
// the scene that tells that shape (scene-library episodes, checked by story-check.mjs after the render).
export const FAKTA_SHAPES = {
  history: ["TimelineScene", "CalendarScene", "BeforeAfterScene"],
  comparison: ["SplitScene"],
  place: ["MapZoomScene", "PaperScene", "RouteScene"],
  journey: ["RouteScene"],
  legend: ["PaperScene", "ReliefScene", "FaceScene"],
  numbers: ["NumbersScene", "SplitScene"],
};
export const faktaShapeProblems = (shape, sceneNames = []) => {
  if (!FAKTA_SHAPES[shape]) return [`SHAPE must be one of ${Object.keys(FAKTA_SHAPES).join(", ")} (export const SHAPE = "...")`];
  return FAKTA_SHAPES[shape].some((n) => sceneNames.includes(n)) ? [] : [`SHAPE "${shape}" needs one of ${FAKTA_SHAPES[shape].join(" / ")} (the format follows the topic); scenes used: ${[...new Set(sceneNames)].join(", ")}`];
};

// Owner F17 (8 Dec 2026, "Yes, use it" + notes): WOW facts must be new to the channel. `earlier` = every earlier
// FaktaMantra episode: { ep, headline (title + hook), text (script, episode notes, sources, bank row) }.
//   - a WOW fact whose key words are mostly (>= 60%) in one earlier episode repeats it and does not count;
//     at least one WOW fact must be new ("unless the new video adds a clearly new fact on top")
//   - the reveal's answer (its CAPS word) must not be what an earlier episode was about (its title or hook): the Ep031
//     rewrite revealed "MONAKO", and the Monaco flag twin was Ep018, a winner; returning viewers are not surprised
const GENERIC = new Set(("bendera tahun negara indonesia kita yang dari dengan punya sama cuma jadi juga sejak karena mereka kayak " +
  "persis banget dulu atau untuk pada sudah udah akan bisa nggak tidak lebih merah putih atas bawah warna resmi pernah ternyata " +
  "orang semua sampai itu ini nya").split(" "));
const keyWords = (s) => new Set(String(s ?? "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => (w.length >= 4 || /^\d{3,4}$/.test(w)) && !GENERIC.has(w)));
const FUNCTION_WORDS = new Set("yang dari dengan kita mereka karena sama cuma jadi juga sejak atau untuk pada sudah udah akan bisa nggak tidak lebih pernah itu ini nya kayak banget dulu".split(" "));
const contextWords = (s) => new Set(String(s ?? "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => (w.length >= 4 || /^\d{3,4}$/.test(w)) && !FUNCTION_WORDS.has(w)));
export const faktaWowRepeats = ({ segments = [], wow = [], earlier = [] }) => {
  if (!earlier.length || !Array.isArray(wow)) return [];
  const eps = earlier.map((e) => ({ ...e, words: keyWords(`${e.headline ?? ""} ${e.text ?? ""}`), head: keyWords(e.headline), all: contextWords(`${e.headline ?? ""} ${e.text ?? ""}`) }));
  const p = [];
  const repeats = wow.map((w) => {
    const k = [...keyWords(w?.fact)];
    if (k.length < 2) return null;
    let best = null;
    for (const e of eps) {
      const share = k.filter((x) => e.words.has(x)).length / k.length;
      if (share >= 0.6 && (!best || share > best.share)) best = { ep: e.ep, share };
    }
    return best;
  });
  if (wow.length && repeats.every(Boolean))
    p.push(`no WOW fact is new to the channel: ${repeats.map((r, i) => `WOW ${i + 1} repeats ${r.ep}`).join(", ")}. A winner's topic may come back, its WOW fact only with a clearly new fact on top (owner F17)`);
  segments.filter((s) => s.reveal).forEach((s) => {
    // the reveal's context (its line + its WOW facts, only function words left out: "bendera", "tahun" count here)
    const ctxText = [s.say, ...wow.filter((w) => w?.line === s.id).map((w) => w.fact)].join(" ");
    for (const ans of String(s.say).match(/\b\p{Lu}{3,}\b/gu) ?? []) {
      const a = ans.toLowerCase();
      const ctx = [...contextWords(ctxText)].filter((x) => x !== a);
      // a repeat = the answer was what an earlier episode was about (its title/hook) AND the reveal is told in that
      // episode's context (>= 40% of its words), e.g. MONAKO + flag + same as ours (Ep018); not MALAYSIA in a flag
      // video just because Ep011 (Kalimantan) named Malaysia
      const hit = eps.find((e) => e.head.has(a) && ctx.length && ctx.filter((x) => e.all.has(x)).length / ctx.length >= 0.4);
      if (hit) p.push(`the reveal "${ans}" (line ${s.id}) was already what ${hit.ep} was about ("${String(hit.headline).slice(0, 80)}"): returning viewers know it; reveal a fact that is new to the channel (owner F17)`);
    }
    const own = wow.map((w, i) => ({ w, r: repeats[i] })).filter((x) => x.w?.line === s.id);
    if (own.length && own.every((x) => x.r)) p.push(`the reveal "${s.id}" tells a WOW fact ${own[0].r.ep} already told: reveal something new to the channel (owner F17)`);
  });
  return p;
};
// Owner F18 (8 Dec 2026): years are spoken in full ("tahun seribu sembilan ratus lima puluh dua", never "tahun lima
// puluh dua") unless the decade is obvious from the line (a full year earlier in the same line).
const NUMW = new Set("nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas belas puluh puluhan ratus seratus ribu seribu".split(" "));
export const faktaYearProblems = (say) => {
  const w = String(say ?? "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const out = [];
  let fullSeen = false;
  for (let i = 0; i < w.length; i++) {
    if (w[i] !== "tahun") continue;
    const ph = [];
    for (let j = i + 1; j < w.length && (NUMW.has(w[j]) || /^\d+$/.test(w[j])); j++) ph.push(w[j]);
    if (!ph.length) continue;
    const full = ph.some((x) => x === "ribu" || x === "seribu" || (/^\d+$/.test(x) && Number(x) >= 1000));
    if (full) fullSeen = true;
    else if (!fullSeen) out.push(`"tahun ${ph.join(" ")}": say the full year (e.g. "tahun seribu sembilan ratus lima puluh dua"), unless the decade is clear from a full year earlier in the line (owner F18)`);
  }
  return out;
};

// ---------------------------------------------------------------- weekly compilation (P-1208-b item 2, 8 Dec 2026)
// One 16:9 video per active channel from that week's Shorts, counted down to the best (#1 last).
// v2, owner feedback 8 Dec 2026 ~20:30 on the first private tests (shared/OWNER_RULES.md K1-K7):
//   - retention over length: ~5-6 min, never padded to 8-10 min; a hype intro of max ~5 s, then straight into a clip;
//   - a countdown is fine, but never talk about views (new viewers don't care);
//   - extras between clips are optional, 10-15 s, VOICED, moving (a new visual every 2-3 s from the scene library,
//     never a still card), and pass the same WOW rules as episodes (new to the channel, not guessable, contrast first);
//   - Country Flux: every flag that is named is on screen at that moment;
//   - music never stops (no gap over 1 s); FaktaMantra: never silent text segments (no spare quota = no compilation).
const SHEET_NAMES = { countryballs: "Countryballs", fakta: "Fakta Unik", whatif: "PomProds" };
export const COMPILATION_INTRO_SEC = 5;
export const COMPILATION_EXTRA_SEC = [10, 15];
// K9 (owner 8 Dec 2026, verdict on v2): before each clip a countdown card: the screen blurs, a big number pops in with a
// whoosh/pop, the music runs on, no voice. About 1 s.
export const COMPILATION_CARD_SEC = 1;
// K8 (owner 8 Dec 2026): a numbered series with a hook, never "this week": "Flag Family #N: <hook>". N counts up per
// published compilation (ci/compilation-series.json); private tests do not count.
export const COMPILATION_SERIES = { countryballs: "Flag Family", fakta: "Kompilasi FaktaMantra" };
const WEEK_TALK = /\b(this week|weekly|week's|minggu ini|mingguan|pekan ini)\b/i;
export const compilationTitle = ({ channel, n, hook }) => `${COMPILATION_SERIES[channel]} #${n}: ${String(hook ?? "").trim()}`;
export const compilationTitleProblems = ({ channel, n, hook }) => {
  const out = [];
  const h = String(hook ?? "").trim();
  if (!COMPILATION_SERIES[channel]) out.push(`no compilation series for ${channel}`);
  if (!Number.isInteger(n) || n < 1) out.push(`series number ${n} is not a whole number from 1`);
  if (h.split(/\s+/).filter(Boolean).length < 3) out.push("the title needs a hook from the week's best story (3+ words)");
  if (WEEK_TALK.test(h)) out.push(`the title hook says "${h.match(WEEK_TALK)[0]}": no "this week" in the title (owner K8)`);
  if (VIEWS_TALK.test(h)) out.push("the title hook talks about views");
  const t = compilationTitle({ channel, n, hook: h });
  if (t.length > 100) out.push(`title is ${t.length} characters (YouTube allows 100)`);
  return out;
};
// After a LIVE upload: the series counts up (the next one is #N+1) and every extra's wow fact is recorded as told, so a
// later compilation never repeats it (shared/COMPILATION_FACTS.md, read by the script checks). Private tests are not
// recorded. The same video recorded twice changes nothing.
export const compilationRecord = ({ series = {}, channel, upload, plan, script }) => {
  const list = series[channel]?.published ?? [];
  if (list.some((p) => p.id === upload.id)) return { series, facts: [] };
  const entry = { n: list.length + 1, id: upload.id, url: upload.url, title: upload.title, publishAt: upload.publishAt ?? null, from: plan.from, to: plan.to, voice: plan.voice };
  const facts = Object.entries(script.extras ?? {}).map(([ep, e]) => {
    const w = e.wow ?? {};
    const said = e.sentences?.[w.line]?.say ?? "";
    return `- ${channel} ${COMPILATION_SERIES[channel]} #${entry.n} (${upload.id}), after ${ep}: ${said} [keys: ${(w.keys ?? []).join("; ")}]`;
  });
  return { series: { ...series, [channel]: { published: [...list, entry] } }, facts };
};
export const COMPILATION_MAX_SEC = 390;
export const compilationPlan = ({ rows = [], channel, from, to, clipSec = {}, introSec = COMPILATION_INTRO_SEC, outroSec = 8, extraSec = 13 }) => {
  const views = (r) => r.views48hExact ?? r.views48h;
  const week = rows
    .filter((r) => r.channel === SHEET_NAMES[channel] && r.posted >= from && r.posted <= to && views(r) !== null && views(r) !== undefined && clipSec[r.episode])
    .sort((a, b) => views(a) - views(b));
  const clipTotal = week.reduce((a, r) => a + clipSec[r.episode], 0);
  const clips = week.map((r, i) => ({ rank: week.length - i, episode: r.episode, title: r.title, sec: clipSec[r.episode], extraSec }));
  // extras are optional (K3): the base (intro, a countdown card before each clip, the clips, outro) must fit, and the
  // extras fill what is left up to COMPILATION_MAX_SEC (at most one per clip)
  const baseSec = introSec + outroSec + COMPILATION_CARD_SEC * clips.length + clipTotal;
  const extras = Math.max(0, Math.min(clips.length, Math.floor((COMPILATION_MAX_SEC - baseSec) / extraSec)));
  const newSec = introSec + outroSec + COMPILATION_CARD_SEC * clips.length + extraSec * extras;
  const totalSec = newSec + clipTotal;
  const problems = [];
  if (clips.length < 3) problems.push(`only ${clips.length} Shorts with 48 h views in ${from}..${to} (need 3+)`);
  if (baseSec > COMPILATION_MAX_SEC) problems.push(`${Math.round(baseSec)} s without extras is over 6.5 min (owner: ~5-6 min, retention over length): drop the weakest clips`);
  return { channel, from, to, introSec, outroSec, clips, clipTotal, extras, newSec, totalSec, problems };
};
// Who voices the new parts. Country Flux: Kokoro (local, free). FaktaMantra (owner 8 Dec 2026): Gemini (1-2 requests)
// only when Fakta has 2+ days of stock AND the daily episode's requests (FAKTA_NEED) stay free; otherwise NO
// compilation that week ("skip": never silent text segments, owner v2). Daily episodes always come first.
// P-1208-c (owner 8 Dec 2026): any GOOD voice with quota, best fit first; one voice per video. FaktaMantra: voice A
// (3.1) when Fakta has 2+ days of stock and the daily episode's FAKTA_NEED stays free; else voice B (3.8, idle while
// PomProds is paused), keeping FAKTA_NEED free on 3.8 too when 3.1 cannot cover the daily episode. Skip only when every
// good voice is out. Returns "kokoro", a Gemini model id, or "skip".
export const COMPILATION_GEMINI_REQUESTS = 4; // one take + re-takes of wrong lines
// dailyCovered (owner 9 Dec 2026): tomorrow's daily Fakta episode is already queued, so no daily run needs 3.8 before the
// quota resets and the compilation may use voice B's last requests (the door checks the queue for a manual run).
// owner 9 Dec 2026: until FaktaMantra has at least 1 emergency (evergreen) episode, its compilation never takes voice
// quota an emergency or stock episode could use (faktaEmergency = episodes in ci/stock/emergency.json; unknown = 0).
export const compilationVoice = ({ channel, stockDays = 0, left31 = 0, left38 = 0, whatifPaused = false, dailyCovered = false, faktaEmergency = 0, requests = COMPILATION_GEMINI_REQUESTS, voiceB = "on" }) => {
  if (channel === "countryballs") return "kokoro";
  if (channel !== "fakta") return "skip";
  if (!(faktaEmergency >= 1)) return "skip";
  if (stockDays >= FAKTA_STOCK_MIN && left31 - FAKTA_NEED >= requests) return FAKTA_MAIN_MODEL;
  const dailyReserve = dailyCovered || left31 >= FAKTA_NEED ? 0 : FAKTA_NEED;
  // voice B only while FAKTA_VOICE_B is on (owner 10 Dec 2026; test fakta-spare-voice)
  if (voiceB === "on" && whatifPaused && left38 - dailyReserve >= requests) return FAKTA_FALLBACK_MODEL;
  return "skip";
};
// Music never stops (owner v2): `silences` from ffmpeg silencedetect over the finished video.
export const musicGapProblems = (silences = [], maxSec = 1) =>
  silences
    .filter((s) => s.end - s.start > maxSec)
    .map((s) => `${(s.end - s.start).toFixed(1)} s without music at ${Math.floor(s.start / 60)}:${String(Math.floor(s.start % 60)).padStart(2, "0")}`);
// Country names in a line, as flag codes (ISO 3166 alpha-2, the names of the flag files), in the order they are said.
// The longest name wins ("Papua New Guinea" is not also "Guinea"; "Nigeria" is not "Niger").
const NAME_ALIASES = { "czech republic": "cz", czech: "cz", "ivory coast": "ci", turkey: "tr", "united states": "us", usa: "us", america: "us", uk: "gb", britain: "gb", "great britain": "gb", vatican: "va", "vatican city": "va", burma: "mm", "east timor": "tl", swaziland: "sz", "cape verde": "cv", "south korea": "kr", "north korea": "kp", "guinea-bissau": "gw", "bosnia and herzegovina": "ba", bosnia: "ba", "trinidad and tobago": "tt", "antigua and barbuda": "ag", "saint kitts and nevis": "kn", "sao tome and principe": "st", "democratic republic of the congo": "cd", "dr congo": "cd", "republic of the congo": "cg", congo: "cg" };
// CS, YU, SU, DD...: withdrawn codes Intl still names ("Serbia" for CS, 28 Dec 2026): never a flag we show
const NOT_COUNTRIES = new Set(["CS", "YU", "SU", "DD", "BU", "TP", "ZR", "AN", "NT", "EU", "EZ", "UN", "QO", "XA", "XB", "ZZ", "AC", "CP", "CQ", "DG", "EA", "IC", "TA", "AQ", "BV", "HM", "UM"]);
let NAMES;
const countryNames = () => {
  if (NAMES) return NAMES;
  const dn = new Intl.DisplayNames(["en"], { type: "region" });
  const list = Object.entries(NAME_ALIASES).map(([name, code]) => [name, code]);
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      if (NOT_COUNTRIES.has(code)) continue;
      let name;
      try {
        name = dn.of(code);
      } catch {
        continue;
      }
      if (!name || name === code || /[()&-]/.test(name)) continue;
      list.push([name.toLowerCase().replace(/[’']/g, "'"), code.toLowerCase()]);
    }
  NAMES = list.sort((x, y) => y[0].length - x[0].length);
  return NAMES;
};
export const flagNamesIn = (text) => {
  let s = ` ${String(text).toLowerCase().replace(/[’]/g, "'")} `;
  const found = [];
  for (const [name, code] of countryNames()) {
    const re = new RegExp(`(?<![a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "g");
    s = s.replace(re, (m, at) => {
      found.push([at, code]);
      return " ".repeat(m.length);
    });
  }
  return [...new Set(found.sort((a, b) => a[0] - b[0]).map(([, c]) => c))];
};
// One extra (between two clips). Shape:
//   { title, sentences: [{ say, flags: [{ iso2, as?, label? }], beats: [{ look, screen?, ... }] }],
//     wow: { line, guessable: false, keys: [words only this fact uses], contrast: { line, known, screen } } }
// The voice reads ~2.3 spoken words/s (Kokoro, 8 Dec 2026), 0.3 s between lines (spokenWords, EXTRA_LEAD_TAIL).
export const COMPILATION_LOOKS = ["flags", "map", "timeline", "numbers"];
const WORDS_PER_SEC = 2.3;
const sayWords = (x) => String(x ?? "").split(/\s+/).filter(Boolean).length;
// spoken: a year is read as 3 words ("eighteen twenty three"), other numbers as 2 (8 Dec 2026 build, Kokoro)
const spokenWords = (x) => String(x ?? "").split(/\s+/).filter(Boolean).reduce((a, w) => a + (/^\d{4}\W*$/.test(w) ? 3 : /\d/.test(w) ? 2 : 1), 0);
// lead-in + tail of an extra's voice track (ci/compilation.mjs voiceTrack: 0.35 s + 0.6 s)
export const EXTRA_LEAD_TAIL = 0.95;
export const compilationExtraProblems = ({ extra, past = "" }) => {
  const out = [];
  const ss = extra.sentences ?? [];
  const est = ss.reduce((a, s) => a + spokenWords(s.say) / WORDS_PER_SEC, 0) + 0.3 * Math.max(0, ss.length - 1) + EXTRA_LEAD_TAIL;
  // the estimate runs ~0.5 s long (26 Dec 2026: est 9.7 s, real voice 9.1 s failed the build's 9.5 s floor), so the floor keeps a margin
  if (est < COMPILATION_EXTRA_SEC[0] + 0.5 || est > COMPILATION_EXTRA_SEC[1] + 0.5) out.push(`"${extra.title}": about ${est.toFixed(1)} s of voice; an extra is 10-15 s`);
  let last = "";
  for (const [i, s] of ss.entries()) {
    const beats = s.beats ?? [];
    if (!beats.length) out.push(`"${extra.title}" line ${i}: no visual`);
    const per = spokenWords(s.say) / WORDS_PER_SEC / Math.max(1, beats.length);
    if (per > 3.5) out.push(`"${extra.title}" line ${i}: ${per.toFixed(1)} s per visual; a new visual every 2-3 s`);
    for (const b of beats) {
      if (!COMPILATION_LOOKS.includes(b.look)) out.push(`"${extra.title}" line ${i}: unknown look "${b.look}"`);
      if (b.look === last) out.push(`"${extra.title}" line ${i}: the same look "${b.look}" twice in a row`);
      last = b.look;
    }
    const shown = new Set((s.flags ?? []).flatMap((f) => [f.iso2, f.as].filter(Boolean)));
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    for (const code of flagNamesIn(s.say)) if (!shown.has(code)) out.push(`"${extra.title}" line ${i}: names ${dn.of(code.toUpperCase())} but its flag is not on screen`);
  }
  const w = extra.wow;
  if (!w) out.push(`"${extra.title}": no wow fact (an extra must give a fact the viewer could not guess)`);
  else {
    if (w.guessable !== false) out.push(`"${extra.title}": the wow fact is guessable (wow.guessable must be false)`);
    if (!ss[w.line]) out.push(`"${extra.title}": wow.line ${w.line} is not a line`);
    const c = w.contrast;
    if (!c || !(c.line < w.line)) out.push(`"${extra.title}": a contrast the viewer knows must come before the wow line`);
    else {
      if (sayWords(c.known) < 5) out.push(`"${extra.title}": contrast.known needs 5+ words`);
      const screens = ss.flatMap((s) => (s.beats ?? []).map((b) => b.screen)).filter(Boolean);
      if (!screens.includes(c.screen)) out.push(`"${extra.title}": contrast text "${c.screen}" is not on screen`);
    }
    if (!w.keys?.length) out.push(`"${extra.title}": wow.keys missing (the words only this fact uses, checked against the channel)`);
    for (const k of w.keys ?? []) if (String(past).toLowerCase().includes(String(k).toLowerCase())) out.push(`"${extra.title}": already told on the channel (${k})`);
  }
  return out;
};
const VIEWS_TALK = /\b(views?|viewed|viewers?|ditonton|penonton|tayangan)\b/i;
export const compilationScriptProblems = ({ channel, voice, script, past = "" }) => {
  const out = [];
  if (channel === "fakta" && !/^gemini-/.test(String(voice))) out.push("FaktaMantra compilation without a voice: never silent text segments (skip this week)");
  out.push(...compilationTitleProblems({ channel, n: 1, hook: script.hook }).filter((p) => !/series number/.test(p)));
  if (sayWords(script.intro?.say) > 12) out.push(`intro is ${sayWords(script.intro?.say)} words; a hype intro of max ~5 s (12 words)`);
  const texts = [script.hook, script.description, script.thumbnail, script.intro?.say, script.outro?.say, ...Object.values(script.chapters ?? {}), ...Object.values(script.extras ?? {}).flatMap((e) => [e.title, ...(e.sentences ?? []).flatMap((s) => [s.say, ...(s.beats ?? []).map((b) => b.screen)])])];
  for (const t of texts) if (t && VIEWS_TALK.test(t)) out.push(`talks about views ("${String(t).slice(0, 60)}"): new viewers don't care`);
  for (const e of Object.values(script.extras ?? {})) out.push(...compilationExtraProblems({ extra: e, past }));
  return out;
};

// P-1208-b item 3 (owner 8 Dec 2026): FaktaMantra 2/day only after it held 3+ days of stock for 3 days in a row.
// Counted once a day by the health check (like Country Flux's second video); a short day or a missed check resets the
// row. `opened` is true only on the day it reaches 3, so the owner is told once. Never switches anything on.
export const FAKTA_DOUBLE_DAYS = 3;
export const faktaDoubleGate = ({ prev = {}, today, stockDays }) => {
  if (prev.date === today) return { ...prev, opened: false };
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
  const row = prev.date === yesterday ? prev.streak ?? 0 : 0;
  const streak = stockDays >= FAKTA_SPARE_STOCK ? row + 1 : 0;
  return { streak, date: today, open: streak >= FAKTA_DOUBLE_DAYS, opened: streak === FAKTA_DOUBLE_DAYS };
};

// Expectation "run-ok": did the workflow have a successful run after `after`? A 404 on the workflow's runs means the
// workflow file is not pushed yet (8 Dec 2026: an expectation recorded for compilation.yml before its push made the
// doctor's whole expectations check fail): that is "not met yet", and the deadline check still alerts if it stays so.
export const runOkMet = ({ runs, error, after }) => {
  if (error) {
    if (/HTTP 404\b/.test(String(error?.message ?? error))) return false;
    throw error;
  }
  return (runs ?? []).some((r) => r.created_at >= after && r.conclusion === "success");
};

// Google API (YouTube Data / Analytics) answers with a server error now and then (8 Dec 2026: tracking run 48072697041
// failed on one HTTP 500). Retry 5xx twice, waiting 5 s then 15 s; never retry quota, auth or bad-request answers.
export const googleRetryWait = (status, attempt) => (status >= 500 && status < 600 && attempt < 2 ? [5000, 15000][attempt] : null);

// Fakta energy (owner 9 Dec 2026, Bogor redo v2: picture matched, but "kurang SERU"): the key moments (every WOW line and
// the reveal) get fast visual changes (2+ new things while the line is said), a big moment (a scene change, stamp, counter,
// overlay move, wipe, reaction...) and an SFX hit on the line. `beats` = { t, why } from story-check's visual beats,
// `sfx` = the episode's SFX_EXTRA plus the automatic reveal ding.
export const ENERGY_BIG = /starts$|^Stamp|^Counter|wipe|overlay move|counters|grid fills|mood|crew|speech bubble|lightning|eruption|relief comes alive/;
export const ENERGY_HITS = new Set(["impact", "whoosh", "hit", "thud", "boing", "shake", "crack", "gasp", "pop", "ding"]);
export const faktaEnergyProblems = ({ lines = [], wowIds = [], beats = [], sfx = [] }) => {
  const out = [];
  const keys = [...new Set([...wowIds, ...lines.filter((l) => l.id === "reveal" || l.reveal).map((l) => l.id)])];
  for (const id of keys) {
    const l = lines.find((x) => x.id === id);
    if (!l) { out.push(`wow line ${id}: not in the timing file, so its energy cannot be checked`); continue; }
    const [a, b] = [l.start - 0.3, l.end + 0.5];
    const inWin = beats.filter((e) => e.t >= a && e.t <= b);
    const where = `wow/reveal line ${id} (${l.start.toFixed(1)}-${l.end.toFixed(1)} s)`;
    if (inWin.length < 2) out.push(`${where}: ${inWin.length} new visual(s) while it is said; give the key moment 2+ quick changes (pop, stamp, zoom, counter, scene change)`);
    if (!inWin.some((e) => ENERGY_BIG.test(e.why))) out.push(`${where}: no big moment (scene change, Stamp, Counter, overlay move, wipe, reaction mood/crew/bubble, lightning...)`);
    if (!sfx.some((s) => s.at >= a && s.at <= b && ENERGY_HITS.has(s.name))) out.push(`${where}: no SFX hit (add an impact/whoosh/hit/boing to SFX_EXTRA on the wow word)`);
  }
  return out;
};

// Gemini requests a Fakta run needs before the door starts it (9 Dec 2026: Ep033 stopped at the picture check after its
// voice was done; the door still asked for 5 requests and would have blocked the resume until the 15:00 WIB reset).
// Step 5 = render and later (ci/CLOUD_RULES.md); a redo may re-voice, so it keeps the full need.
export const resumeGeminiNeed = (state) => {
  if (!state) return 5;
  if (/quota/i.test(String(state.status ?? ""))) return 2;
  if (!state.redo && Number(state.step) >= 5) return 0;
  // a redo stopped at step 5+ ONLY by a picture check (voice already passed): a re-render, no voice (10 Dec 2026)
  const why = String(state.reason ?? "").replace(/^workflow check:\s*/i, "");
  if (Number(state.step) >= 5 && /^(picture|scene variety):/i.test(why) && !/voice|whisper|audio|loudness|silence|line/i.test(why)) return 0;
  return 5;
};

// Is tomorrow's (WIB) daily Fakta episode already queued? rows = the Fakta queue tab rows [episode, ..., publishAt (E)].
// Owner 11 Dec 2026 (test fakta-spare-voice): until FaktaMantra has FAKTA_STOCK_MIN days of stock, spare voice A goes to
// stock/emergency episodes before compilations or tests. Days ahead = consecutive queued days from tomorrow (Queue rows
// [episode, ..., publishAt in column E]).
export const faktaDaysAhead = (rows = [], now = new Date()) => {
  const days = new Set(rows.filter((r) => /^Ep\d{3}$/.test(r?.[0] ?? "") && Date.parse(r?.[4] ?? "")).map((r) => wibDate(new Date(Date.parse(r[4])))));
  let n = 0;
  while (days.has(wibDate(new Date(now.getTime() + (n + 1) * 86400000)))) n++;
  return n;
};
export const faktaTestVoiceProblem = ({ channel, test, daysAhead }) =>
  channel === "fakta" && test && daysAhead < FAKTA_STOCK_MIN
    ? `FaktaMantra has ${daysAhead} day(s) of stock queued; until it has ${FAKTA_STOCK_MIN} days, voice A goes to stock/emergency episodes before tests (owner 11 Dec)`
    : "";
export const faktaTomorrowCovered = (rows = [], now = new Date()) => {
  const tomorrow = wibDate(new Date(now.getTime() + 86400000));
  return rows.some((r) => /^Ep\d{3}$/.test(r?.[0] ?? "") && Date.parse(r?.[4] ?? "") && wibDate(new Date(Date.parse(r[4]))) === tomorrow);
};

// ---------- FaktaMantra quality gate, script part (owner 9 Dec 2026, after Ep033; OWNER_RULES Q1-Q2) ----------
// Indonesian number words (and digits with thousands dots) -> numbers, in the order they are said.
const ID_UNIT = { nol: 0, satu: 1, se: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
export const idNumbers = (text) => {
  const toks = String(text).toLowerCase().replace(/[^\p{L}\p{N}.\s]/gu, " ").split(/\s+/).filter(Boolean);
  const out = [];
  let total = 0, cur = 0, any = false;
  const flush = () => { if (any) out.push(total + cur); total = 0; cur = 0; any = false; };
  for (const raw of toks) {
    const w = raw.replace(/\.$/, "");
    if (/^\d{1,3}(\.\d{3})+$/.test(w) || /^\d+$/.test(w)) { flush(); out.push(Number(w.replace(/\./g, ""))); continue; }
    if (w in ID_UNIT && w !== "se") { cur += ID_UNIT[w]; any = true; continue; }
    if (w === "sepuluh") { cur += 10; any = true; continue; }
    if (w === "sebelas") { cur += 11; any = true; continue; }
    if (w === "seratus") { cur += 100; any = true; continue; }
    if (w === "seribu") { total += 1000; any = true; continue; }
    if (w === "sejuta") { total += 1e6; any = true; continue; }
    if (w === "belas" && any) { cur = (cur % 10) + 10 + (cur - (cur % 10)); continue; }
    if (w === "puluh" && any) { const u = cur % 10; cur = cur - u + u * 10; continue; }
    if (w === "ratus" && any) { const u = cur % 10; cur = cur - u + u * 100; continue; }
    if ((w === "ribu" || w === "juta" || w === "miliar") && any) { total = (total + (cur || 1)) * { ribu: 1e3, juta: 1e6, miliar: 1e9 }[w]; cur = 0; continue; }
    flush();
  }
  flush();
  return out;
};
// Q2: a tebak's answer must never be computable from what was already said (owner: "giving both ages, then asking how
// many times older is banned"). segments in spoken order; the tebak line contains "tebak", its reveal follows it.
const COMPARE_Q = /\b(berapa kali|kali lipat|lebih (tua|muda|besar|kecil|banyak|sedikit|tinggi|lama|jauh|dalam|luas)|selisih|beda(nya)?|bedanya|sisa(nya)?|total(nya)?|jumlah(nya)?)\b/i;
export const faktaTebakComputable = (segments = []) => {
  const p = [];
  segments.forEach((s, i) => {
    if (!/\btebak\b/i.test(s.say ?? "")) return;
    const rev = segments.slice(i + 1).find((x) => x.reveal);
    if (!rev) return;
    const before = segments.slice(0, i).flatMap((x) => idNumbers(x.say));
    const ans = idNumbers(rev.say);
    const q = s.say ?? "";
    const near = (a, b) => Math.abs(a - b) <= Math.max(0.15 * Math.abs(b), 0.5);
    let computable = false;
    for (const a of before) for (const b of before) {
      if (a === b) continue;
      const cands = [a / b, a - b, a + b];
      const lo = Math.min(...ans), hi = Math.max(...ans);
      if (ans.length && cands.some((c) => ans.some((v) => near(v, c)) || (ans.length > 1 && c >= lo - 0.5 && c <= hi + 0.5))) computable = true;
    }
    if (computable) p.push(`tebak "${s.id}": its answer (${ans.join("-")}) can be computed from numbers already said (${before.join(", ")}): ask about something the viewer cannot work out; the reveal must be a new WOW fact (Q2)`);
    else if (COMPARE_Q.test(q) && before.length >= 2) p.push(`tebak "${s.id}" asks for a comparison ("${q.match(COMPARE_Q)[0]}") after ${before.length} numbers were already said: the answer is computable, not a surprise (Q2)`);
  });
  return p;
};
// Q1: the opening reaction is one quick word ("Hah?!") flowing straight into the hook in the same line; never drawn out.
export const faktaOpeningProblems = (segments = []) => {
  const say = String(segments[0]?.say ?? "").trim();
  const m = say.match(/^([^?!.,…]+?)\s*([?!.,…]+)\s*(.*)$/s);
  if (!m) return [];
  const [, head, punct, rest] = m;
  const words = head.trim().split(/\s+/);
  const isReaction = words.length <= 4 && /[?!.…]/.test(punct) && /^(hah|hah+|wah|wa+h|eh|loh|lho|weh|wih|wow|astaga|waduh|gila|serius|ha+h|heh|lah)\b/i.test(head.trim());
  if (!isReaction) return [];
  const p = [];
  if (words.length > 1) p.push(`opening reaction "${head.trim()}${punct}" is ${words.length} words: one quick word ("Hah?!"), then straight into the hook (Q1)`);
  else if (/([a-z])\1\1/i.test(head) || /\.\.|…/.test(punct)) p.push(`opening reaction "${head.trim()}${punct}" is drawn out: a quick "Hah?!" (0.3-0.5 s), no stretched letters or "..." (Q1)`);
  else if (!rest.trim()) p.push(`opening reaction "${head.trim()}${punct}" stands alone on its line: put the hook right after it in the same line (Q1)`);
  return p;
};
// Q1 on the real voice (captions = whisper words in ms): a reaction word lasts at most 0.6 s and the hook starts within 0.3 s
export const faktaOpeningTiming = (words = []) => {
  const [a, b] = words;
  if (!a || !/^(hah+|wah+|eh|loh|lho|weh|wih|wow|heh|lah|ha+h)[?!.,]*$/i.test(String(a.text).trim())) return [];
  const p = [];
  const d = (a.endMs - a.startMs) / 1000;
  if (d > 0.6) p.push(`opening reaction "${a.text.trim()}" lasts ${d.toFixed(2)} s (max 0.6 s, aim 0.3-0.5 s) (Q1)`);
  if (b && (b.startMs - a.endMs) / 1000 > 0.3) p.push(`${((b.startMs - a.endMs) / 1000).toFixed(2)} s of pause after the opening reaction (max 0.3 s: straight into the hook) (Q1)`);
  return p;
};
// Q5 layout grid (STYLE_GUIDE.md): text overlays sit on fixed rows, centred (x = 540) or as a symmetric pair on the
// same row (x1 + x2 = 1080, shown at the same time); the picture band in between (y 600-1120) belongs to the subject.
// Rows: top label/headline zone y 140-600, lower pill/stamp row y 1120-1320; nothing below 1536. MapLabel and pins
// follow their map point and are exempt.
export const GRID = { top: [140, 600], lower: [1120, 1320], centre: 540, pairTol: 24, centreTol: 12 };
export const faktaLayoutProblems = (overlays = []) => {
  const p = [];
  const placed = overlays.filter((o) => /^(Pill|Stamp|Headline|Counter|Chip)$/.test(o.name) && Number.isFinite(o.props?.x) && Number.isFinite(o.props?.y));
  for (const o of placed) {
    const { x, y, from, to } = o.props;
    const label = `${o.name} "${String(o.text ?? "").trim().slice(0, 24)}" at (${Math.round(x)}, ${Math.round(y)})`;
    const inRow = (y >= GRID.top[0] && y <= GRID.top[1]) || (y >= GRID.lower[0] && y <= GRID.lower[1]);
    if (!inRow) { p.push(`${label} is off the grid rows (top y ${GRID.top.join("-")}, lower y ${GRID.lower.join("-")}; the band between is the subject's, below 1536 the app UI's) (Q5)`); continue; }
    if (Math.abs(x - GRID.centre) <= GRID.centreTol) continue;
    const twin = placed.find((q) => q !== o && Math.abs(q.props.y - y) <= 40 && Math.abs(q.props.x + x - 2 * GRID.centre) <= GRID.pairTol && q.props.from < to && from < q.props.to);
    if (!twin) p.push(`${label} is neither centred (x = ${GRID.centre}) nor half of a symmetric pair on its row (Q5)`);
  }
  return p;
};
// Q8 the scored gate (result.json checks.gate, written by Claude after looking at every key frame of the final MP4):
//   { pass, rebuilds, frames: [{ t, kind: hook|wow|tebak|reveal|ending|every3s, scores: { prop, background, layout,
//     polish, words } (1-5), note }] }. machine = the workflow's own frame measurements (ci/frame-gate.mjs) [{ t, problems }].
export const GATE_ITEMS = ["prop", "background", "layout", "polish", "words"];
export const GATE_MIN = 4;
export const GATE_MAX_REBUILDS = 2;
export const gateProblems = (gate, seconds, machine = []) => {
  const p = [];
  if (!gate || typeof gate !== "object") return ['result.json has no "gate" check (quality gate Q8: score every key frame 1-5 on prop, background, layout, polish, words)'];
  if (gate.pass !== true) p.push(`"gate" check did not pass (${String(gate.detail ?? "").slice(0, 120)})`);
  const frames = Array.isArray(gate.frames) ? [...gate.frames].sort((a, b) => a.t - b.t) : [];
  for (const k of ["hook", "reveal", "ending"]) if (!frames.some((x) => x.kind === k)) p.push(`gate: no "${k}" key frame scored`);
  for (const x of frames) {
    const missing = GATE_ITEMS.filter((i) => !Number.isFinite(x.scores?.[i]));
    if (missing.length) { p.push(`gate: frame at ${x.t} s has no score for ${missing.join(", ")}`); continue; }
    const low = GATE_ITEMS.filter((i) => x.scores[i] < GATE_MIN);
    if (low.length) p.push(`gate: frame at ${x.t} s (${x.kind}) scores below ${GATE_MIN} on ${low.map((i) => `${i} ${x.scores[i]}`).join(", ")}: rebuild that shot`);
  }
  const ts = [0, ...frames.map((x) => x.t), seconds];
  for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 3.6) { p.push(`gate: a ${(ts[i] - ts[i - 1]).toFixed(1)} s gap without a scored frame (${ts[i - 1]}-${ts[i]} s; one every ~3 s)`); break; }
  if (!Number.isFinite(gate.rebuilds)) p.push("gate: no rebuilds count");
  for (const m of machine) if (m.problems?.length) p.push(`gate (measured): frame at ${m.t} s: ${m.problems.join("; ")}`);
  return p;
};
// owner 9 Dec 2026 (Ep033 redo): "the current version stays queued as the fallback if the redo isn't ready by 16:00 WIB"
// (2 h before its 18:00 slot). A redo delivered later than 2 h before the publish time would swap the queue rows while
// the upload is about to happen, so ci/deliver.mjs keeps the queued version and only logs the redo.
export const REDO_CUTOFF_H = 2;
export const redoTooLate = ({ publishAt, now = new Date() }) => {
  const p = Date.parse(publishAt ?? "");
  return Number.isFinite(p) && now.getTime() > p - REDO_CUTOFF_H * 3600000;
};
// owner 9 Dec 2026: compilations pass the quality gate too. Every source clip is measured (ci/frame-gate.mjs, a frame
// every 3 s); a FaktaMantra clip with a failing frame is left out. Country Flux: reported only until the machine
// thresholds are calibrated on its style (they were set on FaktaMantra frames).
export const compilationClipGate = ({ channel, frames = [] }) => {
  const failing = frames.filter((f) => f.problems?.length).length;
  return { keep: channel === "fakta" ? failing === 0 : true, failing };
};
// owner 9 Dec 2026 (after the quality gate made a stopped video more likely; FaktaMantra had no stock and no emergency
// episode): once voice B's split fix is proven on real audio (ci/stock/voice-b.json), voice B's spare quota builds 1-2
// evergreen EMERGENCY episodes first (before stock rounds and the weekly compilation). Only while PomProds is paused.
export const FAKTA_EMERGENCY_TARGET = 2;
// owner 10 Dec 2026: with voice B off (FAKTA_VOICE_B), or B short, the emergency episode uses voice A when A still has
// an episode's worth left after the daily (A resets 15:00 WIB, before the next daily run).
export const faktaEmergencyRound = ({ emergency = 0, voiceBProven = false, left38 = 0, left31 = 0, voiceB = "on", test = false, whatifPaused = false, need = FAKTA_NEED }) => {
  if (test) return { make: false, why: "test run" };
  if (emergency >= FAKTA_EMERGENCY_TARGET) return { make: false, why: `${emergency} emergency episodes (target ${FAKTA_EMERGENCY_TARGET})` };
  const b = voiceB !== "on" ? "voice B is off (FAKTA_VOICE_B)" : !voiceBProven ? "voice B's split fix is not proven yet (ci/stock/voice-b.json)"
    : !whatifPaused ? "3.8 belongs to PomProds (not paused)" : left38 < need ? `voice B has only ${left38} requests left (needs ${need})` : "";
  if (!b) return { make: true, voice: "B", why: `${emergency} of ${FAKTA_EMERGENCY_TARGET} emergency episodes; voice B has ${left38} left` };
  if (left31 >= need) return { make: true, voice: "A", why: `${emergency} of ${FAKTA_EMERGENCY_TARGET} emergency episodes; ${b}, so voice A (${left31} left)` };
  return { make: false, why: `${b}; voice A has only ${left31} left (needs ${need})` };
};
// P-1209-b (owner 9 Dec 2026, subscribers): Uploads column U "Subs per 1,000 views" = Tracking "Subscribers gained" /
// "Views at 48h" x 1000 (both from the same 36 h Analytics window). Only empty U cells of live rows are filled; a row
// with no numbers yet stays empty. Returns [range, value] pairs (row numbers are 1-based sheet rows).
export const SUBS1K_HEADER = "Subs per 1,000 views";
export const subsPer1kCells = (tracking, uploads, sheetNames) => {
  const num = (v) => {
    const n = Number(String(v ?? "").replace(/[,%\s]/g, ""));
    return String(v ?? "").trim() === "" || Number.isNaN(n) ? null : n;
  };
  const t = new Map();
  for (const r of tracking.slice(1)) if (r[3] === "YouTube" && sheetNames[r[1]]) t.set(`${r[1]}|${r[2]}`, { views: num(r[4]), subs: num(r[7]) });
  const out = [];
  uploads.forEach((r, i) => {
    if (i === 0 || !r[0] || !r[1] || /^removed/i.test(r[9] ?? "") || String(r[20] ?? "").trim() !== "") return;
    const x = t.get(`${r[0]}|${r[1]}`);
    if (!x || x.subs === null || !x.views) return;
    out.push([`Uploads!U${i + 1}`, Math.round((x.subs / x.views) * 10000) / 10]);
  });
  return out;
};

// ---------- Growth layer (P-1209-b, owner 9 Dec 2026: subscribers, "gaspol menuju monetisasi") ----------
// State: ci/stock/growth.json { cta: {channel: off|ab|cta|none}, ctaSince: {channel: date}, pairs: {channel: off|on},
// seriesTitles: {channel: off|on} }. Everything starts "off"; a session switches a part on after its test passed.
export const CTA_LINES = {
  // spoken (in the video's own voice) + on screen; ~1-1.5 s (Fakta's Indonesian line up to 2 s), after the payoff, before the loop fade
  countryballs: { cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" }, part2: { say: "Follow for part 2!", show: "PART 2 IS NEXT" } },
  fakta: { cta: { say: "Follow biar gak ketinggalan!", show: "FAKTA BARU TIAP HARI" }, part2: { say: "Part 2 besok, follow ya!", show: "PART 2 BESOK!" } },
};
export const CTA_MAX_SECONDS = { countryballs: 1.5, fakta: 2.0 };
// Cliffhanger pairs: about one pair per channel per week. Part 1 on the first number of each window (Country Flux makes
// 2 a day: a 14-episode window; FaktaMantra 1 a day: 7) where neither part falls on a reserved slot (Country Flux timely
// round: numbers divisible by 5; FaktaMantra old-format control: number % 8 is 0 or 5, ci/fakta-format.mjs).
export const PAIR_WINDOWS = { countryballs: { every: 14, offset: 1 }, fakta: { every: 7, offset: 3 } };
const pairReserved = (channel, n) => (channel === "countryballs" ? n % 5 === 0 : channel === "fakta" ? [0, 5].includes(n % 8) : true);
export const pairPart = ({ channel, n }) => {
  const w = PAIR_WINDOWS[channel];
  if (!w || !Number.isInteger(n)) return 0;
  const base = n - ((((n - w.offset) % w.every) + w.every) % w.every);
  for (let s = base; s < base + w.every - 1; s++) if (!pairReserved(channel, s) && !pairReserved(channel, s + 1)) return n === s ? 1 : n === s + 1 ? 2 : 0;
  return 0;
};
// The end-CTA arm of one episode. A/B: even episode numbers get the CTA, odd ones none (balanced over formats, slots and
// voices; the A/B decision uses what the video really has, see ctaDecision). A pair's Part 1 always gets the "part 2" CTA
// and is left out of the A/B comparison; Part 2 follows the normal arm.
export const ctaArm = ({ channel, n, mode = "off", pairs = "off" }) => {
  if (pairs === "on" && pairPart({ channel, n }) === 1) return "part2";
  if (mode === "ab") return n % 2 === 0 ? "cta" : "none";
  if (mode === "cta") return "cta";
  return "none";
};
export const SHORTS_SERIES = {
  countryballs: { classic: "Flag Family", twins: "Flag Twins" },
  fakta: { "vs dunia": "Indonesia vs Dunia", sejarah: "Sejarah yang Gak Diajarin", horor: "Misteri Nusantara", mitos: "Misteri Nusantara" },
};
// Series tag at the END of the title (the hook stays first): "<title> | Flag Family #34". YouTube allows 100 characters.
export const seriesTitle = (title, series, n) => {
  if (!series || !Number.isInteger(n)) return title;
  const tag = ` | ${series} #${n}`;
  return title.length + tag.length <= 100 ? `${title}${tag}` : title;
};
// The A/B decision (weekly review, after 2 weeks): pooled subscribers per 1,000 views (views at 48 h) of the videos that
// really had the CTA vs those that had none, posted since the test started. Needs 14 days and 6 videos with numbers in
// each arm. The CTA wins only with more subscribers per 1,000 views AND median views not more than 15% lower (owner
// priority: experiments are kept only if views do not drop). A tie keeps the simpler video (no CTA).
export const CTA_MIN_DAYS = 14;
export const CTA_MIN_PER_ARM = 6;
export const ctaDecision = ({ records, since, today }) => {
  const days = (Date.parse(today) - Date.parse(since)) / 86400000;
  const arm = (a) => records.filter((r) => r.posted >= since && r.cta === a && r.views48h > 0 && r.subs !== null && r.subs !== undefined);
  const stat = (rs) => {
    const views = rs.reduce((s, r) => s + r.views48h, 0);
    const subs = rs.reduce((s, r) => s + r.subs, 0);
    const v = rs.map((r) => r.views48h).sort((a, b) => a - b);
    const median = v.length ? (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2) : 0;
    return { videos: rs.length, views, subs, per1k: views ? Math.round((subs / views) * 10000) / 10 : 0, medianViews: median };
  };
  const yes = stat(arm(true));
  const no = stat(arm(false));
  const numbers = { cta: yes, none: no, days: Math.floor(days) };
  if (!(days >= CTA_MIN_DAYS)) return { decided: false, why: `${Math.floor(days)} of ${CTA_MIN_DAYS} days`, numbers };
  if (yes.videos < CTA_MIN_PER_ARM || no.videos < CTA_MIN_PER_ARM) return { decided: false, why: `videos with numbers: CTA ${yes.videos}, none ${no.videos} (need ${CTA_MIN_PER_ARM} each)`, numbers };
  const viewsOk = yes.medianViews >= no.medianViews * 0.85;
  const winner = yes.per1k > no.per1k && viewsOk ? "cta" : "none";
  const why = winner === "cta" ? `CTA ${yes.per1k} vs ${no.per1k} subs per 1,000 views, median views ${yes.medianViews} vs ${no.medianViews}` : !viewsOk && yes.per1k > no.per1k ? `CTA converts better (${yes.per1k} vs ${no.per1k}) but median views drop ${Math.round((1 - yes.medianViews / no.medianViews) * 100)}% (limit 15%)` : `no CTA ${no.per1k} vs CTA ${yes.per1k} subs per 1,000 views`;
  return { decided: true, winner, why, numbers };
};

// ---------- Series playlists (P-1209-b item 4, owner 9 Dec 2026) ----------
// Each Short goes into the playlist(s) of its series/category, worked out from the Uploads "Topic" and "Title" cells.
// A playlist is only created once it has a video. Compilations (long-form) go by their title prefix
// (COMPILATION_SERIES). `say` is the description line ("▶ <say>: <playlist link>").
export const PLAYLISTS = {
  countryballs: {
    family: { title: "Flag Family 🏳️ Guess the Flag", say: "All Flag Family episodes" },
    twins: { title: "Flag Twins 👯 Spot the Twin", say: "All Flag Twins episodes" },
    compilations: { title: "Flag Family Compilations (long videos)", say: "Flag Family compilations" },
  },
  fakta: {
    vsdunia: { title: "Indonesia vs Dunia", say: "Semua episode Indonesia vs Dunia" },
    sejarah: { title: "Sejarah yang Gak Diajarin", say: "Semua episode Sejarah yang Gak Diajarin" },
    misteri: { title: "Misteri Nusantara (legenda & horor)", say: "Semua episode Misteri Nusantara" },
    kenapa: { title: "Kenapa? Jawabannya Bikin Kaget", say: "Semua episode Kenapa?" },
    alam: { title: "Fakta Alam & Rekor Indonesia", say: "Semua Fakta Alam & Rekor Indonesia" },
    compilations: { title: "Kompilasi FaktaMantra (video panjang)", say: "Kompilasi FaktaMantra" },
  },
};
const VS_WORLD = /\bvs\.?\b|\bdunia\b|lebih (?:lebar|luas|tua|besar|kecil|panjang|tinggi) dari|monako|polandia|singapura|amerika|turki|belanda|inggris|australia|jepang|afrika/i;
export const playlistKeysFor = ({ channel, topic = "", title = "" }) => {
  const t = `${topic} ${title}`;
  if (channel === "countryballs") {
    if (/^compilation\b/i.test(topic) || /^Flag Family #\d+/.test(title)) return ["compilations"];
    if (/twins?\b/i.test(topic) || /spot the twin/i.test(title)) return ["twins"];
    if (/^(Reverse quiz:\s*)?[A-Z]{2}→[A-Z]{2}/.test(topic.trim())) return ["family"];
    return [];
  }
  if (channel === "fakta") {
    if (/^Kompilasi FaktaMantra #\d+/.test(title)) return ["compilations"];
    const cat = (/\(([^)]*)\)\s*$/.exec(topic)?.[1] ?? "").toLowerCase();
    const keys = [];
    if (/horor|mitos|legenda|kasus|misteri/.test(cat)) keys.push("misteri");
    if (/history|sejarah/.test(cat)) keys.push("sejarah");
    if (/vs dunia/.test(cat) || VS_WORLD.test(t)) keys.push("vsdunia");
    if (/kenapa/.test(cat) || /^kenapa\b/i.test(topic)) keys.push("kenapa");
    if (!keys.length && /geography|animals|records|science|food|language|timely|alam/.test(cat)) keys.push("alam");
    return [...new Set(keys)];
  }
  return [];
};
// The description line that points to the video's first series playlist (ids in ci/stock/playlists.json); "" if none yet.
export const playlistLine = ({ channel, topic, title }, ids = {}) => {
  const key = playlistKeysFor({ channel, topic, title }).find((k) => ids[k]);
  return key ? `▶ ${PLAYLISTS[channel][key].say}: https://www.youtube.com/playlist?list=${ids[key]}` : "";
};
// Channel pages (P-1209-b item 4): the About text with a clear promise and the upload schedule, and the series
// playlists shown as sections (after "popular uploads"). `node ci/youtube.mjs channel-page apply` sets them.
export const CHANNEL_PAGE = {
  countryballs: {
    description: "A new flag family every day. 🏳️\n\nTwo flags have a kid: can you guess which flag it is? Country Flux turns the world's flags into one big family, with twins, rivals and running jokes.\n\n🕢 Two new Shorts every day, morning and evening (Jakarta time).\n📺 Every Saturday: the week's best in one long video (Flag Family compilations).\n\nSubscribe so you never miss the next flag family.",
    sections: ["family", "twins", "compilations"],
  },
  fakta: {
    description: "Fakta Indonesia yang bikin kaget, tiap hari. 🇮🇩\n\nSejarah yang gak diajarin di sekolah, Indonesia vs dunia, misteri Nusantara dan jawaban dari \"kenapa?\" yang bikin melongo. Semua dicek dari sumbernya.\n\n🕕 Video baru tiap hari, sore menjelang malam (WIB).\n📺 Kompilasi fakta terbaik dalam satu video panjang, di playlist Kompilasi.\n\nSubscribe biar gak ketinggalan fakta besok!",
    sections: ["vsdunia", "sejarah", "kenapa", "alam", "misteri", "compilations"],
  },
};
// Reels (P-1209-b item 6): every Instagram/Facebook caption says the series continues daily on YouTube, by handle
// (plain text, no link), on its own line just before "Voiceover: AI". Added once.
export const YT_HANDLE_LINE = {
  countryballs: "A new flag family every day on YouTube: @countryflux",
  fakta: "Lanjut tiap hari di YouTube: @faktamantra",
};
export const withYouTubeLine = (text, channel) => {
  const line = YT_HANDLE_LINE[channel];
  const t = String(text ?? "");
  if (!line || t.includes(line)) return t;
  return /\nVoiceover: AI/.test(t) ? t.replace(/\n(\n?)Voiceover: AI/, `\n${line}\n$1Voiceover: AI`) : `${t}\n\n${line}`;
};
// Fakta end CTA (P-1209-b item 1): the optional `part: "cta"` line (id "follow") of a script given the CTA by
// `node ci/grow.mjs plan`: one line, the very last, after the question, at most 5 words (~1.5-2 s).
export const ctaLineProblems = (segs) => {
  const out = [];
  const i = segs.findIndex((s) => s.part === "cta");
  if (i < 0) return out;
  if (segs.filter((s) => s.part === "cta").length > 1) out.push("more than one cta line");
  if (i !== segs.length - 1) out.push(`the cta line (${segs[i].id}) must be the last line`);
  if (!segs.slice(0, i).some((s) => s.part === "question")) out.push("the cta line must come after the question line");
  if (String(segs[i].say ?? "").trim().split(/\s+/).length > 5) out.push(`the cta line has more than 5 words ("${segs[i].say}")`);
  return out;
};
// The A/B record (P-1209-b): does this episode really have the end CTA? From its own data/script file; null = unknown.
export const hasEndCta = (channel, text) => {
  if (!text) return null;
  if (channel === "countryballs") return /(^|[,{])\s*cta\s*:\s*\{/m.test(text);
  if (channel === "fakta") return /part:\s*"cta"/.test(text);
  return null;
};

// Country Flux title spoiler (P-1209-c, 9 Dec 2026): from 16 Nov titles started carrying the answer's flag emoji
// ("Russia's kid SWAPPED BLUE FOR GREEN 🇧🇬 Guess the flag"); the best titles (Ep001-010) used an object emoji. A quiz
// title ("Guess ...", "Spot ...", "Which ...") with a flag emoji gives the answer away. Returns "" or the problem.
export const titleSpoiler = (title) => {
  const flags = [...String(title ?? "").matchAll(/([\u{1F1E6}-\u{1F1FF}]{2})/gu)].map((m) =>
    [...m[1]].map((c) => String.fromCharCode(c.codePointAt(0) - 0x1f1e6 + 65)).join(""));
  if (!flags.length || !/\b(guess|spot|which|who)\b/i.test(String(title))) return "";
  return `quiz title carries a flag emoji (${flags.join(", ")}), which often names the answer: use an object emoji instead (shared/FLAG_PAIR_BANK.md)`;
};

// ---------- FaktaMantra Facebook fact posts (P-1209-c item 2, owner 9 Dec 2026) ----------
// Money path for FaktaMantra = Facebook Content Monetization (invite-only; pays for Reels, photos and text posts;
// original content only, templated or reposted content is demonetized). Besides the Reels, 1-2 photo posts a day:
// a frame of one of our own published episodes + a caption made from that episode's own script lines (so every
// caption is different: its own hook, facts, question and answer). Pure functions; the CLI is ci/fb-posts.mjs.
// Reads the SEGMENTS of a fakta-video/src/episodes/epNNN-script.ts (old and new formats): [{ id, part, say, reveal }]
export const faktaSegments = (ts) => {
  const block = /export const SEGMENTS\s*=\s*\[([\s\S]*?)\]\s*as const/.exec(String(ts ?? ""))?.[1] ?? "";
  return [...block.matchAll(/\{\s*id:\s*"([^"]+)"([^\n]*?)say:\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => ({
    id: m[1],
    part: /part:\s*"([^"]+)"/.exec(m[2])?.[1] ?? "",
    reveal: /reveal:\s*true/.test(m[2]),
    say: m[3].replace(/\\"/g, '"').trim(),
  }));
};
const CALL = /komentar|follow|subscribe|ikuti|langganan/i;
// Scripts spell numbers out for the voice ("seribu sembilan ratus empat puluh lima"); a post shows digits ("1945").
// One word under 10 stays a word ("dua kali"); "dua koma lima" -> "2,5"; 10,000 and up get dots ("4.800" stays 4800).
const NUM_UNIT = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
const NUM_WORD = /^(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|juta|miliar)$/i;
export const digitsOf = (text) => {
  const toks = String(text ?? "").split(/(\s+)/); // words at even positions, spaces at odd
  const out = [];
  for (let i = 0; i < toks.length; ) {
    const m0 = /^([A-Za-z]+)(.*)$/s.exec(toks[i]);
    if (!m0 || !NUM_WORD.test(m0[1])) { out.push(toks[i]); i++; continue; }
    let total = 0, cur = 0, pend = 0, n = 0, j = i, tail = "";
    for (; j < toks.length; j += 2) {
      const m = /^([A-Za-z]+)(.*)$/s.exec(toks[j]);
      if (!m || !NUM_WORD.test(m[1])) break;
      const w = m[1].toLowerCase();
      if (w in NUM_UNIT) { if (pend) break; pend = NUM_UNIT[w]; }
      else if (w === "nol") { if (pend) break; pend = 0; }
      else if (w === "sepuluh") cur += 10;
      else if (w === "sebelas") cur += 11;
      else if (w === "belas") { cur += pend + 10; pend = 0; }
      else if (w === "puluh") { cur += pend * 10; pend = 0; }
      else if (w === "seratus") cur += 100;
      else if (w === "ratus") { cur += pend * 100; pend = 0; }
      else if (w === "seribu") total += 1000;
      else if (w === "ribu") { total += (cur + pend || 1) * 1000; cur = pend = 0; }
      else if (w === "juta") { total = (total + cur + pend || 1) * 1e6; cur = pend = 0; }
      else if (w === "miliar") { total = (total + cur + pend || 1) * 1e9; cur = pend = 0; }
      n++;
      tail = m[2];
      if (tail) { j += 2; break; } // punctuation ("lima," "tiga.") ends the number
    }
    const value = total + cur + pend;
    if (n === 1 && value < 10 && (tail || !/^koma$/i.test(toks[j] ?? ""))) { out.push(toks[i]); i++; continue; }
    let s = value >= 1e9 && value % 1e9 === 0 ? `${value / 1e9} miliar` : value >= 1e6 && value % 1e6 === 0 ? `${value / 1e6} juta` : value >= 10000 ? value.toLocaleString("de-DE") : String(value);
    // "dua koma lima" -> "2,5"
    if (!tail && /^koma$/i.test(toks[j] ?? "")) {
      let k = j + 2, dec = "";
      for (; k < toks.length; k += 2) {
        const m = /^([A-Za-z]+)(.*)$/s.exec(toks[k]);
        if (!m || !(m[1].toLowerCase() in NUM_UNIT || m[1].toLowerCase() === "nol")) break;
        dec += m[1].toLowerCase() === "nol" ? "0" : NUM_UNIT[m[1].toLowerCase()];
        tail = m[2];
        if (tail) { k += 2; break; }
      }
      if (dec) { s += `,${dec}`; j = k; }
    }
    out.push(s + tail);
    i = Math.min(j - 1, toks.length); // j is the next word; j - 1 the space before it, pushed by the loop
  }
  return out.join("");
};
const DATED = /\b(nanti|besok|lusa|malam ini|minggu ini|bulan ini|pekan ini|minggu depan|bulan depan)\b/i;
const words = (s) => s.split(/\s+/).filter(Boolean).length;
// { caption, frame: segment id for the picture, quiz } or null when the script is too thin for a post.
// n (episode number) picks the wording of the ask, so consecutive posts never read alike.
export const factPost = (segs, n = 0) => {
  if (!Array.isArray(segs) || segs.length < 4) return null;
  if (segs.some((s) => DATED.test(s.say))) return null; // a timely episode ("malam tiga belas Desember nanti") goes stale
  segs = segs.map((s) => ({ ...s, say: digitsOf(s.say.replace(/,?\s+lho\b/gi, "")) })); // OWNER_RULES F9: no "lho"
  const hook = segs[0];
  const tebak = segs.find((s) => s.id === "tebak" || (s.part === "twist" && !s.reveal && /\?/.test(s.say)));
  const reveal = tebak ? segs.find((s, i) => i > segs.indexOf(tebak) && (s.reveal || s.id === "reveal")) : null;
  const quiz = Boolean(tebak && reveal);
  const stop = quiz ? segs.indexOf(tebak) : segs.length;
  const body = segs.slice(1, stop).filter((s) => !["question", "cta"].includes(s.part) && !CALL.test(s.say) && words(s.say) > 3).slice(0, 4).map((s) => s.say);
  if (body.length < 1) return null;
  const own = [...segs].reverse().find((s) => (s.part === "question" || s.id === "question") && /\?/.test(s.say) && !CALL.test(s.say));
  const asks = quiz
    ? ["Tulis tebakanmu di komentar 👇", "Tebakanmu berapa? Jawab di komentar dulu, baru intip jawabannya 👇", "Coba jawab dulu di komentar, jangan langsung lihat ke bawah 👇"]
    : ["Kamu sudah tahu ini? Tulis di komentar 👇", "Menurutmu gimana? Tulis di komentar 👇", "Siapa yang baru tahu? Angkat tangan di komentar 👇"];
  const ask = asks[Math.abs(n) % asks.length];
  const parts = [hook.say, body.join(" ")];
  if (quiz) parts.push(`${tebak.say}\n${CALL.test(tebak.say) ? "Jangan intip jawabannya dulu 👇" : ask}`, `.\n.\n.\nJawabannya: ${reveal.say}`);
  else parts.push(own ? `${own.say}\n${ask}` : ask);
  parts.push("#faktaunik #indonesia");
  return { caption: parts.join("\n\n"), frame: quiz ? tebak.id : (body.length > 1 ? segs[2].id : segs[1].id), quiz };
};
// Facebook "Stars" need 500 followers. history: [{ date: "YYYY-MM-DD", followers }] (one per day, any order).
// Returns { followers, perDay, eta: "YYYY-MM-DD" | "reached" | null } from the last 14 days' trend.
export const followerEta = (history, target = 500) => {
  const h = [...(history ?? [])].filter((x) => Number.isFinite(x?.followers)).sort((a, b) => a.date.localeCompare(b.date));
  if (!h.length) return { followers: null, perDay: null, eta: null };
  const last = h[h.length - 1];
  if (last.followers >= target) return { followers: last.followers, perDay: null, eta: "reached" };
  const from = h.filter((x) => (Date.parse(last.date) - Date.parse(x.date)) / 86400000 <= 14)[0];
  const days = (Date.parse(last.date) - Date.parse(from.date)) / 86400000;
  const perDay = days >= 3 ? (last.followers - from.followers) / days : null;
  const eta = perDay > 0 ? new Date(Date.parse(last.date) + Math.ceil((target - last.followers) / perDay) * 86400000).toISOString().slice(0, 10) : null;
  return { followers: last.followers, perDay: perDay === null ? null : Math.round(perDay * 10) / 10, eta };
};

// Facebook fact-post kick (9 Dec 2026: the 19:40 WIB fb-posts.yml schedule never fired; GitHub starts this repo's
// schedules hours late or not at all). The hourly health job starts the post run itself when one is due:
// posting on, 11:00-21:59 WIB, fewer than perDay posts today, the last post 4 h+ ago, no fb-posts run in the last
// 75 minutes (finished, running or queued). Returns { start, why }.
export const fbPostDue = ({ on, nowMs, posts = [], runs = [], perDay = 1 }) => {
  if (!on) return { start: false, why: "FB_FACT_POSTS is off" };
  const wib = new Date(nowMs + 7 * 3600000);
  const h = wib.getUTCHours();
  if (h < 11 || h >= 22) return { start: false, why: `outside 11:00-22:00 WIB (${h}:xx)` };
  const day = wib.toISOString().slice(0, 10);
  const real = posts.filter((p) => !p.test);
  const today = real.filter((p) => new Date(Date.parse(p.at) + 7 * 3600000).toISOString().slice(0, 10) === day).length;
  if (today >= perDay) return { start: false, why: `${today} of ${perDay} posted today` };
  const last = Math.max(0, ...real.map((p) => Date.parse(p.at)));
  if (nowMs - last < 4 * 3600000) return { start: false, why: "the last post is under 4 h old" };
  const recent = runs.find((r) => r.status !== "completed" || nowMs - Date.parse(r.created_at) < 75 * 60000);
  if (recent) return { start: false, why: `an fb-posts run is ${recent.status === "completed" ? "recent" : recent.status}` };
  return { start: true, why: `${today} of ${perDay} posted today, none running` };
};

// ---------- Facebook Reel content category test (owner 10 Dec 2026, test B) ----------
// cfg = repository variable META_FB_CATEGORY_TEST "channel:CATEGORY:count" (empty = off). The FaktaMantra Page category
// "Education" gave every Reel content category OTHER (0-17 plays); the working Pages' Reels have ENTERTAINMENT.
// Returns the category for this channel's next Facebook Reel while fewer than `count` real posts carry it, else null.
export const FB_REEL_CATEGORIES = ["BEAUTY_FASHION", "BUSINESS", "CARS_TRUCKS", "COMEDY", "CUTE_ANIMALS", "ENTERTAINMENT", "FAMILY", "FOOD_HEALTH", "HOME", "LIFESTYLE", "MUSIC", "NEWS", "POLITICS", "SCIENCE", "SPORTS", "TECHNOLOGY", "VIDEO_GAMING", "OTHER"];
export const fbReelCategory = ({ cfg = "", channel, platform, posts = [] }) => {
  const [ch, cat, n] = String(cfg).trim().split(":");
  if (platform !== "facebook" || ch !== channel || !FB_REEL_CATEGORIES.includes(cat) || !(Number(n) > 0)) return null;
  const done = posts.filter((p) => p.channel === channel && p.platform === "facebook" && !p.test && p.category === cat).length;
  return done < Number(n) ? cat : null;
};

// ---------- FaktaMantra fact post: real outcome (10 Dec 2026) ----------
// The 10 Dec "MISSED" alert was false: Ep014 was posted at 10:38 WIB, but the expectation only accepted an fb-posts
// run created after 11:00 WIB (a proxy). These read the record itself (ci/meta/fb-posts.json "posts").
const wibDay = (ms) => new Date(ms + 7 * 3600000).toISOString().slice(0, 10);
export const fbPostedOn = ({ posts = [], day }) => posts.some((p) => !p.test && Date.parse(p.at) && wibDay(Date.parse(p.at)) === day);
// the standing daily check (doctor): posts are on, it is 22:00 WIB or later (the kick's window ends at 22:00), and
// nothing was posted this WIB day
export const fbPostMissing = ({ on, nowMs, posts = [] }) =>
  Boolean(on) && new Date(nowMs + 7 * 3600000).getUTCHours() >= 22 && !fbPostedOn({ posts, day: wibDay(nowMs) });

// The door's options per command (ci/dispatch.mjs). 10 Dec 2026: `--dry-run` (the flag is --dry) was ignored and a real
// run started. Options that take a value consume the next argument; flags don't. Returns the unknown options.
const DOOR_VALUES = {
  episode: ["channel", "redo", "note", "brief", "deadline"],
  schedule: ["channel", "at", "until", "only-if-unfinished", "redo", "note", "brief", "deadline", "what", "action"],
  expect: ["what", "by", "type", "tag", "after", "workflow", "day", "name", "value", "channel", "episode", "publish-at", "owner"],
  var: [], list: [], drop: ["id"],
  fbposts: ["job", "episode"],
  reels: ["channel", "episode", "category-test"],
  compilation: ["channel"],
  review: [],
};
const DOOR_FLAGS = { episode: ["test", "force"], schedule: ["test", "live"], fbposts: ["live"], compilation: ["live"], review: ["test"] };
// 28 Dec 2026: the door's weekly review rerun (the 27 Dec review failed and nothing started it again). Problems that stop
// it: another review going, an episode or Reels run going (the review must not compete with them), a Claude limit.
export const reviewPreflight = ({ reviewBusy = 0, episodeBusy = 0, reelsBusy = 0, limit = null }) => [
  ...(reviewBusy ? [`${reviewBusy} weekly review run(s) going or waiting`] : []),
  ...(episodeBusy ? [`${episodeBusy} episode run(s) going or waiting`] : []),
  ...(reelsBusy ? [`${reelsBusy} Reels run(s) going or waiting`] : []),
  ...(limit ? [`the last run hit a Claude usage limit; not before ${limit.until ?? limit.resetAt}`] : []),
];
export const dispatchBadOptions = (cmd, args = []) => {
  const values = DOOR_VALUES[cmd] ?? [], flags = ["dry", ...(DOOR_FLAGS[cmd] ?? [])];
  const bad = [];
  for (let i = 0; i < args.length; i++) {
    const a = String(args[i]);
    if (!a.startsWith("--")) continue;
    const n = a.slice(2);
    if (values.includes(n)) i++;
    else if (!flags.includes(n)) bad.push(a);
  }
  return bad;
};

// 13 Dec 2026: adding a video to a playlist answered HTTP 409 alreadyExists (an earlier try had gone through) and the
// whole tracking run stopped. The video is in the playlist: that is the goal, so it counts as added.
export const playlistAddAlreadyDone = (status, reason) => status === 409 && /alreadyExists|duplicate/i.test(String(reason ?? ""));

// Three-way merge of ci/stock/held.json (21 Dec 2026): entries are keyed by channel+episode. Anything removed by either
// side (relative to base) stays removed; anything added by either side is kept; no duplicates.
export const mergeHeld = ({ base = [], upstream = [], mine = [] }) => {
  const key = (x) => `${x.channel}/${x.episode}`;
  const keys = (l) => new Set(l.map(key));
  const [b, u, m] = [keys(base), keys(upstream), keys(mine)];
  const out = [];
  const seen = new Set();
  for (const x of [...upstream, ...mine]) {
    const k = key(x);
    if (seen.has(k)) continue;
    if (b.has(k) && (!u.has(k) || !m.has(k))) continue;
    seen.add(k);
    out.push(x);
  }
  return out;
};

// Original long-form "Flag Family explained" (owner 28 Dec 2026, OWNER_RULES L1-L5; ci/longform.mjs). A 6-10 min 16:9
// Country Flux video: "talk" parts (voiced lines with scene-library visuals, like the compilation extras) and "rounds"
// parts (a Flag Family quiz rendered with the channel's own countryballs). Checked before anything is voiced.
export const LONGFORM_SEC = [360, 600];
export const LONGFORM_ROUNDS_SEC = 22;
export const longformEstimateSec = (script) =>
  (script.parts ?? []).reduce((a, p) => a + (p.type === "rounds" ? LONGFORM_ROUNDS_SEC : (p.sentences ?? []).reduce((b, s) => b + spokenWords(s.say) / WORDS_PER_SEC + 0.3, 0) + EXTRA_LEAD_TAIL), 0);
export const longformScriptProblems = ({ script, mapCodes = null }) => {
  const out = [];
  const title = String(script.title ?? "");
  if (!title || title.length > 100) out.push(`title must be 1-100 characters (is ${title.length})`);
  for (const t of [title, script.description, ...(script.footer ?? [])]) if (/[<>]/.test(String(t ?? ""))) out.push("YouTube refuses < and > in the title or description");
  const dn = new Intl.DisplayNames(["en"], { type: "region" });
  const texts = [title, script.description, script.thumbnail];
  for (const [pi, p] of (script.parts ?? []).entries()) {
    const where = `part ${pi + 1} "${p.chapter ?? ""}"`;
    if (!p.chapter) out.push(`${where}: no chapter title`);
    if (p.type === "rounds") {
      if (!/^lf\d{3}[a-z]$/.test(String(p.episode ?? ""))) out.push(`${where}: rounds need an episode id like lf001q`);
      continue;
    }
    if (p.type !== "talk") { out.push(`${where}: unknown type "${p.type}"`); continue; }
    if (!(p.sources ?? []).length) out.push(`${where}: no sources (every flag fact is checked against a source, L4)`);
    let last = "";
    for (const [i, s] of (p.sentences ?? []).entries()) {
      texts.push(s.say, ...(s.beats ?? []).map((b) => b.screen));
      const beats = s.beats ?? [];
      if (!beats.length) out.push(`${where} line ${i}: no visual`);
      const per = spokenWords(s.say) / WORDS_PER_SEC / Math.max(1, beats.length);
      if (per > 3.5) out.push(`${where} line ${i}: ${per.toFixed(1)} s per visual; a new visual every 2-3 s`);
      for (const b of beats) {
        if (!COMPILATION_LOOKS.includes(b.look)) out.push(`${where} line ${i}: unknown look "${b.look}"`);
        if (b.look === last) out.push(`${where} line ${i}: the same look "${b.look}" twice in a row`);
        last = b.look;
        if (String(b.screen ?? "").length > 22) out.push(`${where} line ${i}: screen text "${b.screen}" over 22 characters`);
        // lf002, 28 Dec 2026: "country ALA not in countries.json" stopped the render
        if (mapCodes) for (const c of b.highlight ?? []) if (!mapCodes.has(c)) out.push(`${where} line ${i}: the map cannot draw ${c} (not in fakta-video/src/data/countries.json)`);
      }
      const shown = new Set((s.flags ?? []).flatMap((f) => [f.iso2, f.as].filter(Boolean)));
      for (const code of flagNamesIn(s.say)) if (!shown.has(code)) out.push(`${where} line ${i}: names ${dn.of(code.toUpperCase())} but its flag is not on screen`);
    }
  }
  for (const t of texts) if (t && VIEWS_TALK.test(t)) out.push(`talks about views ("${String(t).slice(0, 60)}")`);
  const est = longformEstimateSec(script);
  if (est < LONGFORM_EST_MIN || est > LONGFORM_SEC[1]) out.push(`about ${(est / 60).toFixed(1)} min estimated (at least ${(LONGFORM_EST_MIN / 60).toFixed(1)}: the voice reads ~7% faster); a long-form episode is 6-10 min`);
  return out;
};
// 28 Dec 2026 (lf001 build): a track's silent tail (and lead-in) must not loop into the long-form: the part of the
// track to loop, from silencedetect's [{ start, end }] (seconds). Only silences touching the ends count.
export const musicLoopRange = (duration, silences = []) => {
  let from = 0;
  let to = duration;
  for (const s of silences) {
    if (s.start <= 0.05) from = Math.max(from, s.end);
    if (s.end >= duration - 0.05) to = Math.min(to, s.start);
  }
  return { from, to };
};
// Kokoro reads long-form scripts faster than the estimate (lf001: 355.8 s real against ~382 s estimated, 0.93x; lf002:
// 358.4 s against ~398 s, 0.90x), so
// the script check wants an estimate of at least 6 min / 0.93
export const LONGFORM_EST_MIN = 405;
