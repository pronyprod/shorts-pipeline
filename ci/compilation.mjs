// Weekly compilation per channel (planning prompt P-1208-b item 2, owner 8 Dec 2026; v2 after the owner's feedback on
// the first private tests, shared/OWNER_RULES.md K1-K7). A ~5-6 min 16:9 video from that week's Shorts, counted down to
// the best (#1 last; never talk about views), a hype intro of max ~5 s, an optional voiced 10-15 s extra after each clip
// (scene library visuals, every named flag on screen, a wow fact framed with a contrast), music that never stops,
// chapters, a thumbnail and a description.
// Plain code does everything except writing the new words (script.json, see ci/COMPILATION.md).
//   node ci/compilation.mjs plan  --channel countryballs|fakta --from YYYY-MM-DD --to YYYY-MM-DD [--stock-days N --gemini-left N]
//        needs ci-out/review/episodes.json (node ci/review-data.mjs) and GH_TOKEN (downloads the clips from the releases)
//   node ci/compilation.mjs build --channel C      needs plan.json + script.json in ci-out/compilation/<channel>/
// Output: ci-out/compilation/<channel>/{compilation.mp4, thumbnail.jpg, description.txt, title.txt, chapters.json}
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { COMPILATION_EXTRA_SEC, COMPILATION_MAX_SEC, compilationPlan, compilationScriptProblems, compilationVoice, musicGapProblems } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i > 0 ? args[i + 1] : d;
};
const channel = opt("channel");
const CH = {
  countryballs: { project: "countryballs-video", lang: "en", font: 1, music: "countryballs-video", accent: "0xFFD23F", category: "24" },
  fakta: { project: "fakta-video", lang: "id", font: 1, music: "fakta-video", accent: "0xFFB000", category: "27" },
};
if (!CH[channel]) throw new Error("--channel countryballs|fakta");
const work = path.join(repo, "ci-out", "compilation", channel);
mkdirSync(path.join(work, "clips"), { recursive: true });
const W = 1920;
const H = 1080;
const FPS = 30;
const run = (bin, a, cwd = work) => {
  const r = spawnSync(bin, a, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${bin} ${a.slice(0, 6).join(" ")} ...: ${String(r.stderr).slice(-600)}`);
  return r.stdout + r.stderr;
};
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

// Arial Bold on the laptop, Liberation Sans Bold (same letter widths) on the Linux runner (ci/setup.sh installs it)
const fontFile = () => {
  const c = ["C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"];
  const f = c.find((x) => existsSync(x));
  if (!f) throw new Error("no bold font (Arial Bold / Liberation Sans Bold)");
  copyFileSync(f, path.join(work, "font.ttf"));
  return "font.ttf";
};

// ---------------------------------------------------------------- plan
if (cmd === "plan") {
  const rows = JSON.parse(readFileSync(path.join(repo, "ci-out", "review", "episodes.json"), "utf8"));
  const from = opt("from");
  const to = opt("to");
  const sheet = { countryballs: "Countryballs", fakta: "Fakta Unik" }[channel];
  const headers = { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: "application/vnd.github+json" };
  const repoName = process.env.GITHUB_REPOSITORY || "pronyprod/shorts-pipeline";
  const clipSec = {};
  for (const r of rows.filter((x) => x.channel === sheet && x.posted >= from && x.posted <= to)) {
    const file = path.join(work, "clips", `${r.episode}.mp4`);
    if (!existsSync(file)) {
      // the newest release of the episode (a redo is <channel>-EpNNN-vN); never a test or Reels file
      const rel = await (await fetch(`https://api.github.com/repos/${repoName}/releases?per_page=100`, { headers })).json();
      const tags = rel.filter((x) => new RegExp(`^${channel}-${r.episode}(-v\\d+)?$`).test(x.tag_name)).sort((a, b) => b.tag_name.length - a.tag_name.length || b.tag_name.localeCompare(a.tag_name));
      const asset = tags[0]?.assets.find((a) => a.name.endsWith(".mp4") && !/reels/i.test(a.name));
      if (!asset) {
        console.log(`no release video for ${r.episode}: left out`);
        continue;
      }
      const res = await fetch(asset.url, { headers: { ...headers, accept: "application/octet-stream" } });
      if (!res.ok) throw new Error(`download ${asset.name}: HTTP ${res.status}`);
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    clipSec[r.episode] = Math.round(dur(file) * 100) / 100;
  }
  const plan = compilationPlan({ rows, channel, from, to, clipSec });
  plan.voice = compilationVoice({ channel, stockDays: Number(opt("stock-days", 0)), geminiLeft: Number(opt("gemini-left", 0)) });
  writeFileSync(path.join(work, "plan.json"), JSON.stringify(plan, null, 2) + "\n");
  console.log(`plan ${channel} ${from}..${to}: ${plan.clips.length} clips (${Math.round(plan.clipTotal)} s), extras ${plan.clips[0]?.extraSec ?? 0} s each, total ${Math.round(plan.totalSec)} s, voice ${plan.voice}`);
  for (const c of plan.clips) console.log(`  #${c.rank} ${c.episode} ${c.sec} s: ${c.title}`);
  for (const p of plan.problems) console.log(`PROBLEM: ${p}`);
  process.exit(plan.problems.length ? 1 : 0);
}

