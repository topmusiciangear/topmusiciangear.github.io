const fs=require('fs');
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
let gl=Array.isArray(G)?G:(G.guides||G);
// buscar guide-link-btn con texto en minuscula
let lower=0, examples=[];
gl.forEach(g=>{
  (g.sections||[]).forEach(s=>{
    ['content_es','content'].forEach(f=>{
      if(typeof s[f]!=='string')return;
      const re=/<a[^>]*class="[^"]*guide-link-btn[^"]*"[^>]*>([a-z][^<]*)<\/a>/g;
      let m;
      while((m=re.exec(s[f]))){
        lower++;
        if(examples.length<5)examples.push(g.id+': '+m[1].slice(0,50));
      }
    });
  });
});
console.log('enlaces con texto en minuscula:',lower);
examples.forEach(e=>console.log('  '+e));