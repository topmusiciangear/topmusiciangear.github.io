const fs=require('fs');
const es=fs.readFileSync('guides/best-monitors_es.html','utf8');
const en=fs.readFileSync('guides/best-monitors.html','utf8');
let bad=0; function ok(c,m){ if(!c){bad++;console.log('FALLO: '+m);} }

// Tabla: orden de columnas (thead)
const thead=es.match(/<thead>[\s\S]*?<\/thead>/);
if(thead){ const ths=[...thead[0].matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map(m=>m[1]).filter(t=>t.trim()); console.log('THEAD ES:',ths.join(' | ')); }

// Veredicto: productos listados
const v=es.match(/<h2[^>]*>Veredicto[\s\S]*?(?=<h2)/);
if(v){ const names=[...v[0].matchAll(/product-name">([^<]+)</g)].map(m=>m[1]); console.log('Veredicto ES lista:',names.join(' | ')); ok(!names.some(n=>/IN-8/.test(n)),'veredicto sin IN-8'); }

// EN sanity
ok(!/IN-8/.test(en),'EN sin IN-8');
const theadEn=en.match(/<thead>[\s\S]*?<\/thead>/);
if(theadEn){ const ths=[...theadEn[0].matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map(m=>m[1]).filter(t=>t.trim()); console.log('THEAD EN:',ths.join(' | ')); }

// 11 productos en cards
const titles=[...es.matchAll(/guide-product-card-title[^>]*>\s*([^<]+)</g)].map(m=>m[1].trim()).filter(t=>t);
ok(titles.length===11,'11 cards ('+titles.length+')');
ok(!titles.some(t=>/IN-8/.test(t)),'cards sin IN-8');

console.log(bad===0?'=== TODO OK ===':'=== FALLOS: '+bad+' ===');