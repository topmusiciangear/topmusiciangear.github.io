const fs=require('fs');
const es=fs.readFileSync('guides/best-microphone_es.html','utf8');
const en=fs.readFileSync('guides/best-microphone.html','utf8');
function strip(t){ return t.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' '); }
const E=strip(es), N=strip(en);
let bad=0;
console.log('=== ES bad ===');
for(const b of ['condensador de que recomiendan','condensadores de diafragma.','corte de graves, realce de presencia, suspensión antigolpes interna y viento','Todoterano','Float de 32 bits','punto flotante','ícono','Micrófonos ribbon','Los ribbon','un ribbon','20Hz-','17mm','135dB','142dB','127dB','132dB','144dB','4dBA','10kHz','16mm','-10dB','48V','1.1 mV/Pa + preamp','N/A (pasivo)','retumbes','a los como este','pensado para rotación','5ta Generación','~$1.299','Menús que dominar','setups','vsM58','dB-A','en transmisión','simples...','opción primera compra','— graba amplificadores','integrado — te conectas']){
  if(E.includes(b)){ console.log('STILL:',JSON.stringify(b)); bad++; }
}
console.log('=== EN bad ===');
for(const b of ['vsM58','Neumann most affordable','20Hz-','144dB','132dB','127dB','-10dB','135dB','17mm','2.5µm','4dBA','48V','SM57 handles','streaming...','dB-A']){
  if(N.includes(b)){ console.log('STILL:',JSON.stringify(b)); bad++; }
}
console.log('=== ES needs ===');
for(const s of ['El condensador de entrada que recomiendan los profesionales','diafragma grande más silenciosos del mercado','corte de graves y realce de presencia, con suspensión antigolpes interna y paravientos','Todoterreno británico','Coma flotante de 32 bits','El icono de broadcast','Micrófonos de cinta: calidez vintage','Las cintas entregan','cualquier cinta de figura-8','20 Hz–20 kHz','135 dB SPL','ruido propio de 4 dBA','Construcción y tolerancias pensadas','los buques insignia como este','y retumbo','phantom de 48 V','Rode NT1 5.ª Generación','Precio de gama alta (~$1,299)','1,1 mV/Pa con previo integrado','23 dBA','20 dBA','N/D (pasivo)','la mejor primera compra','es la mejor primera compra']){
  if(!E.includes(s)){ console.log('MISSING:',s); bad++; }
}
console.log('=== EN needs ===');
for(const s of ['Neumann’s most affordable','SM57 vs SM58 comparison','20 Hz–20 kHz','144 dB max SPL and 132 dB dynamic range','17 mm capsule','2.5 µm','127 dB max SPL, -10 dB pad','48 V phantom power','Dynamic mics like the SM57 handle','and streaming.','rated at 4 dBA']){
  if(!N.includes(s)){ console.log('MISSING:',s); bad++; }
}
console.log(bad===0?'ALL CLEAN':'issues '+bad);
