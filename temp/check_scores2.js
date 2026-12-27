const fs = require('fs');
let h = fs.readFileSync('guides/fabfilter-vs-ozone_es.html', 'utf8');

// Buscar el bloque de veredicto pros/cons (VPC) que contiene los scores
const idx = h.indexOf('verdictProsCons') !== -1 ? h.indexOf('verdictProsCons') : -1;
console.log('verdictProsCons encontrado en:', idx);

// Buscar el JSON embebido __VPC__
const vpcIdx = h.indexOf('__VPC__');
if (vpcIdx > -1) {
  console.log('--- __VPC__ encontrado ---');
  console.log(h.slice(vpcIdx, vpcIdx + 2000));
} else {
  // Buscar el bloque de datos del veredicto
  const dataIdx = h.indexOf('data-vpc');
  console.log('data-vpc encontrado en:', dataIdx);
  
  // Buscar 'score' en el JSON embebido
  const scoreIdx = h.indexOf('"score"');
  if (scoreIdx > -1) {
    console.log('--- "score" encontrado ---');
    console.log(h.slice(Math.max(0, scoreIdx - 200), scoreIdx + 200));
  }
}