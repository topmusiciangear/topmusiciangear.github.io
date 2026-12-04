const fs=require('fs');
const en=fs.readFileSync('guides/beginner-bass-guitars.html','utf8');
const es=fs.readFileSync('guides/beginner-bass-guitars_es.html','utf8');
function clean(t){ return t.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' '); }
const E=clean(en), N=clean(es);
let bad=0;
console.log('--- EN bad ---');
for(const b of ['>Ideal para<','Basswood (Tilo)','Laurel fretboard','takes the crown','Agathis','P split-coil plus Jazz bridge','Poplar / Okoume','is the one I would pick for most beginners']){
  if(E.includes(b)){ console.log('STILL:',JSON.stringify(b)); bad++; }
}
// table row checks (raw)
const tBody=en.slice(en.indexOf('Body Wood'),en.indexOf('Body Wood')+2500);
for(const b of ['<td class="val">Alder</td>','<td class="val">Poplar / Okoume</td>','<td class="val">Basswood (Tilo)</td>','<td class="val">Mahogany</td>']){
  if(tBody.includes(b)){ console.log('TABLE STILL:',b); bad++; }
}
if(!/<td class="val">Mahogany<\/td>/.test(en.slice(en.indexOf('Body Wood'),en.indexOf('Body Wood')+2500))) { console.log('TABLE MISSING Mahogany'); bad++; }
if(!/<td class="val">Okoume<\/td>/.test(en.slice(en.indexOf('Body Wood'),en.indexOf('Body Wood')+2500))) { console.log('TABLE MISSING Okoume'); bad++; }
if(!/<td class="label">Best For<\/td>/.test(en)){ console.log('TABLE MISSING Best For'); bad++; }
// electronics row
const elRow=en.slice(en.indexOf('Electronics</td>'),en.indexOf('Electronics</td>')+2600);
if(elRow.includes('Phat II EQ (bass boost), master volume, balance, tone')===false) {} // col0 GSR200 keeps Phat II (correct)
if(/Master volume, tone, Phat II EQ/.test(elRow)){ console.log('TMB30 STILL Phat II'); bad++; }
if(!elRow.includes('Neck volume, bridge volume, master tone')){ console.log('TMB30 MISSING passive controls'); bad++; }
console.log('--- EN needs ---');
for(const s of ['Best overall: the','Best value: the','is the one I would hand most beginners on a tight budget','is the best overall pick of this guide','Full 34-inch scale with classic string tension from day one','Okoume body, maple neck, jatoba fretboard']){
  if(!E.includes(s)){ console.log('MISSING:',s); bad++; }
}
console.log('--- ES bad ---');
for(const b of ['elección ganadora','mastil GSR4','clasico','en posición S','es la referencia.','diapasón de laurel','álamo/okume','La recomendaría','es el que yo elegiría para la gran mayoría']){
  if(N.includes(b)){ console.log('STILL:',JSON.stringify(b)); bad++; }
}
console.log('--- ES needs ---');
for(const s of ['Mejor opción global: el','Mejor compra por valor: el','es mi elección por valor: mástil GSR4','más clásico','la mejor opción global de la guía','Escala completa de 34 pulgadas con tensión clásica','El diapasón de palo rosa necesita acondicionador','Cuerpo ligero de okoume','una single-coil cerámica contundente','cuerpo delgado de okoume']){
  if(!N.includes(s)){ console.log('MISSING:',s); bad++; }
}
console.log(bad===0?'ALL CLEAN':'issues '+bad);
