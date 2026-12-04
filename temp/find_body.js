const fs=require('fs');
// template de guias en build-guides.js
const src=fs.readFileSync('build-guides.js','utf8');
const parts=[...src.matchAll(/<\/body>/g)];
console.log('</body> en build-guides.js:',parts.length);
parts.forEach(m=>{ console.log('--- ctx @'+m.index+':'); console.log(src.slice(m.index-500,m.index+40).replace(/\s+/g,' ').slice(-420)); });
