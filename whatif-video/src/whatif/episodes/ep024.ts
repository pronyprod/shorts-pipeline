// Episode 24 (Round 3 #41, category: Absurd scale): "What if everyone poured one glass into one pool?"
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep024.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  people: { value: 8.3e9, note: "World population about 8.3 billion in 2026.", source: "UN World Population Prospects 2024 (via PRB 2026 data sheet, Worldometer)" },
  glassMl: { value: 250, note: "A drinking glass is taken as 250 ml (a common serving size). ASSUMPTION stated for the maths, not a measured fact.", source: "Assumption for the premise; 250 ml is the standard 'one cup' metric measure" },
  poolM3: { value: 2500, note: "An Olympic-size pool is 50 m x 25 m x 2 m minimum depth = 2,500 cubic metres (2.5 million litres).", source: "World Aquatics facility rules (50 m x 25 m, 2 m minimum depth), summarised on Wikipedia 'Olympic-size swimming pool'" },
  pyramidM: { value: 138.5, note: "The Great Pyramid of Giza is about 138.5 m tall today (146.6 m originally, before the casing stones were lost).", source: "Britannica 'Great Pyramid'; Wikipedia 'Great Pyramid of Giza' infobox" },
  oceanKm3: { value: 1.335e9, note: "The ocean holds about 1.335 billion cubic kilometres of water (other estimates 1.33 to 1.37 billion). The script says 'about one point three billion'.", source: "NOAA National Ocean Service, 'How much water is in the ocean?' (NGDC); Charette & Smith 2010, Oceanography (1.332 billion)" },
} as const;

const END_T = 8;
export const CLIMAX_T = 3;
export const TWIST_T = 5;

export const litres = (FACTS.people.value * FACTS.glassMl.value) / 1000;
export const poolsFilled = litres / (FACTS.poolM3.value * 1000);
export const cubeSideM = Math.cbrt(litres / 1000);
export const poolsPerKm3 = 1e9 / FACTS.poolM3.value;
export const shareOfKm3 = litres / 1000 / 1e9;

const KNOTS: [number, number][] = [[0.1, 0.25], [1.9, litres]];
export const litresAt = (t: number) => {
  if (t <= KNOTS[0][0]) return KNOTS[0][1];
  if (t >= KNOTS[1][0]) return litres;
  const k = (t - KNOTS[0][0]) / (KNOTS[1][0] - KNOTS[0][0]);
  const e = k * k * (3 - 2 * k);
  return Math.exp(Math.log(KNOTS[0][1]) + (Math.log(litres) - Math.log(KNOTS[0][1])) * e);
};
const fmtL = (v: number) => (v >= 1e9 ? (v / 1e9).toFixed(1) + " billion" : v >= 1e6 ? (v / 1e6).toFixed(1) + " million" : v >= 1000 ? Math.round(v).toLocaleString("en-US") : v.toFixed(1));

