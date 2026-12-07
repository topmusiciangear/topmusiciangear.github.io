const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const x=g.find(y=>y.id==='slg200s-vs-gs-mini');
const t=x.sections[1].content_es;
// localizar cualquier guion largo (em/en) y mostrar codigos
for(let i=0;i<t.length;i++){ const c=t.charCodeAt(i); if(c===8212||c===8211){ console.log('pos '+i+': char '+c+' ('+(c===8212?'EM DASH':c===8211?'EN DASH':'?')+') | antes: '+JSON.stringify(t.slice(i-30,i))+' | despues: '+JSON.stringify(t.slice(i+1,i+30))); } }