// ---------------------------------------------------------------- build (v2, owner feedback 8 Dec 2026 ~20:30)
// shared/OWNER_RULES.md K1-K7: a hype intro of max ~5 s (a fast montage of the week's clips), then the countdown;
// after a clip an optional 10-15 s VOICED extra rendered with the scene library (fakta-video CompilationExtra: map
// zooms, flag reveals, timelines, numbers; a new visual every 2-3 s; every named flag big on screen); music that never
// stops (one track running on across intro, extras and outro, ducked under the voice); no talk about views.
if (cmd !== "build") throw new Error("plan | build");
const plan = JSON.parse(readFileSync(path.join(work, "plan.json"), "utf8"));
const script = JSON.parse(readFileSync(path.join(work, "script.json"), "utf8"));
const font = fontFile();
const cfg = CH[channel];
mkdirSync(path.join(work, "parts"), { recursive: true });
mkdirSync(path.join(work, "voice"), { recursive: true });

// --- K7: FaktaMantra never silent; no spare Gemini quota = no compilation this week
if (plan.voice === "skip") {
  console.log(`${channel}: no voiced compilation this week (no spare Gemini quota, owner rule K7): nothing built`);
  process.exit(0);
}
if (plan.voice !== "kokoro") throw new Error(`voice "${plan.voice}" for compilations is not built yet (only Kokoro, Country Flux)`);

// --- the script checks first (K1, K3, K4, K6): against every earlier episode of the channel
const PAST = {
  countryballs: ["countryballs-video/src/countryballs/episodes", "countryballs-video/uploads"],
  fakta: ["fakta-video/episodes", "fakta-video/uploads", "fakta-video/src/episodes"],
}[channel];
const past = [
  ...PAST.flatMap((d) => (existsSync(path.join(repo, d)) ? readdirSync(path.join(repo, d)).filter((f) => /\.(ts|tsx|md|txt)$/.test(f)).map((f) => readFileSync(path.join(repo, d, f), "utf8")) : [])),
  ...["shared/COMPILATION_FACTS.md", channel === "fakta" ? "shared/FAKTA_BANK.md" : ""].filter((f) => f && existsSync(path.join(repo, f))).map((f) => readFileSync(path.join(repo, f), "utf8")),
].join("\n");
const scriptProblems = compilationScriptProblems({ channel, voice: plan.voice, script, past });
if (scriptProblems.length) {
  for (const p of scriptProblems) console.log(`PROBLEM: ${p}`);
  process.exit(1);
}
const extras = script.extras ?? {};

