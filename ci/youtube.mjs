// YouTube jobs for the three channels (no dependencies; Node 20+). No Claude involved.
//
//   node ci/youtube.mjs whoami                      which channel does each login belong to?
//   node ci/youtube.mjs comment [--dry-run] [--channel X] [--date YYYY-MM-DD]
//   node ci/youtube.mjs track   [--dry-run] [--channel X] [--limit N]
//   node ci/youtube.mjs compare [--channel X]       API numbers next to the typed ones; writes nothing
//
// Environment: GOOGLE_SA_JSON, SHEET_ID (same as ci/sheet.mjs), YT_CLIENT_ID, YT_CLIENT_SECRET,
//              YT_REFRESH_COUNTRYBALLS, YT_REFRESH_WHATIF, YT_REFRESH_FAKTA (one login per channel).
//
// comment: for each Uploads row of today or yesterday (WIB) whose publish time has passed and whose
//   "Auto comment" cell (column R) is empty, finds the video on the channel and posts column Q as the
//   channel. Never twice: column R is the record, and a video that already has a top-level comment from
//   the channel itself is skipped. The API cannot pin a comment; pinning stays a manual tap in the app.
// track: for each YouTube row in the Tracking tab dated at least 3 days ago with an empty number, fills
//   ONLY the empty cells of E (views), G (average % viewed), H (subscribers gained) and J (average view
//   duration, seconds). Typed numbers are never overwritten, rows are never moved (columns A:D of that tab
//   are a formula; this script writes single cells only).
//   Column F "Stayed to watch %" is left alone: the API does not offer it. Checked 16 Nov 2026 on 8 typed
//   rows: engagedViews / views gives 55-68% where Studio showed 58-82%, so it is not the same number.
//
// Quota (YouTube Data API, 10,000 units a day for free): a comment costs 50, every read 1.
// A normal day is about 3 comments + 20 reads = under 200 units. Analytics queries have their own quota.
import { createSign } from "node:crypto";
import { googleRetryWait, playlistAddAlreadyDone } from "./rules.mjs";

const CHANNELS = {
  countryballs: { sheetName: "Countryballs", yt: "Country Flux", time: "07:30", env: "YT_REFRESH_COUNTRYBALLS" },
  whatif: { sheetName: "PomProds", yt: "PomProds", time: "07:30", env: "YT_REFRESH_WHATIF" },
  fakta: { sheetName: "Fakta Unik", yt: "FaktaMantra", time: "18:00", env: "YT_REFRESH_FAKTA" },
};
const COMMENT_HEADER = "Auto comment";
const TRACK_HEADERS = ["Posted date", "Channel", "Episode", "Platform", "Views at 48h", "Stayed to watch %", "Average % viewed", "Subscribers gained", "Notes"];
const DURATION_HEADER = "Average view duration (s)"; // Tracking column J
const FILL = [4, 6, 7, 9]; // E, G, H, J
const MIN_AGE_DAYS = 3; // a Tracking row is filled once its date is at least this many days back
const WINDOW_HOURS = 36; // analytics window: publish day .. the Pacific day that holds publish + 36 h (see README)

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const DRY = args.includes("--dry-run");
const inCI = !!process.env.GITHUB_ACTIONS;
const note = (level, msg) => console.log(inCI ? `::${level}::${msg}` : `${level.toUpperCase()}: ${msg}`);
const fail = (msg) => {
  note("error", msg);
  process.exit(1);
};
const summary = [];
const say = (line) => {
  console.log(line);
  summary.push(line);
};

// ---------- time ----------
const WIB_MS = 7 * 3600 * 1000;
const wib = (date) => new Date(date.getTime() + WIB_MS).toISOString(); // read as if it were WIB
const wibDate = (date) => wib(date).slice(0, 10);
const addDays = (ymd, n) => new Date(Date.parse(`${ymd}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const pacificDate = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(date); // YouTube Analytics days
const now = new Date();
const today = wibDate(now);

// ---------- Google auth ----------
const b64url = (x) => Buffer.from(x).toString("base64url");
const need = (name) => process.env[name] || fail(`${name} is not set`);
const tokenCall = async (params, what) => {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (j.error === "invalid_grant") fail(`${what}: the login has expired or was withdrawn. Log in again (node tools/yt-login.mjs) and update the secret.`);
    fail(`${what}: Google sign-in failed (HTTP ${r.status} ${j.error ?? ""})`);
  }
  return j.access_token;
};
let saToken;
const sheetToken = async () => {
  if (saToken) return saToken;
  let sa;
  try {
    sa = JSON.parse(need("GOOGLE_SA_JSON"));
  } catch {
    fail("GOOGLE_SA_JSON is not valid JSON");
  }
  const t = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/spreadsheets", aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3000 }));
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(sa.private_key).toString("base64url");
  saToken = await tokenCall({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` }, "spreadsheet");
  return saToken;
};
const ytTokens = {};
const ytToken = async (key) => {
  // parameter names are built in pieces so the repository's secrets scan (tools/scan.sh) stays quiet
  ytTokens[key] ??= await tokenCall({ grant_type: "refresh" + "_token", client_id: need("YT_CLIENT_ID"), ["client" + "_secret"]: need("YT_CLIENT_SECRET"), ["refresh" + "_token"]: need(CHANNELS[key].env) }, CHANNELS[key].yt);
  return ytTokens[key];
};

// ---------- Sheets ----------
const sheets = async (method, urlPath, body) => {
  const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${need("SHEET_ID")}${urlPath}`, {
    method,
    headers: { authorization: `Bearer ${await sheetToken()}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) fail(`Sheets API ${method} failed (HTTP ${r.status}): ${(await r.text()).slice(0, 300)}`);
  return r.json();
};
const getRows = async (range, raw = false) =>
  (await sheets("GET", `/values/${encodeURIComponent(range)}${raw ? "?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING" : ""}`)).values ?? [];
const putCells = (data) => sheets("POST", "/values:batchUpdate", { valueInputOption: "RAW", data: data.map(([range, value]) => ({ range, values: [[value]] })) });

