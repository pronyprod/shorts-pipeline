// Ep025 (style B, Timely): "What if you stood on a new world beyond Pluto?" (2026 ED138, a possible dwarf planet)
// The desert place in its no-plants mode (mars: true) at night, covered in pale ice; a tiny bright Sun dot; Pluto and Ceres
// balls beside this world (true ratios); a telescope dome; a field of stars with one moving dot.
import React from "react";
import { ep025 } from "../../whatif/episodes/ep025";
import voices from "../../whatif/episodes/ep025.voices.json";
import { Box, type V3 } from "../core";
import { ANCHORS, originOf } from "../places";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const D = originOf("desert");
const POM_D = add(D, ANCHORS.desert.pom);

const Ice: React.FC = () => (
  <mesh position={[D[0], 0.03, D[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[60, 32]} />
    <meshStandardMaterial color="#C9D9EA" roughness={0.9} />
  </mesh>
);
const SunDot: React.FC<{ p: V3; r: number }> = ({ p, r }) => (
  <mesh position={p}>
    <sphereGeometry args={[r, 16, 12]} />
    <meshBasicMaterial color="#FFF6D0" toneMapped={false} fog={false} />
  </mesh>
);
const Ball: React.FC<{ p: V3; r: number; color: string; opacity?: number }> = ({ p, r, color, opacity = 1 }) => (
  <mesh position={[p[0], p[1] + r, p[2]]} castShadow>
    <icosahedronGeometry args={[r, 2]} />
    <meshStandardMaterial color={color} roughness={0.9} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);
const Stars: React.FC<{ frame: number; dotX: number }> = ({ frame, dotX }) => (
  <group position={D}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = ((i * 37) % 41) - 20;
      const y = 3 + ((i * 53) % 29) * 0.4;
      return (
        <mesh key={i} position={[x, y, -30]}>
          <sphereGeometry args={[0.07 + (i % 3) * 0.03, 6, 4]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} fog={false} />
        </mesh>
      );
    })}
    <mesh position={[dotX + frame * 0.004, 7.5, -29.5]}>
      <sphereGeometry args={[0.2, 8, 6]} />
      <meshBasicMaterial color="#FF7A45" toneMapped={false} fog={false} />
    </mesh>
  </group>
);
const Dome: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box s={[2.2, 1.4, 2.2]} p={[0, 0.7, 0]} color="#E9EDF3" />
    <mesh position={[0, 1.4, 0]}>
      <sphereGeometry args={[1.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#F6F7FA" roughness={0.6} />
    </mesh>
    <Box s={[0.3, 0.9, 0.3]} p={[0.5, 2.1, 0.3]} color="#7A8599" />
  </group>
);

export const k025: KitEp = {
  id: "k025",
  style: "B",
  base: { episode: ep025, voices },
  beats: [
    { line: 0, place: "desert", shot: "medium", env: "night", pom: { expr: "shocked", pose: "armsUp" } },
    { line: 1, place: "desert", shot: "wide", env: "night", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 2, place: "desert", shot: "wide", env: "night", pom: { expr: "amazed", pose: "pointUp" } },
    { line: 3, place: "desert", shot: "medium", env: "night", pom: { expr: "amazed", pose: "idle" } },
    { line: 4, place: "desert", shot: "far", env: "night", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 5, place: "desert", shot: "wide", env: "night", pom: { expr: "amazed", pose: "pointUp" } },
    { line: 6, place: "desert", shot: "medium", env: "night", pom: { expr: "neutral", pose: "hold" } },
    { line: 7, place: "desert", shot: "wide", env: "night", pom: { expr: "relieved", pose: "pointUp" } },
    { line: 8, place: "desert", shot: "close", env: "night", pom: { expr: "relieved", pose: "armsUp" } },
  ],
  opts: () => ({ desert: { mars: true } }),
  moon: () => 0,
  extras: (c) => {
    const b = c.beat;
    return (
      <>
        <Ice />
        {b >= 0 && b <= 3 ? <SunDot p={add(D, [-14, 9, -40])} r={b === 3 ? 0.55 : 0.4} /> : null}
        {b === 4 ? (
          <>
            <Ball p={add(POM_D, [-4.2, 0, -12])} r={2.4} color="#C7B8A6" />
            <Ball p={add(POM_D, [-0.2, 0, -12])} r={1.2} color="#8E8F98" />
            <Ball p={add(POM_D, [3.4, 0, -12])} r={0.95} color="#9FB4C8" opacity={0.75} />
          </>
        ) : null}
        {b >= 5 ? <Stars frame={c.frame} dotX={-6} /> : null}
        {b === 5 ? <Dome p={add(POM_D, [3.0, 0, -4])} /> : null}
      </>
    );
  },
  tags: (c) => {
    const b = c.beat;
    return b === 0
      ? [{ text: "46 × FARTHER THAN EARTH", at: add(POM_D, [0, 2.6, 0]), bg: "#9FE3FF" }]
      : b === 1
        ? [{ text: "CALL AND ANSWER ≈ 13 H", at: add(POM_D, [0, 2.6, 0]), bg: "#9FE3FF" }]
        : b === 2
          ? [{ text: "SUN ≈ 2,100× DIMMER", at: add(POM_D, [0, 2.6, 0]), bg: "#FFD166" }]
          : b === 3
            ? [{ text: "STILL > 100 FULL MOONS", at: add(POM_D, [0, 2.6, 0]), bg: "#FFD166" }]
            : b === 4
              ? [
                  { text: "PLUTO 2,377 KM", at: add(POM_D, [-4.2, 5.4, -12]), bg: "#E8DCCB" },
                  { text: "THIS WORLD ≈ 600–1,500 KM", at: add(POM_D, [-0.2, 3.2, -12]), bg: "#FFD166" },
                  { text: "CERES 940 KM", at: add(POM_D, [3.4, 2.5, -12]), bg: "#BBD0E4" },
                ]
              : b === 5
                ? [{ text: "FOUND 13 OCT 2026", at: add(POM_D, [0, 2.6, 0]), bg: "#FFD166" }]
                : [];
  },
};
