const fs=require('fs');
const p=JSON.parse(fs.readFileSync('data/products.json','utf8'));
const q=p.find(z=>z.id===1042);
const f=q.facts.find(f=>f.label&&f.label.en==='Power');
if(f.value!=='50 W (2×25 W)'){ f.value='50 W (2×25 W)'; fs.writeFileSync('data/products.json',JSON.stringify(p,null,2)); console.log('fixed 1042'); } else console.log('already ok');
