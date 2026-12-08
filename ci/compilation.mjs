// Weekly long-form compilation per channel (planning prompt P-1208-b item 2, owner 8 Dec 2026).
// An 8-10 min 16:9 video from that week's Shorts, ranked by 48 h views (countdown, the best = #1 last), with NEW
// material between them so it is not "reused content": a fresh intro, a new segment after each clip (the story behind
// it, an extra fact; owner: "More new narration"), an outro, chapters, a thumbnail and a description.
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
import { compilationPlan, compilationVoice } from "./rules.mjs";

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
  console.log(`plan ${channel} ${from}..${to}: ${plan.clips.length} clips (${Math.round(plan.clipTotal)} s), new segments ${plan.clips[0]?.segSec ?? 0} s each, total ${Math.round(plan.totalSec)} s, voice ${plan.voice}`);
  for (const c of plan.clips) console.log(`  #${c.rank} ${c.episode} ${c.views} views, ${c.sec} s: ${c.title}`);
  for (const p of plan.problems) console.log(`PROBLEM: ${p}`);
  process.exit(plan.problems.length ? 1 : 0);
}

// ---------------------------------------------------------------- build
if (cmd !== "build") throw new Error("plan | build");
const plan = JSON.parse(readFileSync(path.join(work, "plan.json"), "utf8"));
const script = JSON.parse(readFileSync(path.join(work, "script.json"), "utf8"));
const font = fontFile();
const cfg = CH[channel];
mkdirSync(path.join(work, "parts"), { recursive: true });
mkdirSync(path.join(work, "voice"), { recursive: true });

// --- voice for the new segments (Country Flux: Kokoro, local and free; Fakta: text only unless the plan says gemini)
const voiceMode = plan.voice === "kokoro" ? "kokoro" : "text";
if (plan.voice === "gemini") console.log("NOTE: Gemini voice for compilations is not built yet: on-screen text this week");
const pieces = [
  { id: "intro", ...script.intro },
  ...plan.clips.map((c) => ({ id: c.episode, ...script.segments[c.episode] })),
  { id: "outro", ...script.outro },
];
for (const p of pieces) if (!p.screen?.length) throw new Error(`script.json: ${p.id} has no screen cards`);
if (voiceMode === "kokoro") {
  const req = createRequire(path.join(repo, cfg.project, "package.json"));
  const { KokoroTTS } = await import(pathToFileURL(req.resolve("kokoro-js")).href);
  const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
  for (const p of pieces) {
    const f = path.join(work, "voice", `${p.id}.wav`);
    if (existsSync(f) || !p.say) continue;
    // Kokoro reads at most ~500 phonemes per call and drops the rest silently: one call per sentence, joined with
    // 0.3 s pauses (8 Dec 2026 test: 125-word segments came out as 27 s, cut)
    const sentences = p.say.match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g).map((x) => x.trim()).filter(Boolean);
    const files = [];
    for (const [i, s] of sentences.entries()) {
      const sf = path.join(work, "voice", `${p.id}_${i}.wav`);
      await (await tts.generate(s, { voice: script.voice ?? "af_bella", speed: 1 })).save(sf);
      files.push(sf);
    }
    const gap = path.join(work, "voice", "_gap.wav");
    if (!existsSync(gap)) run("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.3", gap]);
    const list = path.join(work, "voice", `${p.id}.txt`);
    writeFileSync(list, files.flatMap((x, i) => [`file '${path.basename(x)}'`, ...(i < files.length - 1 ? ["file '_gap.wav'"] : [])]).join("\n") + "\n");
    run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-ar", "24000", "-ac", "1", f], path.join(work, "voice"));
    const words = p.say.split(/\s+/).length;
    console.log(`voice ${p.id}: ${sentences.length} sentences, ${dur(f).toFixed(1)} s, ${(words / dur(f)).toFixed(2)} words/s`);
  }
}

// --- music bed for the new segments: the channel's own normalised tracks (laptop studio or the decrypted cloud copy)
const musicDirs = [path.join(repo, cfg.project, "public", "music", "norm"), path.join(repo, "..", "remotion-studio", cfg.project, "public", "music", "norm")];
const musicDir = musicDirs.find((d) => existsSync(d));
const track = musicDir && (script.music ? path.join(musicDir, script.music) : path.join(musicDir, readdirSync(musicDir).filter((f) => /\.(mp3|wav|m4a)$/.test(f))[0]));
if (!track || !existsSync(track)) throw new Error("no music track for the new segments");

