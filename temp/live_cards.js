const https=require('https');
function get(u){return new Promise((res,rej)=>{https.get(u,r=>{const c=[];r.on('data',d=>c.push(d));r.on('end',()=>res(Buffer.concat(c).toString('utf8')));}).on('error',rej);});}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
(async()=>{
  for(let a=0;a<30;a++){
    const en=await get('https://topmusiciangear.com/guides/beginner-guitar.html');
    if(en.includes('deliver indie/alternative jangle at a price that is hard to beat')) break;
    await sleep(25000);
  }
  const en=await get('https://topmusiciangear.com/guides/beginner-guitar.html');
  const es=await get('https://topmusiciangear.com/guides/beginner-guitar_es.html');
  console.log('LIVE EN card nueva:',en.includes('deliver indie/alternative jangle at a price that is hard to beat'),'| sub- roto fuera:',!en.includes('sub- guitar'));
  console.log('LIVE ES card nueva:',es.includes('cuerpo asim\u00e9trico de \u00e1lamo con un m\u00e1stil de arce en C delgado'));
  console.log('EN card Affinity:',en.includes('The classic step up for a first Stratocaster'),'| ES:',es.includes('El cl\u00e1sico paso adelante para una primera Stratocaster'));
})();
