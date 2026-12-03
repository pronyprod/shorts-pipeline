// Episode 25 (Timely slot, category: Deadly place): "What if you stood on a new world beyond Pluto?"
// Timely source: 2026 ED138, a possible dwarf planet found in Rubin Observatory data (announced 27 Oct 2026; Nature World News 2 Nov 2026).
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep025.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  distAu: { value: 46, note: "2026 ED138 is currently about 46 astronomical units from the Sun. It is a CANDIDATE dwarf planet (not confirmed); the script says 'possible'.", source: "Nature World News, 2 Nov 2026; Sky at Night Magazine, 30 Oct 2026 (Minor Planet Center announcement 27 Oct 2026)" },
  plutoAu: { value: 40, note: "Pluto's average distance from the Sun is about 40 AU.", source: "Sky at Night Magazine, 30 Oct 2026; NASA Pluto fact sheet (39.5 AU)" },
  lightMinPerAu: { value: 499, note: "Sunlight takes about 499 seconds (8.3 minutes) to travel 1 AU.", source: "NASA Solar System Exploration, 'Sun: Facts' (8 min 20 s); IAU light-time for 1 AU = 499.0 s" },
  sizeKmLow: { value: 600, note: "Preliminary diameter estimate, low end: 600 km. UNCERTAIN: it depends on distance, brightness and an assumed reflectivity; infrared data are still needed.", source: "Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026" },
  sizeKmHigh: { value: 1500, note: "Preliminary diameter estimate, high end: 1,500 km. UNCERTAIN (see above).", source: "Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026" },
  plutoKm: { value: 2377, note: "Pluto's mean diameter is 2,377 km ('nearly twenty-four hundred').", source: "NASA Pluto fact sheet (mean radius 1,188.3 km)" },
  fullMoonLux: { value: 0.3, note: "A bright full Moon gives at most about 0.3 lux; direct sunlight on Earth is about 100,000 lux or more. Used for 'over one hundred times brighter than a full Moon' (computed ratio is about 150 or more, using the most generous Moon value).", source: "Wikipedia 'Orders of magnitude (illuminance)' (full moon 0.05-0.3 lux, direct sunlight 100,000 lux); NOAA/NASA sunlight figures" },
  sunLux: { value: 100000, note: "Direct sunlight at Earth, lower end of the usual 100,000-130,000 lux range.", source: "Wikipedia 'Sunlight' / 'Lux' illuminance table" },
  found: { value: 13, note: "Matthew Holman (Harvard & Smithsonian) found the object on 13 Oct 2026 by running Rubin Observatory data through a search code that links detections of moving objects across billions of observations. It lies near the crowded Milky Way, where millions of stars hide faint movers.", source: "Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026" },
  ceresKm: { value: 940, note: "Ceres, the dwarf planet in the asteroid belt, has a mean diameter of about 940 km (939.4 km). Shown only as a size comparison ball.", source: "NASA Solar System Exploration, Ceres facts (diameter 939.4 km)" },
  many: { value: 1, note: "Reporting says there could be many more such worlds.", source: "Sky at Night Magazine headline, 30 Oct 2026" },
} as const;

const END_T = 8;
export const CLIMAX_T = 2;
export const TWIST_T = 5;

export const lightHours = (FACTS.distAu.value * FACTS.lightMinPerAu.value) / 3600;
export const dimFactor = FACTS.distAu.value ** 2;
export const moonTimes = FACTS.sunLux.value / dimFactor / FACTS.fullMoonLux.value;

const KNOTS: [number, number][] = [[0.1, 1], [0.85, FACTS.distAu.value]];
export const auAt = (t: number) => {
  if (t <= KNOTS[0][0]) return KNOTS[0][1];
  if (t >= KNOTS[1][0]) return KNOTS[1][1];
  const k = (t - KNOTS[0][0]) / (KNOTS[1][0] - KNOTS[0][0]);
  const e = k * k * (3 - 2 * k);
  return Math.exp(Math.log(KNOTS[0][1]) + (Math.log(KNOTS[1][1]) - Math.log(KNOTS[0][1])) * e);
};

