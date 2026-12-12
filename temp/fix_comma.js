const fs=require('fs');
// arreglar la coma en guide-scores.js
let s=fs.readFileSync('js/guide-scores.js','utf8');
s=s.split('"Yamaha FG800": 9.8\n  "Yamaha FG800 Acoustic": 9.8,').join('"Yamaha FG800": 9.8,\n  "Yamaha FG800 Acoustic": 9.8,');
fs.writeFileSync('js/guide-scores.js',s);
// score_overrides: mismo arreglo si aplica
let so=fs.readFileSync('temp/score_overrides.js','utf8');
if(so.includes('"Yamaha FG800": 9.8\n  "Yamaha FG800 Acoustic"')){ so=so.split('"Yamaha FG800": 9.8\n  "Yamaha FG800 Acoustic"').join('"Yamaha FG800": 9.8,\n  "Yamaha FG800 Acoustic"'); fs.writeFileSync('temp/score_overrides.js',so); }
// verificar parseo
const gs=require('./js/guide-scores.js');
console.log('parse OK | FG800:',gs['best-acoustic-guitars-for-beginners']['Yamaha FG800'],'| CD-60S:',gs['best-acoustic-guitars-for-beginners']['Fender CD-60S Acoustic'],'| FS800:',gs['best-acoustic-guitars-for-beginners']['Yamaha FS800']);
