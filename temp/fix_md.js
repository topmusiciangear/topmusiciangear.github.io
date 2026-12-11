const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const x=g.find(y=>y.id==='martin-d28-vs-taylor-314');
// comparison ES
const R=x.comparison.rows;
R[3].val1_es='Fondo y aros s\u00f3lidos de palo rosa de la India';
R[6].val1_es='1,75"'; R[6].val2_es='1,75"';
R[9].val1_es='25,4"'; R[9].val2_es='25,5"';
// nombre ES alineado
x.featuredSnippet.name1_es='Martin D-28 Dreadnought';
// genero veredicto
x.verdict_es=x.verdict_es.split('Comparados punto por punto, <span').join('Comparados punto por punto, la <span');
// picea/abeto + palo santo->palo rosa (todo el JSON de la guia)
function deep(o){ if(typeof o==='string') return o.split('abeto Sitka').join('Picea Sitka').split('palo santo de India').join('palo rosa de la India').split('del palo santo de la D-28').join('del palo rosa de la D-28'); if(Array.isArray(o)) return o.map(deep); if(o&&typeof o==='object'){ Object.keys(o).forEach(k=>o[k]=deep(o[k])); } return o; }
const fixed=deep(x);
Object.assign(x,fixed);
// conclusion EN+ES
x.conclusion_es='<p>El resultado no deja muchas dudas: la <span class="product-name">Martin D-28 Dreadnought</span> es la referencia. Tapa s\u00f3lida de Picea Sitka, fondo y aros de palo rosa de la India y el patr\u00f3n de refuerzo X adelantado que ha definido el sonido bluegrass y de estudio durante d\u00e9cadas: una inversi\u00f3n que se revaloriza con los a\u00f1os.</p><p>Si tu prioridad es fingerstyle, composici\u00f3n y tocar amplificada, la <span class="product-name">Taylor 314ce Next Generation</span> es la alternativa m\u00e1s c\u00f3moda y vers\u00e1til: cuerpo Grand Auditorium, sapele con medios enfocados y el sistema Claria para el directo. Dreadnought de por vida o polivalente moderna: cualquiera de las dos aguantar\u00e1 d\u00e9cadas.</p>';
x.conclusion='<p>The result leaves little doubt: the <span class="product-name">Martin D-28 Dreadnought</span> is the reference. A solid Sitka spruce top, East Indian rosewood back and sides and the forward-shifted X-bracing that has defined bluegrass and studio sound for decades: an investment that appreciates over the years.</p><p>If your priority is fingerstyle, songwriting and amplified playing, the <span class="product-name">Taylor 314ce Next Generation</span> is the more comfortable, versatile alternative: a Grand Auditorium body, focused-mid sapele and the Claria system for the stage. Lifelong dreadnought or modern all-rounder: either will last for decades.</p>';
fs.writeFileSync('data/guides.json',JSON.stringify(g,null,2));
console.log('OK - palosa fuera:',!JSON.stringify(x).includes('palosa'),'| abeto fuera:',!JSON.stringify(x).includes('abeto Sitka'),'| palo santo fuera:',!JSON.stringify(x).includes('palo santo'));
