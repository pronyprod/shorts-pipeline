// Episode 29 (sejarah, bank S7): Samudra Raksa, the Borobudur relief ship that sailed to Africa. Scene library episode.
// Scenes: paper temple > paper sea > map route > numbers grid (12 months, 6 lit) > before/after (voyage > Borobudur).
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, useT } from "../components/ui";
import { pickTrack } from "../music";
import { BeforeAfterScene, MapZoomScene, NumbersScene, PaperScene } from "../scenes";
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

const TXT = 54;
const QEND = EP029_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scenes inside the before/after wipe (constants, to >= 99, so the scene check ignores them)
const voyage = <PaperScene from={0} to={99} kind="sea" ships={2} light={["day", "dusk"]} first />;
const temple = <PaperScene from={0} to={99} kind="temple" light={["dusk", "dusk"]} first />;

const Scenes: React.FC = () => (
  <>
    <PaperScene from={0} to={S.build} kind="temple" light={["dawn", "day"]} first />
    <PaperScene from={S.build} to={S.route} kind="sea" ships={2} light={["day", "day"]} enter="slide" move="panL" />
    <MapZoomScene from={S.route} to={S.tebak} target={[55, -2]} startKm={24500} endKm={19500} startAt={[55, -2]} zoomShare={0.6} pins={[
      { at: [106.8, -6.1], text: "Jakarta", from: at("route", "Jakarta,") + 0.1, dy: 95 },
      { at: [47, -19], text: "Madagaskar", from: at("route", "Madagaskar,") , dy: -95 },
      { at: [0, 5.6], text: "Ghana", from: at("route", "Ghana!"), dy: -95 },
    ]} enter="wipe" move="drift" />
    <NumbersScene from={S.tebak} to={S.today} grid={{ total: 12, mark: 6, color: C.kunyit, at: at("reveal", "enam") }} enter="rise" move="push" />
    <BeforeAfterScene from={S.today} to={EP029_SECONDS + 0.5} at={at("today", "dekat") - 0.2} before={voyage} after={temple} beforeText="Berlayar" afterText="Dekat Borobudur" enter="iris" />
  </>
);

const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.1} to={S.build} size={88} color={C.kunyit}>Kapal Borobudur</Headline>
    <Pill x={W / 2} y={430} from={at("hook", "relief")} to={S.build} size={TXT} bg={C.krim}>Dari relief candi</Pill>
    <Stamp x={W / 2} y={1100} from={at("hook", "Bahkan")} to={S.build} color={C.koral} size={72}>Sampai Afrika!</Stamp>

    {/* BUILD */}
    <Pill x={W / 2} y={170} from={S.build} to={S.route} size={TXT} bg={C.toska}>Dibuat lagi</Pill>
    <Headline x={W / 2} y={380} from={at("build", "dua")} to={S.route} size={190} color={C.kunyit}>2003</Headline>
    <Pill x={W / 2} y={1130} from={at("build", "sembilan")} to={S.route} size={TXT}>Panjang 19 meter</Pill>
    <Stamp x={W / 2} y={1260} from={at("build", "Samudra")} to={S.route} color={C.koral} size={64}>Samudra Raksa</Stamp>

    {/* ROUTE */}
    <Headline x={W / 2} y={230} from={S.route} to={S.tebak} size={96} color={C.kunyit}>Jakarta → Ghana</Headline>

    {/* TEBAK */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1150} from={at("tebak", "berapa")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Berapa bulan?</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.today} size={TXT}>Lama perjalanan</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "enam")} to={S.today} size={170} color={C.kunyit}>±6 bulan</Headline>
    <Pill x={W / 2} y={1150} from={at("reveal", "Februari")} to={S.today} size={TXT} bg={C.toska}>Tiba Februari 2004</Pill>

    {/* TODAY */}
    <Headline x={W / 2} y={420} from={S.today} to={S.question} size={96} color={C.kunyit}>Sekarang di museum</Headline>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={420} from={S.question + 0.15} to={QEND} size={96}>
      Pernah ke <span style={{ color: C.kunyit }}>Borobudur?</span>
    </Headline>
    <Pill x={290} y={1000} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1000} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "route").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "enam"), name: "impact" as const },
  { at: at("hook", "Bahkan"), name: "pop" as const },
];

export const Ep029: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const zooms = [S.build, S.route, S.tebak, S.today, at("today", "dekat") - 0.2];
  const icons = [at("hook", "relief"), at("build", "sembilan"), at("route", "Jakarta,"), at("route", "Madagaskar,"), at("route", "Ghana!"), at("reveal", "Februari"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "enam"), at("hook", "Bahkan"), at("build", "Samudra")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep029.wav" voiceLufs={-16} words={captions} track={EP029_TRACK} seconds={EP029_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP029_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};