// --- voice: Kokoro, one call per sentence (it drops text past ~500 phonemes), each line its own file
const req = createRequire(path.join(repo, cfg.project, "package.json"));
let tts;
const say = async (id, text) => {
  const f = path.join(work, "voice", `${id}.wav`);
  if (!existsSync(f)) {
    tts ??= await (await import(pathToFileURL(req.resolve("kokoro-js")).href)).KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
    await (await tts.generate(text, { voice: script.voice ?? "af_bella", speed: 1 })).save(f);
  }
  return { file: f, sec: dur(f) };
};
// lines placed on a timeline -> one voice track (lead-in, 0.3 s between lines, a short tail)
const LEAD = 0.35;
const GAP = 0.3;
const voiceTrack = async (id, lines) => {
  let t = LEAD;
  const placed = [];
  for (const [i, text] of lines.entries()) {
    const v = await say(`${id}_${i}`, text);
    placed.push({ ...v, from: t, to: t + v.sec });
    t += v.sec + GAP;
  }
  const end = placed.at(-1).to + 0.6;
  const out = path.join(work, "voice", `${id}.wav`);
  const inputs = placed.flatMap((p) => ["-i", p.file]);
  const f = placed.map((p, i) => `[${i}:a]aresample=48000,adelay=${Math.round(p.from * 1000)}|${Math.round(p.from * 1000)}[d${i}]`).join(";");
  run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", `${f};${placed.map((_, i) => `[d${i}]`).join("")}amix=inputs=${placed.length}:normalize=0,apad,atrim=0:${end.toFixed(3)},loudnorm=I=-16:TP=-3:LRA=11,aresample=48000[a]`, "-map", "[a]", "-ac", "1", out]);
  return { file: out, sec: end, lines: placed };
};

// --- music: ONE track running on across every new part (never restarts, never stops: K5), ducked under the voice
const musicDirs = [path.join(repo, cfg.project, "public", "music", "norm"), path.join(repo, "..", "remotion-studio", cfg.project, "public", "music", "norm")];
const musicDir = musicDirs.find((d) => existsSync(d));
const track = musicDir && (script.music ? path.join(musicDir, script.music) : path.join(musicDir, readdirSync(musicDir).filter((f) => /\.(mp3|wav|m4a)$/.test(f))[0]));
if (!track || !existsSync(track)) throw new Error("no music track for the new parts");
const trackSec = dur(track);
// start where the track is already audible (its soft lead-in made the first 0.56 s quiet, 8 Dec 2026 build)
const lead = run("ffmpeg", ["-hide_banner", "-t", "8", "-i", track, "-af", "silencedetect=noise=-30dB:d=0.05", "-f", "null", "-"]).match(/silence_start: 0\b[\s\S]*?silence_end: ([\d.]+)/);
let musicAt = lead ? Number(lead[1]) : 0;
const musicFor = (sec) => {
  const at = musicAt % trackSec;
  musicAt += sec;
  return ["-stream_loop", "-1", "-ss", at.toFixed(3), "-i", track];
};
// [m] = music input, [v] = voice input: music at -10 dB in gaps, pushed ~15 dB further down while the voice speaks
const duck = (m, v, sec) =>
  `[${m}:a]aresample=48000,aformat=channel_layouts=stereo,volume=-10dB,afade=t=in:d=0.25[mu];[${v}:a]aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[sc][vo];[mu][sc]sidechaincompress=threshold=0.015:ratio=14:attack=25:release=450[duck];[duck][vo]amix=inputs=2:duration=first:normalize=0,atrim=0:${sec.toFixed(3)},afade=t=out:st=${(sec - 0.25).toFixed(3)}:d=0.25[a]`;