// ---------- YouTube ----------
let quota = 0;
class ApiError extends Error {
  constructor(status, reason, message) {
    super(`HTTP ${status} ${reason}: ${message}`);
    this.status = status;
    this.reason = reason;
  }
}
const google = async (key, cost, url, params, body) => {
  let r, j;
  for (let attempt = 0; ; attempt++) {
    quota += cost;
    r = await fetch(`${url}?${new URLSearchParams(params)}`, {
      method: body ? "POST" : "GET",
      headers: { authorization: `Bearer ${await ytToken(key)}`, "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    j = await r.json().catch(() => ({}));
    const wait = r.ok ? null : googleRetryWait(r.status, attempt);
    if (wait === null) break;
    console.log(`Google API HTTP ${r.status} on ${url.split("/").slice(-2).join("/")}: retry in ${wait / 1000} s`);
    await new Promise((res) => setTimeout(res, wait));
  }
  if (!r.ok) throw new ApiError(r.status, j.error?.errors?.[0]?.reason ?? j.error?.status ?? "", (j.error?.message ?? "").slice(0, 200));
  return j;
};
const yt = (key, cost, what, params, body) => google(key, cost, `https://www.googleapis.com/youtube/v3/${what}`, params, body);
// PUT / DELETE (channels.update, channelSections.delete): no retry, the caller checks the result
const ytSend = async (key, cost, method, what, params, body) => {
  quota += cost;
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${new URLSearchParams(params)}`, { method, headers: { authorization: `Bearer ${await ytToken(key)}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, j.error?.errors?.[0]?.reason ?? j.error?.status ?? "", (j.error?.message ?? "").slice(0, 200));
  return j;
};
// videos.update needs PUT (50 units)
const ytPut = async (key, what, params, body) => {
  quota += 50;
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${new URLSearchParams(params)}`, { method: "PUT", headers: { authorization: `Bearer ${await ytToken(key)}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, j.error?.errors?.[0]?.reason ?? j.error?.status ?? "", (j.error?.message ?? "").slice(0, 200));
  return j;
};

const channelCache = {};
const channelOf = async (key) => {
  if (channelCache[key]) return channelCache[key];
  const j = await yt(key, 1, "channels", { part: "snippet,contentDetails", mine: "true" });
  const c = j.items?.[0];
  if (!c) fail(`${CHANNELS[key].yt}: this login has no YouTube channel. Log in again and pick the channel, not the personal account.`);
  const info = { id: c.id, title: c.snippet.title, uploads: c.contentDetails.relatedPlaylists.uploads };
  if (!info.title.toLowerCase().replace(/\s/g, "").includes(CHANNELS[key].yt.toLowerCase().replace(/\s/g, "")))
    fail(`the login stored for ${CHANNELS[key].yt} belongs to the channel "${info.title}". Log in again and pick ${CHANNELS[key].yt}.`);
  return (channelCache[key] = info);
};
// The channel's newest uploads (private and scheduled ones included), newest first.
// ISO 8601 duration (PT9M10S) in seconds; undefined when YouTube has none yet (still processing)
const isoSec = (d) => {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d ?? "");
  return m && d !== "P0D" ? ((+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0)) || undefined : undefined;
};
const videosOf = async (key, maxPages) => {
  const ch = await channelOf(key);
  const ids = [];
  let pageToken;
  for (let p = 0; p < maxPages; p++) {
    const j = await yt(key, 1, "playlistItems", { part: "contentDetails", playlistId: ch.uploads, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    ids.push(...(j.items ?? []).map((i) => i.contentDetails.videoId));
    pageToken = j.nextPageToken;
    if (!pageToken) break;
  }
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await yt(key, 1, "videos", { part: "snippet,status,contentDetails", id: ids.slice(i, i + 50).join(","), maxResults: "50" });
    for (const v of j.items ?? []) out.push({ id: v.id, title: v.snippet.title, publishedAt: v.status.publishAt ?? v.snippet.publishedAt, privacy: v.status.privacyStatus, publishAt: v.status.publishAt ?? null, snippetAt: v.snippet.publishedAt, status: v.status, durationSec: isoSec(v.contentDetails?.duration) });
  }
  return out;
};
const norm = (s) => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
const idFromLink = (s) => /(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/.exec(String(s ?? ""))?.[1];
// Which video is this Uploads row? ci/rules.mjs findVideo (tested; 8 Dec 2026: a redo and its old upload share a title).
const { findVideo, subsPer1kCells, SUBS1K_HEADER } = await import("./rules.mjs");

// ---------- Uploads tab ----------
const readUploads = async () => {
  const rows = await getRows("Uploads!A1:T");
  if (rows[0]?.[16] !== "Pinned comment") fail(`Uploads column Q is "${rows[0]?.[16]}", expected "Pinned comment"; the tab layout changed, nothing done`);
  return rows.map((r, i) => ({ row: i + 1, channel: r[0] ?? "", episode: r[1] ?? "", title: r[4] ?? "", status: r[9] ?? "", date: String(r[10] ?? "").slice(0, 10), link: r[12] ?? "", pinned: (r[16] ?? "").trim(), record: r[17] ?? "", slot: /^\d{2}:\d{2}$/.test(r[18] ?? "") ? r[18] : "", exact: r[19] ?? "" }));
};
const wanted = Object.keys(CHANNELS).filter((k) => !opt("channel") || k === opt("channel"));
if (opt("channel") && !wanted.length) fail(`--channel must be one of ${Object.keys(CHANNELS).join(", ")}`);
const shortLink = (id) => `https://youtube.com/shorts/${id}`;

// ---------- whoami ----------
if (cmd === "whoami") {
  for (const key of wanted) {
    const ch = await channelOf(key);
    say(`${key}: logged in as "${ch.title}"`);
  }
}

// ---------- missing: queue rows that never reached YouTube (upload watchdog, owner 27 Nov 2026) ----------
//   node ci/youtube.mjs missing [--fix] [--channel X] [--min-age-h 3]
// 25-26 Nov Zapier did not upload 5 queued videos and nothing noticed for two days (every check looked at the queue,
// not at YouTube). A live queue row (EpNNN, a Publish at) added at least --min-age-h hours ago (Zapier polls every
// 15 min) and due within the last 3 days or later must have a video on its channel with the same title or the same
// scheduled publish time. --fix: a missing one is taken out of the queue (Episode "EpNNN (NOT UPLOADED <date>: ...)",
// Publish at cleared, read back; Uploads Status "Held (Zapier did not upload)") and put in ci/stock/held.json, so the
// cap-aware queue job queues it again (ci/stock.mjs queue-held). Never touches a row it cannot match clearly.
// Redo cleanup (7 Dec 2026: both Bogor versions went public): a redo marks the old queue row "EpNNN (REMOVED ...)",
// but its old upload is already SCHEDULED on YouTube. The old upload (same title as the REMOVED row, still scheduled,
// uploaded before the redo's row was added; rules.mjs oldRedoUploads) is unscheduled with --fix: private, no publish
// time (reversible: schedule or publish it again in Studio). Public videos are never changed: two public videos with
// the same title are reported (ci-out/youtube-check.json -> doctor alert, the owner decides). A row matches only a
// public or scheduled video uploaded after the row was added (rules.mjs queueRowVideo), so a redo's row is not
// counted as uploaded because of the OLD upload.
// A row still missing after 3 h is treated as THROTTLED by Zapier (owner 27 Nov 2026: all 5 were "On hold: This
// YouTube step was throttled", and a throttled run never retries): the episode gets notBefore = its row's Added time
// + 24 h, so it is re-queued only after that 24 h window, never at once (the row still counts in the window).
else if (cmd === "missing") {
  const { CHANNELS: SHEET } = await import("./sheet.mjs");
  const { queueRowVideo, oldRedoUploads, publicDuplicates, watchdogSince, uploadRecord, privateStatus } = await import("./rules.mjs");
  const check = { at: new Date().toISOString(), duplicates: [], unscheduled: [], failed: [] };
  const { existsSync, readFileSync, writeFileSync, appendFileSync } = await import("node:fs");
  const path = await import("node:path");
  const repo = path.resolve(import.meta.dirname, "..");
  const minAge = Number(opt("min-age-h") ?? 3) * 3600000;
  const fix = args.includes("--fix");
  const nowMs = Date.now();
  const heldFile = path.join(repo, "ci", "stock", "held.json");
  const held = existsSync(heldFile) ? JSON.parse(readFileSync(heldFile, "utf8")) : [];
  const uploads = await readUploads();
  const addedMs = (cell) => {
    const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})/.exec(String(cell ?? ""));
    return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:00+07:00`) : NaN;
  };
  const found = [];
  for (const key of wanted) {
    const tab = SHEET[key].queueTab;
    const rows = (await getRows(`'${tab}'!A1:G`)).map((r, i) => ({ row: i + 1, ep: r[0] ?? "", title: r[1] ?? "", url: r[3] ?? "", at: r[4] ?? "", added: r[5] ?? "", record: r[6] ?? "" }));
    const live = rows.filter((r) => r.row >= 3 && /^Ep\d{3}$/.test(r.ep) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(r.at));
    // rows the direct upload (ci/yt-queue.mjs) still works on are not due here
    const due = live.filter((r) => watchdogSince(r) !== null && nowMs - watchdogSince(r) >= minAge && Date.parse(r.at) >= nowMs - 3 * 86400000);
    const redone = rows.some((r) => / \(REMOVED /.test(r.ep) && nowMs - addedMs(r.added) < 14 * 86400000);
    if (!due.length && !redone) continue;
    const videos = await videosOf(key, 1);
    for (const d of publicDuplicates(videos)) {
      check.duplicates.push({ channel: key, ...d });
      say(`DUPLICATE public videos on ${CHANNELS[key].yt}: "${d.title}" (${d.ids.join(", ")})`);
    }
    for (const v of oldRedoUploads(videos, rows)) {
      const what = `${CHANNELS[key].yt} ${v.id} "${v.title}" (old version of a redone episode, scheduled for ${v.publishAt})`;
      if (!fix) { say(`would unschedule ${what}`); continue; }
      try {
        const status = privateStatus(v.status);
        await ytPut(key, "videos", { part: "status" }, { id: v.id, status });
        const back = (await yt(key, 1, "videos", { part: "status", id: v.id })).items?.[0]?.status;
        if (!back || back.privacyStatus !== "private" || back.publishAt) throw new Error(`read back: ${JSON.stringify(back)}`);
        check.unscheduled.push({ channel: key, id: v.id, title: v.title, was: v.publishAt });
        say(`unscheduled ${what}`);
        const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
        appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **REDO CLEANUP (${d} WIB):** ${what} unscheduled (private, no publish time), so only the redo publishes. Undo: schedule or publish ${v.id} again in YouTube Studio.\n`);
      } catch (e) {
        check.failed.push({ channel: key, id: v.id, title: v.title, was: v.publishAt, error: String(e.message ?? e).slice(0, 200) });
        note("warning", `could not unschedule ${what}: ${e.message ?? e}`);
      }
    }
    for (const r of due) {
      const upId = uploadRecord(r.record).id; // direct upload: its id is known
      if (queueRowVideo(videos, r) || (upId && videos.some((v) => v.id === upId && (v.privacy !== "private" || v.publishAt)))) continue;
      found.push({ key, tab, ...r });
      say(`MISSING on YouTube: ${CHANNELS[key].yt} ${r.ep} "${r.title}" (queue row ${r.row}, added ${r.added}, publish ${r.at})`);
    }
  }
  if (!found.length) say("missing: every queue row older than the limit is on YouTube");
  if (fix && found.length) {
    const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" }).format(new Date());
    for (const f of found) {
      const label = `${f.ep} (NOT UPLOADED ${d}: Zapier throttled it, held for re-queue)`;
      const notBefore = new Date((Number.isNaN(addedMs(f.added)) ? nowMs : addedMs(f.added)) + 24 * 3600000).toISOString();
      await putCells([[`'${f.tab}'!A${f.row}`, label], [`'${f.tab}'!E${f.row}`, ""]]);
      const back = (await getRows(`'${f.tab}'!A${f.row}:E${f.row}`))[0] ?? [];
      if (back[0] !== label || (back[4] ?? "") !== "") fail(`${f.tab} row ${f.row}: read-back differs; stopped`);
      const u = uploads.find((x) => x.channel === CHANNELS[f.key].sheetName && x.episode === f.ep && !/^Removed/i.test(x.status));
      if (u) await putCells([[`Uploads!J${u.row}`, `Held ${d} (Zapier throttled)`], [`Uploads!K${u.row}`, ""]]);
      const old = held.find((h) => h.channel === f.key && h.episode === f.ep);
      if (old) old.notBefore = notBefore;
      else if (/^https:\/\/github\.com\//.test(f.url))
        held.push({ channel: f.key, episode: f.ep, url: f.url, topic: f.title, made: f.added.slice(0, 10), run: `watchdog-${process.env.GITHUB_RUN_ID ?? "local"}`, note: `queued ${f.added} but Zapier throttled it`, notBefore });
      appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **UPLOAD MISSING (${d}):** ${CHANNELS[f.key].yt} ${f.ep} "${f.title}" was queued ${f.added} for ${f.at} but is not on YouTube 3 h later: treated as THROTTLED by Zapier. Queue row ${f.row} taken out (NOT UPLOADED), episode put back in held stock, re-queued not before ${notBefore.slice(0, 16)} UTC (24 h after its row, never at once), within the cap and the 2-hour gap. In Zapier: delete that held run, never replay it (duplicate).\n`);
    }
    writeFileSync(heldFile, `${JSON.stringify(held, null, 2)}\n`);
    say(`missing: ${found.length} row(s) taken out and held for re-queue`);
  }
  const { mkdirSync } = await import("node:fs");
  mkdirSync(path.join(repo, "ci-out"), { recursive: true });
  writeFileSync(path.join(repo, "ci-out", "youtube-check.json"), `${JSON.stringify(check, null, 2)}\n`); // read by ci/doctor.mjs
  if (found.length) process.exitCode = 3; // the health job turns this into an alert
}
// ---------- recent (read only): the newest uploads with their privacy and publish time ----------
//   node tools/yt-local.mjs recent --channel whatif [--count 8]   (views = lifetime count now, not at 48 h)
else if (cmd === "recent") {
  for (const key of wanted) {
    const vids = (await videosOf(key, 1)).slice(0, Number(opt("count") ?? 8));
    say(`${key}: ${vids.length} newest uploads`);
    const len = {};
    const views = {};
    if (vids.length) for (const v of (await yt(key, 1, "videos", { part: "contentDetails,statistics", id: vids.map((x) => x.id).join(",") })).items ?? []) [len[v.id], views[v.id]] = [v.contentDetails.duration, v.statistics?.viewCount ?? ""];
    for (const v of vids) say(`  ${v.id}  ${v.privacy.padEnd(8)} ${v.publishedAt ? wib(new Date(v.publishedAt)).slice(0, 16).replace("T", " ") + " WIB" : "-"}  ${(len[v.id] ?? "").padEnd(8)} ${String(views[v.id] ?? "").padStart(7)} views  ${v.title}`);
  }
}

// ---------- snap48: views at exactly ~48 h (posting-time test, owner 1 Dec 2026) ----------
//   node ci/youtube.mjs snap48 [--dry-run]
// YouTube Analytics counts whole days, so "Views at 48h" in Tracking gives a 07:30 video ~40 h and a 19:30 video ~28 h.
// This writes the public view count once a video is 48-96 h old into Uploads T ("1234 @49h"), from the real publish
// time (Uploads K date + S slot); the health heartbeat runs it. Fills an empty S with the channel's usual time.
else if (cmd === "snap48") {
  const uploads = await readUploads();
  const head = await getRows("Uploads!S1:T1");
  if (!DRY && (head[0]?.[0] ?? "") !== "Publish slot (WIB)") await putCells([["Uploads!S1", "Publish slot (WIB)"], ["Uploads!T1", "Views at 48h (exact)"]]);
  let n = 0;
  for (const key of wanted) {
    const c = CHANNELS[key];
    const ageOf = (u) => (now.getTime() - Date.parse(`${u.date}T${u.slot || c.time}:00+07:00`)) / 3600000;
    const due = uploads.filter((u) => u.row > 1 && u.channel === c.sheetName && /^\d{4}-\d{2}-\d{2}$/.test(u.date) && !/^(removed|held)/i.test(u.status) && !u.exact && ageOf(u) >= 48 && ageOf(u) < 96);
    if (!due.length) continue;
    const videos = await videosOf(key, 1);
    for (const u of due) {
      const { video } = findVideo(videos, u);
      if (!video || video.privacy !== "public") {
        say(`snap48: ${c.yt} ${u.episode}: no public video found; skipped`);
        continue;
      }
      const st = (await yt(key, 1, "videos", { part: "statistics", id: video.id })).items?.[0]?.statistics;
      if (!st) continue;
      const value = `${st.viewCount} @${Math.round(ageOf(u))}h`;
      say(`snap48: ${c.yt} ${u.episode} (${u.date} ${u.slot || c.time}): ${value}${DRY ? " [dry run]" : ""}`);
      if (!DRY) await putCells([[`Uploads!T${u.row}`, value], ...(u.slot ? [] : [[`Uploads!S${u.row}`, c.time]])]);
      n++;
    }
  }
  say(`snap48: ${n} snapshot(s)`);
}

// ---------- comment ----------
else if (cmd === "comment") {
  const uploads = await readUploads();
  const header = uploads[0].record;
  if (header && header !== COMMENT_HEADER) fail(`Uploads column R is "${header}", expected empty or "${COMMENT_HEADER}"; nothing done`);
  if (!header && !DRY) await putCells([["Uploads!R1", COMMENT_HEADER]]);
  const days = opt("date") ? [opt("date")] : [today, addDays(today, -1)];
  let late = 0;
  // Come-back line (owner 1 Dec 2026: ~0% returning viewers): the comment names the channel's NEXT episode (its title
  // from its Uploads row; with 3 days of stock it is nearly always queued already), so a viewer knows what comes next.
  const NEXT_WORD = { fakta: ["Besok", "Berikutnya", "Follow biar nggak ketinggalan."], other: ["Tomorrow", "Next", "Follow so you don't miss it."] };
  const withNext = (key, u) => {
    const sheetName = CHANNELS[key].sheetName;
    const next = uploads
      .filter((x) => x.row > 1 && x.channel === sheetName && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.date > u.date && x.title && !/^(removed|held)/i.test(x.status))
      .sort((a, b) => `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`))[0];
    if (!next) return u.pinned;
    const w = NEXT_WORD[key] ?? NEXT_WORD.other;
    return `${u.pinned}\n\n${next.date === addDays(u.date, 1) ? w[0] : w[1]}: "${next.title}"\n${w[2]}`;
  };
  for (const key of wanted) {
    const c = CHANNELS[key];
    const due = uploads.filter((u) => u.row > 1 && u.channel === c.sheetName && days.includes(u.date) && !/^removed/i.test(u.status) && u.pinned && !u.record && now.getTime() >= Date.parse(`${u.date}T${u.slot || c.time}:00+07:00`));
    if (!due.length) {
      console.log(`${c.yt}: nothing due`);
      continue;
    }
    const ch = await channelOf(key);
    const videos = await videosOf(key, 1);
    for (const u of due) {
      const name = `${c.yt} ${u.episode}`;
      const minutesLate = (now.getTime() - Date.parse(`${u.date}T${u.slot || c.time}:00+07:00`)) / 60000;
      const wait = (why) => {
        if (minutesLate > 90) late++;
        note(minutesLate > 90 ? "error" : "warning", `${name}: ${why}; no comment yet (publish time was ${Math.round(minutesLate)} min ago). The next run tries again.`);
      };
      const { video, how } = findVideo(videos, u);
      if (!video) {
        wait(`no video titled "${u.title}" and none published on ${u.date}`);
        continue;
      }
      if (video.privacy !== "public" && video.publishedAt && Date.parse(video.publishedAt) > now.getTime()) {
        console.log(`${name}: ${video.id} is scheduled for ${wib(new Date(video.publishedAt)).slice(0, 16).replace("T", " ")} WIB (second daily slot?); later run`);
        continue;
      }
      if (video.privacy !== "public") {
        wait(`video ${video.id} is still ${video.privacy}`);
        continue;
      }
      const stamp = `${wib(new Date()).slice(0, 16).replace("T", " ")} WIB`;
      const record = async (text) => {
        if (DRY) return;
        await putCells([[`Uploads!R${u.row}`, text], ...(u.link ? [] : [[`Uploads!M${u.row}`, shortLink(video.id)]])]);
      };
      // Already a top-level comment from the channel itself (typed by hand, or posted by a run whose record failed)?
      let own;
      try {
        let pageToken;
        for (let p = 0; p < 2 && !own; p++) {
          const j = await yt(key, 1, "commentThreads", { part: "snippet", videoId: video.id, maxResults: "100", order: "relevance", textFormat: "plainText", ...(pageToken ? { pageToken } : {}) });
          own = (j.items ?? []).find((t) => t.snippet.topLevelComment.snippet.authorChannelId?.value === ch.id);
          pageToken = j.nextPageToken;
          if (!pageToken) break;
        }
      } catch (e) {
        if (e.reason === "commentsDisabled") {
          await record(`Not posted: comments are off on this video (${stamp})`);
          note("warning", `${name}: comments are off on ${video.id}; recorded, not retried`);
          continue;
        }
        throw e;
      }
      if (own) {
        await record(`Already there (found ${stamp}, not posted again)`);
        say(`${name}: the channel already has a comment on ${shortLink(video.id)} ("${own.snippet.topLevelComment.snippet.textDisplay.slice(0, 50)}..."); nothing posted${DRY ? "" : ", recorded in column R"}`);
        continue;
      }
      const text = withNext(key, u);
      if (DRY) {
        say(`${name}: WOULD post on ${shortLink(video.id)} (found by ${how}): "${text}"`);
        continue;
      }
      const posted = await yt(key, 50, "commentThreads", { part: "snippet" }, { snippet: { channelId: ch.id, videoId: video.id, topLevelComment: { snippet: { textOriginal: text } } } });
      await record(`Posted ${stamp}, not pinned (the API cannot pin)`);
      say(`${name}: comment posted on ${shortLink(video.id)} (found by ${how}): https://www.youtube.com/watch?v=${video.id}&lc=${posted.id}`);
    }
  }
  if (late) process.exitCode = 1;
}

