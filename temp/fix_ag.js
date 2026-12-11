const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
let bg=fs.readFileSync('build-guides.js','utf8');
const x=g.find(y=>y.id==='acoustic-guitars-guide');
// 1) intro
x.intro_es=x.intro_es
 .split('Cada uno construye su tope de gama').join('Cada marca construye su tope de gama')
 .split('maderas totalmente macizas').join('maderas macizas')
 .split('voces que graban de maravilla y proyectan en el escenario').join('timbres que suenan de maravilla en grabaci\u00f3n y proyectan en el escenario');
// 2) verdict genero + articulos + calco lujo
x.verdict_es=x.verdict_es
 .split('quedarme con uno, ser\u00eda <span').join('quedarme con una, ser\u00eda la <span')
 .split('</span> . La guitarra ac\u00fastica que defini\u00f3').join('</span>. La guitarra ac\u00fastica que defini\u00f3')
 .split('Un J-45 renacido en Bozeman.').join('Una J-45 renacida en Bozeman.')
 .split('Lujo extremo al que no le falta nada.').join('Lujo extremo sin escatimar en detalles.');
x.verdict=x.verdict.split('it would be Martin D-28 Dreadnought.').join('it would be the Martin D-28 Dreadnought.');
// 3) FAQ1
const f=x.featuredSnippet;
if(f.faq_q1_es) f.faq_q1_es=f.faq_q1_es.split('la mejor opci\u00f3n marca de guitarras').join('la mejor marca de guitarras');
// 4-5) vpc D-28 + talla peque\u00f1a x3
(x.verdictProsCons||[]).forEach(pc=>{
  ['pros_es','cons_es'].forEach(k=>{ pc[k]=(pc[k]||[]).map(s=>{
    let r=s.split('El referente contra el que se mide').join('El referente con el que se compara')
          .split('para m\u00fasicos de talla peque\u00f1a').join('para m\u00fasicos de complexi\u00f3n peque\u00f1a')
          .split('desde la caja').join('nada m\u00e1s sacarla de la funda');
    return r; }); });
});
// 6) S5 argumento valor
const s5=x.sections.find(s=>(s.content_es||'').includes('tenerlo y tocarlo'));
if(s5) s5.content_es=s5.content_es.split('El argumento de valor a largo plazo solo funciona si piensas tenerlo y tocarlo d\u00e9cadas en lugar de cambiarlo en dos a\u00f1os.').join('La inversi\u00f3n a largo plazo solo compensa si piensas conservarla y tocarla durante d\u00e9cadas en lugar de cambiarla en dos a\u00f1os.');
// 7) corte biselado -> cutaway biselado
const s6=x.sections.find(s=>(s.content_es||'').includes('el corte biselado'));
if(s6) s6.content_es=s6.content_es.split('el corte biselado').join('el cutaway biselado');
// 8) miles de dolares
const s7=x.sections.find(s=>(s.content_es||'').includes('miles de d\u00f3lares'));
if(s7) s7.content_es=s7.content_es.split('En tono, las dos est\u00e1n a pocos miles de d\u00f3lares de distancia, y la m\u00e1s barata convence').join('En sonido est\u00e1n muy cerca, pero les separan varios miles de d\u00f3lares: la m\u00e1s barata convence');
// 9) trabajo de cantautor
const s8=x.sections.find(s=>(s.content_es||'').includes('trabajo de cantautor'));
if(s8) s8.content_es=s8.content_es.split('el rasgueo y el trabajo de cantautor').join('el rasgueo y acompa\u00f1ar la voz como cantautor');
// 10) QF map
bg=bg.split("'Sinker redwood': 'Redwood sumergido',").join("'Sinker redwood': 'Secuoya roja sumergida',");
fs.writeFileSync('build-guides.js',bg);
// 11) conclusion completa EN+ES
x.conclusion_es='<p>Al final, todo apunta a la <span class="product-name">Martin D-28 Dreadnought</span>. Tapa de abeto Sitka, fondo y aros de palo rosa de la India y ese sonido dreadnought que ha definido d\u00e9cadas de grabaciones: es la ac\u00fastica profesional con la que se compara todo lo dem\u00e1s, y aguanta d\u00e9cadas de giras y de estudio sin perder autoridad.</p><p>Ahora bien, la elecci\u00f3n fina depende de lo que busques: la <span class="product-name">Martin D-28 Modern Deluxe</span> lleva esa f\u00f3rmula cl\u00e1sica al m\u00e1ximo nivel de refinamiento; la <span class="product-name">Martin OM-42</span> y la <span class="product-name">Taylor 914ce Builder\u2019s Edition</span> son las reinas del fingerstyle y del estudio; la <span class="product-name">Gibson Custom Shop 1942 Banner J-45</span> aporta el car\u00e1cter vintage de Gibson, y la <span class="product-name">Gibson SJ-200</span> es el buque insignia visual y sonoro para el directo. Elijas la que elijas, ninguna de las siete te dejar\u00e1 tirado: son instrumentos para d\u00e9cadas.</p>';
x.conclusion='<p>In the end, everything points to the <span class="product-name">Martin D-28 Dreadnought</span>. A solid Sitka spruce top, East Indian rosewood back and sides and that dreadnought voice that has defined decades of records: it is the professional acoustic everything else is compared to, and it will take decades of touring and studio work without losing authority.</p><p>That said, the fine choice depends on what you are after: the <span class="product-name">Martin D-28 Modern Deluxe</span> takes that classic formula to peak refinement; the <span class="product-name">Martin OM-42</span> and the <span class="product-name">Taylor 914ce Builder\u2019s Edition</span> are the queens of fingerstyle and studio work; the <span class="product-name">Gibson Custom Shop 1942 Banner J-45</span> brings Gibson\u2019s vintage character, and the <span class="product-name">Gibson SJ-200</span> is the visual and sonic flagship for the stage. Whichever you choose, none of the seven will let you down: these are instruments for decades.</p>';
fs.writeFileSync('data/guides.json',JSON.stringify(g,null,2));
console.log('fixes aplicadas');
