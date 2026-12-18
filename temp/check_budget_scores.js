const fs=require('fs');
const gs=fs.readFileSync('js/guide-scores.js','utf8');
const j=gs.indexOf('"budget-interfaces"');
console.log(gs.slice(j, j+400));