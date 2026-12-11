const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const x=g.find(y=>y.id==='martin-d28-vs-taylor-314');
const f=x.featuredSnippet;
['faq_a2_es','faq_a3_es','faq_a4_es'].forEach(k=>{ if(f[k]) f[k]=f[k].split('palosanto').join('palo rosa'); });
fs.writeFileSync('data/guides.json',JSON.stringify(g,null,2));
const all=JSON.stringify(x);
console.log('palosa/palosanto fuera:',!all.includes('palosa')&&!all.includes('palosanto'));