// --- text cards: wrapped by hand (drawtext has no wrapping); about 0.55 em per character in Arial Bold caps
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
const brightest = (clip, from = 0.15, to = 0.9) => {
  const rel = path.relative(work, clip).split(path.sep).join("/");
  const out = run("ffprobe", ["-v", "error", "-f", "lavfi", `movie=${rel},fps=2,signalstats`, "-show_entries", "frame=pts_time:frame_tags=lavfi.signalstats.YAVG,lavfi.signalstats.SATAVG", "-of", "csv=p=0"]);
  const len = dur(clip);
  let best = [len / 2, -1];
  for (const l of out.trim().split(/\r?\n/)) {
    const [ts, y, s] = l.split(",").map(Number);
    if (ts >= len * from && ts <= len * to && y + 2 * s > best[1]) best = [ts, y + 2 * s];
  }
  return best[0];
};
const bgOf = (clip, at) => {
  const f = path.join(work, "parts", `bg_${path.basename(clip, ".mp4")}.png`);
  if (!existsSync(f)) run("ffmpeg", ["-y", "-v", "error", "-ss", String(at), "-i", clip, "-frames:v", "1", f]);
  return f;
};

// one new segment: the clip itself playing behind the cards, blurred to colour only (always moving, and no flag or
// scene on screen that differs from what the card says: owner rule 4b); the cards one after the other;
// the new voice (Country Flux) or the music bed only (text weeks)
const segment = (id, cards, clip, voiceFile, minSec, label) => {
  const out = `parts/${id}.mp4`;
  const vSec = voiceFile ? dur(voiceFile) + 0.8 : 0;
  const readSec = cards.reduce((a, c) => a + Math.max(3.5, c.split(/\s+/).length / 2.3 + 1.2), 0);
  const sec = Math.max(minSec ?? 0, vSec, voiceMode === "text" ? readSec : 0, 4);
  const per = sec / cards.length;
  const draw = cards.map((c, i) => {
    const tf = `parts/${id}_card${i}.txt`;
    writeFileSync(path.join(work, tf), wrap(c, 76, 1500));
    return `drawtext=fontfile=${font}:textfile=${tf}:expansion=none:fontsize=76:fontcolor=white:line_spacing=18:box=1:boxcolor=black@0.55:boxborderw=40:x=(w-text_w)/2:y=(h-text_h)/2:enable='between(t,${(i * per).toFixed(2)},${((i + 1) * per - 0.05).toFixed(2)})'`;
  });
  if (label) {
    writeFileSync(path.join(work, `parts/${id}_label.txt`), label);
    draw.push(`drawtext=fontfile=${font}:textfile=parts/${id}_label.txt:expansion=none:fontsize=54:fontcolor=${cfg.accent}:x=80:y=70`);
  }
  const vf = `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=60:4,eq=brightness=-0.1:saturation=1.35,fps=${FPS},${draw.join(",")},fade=t=in:st=0:d=0.3,fade=t=out:st=${(sec - 0.3).toFixed(2)}:d=0.3`;
  const inputs = ["-stream_loop", "-1", "-t", sec.toFixed(2), "-i", path.relative(work, clip), "-stream_loop", "-1", "-i", track];
  let af;
  if (voiceFile) {
    inputs.push("-i", path.relative(work, voiceFile));
    af = `[1:a]volume=-21dB,afade=t=in:d=0.5,afade=t=out:st=${(sec - 0.8).toFixed(2)}:d=0.8[m];[2:a]loudnorm=I=-15:TP=-3:LRA=11,aresample=48000,aformat=channel_layouts=stereo,adelay=400|400,apad[nv];[m][nv]amix=inputs=2:duration=first:normalize=0,atrim=0:${sec.toFixed(2)}[a]`;
  } else af = `[1:a]volume=-9dB,afade=t=in:d=0.5,afade=t=out:st=${(sec - 0.8).toFixed(2)}:d=0.8,atrim=0:${sec.toFixed(2)}[a]`;
  run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", `[0:v]${vf}[v];${af}`, "-map", "[v]", "-map", "[a]", "-t", sec.toFixed(2), ...enc, out]);
  return { file: out, sec: dur(path.join(work, out)) };
};

