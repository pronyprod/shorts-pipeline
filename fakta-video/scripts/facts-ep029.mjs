// Ep029: island of New Guinea vs Turkey, true size. Usage: node scripts/facts-ep029.mjs
// Builds src/data/newguinea.json (Indonesian Papua half + PNG mainland, Natural Earth) and checks its area against Turkey.
import fs from "node:fs";
import { geoArea } from "d3-geo";
const R = 6371.0088;
const idn = JSON.parse(fs.readFileSync("src/data/indonesia.json", "utf8"));
const cs = JSON.parse(fs.readFileSync("src/data/countries.json", "utf8"));
const png = cs.features.find((f) => f.properties.iso === "PNG");
const tur = cs.features.find((f) => f.properties.iso === "TUR");
const west = idn.geometry.coordinates[35];
const east = png.geometry.coordinates[2];
const ng = { type: "Feature", properties: { iso: "NGI", name: "New Guinea" }, geometry: { type: "MultiPolygon", coordinates: [west, east] } };
fs.writeFileSync("src/data/newguinea.json", JSON.stringify(ng));
const km2 = (f) => +(geoArea(f) * R * R).toFixed(0);
const ngA = km2(ng), turA = km2(tur);
console.log({ ngMapKm2: ngA, turMapKm2: turA, ratioMap: +(ngA / turA).toFixed(4), ngOfficial: 785753, turOfficial: 783562, ratioOfficial: +(785753 / 783562).toFixed(4), diffKm2: 785753 - 783562, indoWestPapuaKm2: km2({ type: "Feature", geometry: { type: "Polygon", coordinates: west } }) });
