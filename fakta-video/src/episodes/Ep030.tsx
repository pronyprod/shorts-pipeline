// Episode 30 (sejarah S7 remake): Samudra Raksa, the Borobudur relief ship sails to Ghana. Scene library + story rules of 4 Dec 2026.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { pickTrack } from "../music";
import { BeforeAfterScene, CalendarScene, Icon, PaperScene, ReliefScene, RouteScene } from "../scenes";
import { C, W } from "../theme";
import captionsJson from "./ep030-captions.json";
import timing from "./ep030-timing.json";
import { KEYS, type SegmentId } from "./ep030-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 1.3;
export const EP030_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP030_TRACK = pickTrack(30, EP030_SECONDS);
const QEND = EP030_SECONDS + 1;
const TXT = 54;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] + 0.3 && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (consecutive scenes share them)
const B = [0, S.context, S.why, S.model, S.sea, S.months, S.tebak, S.today, EP030_SECONDS + 2];
// Jakarta -> Seychelles -> Madagaskar -> Cape Town -> Tema (kept over the sea)
const VOYAGE: [number, number][] = [[106.8, -6.1], [100, -9], [75, -8], [55.5, -4.6], [48, -12.5], [42, -20], [35, -30.5], [20, -36.5], [10, -25], [3, -5], [-0.2, 5.5]];
const DRAW: [number, number] = [S.tebak + 0.2, S.reveal + 1.2];

const sea = <PaperScene from={0} to={99} kind="sea" ships={2} light={["day", "day"]} first />;
const temple = <PaperScene from={0} to={99} kind="temple" light={["day", "day"]} first />;

export const Scenes: React.FC = () => (
  <>
    <ReliefScene from={B[0]} to={B[1]} first liftAt={at("hook", "kapal")} />
    <PaperScene from={B[1]} to={B[2]} kind="temple" light={["dawn", "day"]} enter="rise" move="rise" />
    <PaperScene from={B[2]} to={B[3]} kind="harbour" ships={1} light={["day", "day"]} enter="slide" move="panL" />
    <ReliefScene from={B[3]} to={B[4]} subject="people" liftAt={at("model", "ukiran")} enter="iris" move="pull" />
    <PaperScene from={B[4]} to={B[5]} kind="storm" flashes={[B[4] + 1, B[4] + 2.6]} crew={[{ at: B[4], mood: "neutral" }, { at: B[4] + 1, mood: "scared" }, { at: B[4] + 2.6, mood: "shocked" }]} enter="slide" move="push" />
    <CalendarScene from={B[5]} to={B[6]} start={[8, 2003]} end={[2, 2004]} flip={[B[5] + 0.3, B[6] - 0.3]} />
    <RouteScene from={B[6]} to={B[7]} path={VOYAGE} draw={DRAW} center={[53, -12]} widthKm={19000} enter="wipe"
      stops={[{ at: [106.8, -6.1], text: "Jakarta" }, { at: [55.5, -4.6], text: "Seychelles" }, { at: [18.4, -33.9], text: "Cape Town", dy: 95 }, { at: [-0.2, 5.6], text: "Tema" }]} />
    <BeforeAfterScene from={B[7]} to={B[8]} at={at("today", "museum") - 0.3} before={sea} after={temple} beforeText="Berlayar" afterText="Sekarang" enter="iris" />
  </>
);