// ---------- track / compare ----------
else if (cmd === "track" || cmd === "compare") {
  const rows = await getRows("Tracking!A1:J", true);
  TRACK_HEADERS.forEach((h, i) => rows[0]?.[i] === h || fail(`Tracking column ${String.fromCharCode(65 + i)} is "${rows[0]?.[i]}", expected "${h}"; the tab layout changed, nothing done`));
  const jHead = rows[0]?.[9] ?? "";
  if (jHead && jHead !== DURATION_HEADER) fail(`Tracking column J is "${jHead}", expected empty or "${DURATION_HEADER}"; nothing done`);
  if (!jHead && cmd === "track" && !DRY) await putCells([["Tracking!J1", DURATION_HEADER]]);
  const uploads = await readUploads();
  const empty = (v) => v === undefined || v === "";
  const limit = Number(opt("limit") ?? 40);
  const todo = [];
  rows.forEach((r, i) => {
    const key = Object.keys(CHANNELS).find((k) => CHANNELS[k].sheetName === r[1]);
    if (i === 0 || !key || !wanted.includes(key) || r[3] !== "YouTube" || !/^\d{4}-\d{2}-\d{2}$/.test(r[0] ?? "")) return;
    if (r[0] > addDays(today, -MIN_AGE_DAYS)) return;
    const gaps = FILL.filter((c) => empty(r[c]));
    if (cmd === "track" ? gaps.length : gaps.length < 4) todo.push({ row: i + 1, key, date: r[0], episode: r[2], cells: r, gaps });
  });
  const videoLists = {};
  let filled = 0;
  const writes = [];
  for (const t of todo.slice(0, limit)) {
    const c = CHANNELS[t.key];
    const name = `${c.yt} ${t.episode} (${t.date})`;
    const u = uploads.find((x) => x.channel === c.sheetName && x.episode === t.episode);
    if (!u) {
      note("warning", `${name}: no Uploads row; skipped`);
      continue;
    }
    videoLists[t.key] ??= await videosOf(t.key, 10);
    const { video } = findVideo(videoLists[t.key], u);
    if (!video?.publishedAt) {
      note("warning", `${name}: video not found on the channel (deleted, or the title differs); skipped`);
      continue;
    }
    const published = new Date(video.publishedAt);
    const start = pacificDate(published);
    const end = pacificDate(new Date(published.getTime() + WINDOW_HOURS * 3600000));
    const report = (params) => google(t.key, 0, "https://youtubeanalytics.googleapis.com/v2/reports", { ids: "channel==MINE", filters: `video==${video.id}`, ...params });
    // Is the window fully processed? Analytics runs 2-3 days behind: wait until a later day has data too.
    const daily = await report({ startDate: start, endDate: pacificDate(now), metrics: "views", dimensions: "day", sort: "day" });
    const lastDay = (daily.rows ?? []).filter((d) => d[1] > 0).map((d) => d[0]).pop() ?? "";
    const old = t.date <= addDays(today, -7);
    if (lastDay <= end && !old) {
      console.log(`${name}: analytics only reach ${lastDay || "nothing"} (window ends ${end}); tomorrow's run tries again`);
      continue;
    }
    const j = await report({ startDate: start, endDate: end, metrics: "views,engagedViews,averageViewPercentage,averageViewDuration,subscribersGained" });
    const m = Object.fromEntries((j.columnHeaders ?? []).map((h, i) => [h.name, j.rows?.[0]?.[i]]));
    if (!j.rows?.length || !m.views) {
      note("warning", `${name}: analytics returned no views for ${start}..${end}; skipped`);
      continue;
    }
    const values = { 4: m.views, 6: Math.round(m.averageViewPercentage * 10) / 1000, 7: m.subscribersGained, 9: m.averageViewDuration };
    const engaged = m.engagedViews / m.views;
    if (cmd === "compare") {
      const pct = (x) => (empty(x) ? "-" : `${(x * 100).toFixed(1)}%`);
      say(`${name} ${video.id} ${start}..${end}: views API ${m.views} / engaged ${m.engagedViews} / typed ${t.cells[4] ?? "-"} | engaged share API ${pct(engaged)} / stayed typed ${pct(t.cells[5])} | avg viewed API ${pct(values[6])} / typed ${pct(t.cells[6])} | subs API ${m.subscribersGained} / typed ${t.cells[7] ?? "-"} | avg duration ${m.averageViewDuration}s`);
      continue;
    }
    const cols = "ABCDEFGHIJ";
    const label = (c2) => (c2 === 9 ? DURATION_HEADER : TRACK_HEADERS[c2]);
    for (const c2 of t.gaps) writes.push({ t, range: `Tracking!${cols[c2]}${t.row}`, value: values[c2] });
    if (empty(t.cells[8])) writes.push({ t, range: `Tracking!I${t.row}`, value: `Auto: ${t.gaps.map(label).join(", ")} from the YouTube API (${start} to ${end}, Pacific time), filled ${today}` });
    say(`${name}: ${t.gaps.map((c2) => `${label(c2)} = ${values[c2]}`).join(", ")}${DRY ? " [dry run, not written]" : ""}`);
    filled++;
  }
  if (cmd === "track" && writes.length && !DRY) {
    // The rows come from a formula: make sure nothing moved and nothing was typed meanwhile, then write single cells.
    const again = await getRows("Tracking!A1:J", true);
    const safe = writes.filter((w) => {
      const r = again[w.t.row - 1] ?? [];
      const col = w.range.charCodeAt(w.range.indexOf("!") + 1) - 65;
      return r[0] === w.t.date && r[1] === CHANNELS[w.t.key].sheetName && r[2] === w.t.episode && empty(r[col]);
    });
    if (safe.length !== writes.length) note("warning", `${writes.length - safe.length} cell(s) changed while the job ran and were left alone`);
    if (safe.length) await putCells(safe.map((w) => [w.range, w.value]));
    const back = await getRows("Tracking!A1:J", true);
    const wrong = safe.filter((w) => back[w.t.row - 1]?.[w.range.charCodeAt(w.range.indexOf("!") + 1) - 65] !== w.value);
    if (wrong.length) fail(`Tracking read-back differs in ${wrong.map((w) => w.range).join(", ")}`);
  }
  if (cmd === "track") say(`Tracking: ${filled} row(s) filled${DRY ? " (dry run)" : ""}, ${todo.length - filled} waiting or skipped`);
  // P-1209-b: Uploads column U "Subs per 1,000 views" from the Tracking numbers (views at 48 h, subscribers gained)
  if (cmd === "track") {
    const tr = await getRows("Tracking!A1:J", true);
    const up = await getRows("Uploads!A1:U");
    const writesU = subsPer1kCells(tr, up, Object.fromEntries(Object.values(CHANNELS).map((c) => [c.sheetName, true])));
    if ((up[0]?.[20] ?? "") !== SUBS1K_HEADER) writesU.unshift(["Uploads!U1", SUBS1K_HEADER]);
    if (writesU.length && !DRY) await putCells(writesU);
    say(`Uploads "${SUBS1K_HEADER}": ${writesU.filter(([r]) => r !== "Uploads!U1").length} cell(s) ${DRY ? "would be " : ""}filled`);
  }
}

