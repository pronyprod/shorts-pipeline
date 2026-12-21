// Preloaded by direct-upload-flow.test.mjs: Google Sheets, YouTube and the video download, kept in one JSON file
// (the uploader is a child process), so the whole upload job runs without touching anything real.
import { readFileSync, writeFileSync } from "node:fs";
const F = process.env.FAKE_STATE;
const load = () => JSON.parse(readFileSync(F, "utf8"));
const save = (s) => writeFileSync(F, JSON.stringify(s));
const json = (o, status = 200, headers = {}) => new Response(typeof o === "string" ? o : JSON.stringify(o), { status, headers });
const range = (r) => {
  const m = /^'(.+)'!([A-Z])(\d*):([A-Z])(\d*)$/.exec(r);
  return { tab: m[1], c1: m[2].charCodeAt(0) - 65, r1: Number(m[3] || 1), c2: m[4].charCodeAt(0) - 65, r2: Number(m[5] || 1e6) };
};
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  const s = load();
  if (u.host === "oauth2.googleapis.com") return json({ access_token: "fake" });
  if (u.host === "sheets.googleapis.com") {
    const { tab, c1, r1, c2, r2 } = range(decodeURIComponent(u.pathname.split("/values/")[1]));
    if (!s.tabs[tab]) return json("no tab", 400);
    if (o.method === "PUT") {
      JSON.parse(o.body).values.forEach((row, i) => {
        const t = (s.tabs[tab][r1 - 1 + i] ??= []);
        row.forEach((v, j) => { while (t.length < c1 + j) t.push(""); t[c1 + j] = String(v).replace(/^'/, ""); });
      });
      save(s);
      return json({});
    }
    const rows = s.tabs[tab].slice(r1 - 1, r2).map((r) => r.slice(c1, c2 + 1));
    while (rows.length && !rows.at(-1).some((x) => x)) rows.pop();
    return json({ values: rows });
  }
  if (u.host === "github.com") return s.downloadFails ? json("gone", 404) : new Response(Buffer.alloc(1100000), { status: 200, headers: { "content-length": "1100000" } });
  if (u.pathname.includes("/upload/youtube/v3/videos")) {
    if (o.method === "POST") {
      if (s.uploadFails) return json("backend error", 503);
      s.meta = JSON.parse(o.body); save(s);
      return json({}, 200, { location: "https://www.googleapis.com/upload/youtube/v3/videos?session=1" });
    }
    const id = `new${String(s.videos.length).padStart(8, "0")}`;
    s.videos.unshift({ id, snippet: { ...s.meta.snippet, publishedAt: new Date().toISOString() }, status: s.meta.status });
    save(s);
    return json({ id });
  }
  if (u.pathname.endsWith("/channels")) return json({ items: [{ contentDetails: { relatedPlaylists: { uploads: "UU" } } }] });
  if (u.pathname.endsWith("/playlistItems")) return json({ items: s.videos.map((v) => ({ contentDetails: { videoId: v.id } })) });
  if (u.pathname.endsWith("/videos")) return json({ items: s.videos.filter((v) => u.searchParams.get("id").split(",").includes(v.id)) });
  throw new Error(`fake: ${url}`);
};
