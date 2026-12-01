// Episode 26 (Round 3 #39, category: Deadly place): "What if you fell through the clouds of Jupiter?"
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep026.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  entryKmS: { value: 48, note: "The Galileo probe hit Jupiter's atmosphere at about 48 km/s relative to the planet. The script says 'about forty-eight kilometres every second'. It is the probe's speed; a falling person is a stand-in.", source: "Wikipedia 'Galileo (spacecraft)' / 'Galileo Probe' infobox (about 48 km/s, 110,000 mph); NASA Galileo probe mission pages" },
  depthKm: { value: 156, note: "Six instruments collected data through 156 km of descent after the parachute opened (below the cloud-top level where entry ended).", source: "NASA/JPL, 'Galileo probe suggests planetary science reappraisal' (156 km of descent)" },
  pressureAtm: { value: 22.7, note: "About 22.7 atmospheres (about 23 bar) where the probe's transmitter failed. APPROXIMATE; the script says 'over twenty times' sea-level air pressure on Earth (1 atm).", source: "NASA Galileo probe results (JPL/NASA Science, about 22 bar at the last data)" },
  minutes: { value: 58, note: "The probe returned data for about 58 minutes (NASA mission pages). Contact was lost about 61 minutes after entry (Wikipedia: 61.4 min mission duration). The script says 'about fifty-eight minutes of data'.", source: "NASA Science, Galileo probe pages (58 minutes); Wikipedia infobox 61.4 min" },
  entryDate: { value: 1995, note: "The Galileo probe entered Jupiter's atmosphere on 7 December 1995.", source: "NASA Science, Galileo mission; Wikipedia 'Galileo Probe' (22:04:44 UTC, 7 Dec 1995)" },
  noSurface: { value: 1, note: "Jupiter is a gas giant with no solid surface to land on.", source: "NASA Science, Jupiter facts" },
} as const;

const END_T = 8;
export const CLIMAX_T = 3;
export const TWIST_T = 5;

const KNOTS: [number, number][] = [[0.1, 0], [3.0, FACTS.depthKm.value]];
export const depthAt = (t: number) => {
  if (t <= KNOTS[0][0]) return 0;
  if (t >= KNOTS[1][0]) return FACTS.depthKm.value;
  const k = (t - KNOTS[0][0]) / (KNOTS[1][0] - KNOTS[0][0]);
  return FACTS.depthKm.value * k * k * (3 - 2 * k);
};

export const ep026: Episode = {
  id: "ep026",
  template: 3,
  title: "What if you fell through the clouds of Jupiter?",
  counterLabel: "Falling into Jupiter",
  ctaTitle: "WHAT SHOULD YOU SURVIVE NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < TWIST_T ? "FALLING" : "GALILEO, 1995"),
  counterAt: (t) => {
    if (t < TWIST_T) return { text: { value: String(Math.round(depthAt(t))), unit: "km down" } };
    if (t < 6) return { label: "NASA's Galileo probe dived in", text: { value: String(FACTS.entryDate.value), unit: "" } };
    if (t < 7) return { label: "Galileo probe sent data for", text: { value: "58", unit: "minutes" } };
    return { label: "Solid ground to land on", text: { value: "NONE", unit: "" } };
  },
  rungs: [
    { t: 0.05, label: "≈ 48 km every second", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "≈ clouds with no ground below", icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "≈ pressure and heat climbing", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: "≈ 20+ times sea-level pressure", icon: "drop", size: 1, relation: "about" },
    { t: 4, label: "≈ your body gives up", icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "≈ a NASA robot, 7 Dec 1995", icon: "drop", size: 1, relation: "about" },
    { t: 6, label: "≈ about 58 minutes of data", icon: "drop", size: 1, relation: "about" },
    { t: 7, label: "≈ a planet with no surface", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "You fall into Jupiter's clouds at forty-eight kilometres every second.", text: "You fall into Jupiter's clouds at 48 kilometres every second.", keys: ["48 kilometres every second"] },
    { t: 1, to: 2, say: "There is no ground below you. Only deeper, thicker air.", text: "There is no ground below you. Only deeper, thicker air.", keys: ["no ground"], pause: 0.3 },
    { t: 2, to: CLIMAX_T, say: "Every kilometre, the pressure climbs and the air gets hotter.", text: "Every kilometre, the pressure climbs and the air gets hotter.", keys: ["pressure climbs"], pause: 0.3 },
    { t: CLIMAX_T, to: 4, say: "A hundred and fifty-six kilometres down, the pressure is over twenty times Earth's sea level.", text: "156 kilometres down, the pressure is over 20 times Earth's sea level.", keys: ["156 kilometres", "over 20 times"], beat: "climax", pause: 0.35 },
    { t: 4, to: TWIST_T, say: "Your body gives up long before that.", text: "Your body gives up long before that.", keys: ["long before that"], pause: 0.3 },
    { t: TWIST_T, to: 6, say: "But a robot made it. NASA's Galileo probe dived in on the seventh of December, nineteen ninety-five.", text: "But a robot made it. NASA's Galileo probe dived in on the 7th of December, 1995.", keys: ["a robot", "December, 1995"], beat: "twist", pause: 0.4 },
    { t: 6, to: 7, say: "It kept sending data for about fifty-eight minutes.", text: "It kept sending data for about 58 minutes.", keys: ["58 minutes"], pause: 0.3 },
    { t: 7, to: END_T, say: "Then the signal stopped. Jupiter has no solid surface to land on.", text: "Then the signal stopped. Jupiter has no solid surface to land on.", keys: ["no solid surface"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should you survive next? The best comment becomes the next video.", text: "What should you survive next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep026.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep026.title.length < 50, `title under 50 characters: ${ep026.title.length}`);
  check(FACTS.entryKmS.value === 48, "48 km/s (script 'forty-eight')");
  check(FACTS.depthKm.value === 156, "156 km (script 'a hundred and fifty-six')");
  check(FACTS.pressureAtm.value > 20, `${FACTS.pressureAtm.value} atm > 20 ('over twenty times')`);
  check(FACTS.minutes.value === 58, "58 minutes (script 'fifty-eight')");
  check(FACTS.entryDate.value === 1995, "7 Dec 1995 (script 'nineteen ninety-five')");
  let last = -1, rising = true;
  for (let t = 0; t < CLIMAX_T; t += 0.01) { const h = depthAt(t); if (h < last - 1e-6) rising = false; last = h; }
  check(rising && Math.abs(depthAt(CLIMAX_T) - 156) < 1e-6, "depth counter only climbs and ends at 156");
  for (const l of ep026.lines) for (const k of l.keys ?? []) check(l.text.toLowerCase().includes(k.toLowerCase()), `key "${k}" is in its line`);
  for (const l of ep026.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep026.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
