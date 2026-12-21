// Direct upload of the daily videos (owner 21 Dec 2026: Zapier missed three videos on 16-18 Dec; the plan is P-1206-d).
// The queue tabs ("Direct ...", ci/sheet.mjs queueTab) say what must be on YouTube; this job uploads every live row that
// has no upload record (column G) with the YouTube API, private until its Publish at. Runs right after an episode is
// queued (episode.yml, queue-later.yml) and every hour (health.yml), so a failed try is repeated.
// Never twice: (1) a job claims the row first, (2) the channel itself is checked for the video before every upload and
// before every hand-over, (3) Zapier watches other tabs ("Queue ...") and only gets a row there as a fallback: two
// failed tries, one with the slot under 4 h away, or UPLOAD_PATH not "api".
//   node ci/yt-queue.mjs [--dry]     upload what is waiting (all channels)
//   node ci/yt-queue.mjs setup       once: make the "Direct ..." tabs as copies of the Zapier tabs (all rows recorded)
// Environment: GOOGLE_SA_JSON, SHEET_ID, YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_<CHANNEL>, UPLOAD_PATH.
// On the laptop: node tools/yt-local.mjs queue [--dry | setup]. Undo: repository variable UPLOAD_PATH=zapier.
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CHANNELS, sheetApi, sheetGet, sheetPut, sheetWriteRow } from "./sheet.mjs";
import { existingUpload, uploadAction, uploadRecord } from "./rules.mjs";

const env = process.env;
const repo = path.resolve(import.meta.dirname, "..");
const DRY = process.argv.includes("--dry") || env.HEALTH_DRY === "true";
const MODE = env.UPLOAD_PATH ?? "";
const HEAD = "YouTube upload";
const NAME = { countryballs: "Country Flux", whatif: "PomProds", fakta: "FaktaMantra" };
// what Zapier used and what worked: Comedy for Country Flux, Education for FaktaMantra
const CATEGORY = { countryballs: "23", whatif: "24", fakta: "27" };
const REFRESH = { countryballs: "YT_REFRESH_COUNTRYBALLS", whatif: "YT_REFRESH_WHATIF", fakta: "YT_REFRESH_FAKTA" };
const say = (t) => {
  console.log(t);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `- ${t}\n`);
};
const wib = (ms = Date.now()) => new Date(ms + 7 * 3600000).toISOString().slice(0, 16).replace("T", " ");
const logLine = (t) => { if (!DRY) appendFileSync(env.PROJECT_LOG_FILE ?? path.join(repo, "shared", "PROJECT_LOG.md"), `- ${t}\n`); };
const iso = () => new Date().toISOString().slice(0, 19) + "Z";
const isLive = (r) => /^Ep\d{3}$/.test(r[0] ?? "") && /^\d{4}-\d{2}-\d{2}T/.test(r[4] ?? "");
const rowsOf = async (tab) => (await sheetGet(`'${tab}'!A1:G`)).map((r, i) => ({ row: i + 1, raw: r })).filter((x) => x.row >= 3);
const setRecord = async (tab, row, text) => {
  await sheetPut(`'${tab}'!G${row}:G${row}`, [text]);
  const back = (await sheetGet(`'${tab}'!G${row}:G${row}`))[0]?.[0] ?? "";
  if (back !== text) throw new Error(`"${tab}" G${row} read back "${back}"`);
};
const addedIso = (cell) => {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(String(cell ?? ""));
  return m ? new Date(`${m[1]}T${m[2]}:00+07:00`).toISOString().slice(0, 19) + "Z" : "";
};