export const ep024: Episode = {
  id: "ep024",
  template: 3,
  title: "What if everyone poured one glass into one pool?",
  counterLabel: "Water in the pool",
  ctaTitle: "WHAT SHOULD WE POUR NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < TWIST_T ? "8.3 BILLION GLASSES" : "ONE POOL"),
  counterAt: (t) => {
    if (t < TWIST_T) return { text: { value: fmtL(litresAt(t)), unit: "litres" } };
    return { label: "Olympic pools in one cubic kilometre", text: { value: "400,000", unit: "pools" } };
  },
  rungs: [
    { t: 0.05, label: "≈ one glass, 250 ml", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "≈ 8.3 billion glasses", icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "≈ 830 Olympic pools", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: "≈ a cube 128 m wide", icon: "drop", size: 1, relation: "about" },
    { t: 4, label: "≈ shorter than the Great Pyramid", icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "≈ one cubic kilometre, 400,000 pools", icon: "drop", size: 1, relation: "about" },
    { t: 6, label: "≈ your pool is a quarter of one percent", icon: "drop", size: 1, relation: "about" },
    { t: 7, label: "≈ the ocean, 1.3 billion cubic km", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "You pour one glass of water into a pool. So does every person on Earth.", text: "You pour one glass of water into a pool. So does every person on Earth.", keys: ["one glass", "every person on Earth"] },
    { t: 1, to: 2, say: "That's eight point three billion glasses. Together, just over two billion litres.", text: "That's 8.3 billion glasses. Together, just over 2 billion litres.", keys: ["8.3 billion glasses", "2 billion litres"], pause: 0.3 },
    { t: 2, to: CLIMAX_T, say: "Enough to fill eight hundred and thirty Olympic swimming pools.", text: "Enough to fill 830 Olympic swimming pools.", keys: ["830 Olympic swimming pools"], pause: 0.3 },
    { t: CLIMAX_T, to: 4, say: "Squeeze it all into one cube, and it's about one hundred and twenty-eight metres wide.", text: "Squeeze it all into one cube, and it's about 128 metres wide.", keys: ["one cube", "128 metres"], beat: "climax", pause: 0.35 },
    { t: 4, to: TWIST_T, say: "That's shorter than the Great Pyramid. It sounds huge, but it isn't.", text: "That's shorter than the Great Pyramid. It sounds huge, but it isn't.", keys: ["shorter than the Great Pyramid"], pause: 0.3 },
    { t: TWIST_T, to: 6, say: "One single cubic kilometre holds four hundred thousand Olympic pools.", text: "One single cubic kilometre holds 400,000 Olympic pools.", keys: ["one single cubic kilometre", "400,000"], beat: "twist", pause: 0.4 },
    { t: 6, to: 7, say: "Your whole pool is less than a quarter of one percent of it.", text: "Your whole pool is less than a quarter of one percent of it.", keys: ["a quarter of one percent"], pause: 0.3 },
    { t: 7, to: END_T, say: "And the ocean holds about one point three billion cubic kilometres.", text: "And the ocean holds about 1.3 billion cubic kilometres.", keys: ["1.3 billion"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should we pour next? The best comment becomes the next video.", text: "What should we pour next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep024.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep024.title.length < 50, `title under 50 characters: ${ep024.title.length}`);
  check(litres > 2e9 && litres < 2.2e9, `${(litres / 1e9).toFixed(3)} billion litres ("just over two billion")`);
  check(Math.round(poolsFilled) === 830, `${poolsFilled.toFixed(1)} pools ("eight hundred and thirty")`);
  check(Math.round(cubeSideM) === 128, `cube side ${cubeSideM.toFixed(1)} m ("one hundred and twenty-eight")`);
  check(cubeSideM < FACTS.pyramidM.value, `cube ${cubeSideM.toFixed(1)} m < pyramid ${FACTS.pyramidM.value} m (also < 146.6 m original)`);
  check(poolsPerKm3 === 400000, `${poolsPerKm3} pools per km3 ("four hundred thousand")`);
  check(shareOfKm3 < 0.0025, `pool is ${(shareOfKm3 * 100).toFixed(3)}% of 1 km3 ("less than a quarter of one percent")`);
  check(Math.abs(FACTS.oceanKm3.value / 1e9 - 1.3) < 0.05, `ocean ${(FACTS.oceanKm3.value / 1e9).toFixed(3)} billion km3 ("about one point three")`);
  let last = -1, rising = true;
  for (let t = 0; t < TWIST_T; t += 0.01) { const h = litresAt(t); if (h < last - 1e-6) rising = false; last = h; }
  check(rising && Math.abs(litresAt(1.9) - litres) < 1, "litres counter only climbs and ends at the total");
  for (const l of ep024.lines) for (const k of l.keys ?? []) check(l.text.toLowerCase().includes(k.toLowerCase()), `key "${k}" is in its line`);
  for (const l of ep024.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep024.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
