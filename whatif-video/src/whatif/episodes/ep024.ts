// Episode 24 (PomProds Story S1, real survivor, style D): "She fell 3 km and walked home"
// Juliane Koepcke, LANSA Flight 508, 24 Dec 1971. Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep024.ts` to print and check them.
import type { Episode } from "../types";
import { numberWords } from "../words.ts";

export const FACTS = {
  fallMetres: { value: 3000, note: "She fell about 3,000 m (10,000 ft) still strapped to her seat after lightning hit the plane. The script says 'three kilometers'.", source: "Wikipedia 'Juliane Koepcke'; Irish Times 'She fell 3km out of the sky and walked away' (2021)" },
  age: { value: 17, note: "She was 17, the day after she graduated from school.", source: "Wikipedia 'Juliane Koepcke'" },
  year: { value: 1971, note: "24 December 1971 (Christmas Eve), LANSA Flight 508, Peru.", source: "Wikipedia 'Juliane Koepcke'" },
  injuries: { value: 1, note: "Broken collarbone, cut on her right arm, eye injury, torn knee ligament, concussion. The script names only the broken collarbone, no graphic detail.", source: "Wikipedia 'Juliane Koepcke'" },
  lost: { value: 1, note: "She lost her glasses (she was nearsighted) and one open-back sandal.", source: "Irish Times (2021); her memoir 'When I Fell From the Sky' (2011)" },
  fatherLesson: { value: 1, note: "Her parents taught her: if lost in the rainforest, 'find moving water and follow its course to a river', where people are likely to live. She followed a creek, then a stream, then a river.", source: "Irish Times (2021)" },
  days: { value: 11, note: "11 days in the rainforest; on day 11 she reached a camp of forest workers who fed her and treated her wounds. APPROXIMATE: sources say 10 or 11 days; Wikipedia and the Irish Times say 11.", source: "Wikipedia 'Juliane Koepcke'; Irish Times (2021)" },
  panguana: { value: 2000, note: "She studied biology, earned a doctorate and became director of the Panguana research station in the Peruvian rainforest after her father died (2000). Her parents founded it.", source: "Wikipedia 'Juliane Koepcke'; Irish Times (2021)" },
} as const;

const END_T = 7;
export const CLIMAX_T = 5;
export const TWIST_T = 6;
// counter: 0-1 the fall (km), 2-3 day 1, 4 still day 1 (the lesson), 5 climbs to day 11, 6 stays at 11
export const dayAt = (t: number) => (t < 2 ? 0 : t < 5 ? 1 : t < 6 ? Math.min(11, 1 + Math.round(((t - 5) / 0.8) * 10)) : 11);

const y = (n: number) => `${numberWords(Math.floor(n / 100))} ${numberWords(n % 100)}`;
export const yearWords = y(FACTS.year.value);

export const ep024: Episode = {
  id: "ep024",
  template: 3,
  title: "She fell 3 km and walked home",
  counterLabel: "Days alone",
  ctaTitle: "WHAT SHOULD YOU SURVIVE NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < 2 ? "THE FALL" : t < TWIST_T ? `DAY ${Math.max(1, dayAt(t))}` : "REAL STORY"),
  counterAt: (t) => {
    if (t < 2) return { label: "She fell", text: { value: "3", unit: "km" } };
    return { text: { value: String(dayAt(t)), unit: dayAt(t) === 1 ? "day" : "days" } };
  },
  rungs: [
    { t: 0.05, label: "≈ 3 km, the height of a mountain", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: `Peru, Christmas Eve ${FACTS.year.value}`, icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "Day 1, alone", icon: "drop", size: 1, relation: "about" },
    { t: 3, label: "Rule: follow moving water", icon: "drop", size: 1, relation: "about" },
    { t: 4, label: "≈ a drain leads to the street", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: `Day ${FACTS.days.value}: a camp`, icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "Panguana research station", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "A seventeen year old fell three kilometers out of the sky, still strapped to her seat. And she lived.", text: "A 17-year-old fell 3 kilometers out of the sky, still strapped to her seat. And she lived.", keys: ["fell 3 kilometers", "she lived"] },
    { t: 1, to: 2, say: `This really happened in Peru, on Christmas Eve, ${yearWords}. Lightning tore her plane apart.`, text: `This really happened in Peru, on Christmas Eve, ${FACTS.year.value}. Lightning tore her plane apart.`, keys: ["Christmas Eve", "Lightning"], pause: 0.3 },
    { t: 2, to: 3, say: "She woke up alone in the rainforest. Broken collarbone, one sandal, no glasses.", text: "She woke up alone in the rainforest. Broken collarbone, one sandal, no glasses.", keys: ["alone", "no glasses"], pause: 0.3 },
    { t: 3, to: 4, say: "Then she remembered her father's lesson. Find moving water, and follow it.", text: "Then she remembered her father's lesson. Find moving water, and follow it.", keys: ["father's lesson", "follow it"], beat: "twist", pause: 0.3 },
    { t: 4, to: CLIMAX_T, say: "Streams lead to rivers, and rivers lead to people. It's like following a drain out to the street.", text: "Streams lead to rivers, and rivers lead to people. It's like following a drain out to the street.", keys: ["rivers lead to people", "drain"], pause: 0.3 },
    { t: CLIMAX_T, to: TWIST_T, say: `She walked and swam for ${numberWords(FACTS.days.value)} days, until she reached a camp of forest workers.`, text: `She walked and swam for ${FACTS.days.value} days, until she reached a camp of forest workers.`, keys: ["11 days", "forest workers"], beat: "climax", pause: 0.35 },
    { t: TWIST_T, to: END_T, say: "Years later, she became a biologist, and then the director of a research station in that same Peruvian rainforest.", text: "Years later, she became a biologist, and then the director of a research station in that same Peruvian rainforest.", keys: ["biologist", "research station"], beat: "twist", pause: 0.45 },
    { t: END_T, say: "What should you survive next? The best comment becomes the next video.", text: "What should you survive next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep024.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep024.title.length < 50, `title under 50 characters: ${ep024.title.length}`);
  check(yearWords === "nineteen seventy one", `spoken year: ${yearWords}`);
  check(numberWords(FACTS.days.value) === "eleven", `spoken days: ${numberWords(FACTS.days.value)}`);
  check(FACTS.fallMetres.value / 1000 === 3, "3000 m = 3 kilometers");
  check(dayAt(CLIMAX_T + 0.9) === FACTS.days.value, `counter reaches ${dayAt(CLIMAX_T + 0.9)} = FACTS days`);
  let last = 0;
  let rising = true;
  for (let t = 2; t <= END_T; t += 0.01) { if (dayAt(t) < last) rising = false; last = dayAt(t); }
  check(rising, "day counter only climbs");
  for (const l of ep024.lines) for (const k of l.keys ?? []) check(l.text.includes(k), `key "${k}" is in its line`);
  for (const l of ep024.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep024.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
