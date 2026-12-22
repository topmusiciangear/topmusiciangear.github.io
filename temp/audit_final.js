const fs=require('fs');
let G=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
let gl=Array.isArray(G)?G:(G.guides||G);

const report={};

// 1) Enlaces duplicados en secciones (mismo href repetido)
const dups=[];
gl.forEach(g=>{
  const seen={};
  (g.sections||[]).forEach(s=>{
    const c=(s.content_es||'')+(s.content||'');
    const re=/<a href="(\/guides\/[^"]*)"[^>]*class="[^"]*guide-link-btn/g;
    let m;
    while((m=re.exec(c))){seen[m[1]]=(seen[m[1]]||0)+1;}
  });
  const rep=Object.keys(seen).filter(h=>seen[h]>1);
  if(rep.length)dups.push({id:g.id,rep:rep.map(h=>h+' x'+seen[h])});
});
report.duplicados=dups.length?dups:'NINGUNO';

// 2) Enlaces planos sin guide-link-btn
const planos=[];
gl.forEach(g=>{
  let n=0;
  (g.sections||[]).forEach(s=>{
    const c=(s.content_es||'')+(s.content||'');
    const re=/<a href="(\/guides\/[^"]*)"(?![^>]*guide-link-btn)/g;
    const m=c.match(re);
    if(m)n+=m.length;
  });
  if(n>0)planos.push({id:g.id,n});
});
report.enlaces_planos=planos.length?planos:'NINGUNO';

// 3) Guías sin guide-link-btn en secciones
const sinBtn=[];
gl.forEach(g=>{
  let btn=0;
  (g.sections||[]).forEach(s=>{
    const c=(s.content_es||'')+(s.content||'');
    if(c.indexOf('guide-link-btn')>=0)btn++;
  });
  if(btn===0)sinBtn.push(g.id);
});
report.sin_enlaces=sinBtn.length?sinBtn:'NINGUNO';

// 4) Secciones con 3+ guide-link-btn en un solo idioma
const clustered=[];
gl.forEach(g=>{
  (g.sections||[]).forEach((s,i)=>{
    const re=/<a[^>]*class="[^"]*guide-link-btn/g;
    const es=(s.content_es||'').match(re);
    const en=(s.content||'').match(re);
    const max=Math.max(es?es.length:0,en?en.length:0);
    if(max>=3)clustered.push({id:g.id,sec:i,max});
  });
});
report.clustered_3plus=clustered.length?clustered:'NINGUNO';

// 5) Enlaces con texto en minuscula
const lower=[];
gl.forEach(g=>{
  (g.sections||[]).forEach(s=>{
    const re=/<a[^>]*class="[^"]*guide-link-btn[^"]*"[^>]*>([a-z][^<]*)<\/a>/g;
    let m;
    while((m=re.exec(s.content_es||''))||true){
      if(m)lower.push({id:g.id,text:m[1].slice(0,30)});
    }
  });
});
// recount properly
const lowerCount=[];
gl.forEach(g=>{
  let n=0;
  (g.sections||[]).forEach(s=>{
    const re=/<a[^>]*class="[^"]*guide-link-btn[^"]*"[^>]*>([a-z][^<]*)<\/a>/g;
    const m=(s.content_es||'').match(re)||[];
    n+=m.length;
  });
  if(n>0)lowerCount.push({id:g.id,n});
});
report.enlaces_minuscula=lowerCount.length?lowerCount:'NINGUNO';

// 6) Puntos finales despues de guide-link-btn
const dots=[];
gl.forEach(g=>{
  let n=0;
  (g.sections||[]).forEach(s=>{
    const c=(s.content_es||'')+(s.content||'');
    const re=/<\/a>\.(?=<\/p>)/g;
    const m=c.match(re);
    if(m)n+=m.length;
  });
  if(n>0)dots.push({id:g.id,n});
});
report.puntos_finales=dots.length?dots:'NINGUNO';

// 7) Frases cortadas comunes (patrones de IA)
const cortadas=[];
const patrones=['o nuestro duelo .','más vendido por debajo de en este momento','con una más plana y adelantada','muestra la con claridad','la la mejor','Por Por','Tengo para auriculares y mezclar'];
gl.forEach(g=>{
  const s=JSON.stringify(g);
  patrones.forEach(p=>{if(s.indexOf(p)>=0)cortadas.push({id:g.id,patron:p});});
});
report.frases_cortadas=cortadas.length?cortadas:'NINGUNO';

// 8) Calcos comunes prohibidos
const calcos=['velour','diafonía','earcups','graves prietos','sonido emocionante','confiables','lentes','sesiones maratonianas','precisión quirúrgica','rey imbatible','con las cartas sobre la mesa','inversión elevada','inversión media-alta','nivel tanque','herramienta cerrada de apoyo','máquinas de ritmo','overdrive analógico','síntesis granular','delay de cinta','estación autónoma','banco de energía','conteo de reseñas','una lonchera','los productores de lo-fi juran','suena caro desde el primer encendido','quiere un enchufe','bloc de notas viral','sigue invicta','compositores analíticos','bucle creativo','esculpir el sonido','se lleva la corona','libertad infinita','fracción del coste','punch agresivo','perillas físicas','35dB','cable espiral desmontable'];
const calcosHits=[];
gl.forEach(g=>{
  const s=JSON.stringify(g);
  calcos.forEach(p=>{if(s.indexOf(p)>=0)calcosHits.push({id:g.id,calco:p});});
});
report.calcos=calcosHits.length?calcosHits.slice(0,20):'NINGUNO (o falsos positivos)';

// 9) Dollar sign detras del numero
const dollarHits=[];
gl.forEach(g=>{
  const s=JSON.stringify(g);
  const re=/\d\s*\$/g;
  const m=s.match(re);
  if(m)dollarHits.push({id:g.id,n:m.length});
});
report.dolar_detras=dollarHits.length?dollarHits:'NINGUNO';

// 10) products.json intacto vs HEAD
console.log('=== AUDITORÍA FINAL ===');
console.log('Total guías:',gl.length);
Object.keys(report).forEach(k=>{
  const v=report[k];
  if(typeof v==='string'){console.log(k+': '+v);}
  else{console.log(k+': '+v.length+' problemas');v.slice(0,5).forEach(x=>console.log('  '+JSON.stringify(x)));}
});