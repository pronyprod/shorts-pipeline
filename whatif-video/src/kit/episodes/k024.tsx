// Ep024 (style D): "She fell 3 km and walked home" (PomProds Story S1, Juliane Koepcke).
// One continuous camera: a storm over the forest, Pom (stand-in, never her likeness) alone among the trees,
// a stream that grows into a river (water ribbon), a forest-workers' hut, then the plain suit and a lab-like station.
import React from "react";
import { Box, type V3 } from "../core";
import { ANCHORS, originOf } from "../places";
import { ep024 } from "../../whatif/episodes/ep024";
import voices from "../../whatif/episodes/ep024.voices.json";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const FO = originOf("forest");
const OC = originOf("ocean");
const POM = add(FO, ANCHORS.forest.pom);

const Seat: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p} rotation={[0, 0.4, 0.15]}>
    <Box s={[0.7, 0.18, 0.7]} p={[0, 0.2, 0]} color="#5B6C8F" />
    <Box s={[0.7, 0.8, 0.15]} p={[0, 0.65, -0.3]} color="#5B6C8F" />
  </group>
);

const Stream: React.FC<{ p: V3; w: number }> = ({ p, w }) => (
  <group position={p}>
    <Box s={[w, 0.05, 6]} p={[0, 0.03, 0]} color="#4FA3D9" shadow={false} />
  </group>
);

const Hut: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box s={[1.6, 1.0, 1.2]} p={[0, 0.5, 0]} color="#9A6B3F" />
    <Box s={[1.9, 0.18, 1.5]} p={[0, 1.1, 0]} color="#6E4A2A" />
    <Box s={[0.35, 0.6, 0.05]} p={[0, 0.32, 0.62]} color="#3A2A1A" shadow={false} />
  </group>
);

export const k024: KitEp = {
  id: "k024",
  style: "D",
  base: { episode: ep024, voices },
  beats: [
    { line: 0, place: "forest", shot: "wide", move: "pull", env: "night", board: false, pom: { expr: "shocked", pose: "armsUp", at: [0.6, 3.2, 3.0] } },
    { line: 1, place: "forest", shot: "medium", move: "push", env: "night", board: false, pom: { expr: "scared", pose: "armsUp" } },
    { line: 2, place: "forest", shot: "medium", move: "orbitL", env: "day", pom: { expr: "scared" } },
    { line: 3, place: "forest", shot: "close", move: "push", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 4, place: "ocean", shot: "medium", move: "orbitR", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 5, place: "forest", shot: "wide", move: "crane", env: "sunset", pom: { expr: "relieved", pose: "armsUp" } },
    { line: 6, place: "lab", shot: "medium", move: "push", env: "lab", pom: { expr: "relieved", pose: "pointUp", outfit: "suit" } },
    { line: 7, place: "street", shot: "wide", move: "pull", env: "sunset", pom: { expr: "relieved", pose: "pointUp" } },
  ],
  extras: (c) => (
    <>
      {c.beat === 0 ? <Seat p={add(POM, [0.9, 1.4 + 1.8 * (1 - c.p), -0.6])} /> : null}
      {c.beat === 3 ? <Stream p={add(FO, [2.2, 0, 1.0])} w={0.5} /> : null}
      {c.beat === 4 ? <Stream p={add(OC, [1.8, 0.02, 0])} w={1.6} /> : null}
      {c.beat === 5 ? <Hut p={add(FO, [2.6, 0, 0.4])} /> : null}
    </>
  ),
  tags: (c) =>
    c.beat === 1
      ? [{ text: "JULIANE KOEPCKE, 17", at: add(FO, [0.4, 2.7, 3.0]) as V3, bg: "#FFD166" }]
      : c.beat === 5
        ? [{ text: "DAY 11: A CAMP", at: add(FO, [0.6, 2.9, 3.0]) as V3, bg: "#9BE7A8" }]
        : [],
};
