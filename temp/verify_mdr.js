const fs=require('fs');
const es=fs.readFileSync('guides/m50x-vs-mdr7506_es.html','utf8');
const en=fs.readFileSync('guides/m50x-vs-mdr7506.html','utf8');
let bad=0; function ok(c,m){ if(!c){bad++;console.log('FALLO: '+m);} }
// Intro/verdict/conclusion nuevas
ok(es.indexOf('dos de los auriculares cerrados más usados en estudios de todo el mundo')>=0,'ES intro nueva');
ok(es.indexOf('Para la mayoría de productores y músicos, los')>=0,'ES veredicto nuevo');
ok(es.indexOf('ganan esta comparativa frente a los Sony MDR-7506 por sonido y practicidad')>=0,'ES conclusión nueva');
ok(en.indexOf('two of the most used closed-back headphones in studios worldwide')>=0,'EN intro nueva');
// Frases cortadas fuera
ok(es.indexOf('más portátiles bajo')<0,'ES sin frase cortada portatiles bajo');
ok(es.indexOf('con una más plana y adelantada')<0,'ES sin frase cortada FAQ2');
ok(es.indexOf('muestra la con claridad')<0,'ES sin frase cortada FAQ4');
// Calcos fuera
['diafonía','earcups','sonido emocionante','confiables','cuero proteico','ingenieros de locación','punto único de fallo','cable enrollado','pide cuidado','transmisión','seguimiento','los más populares del mundo','aire tridimensional','lo mejor de ambos mundos','la la mejor'].forEach(p=>ok(es.indexOf(p)<0,'ES sin: '+p));
// Correcciones técnicas
ok(es.indexOf('polipiel')>=0,'ES polipiel (no espuma/cuero proteico)');
ok(es.indexOf('1.600 mW')>=0,'ES tabla 1600 mW punto');
ok(es.indexOf('1.000 mW')>=0,'ES tabla 1000 mW punto');
ok(es.indexOf('Grabación, edición y broadcast')>=0,'ES tabla Ideal para Sony');
ok(es.indexOf('260 g')>=0,'ES tabla Sony 260g');
ok(es.indexOf('cable en espiral')>=0,'ES cable en espiral (no enrollado)');
// Secciones nuevas
ok(es.indexOf('¿Son los ATH-M50x los mejores para producción musical?')>=0,'ES S0 nueva');
ok(es.indexOf('¿Siguen siendo los MDR-7506 la referencia en broadcast?')>=0,'ES S1 nueva');
ok(es.indexOf('¿Cuál es más portátil: ATH-M50x o MDR-7506?')>=0,'ES S2 nueva');
// FAQ
ok(es.indexOf('sin que se cuele el sonido en el micro')>=0,'ES FAQ1 sin diafonia');
ok(es.indexOf('¿Cuáles son más cómodos para sesiones largas de estudio?')>=0,'ES FAQ5 nueva');
// Cards
ok(es.indexOf('Un superventas entre productores y músicos')>=0,'ES card M50x');
ok(es.indexOf('El estándar del broadcast desde 1991: cerrados, plegables y muy fiables')>=0,'ES card 7506');
// Scores sin tocar (9.4/9.2)
ok(es.indexOf('9.4')>=0,'ES score 9.4');
ok(es.indexOf('9.2')>=0,'ES score 9.2');
console.log(bad===0?'=== TODO OK ===':'=== FALLOS: '+bad+' ===');