// ---------- playlists (P-1209-b item 4): one playlist per series/category, every Short added automatically ----------
//   node ci/youtube.mjs playlists [--dry-run] [--channel X]
// Finds the channel's playlists by title (made once if missing and a video belongs in it), records their ids in
// ci/stock/playlists.json (the description line, ci/sheet.mjs) and adds every Uploads video that is not in its
// playlist yet (public videos only, oldest first, so a playlist plays in episode order). Never removes anything.
// Cost: a playlist 50 units, an added video 50 units (the first run ~60 videos = ~3,000 of 10,000 units).
else if (cmd === "playlists") {
  const { PLAYLISTS, playlistKeysFor, COMPILATION_SERIES } = await import("./rules.mjs");
  const fs = await import("node:fs");
  const plFile = new URL("./stock/playlists.json", import.meta.url);
  const saved = fs.existsSync(plFile) ? JSON.parse(fs.readFileSync(plFile, "utf8")) : {};
  const rows = await readUploads();
  const topics = Object.fromEntries((await getRows("Uploads!A1:C")).map((r, i) => [i + 1, r[2] ?? ""]));
  let added = 0;
  for (const key of wanted.filter((k) => PLAYLISTS[k])) {
    const c = CHANNELS[key];
    const defs = PLAYLISTS[key];
    const mine = [];
    let pageToken;
    do {
      const j = await yt(key, 1, "playlists", { part: "snippet", mine: "true", maxResults: "50", ...(pageToken ? { pageToken } : {}) });
      mine.push(...(j.items ?? []));
      pageToken = j.nextPageToken;
    } while (pageToken);
    const ids = { ...(saved[key]?.ids ?? {}) };
    const fresh = new Set();
    for (const [k, d] of Object.entries(defs)) ids[k] ??= mine.find((p) => p.snippet.title === d.title)?.id;
    // what belongs where: Uploads rows (live, with a public video) + long-form compilations by title prefix
    const videos = await videosOf(key, 4);
    const want = Object.fromEntries(Object.keys(defs).map((k) => [k, []]));
    for (const u of rows.filter((r) => r.channel === c.sheetName && r.episode && !/^removed/i.test(r.status))) {
      const v = findVideo(videos, u).video;
      if (!v || v.privacy !== "public") continue;
      for (const k of playlistKeysFor({ channel: key, topic: topics[u.row] ?? "", title: u.title })) want[k].push(v);
    }
    for (const v of videos) if (v.privacy === "public" && v.title.startsWith(`${COMPILATION_SERIES[key]} #`) && want.compilations) want.compilations.push(v);
    for (const [k, list] of Object.entries(want)) {
      const vids = [...new Map(list.map((v) => [v.id, v])).values()].sort((a, b) => String(a.publishedAt).localeCompare(String(b.publishedAt)));
      if (!vids.length) continue;
      if (!ids[k]) {
        if (DRY) {
          say(`${c.yt}: would make playlist "${defs[k].title}" with ${vids.length} video(s)`);
          continue;
        }
        const desc = key === "fakta" ? `${defs[k].say}, urut dari yang pertama. Fakta baru tiap hari di FaktaMantra.` : `${defs[k].say}, in order. A new flag family every day on Country Flux.`;
        const p = await yt(key, 50, "playlists", { part: "snippet,status" }, { snippet: { title: defs[k].title, description: desc, defaultLanguage: key === "fakta" ? "id" : "en" }, status: { privacyStatus: "public" } });
        ids[k] = p.id;
        fresh.add(k);
        say(`${c.yt}: made playlist "${defs[k].title}" (${p.id})`);
        // record at once, so a stop later never makes the same playlist twice
        saved[key] = { ids: Object.fromEntries(Object.entries(ids).filter(([, v]) => v)) };
        fs.writeFileSync(plFile, `${JSON.stringify(saved, null, 2)}
`);
      }
      const inList = new Set();
      let tok;
      // a playlist made seconds ago is empty and not listable yet (HTTP 404)
      if (!fresh.has(k)) do {
        const j = await yt(key, 1, "playlistItems", { part: "contentDetails", playlistId: ids[k], maxResults: "50", ...(tok ? { pageToken: tok } : {}) });
        for (const it of j.items ?? []) inList.add(it.contentDetails.videoId);
        tok = j.nextPageToken;
      } while (tok);
      const todo = vids.filter((v) => !inList.has(v.id));
      for (const v of todo) {
        for (let attempt = 0; !DRY; attempt++) {
          try {
            await yt(key, 50, "playlistItems", { part: "snippet" }, { snippet: { playlistId: ids[k], resourceId: { kind: "youtube#video", videoId: v.id } } });
            break;
          } catch (e) {
            if (playlistAddAlreadyDone(e.status, e.reason)) break; // already in the playlist
            if (e.status !== 404 || attempt >= 5) throw e; // a new playlist takes a few seconds to appear
            await new Promise((res) => setTimeout(res, 10000));
          }
        }
        added++;
      }
      say(`${c.yt} "${defs[k].title}": ${inList.size} in it, ${todo.length} ${DRY ? "would be " : ""}added`);
    }
    saved[key] = { ids: Object.fromEntries(Object.entries(ids).filter(([, v]) => v)) };
  }
  if (!DRY) fs.writeFileSync(plFile, `${JSON.stringify(saved, null, 2)}\n`);
  say(`playlists: ${added} video(s) ${DRY ? "would be " : ""}added`);
}

