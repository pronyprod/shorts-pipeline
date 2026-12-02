// Ep027 (style A: flat): "What if you counted out loud to one billion?"
// Pom counts; a number tag shows where he has got to, and a tally tower beside him grows.
import { ep027 } from "../../whatif/episodes/ep027";
import voices from "../../whatif/episodes/ep027.voices.json";
import { Box, type V3 } from "../core";
import { originOf } from "../places";
import type { KitEp } from "../KitEpisode";

const heights = [0.4, 0.8, 1.3, 1.9, 2.8, 2.8, 3.1, 4.2, 4.6, 3];

const Tower: React.FC<{ o: V3; h: number }> = ({ o, h }) => (
  <group position={o}>
    {Array.from({ length: Math.max(1, Math.round(h / 0.4)) }, (_, i) => (
      <Box key={i} s={[0.8, 0.38, 0.8]} p={[0, 0.2 + i * 0.4, 0]} color={i % 2 ? "#FFD166" : "#FF8A5B"} shadow={false} />
    ))}
  </group>
);

const TAGS: Record<number, string> = { 1: "3,600", 2: "86,400", 3: "31,557,600", 4: "1,000,000,000" };

export const k027: KitEp = {
  id: "k027",
  style: "B",
  look: "flat",
  base: { episode: ep027, voices },
  beats: [
    { line: 0, place: "street", shot: "medium", env: "day", pom: { expr: "neutral", pose: "pointUp" } },
    { line: 1, place: "street", shot: "medium", pom: { expr: "neutral", pose: "hold" } },
    { line: 2, place: "nightTown", shot: "medium", env: "night", pom: { expr: "scared", pose: "hold" } },
    { line: 3, place: "street", shot: "medium", env: "sunset", pom: { expr: "scared", pose: "hold" } },
    { line: 4, place: "street", shot: "wide", env: "day", pom: { expr: "shocked", pose: "armsUp" } },
    { line: 5, place: "street", shot: "medium", pom: { expr: "scared", pose: "hold" } },
    { line: 6, place: "street", shot: "medium", pom: { expr: "shocked", pose: "pointUp" } },
    { line: 7, place: "desert", shot: "wide", env: "sunset", pom: { expr: "shocked", pose: "armsUp" } },
    { line: 8, place: "desert", shot: "medium", pom: { expr: "relieved", pose: "pointUp" } },
    { line: 9, place: "desert", shot: "medium", pom: { expr: "relieved", pose: "pointUp" } },
  ],
  extras: (c) => {
    const ox = originOf(c.beat < 2 || (c.beat > 2 && c.beat < 7) ? "street" : c.beat === 2 ? "nightTown" : "desert")[0];
    return <Tower o={[ox + 4.2, 0, 1.2]} h={heights[c.beat] ?? 2} />;
  },
  tags: (c) => {
    const text = TAGS[c.beat];
    if (!text) return [];
    const ox = originOf(c.beat === 2 ? "nightTown" : "street")[0];
    return [{ text, at: [ox + (c.beat === 2 ? 1.2 : 2.4), c.beat === 2 ? 3.0 : 3.6, 2] as V3, bg: "#FFD166" }];
  },
};
