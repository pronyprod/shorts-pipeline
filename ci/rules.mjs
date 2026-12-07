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
export const geminiLeft = (project, now = new Date(), root = repo) => {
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
export const autofixable = (key) => !/^(redo-late|var|exp-risk):/.test(key);
export const autofixPick = (alerts, attempts = {}, now = new Date()) =>
  alerts.filter((a) => autofixable(a.key) && (attempts[a.key]?.n ?? 0) < 2 && (!attempts[a.key] || now.getTime() - Date.parse(attempts[a.key].at) >= 6 * 3600000));
// ---------- videos for the owner to watch (owner 7 Dec 2026: "Yes, email me") ----------
// releases: GitHub releases ({ tag_name, prerelease, body, assets: [{ name, updated_at, browser_download_url }] });
// seen: { tag: updated_at of its main MP4 } from earlier checks; watchRuns: run ids of test-queue tests (tests the
// owner asked for; the weekly self-test's videos are not mailed). Returns { mail: [...], seen } where a mail item is
// { tag, kind: "redo" | "test", url, publishAt }. A live release seen for the first time is a normal daily episode (no
// mail); the same tag with a NEW MP4 is a redo.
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
    } else if (before && before !== mp4.updated_at) mail.push({ tag: r.tag_name, kind: "redo", url: mp4.browser_download_url, publishAt });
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
  const waits = GEMINI_CHANNELS.has(channel) && (/quota/i.test(String(state.status ?? "")) || quotaLeft < 2);
  const start = waits ? Math.max(now.getTime(), geminiResetAt(now).getTime() + 10 * 60000) : now.getTime();
  const done = start + ((RUN_MINUTES[channel] ?? 90) + 30) * 60000;
  return { ok: done <= at, start: new Date(start), done: new Date(done), waits };
};
