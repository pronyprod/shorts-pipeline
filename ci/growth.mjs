// Growth to monetisation (P-1209-b, owner 9 Dec 2026: "gaspol menuju monetisasi"). Pure formatting of the numbers
// that `node ci/youtube.mjs growth` reads (YouTube Data + Analytics API, read-only). No network here, so it is tested.
//
// YouTube Partner Programme (as the owner gave them, 9 Dec 2026): 1,000 subscribers AND either 10M public Shorts
// views in the last 90 days or 4,000 public long-form watch hours in the last 12 months. From 1 Feb 2027: 20M / 8,000 h.
// The Analytics API has no "valid public Shorts feed views" metric: Shorts views here are all views of Shorts
// (creatorContentType SHORTS), so the bar is an upper estimate; YouTube Studio's Earn tab is the official number.

import { followerEta } from "./rules.mjs";

export const YPP = [
  { from: "2026-01-01", subs: 1000, shortsViews90: 10_000_000, watchHours365: 4000 },
  { from: "2027-02-01", subs: 1000, shortsViews90: 20_000_000, watchHours365: 8000 },
];
export const yppFor = (date) => YPP.filter((r) => r.from <= date).pop();

const typeKey = (t) => String(t ?? "").replace(/[^a-z]/gi, "").toLowerCase(); // SHORTS / shorts / videoOnDemand
const sumType = (rows, type, metric) => (rows ?? []).filter((r) => typeKey(r.creatorContentType) === typeKey(type)).reduce((s, r) => s + Number(r[metric] ?? 0), 0);

export const per1k = (subs, views) => (views > 0 && subs !== null && subs !== undefined ? Math.round((subs / views) * 10000) / 10 : null);

export const bar = (value, goal, width = 20) => {
  const p = goal > 0 ? Math.min(1, Math.max(0, value / goal)) : 0;
  const n = Math.round(p * width);
  return `[${"#".repeat(n)}${"-".repeat(width - n)}] ${(p * 100).toFixed(p < 0.1 ? 1 : 0)}%`;
};

const fmt = (n) => (n === null || n === undefined ? "-" : Number(n).toLocaleString("en-US"));

export const growthReport = (data) => {
  const now = yppFor(data.date);
  const next = YPP.find((r) => r.from > data.date);
  const json = { date: data.date, rules: { now, next: next ?? null }, channels: {} };
  const md = [`# Growth to monetisation (${data.date})`, ""];
  md.push(
    "Shorts views = all views of Shorts in the YouTube Analytics API (an upper estimate of the \"valid public Shorts feed views\" YouTube counts; Studio > Earn shows the official number). Watch hours = long-form videos only (compilations).",
    "",
  );
  for (const [key, c] of Object.entries(data.channels)) {
    const shorts90 = sumType(c.byType90, "SHORTS", "views");
    const longHours = Math.round(sumType(c.byType365, "VIDEO_ON_DEMAND", "estimatedMinutesWatched") / 60);
    const week = { gained: Number(c.week?.subscribersGained ?? 0), lost: Number(c.week?.subscribersLost ?? 0), views: Number(c.week?.views ?? 0) };
    const prev = { gained: Number(c.prevWeek?.subscribersGained ?? 0), lost: Number(c.prevWeek?.subscribersLost ?? 0), views: Number(c.prevWeek?.views ?? 0) };
    const videos = (c.videos28 ?? []).map((v) => ({ id: v.video, views: Number(v.views ?? 0), subs: Number(v.subscribersGained ?? 0), avgPct: v.averageViewPercentage ?? null, subsPer1k: per1k(Number(v.subscribersGained ?? 0), Number(v.views ?? 0)) }));
    const out = {
      name: c.name,
      handle: c.handle,
      subscribers: c.subscribers,
      totalViews: c.totalViews,
      videos: c.videos,
      shortsViews90: shorts90,
      longWatchHours365: longHours,
      week: { ...week, net: week.gained - week.lost, subsPer1k: per1k(week.gained, week.views), start: c.week?.start, end: c.week?.end },
      prevWeek: { ...prev, net: prev.gained - prev.lost, subsPer1k: per1k(prev.gained, prev.views), start: c.prevWeek?.start, end: c.prevWeek?.end },
      progress: {
        subs: c.subscribers / now.subs,
        shortsViews90: shorts90 / now.shortsViews90,
        watchHours365: longHours / now.watchHours365,
        ...(next ? { shortsViews90Next: shorts90 / next.shortsViews90, watchHours365Next: longHours / next.watchHours365 } : {}),
      },
      videos28: videos,
    };
    json.channels[key] = out;
    md.push(`## ${c.name}${c.handle ? ` (${c.handle})` : ""}`, "");
    md.push(`- Subscribers: **${fmt(c.subscribers)}** ${bar(c.subscribers, now.subs)} of ${fmt(now.subs)}`);
    md.push(`- This week (${out.week.start}..${out.week.end}): +${fmt(week.gained)} / -${fmt(week.lost)} = net ${fmt(out.week.net)}; ${fmt(week.views)} views; ${out.week.subsPer1k ?? "-"} subs per 1,000 views (week before: net ${fmt(out.prevWeek.net)}, ${out.prevWeek.subsPer1k ?? "-"} per 1,000)`);
    md.push(`- Shorts views, last 90 days: **${fmt(shorts90)}** ${bar(shorts90, now.shortsViews90)} of ${fmt(now.shortsViews90)}${next ? ` (from ${next.from}: ${bar(shorts90, next.shortsViews90)} of ${fmt(next.shortsViews90)})` : ""}`);
    md.push(`- Long-form watch hours, last 365 days: **${fmt(longHours)}** ${bar(longHours, now.watchHours365)} of ${fmt(now.watchHours365)}${next ? ` (from ${next.from}: ${bar(longHours, next.watchHours365)} of ${fmt(next.watchHours365)})` : ""}`);
    const top = videos.filter((v) => v.views >= 300).sort((a, b) => b.subsPer1k - a.subsPer1k).slice(0, 5);
    if (top.length) md.push(`- Best subscriber converters, last 28 days (300+ views): ${top.map((v) => `${v.id} ${v.subsPer1k}/1k (${fmt(v.views)} views)`).join("; ")}`);
    md.push("");
  }
  return { json, md: `${md.join("\n")}\n` };
};

