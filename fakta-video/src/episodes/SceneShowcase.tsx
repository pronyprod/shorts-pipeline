// Scene library showcase (owner, 3 Dec 2026): every scene type once, with transitions. Not an episode; used to check
// the library (stills / a short preview render) and as an example for new episodes.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Headline, Pill } from "../components/ui";
import { BeforeAfterScene, FaceScene, MapZoomScene, NumbersScene, PaperScene, SplitScene, TimelineScene } from "../scenes";
import { C, W } from "../theme";

export const SHOWCASE_SECONDS = 33;
const sea = <PaperScene from={0} to={99} kind="sea" ships={2} light={["day", "day"]} first />;
const city = <PaperScene from={0} to={99} kind="city" light={["night", "night"]} first />;

export const SceneShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: C.angkasa }}>
    <MapZoomScene from={0} to={5} first target={[118, -2]} endKm={6200} highlight={["IDN"]} pins={[{ at: [110.2, -7.6], text: "Borobudur", from: 3.6 }]} />
    <PaperScene from={5} to={9} kind="temple" light={["dawn", "day"]} />
    <TimelineScene from={9} to={14} events={[{ year: 800, text: "Dibangun" }, { year: 1814, text: "Ditemukan lagi" }, { year: 1991, text: "Warisan dunia" }]} />
    <SplitScene from={14} to={18.5} left={{ title: "Indonesia", flag: "id", shape: "IDN", value: 5120, unit: "km", color: C.koral }} right={{ title: "Amerika", flag: "us", shape: "USA48", value: 4500, unit: "km", color: C.toska }} overlayAt={16.6} />
    <PaperScene from={18.5} to={22.5} kind="volcano" light={["day", "dusk"]} erupt={20} enter="rise" />
    <FaceScene from={22.5} to={25.5} shape="IDN" moods={[{ at: 22.5, mood: "happy" }, { at: 24, mood: "shocked" }]} says={[{ at: 23, text: "Aku lebih lebar?!" }]} />
    <NumbersScene from={25.5} to={28.5} bars={[{ text: "Indonesia", value: 5120, unit: "km", color: C.koral }, { text: "Amerika", value: 4500, unit: "km", color: C.toska }, { text: "Eropa", value: 4000, unit: "km" }]} enter="slide" />
    <BeforeAfterScene from={28.5} to={33} at={30} before={sea} after={city} beforeText="1700-an" afterText="Sekarang" enter="iris" />
    <Headline x={W / 2} y={220} from={0.2} to={4.8} size={100} color={C.kunyit}>Scene library</Headline>
    <Pill x={W / 2} y={1250} from={9.3} to={13.8} size={54}>Timeline bergerak</Pill>
  </AbsoluteFill>
);