export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={250} from={0.1} to={S.context} size={110} color={C.kunyit}>Dari Jawa?!</Headline>
    <Icon kind="ship" x={W / 2} y={600} from={0.2} to={S.context} />
    <Icon kind="compass" x={W / 2 - 260} y={1130} from={at("hook", "sampai")} to={S.context} size={130} />
    <Icon kind="map" x={W / 2 + 260} y={1130} from={at("hook", "Afrika")} to={S.context} size={130} />
    {/* CONTEXT */}
    <Pill x={W / 2} y={230} from={S.context + 0.2} to={S.why} size={TXT} bg={C.kunyit}>Abad ke-8 sampai ke-9</Pill>
    <Icon kind="star" x={W / 2 - 260} y={1150} from={at("context", "bukti")} to={S.why} size={130} />
    <Pill x={W / 2 + 120} y={1180} from={at("context", "berlayar")} to={S.why} size={TXT} bg={C.toska}>Jawa kuno</Pill>
    {/* WHY / STORY */}
    <Headline x={W / 2} y={230} from={S.why + 0.1} to={S.model} size={140} color={C.kunyit}>2003</Headline>
    <Icon kind="people" x={W / 2 - 200} y={1150} from={at("why", "membuatnya")} to={S.model} size={130} />
    <Pill x={W / 2 + 150} y={1170} from={at("why", "membuktikan")} to={S.model} size={TXT} bg={C.krim}>Dibuat ulang</Pill>
    <Stamp x={W / 2} y={260} from={S.model + 0.1} to={S.sea} size={72} color={C.koral}>Tanpa cetak biru</Stamp>
    <Icon kind="warning" x={W / 2} y={1150} from={at("model", "tanpa")} to={S.sea} size={130} shake />
    {/* SEA: danger */}
    <Headline x={W / 2} y={250} from={S.sea + 0.1} to={S.months} size={100} color={C.koral}>Laut lepas</Headline>
    <Icon kind="storm" x={W / 2 - 300} y={560} from={S.sea + 0.3} to={S.months} shake />
    <Icon kind="wave" x={W / 2} y={560} from={S.sea + 1.2} to={S.months} />
    <Icon kind="wind" x={W / 2 + 300} y={560} from={S.sea + 2.1} to={S.months} />
    {/* MONTHS */}
    <Icon kind="calendar" x={W / 2} y={330} from={S.months + 0.1} to={S.tebak} />
    <Pill x={W / 2} y={1200} from={S.months + 0.9} to={S.tebak} size={TXT} bg={C.kunyit}>Agustus → Februari</Pill>
    {/* TEBAK + ROUTE */}
    <Headline x={W / 2} y={250} from={S.tebak} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Icon kind="clock" x={W / 2} y={1170} from={S.tebak + 1} to={S.reveal} size={120} />
    {/* REVEAL */}
    <Stamp x={W / 2} y={260} from={S.reveal} to={S.today} size={90} color={C.koral}>Sampai!</Stamp>
    <Icon kind="star" x={W / 2 + 330} y={1170} from={at("reveal", "Ghana")} to={S.today} size={130} />
    {/* TODAY */}
    <Icon kind="museum" x={W / 2} y={300} from={S.today} to={S.question} />
    <Pill x={W / 2} y={1200} from={at("today", "dipajang")} to={S.question} size={TXT} bg={C.krim}>Dibuka 2005</Pill>
    {/* QUESTION */}
    <Headline x={W / 2} y={400} from={S.question + 0.1} to={QEND} size={100}>Ikut <span style={{ color: C.kunyit }}>berlayar?</span></Headline>
    <Pill x={290} y={1130} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Siap!</Pill>
    <Pill x={790} y={1130} from={S.question + 0.35} to={QEND} size={TXT} bg={C.kunyit}>Mabuk laut</Pill>
    <Pill x={W / 2} y={1260} from={S.question + 0.6} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [[S.why, at("why", "membuatnya")]]);
const SFX_EXTRA = [{ at: at("reveal", "Ghana"), name: "impact" as const }];

export const Ep030: React.FC = () => {
  const zooms = B.slice(1, 8);
  const icons = [0.2, S.context + 0.2, S.why + 0.1, S.model + 0.1, S.sea + 0.3, S.sea + 1.2, S.sea + 2.1, S.months + 0.1, S.today, S.question + 0.25];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep030.wav" voiceLufs={-16.5} words={captions} track={EP030_TRACK} seconds={EP030_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP030_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts: [], lands: [at("reveal", "Ghana")] }} />
    </AbsoluteFill>
  );
};
