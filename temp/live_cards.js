const https=require('https');
function get(u){ return new Promise((res,rej)=>{ https.get(u,r=>{ const c=[]; r.on('data',d=>c.push(d)); r.on('end',()=>res(Buffer.concat(c).toString('utf8'))); }).on('error',rej); }); }
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
(async()=>{
  for(let a=0;a<24;a++){
    const es=await get('https://topmusiciangear.com/guides/best-guitar-home-office_es.html');
    if(es.includes('montaje de marco sin herramientas y avisos de batería baja')){
      const checks=[
        'La segunda generación de la HUSH-I EVO2 añade un afinador cromático integrado',
        'montaje de marco sin herramientas y avisos de batería baja',
        'escala completa de 634 mm (25") en un marco plegable que se toca con auriculares',
        'mezcla entre micrófono y pastilla',
        'salida de línea de 6,35 mm',
        'Escala completa de 650 mm (25 9/16")',
        'diapasón de palisandro',
        'Pesa unas 2 kg',
        'tapa maciza de koa y cuerpo de koa laminado',
        'resiste los cambios de humedad en una oficina',
        'escala de 628 mm (24,75") en un cuerpo de arce neck-through',
        '22 trastes medium',
        'salida estándar de 6,35 mm',
        'chip de audio SHARC de 32 bits',
        'alma ajustable, trastes nivelados por Plek',
        'Cuerpo monocasco de carbono Super AirSonic resiste la intemperie',
        'Es la electroacústica todo-en-uno más avanzada que puedes comprar'
      ];
      let bad=0;
      for(const s of checks){ const ok=es.includes(s); if(!ok) bad++; console.log((ok?'OK  ':'FAIL')+' '+s.slice(0,60)); }
      console.log(bad===0?'LIVE ALL OK':'LIVE issues');
      return;
    }
    await sleep(15000);
  }
  console.log('timeout');
})();
