const fs=require('fs');
const es=fs.readFileSync('guides/best-monitors_es.html','utf8');
const en=fs.readFileSync('guides/best-monitors.html','utf8');
let bad=0; function ok(c,m){ if(!c){bad++;console.log('FALLO: '+m);} }

// ERRORES TECNICOS
ok(es.indexOf('cono de Kevlar para graves autoritarios')<0,'Yamaha sin Kevlar en pros (era error)');
ok(es.indexOf('polipropileno mineralizado')>=0,'Yamaha polipropileno mineralizado');
ok(es.indexOf('130 W RMS (110 W + 20 W)')>=0,'Adam A7V 130 W RMS');
ok(es.indexOf('110W RMS (90W')<0,'Adam sin 110W viejo');
ok(es.indexOf('Cinta X-ART de 2"')<0,'Adam sin tweeter 2" (equivale 1")');
ok(es.indexOf('equiv. 1"')>=0||es.indexOf('1\" equiv')>=0,'Adam tweeter equiv 1"');
ok(es.indexOf('250 W RMS')>=0,'Focal Twin6 250 W RMS');
ok(es.indexOf('190W RMS')<0&&es.indexOf('190 W RMS')<0,'Focal sin 190W viejo');
ok(es.indexOf('subwoofer compacto de 8 pulgadas y ecualización DSP de 100W')<0,'Kali IN-8 sin error subwoofer 100W');
ok(es.indexOf('triamplificado de 140 W')>=0,'Kali IN-8 triamplificado 140 W');
ok(es.indexOf('57 Hz')>=0,'Neumann 57 Hz unificado');
// KH80: tabla 57 y FAQ 57 (sin 53)
ok(es.indexOf('53 Hz')<0,'Neumann sin 53 Hz (contradiccion)');
// HS8 rango 24 kHz en ficha y tabla
ok(es.indexOf('47 Hz – 24 kHz')>=0,'Yamaha 47 Hz - 24 kHz');
// Kali IN-UNF woofers/potencia corregidos
ok(es.indexOf('2 x 4,5"')>=0||es.indexOf('2 x 4.5\"')>=0,'IN-UNF woofers 4,5"');
ok(es.indexOf('5.25" + 2 x 3.5"')<0&&es.indexOf('5.25\\" + 2 x 3.5\\"')<0,'IN-UNF sin woofers viejos 5.25+3.5');
ok(es.indexOf('2 x 30 W')>=0,'IN-UNF satelites 30 W');
ok(es.indexOf('2 x 20W')<0&&es.indexOf('2 x 20 W')<0,'IN-UNF sin 20W viejo');
// Potencia 112 dB Kali LP-6 (no 115)
ok(es.indexOf('115 dB')<0,'Kali LP-6 sin 115 dB (es 112)');
ok(es.indexOf('112 dB')>=0,'Kali LP-6 112 dB');
// Conteo FAQ: sin "otros ocho monitores"
ok(es.indexOf('otros ocho monitores')<0,'FAQ sin "otros ocho monitores"');
ok(es.indexOf('varios pares de esta guía')>=0,'FAQ "varios pares de esta guia"');
// Phrases rotas reparadas
ok(es.indexOf('comprueba el volumen bajo y la sala antes de comprar X-ART')<0,'FAQ A7V sin frase rota');
// Erratas
ok(es.indexOf('coaxiual')<0,'sin errata coaxiual');
ok(es.indexOf('el caja sellado')<0,'sin "el caja sellado"');
ok(es.indexOf('ecualización Borderline')<0,'sin "Borderline" (es Boundary EQ)');
ok(es.indexOf('Boundary EQ')>=0,'Boundary EQ presente');
// Calcos fuera
['traduce tus mezclas','comprobar traducciones','revisiones de traducción','traducción de mezcla','se traduce','nearfield','ultra-nearfield','waveguide','tweeter ribbon','auto-standby','respuesta transitoria','1.300 sin','punto de fuente único','graves autoritarios','punto óptimo'] .forEach(p=>{ ok(es.indexOf(p)<0,'ES sin calco/viejo: '+p); });
// Traducciones nuevas
ok(es.indexOf('traslación')>=0,'ES traslacion');
ok(es.indexOf('guía de ondas')>=0,'ES guia de ondas');
ok(es.indexOf('tweeter de cinta')>=0,'ES tweeter de cinta');
ok(es.indexOf('campo cercano')>=0||es.indexOf('Campo cercano')>=0,'ES campo cercano');
ok(es.indexOf('apagado automático')>=0,'ES apagado automatico (ISS)');
// Focal Shape 65 moneda
ok(es.indexOf('1.300 €')>=0||es.indexOf('1.300 $')>=0,'Focal Shape 65 con moneda');
// S0 enlace con formato (no pegado)
ok(es.indexOf('Mejores monitores de estudio por menos de $500   Mejores')<0,'S0 sin enlaces pegados');
ok(es.indexOf('best-monitors-under-500_es.html')>=0,'S0 enlace under-500');
// Seccion 8351B ampliada (no copia veredicto, mas de 2 lineas)
const s9=es.indexOf('Genelec 8351B: referencia coaxial');
ok(s9>=0,'Seccion 8351B heading nuevo');
ok(es.indexOf('puede corregir automáticamente hasta 20 parámetros')>=0,'Seccion 8351B ampliada');
// Cards nuevas
ok(es.indexOf('Estándar de referencia para mezcla con woofer de 8 pulgadas en polipropileno mineralizado')>=0,'Card Yamaha');
ok(es.indexOf('Monitor coaxial finlandés de 3 vías y fuente puntual con woofers ocultos')>=0,'Card Genelec 8351B');
// Facts corregidas en cards
ok(es.indexOf('130 W RMS (110 W + 20 W)')>=0,'Fact Adam 130 W');
ok(es.indexOf('250 W RMS (2x 100 W + 50 W)')>=0,'Fact Twin6 250 W');
// Titulo tabla 8351B corto (no titulo largo tienda)
ok(es.indexOf('Genelec 8351B SAM Monitor de Estudio Coaxial de 3 Vías')<0,'Tabla sin titulo largo 8351B');
// EN sanity
ok(en.indexOf('mineralised polypropylene')>=0,'EN polipropileno');
ok(en.indexOf('130 W RMS')>=0,'EN 130 W RMS');
ok(en.indexOf('250 W RMS')>=0,'EN 250 W RMS');
ok(en.indexOf('Image Control waveguide')>=0,'EN Image Control');

console.log(bad===0?'=== TODO OK ===':'=== FALLOS: '+bad+' ===');