// Claude usage limits (owner, 3 Dec 2026). One place that decides whether a text is a Claude usage/rate limit, and when
// it resets. Used by ci/claude-error.mjs (sorting), ci/stop-retry.mjs (a limit is never a stop and never parks),
// ci/deliver.mjs (logs CLAUDE LIMIT and remembers the reset) and ci/health.mjs catchup (waits for the reset).
//
// Why: on 2 Dec runs that stopped with "You've hit your 5-hour limit · resets 6:40pm (Asia/Jakarta)" were not
// recognised (the old pattern only knew "usage limit"/"rate limit", and only for a FAILED step), so they were logged as
// CHECK NEEDED, counted as stops, and PomProds Ep025/Ep026 got parked.
//
// The remembered reset lives in ci/stock/claude-limit.json { at, resetAt, text, channel, run } (committed by the run).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const LIMIT_FILE = path.join(path.resolve(import.meta.dirname, ".."), "ci", "stock", "claude-limit.json");

// Any Claude usage / 5-hour / weekly / daily / session limit, rate limit or overload message.
const LIMIT_RE = new RegExp(
  [
    String.raw`hit (?:your|the) [\w\s-]{0,30}limit`,
    String.raw`\b(?:usage|session|5-?hour|five-hour|weekly|daily|monthly|opus|sonnet|fable|haiku)[\w\s-]{0,12}limits?\b(?! of)`,
    String.raw`limit (?:reached|exceeded|will reset|resets)`,
    String.raw`out of (?:extra )?usage`,
    String.raw`rate.?limit`,
    String.raw`too many requests`,
    String.raw`\b429\b`,
    String.raw`overloaded`,
    String.raw`\b529\b`,
    String.raw`credit balance is too low`,
  ].join("|"),
  "i",
);
// Words that make a limit-looking text NOT a Claude limit (the episode's own topic or checks may mention limits).
const NOT_LIMIT_RE = /speed limit|character limit|length limit|time limit of the video|gemini|tts quota|loudness/i;

export const isLimit = (text) => {
  const t = String(text ?? "");
  if (!LIMIT_RE.test(t)) return false;
  // a Claude limit message is short and says so plainly; an episode note that mentions "speed limit" is not one
  return !NOT_LIMIT_RE.test(t) || /\bhit your\b|\bclaude\b/i.test(t);
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// offset (ms) of a time zone at a moment, e.g. Asia/Jakarta -> +7 h
const tzOffset = (tz, ms) => {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
  } catch {
    return null;
  }
};

// "resets 6:40pm (Asia/Jakarta)", "resets 3pm", "resets Dec 5, 3pm (Asia/Jakarta)", "resets at 18:40" -> ISO time (UTC),
// the first such moment after `now`. Unknown zone: Asia/Jakarta (the owner's). No time in the text: null.
export const resetAt = (text, now = Date.now()) => {
  const m = String(text ?? "").match(/resets?\s+(?:at\s+|on\s+)?(?:(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+(?:at\s+)?)?(?:([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(?:at\s+)?)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?:\s*\(([\w/+-]+)\))?/i);
  if (!m) return null;
  const [, wday, mon, day, hh, mm, ap, zone] = m;
  let h = Number(hh);
  if (h > 23 || Number(mm ?? 0) > 59) return null;
  if (ap) h = (h % 12) + (/pm/i.test(ap) ? 12 : 0);
  const tz = zone && tzOffset(zone, now) !== null ? zone : "Asia/Jakarta";
  const off = tzOffset(tz, now);
  const local = new Date(now + off); // the zone's wall clock, read with getUTC*
  const monthIdx = mon ? MONTHS.indexOf(mon.slice(0, 3).toLowerCase()) : -1;
  let y = local.getUTCFullYear();
  let mo = monthIdx >= 0 ? monthIdx : local.getUTCMonth();
  let d = monthIdx >= 0 ? Number(day) : local.getUTCDate();
  let t = Date.UTC(y, mo, d, h, Number(mm ?? 0)) - off;
  if (monthIdx >= 0) {
    if (t < now - 86400000) t = Date.UTC(y + 1, mo, d, h, Number(mm ?? 0)) - off; // "Jan 2" seen in December
  } else if (wday) {
    // "resets Mon 9am": the next such weekday (today only if that time is still ahead)
    const want = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(wday.slice(0, 3).toLowerCase());
    t += ((want - local.getUTCDay() + 7) % 7) * 86400000;
    if (t <= now) t += 7 * 86400000;
  } else if (t <= now) t += 86400000; // a time of day already past today: tomorrow
  return new Date(t).toISOString();
};

// The remembered limit, while it still holds: { resetAt, text, ... } or null. A limit without a reset time holds 2 h.
export const activeLimit = (now = Date.now(), file = LIMIT_FILE) => {
  if (!existsSync(file)) return null;
  try {
    const l = JSON.parse(readFileSync(file, "utf8"));
    const until = Date.parse(l.resetAt ?? "") || Date.parse(l.at ?? "") + 2 * 3600000;
    // 5 minutes after the reset, so the first run after it does not hit the tail of the limit
    return Number.isFinite(until) && now < until + 5 * 60000 ? { ...l, until: new Date(until + 5 * 60000).toISOString() } : null;
  } catch {
    return null;
  }
};
