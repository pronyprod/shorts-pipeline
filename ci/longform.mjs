// Original long-form Country Flux episodes, "Flag Family explained" (owner 28 Dec 2026: "Ya, bangun 2 episode uji";
// shared/OWNER_RULES.md L1-L5). A 6-10 min 16:9 video built from our own pieces, never re-cut Shorts:
//   "talk" parts: voiced lines (Kokoro, free) with the scene library (fakta-video CompilationExtra: flag reveals, map
//     zooms, timelines, numbers; every named flag on screen; a new visual every 2-3 s), the same as compilation extras;
//   "rounds" parts: a Flag Family quiz with the channel's countryballs (an episode lfNNNx in countryballs-video, no music
//     of its own), framed in the middle of the wide picture.
// One music track runs under everything (ducked under the voice), chapters, a thumbnail and a description with sources.
//   node ci/longform.mjs check  --id lf001    script checks only (countryballs-video/longform/lf001.json)
//   node ci/longform.mjs build  --id lf001    voice, render, join, checks -> ci-out/longform/lf001/
//   node ci/longform.mjs upload --id lf001    PRIVATE upload only (L1: the owner OKs before anything goes public)
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LONGFORM_SEC, longformEstimateSec, longformScriptProblems, musicGapProblems, musicLoopRange } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i > 0 ? args[i + 1] : d;
};
const id = opt("id");
if (!/^lf\d{3}$/.test(String(id))) throw new Error("--id lf001");
const project = path.join(repo, "countryballs-video");
const script = JSON.parse(readFileSync(path.join(project, "longform", `${id}.json`), "utf8"));
const work = path.join(repo, "ci-out", "longform", id);
for (const d of ["parts", "voice"]) mkdirSync(path.join(work, d), { recursive: true });
const W = 1920;
const H = 1080;
const FPS = 30;
const ACCENT = "0xFFD23F";
const run = (bin, a, cwd = work) => {
  const r = spawnSync(bin, a, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${bin} ${a.slice(0, 6).join(" ")} ...: ${String(r.stderr).slice(-600)}`);
  return r.stdout + r.stderr;
};
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const mapCodes = new Set(JSON.stringify(JSON.parse(readFileSync(path.join(repo, "fakta-video", "src", "data", "countries.json"), "utf8"))).match(/"[A-Z]{3}"/g).map((x) => x.slice(1, -1)));
const problems = longformScriptProblems({ script, mapCodes });
for (const p of problems) console.log(`PROBLEM: ${p}`);
if (problems.length) process.exit(1);
if (cmd === "check") {
  console.log(`script checks pass: "${script.title}", about ${ts(longformEstimateSec(script))}`);
  process.exit(0);
}

// ---------------------------------------------------------------- upload (L1: private, no publish time, once)
if (cmd === "upload") {
  const done = path.join(work, "upload.json");
  // the committed record (countryballs-video/longform/uploads.json) stops any session on any machine (G9)
  const REC = path.join(project, "longform", "uploads.json");
  const rec = existsSync(REC) ? JSON.parse(readFileSync(REC, "utf8")) : {};
  if (rec[id]) throw new Error(`already uploaded as ${rec[id].url}: never twice (G9)`);
  if (existsSync(done)) throw new Error(`already uploaded (${JSON.parse(readFileSync(done, "utf8")).url}): never twice (G9)`);
  const up = ["--channel", "countryballs", "--file", path.join(work, "longform.mp4"), "--title-file", path.join(work, "title.txt"), "--description-file", path.join(work, "description.txt"), "--thumbnail", path.join(work, "thumbnail.jpg"), "--privacy", "private", "--out", done];
  const r = process.env.YT_REFRESH_COUNTRYBALLS
    ? spawnSync(process.execPath, [path.join(repo, "ci", "yt-upload.mjs"), ...up], { stdio: "inherit" })
    : spawnSync(process.execPath, [path.join(repo, "tools", "yt-local.mjs"), "upload", ...up], { stdio: "inherit", cwd: repo });
  if (r.status !== 0) throw new Error(`upload failed (exit ${r.status})`);
  const u = JSON.parse(readFileSync(done, "utf8"));
  rec[id] = { id: u.id ?? String(u.url).split("v=")[1], url: u.url, title: u.title, privacy: "private", uploadedAt: new Date().toISOString(), public: "only after the owner's OK (OWNER_RULES L1)" };
  writeFileSync(REC, `${JSON.stringify(rec, null, 1)}\n`);
  console.log(`uploaded PRIVATE: ${u.url} (recorded in countryballs-video/longform/uploads.json: commit it)`);
  process.exit(0);
}
if (cmd !== "build") throw new Error("check | build | upload");

// ---------------------------------------------------------------- build
const fontSrc = ["C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"].find((f) => existsSync(f));
copyFileSync(fontSrc, path.join(work, "font.ttf"));
const font = "font.ttf";

// voice: Kokoro, one call per sentence, lines on a timeline with 0.3 s between them
const req = createRequire(path.join(project, "package.json"));
let tts;
const say = async (vid, text) => {
  const f = path.join(work, "voice", `${vid}.wav`);
  const tf = `${f}.txt`;
  if (!existsSync(f) || !existsSync(tf) || readFileSync(tf, "utf8") !== text) {
    tts ??= await (await import(pathToFileURL(req.resolve("kokoro-js")).href)).KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
    await (await tts.generate(text, { voice: script.voice ?? "am_michael", speed: script.speed ?? 1 })).save(f);
    writeFileSync(tf, text);
  }
  return { file: f, sec: dur(f) };
};
const LEAD = 0.35;
const GAP = 0.3;
const voiceTrack = async (vid, lines) => {
  let t = LEAD;
  const placed = [];
  for (const [i, text] of lines.entries()) {
    const v = await say(`${vid}_${i}`, text);
    placed.push({ ...v, from: t, to: t + v.sec });
    t += v.sec + GAP + (lines.pauses?.[i] ?? 0);
  }
  const end = placed.at(-1).to + 0.6;
  const out = path.join(work, "voice", `${vid}.wav`);
  const inputs = placed.flatMap((p) => ["-i", p.file]);
  const f = placed.map((p, i) => `[${i}:a]aresample=48000,adelay=${Math.round(p.from * 1000)}|${Math.round(p.from * 1000)}[d${i}]`).join(";");
  run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", `${f};${placed.map((_, i) => `[d${i}]`).join("")}amix=inputs=${placed.length}:normalize=0,apad,atrim=0:${end.toFixed(3)},loudnorm=I=-16:TP=-3:LRA=11,aresample=48000[a]`, "-map", "[a]", "-ac", "1", out]);
  return { file: out, sec: end, lines: placed };
};

// music: one track running on across every part, ducked under the voice
// the music is not in the repo in the clear (ci/setup.sh decrypts it on the runner; the laptop keeps it in remotion-studio)
const musicDir = [path.join(project, "public", "music", "norm"), path.join(repo, "..", "remotion-studio", "countryballs-video", "public", "music", "norm")].find((d) => existsSync(d));
const track = musicDir && path.join(musicDir, script.music);
if (!track || !existsSync(track)) throw new Error(`no music file ${script.music} in countryballs-video/public/music/norm`);
// loop only the audible part (lf001, 28 Dec 2026: the track's silent last 4 s made a 2 s music gap at the loop point)
const msil = run("ffmpeg", ["-hide_banner", "-i", track, "-af", "silencedetect=noise=-40dB:d=0.3", "-f", "null", "-"]);
const ms = [...msil.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((x) => ({ start: Number(x[1]), end: Number(x[2]) }));
const range = musicLoopRange(dur(track), ms);
const loop = path.join(work, "music_loop.wav");
run("ffmpeg", ["-y", "-v", "error", "-i", track, "-af", `atrim=${range.from.toFixed(3)}:${range.to.toFixed(3)},asetpts=N/SR/TB,afade=t=in:d=0.05,afade=t=out:st=${(range.to - range.from - 0.05).toFixed(3)}:d=0.05`, "-ar", "48000", "-ac", "2", loop]);
const trackSec = dur(loop);
let musicAt = 0;
const musicFor = (sec) => {
  const at = musicAt % trackSec;
  musicAt += sec;
  return ["-stream_loop", "-1", "-ss", at.toFixed(3), "-i", loop];
};
const duck = (m, v, sec, musicDb = -10) =>
  `[${m}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${musicDb}dB,afade=t=in:d=0.25[mu];[${v}:a]aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[sc][vo];[mu][sc]sidechaincompress=threshold=0.015:ratio=14:attack=25:release=450[duck];[duck][vo]amix=inputs=2:duration=first:normalize=0,atrim=0:${sec.toFixed(3)},afade=t=out:st=${(sec - 0.25).toFixed(3)}:d=0.25[a]`;
const enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"];

// the scene library's public folder: the channel's flags (+ the long-form's own historical flags) and the map
const rpub = path.join(work, "rpub");
for (const d of ["flags", "maps"]) mkdirSync(path.join(rpub, d), { recursive: true });
for (const dir of [path.join(project, "public", "flags", "4x3"), path.join(project, "longform", "flags")])
  if (existsSync(dir)) for (const f of readdirSync(dir)) copyFileSync(path.join(dir, f), path.join(rpub, "flags", f));
if (!existsSync(path.join(rpub, "maps", "bluemarble.jpg"))) copyFileSync(path.join(repo, "fakta-video", "public", "maps", "bluemarble.jpg"), path.join(rpub, "maps", "bluemarble.jpg"));
const regionName = new Intl.DisplayNames(["en"], { type: "region" });
const gl = process.platform === "linux" ? ["--gl=swangle"] : [];
const sceneRender = (pid, props) => {
  const out = path.join(work, "parts", `${pid}_v.mp4`);
  const pf = path.join(work, "parts", `${pid}_props.json`);
  writeFileSync(pf, JSON.stringify(props));
  run(process.execPath, [path.join(repo, "fakta-video", "node_modules", "@remotion", "cli", "remotion-cli.js"), "render", "src/index.ts", "CompilationExtra", out, `--props=${pf}`, `--public-dir=${rpub}`, "--muted", "--log=error", ...gl], path.join(repo, "fakta-video"));
  return out;
};
const beatsOf = (sentences, voice) => {
  const out = [];
  for (const [i, s] of sentences.entries()) {
    const from = i === 0 ? 0 : voice.lines[i].from - GAP / 2;
    const to = i === sentences.length - 1 ? voice.sec : voice.lines[i + 1].from - GAP / 2;
    const bs = s.beats;
    for (const [j, b] of bs.entries()) {
      const flags = (s.flags ?? []).map((f) => ({ iso2: f.iso2, label: f.label ?? regionName.of((f.as ?? f.iso2).toUpperCase()) }));
      out.push({ ...b, flags, from: from + ((to - from) * j) / bs.length, to: from + ((to - from) * (j + 1)) / bs.length });
    }
  }
  return out;
};
const talkPart = async (pid, p) => {
  const lines = p.sentences.map((s) => s.say);
  lines.pauses = p.sentences.map((s) => s.pause ?? 0);
  const voice = await voiceTrack(pid, lines);
  const v = sceneRender(pid, { seconds: voice.sec, beats: beatsOf(p.sentences, voice), title: p.screen ?? p.chapter, left: p.left ?? "" });
  const out = `parts/${pid}.mp4`;
  run("ffmpeg", ["-y", "-v", "error", "-i", path.relative(work, v), ...musicFor(voice.sec), "-i", path.relative(work, voice.file), "-filter_complex", `[0:v]fps=${FPS},format=yuv420p[v];${duck(1, 2, voice.sec)}`, "-map", "[v]", "-map", "[a]", "-t", voice.sec.toFixed(3), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};
// a Flag Family quiz with our countryballs (vertical, its voices and SFX, no music of its own), in the middle of the
// wide frame on its blurred copy, the chapter title left and right; the running music under it
const roundsPart = (pid, p) => {
  const comp = p.episode.toUpperCase();
  const v = path.join(work, "parts", `${pid}_r.mp4`);
  run(process.execPath, [path.join(project, "node_modules", "@remotion", "cli", "remotion-cli.js"), "render", "src/index.ts", comp, v, "--log=error", ...gl], project);
  const sec = dur(v);
  writeFileSync(path.join(work, `parts/${pid}_l.txt`), p.left ?? "GUESS\nTHE KID");
  writeFileSync(path.join(work, `parts/${pid}_rt.txt`), (p.screen ?? p.chapter).toUpperCase().replace(/ /g, "\n"));
  const VW = Math.round((H * 9) / 16);
  const side = Math.round((W + VW) / 2);
  const out = `parts/${pid}.mp4`;
  run("ffmpeg", ["-y", "-v", "error", "-i", path.relative(work, v), ...musicFor(sec), "-filter_complex",
    `[0:v]split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2,eq=brightness=-0.3[bg];[b]scale=-2:${H}[fg];[bg][fg]overlay=(W-w)/2:0,drawtext=fontfile=${font}:textfile=parts/${pid}_l.txt:expansion=none:fontsize=110:fontcolor=${ACCENT}:borderw=8:bordercolor=black:line_spacing=12:x=(w-${VW})/4-text_w/2:y=(h-text_h)/2,drawtext=fontfile=${font}:textfile=parts/${pid}_rt.txt:expansion=none:fontsize=84:fontcolor=white:borderw=6:bordercolor=black:line_spacing=14:x=${side}+(${W - side}-text_w)/2:y=(h-text_h)/2,fps=${FPS},format=yuv420p[v];` +
      // the round's own sound is loud and short; the music sits under it a bit lower than under the narration
      `${duck(1, 0, sec, -13)}`,
    "-map", "[v]", "-map", "[a]", "-t", sec.toFixed(3), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)), raw: v };
};

const parts = [];
const chapters = [];
let roundsRaw = null;
let t = 0;
for (const [i, p] of script.parts.entries()) {
  const pid = `p${String(i + 1).padStart(2, "0")}`;
  const r = p.type === "rounds" ? roundsPart(pid, p) : await talkPart(pid, p);
  if (r.raw) roundsRaw ??= r.raw;
  chapters.push({ at: t, title: p.chapter });
  parts.push(r.file);
  t += r.sec;
  console.log(`${pid} ${p.type} "${p.chapter}": ${r.sec.toFixed(1)} s`);
}

// join, then loudness to -14 LUFS / about -2 dBTP
writeFileSync(path.join(work, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n") + "\n");
run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "parts.txt", "-c", "copy", "joined.mp4"]);
const m = JSON.parse(run("ffmpeg", ["-hide_banner", "-i", "joined.mp4", "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"]).match(/\{[\s\S]*?\}/g).pop());
run("ffmpeg", ["-y", "-v", "error", "-i", "joined.mp4", "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.79:level=0:attack=2:release=40`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "longform.mp4"]);

// thumbnail 1280x720: a countryball reveal frame of the quiz on the left, the big words on the right
const thumbAt = script.thumbAt ?? 3.4;
run("ffmpeg", ["-y", "-v", "error", "-ss", String(thumbAt), "-i", path.relative(work, roundsRaw), "-frames:v", "1", "parts/thumb_bg.png"]);
const words = String(script.thumbnail).toUpperCase().split(/\s+/);
const tl = [];
for (const w of words) (tl.length && (tl.at(-1) + " " + w).length <= 11 ? (tl[tl.length - 1] += ` ${w}`) : tl.push(w));
writeFileSync(path.join(work, "thumb.txt"), tl.join("\n"));
run("ffmpeg", ["-y", "-v", "error", "-i", "parts/thumb_bg.png", "-filter_complex", `[0:v]split[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=20:2,eq=brightness=-0.25:saturation=1.2[bg];[b]scale=-2:720,crop=405:560:0:150,scale=-2:720[fg];[bg][fg]overlay=30:0,drawtext=fontfile=${font}:textfile=thumb.txt:expansion=none:fontsize=104:fontcolor=${ACCENT}:borderw=8:bordercolor=black:line_spacing=10:x=470+(810-text_w)/2:y=(h-text_h)/2`, "-frames:v", "1", "-q:v", "3", "thumbnail.jpg"]);

// description with chapters (first at 0:00, each 10 s+) and the sources; title
const sources = [...new Set(script.parts.flatMap((p) => p.sources ?? []))];
writeFileSync(path.join(work, "chapters.json"), JSON.stringify(chapters, null, 1));
writeFileSync(path.join(work, "title.txt"), script.title);
writeFileSync(path.join(work, "description.txt"), [script.description, "", chapters.map((c) => `${ts(c.at)} ${c.title}`).join("\n"), "", "Flag facts checked against:", ...sources.map((s) => `- ${s}`), "", ...(script.footer ?? [])].join("\n").trim() + "\n");

// checks on the finished video: length, music never stops, chapters 10 s+
const total = dur(path.join(work, "longform.mp4"));
const sil = run("ffmpeg", ["-hide_banner", "-i", "longform.mp4", "-af", "silencedetect=noise=-45dB:d=1", "-f", "null", "-"]);
const starts = [...sil.matchAll(/silence_start: ([\d.]+)/g)].map((x) => Number(x[1]));
const ends = [...sil.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
const out = musicGapProblems(starts.map((s, i) => ({ start: s, end: ends[i] ?? total })));
if (total < LONGFORM_SEC[0] || total > LONGFORM_SEC[1]) out.push(`${ts(total)} is outside 6-10 min`);
for (const [i, c] of chapters.entries()) if ((chapters[i + 1]?.at ?? total) - c.at < 10) out.push(`chapter "${c.title}" is under 10 s`);
const lufs = run("ffmpeg", ["-hide_banner", "-i", "longform.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"]).split("Summary:").pop().match(/I:\s+(-?[\d.]+) LUFS[\s\S]*Peak:\s+(-?[\d.]+) dBFS/);
console.log(`longform ${id}: ${ts(total)} (${total.toFixed(1)} s), ${chapters.length} chapters, ${lufs ? `${lufs[1]} LUFS, peak ${lufs[2]} dBFS` : "loudness ?"}; ${path.join(work, "longform.mp4")}`);
for (const p of out) console.log(`PROBLEM: ${p}`);
process.exit(out.length ? 1 : 0);
