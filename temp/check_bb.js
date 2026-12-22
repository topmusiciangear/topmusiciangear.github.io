const fs=require('fs');
const es=fs.readFileSync('guides/beginner-bass-guitars_es.html','utf8');
// extraer todos los guide-link-btn con su href y texto
const re=/<a href="([^"]+)" class="guide-link-btn">([^<]+)<\/a>/g;
let m,links=[];
while((m=re.exec(es)))links.push({href:m[1],text:m[2]});
console.log('total guide-link-btn:',links.length);
links.forEach((l,i)=>console.log('  #'+(i+1)+' ['+l.href+'] '+l.text));
// detectar duplicados (mismo href)
const seen={};
links.forEach(l=>{seen[l.href]=(seen[l.href]||0)+1;});
console.log('--- duplicados ---');
Object.keys(seen).forEach(h=>{if(seen[h]>1)console.log('  '+h+' x'+seen[h]);});