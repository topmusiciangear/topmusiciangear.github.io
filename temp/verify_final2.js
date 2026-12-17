const fs=require('fs');
// fender-bass-guide portada
const fb=fs.readFileSync('guides/fender-bass-guide.html','utf8');
const og=fb.match(/property="og:image" content="([^"]+)"/);
console.log('FB og:image:', og?og[1]:'?');
console.log('FB cover Ultra II img:', fb.indexOf('img/products/0ce4844e2e.webp')>=0);
// 5 cuerdas: conclusion nueva + vpc corregidas + tabla
const es=fs.readFileSync('guides/best-5-string-basses_es.html','utf8');
const en=fs.readFileSync('guides/best-5-string-basses.html','utf8');
console.log('ES conclusion nueva:', es.indexOf('Al dar el salto a las cinco cuerdas')>=0);
console.log('EN conclusion nueva:', en.indexOf('When you make the jump to five strings')>=0);
console.log('ES vpc SR505E arce tostado:', es.indexOf('arce tostado y nogal')>=0, '| jatoba/nogal fuera:', es.indexOf('jatoba y nogal')<0);
console.log('ES vpc SR505E palisandro:', es.indexOf('Diapasón de palisandro de 24 trastes')>=0);
console.log('ES vpc SR505E bypass:', es.indexOf('conmutador bypass pasivo')>=0);
console.log('ES vpc StingRay headroom:', es.indexOf('gran techo limpio (headroom)')>=0, '| mucho margen fuera:', es.indexOf('mucho margen')<0);
console.log('ES vpc StingRay maderas seleccionadas:', es.indexOf('Cuerpo de maderas seleccionadas')>=0);
console.log('ES vpc AmPro precision CG:', es.indexOf('potenciómetros de precisión ClassicGear')>=0);
console.log('ES vpc AmPro Electrónica solo pasiva:', es.indexOf('Electrónica solo pasiva a precio de gama alta')>=0);
console.log('ES vpc Sire 47,6:', es.indexOf('Cejuela ancha de 47,6 mm')>=0, '| 46 mm fuera:', es.indexOf('Cejuela de 46 mm')<0);
console.log('ES vpc Sire precio contenido:', es.indexOf('precio muy contenido')>=0, '| precio de entrada fuera:', es.indexOf('precio de entrada')<0);
console.log('ES vpc Ray5 satura antes:', es.indexOf('satura antes que los circuitos profesionales de 18 V')>=0);
console.log('ES S5 silencio y limpieza:', es.indexOf('silencio y limpieza de estudio')>=0, '| modales fuera:', es.indexOf('modales de estudio')<0);
console.log('ES S13 una cuerda Si grave:', es.indexOf('una cuerda Si grave')>=0);
console.log('ES tabla StingRay maderas sel.:', es.indexOf('Maderas seleccionadas')>=0);
console.log('ES tabla SR505E arce tostado:', es.indexOf('5 piezas arce tostado/nogal')>=0, '| palisandro:', es.indexOf('24 medium, palisandro')>=0);
console.log('ES verdict TRBX selector:', es.indexOf('selector Performance EQ de 5 posiciones y mástil')>=0);
// baterias -> pilas
console.log('ES "baterías" fuera:', es.indexOf('baterías')<0);
// badges QF map
console.log('ES badge Humbucker de neodimio:', es.indexOf('Humbucker de neodimio')>=0);
console.log('ES badge Previo de 18 V:', es.indexOf('Previo de 18 V')>=0);
console.log('ES badge multiescala:', es.indexOf('37"-35" multiescala')>=0);
console.log('ES badge Maderas seleccionadas (fact):', es.indexOf('Maderas seleccionadas')>=0);
