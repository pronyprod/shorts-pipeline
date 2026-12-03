// Ep028: Java share of land vs people. Usage: node scripts/facts-ep028.mjs
const javaKm2 = 132600, indoTotalKm2 = 1904569, javaPop = 151591260, indoPop = 270203917;
console.log({ areaShare: +(100 * javaKm2 / indoTotalKm2).toFixed(2), popShare: +(100 * javaPop / indoPop).toFixed(2), ratio: +((javaPop / indoPop) / (javaKm2 / indoTotalKm2)).toFixed(1) });
