// Ep029: New Guinea vs Turkey. Usage: node scripts/facts-ep029.mjs
const ng = 785753, tr = 783562;
console.log({ diffKm2: ng - tr, diffPct: +(((ng - tr) / tr) * 100).toFixed(2), sideNG: +Math.sqrt(ng).toFixed(1), sideTR: +Math.sqrt(tr).toFixed(1) });
