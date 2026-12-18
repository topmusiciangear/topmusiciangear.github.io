const https=require('https');
function get(u){return new Promise((res,rej)=>{https.get(u,r=>{const ch=[];r.on('data',c=>ch.push(c));r.on('end',()=>res({code:r.statusCode,txt:Buffer.concat(ch).toString('utf8')}));}).on('error',rej);});}
(async()=>{
  const ss=await get('https://raw.githubusercontent.com/topmusiciangear/topmusiciangear.github.io/main/guides/starter-studio_es.html');
  const ssEN=await get('https://raw.githubusercontent.com/topmusiciangear/topmusiciangear.github.io/main/guides/starter-studio.html');
  const ih=await get('https://raw.githubusercontent.com/topmusiciangear/topmusiciangear.github.io/main/index.html');
  const ihe=await get('https://raw.githubusercontent.com/topmusiciangear/topmusiciangear.github.io/main/es/index.html');
  console.log('status:', ss.code, ssEN.code, ih.code, ihe.code);
  if(ss.code!==200){ console.log('no accesible'); return; }
  const og=(ss.txt.match(/property="og:image" content="([^"]+)"/)||[])[1];
  console.log('portada ES = gears:', og==='https://topmusiciangear.com/img/starter-studio.jpg', '|', og);
  const og2=(ssEN.txt.match(/property="og:image" content="([^"]+)"/)||[])[1];
  console.log('portada EN = gears:', og2==='https://topmusiciangear.com/img/starter-studio.jpg');
  console.log('migaja Gu\u00edas ES:', ss.txt.indexOf('Gu\u00edas</a>')>=0);
  console.log('sin cat=misc ES:', ss.txt.indexOf('cat=misc')<0, '| EN:', ssEN.txt.indexOf('cat=misc')<0);
  console.log('volver ES -> /es/#guides:', ss.txt.indexOf('href="/es/#guides"')>=0);
  console.log('volver EN -> /#guides:', ssEN.txt.indexOf('href="/#guides"')>=0);
  const mi=ih.txt.match(/data-cat="interfaces">[\s\S]*?<div class="count">(\d+) guides<\/div>/);
  const ma=ih.txt.match(/data-cat="all">[\s\S]*?<div class="count">(\d+) guides<\/div>/);
  console.log('home EN interfaces:', mi?mi[1]:'?', '| all:', ma?ma[1]:'?', '| misc tab:', ih.txt.indexOf('data-cat="misc"')>=0);
  const miE=ihe.txt.match(/data-cat="interfaces">[\s\S]*?<div class="count">(\d+) gu\u00edas<\/div>/);
  const maE=ihe.txt.match(/data-cat="all">[\s\S]*?<div class="count">(\d+) gu\u00edas<\/div>/);
  console.log('home ES interfaces:', miE?miE[1]:'?', '| all:', maE?maE[1]:'?');
  // la guia sigue citada en sitemap
  const sm=await get('https://raw.githubusercontent.com/topmusiciangear/topmusiciangear.github.io/main/sitemap.xml');
  console.log('starter-studio en sitemap:', sm.txt.indexOf('starter-studio')>=0);
})();
