const fs = require('fs');
let h = fs.readFileSync('guides/fabfilter-vs-ozone_es.html', 'utf8');

// Buscar todas las clases que contengan 'score' o 'badge'
const scoreClasses = h.match(/class="[^"]*score[^"]*"/gi) || [];
const badgeClasses = h.match(/class="[^"]*badge[^"]*"/gi) || [];
console.log('Clases con score:', scoreClasses.length);
scoreClasses.slice(0, 5).forEach(c => console.log(c));
console.log('');
console.log('Clases con badge:', badgeClasses.length);
badgeClasses.slice(0, 5).forEach(c => console.log(c));
console.log('');

// Buscar el contexto de '9.6' (nuevo score de FabFilter)
const idx96 = h.indexOf('9.6');
if (idx96 > -1) {
  console.log('--- Contexto de 9.6 ---');
  console.log(h.slice(Math.max(0, idx96 - 150), idx96 + 100).replace(/\n/g, ' '));
}