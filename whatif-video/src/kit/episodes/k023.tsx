// Ep023 (style P, pixel): "What if you ate 100 Carolina Reapers?" (Round 3 #30, Food/drink)
// Inside your mouth: a pile of red peppers grows (1, 10, 50, 100), then a glowing heat-sensor orb (TRPV1)
// and a gold medal (the 2021 Nobel Prize), then the street.
import React from "react";
import { random } from "remotion";
import { ep023 } from "../../whatif/episodes/ep023";
import voices from "../../whatif/episodes/ep023.voices.json";
import { Box, type V3 } from "../core";
import { ANCHORS, BODY, originOf } from "../places";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const BD = originOf("body");
const MOUTH = add(BD, BODY.mouth);
const LAB = add(originOf("lab"), ANCHORS.lab.pom);
const smooth = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

// one pepper: a long red body, a green cap
const Pepper: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0.15]}>
    <Box s={[0.5, 0.2, 0.2]} p={[0, 0.1, 0]} color="#D7263D" />
    <Box s={[0.18, 0.15, 0.15]} p={[0.3, 0.1, 0]} color="#B3122A" />
    <Box s={[0.1, 0.12, 0.12]} p={[-0.3, 0.14, 0]} color="#2E9E4F" />
  </group>
);

const PepperPile: React.FC<{ p: V3; n: number; spread?: number }> = ({ p, n, spread = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => (
      <Pepper key={i} p={[(random(`px${i}`) - 0.5) * 2.4 * spread, 0.05 + (i % 5) * 0.18, (random(`pz${i}`) - 0.5) * 1.4 * spread]} ry={random(`pr${i}`) * 6} />
    ))}
  </group>
);

// the heat sensor: a pulsing orb with spikes
const Sensor: React.FC<{ p: V3; frame: number; hot: number }> = ({ p, frame, hot }) => (
  <group position={p}>
    <mesh scale={0.55 + Math.sin(frame / 8) * 0.04}>
      <icosahedronGeometry args={[1, 1]} />
      <meshToonMaterial color={hot > 0.5 ? "#FF5A36" : "#4DD0E1"} emissive={hot > 0.5 ? "#FF2A00" : "#00ACC1"} emissiveIntensity={0.9} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => (
      <Box key={i} s={[0.1, 0.4, 0.1]} p={[Math.cos((i / 8) * 6.283) * 0.75, Math.sin((i / 8) * 6.283) * 0.75, 0]} r={[0, 0, (i / 8) * 6.283 - Math.PI / 2]} color="#FFD166" emissive="#FFB300" ei={0.6} shadow={false} />
    ))}
  </group>
);

const Medal: React.FC<{ p: V3; frame: number }> = ({ p, frame }) => (
  <group position={p} rotation={[0, Math.sin(frame / 30) * 0.5, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.06, 20]} />
      <meshToonMaterial color="#FFC107" emissive="#B8860B" emissiveIntensity={0.5} />
    </mesh>
    <Box s={[0.1, 0.4, 0.03]} p={[0, 0.45, 0]} color="#3A5BA0" shadow={false} />
  </group>
);

export const k023: KitEp = {
  id: "k023",
  style: "D",
  look: "pixel",
  base: { episode: ep023, voices },
  beats: [
    { line: 0, place: "body", shot: "medium", move: "push", env: "body", pom: { expr: "shocked", pose: "pointUp", at: BODY.mouth }, trail: ["You", "Your mouth"] },
    { line: 1, place: "body", shot: "close", move: "orbitL", pom: { expr: "scared", at: BODY.mouth }, trail: ["You", "Your mouth", "1 pepper"] },
    { line: 2, place: "body", shot: "medium", move: "orbitR", pom: { expr: "scared", at: BODY.mouth }, trail: ["You", "Your mouth", "10 peppers"] },
    { line: 3, place: "body", shot: "medium", move: "push", pom: { expr: "scared", pose: "armsUp", at: BODY.mouth }, trail: ["You", "Your mouth", "50 peppers"] },
    { line: 4, place: "body", shot: "wide", move: "pull", pom: { expr: "scared", pose: "armsUp", at: BODY.mouth }, trail: ["You", "Your mouth", "100 peppers"] },
    { line: 5, place: "body", shot: "medium", move: "hold", pom: { expr: "shocked", pose: "pointUp", at: BODY.mouth }, trail: ["You", "Your mouth", "The twist"] },
    { line: 6, place: "body", shot: "medium", move: "push", pom: { expr: "neutral", pose: "pointUp", at: BODY.mouth }, trail: ["You", "Heat sensor"] },
    { line: 7, place: "lab", shot: "medium", move: "drop", env: "lab", pom: { expr: "relieved", pose: "pointUp", outfit: "suit" }, trail: ["TRPV1", "Nobel Prize 2021"], sfx: ["pop"] },
    { line: 8, place: "street", shot: "wide", move: "pull", env: "sunset", pom: { expr: "relieved", pose: "pointUp" }, trail: ["You", "Next?"] },
  ],
  opts: (c) => ({ body: { breath: 1, boil: c.beat >= 1 && c.beat <= 4 ? 0.4 + c.beat * 0.15 : 0 } }),
  extras: (c) => {
    const n = c.beat === 0 ? 100 : c.beat === 1 ? 1 : c.beat === 2 ? 10 : c.beat === 3 ? 50 : c.beat === 4 ? 100 : 0;
    return (
      <>
        {n > 0 ? <PepperPile p={add(MOUTH, [-1.8, 0.35, 0.4])} n={Math.min(60, n)} spread={n > 40 ? 1.3 : 0.8} /> : null}
        {c.beat === 5 ? <PepperPile p={add(MOUTH, [-1.8, 0.35, 0.4])} n={30} spread={1.3} /> : null}
        {c.beat === 6 ? <Sensor p={add(MOUTH, [1.6, 2.0, 0.6])} frame={c.frame} hot={smooth(c.p, 0.45, 0.6)} /> : null}
        {c.beat === 7 ? <Medal p={add(LAB, [-0.75, 0.9, 0.5])} frame={c.frame} /> : null}
      </>
    );
  },
  tags: (c) =>
    c.beat === 6
      ? [{ text: "TRPV1 SWITCHES ON ≈ 43 °C", at: add(MOUTH, [1.6, 3.1, 0.6]), bg: "#FFD166" }]
      : c.beat === 4
        ? [{ text: "100 × 1.6M ≈ 164M UNITS", at: add(MOUTH, [-0.6, 2.6, 0.4]), bg: "#FF9A8B" }]
        : [],
};
