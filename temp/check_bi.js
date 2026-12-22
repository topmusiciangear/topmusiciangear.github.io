const fs=require('fs');
const es=fs.readFileSync('guides/best-interface_es.html','utf8');
const re=/<a href="([^"]+)" class="guide-link-btn">([^<]+)<\/a>/g;
let m,c=0;
while((m=re.exec(es))){
  c++;
  const before=es.slice(0,m.index);
  const hMatch=before.match(/<h2[^>]*>([^<]+)<\/h2>(?![\s\S]*<h2)/);
  const h=hMatch?hMatch[1].slice(0,50):'?';
  console.log('#'+c+' ['+m[1]+'] '+m[2].slice(0,55)+'  (sección: '+h+')');
}
console.log('total:',c);