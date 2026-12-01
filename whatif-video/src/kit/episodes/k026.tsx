// Ep026 (style B): "What if you fell through the clouds of Jupiter?" (Round 3 #39, Deadly place)
// Our own simple banded gas giant in the space place (Earth and Moon moved away), then layers of cloud slabs as Pom falls.
import React from "react";
import { ep026 } from "../../whatif/episodes/ep026";
import voices from "../../whatif/episodes/ep026.voices.json";
import { Box, type V3 } from "../core";
import { ANCHORS, originOf, type PlaceId } from "../places";
import type { KitEp } from "../KitEpisode";

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const pomAt = (pl: PlaceId): V3 => add(originOf(pl), ANCHORS[pl].pom);

const BANDS = ["#E8C9A0", "#C9824F", "#F2E2C4", "#B86A3E", "#E3B889", "#9C5A38"];
const Jupiter: React.FC<{ p: V3; r: number }> = ({ p, r }) => (
  <group position={p}>
    <mesh><icosahedronGeometry args={[r, 3]} /><meshStandardMaterial color="#D9A066" flatShading /></mesh>
    {BANDS.map((c, i) => {
      const y = (i - 2.5) * r * 0.32;
      const rr = Math.sqrt(Math.max(r * r - y * y, 0.01)) * 1.005;
      return <mesh key={i} position={[0, y, 0]}><cylinderGeometry args={[rr, rr, r * 0.16, 28, 1, true]} /><meshStandardMaterial color={c} flatShading side={2} /></mesh>;
    })}
  </group>
);
const Clouds: React.FC<{ p: V3; n: number; c1: string; c2: string }> = ({ p, n, c1, c2 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} s={[5 + (i % 3) * 1.5, 0.5, 3]} p={add(p, [-3 + ((i * 2.3) % 6), -1.2 - i * 1.1, -1.5 - (i % 2) * 2])} color={i % 2 ? c1 : c2} shadow={false} />
    ))}
  </>
);

export const k026: KitEp = {
  id: "k026",
  style: "B",
  base: { episode: ep026, voices },
  beats: [
    { line: 0, place: "space", shot: "wide", env: "sunset", pom: { expr: "shocked", pose: "armsUp", float: true } },
    { line: 1, place: "space", shot: "medium", pom: { expr: "scared", pose: "hold", float: true } },
    { line: 2, place: "space", shot: "medium", pom: { expr: "scared", pose: "hold", float: true } },
    { line: 3, place: "space", shot: "close", env: "night", pom: { expr: "shocked", pose: "armsUp", float: true } },
    { line: 4, place: "space", shot: "medium", pom: { expr: "scared", pose: "idle", float: true } },
    { line: 5, place: "space", shot: "wide", env: "space", pom: { expr: "amazed", pose: "pointUp", float: true } },
    { line: 6, place: "space", shot: "medium", pom: { expr: "neutral", pose: "pointUp", float: true } },
    { line: 7, place: "space", shot: "wide", env: "sunset", pom: { expr: "relieved", pose: "idle", float: true } },
    { line: 8, place: "space", shot: "close", env: "space", pom: { expr: "relieved", pose: "armsUp", float: true } },
  ],
  opts: () => ({ space: { moon: 0, earthShift: 400, noStation: true } }),
  moon: () => 0,
  extras: (c) => {
    const b = c.beat;
    const sp = pomAt("space");
    return (
      <>
        {b === 0 || b === 5 || b === 7 || b === 8 ? <Jupiter p={add(sp, [2, -6, -48])} r={26} /> : null}
        {b === 1 ? <Clouds p={sp} n={5} c1="#F2E2C4" c2="#E3B889" /> : null}
        {b === 2 ? <Clouds p={sp} n={7} c1="#C9824F" c2="#E3B889" /> : null}
        {b === 3 || b === 4 ? <Clouds p={sp} n={8} c1="#9C5A38" c2="#B86A3E" /> : null}
        {b === 6 ? <Box s={[1.2, 0.8, 1.2]} p={add(sp, [1.6, 0.4, -0.5])} color="#CFCFCF" /> : null}
      </>
    );
  },
  tags: (c) => {
    const sp = pomAt("space");
    return c.beat === 0
      ? [{ text: "48 KM EVERY SECOND", at: add(sp, [0, 2.6, 0]), bg: "#FFD166" }]
      : c.beat === 5
        ? [{ text: "GALILEO PROBE, 1995", at: add(sp, [0, 2.8, 0]), bg: "#9FE3FF" }]
        : c.beat === 6
          ? [{ text: "58 MIN OF DATA", at: add(sp, [0, 2.6, 0]), bg: "#9FE3FF" }]
          : [];
  },
};
