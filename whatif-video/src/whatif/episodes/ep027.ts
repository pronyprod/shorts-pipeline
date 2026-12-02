// Episode 27 (Round 3 #42; category: Absurd scale; style A): "What if you counted out loud to one billion?"
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep027.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  perSecond: { value: 1, note: "ASSUMPTION of the premise: one number per second, no sleep, no breaks. Real speech is slower for big numbers (the voice says so).", source: "Premise (arithmetic); no external source needed" },
  secondsPerYear: { value: 31_557_600, note: "Julian year, 365.25 days x 86,400 s.", source: "IAU/SI convention for the Julian year (NIST SP 811)" },
  billion: { value: 1e9, note: "One billion = 1,000,000,000 (short scale, 10^9).", source: "Definition" },
  trillion: { value: 1e12, note: "One trillion = 10^12.", source: "Definition" },
  writingYears: { value: 5400, note: "Earliest known writing (Sumerian proto-cuneiform) about 3400 BCE = about 5,400 years before 2026. Sources differ (3600-3000 BCE); the voice only says 'almost six times longer', which holds for any date from 3600 to 3000 BCE (self-test checks the 5,000-5,600 year range).", source: "Getty, 'Where did writing come from' (about 3400 BCE, Sumer); Met Museum essay 'The Origins of Writing'; World History Encyclopedia 'Cuneiform'" },
  startAge: { value: 20, note: "Example start age used in the script ('start at age twenty').", source: "Illustration (arithmetic)" },
} as const;

// ---- the numbers ----
export const BILLION_YEARS = FACTS.billion.value / FACTS.secondsPerYear.value; // 31.69
export const TRILLION_YEARS = FACTS.trillion.value / FACTS.secondsPerYear.value; // 31,688
export const HOUR_COUNT = 3600;
export const DAY_COUNT = 86_400;
export const YEAR_COUNT = FACTS.secondsPerYear.value; // 31.6 million
export const FINISH_AGE = FACTS.startAge.value + BILLION_YEARS; // 51.7
export const RATIO = TRILLION_YEARS / FACTS.writingYears.value; // 5.9

const lerpLog = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, va] = keys[i - 1];
    const [b, vb] = keys[i];
    if (t <= b) return Math.exp(Math.log(va) + ((t - a) / (b - a)) * (Math.log(vb) - Math.log(va)));
  }
  return keys[keys.length - 1][1];
};

// 0 hook | 1 hour | 2 day | 3 year | 4 billion (climax) | 5 age | 6 big numbers slower | 7 trillion | 8 writing | 9 CTA
const END_T = 9;
export const TRILL_T = 7;
export const WRITE_T = 8;

// seconds of counting so far (never falls)
export const countAt = (t: number) =>
  lerpLog(t, [[0.05, 1], [1.3, HOUR_COUNT], [1.75, HOUR_COUNT], [2.3, DAY_COUNT], [2.75, DAY_COUNT], [3.3, YEAR_COUNT], [3.75, YEAR_COUNT], [4.3, FACTS.billion.value], [6.9, FACTS.billion.value], [7.1, FACTS.billion.value * 1.0001], [7.5, FACTS.trillion.value], [WRITE_T, FACTS.trillion.value]]);

const fmt = (s: number) => {
  if (s < 60) return { value: String(Math.round(s)), unit: "s" };
  if (s < 3600) return { value: String(Math.round(s / 60)), unit: "min" };
  if (s < 86_400) return s === 3600 ? { value: "1", unit: "hour" } : { value: (s / 3600).toFixed(1), unit: "h" };
  if (s < FACTS.secondsPerYear.value) return s === 86_400 ? { value: "1", unit: "day" } : { value: (s / 86_400).toFixed(0), unit: "days" };
  const y = s / FACTS.secondsPerYear.value;
  if (y === 1) return { value: "1", unit: "year" };
  if (y < 1000) return { value: y.toFixed(1), unit: "years" };
  return { value: Math.round(y).toLocaleString("en-US"), unit: "years" };
};

