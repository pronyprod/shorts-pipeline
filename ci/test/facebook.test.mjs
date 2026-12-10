// P-1209-c item 2 (owner 9 Dec 2026): FaktaMantra Facebook fact posts and the 500-follower date.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { factPost, faktaSegments, followerEta } from "../rules.mjs";

const dir = path.resolve(import.meta.dirname, "..", "..", "fakta-video", "src", "episodes");
const script = (ep) => readFileSync(path.join(dir, `${ep}-script.ts`), "utf8");

test("2026-12-09 a quiz episode becomes a post: hook, facts, its own question, the answer below", () => {
  const p = factPost(faktaSegments(script("ep032")), 32);
  assert.ok(p.quiz);
  assert.equal(p.frame, "tebak");
  assert.match(p.caption, /^Hah\? Ada danau di Sulawesi/);
  assert.match(p.caption, /Danau Matano/);
  assert.match(p.caption, /Coba tebak, dasarnya di bawah laut berapa\?/);
  assert.match(p.caption, /Jawabannya: Sekitar 200 meter di bawah permukaan laut!/);
  assert.ok(p.caption.indexOf("Coba tebak") < p.caption.indexOf("Jawabannya"));
  assert.doesNotMatch(p.caption, /Tulis di komentar!\n/); // the video's own call line is not copied
  assert.ok((p.caption.match(/#\w+/g) ?? []).length <= 3);
});

test("2026-12-09 every script gives a post (only dated ones skipped), no two captions alike, digits not words", () => {
  const eps = readdirSync(dir).filter((f) => /^ep\d{3}-script\.ts$/.test(f)).map((f) => f.slice(0, 5));
  const caps = new Set();
  const skipped = [];
  for (const ep of eps) {
    const p = factPost(faktaSegments(script(ep)), Number(ep.slice(2)));
    if (!p) { skipped.push(ep); continue; }
    assert.doesNotMatch(p.caption, /(seribu|ratus|puluh|belas)/i, `${ep}: a number is still spelled out`);
    assert.doesNotMatch(p.caption, /lho/i, `${ep}: "lho" (OWNER_RULES F9)`);
    assert.ok(p.caption.length < 1500, `${ep}: caption too long (${p.caption.length})`);
    caps.add(p.caption);
  }
  assert.equal(caps.size, eps.length - skipped.length);
  // Ep010 (17 Nov meteor shower), Ep020 (13 Dec Geminid), Ep025 (22 Dec solstice) are dated: "nanti" goes stale
  assert.deepEqual(skipped, ["ep010", "ep020", "ep025"]);
});

test("2026-12-09 the asks rotate so consecutive posts don't read alike", () => {
  const segs = faktaSegments(script("ep032"));
  assert.notEqual(factPost(segs, 1).caption, factPost(segs, 2).caption);
});

test("2026-12-09 500-follower date from the last 14 days", () => {
  assert.deepEqual(followerEta([]), { followers: null, perDay: null, eta: null });
  assert.equal(followerEta([{ date: "2026-12-01", followers: 600 }]).eta, "reached");
  const h = [{ date: "2026-12-01", followers: 100 }, { date: "2026-12-11", followers: 200 }];
  assert.deepEqual(followerEta(h), { followers: 200, perDay: 10, eta: "2027-01-10" });
  assert.equal(followerEta([{ date: "2026-12-10", followers: 100 }, { date: "2026-12-11", followers: 101 }]).eta, null); // too short
  assert.equal(followerEta([{ date: "2026-12-01", followers: 100 }, { date: "2026-12-11", followers: 90 }]).eta, null); // falling
});

test("2026-12-09 weekly money paths: Country Flux YPP + lower tier, Facebook followers and 500 date, experiments", async () => {
  const { moneyPaths, growthReport } = await import("../growth.mjs");
  const { json } = growthReport({ date: "2026-12-14", channels: { countryballs: { name: "Country Flux", subscribers: 400, byType90: [{ creatorContentType: "SHORTS", views: 300000 }], byType365: [{ creatorContentType: "VIDEO_ON_DEMAND", estimatedMinutesWatched: 6000 }] } } });
  const md = moneyPaths({
    report: json,
    facebook: { rows: [{ date: "2026-12-01", followers: 100 }, { date: "2026-12-07", followers: 130 }, { date: "2026-12-14", followers: 170, page_post_engagements: 900 }] },
    fbPosts: { posts: [{ ep: "Ep014", at: "2026-12-12T04:40:00Z", link: "https://www.facebook.com/1" }] },
    experiments: [{ name: "End CTA A/B", channel: "countryballs", since: "2026-12-10", moves: "subs per 1,000 views" }],
    date: "2026-12-14",
  });
  assert.match(md, /Full YPP: subscribers \[########------------\] 40%/);
  assert.match(md, /Lower tier \(fan funding\): subscribers \[################----\] 80%/);
  assert.match(md, /Closer path now: Shorts views \(90 d\) \(3\.0% of the goal\)/);
  assert.match(md, /Followers: \*\*170\*\* .* \+40 in 7 days; 500 reached: about 2027-02-14 at 5\.4\/day/);
  assert.match(md, /post engagements 900/);
  assert.match(md, /Fact posts: 1 in the last 7 days, 1 in all; latest Ep014/);
  assert.match(md, /End CTA A\/B \(countryballs, since 2026-12-10\)/);
  assert.match(moneyPaths({ report: json, date: "2026-12-14" }), /No Facebook Page numbers yet/);
});

test("2026-12-09 the 19:40 fact post was missed (schedule never fired): the hourly health job starts it", async () => {
  const { fbPostDue } = await import("../rules.mjs");
  const at = (wib) => Date.parse(`${wib}+07:00`);
  // the missed evening: posting on, nothing posted, no run at all
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-09T20:15:00"), posts: [], runs: [] }).start, true);
  assert.equal(fbPostDue({ on: false, nowMs: at("2026-12-09T20:15:00") }).start, false);
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-09T23:15:00") }).start, false); // night: wait for 11:00
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T10:15:00") }).start, false);
  const posted = [{ ep: "Ep014", at: "2026-12-10T04:45:00Z" }];
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T15:15:00"), posts: posted }).start, false); // 1 of 1 today
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T15:15:00"), posts: posted, perDay: 2 }).start, false); // < 4 h
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T17:15:00"), posts: posted, perDay: 2 }).start, true);
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T12:15:00"), runs: [{ status: "queued", created_at: "2026-12-10T04:00:00Z" }] }).start, false);
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T12:15:00"), runs: [{ status: "completed", created_at: "2026-12-10T04:40:00Z" }] }).start, false); // 35 min ago
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T12:15:00"), runs: [{ status: "completed", created_at: "2026-12-10T02:40:00Z" }] }).start, true);
  assert.equal(fbPostDue({ on: true, nowMs: at("2026-12-10T12:15:00"), posts: [{ ep: "Ep014", at: "2026-12-10T04:00:00Z", test: true }] }).start, true); // tests don't count
});

test("2026-12-10 owner test B: the next 5 FaktaMantra Facebook Reels get content category ENTERTAINMENT, then stop", async () => {
  // audit 10 Dec: Page category "Education" -> every FaktaMantra Reel had content category OTHER (0-17 plays); the
  // working Pages' Reels have ENTERTAINMENT. One thing at a time: Reels only, the Page category stays.
  const { fbReelCategory } = await import("../rules.mjs");
  const cfg = "fakta:ENTERTAINMENT:5";
  const post = (i, extra = {}) => ({ channel: "fakta", platform: "facebook", ep: `Ep0${30 + i}`, at: `2026-12-1${i}T12:00:00Z`, ...extra });
  assert.equal(fbReelCategory({ cfg, channel: "fakta", platform: "facebook", posts: [] }), "ENTERTAINMENT");
  // older posts without a category do not count
  assert.equal(fbReelCategory({ cfg, channel: "fakta", platform: "facebook", posts: [post(1), post(2)] }), "ENTERTAINMENT");
  const four = [1, 2, 3, 4].map((i) => post(i, { category: "ENTERTAINMENT" }));
  assert.equal(fbReelCategory({ cfg, channel: "fakta", platform: "facebook", posts: four }), "ENTERTAINMENT");
  assert.equal(fbReelCategory({ cfg, channel: "fakta", platform: "facebook", posts: [...four, post(5, { category: "ENTERTAINMENT" })] }), null);
  // only that channel, only Facebook; off when the variable is empty or malformed
  assert.equal(fbReelCategory({ cfg, channel: "countryballs", platform: "facebook", posts: [] }), null);
  assert.equal(fbReelCategory({ cfg, channel: "fakta", platform: "instagram", posts: [] }), null);
  assert.equal(fbReelCategory({ cfg: "", channel: "fakta", platform: "facebook", posts: [] }), null);
  assert.equal(fbReelCategory({ cfg: "fakta:SOMETHING:5", channel: "fakta", platform: "facebook", posts: [] }), null);
  // test posts (drafts) never count
  assert.equal(fbReelCategory({ cfg: "fakta:ENTERTAINMENT:1", channel: "fakta", platform: "facebook", posts: [post(1, { category: "ENTERTAINMENT", test: true })] }), "ENTERTAINMENT");
});

test("2026-12-10 fact post 'MISSED' was a false alarm: the check must read the real record, not a run window", async () => {
  // Ep014 was posted 10:38 WIB by the fb-posts schedule (record ci/meta/fb-posts.json); the expectation only accepted
  // an fb-posts run created after 11:00 WIB, so the doctor said MISSED at 13:46.
  const { fbPostedOn, fbPostMissing } = await import("../rules.mjs");
  const posts = [{ ep: "Ep014", at: "2026-12-10T03:38:53.746Z", id: "x" }];
  assert.equal(fbPostedOn({ posts, day: "2026-12-10" }), true);
  assert.equal(fbPostedOn({ posts, day: "2026-12-11" }), false);
  assert.equal(fbPostedOn({ posts: [{ ...posts[0], test: true }], day: "2026-12-10" }), false);
  // 23:30 WIB the previous day (16:30 UTC) belongs to that WIB day
  assert.equal(fbPostedOn({ posts: [{ at: "2026-12-09T16:30:00Z" }], day: "2026-12-09" }), true);
  // the standing daily check: only when the posts are on, only from 22:00 WIB, only without a post that WIB day
  const at = (h) => Date.parse(`2026-12-10T${String(h - 7).padStart(2, "0")}:00:00Z`);
  assert.equal(fbPostMissing({ on: true, nowMs: at(22), posts }), false);
  assert.equal(fbPostMissing({ on: true, nowMs: at(22), posts: [] }), true);
  assert.equal(fbPostMissing({ on: true, nowMs: at(21), posts: [] }), false);
  assert.equal(fbPostMissing({ on: false, nowMs: at(22), posts: [] }), false);
});
