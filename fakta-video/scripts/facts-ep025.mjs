// Ep025: day length on the December solstice (22 Dec 2026 WIB) vs the June solstice, computed (NOAA solar position formulas).
// Sunrise/sunset: sun centre at -0.833 deg (refraction + solar radius). Day length from the hour angle.
import { writeFileSync } from "node:fs";
const rad = Math.PI / 180;
function decl(doy) { // NOAA fractional-year approximation, radians
  const g = (2 * Math.PI / 365) * (doy - 1 + 0.5);
  return 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
}
function dayMin(latDeg, doy) {
  const d = decl(doy), phi = latDeg * rad;
  const c = (Math.cos(90.833 * rad) - Math.sin(phi) * Math.sin(d)) / (Math.cos(phi) * Math.cos(d));
  if (c >= 1) return 0; if (c <= -1) return 1440;
  return (8 * Math.acos(c)) / rad; // 2*ha(deg)*4 min
}
const doyDec = 356; // 22 Dec (non-leap year 2026: Dec 22 = day 356)
const doyJun = 172; // 21 Jun
const places = { Oslo: 59.91, London: 51.51, Jakarta: -6.2, Merauke: -8.49, Medan: 3.59, Kupang: -10.17, Sabang: 5.89 };
const out = {};
for (const [n, lat] of Object.entries(places)) {
  const a = dayMin(lat, doyDec), b = dayMin(lat, doyJun);
  out[n] = { lat, decMin: +a.toFixed(1), junMin: +b.toFixed(1), hm: `${Math.floor(a / 60)}j ${Math.round(a % 60)}m`, diffMin: +Math.abs(a - b).toFixed(1) };
}
// Jakarta over the whole year: longest vs shortest
let mn = 1e9, mx = 0;
for (let d = 1; d <= 365; d++) { const m = dayMin(-6.2, d); mn = Math.min(mn, m); mx = Math.max(mx, m); }
out.JakartaYear = { minMin: +mn.toFixed(1), maxMin: +mx.toFixed(1), spread: +(mx - mn).toFixed(1) };
let mn2 = 1e9, mx2 = 0;
for (let d = 1; d <= 365; d++) { const m = dayMin(51.51, d); mn2 = Math.min(mn2, m); mx2 = Math.max(mx2, m); }
out.LondonYear = { minMin: +mn2.toFixed(1), maxMin: +mx2.toFixed(1), spread: +(mx2 - mn2).toFixed(1) };
console.log(JSON.stringify(out, null, 1));
writeFileSync("data/ep025-facts.json", JSON.stringify(out, null, 1));
