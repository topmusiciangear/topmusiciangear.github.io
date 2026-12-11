const fs=require('fs');
const g=JSON.parse(fs.readFileSync('data/guides.json','utf8'));
const x=g.find(y=>y.id==='player-strat-vs-pacifica');
const f=x.featuredSnippet;
// 1) nombre del producto real
f.name1_en='Fender Player II Stratocaster HSS'; f.name1_es='Fender Player II Stratocaster HSS';
// 2) duplicado Pacifica
x.featuredProducts=[124,103];
// 3) comparison ES
const R=x.comparison.rows;
const set=(ri,es1,es2)=>{ R[ri].val1_es=es1; R[ri].val2_es=es2; };
set(2,'Aliso','Aliso');
set(3,'Arce, C moderno','Arce, C');
set(4,'Palo rosa o arce, radio 9,5"','Palo rosa, radio 13,75"');
set(6,'1,65" (42 mm)','1,614" (41 mm)');
set(9,'25,5"','25,5"');
// 4) veredicto completo EN+ES
x.verdict_es='<p><strong><span class="product-name">Fender Player II Stratocaster HSS</span> sale ganando en la comparativa.</strong> Es la puerta de entrada al sonido ic\u00f3nico de Fender: cuerpo de aliso, m\u00e1stil de arce con perfil C moderno y la configuraci\u00f3n HSS que cubre desde limpios cristalinos hasta distorsi\u00f3n con cuerpo, con la calidad de construcci\u00f3n de la serie Player II para a\u00f1os de uso.</p><p><strong><span class="product-name">Yamaha Pacifica 112V</span></strong> \u2014 La mejor guitarra el\u00e9ctrica para principiantes: cuerpo s\u00f3lido de aliso, m\u00e1stil de arce y configuraci\u00f3n HSS que maneja rock, blues y limpios con una comodidad notable. Por poco m\u00e1s de un tercio del precio, es la compra m\u00e1s inteligente si el presupuesto manda.</p>';
x.verdict='<p><strong><span class="product-name">Fender Player II Stratocaster HSS</span> wins the comparison.</strong> It is the gateway to Fender\'s iconic sound: alder body, maple neck with a Modern C profile and the HSS layout that covers glassy cleans to thick distortion, with Player II build quality for years of use.</p><p><strong><span class="product-name">Yamaha Pacifica 112V</span></strong> \u2014 The best beginner electric guitar: solid alder body, maple neck and an HSS layout that handles rock, blues and cleans with notable comfort. At barely a third of the price, it is the smartest buy if budget leads.</p>';
// 5) conclusion EN+ES
x.conclusion_es='<p>El resultado no deja muchas dudas: la <span class="product-name">Fender Player II Stratocaster HSS</span> es la guitarra para quedarse. Cuerpo de aliso, m\u00e1stil de arce con diapas\u00f3n de radio de 9,5 pulgadas y configuraci\u00f3n HSS: humbucker Alnico 5 en el puente para contundencia y dos single coils Alnico V para brillo, con el tacto y la construcci\u00f3n que aguantar\u00e1n a\u00f1os de evoluci\u00f3n.</p><p>Si el presupuesto manda, la <span class="product-name">Yamaha Pacifica 112V</span> ofrece el 90% de esa experiencia por un tercio del precio: misma f\u00f3rmula HSS, cuerpo de aliso y un ajuste que mejora con una puesta a punto barata. Empieza con ella y actualiza ampli y accesorios primero; la subida a la Fender tendr\u00e1 sentido cuando las manos pidan m\u00e1s.</p>';
x.conclusion='<p>The result leaves little doubt: the <span class="product-name">Fender Player II Stratocaster HSS</span> is the one to keep. Alder body, maple neck with a 9.5-inch radius fingerboard and an HSS layout: an Alnico 5 humbucker at the bridge for punch and two Alnico V single-coils for sparkle, with the feel and build to last years of progress.</p><p>If budget leads, the <span class="product-name">Yamaha Pacifica 112V</span> offers 90% of that experience for a third of the price: same HSS formula, alder body and a setup that improves with a cheap tweak. Start there and upgrade amp and accessories first; the step up to the Fender makes sense when your hands ask for more.</p>';
fs.writeFileSync('data/guides.json',JSON.stringify(g,null,2));
console.log('player-strat OK');
