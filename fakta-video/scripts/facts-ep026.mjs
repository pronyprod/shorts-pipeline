// Ep026: Lake Toba vs Singapore. Usage: node scripts/facts-ep026.mjs
const toba = 1130, sg = 744.3, samosir = 630;
console.log({ ratio: +(toba / sg).toFixed(2), samosirShare: +(samosir / sg).toFixed(2), sideToba: +Math.sqrt(toba).toFixed(1), sideSg: +Math.sqrt(sg).toFixed(1), sideSamosir: +Math.sqrt(samosir).toFixed(1) });
