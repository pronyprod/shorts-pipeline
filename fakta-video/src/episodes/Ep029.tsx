// Episode 29 (sejarah S7, TEST remake with the 4 Dec 2026 rules): kapal relief Borobudur -> Samudra Raksa Jakarta-Ghana.
// Scene library: relief > temple > sea > storm (sailors) > calendar > route (ship rides) > temple (today).
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, useT } from "../components/ui";
import { pickTrack } from "../music";
import { CalendarScene, Icon, PaperScene, ReliefScene, RouteScene } from "../scenes";
import { C, W } from "../theme";
import captionsJson from "./ep029-captions.json";
import timing from "./ep029-timing.json";
import { KEYS, type SegmentId } from "./ep029-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 1.5;
export const EP029_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP029_TRACK = pickTrack(29, EP029_SECONDS);
const T = EP029_SECONDS;
const QEND = T + 1;
const TXT = 54;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] + 0.3 && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// Jakarta -> Seychelles -> Madagaskar -> Cape Town -> Ghana, kept over the sea
const VOYAGE: [number, number][] = [[106.8, -6.1], [100, -9], [75, -8], [55.5, -4.6], [48, -12.5], [42, -20], [35, -30.5], [20, -36.5], [10, -25], [3, -5], [-0.2, 5.5]];

export const Scenes: React.FC = () => (
  <>
    <ReliefScene from={0} to={S.context} first liftAt={at("hook", "Borobudur")} />
    <PaperScene from={S.context} to={S.build} kind="temple" light={["day", "dusk"]} enter="zoom" move="rise" />
    <PaperScene from={S.build} to={S.danger} kind="sea" light={["day", "day"]} enter="slide" move="panR" />
    <PaperScene from={S.danger} to={S.tebak} kind="storm" flashes={[at("danger", "Apalagi") + 0.8, at("danger", "Harapan,"), at("danger", "Badai.")]}
      crew={[{ at: S.danger, mood: "scared" }, { at: at("danger", "Harapan,") + 0.6, mood: "shocked" }, { at: at("danger", "Badai.") + 0.3, mood: "scared" }]} enter="slide" move="push" />
    <CalendarScene from={S.tebak} to={S.reveal} start={[8, 2003]} end={[2, 2004]} flip={[at("tebak", "berapa"), S.reveal - 0.2]} enter="rise" move="push" />
    <RouteScene from={S.reveal} to={S.today} path={VOYAGE} draw={[S.reveal + 0.2, S.today - 0.4]} center={[53, -12]} widthKm={19000} enter="wipe" move="drift"
      stops={[{ at: [106.8, -6.1], text: "Jakarta" }, { at: [55.5, -4.6], text: "Seychelles" }, { at: [18.4, -33.9], text: "Cape Town", dy: 95 }, { at: [-0.2, 5.6], text: "Accra" }]} />
    <PaperScene from={S.today} to={T} kind="temple" light={["dusk", "dusk"]} enter="iris" move="pull" />
  </>
);

export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={230} from={0.2} to={2.3} size={TXT} bg={C.kunyit}>Ukiran batu kuno</Pill>
    <Icon kind="ship" x={W / 2} y={330} from={2.3} to={4.9} />
    <Icon kind="map" x={W / 2} y={330} from={4.9} to={S.context} />
    {/* CONTEXT */}
    <Pill x={W / 2} y={230} from={S.context + 0.1} to={at("context", "bukti")} size={TXT} bg={C.toska}>Abad ke-8</Pill>
    <Icon kind="ship" x={W / 2} y={380} from={at("context", "relief")} to={at("context", "bukti")} />
    <Icon kind="people" x={W / 2} y={330} from={at("context", "bukti")} to={S.build} />
    <Pill x={W / 2} y={230} from={at("context", "pelaut")} to={S.build} size={TXT}>Pelaut Nusantara</Pill>
    {/* STORY: why people rebuilt it */}
    <Headline x={W / 2} y={260} from={at("build", "dua")} to={S.danger} size={150} color={C.kunyit}>2003</Headline>
    <Icon kind="compass" x={W / 2} y={470} from={at("build", "menguji:")} to={S.danger} />
    <Pill x={W / 2} y={1200} from={at("build", "sanggupkah")} to={S.danger} size={TXT} bg={C.koral} fg={C.putih}>Kuat gak ya?</Pill>
    {/* DANGER */}
    <Icon kind="storm" x={300} y={300} from={S.danger + 0.2} to={S.tebak} shake />
    <Icon kind="wave" x={540} y={300} from={at("danger", "melewati")} to={S.tebak} />
    <Icon kind="warning" x={780} y={300} from={at("danger", "Harapan,")} to={S.tebak} shake />
    <Pill x={W / 2} y={1200} from={at("danger", "dijuluki")} to={S.tebak} size={TXT} bg={C.koral} fg={C.putih}>Cape of Storms</Pill>
    {/* TEBAK */}
    <Headline x={W / 2} y={300} from={S.tebak + 0.1} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Icon kind="clock" x={W / 2} y={520} from={at("tebak", "mereka")} to={S.reveal} />
    {/* REVEAL */}
    <Icon kind="calendar" x={W / 2} y={300} from={S.reveal + 0.2} to={S.today} />
    <Pill x={W / 2} y={1200} from={at("reveal", "lalu")} to={S.today} size={TXT} bg={C.kunyit}>Agustus - Februari</Pill>
    {/* TODAY */}
    <Icon kind="museum" x={W / 2} y={300} from={S.today + 0.1} to={S.question} />
    <Pill x={W / 2} y={1200} from={at("today", "dekat")} to={S.question} size={TXT} bg={C.toska}>Museum Samudra Raksa</Pill>
    {/* QUESTION */}
    <Headline x={W / 2} y={260} from={S.question + 0.15} to={QEND} size={96}>
      Pernah ke <span style={{ color: C.kunyit }}>Borobudur?</span>
    </Headline>
    <Pill x={290} y={1000} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1000} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Icon kind="star" x={W / 2} y={1120} from={S.question + 0.45} to={QEND} />
    <Icon kind="people" x={W / 2} y={420} from={S.question + 1.9} to={QEND} />
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("build", "Tahun"), at("build", "orang")],
  [S.question, at("question", "Tulis")],
]);
const SFX_EXTRA = [
  { at: at("reveal", "Hampir"), name: "impact" as const },
  { at: at("hook", "Afrika?!"), name: "pop" as const },
];

export const Ep029: React.FC = () => {
  useT();
  const icons = [0.2, 2.3, 4.9, at("context", "bukti"), at("build", "dua"), at("build", "menguji:"), S.danger + 0.2, at("danger", "melewati"), at("danger", "Harapan,"), at("tebak", "mereka"), S.reveal + 0.2, S.today + 0.1, S.question + 0.25];
  const zooms = [S.context, S.build, S.danger, S.tebak, S.reveal, S.today];
  const lands = [at("reveal", "Hampir"), at("hook", "Afrika?!")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep029.wav" voiceLufs={-16.1} words={captions} track={EP029_TRACK} seconds={T} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={T} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts: [], lands }} />
    </AbsoluteFill>
  );
};
