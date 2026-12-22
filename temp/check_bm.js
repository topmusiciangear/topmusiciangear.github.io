const fs=require('fs');
const es=fs.readFileSync('guides/best-monitors_es.html','utf8');
// 1) buscar enlaces guide-link-btn
const re=/<a href="([^"]+)" class="guide-link-btn">([^<]+)<\/a>/g;
let m,btns=[];
while((m=re.exec(es)))btns.push({href:m[1],text:m[2]});
console.log('guide-link-btn:',btns.length);
btns.forEach((b,i)=>console.log('  #'+(i+1)+' ['+b.href+'] '+b.text.slice(0,50)));
// 2) buscar enlaces planos (href a /guides/ SIN class guide-link-btn)
const re2=/<a href="(\/guides\/[^"]+)"(?![^>]*guide-link-btn)[^>]*>([^<]+)<\/a>/g;
let m2,planos=[];
while((m2=re2.exec(es)))planos.push({href:m2[1],text:m2[2]});
console.log('enlaces PLANOS a /guides/ (sin guide-link-btn):',planos.length);
planos.forEach((p,i)=>console.log('  #'+(i+1)+' ['+p.href+'] '+p.text.slice(0,60)));
// 3) detectar duplicados por href
const seen={};
btns.forEach(b=>{seen[b.href]=(seen[b.href]||0)+1;});
planos.forEach(p=>{seen[p.href]=(seen[p.href]||0)+1;});
console.log('--- duplicados ---');
Object.keys(seen).forEach(h=>{if(seen[h]>1)console.log('  '+h+' x'+seen[h]);});