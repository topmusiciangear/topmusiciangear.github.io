const fs=require('fs');
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const gl=Array.isArray(G)?G:(G.guides||G);
const x=gl.find(v=>v.id==='best-monitors');
console.log('=== SECTIONS content_es ===');
x.sections.forEach((s,i)=>console.log('\n--- S'+i+' ['+(s.products||[]).join(',')+'] H:'+s.heading_es+'\n'+(s.content_es||'').replace(/<[^>]+>/g,' ')));
const f=x.featuredSnippet||{};
console.log('\n=== FAQ (faq array x.faq) ===');
(x.faq||[]).forEach((item,i)=>console.log('q'+(i+1)+': '+JSON.stringify(item.q_es||item.q)+'\n  a: '+JSON.stringify((item.a_es||item.a||'').slice(0,140))));
console.log('\n=== CONCLUSION_es ===');
console.log(x.conclusion_es);
console.log('\n=== TABLE col8 (8351B) y col4 (A7V) ===');
x.productTable.rows.forEach((r,i)=>{
  const a=r.values[4],g=r.values[8];
  console.log('row'+i+' ['+r.label+'] A7V:'+JSON.stringify(a&&a.value)+' | 8351B:'+JSON.stringify(g&&g.value));
});