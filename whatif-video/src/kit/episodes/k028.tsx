// Ep028 (style B): "What if you stood on the Moon at noon?" (Round 3 #40, Deadly place)
// The desert place in its no-plants mode (mars: true), covered in grey lunar dust, black sky, a bright Sun and a small Earth ball.
// Apollo-style lander (our own boxes) for the twist beats; Pom wears the plain white suit once the astronauts appear.
import React from "react";
import { ep028 } from "../../whatif/episodes/ep028";
import voices from "../../whatif/episodes/ep028.voices.json";
import { Box, type V3 } from "../core";
import { ANCHORS, originOf } from "../places";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const D = originOf("desert");
const POM_D = add(D, ANCHORS.desert.pom);

const Orb: React.FC<{ p: V3; r: number; color: string }> = ({ p, r, color }) => (
  <mesh position={p}>
    <sphereGeometry args={[r, 20, 14]} />
    <meshBasicMaterial color={color} toneMapped={false} fog={false} />
  </mesh>
);
const Lander: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box s={[1.8, 1.2, 1.8]} p={[0, 1.4, 0]} color="#D8B04A" />
    <Box s={[1.2, 0.7, 1.2]} p={[0, 2.35, 0]} color="#C9CCD2" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} s={[0.15, 1.0, 0.15]} p={[x * 1.1, 0.5, z * 1.1]} color="#8A8D95" />)}
  </group>
);
const Stars: React.FC = () => (
  <group position={D}>
    {Array.from({ length: 60 }, (_, i) => (
      <mesh key={i} position={[((i * 37) % 41) - 20, 3 + ((i * 53) % 29) * 0.4, -30]}>
        <sphereGeometry args={[0.07 + (i % 3) * 0.03, 6, 4]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} fog={false} />
      </mesh>
    ))}
  </group>
);

const white = { outfit: "suit" as const };

export const k028: KitEp = {
  id: "k028",
  style: "B",
  base: { episode: ep028, voices },
  beats: [
    { line: 0, place: "desert", shot: "wide", env: "space", pom: { expr: "shocked", pose: "armsUp", ...white } },
    { line: 1, place: "desert", shot: "medium", env: "space", pom: { expr: "scared", pose: "hold", ...white } },
    { line: 2, place: "desert", shot: "wide", env: "space", pom: { expr: "scared", pose: "idle", ...white } },
    { line: 3, place: "desert", shot: "far", env: "space", pom: { expr: "shocked", pose: "armsUp", ...white } },
    { line: 4, place: "desert", shot: "wide", env: "space", pom: { expr: "amazed", pose: "pointUp", ...white } },
    { line: 5, place: "desert", shot: "close", env: "space", pom: { expr: "neutral", pose: "hold", ...white } },
    { line: 6, place: "desert", shot: "medium", env: "space", pom: { expr: "relieved", pose: "idle", ...white } },
    { line: 7, place: "desert", shot: "wide", env: "space", pom: { expr: "relieved", pose: "pointUp", ...white } },
    { line: 8, place: "desert", shot: "close", env: "space", pom: { expr: "relieved", pose: "armsUp", ...white } },
  ],
  opts: () => ({ desert: { lunar: true } }),
  moon: () => 0,
  extras: (c) => {
    const b = c.beat;
    return (
      <>
        <Stars />
        {b <= 3 ? <Orb p={add(D, [-9, 11, -36])} r={2.2} color="#FFF3C4" /> : null}
        {b === 3 ? <Orb p={add(D, [10, 7, -34])} r={1.4} color="#5C8FD6" /> : null}
        {b >= 4 ? <Lander p={add(POM_D, [3.2, 0, -4])} /> : null}
      </>
    );
  },
  tags: (c) => {
    const b = c.beat;
    return b === 0
      ? [{ text: "GROUND UP TO 127 °C", at: add(POM_D, [0, 2.6, 0]), bg: "#FFD166" }]
      : b === 3
          ? [{ text: "NIGHT: −173 °C", at: add(POM_D, [0, 2.6, 0]), bg: "#9FE3FF" }]
          : b === 4
            ? [{ text: "12 MOONWALKERS", at: add(POM_D, [0, 2.6, 0]), bg: "#9FE3FF" }]
            : [];
  },
};
