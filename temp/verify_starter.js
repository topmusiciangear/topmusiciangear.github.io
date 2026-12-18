const fs=require('fs');
// 1) portada starter-studio = foto de los gears
const ss=fs.readFileSync('guides/starter-studio_es.html','utf8');
const og=(ss.match(/property="og:image" content="([^"]+)"/)||[])[1];
console.log('og:image starter-studio ES:', og);
console.log('es la foto de los gears:', og==='https://topmusiciangear.com/img/starter-studio.jpg');
const ssEN=fs.readFileSync('guides/starter-studio.html','utf8');
const og2=(ssEN.match(/property="og:image" content="([^"]+)"/)||[])[1];
console.log('og:image starter-studio EN = gears:', og2==='https://topmusiciangear.com/img/starter-studio.jpg');
// 2) migaja y boton volver
console.log('migaja Gu\u00edas ES:', ss.indexOf('Gu\u00edas</a>')>=0);
console.log('sin ?cat=misc ES:', ss.indexOf('cat=misc')<0);
console.log('volver ES apunta a /es/#guides:', ss.indexOf('href="/es/#guides"')>=0);
console.log('volver EN apunta a /#guides:', ssEN.indexOf('href="/#guides"')>=0);
// 3) carrusel home: interfaces pierde 1, all mantiene 171
const ih=fs.readFileSync('index.html','utf8');
const m=ih.match(/data-cat="interfaces">[\s\S]*?<div class="count">(\d+) guides<\/div>/);
console.log('count interfaces home EN:', m?m[1]:'?');
const ma=ih.match(/data-cat="all">[\s\S]*?<div class="count">(\d+) guides<\/div>/);
console.log('count all home EN:', ma?ma[1]:'?');
console.log('no pesta\u00f1a misc home EN:', ih.indexOf('data-cat="misc"')<0);
const ihe=fs.readFileSync('es/index.html','utf8');
const me=ihe.match(/data-cat="interfaces">[\s\S]*?<div class="count">(\d+) gu\u00edas<\/div>/);
console.log('count interfaces home ES:', me?me[1]:'?');
// 4) JSON-LD breadcrumb de la guia
const bl=ss.slice(ss.indexOf('BreadcrumbList')-50, ss.indexOf('BreadcrumbList')+800);
console.log('breadcrumb con Guias:', bl.indexOf('Gu\u00edas')>=0, '| con Interfaces:', bl.indexOf('Interfaces')>=0);
// 5) la foto anterior (0661e043b7 = interfaz ganadora) ya no en portada
console.log('foto interfaz fuera de portada:', og.indexOf('0661e043b7')<0);
