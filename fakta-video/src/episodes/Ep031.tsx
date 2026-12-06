// Episode 31 (test brief, owner style): kopi luwak. Scene library + story rules of 4 Dec 2026.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { pickTrack } from "../music";
import { BeforeAfterScene, FaceScene, Icon, MapZoomScene, PaperScene } from "../scenes";
import { C, W } from "../theme";
import captionsJson from "./ep031-captions.json";
import timing from "./ep031-timing.json";
import { KEYS, type SegmentId } from "./ep031-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 1.2;
export const EP031_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP031_TRACK = pickTrack(31, EP031_SECONDS);
const QEND = EP031_SECONDS + 1;
const TXT = 54;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] + 0.3 && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (consecutive scenes share them)
const B = [0, S.luwak, S.utuh, S.proses, S.tebak, S.today, S.question, EP031_SECONDS + 2];
const village = <PaperScene from={0} to={99} kind="village" light={["day", "day"]} first />;
const city = <PaperScene from={0} to={99} kind="city" light={["dawn", "day"]} first />;

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[112, -4]} endKm={6200} highlight={["IDN"]} pins={[{ at: [110.4, -7.5], text: "Jawa", from: S.context + 1.2 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="village" light={["dawn", "day"]} enter="slide" move="panL" />
    <FaceScene from={B[2]} to={B[3]} shape="IDN" moods={[{ at: B[2], mood: "shocked" }, { at: at("utuh", "keluar"), mood: "happy" }]} says={[{ at: B[2] + 0.4, text: "Eh, kok bisa?!" }]} enter="iris" />
    <BeforeAfterScene from={B[3]} to={B[4]} at={at("proses", "disangrai") - 0.2} before={village} after={city} beforeText="Mentah" afterText="Siap seduh" enter="wipe" />
    <PaperScene from={B[4]} to={B[5]} kind="city" light={["day", "dusk"]} enter="rise" move="rise" />
    <PaperScene from={B[5]} to={B[6]} kind="village" light={["dusk", "night"]} enter="zoom" move="pull" />
    <FaceScene from={B[6]} to={B[7]} shape="IDN" moods={[{ at: B[6], mood: "neutral" }, { at: B[6] + 1, mood: "happy" }]} enter="fade" />
  </>
);

export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={250} from={0.1} to={S.context} size={110} color={C.kunyit}>Kopi luwak?!</Headline>
    <Icon kind="star" x={W / 2} y={620} from={0.3} to={S.context} />
    <Pill x={W / 2} y={1260} from={at("hook", "termahal")} to={S.context} size={TXT} bg={C.koral} fg={C.putih}>Harga selangit</Pill>
    <Icon kind="warning" x={W / 2} y={1130} from={at("hook", "kotoran")} to={S.context} size={130} shake />
    {/* CONTEXT */}
    <Pill x={W / 2} y={230} from={S.context + 0.2} to={S.luwak} size={TXT} bg={C.kunyit}>Asli Indonesia</Pill>
    <Icon kind="map" x={W / 2 - 220} y={1150} from={at("context", "luar")} to={S.luwak} size={130} />
    {/* LUWAK */}
    <Pill x={W / 2} y={230} from={S.luwak + 0.2} to={S.utuh} size={TXT} bg={C.toska}>Musang luwak Asia</Pill>
    <Icon kind="star" x={W / 2 + 200} y={1150} from={at("luwak", "buah")} to={S.utuh} size={130} />
    <Pill x={W / 2 - 100} y={1260} from={at("luwak", "kopi")} to={S.utuh} size={TXT} bg={C.krim}>Pilih yang matang</Pill>
    {/* UTUH */}
    <Headline x={W / 2} y={240} from={S.utuh + 0.1} to={S.proses} size={120} color={C.kunyit}>Masih utuh!</Headline>
    <Icon kind="warning" x={W / 2} y={1150} from={at("utuh", "hancur")} to={S.proses} size={130} />
    {/* PROSES */}
    <Pill x={W / 2} y={330} from={S.proses + 0.1} to={S.tebak} size={TXT} bg={C.kunyit}>Tiga langkah</Pill>
    <Icon kind="people" x={300} y={1150} from={at("proses", "dikumpulin")} to={S.tebak} size={120} />
    <Icon kind="wave" x={W / 2} y={1150} from={at("proses", "dicuci")} to={S.tebak} size={120} />
    <Icon kind="sun" x={780} y={1150} from={at("proses", "disangrai")} to={S.tebak} size={120} />
    {/* TEBAK */}
    <Headline x={W / 2} y={250} from={S.tebak} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1200} from={S.tebak + 0.8} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Tebak di komentar</Pill>
    <Icon kind="clock" x={W / 2} y={620} from={at("tebak", "berapa")} to={S.reveal} size={130} />
    {/* REVEAL */}
    <Headline x={W / 2} y={250} from={at("reveal", "DELAPAN")} to={S.today} size={170} color={C.kunyit}>US$ 80</Headline>
    <Stamp x={W / 2} y={1200} from={at("reveal", "aja")} to={S.today} size={72} color={C.koral}>Per cangkir</Stamp>
    <Icon kind="star" x={W / 2} y={620} from={at("reveal", "buat")} to={S.today} size={130} />
    {/* TODAY */}
    <Icon kind="warning" x={W / 2} y={300} from={S.today + 0.1} to={S.question} size={150} shake />
    <Pill x={W / 2} y={1200} from={at("today", "liar")} to={S.question} size={TXT} bg={C.toska}>Liar vs kandang</Pill>
    <Stamp x={W / 2} y={560} from={at("wah", "Wah")} to={S.question} size={90} color={C.koral}>Mahal!</Stamp>
    {/* QUESTION */}
    <Headline x={W / 2} y={400} from={S.question + 0.1} to={QEND} size={100}>Berani <span style={{ color: C.kunyit }}>coba?</span></Headline>
    <Pill x={290} y={1130} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Mau</Pill>
    <Pill x={790} y={1130} from={S.question + 0.35} to={QEND} size={TXT} bg={C.kunyit}>Ogah</Pill>
    <Pill x={W / 2} y={1260} from={S.question + 0.6} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), []);
const SFX_EXTRA = [{ at: at("reveal", "DELAPAN"), name: "impact" as const }];

export const Ep031: React.FC = () => {
  const zooms = B.slice(1, 7);
  const icons = [0.3, at("hook", "kotoran"), at("context", "luar"), at("luwak", "buah"), at("utuh", "hancur"), at("proses", "dikumpulin"), at("proses", "dicuci"), at("proses", "disangrai"), S.today + 0.1, S.question + 0.25];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep031.wav" voiceLufs={-16.1} words={captions} track={EP031_TRACK} seconds={EP031_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP031_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts: [], lands: [at("reveal", "DELAPAN")] }} />
    </AbsoluteFill>
  );
};
