const fs=require('fs');
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const gl=Array.isArray(G)?G:(G.guides||G);
const x=gl.find(v=>v.id==='budget-monitors');
const s=JSON.stringify(x);
console.log('patrones en budget-monitors:');
console.log('  "500 $" (numero+espacio+$):',(s.match(/500\s+\$/g)||[]).length);
console.log('  "$500" (correcto):',(s.match(/\$500/g)||[]).length);
console.log('  "$1" (roto):',(s.match(/\$1(?![0-9.])/g)||[]).length);
console.log('  "$599":',(s.match(/\$599/g)||[]).length);
console.log('  "599 $":',(s.match(/599\s+\$/g)||[]).length);
// muestra conclusion
const i=x.conclusion_es.indexOf('precisión coaxial');
console.log('\nconclusion ctx:',JSON.stringify(x.conclusion_es.slice(i-10,i+60)));