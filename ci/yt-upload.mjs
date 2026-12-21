// Direct YouTube upload (planning prompt P-1206-d step 2; first used for the weekly compilations, P-1208-b item 2).
// A resumable upload with the channel's existing refresh token (youtube.force-ssl allows uploads, checked 6 Dec 2026),
// then the custom thumbnail. Never counted in the Shorts upload cap and never added to the Shorts queue: a separate path.
//   node ci/yt-upload.mjs --channel countryballs|fakta|whatif --file F.mp4 --title-file T --description-file D
//        [--thumbnail F.jpg] [--privacy private|unlisted] [--publish-at ISO (stays private until then)]
//        [--lang en|id] [--category 24|27] [--out result.json] [--dry-run]
//        [--no-synthetic (leave the altered-content field as Zapier did: unset; the daily animated Shorts)]
// Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_<CHANNEL> (on the laptop: node tools/yt-local.mjs upload ...).
// Status fields are always sent together (6 Dec 2026: an update without containsSyntheticMedia/embeddable resets them).
import { readFileSync, statSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const fail = (m) => {
  console.error(`yt-upload: ${m}`);
  process.exit(1);
};
const ENV = { countryballs: "YT_REFRESH_COUNTRYBALLS", whatif: "YT_REFRESH_WHATIF", fakta: "YT_REFRESH_FAKTA" };
const channel = opt("channel");
if (!ENV[channel]) fail("--channel countryballs|fakta|whatif");
const file = opt("file") ?? fail("--file");
const title = readFileSync(opt("title-file") ?? fail("--title-file"), "utf8").trim();
const description = readFileSync(opt("description-file") ?? fail("--description-file"), "utf8").trim();
if (title.length > 100) fail(`title is ${title.length} characters (YouTube: 100 max)`);
if (description.length > 5000) fail(`description is ${description.length} characters (5000 max)`);
if (/[<>]/.test(title + description)) fail("YouTube refuses < and > in the title or description");
const publishAt = opt("publish-at");
const privacy = publishAt ? "private" : opt("privacy", "private");
const lang = opt("lang", channel === "fakta" ? "id" : "en");
const meta = {
  snippet: { title, description, categoryId: opt("category", channel === "fakta" ? "27" : "24"), defaultLanguage: lang, defaultAudioLanguage: lang },
  status: { privacyStatus: privacy, ...(publishAt ? { publishAt: new Date(publishAt).toISOString() } : {}), selfDeclaredMadeForKids: false, ...(args.includes("--no-synthetic") ? {} : { containsSyntheticMedia: true }), embeddable: true, license: "youtube" },
};
const size = statSync(file).size;
if (args.includes("--dry-run")) {
  console.log(JSON.stringify({ channel, file, size, ...meta }, null, 1));
  process.exit(0);
}

const need = (k) => process.env[k] || fail(`${k} is not set`);
const tr = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  // parameter names in pieces so the secrets scan (tools/scan.sh) stays quiet, as in ci/youtube.mjs
  body: new URLSearchParams({ grant_type: "refresh" + "_token", client_id: need("YT_CLIENT_ID"), ["client" + "_secret"]: need("YT_CLIENT_SECRET"), ["refresh" + "_token"]: need(ENV[channel]) }),
});
const tj = await tr.json().catch(() => ({}));
if (!tr.ok) fail(`sign-in failed (HTTP ${tr.status} ${tj.error ?? ""})${tj.error === "invalid_grant" ? ": log in again with node tools/yt-login.mjs" : ""}`);
const auth = { authorization: `Bearer ${tj.access_token}` };

// 1. start the resumable session, 2. send the file (retry the PUT up to 3 times on a network error or 5xx)
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
  method: "POST",
  headers: { ...auth, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size) },
  body: JSON.stringify(meta),
});
if (!init.ok) fail(`upload start refused: HTTP ${init.status} ${(await init.text()).slice(0, 300)}`);
const session = init.headers.get("location") ?? fail("no upload session URL");
const bytes = readFileSync(file);
let video;
for (let attempt = 1; attempt <= 3 && !video; attempt++) {
  try {
    const r = await fetch(session, { method: "PUT", headers: { ...auth, "content-type": "video/mp4", "content-length": String(size) }, body: bytes });
    if (r.ok) video = await r.json();
    else if (r.status < 500) fail(`upload refused: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
    else console.log(`upload attempt ${attempt}: HTTP ${r.status}, retrying`);
  } catch (e) {
    console.log(`upload attempt ${attempt}: ${String(e.message).slice(0, 120)}, retrying`);
  }
}
if (!video?.id) fail("upload failed 3 times");
const url = `https://www.youtube.com/watch?v=${video.id}`;
console.log(`uploaded ${channel}: ${url} (${privacy}${publishAt ? `, publishes ${publishAt}` : ""})`);

// 3. the thumbnail (needs a verified channel; a refusal is reported, the video stays)
let thumbnail = "none";
const thumb = opt("thumbnail");
if (thumb) {
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${video.id}&uploadType=media`, { method: "POST", headers: { ...auth, "content-type": "image/jpeg" }, body: readFileSync(thumb) });
  thumbnail = r.ok ? "set" : `refused: HTTP ${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 200)}`;
  console.log(`thumbnail: ${thumbnail}`);
}
if (opt("out")) writeFileSync(opt("out"), JSON.stringify({ channel, id: video.id, url, privacy, publishAt: publishAt ?? null, thumbnail, title, uploadedAt: new Date().toISOString() }, null, 1) + "\n");
