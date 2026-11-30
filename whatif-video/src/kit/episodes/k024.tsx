// Ep024 (style B): "What if everyone poured one glass into one pool?" (Round 3 #41, Absurd scale)
// Glasses and a pool on the street; rows of pools; a water cube beside the Great Pyramid (true ratio) in the desert;
// then the cube beside a one-cubic-kilometre block (true ratio 7.8x); then the ocean.
import React from "react";
import { ep024 } from "../../whatif/episodes/ep024";
import voices from "../../whatif/episodes/ep024.voices.json";
import { Box, type V3 } from "../core";
import { ANCHORS, originOf, type PlaceId } from "../places";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const pomAt = (pl: PlaceId): V3 => add(originOf(pl), ANCHORS[pl].pom);

const WATER = "#3FA9F5";
const Water: React.FC<{ p: V3; s: V3; opacity?: number }> = ({ p, s, opacity = 0.75 }) => (
  <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} castShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={WATER} transparent opacity={opacity} roughness={0.2} />
  </mesh>
);
const Glass: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.13, 0.1, 0.4, 14]} /><meshStandardMaterial color="#DFF3FF" transparent opacity={0.6} /></mesh>
    <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.115, 0.095, 0.3, 14]} /><meshStandardMaterial color={WATER} /></mesh>
  </group>
);
const Pool: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Box s={[2.2, 0.2, 1.2]} p={[0, 0.1, 0]} color="#F2F2F2" />
    <Box s={[2.0, 0.05, 1.0]} p={[0, 0.22, 0]} color={WATER} shadow={false} />
  </group>
);
const Pyramid: React.FC<{ p: V3 }> = ({ p }) => (
  <mesh position={[p[0], p[1] + 1.74, p[2]]} rotation={[0, Math.PI / 4, 0]} castShadow>
    <coneGeometry args={[4.09, 3.48, 4]} />
    <meshStandardMaterial color="#D9B56B" roughness={1} flatShading />
  </mesh>
);

export const k024: KitEp = {
  id: "k024",
  style: "B",
  base: { episode: ep024, voices },
  beats: [
    { line: 0, place: "street", shot: "medium", env: "day", pom: { expr: "amazed", pose: "hold" } },
    { line: 1, place: "street", shot: "wide", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 2, place: "street", shot: "wide", pom: { expr: "amazed", pose: "pointUp" } },
    { line: 3, place: "desert", shot: "wide", env: "day", pom: { expr: "shocked", pose: "armsUp" } },
    { line: 4, place: "desert", shot: "medium", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 5, place: "desert", shot: "far", pom: { expr: "shocked", pose: "armsUp" } },
    { line: 6, place: "desert", shot: "far", pom: { expr: "relieved", pose: "idle" } },
    { line: 7, place: "ocean", shot: "wide", env: "day", pom: { expr: "amazed", pose: "pointUp" } },
    { line: 8, place: "ocean", shot: "close", pom: { expr: "relieved", pose: "armsUp" } },
  ],
  moon: () => 0,
  extras: (c) => {
    const b = c.beat;
    const st = pomAt("street");
    const de = pomAt("desert");
    return (
      <>
        {b === 0 ? <><Glass p={add(st, [1.0, 0, 0.4])} /><Pool p={add(st, [0.4, 0, -1.8])} /></> : null}
        {b === 1 ? <>{Array.from({ length: 12 }, (_, i) => <Glass key={i} p={add(st, [-1.9 + i * 0.35, 0, 0.6])} />)}<Pool p={add(st, [0.4, 0, -2.2])} /></> : null}
        {b === 2 ? <>{Array.from({ length: 6 }, (_, i) => <Pool key={i} p={add(st, [-2.4 + (i % 3) * 2.4, 0, -1.6 - Math.floor(i / 3) * 1.5])} s={0.9} />)}</> : null}
        {b === 3 ? <Water p={add(de, [-1.3, 0, -3.2])} s={[3.2, 3.2, 3.2]} /> : null}
        {b === 4 ? <><Water p={add(de, [-3.0, 0, -12])} s={[3.2, 3.2, 3.2]} /><Pyramid p={add(de, [2.2, 0, -12])} /></> : null}
        {b === 5 || b === 6 ? <><Water p={add(de, [-3.5, 0, -2.0])} s={[3.2, 3.2, 3.2]} opacity={0.9} /><Water p={add(de, [3.0, 0, -27])} s={[25, 25, 25]} opacity={0.7} /></> : null}
      </>
    );
  },
  tags: (c) => {
    const st = pomAt("street");
    const de = pomAt("desert");
    return c.beat === 1
      ? [{ text: "8.3 BILLION GLASSES", at: add(st, [0, 2.4, 0.6]), bg: "#9FE3FF" }]
      : c.beat === 2
        ? [{ text: "≈ 830 OLYMPIC POOLS", at: add(st, [0, 2.4, -1.6]), bg: "#9FE3FF" }]
        : c.beat === 3
          ? [{ text: "ALL OF IT ≈ 128 M WIDE", at: add(de, [-1.3, 4.0, -3.2]), bg: "#FFD166" }]
          : c.beat === 4
            ? [{ text: "GREAT PYRAMID ≈ 139 M", at: add(de, [0.9, 2.4, -11]), bg: "#F3D9A0" }]
            : c.beat === 5
              ? [{ text: "1 KM³ = 400,000 POOLS", at: add(de, [0.8, 5.0, -2]), bg: "#FFD166" }]
              : [];
  },
};