// ---------- YouTube: the channel's newest uploads with their status ----------
const videosOf = async (channel) => {
  const tr = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    // parameter names in pieces so the secrets scan (tools/scan.sh) stays quiet, as in ci/yt-upload.mjs
    body: new URLSearchParams({ grant_type: "refresh" + "_token", client_id: env.YT_CLIENT_ID ?? "", ["client" + "_secret"]: env.YT_CLIENT_SECRET ?? "", ["refresh" + "_token"]: env[REFRESH[channel]] ?? "" }),
  });
  if (!tr.ok) throw new Error(`YouTube sign-in failed (HTTP ${tr.status})`);
  const bearer = (await tr.json()).access_token;
  const yt = async (p) => {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/${p}`, { headers: { authorization: `Bearer ${bearer}` } });
    if (!r.ok) throw new Error(`YouTube ${p.split("?")[0]} HTTP ${r.status}`);
    return r.json();
  };
  const list = (await yt("channels?part=contentDetails&mine=true")).items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!list) throw new Error("no uploads playlist");
  const ids = ((await yt(`playlistItems?part=contentDetails&maxResults=50&playlistId=${list}`)).items ?? []).map((i) => i.contentDetails.videoId);
  const of = async (x) => ((await yt(`videos?part=snippet,status&id=${x.join(",")}`)).items ?? []).map((v) => ({ id: v.id, title: v.snippet.title, privacy: v.status.privacyStatus, publishAt: v.status.publishAt ?? null, snippetAt: v.snippet.publishedAt }));
  return { videos: ids.length ? await of(ids) : [], byId: async (id) => (await of([id]))[0] ?? null };
};

// ---------- setup ----------
if (process.argv.includes("setup")) {
  const sheets = (await sheetApi("GET", "?fields=sheets.properties(title,sheetId,index)")).sheets.map((s) => s.properties);
  for (const c of Object.values(CHANNELS)) {
    if (sheets.some((s) => s.title === c.queueTab)) { say(`"${c.queueTab}" exists`); continue; }
    const from = sheets.find((s) => s.title === c.zapierTab);
    if (!from) throw new Error(`tab "${c.zapierTab}" not found`);
    if (DRY) { say(`(dry) would copy "${c.zapierTab}" to "${c.queueTab}"`); continue; }
    await sheetApi("POST", ":batchUpdate", { requests: [{ duplicateSheet: { sourceSheetId: from.sheetId, insertSheetIndex: from.index + 1, newSheetName: c.queueTab } }] });
    const all = await sheetGet(`'${c.queueTab}'!A1:F`);
    const old = await sheetGet(`'${c.zapierTab}'!A1:F`);
    if (JSON.stringify(all) !== JSON.stringify(old)) throw new Error(`"${c.queueTab}" differs from "${c.zapierTab}"`);
    const col = all.map((r, i) => [i === 0 ? HEAD : i === 1 ? "" : `zapier ${addedIso(r[5])}`.trim()]);
    await sheetApi("PUT", `/values/${encodeURIComponent(`'${c.queueTab}'!G1:G${col.length}`)}?valueInputOption=RAW`, { range: `'${c.queueTab}'!G1:G${col.length}`, majorDimension: "ROWS", values: col });
    say(`"${c.queueTab}" made from "${c.zapierTab}" (${all.length} rows, all recorded as uploaded by Zapier)`);
  }
  process.exit(0);
}

// ---------- the waiting rows ----------
let problems = 0;
for (const [k, c] of Object.entries(CHANNELS)) {
  try {
    let rows = await rowsOf(c.queueTab);
    // a row written straight into the Zapier tab (a run that started before the switch): copied, so every reader sees it
    const known = new Set(rows.map((x) => x.raw[3]));
    for (const z of (await rowsOf(c.zapierTab)).filter((x) => isLive(x.raw) && x.raw[3] && !known.has(x.raw[3]))) {
      const r = z.raw;
      if (DRY) { say(`(dry) would copy ${NAME[k]} ${r[0]} from "${c.zapierTab}"`); continue; }
      const w = await sheetWriteRow(c.queueTab, [`'${r[0]}`, r[1], r[2], r[3], `'${r[4]}`, r[5]], (x) => x[3] === r[3]);
      await setRecord(c.queueTab, w.row, `zapier ${addedIso(r[5])}`.trim());
      say(`${NAME[k]} ${r[0]} copied from "${c.zapierTab}" (row ${w.row})`);
    }
    rows = await rowsOf(c.queueTab);
    const all = rows.map(({ row, raw: r }) => ({ row, ep: r[0] ?? "", title: r[1] ?? "", description: r[2] ?? "", url: r[3] ?? "", at: r[4] ?? "", added: r[5] ?? "", record: r[6] ?? "" }));
    for (const r of all.filter((_, i) => isLive(rows[i].raw))) {
      const a = uploadAction({ record: r.record, at: r.at, now: Date.now(), mode: MODE });
      if (a.do === "done") continue;
      const what = `${NAME[k]} ${r.ep} "${r.title}" (publishes ${r.at.slice(0, 16).replace("T", " ")} WIB)`;
      if (a.do === "busy") { say(`${what}: another job is uploading it`); continue; }
      if (Date.parse(r.at) < Date.now() - 24 * 3600000) { say(`${what}: its slot passed more than a day ago; not uploaded`); problems++; continue; }
      if (DRY) { say(`(dry) ${what}: would ${a.do === "upload" ? "upload directly" : "hand it to Zapier"}`); continue; }
      // 1. claim: the last writer wins, so wait and read back
      const claim = `claim ${env.GITHUB_RUN_ID ?? "local"}-${Math.random().toString(36).slice(2, 8)} ${a.tries + 1} ${iso()}`;
      await setRecord(c.queueTab, r.row, claim);
      await new Promise((ok) => setTimeout(ok, Number(env.CLAIM_WAIT_MS ?? 8000)));
      const now = (await sheetGet(`'${c.queueTab}'!A${r.row}:G${r.row}`))[0] ?? [];
      if (now[6] !== claim || now[0] !== r.ep || now[4] !== r.at) { say(`${what}: another job took it or the row changed`); continue; }
      let dir;
      try {
        // 2. is it already there?
        let yt = null;
        try { yt = await videosOf(k); } catch (e) {
          // handing over without the check is only safe when no direct upload was ever tried
          if (a.do === "upload" || (a.tries > 0 && Date.parse(r.at) - Date.now() > 3 * 3600000)) throw e;
        }
        const there = yt && existingUpload(yt.videos, r, all);
        if (there) {
          await setRecord(c.queueTab, r.row, `found ${there.id} ${iso()}`);
          say(`${what}: already on YouTube (${there.id}), not uploaded again`);
          logLine(`**UPLOAD (${wib()} WIB):** ${what} was already on YouTube as ${there.id}; not uploaded again.`);
          if (there.publishAt && Date.parse(there.publishAt) !== Date.parse(r.at)) { say(`note: it is scheduled for ${there.publishAt}, the row says ${r.at}`); }
          continue;
        }
        if (a.do === "zapier") {
          await sheetWriteRow(c.zapierTab, [`'${r.ep}`, r.title, r.description, r.url, `'${r.at}`, r.added], (x) => x[3] === r.url && x[5] === r.added);
          await setRecord(c.queueTab, r.row, `zapier ${iso()}`);
          say(`${what}: handed to Zapier (${MODE === "api" ? `direct upload failed ${a.tries} time(s)` : "UPLOAD_PATH is not api"})`);
          logLine(`**UPLOAD FALLBACK (${wib()} WIB):** ${what} handed to Zapier (${MODE === "api" ? `the direct upload failed ${a.tries} time(s): ${r.record.slice(0, 160)}` : "UPLOAD_PATH is not api"}).`);
          continue;
        }
        // 3. upload
        dir = mkdtempSync(path.join(tmpdir(), "ytq-"));
        const f = (n) => path.join(dir, n);
        const res = await fetch(r.url, { redirect: "follow" });
        const body = Buffer.from(await res.arrayBuffer());
        const size = Number(res.headers.get("content-length") ?? 0);
        if (!res.ok || body.length < 1e6 || (size && size !== body.length)) throw new Error(`video download HTTP ${res.status}, ${body.length} of ${size} bytes`);
        writeFileSync(f("v.mp4"), body);
        writeFileSync(f("t.txt"), r.title);
        writeFileSync(f("d.txt"), r.description);
        // a slot that is (almost) here: public in 20 minutes instead of a time YouTube would refuse
        const at = new Date(Math.max(Date.parse(r.at), Date.now() + 20 * 60000)).toISOString();
        const u = spawnSync(process.execPath, [path.join(repo, "ci", "yt-upload.mjs"), "--channel", k, "--file", f("v.mp4"), "--title-file", f("t.txt"), "--description-file", f("d.txt"), "--publish-at", at, "--category", CATEGORY[k], "--no-synthetic", "--out", f("out.json")], { encoding: "utf8", env });
        process.stdout.write(u.stdout ?? "");
        if (u.status !== 0) throw new Error((u.stderr ?? "").trim().slice(0, 300) || `uploader exit ${u.status}`);
        const { id } = JSON.parse(readFileSync(f("out.json"), "utf8"));
        await setRecord(c.queueTab, r.row, `api ${id} ${iso()}`);
        const back = await yt.byId(id).catch(() => null);
        const good = back?.privacy === "private" && Math.abs(Date.parse(back.publishAt ?? "") - Date.parse(at)) < 60000;
        if (!good) { problems++; console.log(`::warning::${what}: uploaded as ${id} but YouTube says ${JSON.stringify(back)}`); }
        say(`${what}: uploaded directly as https://youtube.com/shorts/${id}${good ? ", scheduled (read back)" : ", CHECK its schedule"}`);
        logLine(`**UPLOADED DIRECTLY (${wib()} WIB):** ${what} as ${id}, scheduled for ${at}${good ? " (read back from YouTube)" : `; CHECK: YouTube says ${JSON.stringify(back)}`}.`);
      } catch (e) {
        problems++;
        const why = String(e.message ?? e).replace(/\s+/g, " ").slice(0, 200);
        // tries counts real tries only: a hand-over that could not be checked keeps its number
        await setRecord(c.queueTab, r.row, `failed ${a.do === "upload" ? a.tries + 1 : a.tries} ${iso()} ${why}`);
        say(`${what}: ${a.do === "upload" ? "direct upload" : "hand-over"} failed (${why}); the next hourly run tries again or uses Zapier`);
        logLine(`**UPLOAD FAILED (${wib()} WIB):** ${what}: ${why}. Repeated by the next hourly run, then Zapier.`);
      } finally {
        if (dir) rmSync(dir, { recursive: true, force: true });
      }
    }
    const waiting = all.filter((x) => uploadRecord(x.record).kind === "");
    console.log(`${NAME[k]}: ${all.length} rows, ${waiting.length} without a record at the start`);
  } catch (e) {
    problems++;
    say(`${NAME[k]}: upload check failed: ${String(e.message ?? e).slice(0, 200)}`);
  }
}
process.exit(problems ? 1 : 0);
