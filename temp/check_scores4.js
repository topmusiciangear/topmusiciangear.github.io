const fs = require('fs');
let h = fs.readFileSync('guides/fabfilter-vs-ozone_es.html', 'utf8');

// Buscar el bloque completo de verdict-pros-cons con los scores
const idx = h.indexOf('verdict-pros-cons');
if (idx > -1) {
  const section = h.slice(idx, idx + 8000);
  console.log('--- Bloque verdict-pros-cons (primeros 3000 chars) ---');
  console.log(section.slice(0, 3000));
}