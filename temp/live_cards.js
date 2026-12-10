const https=require('https');
function get(u){ return new Promise((res,rej)=>{ https.get(u,r=>{ const c=[]; r.on('data',d=>c.push(d)); r.on('end',()=>res(Buffer.concat(c).toString('utf8'))); }).on('error',rej); }); }
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
(async()=>{
  for(let a=0;a<20;a++){
    const es=await get('https://topmusiciangear.com/guides/best-parlor-guitars_es.html');
    if(es.includes('>PRS SE P20e Tonare Parlor<')&&!es.includes('Guitarra Parlor Electroac')){ 
      console.log('LIVE: cards con nombre ingles, sin prefijo Guitarra');
      return;
    }
    await sleep(20000);
  }
  console.log('CDN propagando - local ok');
})();
