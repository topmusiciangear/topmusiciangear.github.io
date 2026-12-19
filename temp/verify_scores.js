const fs=require('fs');
const b=fs.readFileSync('js/guide-scores.js','utf8');
const i=b.indexOf('"best-monitors": {');
console.log('=== BLOQUE best-monitors NUEVO ===');
console.log(b.slice(i,i+560));
// confirmar que otros bloques con los mismos productos siguen intactos
console.log('\n=== Otros bloques intactos (no deben haber cambiado) ===');
['atc-vs-genelec','adam-vs-genelec','budget-monitors','best-monitors-for-small-rooms','hs8-vs-rokit-7','jbl-vs-kali','starter-studio','monitor-setup'].forEach(g=>{
  const gi=b.indexOf('"'+g+'": {');
  if(gi<0){console.log(g+': (no existe bloque)');return;}
  const seg=b.slice(gi,gi+120).split('\n').slice(0,4).join(' / ');
  console.log(g+': '+seg.slice(0,110));
});