// ---------- Money paths (P-1209-c item 3, owner 9 Dec 2026) ----------
// Country Flux = the YouTube money channel (YPP: full tier, and the lower fan-funding tier available in Indonesia:
// 500 subs + 3 uploads in 90 days + 3,000 h or 3M Shorts views); FaktaMantra = Facebook Content Monetization (invite
// only; 500 followers unlock Stars). input: the growthReport json, ci/stock/fb-page.json, ci/meta/fb-posts.json,
// ci/stock/growth.json experiments. Returns markdown; the weekly review says which experiment moved which number.
export const LOWER_TIER = { subs: 500, shortsViews90: 3_000_000, watchHours365: 3000 };
export const moneyPaths = ({ report, facebook, fbPosts, experiments, date }) => {
  const md = ["## Money paths", ""];
  const cf = report?.channels?.countryballs;
  if (cf) {
    const now = report.rules.now, next = report.rules.next;
    const paths = [
      ["Shorts views (90 d)", cf.shortsViews90 / now.shortsViews90],
      ["long-form watch hours (365 d)", cf.longWatchHours365 / now.watchHours365],
    ].sort((a, b) => b[1] - a[1]);
    md.push(`**Country Flux (YouTube Partner Programme)**`);
    md.push(`- Full YPP: subscribers ${bar(cf.subscribers, now.subs)}; Shorts 90 d ${bar(cf.shortsViews90, now.shortsViews90)}; watch hours ${bar(cf.longWatchHours365, now.watchHours365)}${next ? `; from ${next.from} Shorts ${bar(cf.shortsViews90, next.shortsViews90)}, hours ${bar(cf.longWatchHours365, next.watchHours365)} (and Shorts revenue then needs 10M+ Shorts views/90 d even inside YPP; long-form revenue does not)` : ""}`);
    md.push(`- Lower tier (fan funding): subscribers ${bar(cf.subscribers, LOWER_TIER.subs)}; Shorts 90 d ${bar(cf.shortsViews90, LOWER_TIER.shortsViews90)}; watch hours ${bar(cf.longWatchHours365, LOWER_TIER.watchHours365)}`);
    md.push(`- Closer path now: ${paths[0][0]} (${(paths[0][1] * 100).toFixed(1)}% of the goal)`);
    md.push("");
  }
  const rows = facebook?.rows ?? [];
  md.push(`**FaktaMantra (Facebook Content Monetization)**`);
  if (rows.length) {
    const last = rows[rows.length - 1];
    const weekAgo = rows.filter((r) => r.date <= new Date(Date.parse(last.date) - 7 * 86400000).toISOString().slice(0, 10)).pop();
    const eta = followerEta(rows, 500);
    md.push(`- Followers: **${last.followers}** ${bar(last.followers, 500)} of 500 (Stars)${weekAgo ? `; ${last.followers - weekAgo.followers >= 0 ? "+" : ""}${last.followers - weekAgo.followers} in 7 days` : ""}; 500 reached: ${eta.eta === "reached" ? "yes" : eta.eta ? `about ${eta.eta} at ${eta.perDay}/day` : "not enough data yet"}`);
    const ins = Object.entries(last).filter(([k]) => k.startsWith("page_"));
    if (ins.length) md.push(`- Page, ${last.date}: ${ins.map(([k, v]) => `${k.replace(/^page_/, "").replace(/_/g, " ")} ${Number(v).toLocaleString("en-US")}`).join("; ")}`);
  } else md.push("- No Facebook Page numbers yet (ci/stock/fb-page.json fills from the first fb-posts run).");
  const posts = (fbPosts?.posts ?? []).filter((p) => !p.test);
  const week = posts.filter((p) => Date.parse(p.at) > Date.parse(`${date}T00:00:00Z`) - 7 * 86400000);
  md.push(`- Fact posts: ${week.length} in the last 7 days, ${posts.length} in all${posts.length ? `; latest ${posts[posts.length - 1].ep} ${posts[posts.length - 1].link}` : ""}`);
  md.push("- Invite status: Professional Dashboard > Monetization (only the owner can see it; ask once a month).");
  md.push("");
  if (experiments?.length) {
    md.push("**Experiments running (say which moved which number; 3+ data points behind a claim, else \"early sign\")**");
    for (const e of experiments) md.push(`- ${e.name} (${e.channel}, since ${e.since}): watch ${e.moves}`);
    md.push("");
  }
  return `${md.join("\n")}\n`;
};
