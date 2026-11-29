// Ep023: 50 kg of gold as a cube. Usage: node scripts/facts-ep023.mjs
const rho = 19.32; // g/cm3, Wikipedia "Gold"
const cm3 = 50000 / rho;
console.log({ cm3: Math.round(cm3), cubeSideCm: +Math.cbrt(cm3).toFixed(1) });