export const ep027: Episode = {
  id: "ep027",
  template: 3,
  title: "What if you counted out loud to one billion?",
  counterLabel: "Counting for",
  ctaTitle: "WHAT SHOULD YOU SURVIVE NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < TRILL_T ? "ONE NUMBER A SECOND" : "ONE TRILLION"),
  counterAt: (t) => ({ text: fmt(countAt(t)) }),
  rungs: [
    { t: 0.05, label: "One number every second", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "1 hour: you reach 3,600", icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "1 day: you reach 86,400", icon: "drop", size: 1, relation: "about" },
    { t: 3, label: "1 year: you reach 31 million", icon: "drop", size: 1, relation: "about" },
    { t: 4, label: "1 billion: over 31 years", icon: "drop", size: 1, relation: "about" },
    { t: 5, label: `Start at 20, finish past ${Math.floor(FINISH_AGE)}`, icon: "drop", size: 1, relation: "about" },
    { t: TRILL_T, label: "1 trillion: about 31,700 years", icon: "drop", size: 1, relation: "about" },
    { t: WRITE_T, label: "Almost 6x written history", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "You start counting out loud to one billion, one number every second.", text: "You start counting out loud to one billion, one number every second.", keys: ["one billion", "every second"] },
    { t: 1, to: 2, say: "After one hour, you have only reached three thousand six hundred.", text: "After one hour, you have only reached 3,600.", keys: ["one hour", "3,600"], pause: 0.25 },
    { t: 2, to: 3, say: "After a whole day without sleep, you are at eighty six thousand four hundred.", text: "After a whole day without sleep, you are at 86,400.", keys: ["a whole day", "86,400"], pause: 0.25 },
    { t: 3, to: 4, say: "After a whole year, you are only at thirty one million.", text: "After a whole year, you are only at 31 million.", keys: ["a whole year", "31 million"], pause: 0.25 },
    { t: 4, to: 5, say: "One billion takes over thirty one years, without ever stopping.", text: "One billion takes over 31 years, without ever stopping.", keys: ["over 31 years", "without ever stopping"], beat: "climax", pause: 0.35 },
    { t: 5, to: 6, say: "Start at age twenty, and you would finish past fifty one.", text: "Start at age 20, and you would finish past 51.", keys: ["age 20", "past 51"], pause: 0.25 },
    { t: 6, to: TRILL_T, say: "And big numbers take longer to say, so the real time is even worse.", text: "And big numbers take longer to say, so the real time is even worse.", keys: ["longer to say", "even worse"], pause: 0.25 },
    { t: TRILL_T, to: WRITE_T, say: "Now try one trillion. That takes about thirty one thousand seven hundred years.", text: "Now try one trillion. That takes about 31,700 years.", keys: ["one trillion", "31,700 years"], beat: "twist", pause: 0.3 },
    { t: WRITE_T, to: END_T, say: "That is almost six times longer than all of written history.", text: "That is almost six times longer than all of written history.", keys: ["almost six times", "written history"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should you survive next? The best comment becomes the next video.", text: "What should you survive next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep027.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep027.title.length < 50, `title under 50 characters: ${ep027.title.length}`);
  check(HOUR_COUNT === 3600, `"three thousand six hundred": ${HOUR_COUNT}`);
  check(Math.round(DAY_COUNT / 1000) === 86, `"eighty six thousand": ${DAY_COUNT}`);
  check(Math.round(YEAR_COUNT / 1e6) === 32 || Math.floor(YEAR_COUNT / 1e6) === 31, `"thirty one million" (365.25 d = ${YEAR_COUNT}; 365 d = ${365 * 86400}): floor ${Math.floor(YEAR_COUNT / 1e6)}`);
  check(BILLION_YEARS > 31 && BILLION_YEARS < 32, `"over thirty one years": ${BILLION_YEARS.toFixed(2)}`);
  check(FINISH_AGE > 51 && FINISH_AGE < 52, `"past fifty one": ${FINISH_AGE.toFixed(2)}`);
  check(Math.round(TRILLION_YEARS / 100) * 100 === 31_700, `"about 31,700 years": ${TRILLION_YEARS.toFixed(0)}`);
  check(RATIO > 5.5 && RATIO < 6, `"almost six times": ${RATIO.toFixed(2)} (writing ${FACTS.writingYears.value} yr)`);
  check(TRILLION_YEARS / 5600 > 5.5 && TRILLION_YEARS / 5000 < 6.4, "ratio stays 'about six' across 5,000-5,600 year dates");
  for (const l of ep027.lines) for (const k of l.keys ?? []) check(l.text.includes(k), `key "${k}" is in its line`);
  const wc = ep027.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(wc >= 90 && wc <= 135, `script: ${wc} words`);
  check(!ep027.lines.some((l) => /you see/i.test(l.say)), 'no "You see"');
  let last = -Infinity;
  let rising = true;
  for (let t = 0.06; t <= WRITE_T; t += 0.01) {
    if (countAt(t) < last) rising = false;
    last = countAt(t);
  }
  check(rising, "counter never falls");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  if (!ok) process.exit(1);
}
