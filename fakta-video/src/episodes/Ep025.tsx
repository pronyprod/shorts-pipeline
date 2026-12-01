// Episode 25 (science, timely): titik balik Matahari 22 Des 2026, siang di London vs Jakarta. Infographic only:
// day-length bars on a 24 h scale (computed, scripts/facts-ep025.mjs). Captions v2 + SfxLayer2 + v2 mix.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Counter, Headline, Pill, Stamp, ramp, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep025-captions.json";
import timing from "./ep025-timing.json";
import { KEYS, NUM, type SegmentId } from "./ep025-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP025_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP025_TRACK = pickTrack(25, EP025_SECONDS);

const TXT = 54;
const QEND = EP025_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// day-length bar: track = 24 h (night colour), fill = daylight (turmeric), to scale
const BX = 120, BW = 840, BH = 46;
const hm = (min: number) => `${Math.floor(min / 60)} j ${Math.round(min % 60)} m`;
const DayBar: React.FC<{ y: number; from: number; to: number; min: number; label: string; bg?: string; max?: number; fill?: string; text?: string }> = ({ y, from, to, min, label, bg, max = 1440, fill = C.kunyit, text }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const g = ramp(t, from, from + 0.7);
  return (
    <>
      <div style={{ position: "absolute", left: BX, top: y, width: BW, height: BH, borderRadius: BH, background: "rgba(7,6,13,0.85)", border: "4px solid rgba(255,244,224,0.35)", boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ width: (BW * min * g) / max, height: "100%", background: fill, borderRadius: BH }} />
      </div>
      <Pill x={W / 2} y={y - 62} from={from} to={to} size={TXT} bg={bg}>{label} · {text ?? hm(min)}</Pill>
    </>
  );
};

const Stars: React.FC = () => (
  <>
    {Array.from({ length: 28 }, (_, i) => {
      const x = (Math.sin(i * 91.3) * 0.5 + 0.5) * W, y = (Math.sin(i * 47.7 + 2) * 0.5 + 0.5) * 520;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 5, height: 5, borderRadius: 5, background: "rgba(255,244,224,0.5)" }} />;
    })}
  </>
);

const ROW = { london: 700, jakarta: 900, kupang: 1100 };
const ROWS = { london: 640, jakarta: 820, kupang: 1000 }; // south beat: tighter, leaves room for the stamp

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,18,48,1) 0%, rgba(40,28,70,1) 55%, rgba(10,8,24,1) 100%)" }} />
    <Stars />

    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.north} size={190} color={C.kunyit}>22 DES</Headline>
    <Pill x={W / 2} y={440} from={at("hook", "titik")} to={S.north} size={TXT} bg={C.toska}>Titik balik Matahari</Pill>
    <Stamp x={W / 2} y={1150} from={at("hook", "Matahari!") - 0.1} to={S.north} color={C.koral} size={72}>03:49 WIB</Stamp>

    {/* NORTH: London */}
    <Pill x={W / 2} y={170} from={S.north} to={S.twist} size={TXT}>Belahan utara</Pill>
    <Headline x={W / 2} y={340} from={at("north", "paling")} to={S.twist} size={96} color={C.kunyit}>Hari terpendek</Headline>
    <DayBar y={ROW.london} from={at("north", "London")} to={S.reveal} min={NUM.londonDecMin} label="London" bg={C.toska} />
    <Stamp x={W / 2} y={1250} from={at("north", "delapan")} to={S.twist} color={C.koral} size={72}>Siang &lt; 8 jam</Stamp>

    {/* TWIST: Jakarta */}
    <Headline x={W / 2} y={230} from={S.twist} to={S.tebak} size={96} color={C.koral}>Tapi di Jakarta…</Headline>
    <DayBar y={ROW.jakarta} from={at("twist", "Jakarta")} to={S.tebak} min={NUM.jakartaDecMin} label="Jakarta" bg={C.kunyit} fill={C.koral} />
    <Stamp x={W / 2} y={1250} from={at("twist", "dua")} to={S.tebak} color={C.kunyit} size={72}>Siang &gt; 12 jam</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>? MENIT</Headline>
    <Pill x={W / 2} y={ROW.jakarta + 180} from={at("tebak", "Jakarta")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Selisih setahun di Jakarta</Pill>

    {/* REVEAL: spread bars to scale (529 min = full width) */}
    <Counter x={W / 2} y={230} from={S.reveal} to={S.south} a={0} b={NUM.jakartaSpreadMin} t0={at("reveal", "empat")} t1={at("reveal", "menit!") + 0.2} unit=" MENIT" size={170} />
    <DayBar y={560} from={at("reveal", "empat")} to={S.south} min={NUM.jakartaSpreadMin} max={NUM.londonSpreadMin} text="43 menit" label="Jakarta" bg={C.kunyit} fill={C.koral} />
    <DayBar y={800} from={at("reveal", "London")} to={S.south} min={NUM.londonSpreadMin} max={NUM.londonSpreadMin} text="8 j 49 m" label="London" bg={C.toska} />
    <Stamp x={W / 2} y={1150} from={at("reveal", "delapan")} to={S.south} color={C.koral} size={72}>London: 8 jam+</Stamp>

    {/* SOUTH: Kupang */}
    <Headline x={W / 2} y={230} from={S.south} to={S.why} size={96}>Makin ke <span style={{ color: C.kunyit }}>selatan</span></Headline>
    <DayBar y={ROWS.london} from={S.south} to={S.question} min={NUM.londonDecMin} label="London" bg={C.toska} />
    <DayBar y={ROWS.jakarta} from={S.south + 0.15} to={S.question} min={NUM.jakartaDecMin} label="Jakarta" bg={C.kunyit} fill={C.koral} />
    <DayBar y={ROWS.kupang} from={at("south", "Kupang")} to={S.question} min={763} label="Kupang" bg={C.kunyit} fill={C.koral} />

    {/* WHY */}
    <Pill x={W / 2} y={170} from={S.why} to={S.question} size={TXT} bg={C.toska}>Dekat khatulistiwa</Pill>
    <Stamp x={W / 2} y={1200} from={at("why", "siang")} to={S.question} color={C.kunyit} size={72}>Siang ≈ malam</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>
      Kamu tinggal di <span style={{ color: C.kunyit }}>kota mana?</span>
    </Headline>
    <Pill x={290} y={620} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Jakarta</Pill>
    <Pill x={790} y={620} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Medan</Pill>
    <Pill x={290} y={780} from={S.question + 0.41} to={QEND} size={TXT} bg={C.kunyit}>Kupang</Pill>
    <Pill x={790} y={780} from={S.question + 0.49} to={QEND} size={TXT} bg={C.kunyit}>Merauke</Pill>
    <Pill x={W / 2} y={1260} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "empat"), name: "impact" as const },
  { at: at("twist", "Jakarta"), name: "pop" as const },
];

export const Ep025: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "titik"), at("north", "London"), at("twist", "Jakarta"), at("reveal", "London"), at("south", "Kupang"), S.question + 0.25];
  const counts: [number, number][] = [[at("reveal", "empat"), at("reveal", "menit!") + 0.2]];
  const lands = [at("reveal", "empat"), at("twist", "dua")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep025.wav" voiceLufs={-16.2} words={captions} track={EP025_TRACK} seconds={EP025_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP025_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};