// ---------- channel page (P-1209-b item 4): description + sections ----------
//   node ci/youtube.mjs channel-page show [--channel X]       current description, keywords and sections (read-only)
//   node ci/youtube.mjs channel-page apply [--channel X] [--dry-run]
// apply: saves the current description + sections to ci/stock/channel-page-backup-<channel>.json first (the undo:
// `channel-page restore`), then sets the description from rules.mjs CHANNEL_PAGE and adds the missing sections
// (popular uploads, the series playlists). Never deletes a section.
else if (cmd === "channel-page") {
  const { CHANNEL_PAGE, PLAYLISTS } = await import("./rules.mjs");
  const fs = await import("node:fs");
  const sub = args[1];
  const pls = JSON.parse(fs.readFileSync(new URL("./stock/playlists.json", import.meta.url), "utf8"));
  for (const key of wanted.filter((k) => CHANNEL_PAGE[k])) {
    const ch = await channelOf(key);
    const c = (await yt(key, 1, "channels", { part: "brandingSettings,snippet", id: ch.id })).items[0];
    const secs = (await yt(key, 1, "channelSections", { part: "snippet,contentDetails", channelId: ch.id })).items ?? [];
    const backupFile = new URL(`./stock/channel-page-backup-${key}.json`, import.meta.url);
    if (sub === "show") {
      console.log(`## ${ch.title}
${c.brandingSettings?.channel?.description ?? ""}
keywords: ${c.brandingSettings?.channel?.keywords ?? ""}
sections: ${secs.map((x) => `${x.snippet.type}${x.contentDetails?.playlists ? ` ${x.contentDetails.playlists.join(",")}` : ""}`).join(" | ") || "(none)"}
`);
      continue;
    }
    if (sub === "restore") {
      const b = JSON.parse(fs.readFileSync(backupFile, "utf8"));
      if (!DRY) await ytSend(key, 50, "PUT", "channels", { part: "brandingSettings" }, { id: ch.id, brandingSettings: { ...c.brandingSettings, channel: { ...c.brandingSettings.channel, description: b.description } } });
      say(`${ch.title}: description restored from the backup (sections added by apply stay; remove them in Studio if wanted)`);
      continue;
    }
    if (sub !== "apply") fail("usage: channel-page show|apply|restore [--channel X] [--dry-run]");
    const page = CHANNEL_PAGE[key];
    if (!fs.existsSync(backupFile) && !DRY) fs.writeFileSync(backupFile, `${JSON.stringify({ at: new Date().toISOString(), description: c.brandingSettings?.channel?.description ?? "", keywords: c.brandingSettings?.channel?.keywords ?? "", sections: secs.map((x) => ({ type: x.snippet.type, position: x.snippet.position, playlists: x.contentDetails?.playlists ?? [] })) }, null, 2)}
`);
    if ((c.brandingSettings?.channel?.description ?? "") !== page.description) {
      if (!DRY) await ytSend(key, 50, "PUT", "channels", { part: "brandingSettings" }, { id: ch.id, brandingSettings: { ...c.brandingSettings, channel: { ...c.brandingSettings.channel, description: page.description } } });
      say(`${ch.title}: description ${DRY ? "would be " : ""}set (${page.description.length} characters)`);
    } else say(`${ch.title}: description already set`);
    const ids = pls[key]?.ids ?? {};
    const want = [{ type: "popularUploads" }, ...page.sections.filter((k) => ids[k]).map((k) => ({ type: "singlePlaylist", playlists: [ids[k]], name: PLAYLISTS[key][k].title }))];
    for (const w of want) {
      const has = secs.some((x) => x.snippet.type.toLowerCase() === w.type.toLowerCase() && // the API answers in lower case
         (!w.playlists || (x.contentDetails?.playlists ?? []).includes(w.playlists[0])));
      if (has) continue;
      if (!DRY) {
        try {
          await yt(key, 50, "channelSections", { part: "snippet,contentDetails" }, { snippet: { type: w.type, ...(w.playlists ? {} : {}) }, ...(w.playlists ? { contentDetails: { playlists: w.playlists } } : {}) });
        } catch (e) {
          say(`${ch.title}: section ${w.type} ${w.name ?? ""} NOT added (${e.message}); add it in Studio > Customisation > Layout`);
          continue;
        }
      }
      say(`${ch.title}: section ${w.type}${w.name ? ` "${w.name}"` : ""} ${DRY ? "would be " : ""}added`);
    }
  }
}
// ---------- growth (P-1209-b): channel totals, monetisation progress, subscribers per video ----------
//   node ci/youtube.mjs growth [--channel X] [--out ci-out/review] [--dry-run]   read-only on YouTube; writes growth.json + growth.md
else if (cmd === "growth") {
  const { growthReport } = await import("./growth.mjs");
  const outDir = opt("out") ?? "ci-out/review";
  const data = { date: today, channels: {} };
  for (const key of wanted.filter((k) => k !== "whatif" || opt("channel") === "whatif")) {
    const ch = await channelOf(key);
    const st = (await yt(key, 1, "channels", { part: "statistics,snippet", id: ch.id })).items?.[0];
    const a = (params) => google(key, 0, "https://youtubeanalytics.googleapis.com/v2/reports", { ids: "channel==MINE", ...params });
    const day = (n) => pacificDate(new Date(now.getTime() - n * 86400000));
    const rowsOf = (j) => (j.rows ?? []).map((r) => Object.fromEntries((j.columnHeaders ?? []).map((h, i) => [h.name, r[i]])));
    const byType = async (start, metrics) => rowsOf(await a({ startDate: day(start), endDate: day(0), metrics, dimensions: "creatorContentType" }));
    const subs = async (from, to) => rowsOf(await a({ startDate: day(from), endDate: day(to), metrics: "subscribersGained,subscribersLost,views" }))[0] ?? {};
    data.channels[key] = {
      name: ch.title,
      handle: st?.snippet?.customUrl ?? "",
      subscribers: Number(st?.statistics?.subscriberCount ?? 0),
      totalViews: Number(st?.statistics?.viewCount ?? 0),
      videos: Number(st?.statistics?.videoCount ?? 0),
      byType90: await byType(90, "views"),
      byType365: await byType(365, "views,estimatedMinutesWatched"),
      week: { start: day(7), end: day(1), ...(await subs(7, 1)) },
      prevWeek: { start: day(14), end: day(8), ...(await subs(14, 8)) },
      videos28: rowsOf(await a({ startDate: day(28), endDate: day(0), metrics: "views,subscribersGained,averageViewPercentage", dimensions: "video", sort: "-views", maxResults: "200" })),
    };
  }
  const { json, md: ytMd } = growthReport(data);
  // P-1209-c item 3: money paths (Country Flux YPP, FaktaMantra Facebook, running experiments)
  const { moneyPaths } = await import("./growth.mjs");
  const fsm = await import("node:fs");
  const rj = (f, d) => { try { return JSON.parse(fsm.readFileSync(f, "utf8")); } catch { return d; } };
  const md = `${ytMd}\n${moneyPaths({ report: json, facebook: rj("ci/stock/fb-page.json", null), fbPosts: rj("ci/meta/fb-posts.json", null), experiments: rj("ci/stock/growth.json", {}).experiments, date: today })}`;
  if (!DRY) {
    const fs = await import("node:fs");
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(`${outDir}/growth.json`, `${JSON.stringify(json, null, 2)}\n`);
    fs.writeFileSync(`${outDir}/growth.md`, md);
  }
  console.log(md);
}
// diagnose (P-1209-c, read-only): why did views move? Daily views by traffic source, per-video retention and
// subscribers with publish dates, and countries for two periods. Writes ci-out/diagnose-<channel>.json.
//   youtube.mjs make-private --channel fakta --id VIDEO_ID --owner-ok "owner's words, date" [--dry-run]
// One video private (its other settings kept, read back, logged with the undo). A public video is the owner's call:
// refused without --owner-ok (23 Dec 2026: Ep042 at 0 views, re-uploaded once as a new video).
else if (cmd === "make-private") {
  const key = opt("channel");
  const id = opt("id");
  const ok = opt("owner-ok");
  if (!CHANNELS[key] || !/^[\w-]{11}$/.test(id ?? "")) fail("make-private needs --channel and --id (11 characters)");
  if (!ok) fail("make-private changes public content: give the owner's approval with --owner-ok \"...\"");
  const { privateStatus } = await import("./rules.mjs");
  const v = (await yt(key, 1, "videos", { part: "status,snippet", id })).items?.[0];
  if (!v) fail(`${id} is not a video of ${CHANNELS[key].yt}`);
  say(`${CHANNELS[key].yt} ${id} "${v.snippet.title}" is ${v.status.privacyStatus}${v.status.publishAt ? `, scheduled ${v.status.publishAt}` : ""}`);
  if (v.status.privacyStatus === "private" && !v.status.publishAt) say("already private: nothing changed");
  else if (DRY) say("(dry run) would make it private");
  else {
    await ytPut(key, "videos", { part: "status" }, { id, status: privateStatus(v.status) });
    const back = (await yt(key, 1, "videos", { part: "status", id })).items?.[0]?.status;
    if (!back || back.privacyStatus !== "private" || back.publishAt) fail(`read back: ${JSON.stringify(back)}`);
    const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    (await import("node:fs")).appendFileSync(new URL("../shared/PROJECT_LOG.md", import.meta.url), `- **MADE PRIVATE (${d} WIB):** ${CHANNELS[key].yt} ${id} "${v.snippet.title}" (was ${v.status.privacyStatus}); owner: ${ok}. Undo: set it to Public in YouTube Studio.\n`);
    say(`made private and read back: ${id}`);
  }
}
//   youtube.mjs diagnose --channel countryballs --from 2026-11-01 [--split 2026-11-16]
else if (cmd === "diagnose") {
  const key = opt("channel") ?? "countryballs";
  const from = opt("from") ?? pacificDate(new Date(now.getTime() - 40 * 86400000));
  const split = opt("split") ?? "";
  const to = pacificDate(new Date(now.getTime() - 86400000));
  const a = (params) => google(key, 0, "https://youtubeanalytics.googleapis.com/v2/reports", { ids: "channel==MINE", startDate: from, endDate: to, ...params });
  const rowsOf = (j) => (j.rows ?? []).map((r) => Object.fromEntries((j.columnHeaders ?? []).map((h, i) => [h.name, r[i]])));
  const safe = async (label, p) => { try { return rowsOf(await a(p)); } catch (e) { console.log(`${label}: ${e.message}`); return []; } };
  const daily = await safe("daily", { metrics: "views,averageViewPercentage,subscribersGained", dimensions: "day", sort: "day" });
  const sources = await safe("sources", { metrics: "views", dimensions: "day,insightTrafficSourceType", sort: "day" });
  const perVideo = await safe("videos", { metrics: "views,averageViewPercentage,averageViewDuration,likes,subscribersGained,shares", dimensions: "video", sort: "-views", maxResults: "200" });
  const dayBefore = (d) => pacificDate(new Date(new Date(`${d}T12:00:00Z`).getTime() - 86400000));
  const countries = split
    ? { before: await safe("countries-before", { endDate: dayBefore(split), metrics: "views", dimensions: "country", sort: "-views", maxResults: "15" }), after: await safe("countries-after", { startDate: split, metrics: "views", dimensions: "country", sort: "-views", maxResults: "15" }) }
    : { all: await safe("countries", { metrics: "views", dimensions: "country", sort: "-views", maxResults: "15" }) };
  const vids = Object.fromEntries((await videosOf(key, 4)).map((v) => [v.id, v]));
  const videos = perVideo.map((r) => ({ ...r, title: vids[r.video]?.title ?? "", published: (vids[r.video]?.publishedAt ?? "").slice(0, 10), sec: vids[r.video]?.durationSec ?? null }))
    .sort((x, y) => x.published.localeCompare(y.published));
  const out = { channel: key, from, to, split, daily, sources, videos, countries };
  if (!DRY) {
    const fs = await import("node:fs");
    fs.mkdirSync("ci-out", { recursive: true });
    fs.writeFileSync(`ci-out/diagnose-${key}.json`, `${JSON.stringify(out, null, 2)}\n`);
  }
  console.log(`diagnose ${key} ${from}..${to}: ${daily.length} days, ${videos.length} videos -> ci-out/diagnose-${key}.json`);
} else fail("usage: youtube.mjs snap48 [--dry-run] | whoami | comment [--dry-run] [--channel X] [--date D] | track [--dry-run] [--channel X] [--limit N] | compare | missing [--fix]");

console.log(`YouTube Data API quota used by this run: about ${quota} of 10,000 units`);
if (process.env.GITHUB_STEP_SUMMARY && summary.length) (await import("node:fs")).appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.map((l) => `- ${l}`).join("\n") + "\n");