// one Short: the vertical clip in the middle, a blurred copy behind it, the rank on the left, its title on the right
const clipPart = (c, title) => {
  const out = `parts/clip_${c.episode}.mp4`;
  writeFileSync(path.join(work, `parts/rank_${c.episode}.txt`), `#${c.rank}`);
  writeFileSync(path.join(work, `parts/title_${c.episode}.txt`), wrap(String(title).toUpperCase(), 56, 560));
  const side = Math.round((W + Math.round((H * 9) / 16)) / 2);
  const vf = `[0:v]split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2,eq=brightness=-0.3[bg];[b]scale=-2:${H}[fg];[bg][fg]overlay=(W-w)/2:0,drawtext=fontfile=${font}:textfile=parts/rank_${c.episode}.txt:expansion=none:fontsize=190:fontcolor=${cfg.accent}:borderw=8:bordercolor=black:x=(w-${Math.round((H * 9) / 16)})/4-text_w/2:y=(h-text_h)/2,drawtext=fontfile=${font}:textfile=parts/title_${c.episode}.txt:expansion=none:fontsize=56:fontcolor=white:borderw=5:bordercolor=black:line_spacing=14:x=${side}+(${W - side}-text_w)/2:y=(h-text_h)/2,fps=${FPS}[v]`;
  run("ffmpeg", ["-y", "-v", "error", "-i", `clips/${c.episode}.mp4`, "-filter_complex", vf, "-map", "[v]", "-map", "0:a", ...enc, out]);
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
const best = plan.clips[plan.clips.length - 1];
const v = (id) => (voiceMode === "kokoro" && existsSync(path.join(work, "voice", `${id}.wav`)) ? path.join(work, "voice", `${id}.wav`) : null);
add(segment("intro", script.intro.screen, path.join(work, "clips", `${best.episode}.mp4`), v("intro"), plan.introSec, script.intro.label), script.chapters?.intro ?? "Intro");
for (const c of plan.clips) {
  const s = script.segments[c.episode];
  add(clipPart(c, s.chapter ?? c.title), `#${c.rank} ${s.chapter ?? c.title}`.slice(0, 90));
  add(segment(c.episode, s.screen, path.join(work, "clips", `${c.episode}.mp4`), v(c.episode), c.segSec, s.label));
}
add(segment("outro", script.outro.screen, path.join(work, "clips", `${plan.clips[plan.clips.length - 2]?.episode ?? best.episode}.mp4`), v("outro"), plan.outroSec, script.outro.label), script.chapters?.outro ?? "Outro");

// --- join (same encoding everywhere), then loudness to -14 LUFS / -1.5 dBTP
writeFileSync(path.join(work, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n") + "\n");
run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "parts.txt", "-c", "copy", "joined.mp4"]);
const m = JSON.parse(run("ffmpeg", ["-hide_banner", "-i", "joined.mp4", "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"]).match(/\{[\s\S]*?\}/g).pop());
run("ffmpeg", ["-y", "-v", "error", "-i", "joined.mp4", "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.79:level=0:attack=2:release=40`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "compilation.mp4"]);

// --- thumbnail 1280x720: the #1 clip's frame on the left, the big words on the right
writeFileSync(path.join(work, "thumb.txt"), wrap(script.thumbnail, 92, 640).toUpperCase());
const tframe = bgOf(path.join(work, "clips", `${best.episode}.mp4`), brightest(path.join(work, "clips", `${best.episode}.mp4`)));
run("ffmpeg", ["-y", "-v", "error", "-i", path.relative(work, tframe), "-filter_complex", `[0:v]split[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=20:2,eq=brightness=-0.2:saturation=1.2[bg];[b]scale=-2:720[fg];[bg][fg]overlay=40:0,drawtext=fontfile=${font}:textfile=thumb.txt:expansion=none:fontsize=92:fontcolor=${cfg.accent}:borderw=7:bordercolor=black:line_spacing=10:x=500+(780-text_w)/2:y=(h-text_h)/2`, "-frames:v", "1", "-q:v", "3", "thumbnail.jpg"]);

// --- description with chapters (YouTube: first at 0:00, 3+ chapters, each 10 s+), title
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const chapterText = chapters.map((c) => `${ts(c.at)} ${c.title}`).join("\n");
writeFileSync(path.join(work, "chapters.json"), JSON.stringify(chapters, null, 1));
writeFileSync(path.join(work, "title.txt"), script.title);
writeFileSync(path.join(work, "description.txt"), [script.description, "", chapterText, "", ...(script.footer ?? [])].join("\n").trim() + "\n");
const total = dur(path.join(work, "compilation.mp4"));
console.log(`compilation ${channel}: ${ts(total)} (${total.toFixed(1)} s), ${chapters.length} chapters, voice ${voiceMode}; ${path.join(work, "compilation.mp4")}`);
