// Episode 28 (Round 3 #40, category: Deadly place): "What if you stood on the Moon at noon?"
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep028.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  noonC: { value: 127, note: "Moon surface areas heat up to about 260 F (127 C) in daylight. The script says the ground 'can reach' 127. Other sources give about 120 C at the equator (Diviner); APPROXIMATE, and it varies by place.", source: "NASA LRO, 'NASA's LRO finds lunar pits harbor comfortable temperatures' (nasa.gov); Space.com / ESA quote 120-123 C" },
  boilC: { value: 100, note: "Water boils at 100 C at sea-level pressure on Earth. The script says 'hotter than boiling water' (127 > 100).", source: "NIST / standard reference: boiling point of water 100 C at 1 atm" },
  nightC: { value: -173, note: "The same surface cools to about minus 280 F (minus 173 C) at night. Permanently shadowed polar craters are colder still (ESA: about minus 233 C). The script says 'drops to minus 173'.", source: "NASA LRO (nasa.gov, lunar pits article)" },
  dayEarthDays: { value: 15, note: "A day on the Moon lasts about 15 Earth days of sunlight, followed by about 15 Earth days of night (a full lunar day-night cycle is about 29.5 Earth days). Script: 'a day that lasts about fifteen Earth days'.", source: "NASA Science, Moon facts / NASA LRO" },
  walkers: { value: 12, note: "Twelve people walked on the Moon, all on Apollo missions 11, 12, 14, 15, 16 and 17 (1969-1972).", source: "NASA, Apollo program; Wikipedia 'List of Apollo astronauts' / 'Apollo program'" },
  coolingGarment: { value: 1, note: "Apollo moonwalkers wore a Liquid Cooling Garment under the suit: underwear with a network of thin water tubes that carried body heat away to the backpack, which vented it to space.", source: "NASA, Apollo Lunar Surface Journal 'Working on the Moon: Thermal Environment'; Smithsonian National Air and Space Museum, Apollo A7L suit" },
  hours: { value: 7, note: "Apollo 17's second moonwalk lasted about 7 h 37 min and its first about 7 h 12 min, so 'over seven hours' is true. APPROXIMATE for the others.", source: "NASA, Apollo 17 Mission Report / Apollo Lunar Surface Journal (EVA durations)" },
} as const;

const END_T = 8;
export const CLIMAX_T = 3;
export const TWIST_T = 4;

const KNOTS: [number, number][] = [[0.1, 30], [1.0, FACTS.noonC.value]];
export const tempAt = (t: number) => {
  if (t <= KNOTS[0][0]) return KNOTS[0][1];
  if (t >= KNOTS[1][0]) return FACTS.noonC.value;
  const k = (t - KNOTS[0][0]) / (KNOTS[1][0] - KNOTS[0][0]);
  return KNOTS[0][1] + (FACTS.noonC.value - KNOTS[0][1]) * k * k * (3 - 2 * k);
};

export const ep028: Episode = {
  id: "ep028",
  template: 3,
  title: "What if you stood on the Moon at noon?",
  counterLabel: "Ground temperature",
  ctaTitle: "WHAT SHOULD YOU SURVIVE NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < TWIST_T ? "MOON, NOON" : "APOLLO, 1969-72"),
  counterAt: (t) => {
    if (t < 3) return { text: { value: String(Math.round(tempAt(t))), unit: "°C" } };
    if (t < TWIST_T) return { label: "Same ground at night", text: { value: String(FACTS.nightC.value), unit: "°C" } };
    if (t < 6) return { label: "People who walked there", text: { value: String(FACTS.walkers.value), unit: "" } };
    if (t < 7) return { label: "Longest moonwalks", text: { value: "7+", unit: "hours" } };
    return { label: "Air to carry heat away", text: { value: "NONE", unit: "" } };
  },
  rungs: [
    { t: 0.05, label: "≈ ground up to 127 °C", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "≈ hotter than boiling water", icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "≈ no air to cool you", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: "≈ 173 °C below zero at night", icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "≈ 12 Apollo moonwalkers", icon: "drop", size: 1, relation: "about" },
    { t: 5, label: "≈ underwear with water tubes", icon: "drop", size: 1, relation: "about" },
    { t: 6, label: "≈ over 7 hours outside", icon: "drop", size: 1, relation: "about" },
    { t: 7, label: "≈ the suit did the cooling", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "You stand on the Moon at noon, and the ground can reach one hundred twenty-seven degrees Celsius.", text: "You stand on the Moon at noon, and the ground can reach 127 degrees Celsius.", keys: ["127 degrees Celsius"] },
    { t: 1, to: 2, say: "That is hotter than boiling water.", text: "That is hotter than boiling water.", keys: ["boiling water"], pause: 0.3 },
    { t: 2, to: CLIMAX_T, say: "And there is no air to carry the heat away from you.", text: "And there is no air to carry the heat away from you.", keys: ["no air"], pause: 0.3 },
    { t: CLIMAX_T, to: TWIST_T, say: "Noon is only the middle of a day that lasts fifteen Earth days. Then the night drops to minus one hundred seventy-three.", text: "Noon is only the middle of a day that lasts 15 Earth days. Then the night drops to minus 173.", keys: ["15 Earth days", "minus 173"], beat: "climax", pause: 0.35 },
    { t: TWIST_T, to: 5, say: "But twelve people have walked there. Apollo astronauts wore water-cooled underwear.", text: "But twelve people have walked there. Apollo astronauts wore water-cooled underwear.", keys: ["twelve people", "water-cooled underwear"], beat: "twist", pause: 0.4 },
    { t: 5, to: 6, say: "Thin tubes of cool water carried their body heat away.", text: "Thin tubes of cool water carried their body heat away.", keys: ["cool water"], pause: 0.3 },
    { t: 6, to: 7, say: "Some moonwalks lasted over seven hours.", text: "Some moonwalks lasted over seven hours.", keys: ["over seven hours"], pause: 0.3 },
    { t: 7, to: END_T, say: "Without air, the suit had to do the cooling for them.", text: "Without air, the suit had to do the cooling for them.", keys: ["the suit"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should you survive next? The best comment becomes the next video.", text: "What should you survive next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep028.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep028.title.length < 50, `title under 50 characters: ${ep028.title.length}`);
  check(FACTS.noonC.value === 127, "127 C (script 'one hundred twenty-seven')");
  check(FACTS.noonC.value > FACTS.boilC.value, "127 > 100 ('hotter than boiling water')");
  check(FACTS.nightC.value === -173, "-173 C (script 'minus one hundred seventy-three')");
  check(FACTS.dayEarthDays.value === 15, "15 Earth days (script 'fifteen')");
  check(FACTS.walkers.value === 12, "12 moonwalkers (script 'twelve')");
  check(FACTS.hours.value === 7, "over 7 hours (script 'over seven hours')");
  let last = -1e9, rising = true;
  for (let t = 0; t < 3; t += 0.01) { const h = tempAt(t); if (h < last - 1e-6) rising = false; last = h; }
  check(rising && Math.abs(tempAt(1) - 127) < 1e-6, "temperature counter only climbs and ends at 127");
  for (const l of ep028.lines) for (const k of l.keys ?? []) check(l.text.toLowerCase().includes(k.toLowerCase()), `key "${k}" is in its line`);
  for (const l of ep028.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep028.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
