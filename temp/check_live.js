async function check(u){
  const r=await fetch(u);
  const t=await r.text();
  console.log(u.replace('https://','').split('/')[0]+':');
  console.log('  status='+r.status+' cf='+r.headers.get('cf-cache-status')+' age='+r.headers.get('age'));
  console.log('  1,64 kHz:',t.indexOf('1,64 kHz')>=0,'| 2013:',t.indexOf('2013')>=0,'| polimero:',/polímero|rígido/i.test(t));
  console.log('  calcos viejos (traslacion):',t.indexOf('se trasladan al coche')>=0);
}
(async()=>{
  await check('https://topmusiciangear.com/guides/hs8-vs-rokit-7_es.html');
  await check('https://www.topmusiciangear.com/guides/hs8-vs-rokit-7_es.html');
  // service worker?
  const sw=await fetch('https://topmusiciangear.com/sw.js');
  console.log('sw.js status:',sw.status,'(200=existe service worker que puede cachear)');
  const mf=await fetch('https://topmusiciangear.com/manifest.json');
  console.log('manifest.json status:',mf.status);
})();