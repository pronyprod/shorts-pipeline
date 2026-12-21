// The whole direct-upload job (ci/yt-queue.mjs + ci/yt-upload.mjs) against fake Google services: one upload per row,
// never two, Zapier's tab only as the fallback (owner 21 Dec 2026).
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..", "..");
const H = ["Episode", "Title", "Description", "Video URL", "Publish at", "Added", "YouTube upload"];
const wib = (ms) => new Date(ms + 7 * 3600000).toISOString();
const slot = `${wib(Date.now() + 26 * 3600000).slice(0, 14)}00:00+07:00`;
const added = `${wib(Date.now() - 600000).slice(0, 16).replace("T", " ")} (Claude)`;
const row = (record = "") => ["Ep046", "Kota Ini", "Deskripsi", "https://github.com/x/y/releases/download/fakta-Ep046/Fakta_Ep046.mp4", slot, added, record];
const world = (rows, o = {}) => ({ tabs: Object.fromEntries(["Direct Countryballs", "Direct PomProds", "Direct Fakta", "Queue Countryballs", "Queue PomProds", "Queue Fakta"].map((t) => [t, [H, ["SAMPLE"], ...(t === "Direct Fakta" ? rows : [])]])), videos: [], ...o });
const key = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" });
const start = (state) => {
  const f = path.join(mkdtempSync(path.join(tmpdir(), "ytq-test-")), "state.json");
  writeFileSync(f, JSON.stringify(state));
  const run = (mode = "api") => spawnSync(process.execPath, ["ci/yt-queue.mjs"], { cwd: root, encoding: "utf8", env: { ...process.env, NODE_OPTIONS: `--import=${pathToFileURL(path.join(root, "ci/test/fixtures/fake-google.mjs"))}`, FAKE_STATE: f, CLAIM_WAIT_MS: "50", PROJECT_LOG_FILE: `${f}.log`, GITHUB_STEP_SUMMARY: "", HEALTH_DRY: "", UPLOAD_PATH: mode, SHEET_ID: "x", GOOGLE_SA_JSON: JSON.stringify({ client_email: "a@b", private_key: key }), YT_CLIENT_ID: "x", YT_CLIENT_SECRET: "x", YT_REFRESH_FAKTA: "x", YT_REFRESH_COUNTRYBALLS: "x", YT_REFRESH_WHATIF: "x" } });
  const now = () => JSON.parse(readFileSync(f, "utf8"));
  return { run, now, change: (fn) => { const s = now(); fn(s); writeFileSync(f, JSON.stringify(s)); }, rec: () => now().tabs["Direct Fakta"][2][6] };
};

test("a queued row is uploaded once, scheduled for its slot, and a second run does nothing", () => {
  const w = start(world([row()]));
  const r = w.run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const v = w.now().videos;
  assert.equal(v.length, 1);
  assert.equal(v[0].status.privacyStatus, "private");
  assert.equal(Date.parse(v[0].status.publishAt), Date.parse(slot));
  assert.equal(v[0].snippet.categoryId, "27");
  assert.equal(v[0].snippet.description, "Deskripsi");
  assert.ok(!("containsSyntheticMedia" in v[0].status), "as Zapier did");
  assert.match(w.rec(), /^api new00000000 /);
  w.run();
  assert.equal(w.now().videos.length, 1);
  assert.equal(w.now().tabs["Queue Fakta"].length, 2, "Zapier's tab stays empty");
});
test("the record was lost after the upload: the video is found on the channel, not uploaded again", () => {
  const w = start(world([row()]));
  w.run();
  w.change((s) => { s.tabs["Direct Fakta"][2][6] = ""; });
  w.run();
  assert.equal(w.now().videos.length, 1);
  assert.match(w.rec(), /^found new00000000 /);
});
test("two failed tries, then Zapier gets the row once; switching back to api does not upload it again", () => {
  const w = start(world([row()], { uploadFails: true }));
  assert.equal(w.run().status, 1);
  assert.match(w.rec(), /^failed 1 /);
  assert.equal(w.now().tabs["Queue Fakta"].length, 2, "not handed over yet");
  w.run();
  assert.match(w.rec(), /^failed 2 /);
  w.run();
  assert.match(w.rec(), /^zapier /);
  assert.deepEqual(w.now().tabs["Queue Fakta"][2].slice(0, 6), row().slice(0, 6));
  w.change((s) => { s.uploadFails = false; });
  w.run();
  assert.equal(w.now().videos.length, 0);
  assert.equal(w.now().tabs["Queue Fakta"].length, 3);
});
test("another job holds the row: nothing happens", () => {
  const w = start(world([row(`claim other-1 1 ${new Date().toISOString()}`)]));
  w.run();
  assert.equal(w.now().videos.length, 0);
});
test("switched off (UPLOAD_PATH=zapier): the row goes to Zapier's tab as before", () => {
  const w = start(world([row()]));
  w.run("zapier");
  assert.equal(w.now().videos.length, 0);
  assert.equal(w.now().tabs["Queue Fakta"][2][3], row()[3]);
});
test("a row an older run wrote into Zapier's tab is copied as uploaded by Zapier, never uploaded directly", () => {
  const w = start(world([]));
  w.change((s) => s.tabs["Queue Fakta"].push(row().slice(0, 6)));
  w.run();
  assert.equal(w.now().videos.length, 0);
  assert.match(w.rec(), /^zapier /);
});
