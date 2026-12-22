const fs=require('fs');
const html=fs.readFileSync('guides/best-hardware-samplers_es.html','utf8');
const re=/<a href="([^"]+)" class="guide-link-btn">([^<]+)<\/a>/g;
let m,c=0,found={};
while((m=re.exec(html))){c++;found[m[1]]=(found[m[1]]||0)+1;}
console.log('guide-link-btn en HTML LOCAL:',c);
console.log('hrefs:',JSON.stringify(found,null,1));
console.log('best-drum-machine_en_secciones:',html.indexOf('best-drum-machine_es')>=0?'SI':'no');
// verificar que guides.json tiene los enlaces
const G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const gl=Array.isArray(G)?G:(G.guides||G);
const x=gl.find(v=>v.id==='best-hardware-samplers');
let conEnlace=0;
(x.sections||[]).forEach(s=>{if((s.content_es||'').indexOf('guide-link-btn')>=0)conEnlace++;});
console.log('secciones con guide-link-btn en guides.json:',conEnlace);