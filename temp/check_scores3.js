const fs = require('fs');
let h = fs.readFileSync('guides/fabfilter-vs-ozone_es.html', 'utf8');

// Buscar el bloque de veredicto pros/cons renderizado
// Las guías de duelo muestran los pros/cons con classes específicas
const vpcPatterns = [
  'guide-verdict-pros',
  'guide-verdict-cons',
  'verdict-pros',
  'verdict-cons',
  'vpc-'
];

vpcPatterns.forEach(pattern => {
  const idx = h.indexOf(pattern);
  if (idx > -1) {
    console.log('--- Patrón encontrado:', pattern, 'en posición', idx, '---');
    console.log(h.slice(idx, idx + 500).replace(/\n/g, ' '));
    console.log('');
  }
});

// Buscar el score en el contexto de las secciones de producto
const sectionsIdx = h.indexOf('guide-section');
if (sectionsIdx > -1) {
  const section = h.slice(sectionsIdx, sectionsIdx + 5000);
  const scoreMatch = section.match(/(\d\.\d)/g);
  if (scoreMatch) {
    console.log('Scores encontrados en secciones:', scoreMatch);
  }
}