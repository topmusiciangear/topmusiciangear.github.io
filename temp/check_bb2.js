const fs=require('fs');
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const gl=Array.isArray(G)?G:(G.guides||G);
const x=gl.find(v=>v.id==='beginner-bass-guitars');
(x.sections||[]).forEach((s,i)=>{
  const c=s.content_es||'';
  const hasFender=c.indexOf('Fender para cada género')>=0||c.indexOf('bajos Fender')>=0;
  if(hasFender){
    console.log('S'+i+' ['+(s.products||[]).join(',')+'] H:'+((s.heading_es||'').slice(0,50)));
    const j=c.indexOf('Fender');
    console.log('  ctx:',JSON.stringify(c.slice(Math.max(0,j-60),j+80)));
  }
});