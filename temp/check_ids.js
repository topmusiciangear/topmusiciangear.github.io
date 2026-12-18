const fs=require('fs');
const b=fs.readFileSync('build-guides.js','utf8');
const i=b.indexOf("'budget-interfaces': {");
const blk=b.slice(i, i+7000);
const ids=blk.match(/^\s{4}(\d+):/gm)||[];
console.log('ids en bloque:', ids.map(s=>s.trim()).join(', '));
console.log('fin del bloque ctx:', JSON.stringify(blk.slice(5400,5700)));
