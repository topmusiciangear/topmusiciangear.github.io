const fs=require('fs');
const V=JSON.parse(fs.readFileSync('temp/bh2_vpc.json','utf8'));
const S0=JSON.parse(fs.readFileSync('temp/bh2_s0.json','utf8'));
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const gl=Array.isArray(G)?G:(G.guides||G);
const x=gl.find(v=>v.id==='budget-headphones');

// 1) VPC: verificar nombres y aplicar por nombre exacto
console.log('--- VPC names actuales ---');
(x.verdictProsCons||[]).forEach(v=>console.log('  '+JSON.stringify(v.name)+' / '+JSON.stringify(v.name_es)));
// aplicar por match flexible (name o name_es contiene la clave)
(x.verdictProsCons||[]).forEach(v=>{
  const key=v.name||v.name_es||'';
  let e=null;
  for(const k in V){ if(key.indexOf(k)>=0||k.indexOf(key)>=0||key.replace(/\s+/g,' ')===k){ e=V[k]; break; } }
  if(!e){ // match por id/producto
    return;
  }
  if(e.pros_es)v.pros_es=e.pros_es; if(e.cons_es)v.cons_es=e.cons_es;
  if(e.pros_en)v.pros=e.pros_en; if(e.cons_en)v.cons=e.cons_en;
});

// 2) S0: actualizar la seccion sin products (indice 0) con el texto del usuario
(x.sections||[]).forEach(s=>{
  if(!s.products||s.products.length===0){
    s.heading=S0.heading_en; s.heading_es=S0.heading_es; s.content=S0.content_en; s.content_es=S0.content_es;
  }
});

fs.writeFileSync('data/guides.json',JSON.stringify(G,null,2).replace(/\n/g,'\r\n'));
console.log('OK fix S0 + VPC');
// verificar drivers fuera
console.log('queda drivers en guides.json:',JSON.stringify(x).indexOf('drivers')>=0?'SI':'no');