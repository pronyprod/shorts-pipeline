// Episode 23 (Round 3 #30, category: Food/drink): "What if you ate 100 Carolina Reapers?"
// Every number comes from FACTS (sourced) or the formulas below.
// Run `node src/whatif/episodes/ep023.ts` to print and check them.
import type { Episode } from "../types";

export const FACTS = {
  reaperShu: { value: 1641183, note: "Carolina Reaper: average 1,641,183 Scoville heat units (Winthrop University tests; Guinness World Records' hottest chilli from 2013 until Pepper X in 2023). APPROXIMATE: individual peppers vary and the script only says 'about one point six million'. The script does NOT claim it is the current record. SIMPLIFICATION: the Scoville scale rates a pepper's concentration, so 'total units' for 100 peppers is an illustrative sum (peppers x 1.64 million), and the voice says 'units' only.", source: "Guinness World Records news, 17 Oct 2023 (Pepper X dethrones Carolina Reaper); Wikipedia 'Carolina Reaper' and 'Pepper X' (1,641,183 SHU, Winthrop University)" },
  peppers: { value: 100, note: "The premise: 100 peppers. Steps shown: 1, 10, 50, 100.", source: "Our own premise (bank #30)" },
  trpv1: { value: 1, note: "Capsaicin, the compound in chilli, switches on a heat-and-pain sensor protein called TRPV1, so the burn is a signal, not actual tissue burning. Script line: 'Nothing is actually burning' means the heat is a nerve signal from the sensor, framed as the twist; no claim is made about harm.", source: "NobelPrize.org press release, Physiology or Medicine 2021; UCSF news 2021 (David Julius used capsaicin to find TRPV1; Nature 1997)" },
  trpv1Celsius: { value: 43, note: "TRPV1 also responds to temperatures above about 110 F, which is about 43 C. APPROXIMATE ('near forty-three degrees Celsius').", source: "UCSF news, 'David Julius Wins Nobel Prize for Work on Pain Sensation' (greater than 110 F)" },
  nobelYear: { value: 2021, note: "The 2021 Nobel Prize in Physiology or Medicine went to David Julius and Ardem Patapoutian for receptors for temperature and touch; Julius's discovery of TRPV1 started from capsaicin. The script says finding the sensor 'won a Nobel Prize in 2021' (a shared prize; no person is named).", source: "NobelPrize.org, 2021 press release" },
} as const;

const END_T = 8;
export const CLIMAX_T = 4;
export const TWIST_T = 5;

const SHU_M = FACTS.reaperShu.value / 1e6; // million units per pepper
export const totalM = (n: number) => n * SHU_M;

const KEYS: [number, number][] = [[0, 100], [1, 1], [2, 10], [3, 50], [CLIMAX_T, 100]];
// holds the spoken value for the first 60% of each line, then climbs to the next spoken value
export const peppersAt = (t: number) => {
  if (t < 1) return 100; // the pile on the table
  for (let i = 2; i < KEYS.length; i++) {
    const [a, va] = KEYS[i - 1];
    const [b, vb] = KEYS[i];
    if (t <= b) return va + (Math.max(0, (t - a - 0.6) / 0.4)) * (vb - va);
  }
  return 100;
};
const fmtM = (v: number) => (v < 10 ? v.toFixed(1) : String(Math.round(v)));

