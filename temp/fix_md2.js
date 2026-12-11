const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const x=g.find(y=>y.id==='martin-d28-vs-taylor-314');
x.comparison.rows[4].val1_es='Fondo y aros s\u00f3lidos de palo rosa de la India';
x.verdictProsCons.forEach(pc=>{ ['pros_es','cons_es'].forEach(k=>{ pc[k]=(pc[k]||[]).map(s=>s.split('palo santo').join('palo rosa')); }); });
fs.writeFileSync('data/guides.json',JSON.stringify(g,null,2));
const all=JSON.stringify(x);
console.log('palosa:',all.includes('palosa'),'| palo santo:',all.includes('palo santo'));