export const ep025: Episode = {
  id: "ep025",
  template: 3,
  title: "What if you stood on a new world beyond Pluto?",
  counterLabel: "Distance from the Sun",
  ctaTitle: "WHERE SHOULD WE GO NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < CLIMAX_T ? "POSSIBLE NEW DWARF PLANET" : t < TWIST_T ? "2026 ED138" : "FOUND OCT 2026"),
  counterAt: (t) => {
    if (t < CLIMAX_T) return { text: { value: auAt(t).toFixed(1), unit: "AU" } };
    if (t < 4) return { label: "Sunlight compared with home", text: { value: "1 in 2,100", unit: "" } };
    if (t < TWIST_T) return { label: "Width (estimate)", text: { value: "600-1,500", unit: "km" } };
    return { label: "Found on", text: { value: "13 Oct 2026", unit: "" } };
  },
  rungs: [
    { t: 0.05, label: "≈ Earth, 1 AU from the Sun", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "≈ beyond Pluto's 40 AU", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: "≈ 2,100 times dimmer than at home", icon: "drop", size: 1, relation: "about" },
    { t: 3, label: "≈ over 100 full Moons of light", icon: "drop", size: 1, relation: "about" },
    { t: 4, label: "≈ smaller than Pluto, 2,377 km", icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "≈ found 13 Oct 2026", icon: "drop", size: 1, relation: "about" },
    { t: 7, label: "≈ maybe many more out there", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "You step onto a possible new dwarf planet, forty-six times farther from the Sun than home.", text: "You step onto a possible new dwarf planet, 46 times farther from the Sun than home.", keys: ["possible new dwarf planet", "46 times farther"] },
    { t: 1, to: CLIMAX_T, say: "Sunlight takes over six hours to get here. Call home, and the answer takes nearly thirteen.", text: "Sunlight takes over six hours to get here. Call home, and the answer takes nearly 13.", keys: ["over six hours", "nearly 13"], pause: 0.3 },
    { t: CLIMAX_T, to: 3, say: "The Sun is a tiny, sharp dot, about two thousand times dimmer than at home.", text: "The Sun is a tiny, sharp dot, about 2,000 times dimmer than at home.", keys: ["tiny, sharp dot", "2,000 times dimmer"], beat: "climax", pause: 0.35 },
    { t: 3, to: 4, say: "Yet that dot is still over one hundred times brighter than our full Moon.", text: "Yet that dot is still over 100 times brighter than our full Moon.", keys: ["over 100 times brighter"], pause: 0.3 },
    { t: 4, to: TWIST_T, say: "Your world may be six hundred to fifteen hundred kilometres wide. Pluto is nearly twenty-four hundred.", text: "Your world may be 600 to 1,500 kilometres wide. Pluto is nearly 2,400.", keys: ["600 to 1,500 kilometres", "nearly 2,400"], pause: 0.3 },
    { t: TWIST_T, to: 6, say: "And astronomers only found it this October, hidden among millions of stars.", text: "And astronomers only found it this October, hidden among millions of stars.", keys: ["this October", "millions of stars"], beat: "twist", pause: 0.4 },
    { t: 6, to: 7, say: "A search code sifted billions of detections, until one slow dot stood out.", text: "A search code sifted billions of detections, until one slow dot stood out.", keys: ["billions of detections", "one slow dot"], pause: 0.3 },
    { t: 7, to: END_T, say: "Astronomers think there could be many more worlds out there.", text: "Astronomers think there could be many more worlds out there.", keys: ["many more worlds"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should we visit next? The best comment becomes the next video.", text: "What should we visit next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep025.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep025.title.length < 50, `title under 50 characters: ${ep025.title.length}`);
  check(FACTS.distAu.value / FACTS.plutoAu.value > 1.1, `${FACTS.distAu.value} AU is beyond Pluto's ${FACTS.plutoAu.value} AU`);
  check(Math.round(FACTS.distAu.value) === 46, "forty-six times farther (46 AU vs 1 AU)");
  check(lightHours > 6 && lightHours < 7, `sunlight takes ${lightHours.toFixed(2)} h ("over six hours")`);
  check(2 * lightHours > 12 && 2 * lightHours < 13, `call + answer ${(2 * lightHours).toFixed(2)} h ("nearly thirteen")`);
  check(dimFactor > 2000 && dimFactor < 2200, `${dimFactor} times dimmer ("about two thousand"; counter says 1 in 2,100)`);
  check(moonTimes > 100, `sunlight there is ${moonTimes.toFixed(0)}x a full Moon at its brightest ("over one hundred")`);
  check(FACTS.sizeKmHigh.value < FACTS.plutoKm.value, "even the high estimate is smaller than Pluto");
  check(FACTS.plutoKm.value > 2300 && FACTS.plutoKm.value < 2400, `Pluto ${FACTS.plutoKm.value} km ("nearly twenty-four hundred")`);
  let last = -1, rising = true;
  for (let t = 0; t < CLIMAX_T; t += 0.01) { const h = auAt(t); if (h < last - 1e-6) rising = false; last = h; }
  check(rising && Math.abs(auAt(0.85) - 46) < 1e-6, "AU counter only climbs and ends at 46");
  for (const l of ep025.lines) for (const k of l.keys ?? []) check(l.text.toLowerCase().includes(k.toLowerCase()), `key "${k}" is in its line`);
  for (const l of ep025.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep025.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