export const ep023: Episode = {
  id: "ep023",
  template: 3,
  title: "What if you ate 100 Carolina Reapers?",
  counterLabel: "Total heat",
  ctaTitle: "WHAT SHOULD YOU SURVIVE NEXT?",
  endT: END_T,
  diameterAt: () => 1,
  clockText: (t) => (t < TWIST_T ? `${Math.max(1, Math.round(peppersAt(t)))} PEPPERS` : "THE TWIST"),
  counterAt: (t) => {
    if (t < 1) return { text: { value: "0", unit: "million units" } };
    if (t < TWIST_T) return { text: { value: fmtM(totalM(peppersAt(t))), unit: "million units" } };
    return { label: "Heat sensor", text: { value: "43", unit: "°C" } };
  },
  rungs: [
    { t: 0.05, label: "≈ 100 of the hottest peppers", icon: "drop", size: 1, relation: "about" },
    { t: 1, label: "≈ 1 pepper, 1.6 million units", icon: "drop", size: 1, relation: "about" },
    { t: 2, label: "≈ 10 peppers", icon: "drop", size: 1, relation: "about" },
    { t: 3, label: "≈ 50 peppers", icon: "drop", size: 1, relation: "about" },
    { t: CLIMAX_T, label: "≈ 100 peppers, 164 million units", icon: "drop", size: 1, relation: "about" },
    { t: TWIST_T, label: "≈ a signal, not a burn", icon: "drop", size: 1, relation: "about" },
    { t: 6, label: "≈ a sensor that switches on near 43 °C", icon: "drop", size: 1, relation: "about" },
    { t: 7, label: "≈ Nobel Prize, 2021", icon: "drop", size: 1, relation: "about" },
  ],
  lines: [
    { t: 0, to: 1, say: "One hundred Carolina Reapers sit on your table. Please don't eat them.", text: "100 Carolina Reapers sit on your table. Please don't eat them.", keys: ["100 Carolina Reapers", "Please don't"] },
    { t: 1, to: 2, say: "Just one has about one point six million Scoville units. Your mouth already burns.", text: "Just one has about 1.6 million Scoville units. Your mouth already burns.", keys: ["1.6 million Scoville units", "already burns"], pause: 0.3 },
    { t: 2, to: 3, say: "Ten peppers. Sixteen million units. Your tongue is screaming.", text: "Ten peppers. 16 million units. Your tongue is screaming.", keys: ["16 million units", "screaming"], pause: 0.3 },
    { t: 3, to: CLIMAX_T, say: "Fifty peppers. Eighty-two million units. It only gets worse.", text: "Fifty peppers. 82 million units. It only gets worse.", keys: ["82 million units", "gets worse"], pause: 0.3 },
    { t: CLIMAX_T, to: TWIST_T, say: "One hundred peppers. One hundred sixty-four million units. Your whole mouth is on fire.", text: "100 peppers. 164 million units. Your whole mouth is on fire.", keys: ["164 million units", "on fire"], beat: "climax", pause: 0.35 },
    { t: TWIST_T, to: 6, say: "But here's the twist. Nothing is actually burning.", text: "But here's the twist. Nothing is actually burning.", keys: ["Nothing is actually burning"], beat: "twist", pause: 0.4 },
    { t: 6, to: 7, say: "Chilli just fools a heat sensor in your body, one that switches on near forty-three degrees Celsius.", text: "Chilli just fools a heat sensor in your body, one that switches on near 43 degrees Celsius.", keys: ["fools a heat sensor", "43 degrees Celsius"], beat: "twist", pause: 0.3 },
    { t: 7, to: END_T, say: "That sensor is called TRPV1, and finding it won a Nobel Prize in twenty twenty-one.", text: "That sensor is called TRPV1, and finding it won a Nobel Prize in 2021.", keys: ["TRPV1", "Nobel Prize in 2021"], beat: "twist", pause: 0.3 },
    { t: END_T, say: "What should you survive next? The best comment becomes the next video.", text: "What should you survive next? The best comment becomes the next video.", beat: "cta", pause: 0.4, show: "cta" },
  ],
};

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("ep023.ts")) {
  let ok = true;
  const check = (pass: boolean, msg: string) => {
    if (!pass) ok = false;
    console.log(`${pass ? "OK  " : "FAIL"} ${msg}`);
  };
  check(ep023.title.length < 50, `title under 50 characters: ${ep023.title.length}`);
  check(Math.abs(SHU_M - 1.6) < 0.05, `one pepper = ${SHU_M.toFixed(3)} million units ("about one point six million")`);
  check(Math.round(totalM(10)) === 16, `10 peppers = ${totalM(10).toFixed(2)} million ("sixteen million")`);
  check(Math.round(totalM(50)) === 82, `50 peppers = ${totalM(50).toFixed(2)} million ("eighty-two million")`);
  check(Math.round(totalM(100)) === 164, `100 peppers = ${totalM(100).toFixed(2)} million ("one hundred sixty-four million")`);
  check(Math.abs((110 - 32) * 5 / 9 - 43) < 0.5, `110 F = ${((110 - 32) * 5 / 9).toFixed(1)} C ("near forty-three")`);
  let last = -1;
  let rising = true;
  for (let t = 1; t <= CLIMAX_T; t += 0.01) { const v = totalM(peppersAt(t)); if (v < last - 1e-9) rising = false; last = v; }
  check(rising && Math.round(peppersAt(1)) === 1 && Math.round(peppersAt(2)) === 10 && Math.round(peppersAt(3)) === 50 && Math.round(peppersAt(CLIMAX_T)) === 100, "counter only climbs and shows the spoken value at each line start");
  for (const l of ep023.lines) for (const k of l.keys ?? []) check(l.text.includes(k), `key "${k}" is in its line`);
  for (const l of ep023.lines) check(!/you see/i.test(l.say), "no 'You see'");
  for (const [name, f] of Object.entries(FACTS)) check(!!f.source, `${name} has a source`);
  const words = ep023.lines.map((l) => l.say).join(" ").split(/\s+/).length;
  check(words >= 90 && words <= 135, `script: ${words} words`);
  if (!ok) process.exit(1);
}
