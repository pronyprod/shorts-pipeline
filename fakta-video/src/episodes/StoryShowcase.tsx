// Storytelling pieces showcase (owner, 4 Dec 2026): relief close-up, route with a moving ship, calendar flipping,
// storm with sailors reacting, icons. Not an episode; used to check the pieces (stills) and as an example.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Pill } from "../components/ui";
import { CalendarScene, Icon, PaperScene, ReliefScene, RouteScene } from "../scenes";
import { C, W } from "../theme";

export const STORY_SHOWCASE_SECONDS = 21;
// Jakarta -> Seychelles -> Madagaskar -> Cape Town -> Ghana, kept over the sea
const VOYAGE: [number, number][] = [[106.8, -6.1], [100, -9], [75, -8], [55.5, -4.6], [48, -12.5], [42, -20], [35, -30.5], [20, -36.5], [10, -25], [3, -5], [-0.2, 5.5]];

export const StoryShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: C.angkasa }}>
    <ReliefScene from={0} to={5} first liftAt={2.2} />
    <RouteScene from={5} to={11} path={VOYAGE} draw={[5.6, 10.6]} center={[53, -12]} widthKm={19000}
      stops={[{ at: [106.8, -6.1], text: "Jakarta" }, { at: [55.5, -4.6], text: "Seychelles" }, { at: [18.4, -33.9], text: "Cape Town", dy: 95 }, { at: [-0.2, 5.6], text: "Ghana" }]} />
    <CalendarScene from={11} to={15} start={[8, 2003]} end={[2, 2004]} flip={[11.6, 14.6]} />
    <PaperScene from={15} to={21} kind="storm" flashes={[15.8, 18.2, 19.6]} crew={[{ at: 15, mood: "scared" }, { at: 17, mood: "shocked" }, { at: 19, mood: "cheer" }]} enter="slide" move="push" />
    <Icon kind="ship" x={W / 2} y={300} from={0.3} to={4.8} />
    <Icon kind="compass" x={W / 2} y={300} from={6} to={10.8} />
    <Icon kind="calendar" x={W / 2} y={300} from={11.4} to={14.8} />
    <Icon kind="storm" x={300} y={300} from={15.6} to={20.8} shake />
    <Icon kind="wave" x={540} y={300} from={16.4} to={20.8} />
    <Icon kind="warning" x={780} y={300} from={17.2} to={20.8} shake />
    <Pill x={W / 2} y={1250} from={2.4} to={4.8} size={54}>Relief hidup</Pill>
  </AbsoluteFill>
);
