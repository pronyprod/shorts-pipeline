// Episode 30 (history, D12): Kebun Raya Bogor lebih tua dari kebun raya Singapura. Locked template (from Ep024), captions v2 + SfxLayer2 + v2 mix.
// Infographic only: green gradient, drifting leaves, a to-scale timeline 1810-1870.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, usePop, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep030-captions.json";
import timing from "./ep030-timing.json";
import { KEYS, type SegmentId } from "./ep030-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP030_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP030_TRACK = pickTrack(30, EP030_SECONDS);

const TXT = 54;
const QEND = EP030_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};


// decoration: slow drifting leaves
const Leaf: React.FC<{ i: number }> = ({ i }) => {
  const t = useT();
  const x = ((t * (36 + i * 8) + i * 197) % 1400) - 160;
  return <div style={{ position: "absolute", left: x, top: 640 + i * 70, width: 120, height: 36, borderRadius: "60px 4px 60px 4px", background: "rgba(140,230,150,0.16)" }} />;
};

// timeline 1810-1870 to scale
const TX = (year: number) => 120 + ((year - 1810) / 60) * 840;
const TY = 900;
const Dot: React.FC<{ year: number; from: number; color: string }> = ({ year, from, color }) => {
  const k = usePop(from);
  const t = useT();
  if (t > S.question) return null;
  return <div style={{ position: "absolute", left: TX(year) - 24, top: TY - 24, width: 48, height: 48, borderRadius: 48, background: color, border: `6px solid ${C.tinta}`, boxSizing: "border-box", transform: `scale(${k})` }} />;
};
const Timeline: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const t = useT();
  if (t < from || t > to) return null;
  return <div style={{ position: "absolute", left: TX(1810), top: TY - 6, width: TX(1870) - TX(1810), height: 12, borderRadius: 12, background: "rgba(255,244,224,0.5)" }} />;
};

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,52,36,1) 0%, rgba(8,36,28,1) 55%, rgba(5,14,16,1) 100%)" }} />
    {Array.from({ length: 8 }, (_, i) => <Leaf key={i} i={i} />)}

    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.bogor} size={110} color={C.kunyit}>Kebun Raya Bogor</Headline>
    <Pill x={W / 2} y={420} from={at("hook", "lebih")} to={S.bogor} size={TXT} bg={C.toska}>Lebih tua dari Singapura</Pill>
    <Stamp x={W / 2} y={1150} from={at("hook", "Kok")} to={S.bogor} color={C.koral} size={72}>Kok bisa?</Stamp>

    {/* BOGOR */}
    <Pill x={W / 2} y={170} from={S.bogor} to={S.size} size={TXT}>Resmi didirikan</Pill>
    <Headline x={W / 2} y={380} from={at("bogor", "seribu")} to={S.size} size={190} color={C.kunyit}>1817</Headline>
    <Stamp x={W / 2} y={1150} from={at("bogor", "Reinwardt")} to={S.size} color={C.koral} size={72}>Reinwardt</Stamp>

    {/* SIZE */}
    <Pill x={W / 2} y={170} from={S.size} to={S.sing} size={TXT} bg={C.toska}>Luas sekarang</Pill>
    <Headline x={W / 2} y={380} from={at("size", "delapan")} to={S.sing} size={140} color={C.kunyit}>87 hektare</Headline>
    <Stamp x={W / 2} y={1150} from={at("size", "lebih")} to={S.sing} color={C.koral} size={64}>100+ lapangan bola</Stamp>

    {/* TIMELINE: sing, tebak, reveal, twist */}
    <Timeline from={S.sing} to={S.question} />
    <Dot year={1817} from={S.sing + 0.1} color={C.toska} />
    <Dot year={1859} from={at("sing", "seribu")} color={C.koral} />
    <Dot year={1822} from={at("twist", "seribu")} color={C.kunyit} />
    <Pill x={TX(1817) + 40} y={TY + 100} from={S.sing + 0.2} to={S.question} size={TXT} bg={C.toska}>1817</Pill>
    <Pill x={TX(1859) - 20} y={TY + 100} from={at("sing", "seribu")} to={S.question} size={TXT} bg={C.koral} fg={C.putih}>1859</Pill>
    <Pill x={TX(1822) + 90} y={TY - 110} from={at("twist", "seribu")} to={S.question} size={TXT} bg={C.kunyit}>1822</Pill>

    {/* SING */}
    <Pill x={W / 2} y={170} from={S.sing} to={S.tebak} size={TXT}>Kebun Raya Singapura</Pill>
    <Headline x={W / 2} y={380} from={at("sing", "seribu")} to={S.tebak} size={190} color={C.kunyit}>1859</Headline>
    <Stamp x={W / 2} y={1250} from={at("sing", "tempatnya")} to={S.tebak} color={C.koral} size={64}>Di lokasi sekarang</Stamp>

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Coba")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1250} from={at("tebak", "selisihnya")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Selisih berapa tahun?</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.twist} size={TXT}>1859 − 1817</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Empat")} to={S.twist} size={150} color={C.kunyit}>42 tahun</Headline>
    <Stamp x={W / 2} y={1250} from={at("reveal", "tahun!")} to={S.twist} color={C.koral} size={72}>Bogor menang</Stamp>

    {/* TWIST */}
    <Headline x={W / 2} y={170} from={S.twist} to={S.question} size={96} color={C.koral}>Tapi tunggu…</Headline>
    <Pill x={W / 2} y={330} from={at("twist", "kebun")} to={S.question} size={TXT} bg={C.toska}>Kebun percobaan pertama</Pill>
    <Stamp x={W / 2} y={1205} from={at("twist", "lima")} to={S.question} color={C.koral} size={56}>Masih 5 tahun lebih muda</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={88}>
      Pernah ke <span style={{ color: C.kunyit }}>Kebun Raya Bogor?</span>
    </Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "Empat"), name: "impact" as const },
  { at: at("hook", "Kok"), name: "pop" as const },
];

export const Ep030: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "lebih"), at("bogor", "Reinwardt"), at("size", "lebih"), at("sing", "seribu"), at("twist", "kebun"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Empat"), at("hook", "Kok")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep030.wav" voiceLufs={-16.2} words={captions} track={EP030_TRACK} seconds={EP030_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP030_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};