// --- text helpers (drawtext has no wrapping; ~0.6 em per character in Arial Bold caps)
const wrap = (text, size, maxW) => {
  const per = Math.max(8, Math.floor(maxW / (size * 0.6)));
  const lines = [];
  let cur = "";
  for (const w of String(text).split(/\s+/)) {
    if ((cur + " " + w).trim().length > per) {
      lines.push(cur.trim());
      cur = w;
    } else cur += ` ${w}`;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.join("\n");
};
const enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"];
const VW = Math.round((H * 9) / 16);
const side = Math.round((W + VW) / 2);
// a vertical picture in the middle, its blurred copy behind, a label left and a title right (clips and new parts alike)
const frame16x9 = (id, leftText, leftSize, rightText, rightSize = 56) => {
  writeFileSync(path.join(work, `parts/${id}_left.txt`), leftText);
  writeFileSync(path.join(work, `parts/${id}_right.txt`), wrap(String(rightText ?? "").toUpperCase(), rightSize, 580));
  return `split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2,eq=brightness=-0.3[bg];[b]scale=-2:${H}[fg];[bg][fg]overlay=(W-w)/2:0,drawtext=fontfile=${font}:textfile=parts/${id}_left.txt:expansion=none:fontsize=${leftSize}:fontcolor=${cfg.accent}:borderw=8:bordercolor=black:line_spacing=12:x=(w-${VW})/4-text_w/2:y=(h-text_h)/2,drawtext=fontfile=${font}:textfile=parts/${id}_right.txt:expansion=none:fontsize=${rightSize}:fontcolor=white:borderw=5:bordercolor=black:line_spacing=14:x=${side}+(${W - side}-text_w)/2:y=(h-text_h)/2,fps=${FPS}`;
};

// --- the extras' pictures: fakta-video's scene library, the channel's own flags (a public folder made for the render)
const rpub = path.join(work, "rpub");
mkdirSync(path.join(rpub, "flags"), { recursive: true });
mkdirSync(path.join(rpub, "maps"), { recursive: true });
const flagDir = path.join(repo, "countryballs-video", "public", "flags", "4x3");
for (const f of readdirSync(flagDir)) if (!existsSync(path.join(rpub, "flags", f))) copyFileSync(path.join(flagDir, f), path.join(rpub, "flags", f));
if (!existsSync(path.join(rpub, "maps", "bluemarble.jpg"))) copyFileSync(path.join(repo, "fakta-video", "public", "maps", "bluemarble.jpg"), path.join(rpub, "maps", "bluemarble.jpg"));
const regionName = new Intl.DisplayNames(["en"], { type: "region" });
const remotion = (id, props) => {
  const out = path.join(work, "parts", `${id}_v.mp4`);
  const pf = path.join(work, "parts", `${id}_props.json`);
  writeFileSync(pf, JSON.stringify(props));
  run(process.execPath, [path.join(repo, "fakta-video", "node_modules", "@remotion", "cli", "remotion-cli.js"), "render", "src/index.ts", "CompilationExtra", out, `--props=${pf}`, `--public-dir=${rpub}`, "--muted", "--log=error"], path.join(repo, "fakta-video"));
  return out;
};
// lines + their beats -> timed beats (each line's beats share its voice time; the last beat runs to the end)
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
const extraPart = async (id, ex, title) => {
  const voice = await voiceTrack(id, ex.sentences.map((s) => s.say));
  // wide render: the scene in the middle, the named flags big on the left, the key words big on the right (K3/K4)
  const v = remotion(id, { seconds: voice.sec, beats: beatsOf(ex.sentences, voice), title });
  const out = `parts/${id}.mp4`;
  run("ffmpeg", ["-y", "-v", "error", "-i", path.relative(work, v), ...musicFor(voice.sec), "-i", path.relative(work, voice.file), "-filter_complex", `[0:v]fps=${FPS},format=yuv420p[v];${duck(1, 2, voice.sec)}`, "-map", "[v]", "-map", "[a]", "-t", voice.sec.toFixed(3), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};

// --- intro (K1, max ~5 s): a fast montage of the week's clips + "this week's best!"
const introPart = async () => {
  const voice = await voiceTrack("intro", [script.intro.say]);
  const sec = Math.min(5, Math.max(4.2, voice.sec));
  const n = plan.clips.length;
  const each = sec / n;
  const ins = plan.clips.flatMap((c) => ["-ss", (c.sec * 0.45).toFixed(2), "-t", (each + 0.1).toFixed(3), "-i", `clips/${c.episode}.mp4`]);
  const cat = plan.clips.map((_, i) => `[${i}:v]scale=1080:1920,setsar=1,fps=${FPS},trim=0:${each.toFixed(3)},setpts=PTS-STARTPTS[c${i}]`).join(";");
  const out = "parts/intro.mp4";
  run("ffmpeg", ["-y", "-v", "error", ...ins, ...musicFor(sec), "-i", path.relative(work, voice.file), "-filter_complex", `${cat};${plan.clips.map((_, i) => `[c${i}]`).join("")}concat=n=${n}:v=1:a=0,${frame16x9("intro", "COUNTRY\nFLUX", 110, script.intro.screen, 100)}[v];${duck(n, n + 1, sec)}`, "-map", "[v]", "-map", "[a]", "-t", sec.toFixed(3), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};

// --- outro: the week's flags pop in (scene library flag reveal) + the comment question
const outroPart = async () => {
  const voice = await voiceTrack("outro", [script.outro.say]);
  const flags = (script.outro.flags ?? []).map((iso2) => ({ iso2, label: regionName.of(iso2.toUpperCase()) }));
  const half = Math.ceil(flags.length / 2);
  const beats = [
    { look: "flags", flags: flags.slice(0, half), from: 0, to: voice.sec / 2, screen: script.outro.screen },
    { look: "flags", flags: flags.slice(half), from: voice.sec / 2, to: voice.sec + 0.6, screen: script.outro.screen },
  ];
  const sec = voice.sec + 0.6;
  const v = remotion("outro", { seconds: sec, beats, title: script.outro.screen, left: "Your turn" });
  const out = "parts/outro.mp4";
  run("ffmpeg", ["-y", "-v", "error", "-i", path.relative(work, v), ...musicFor(sec), "-i", path.relative(work, voice.file), "-filter_complex", `[0:v]fps=${FPS},format=yuv420p[v];${duck(1, 2, sec)}`, "-map", "[v]", "-map", "[a]", "-t", sec.toFixed(3), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};

// --- one Short: unchanged picture and sound, the rank on the left, the chapter title on the right
const clipPart = (c, title) => {
  const out = `parts/clip_${c.episode}.mp4`;
  run("ffmpeg", ["-y", "-v", "error", "-i", `clips/${c.episode}.mp4`, "-filter_complex", `[0:v]${frame16x9(`clip_${c.episode}`, `#${c.rank}`, 190, title)}[v]`, "-map", "[v]", "-map", "0:a", ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};

const parts = [];
const chapters = [];
let t = 0;
const add = (p, title) => {
  if (title) chapters.push({ at: t, title });
  parts.push(p.file);
  t += p.sec;
};
add(await introPart(), script.chapters?.intro ?? "This week's best");
const extraLen = {};
for (const c of plan.clips) {
  const ex = extras[c.episode];
  const name = ex?.title ?? c.title;
  add(clipPart(c, name), `#${c.rank} ${name}`.slice(0, 90));
  if (ex) {
    const p = await extraPart(c.episode, ex, ex.title);
    extraLen[c.episode] = p.sec;
    add(p, null);
  }
}
add(await outroPart(), script.chapters?.outro ?? "Your turn");

// --- join (same encoding everywhere), then loudness to -14 LUFS / about -2 dBTP
writeFileSync(path.join(work, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n") + "\n");
run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "parts.txt", "-c", "copy", "joined.mp4"]);
const m = JSON.parse(run("ffmpeg", ["-hide_banner", "-i", "joined.mp4", "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"]).match(/\{[\s\S]*?\}/g).pop());
run("ffmpeg", ["-y", "-v", "error", "-i", "joined.mp4", "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.79:level=0:attack=2:release=40`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "compilation.mp4"]);

// --- thumbnail 1280x720: the #1 clip's brightest frame on the left, the big words on the right
const best = plan.clips[plan.clips.length - 1];
const bestClip = path.join(work, "clips", `${best.episode}.mp4`);
const shots = run("ffprobe", ["-v", "error", "-f", "lavfi", `movie=clips/${best.episode}.mp4,fps=2,signalstats`, "-show_entries", "frame=pts_time:frame_tags=lavfi.signalstats.YAVG,lavfi.signalstats.SATAVG", "-of", "csv=p=0"]);
const len = dur(bestClip);
let bright = [len / 2, -1];
for (const l of shots.trim().split(/\r?\n/)) {
  const [ts, y, s] = l.split(",").map(Number);
  if (ts >= len * 0.15 && ts <= len * 0.9 && y + 2 * s > bright[1]) bright = [ts, y + 2 * s];
}
run("ffmpeg", ["-y", "-v", "error", "-ss", String(bright[0]), "-i", `clips/${best.episode}.mp4`, "-frames:v", "1", "parts/thumb_bg.png"]);
writeFileSync(path.join(work, "thumb.txt"), wrap(script.thumbnail, 92, 640).toUpperCase());
run("ffmpeg", ["-y", "-v", "error", "-i", "parts/thumb_bg.png", "-filter_complex", `[0:v]split[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=20:2,eq=brightness=-0.2:saturation=1.2[bg];[b]scale=-2:720[fg];[bg][fg]overlay=40:0,drawtext=fontfile=${font}:textfile=thumb.txt:expansion=none:fontsize=92:fontcolor=${cfg.accent}:borderw=7:bordercolor=black:line_spacing=10:x=500+(780-text_w)/2:y=(h-text_h)/2`, "-frames:v", "1", "-q:v", "3", "thumbnail.jpg"]);

// --- description with chapters (YouTube: first at 0:00, 3+ chapters, each 10 s+), title
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
writeFileSync(path.join(work, "chapters.json"), JSON.stringify(chapters, null, 1));
writeFileSync(path.join(work, "title.txt"), script.title);
writeFileSync(path.join(work, "description.txt"), [script.description, "", chapters.map((c) => `${ts(c.at)} ${c.title}`).join("\n"), "", ...(script.footer ?? [])].join("\n").trim() + "\n");

// --- checks on the finished video: music never stops (K5), extras 10-15 s (K3), length (K2)
const sil = run("ffmpeg", ["-hide_banner", "-i", "compilation.mp4", "-af", "silencedetect=noise=-45dB:d=1", "-f", "null", "-"]);
const starts = [...sil.matchAll(/silence_start: ([\d.]+)/g)].map((x) => Number(x[1]));
const ends = [...sil.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
const total = dur(path.join(work, "compilation.mp4"));
const problems = musicGapProblems(starts.map((s, i) => ({ start: s, end: ends[i] ?? total })));
for (const [ep, s] of Object.entries(extraLen)) if (s < COMPILATION_EXTRA_SEC[0] - 0.5 || s > COMPILATION_EXTRA_SEC[1] + 0.5) problems.push(`extra after ${ep} is ${s.toFixed(1)} s (10-15 s)`);
if (total > COMPILATION_MAX_SEC) problems.push(`${total.toFixed(0)} s is over 6.5 min`);
console.log(`compilation ${channel}: ${ts(total)} (${total.toFixed(1)} s), ${chapters.length} chapters, extras ${Object.values(extraLen).map((s) => s.toFixed(1)).join("/")} s; ${path.join(work, "compilation.mp4")}`);
for (const p of problems) console.log(`PROBLEM: ${p}`);
process.exit(problems.length ? 1 : 0);
