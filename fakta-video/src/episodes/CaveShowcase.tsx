// Cave art pieces from the scene library (src/scenes/cave.tsx), for checking stills (quality gate, 9 Dec 2026)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Shot, StencilWall } from "../scenes";
import { Pill, Stamp } from "../components/ui";
import { C, W } from "../theme";

export const CAVE_SHOWCASE_SECONDS = 9;
export const CaveShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: C.angkasa }}>
    <Shot from={0} to={3} look="paper" first bg="#2A1A12" move="push">
      <StencilWall seed={3} />
    </Shot>
    <Shot from={3} to={6} look="paper" bg="#2A1A12" move="drift">
      <StencilWall seed={5} pointed />
    </Shot>
    <Shot from={6} to={9} look="paper" bg="#2A1A12" move="pull">
      <StencilWall seed={7} spray={0.5} extra={false} />
    </Shot>
    <Pill x={W / 2} y={200} from={3.3} to={6} size={58} bg={C.kunyit}>Gaya khas Sulawesi</Pill>
    <Stamp x={W / 2} y={1230} from={4} to={6} color={C.koral} size={72}>Unik banget!</Stamp>
  </AbsoluteFill>
);
