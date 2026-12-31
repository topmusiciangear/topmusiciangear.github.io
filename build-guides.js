const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { icon } = require('./js/icons.js');

// Traducción ES de los valores de quickfacts (solo se aplica cuando isEs y el valor es string plano).
// Claves = valores EXACTOS de data/products.json facts[].value. Lo que no está en el mapa se muestra tal cual.
var QF_ES_MAP = {
  'Up to 6.5°': 'Hasta 6,5°',
  '12 x 8.75 in': '30,5 × 22,2 cm',
  'Up to 100 lb': 'Hasta 45 kg',
  '4-in / 4-out (12x12 with ADAT)': '4 analógicas / 4 salidas (12x12 con ADAT)',
  '2 preamps, up to 76 dB': '2 previos, hasta 76 dB',
  '2-in / 2-out': '2 entradas / 2 salidas',
  '2 preamps, 60 dB gain': '2 previos, 60 dB de ganancia',
  'ACB + FM + samples': 'ACB + FM + muestras',
  'Not published': 'No publicado',
  'AI de-esser': 'De-esser con IA',
  'AI drum pattern generator': 'Generador de patrones de batería con IA',
  'AI voice isolation processor': 'Procesador de aislamiento de voz con IA',
  'Acoustic panels': 'Paneles acústicos',
  'Active': 'Activo',
  'Class D combo': 'Combo Clase D',
  'Tube (2 x EL84)': 'Válvulas (2 x EL84)',
  'Tube (4 x EL84)': 'Válvulas (4 x EL84)',
  '1W': '1 W',
  'Modelado inteligente': 'Modelado inteligente',
  'Estado sólido (analógico)': 'Estado sólido (analógico)',
  'Auriculares de 50 mm': 'Auriculares de 50 mm',
  '50W (reductor a 25W y 0.5W)': '50 W (reductor a 25 W y 0,5 W)',
  '20W stereo (10W + 10W)': '20 W estéreo (10 W + 10 W)',
  '50W RMS stereo': '50 W RMS estéreo',
  '1W (reducer to 0.1W)': '1 W (reductor a 0,1 W)',
  'Battery (up to 5h)': 'Batería (hasta 5 h)',
  '50mm headphones': 'Auriculares de 50 mm',
  'Tube combo': 'Combo de válvulas',
  '1W (attenuator)': '1 W (atenuador)',
  '1 x 8" Celestion': '1 x 8" Celestion',
  'Digital modeling': 'Modelado digital',
  '1 x 6.5" Bulldog': '1 x 6,5" Bulldog',
  'Wireless headphone amp': 'Ampli de auriculares inalámbrico',
  'Desktop modeling': 'Modelado de escritorio',
  'Smart modeling combo': 'Combo de modelado inteligente',
  'Solid-state': 'Estado sólido',
  '50mm headphone drivers': 'Drivers de auriculares de 50 mm',
  '1 x 8" Special Design': '1 x 8" Special Design',
  '45W RMS (60W @ 4Ω)': '45 W RMS (60 W a 4 Ω)',
  '60W RMS (110W peak)': '60 W RMS (110 W pico)',
  '16.8 kg': '16,8 kg',
  'Modeling combo': 'Combo de modelado',
  'Wireless headphones': 'Auriculares inalámbricos',
  'Portable mini amp': 'Miniampli portátil',
  'Solid-state combo': 'Combo de estado sólido',
  'Battery-powered mini': 'Mini de pilas',
  'Wireless processor': 'Procesador inalámbrico',
  'Smart desktop amp': 'Ampli inteligente de escritorio',
  'Wireless desktop amp': 'Ampli de escritorio inalámbrico',
  'Analog combo': 'Combo analógico',
  'None (headphones only)': 'Ninguno (solo auriculares)',
  'Adaptive digital mixer + interface': 'Mesa digital adaptativa + interfaz',
  'Adirondack spruce': 'Abeto Adirondack',
  'Sitka spruce (VTS)': 'Abeto Sitka (VTS)',
  'Sitka spruce': 'Abeto Sitka',
  'Alder': 'Aliso',
  '1 neodymium humbucker': '1 humbucker de neodimio',
  'Vintage \u201970s Split-Coil': 'Split-Coil vintage de los 70',
  'MFD humbucker': 'Humbucker MFD',
  '2x Wide Range humbuckers': '2x humbuckers Wide Range',
  'Fender alnico split-coil': 'Split-coil Alnico de Fender',
  'Sidewinder humbucker': 'Humbucker Sidewinder',
  '1 Powersound humbucker': '1 humbucker Powersound',
  'Diamond QPA split-coil': 'Split-coil Diamond QPA',
  '1x P-Blade split': '1x P-Blade dividida',
  '30.5" (775 mm)': '30,5" (775 mm)',
  'Alder (roasted pine select)': 'Aliso (pino tostado seleccionado)',
  'Algorithmic Reverb': 'Reverb algorítmica',
  'All-analog solid-state': 'Todo analógico de estado sólido',
  'All-in-one keypad with LCD keys': 'Panel todo en uno con teclas LCD',
  'All-in-one production console': 'Consola de producción todo en uno',
  'Amp & effects modeling': 'Modelado de amplis y efectos',
  'Amp modeler + FX': 'Modelador de amplis + FX',
  'Amp modeler / capture': 'Modelador de amplis / captura',
  'Analog Class-D': 'Clase-D analógica',
  'Analog delay (BBD)': 'Delay analógico (BBD)',
  'Analog drum machine': 'Caja de ritmos analógica',
  'Analog synth': 'Sinte analógico',
  'Analog synth (mono)': 'Sinte analógico (mono)',
  'Analog synth (12-voice)': 'Sinte analógico (12 voces)',
  'Ash top over poplar': 'Tapa de fresno sobre chopo',
  'Ash, spalted maple top': 'Fresno, tapa de arce veteado',
  'Audio repair suite': 'Suite de reparación de audio',
  'Bar workstation': 'Estación de producción compacta',
  'Bass combo': 'Combo de bajo',
  'Basswood': 'Tilo',
  'Battery powered': 'Con batería',
  'Battery (5h)': 'Batería (5 h)',
  'Boom mic stand': 'Soporte de micro con brazo',
  'Buffered': 'Con buffer',
  'Buffered (trails)': 'Con buffer (trails)',
  'Buffered / true bypass': 'Buffer / true bypass',
  'Buffered bypass': 'Bypass con buffer',
  'Built-in': 'Integrado',
  'Built-in mic, TRS, USB-C': 'Micro integrado, TRS, USB-C',
  'Built-in Li-ion, 3-4 hours': 'Li-ion integrada, 3–4 h',
  'Built-in Li-ion, up to 8 hours': 'Li-ion integrada, hasta 8 h',
  'Bundle (Kontakt-based)': 'Bundle (basado en Kontakt)',
  'Bus-powered USB-C interface': 'Interfaz USB-C alimentada por bus',
  'Buss compressor': 'Compresor de bus',
  'Carbon fiber': 'Fibra de carbono',
  'Cardioid': 'Cardioide',
  'Ceramic P + J': 'Pastillas P + J cerámicas',
  'Chambered American basswood': 'Tilo americano con cámaras',
  'Chambered mahogany': 'Caoba con cámaras',
  'Channel Strip Vintage (Británico)': 'Canal vintage (británico)',
  'Clipper / limiter': 'Clipper / limitador',
  'Closed-back': 'Cerrado',
  'Compact XLR mic interface': 'Interfaz compacta para micro XLR',
  'Compact drum machine': 'Caja de ritmos compacta',
  'Compressor': 'Compresor',
  'Compressor plug-in': 'Plugin de compresión',
  'Condenser': 'Condensador',
  'Console emulation channel strip': 'Canal con emulación de consola',
  'Content-aware limiter': 'Limitador adaptativo al contenido',
  'Controller with LCD keys & dials': 'Controlador con teclas LCD y diales',
  'De-reverb processor': 'Procesador de de-reverb',
  'Delay + reverb combo': 'Combo delay + reverb',
  'Delay + reverb generator': 'Generador de delay + reverb',
  'Delay (23 models)': 'Delay (23 modelos)',
  'Delay / looper': 'Delay / looper',
  'Desktop isolation stands': 'Soportes de aislamiento de mesa',
  'Desktop modeling': 'Modelado de sobremesa',
  'Diamond Schecter humbuckers': 'Humbuckers Diamond de Schecter',
  'Digital channel strip': 'Canal digital',
  'Digital combo': 'Combo digital',
  'Digital delay': 'Delay digital',
  'Digital modeling combo': 'Combo con modelado digital',
  'Distortion': 'Distorsión',
  'Dreadnought cutaway': 'Dreadnought con cutaway',
  'Drum computer + sampler': 'Caja de ritmos + sampler',
  'Drum computer + synth': 'Caja de ritmos + sinte',
  'Dual-Engine Creative Delay': 'Delay creativo de doble motor',
  'Dynamic': 'Dinámico',
  'Dynamic/parametric EQ': 'EQ dinámico/paramétrico',
  'Dynamix P + J': 'Pastillas Dynamix P + J',
  'Emulation suite': 'Suite de emulación',
  'Ethernet (wired)': 'Ethernet (cableada)',
  'FM synthesis': 'Síntesis FM',
  'Factory FX (Raum, Phasis)': 'FX de fábrica (Raum, Phasis)',
  'Felt + concert grand': 'Fieltro + cola de concierto',
  'Fender alnico single-coils': 'Single-coils alnico de Fender',
  'Floor monitor stands': 'Soportes de monitores de suelo',
  'Full MPC premium FX suite': 'Suite completa de FX premium MPC',
  'Genelec SAM only': 'Solo Genelec SAM',
  'Generative MIDI sequencer': 'Secuenciador MIDI generativo',
  'Gold-plated XLR': 'XLR bañado en oro',
  'Grid FX, delay and reverb sends': 'FX de grid, envíos de delay y reverb',
  'Handheld tracker': 'Tracker de mano',
  'Headless multi-scale': 'Headless multiescala',
  'Headless solid-body': 'Headless de cuerpo sólido',
  'Headphone amp': 'Ampli de auriculares',
  'Hybrid acoustic grand': 'Piano acústico híbrido',
  'Hybrid channel strip': 'Canal híbrido',
  'Hybrid drum synth': 'Sinte de batería híbrido',
  'Hybrid paraphonic synth': 'Sinte parafónico híbrido',
  'Hypercardioid': 'Hipercardioide',
  'Immersive EQ': 'EQ inmersivo',
  'Intelligent EQ': 'EQ inteligente',
  'Interface + capture + control surface': 'Interfaz + captura + superficie de control',
  'Isolation pads': 'Almohadillas de aislamiento',
  'Laminated spruce': 'Abeto laminado',
  'Layered sapele': 'Sapele laminado',
  'Layered walnut': 'Nogal laminado',
  'License file': 'Archivo de licencia',
  'License key': 'Clave de licencia',
  'Lightweight ash': 'Fresno ligero',
  'Lo-Fi / Character Processor': 'Procesador Lo-Fi / de carácter',
  'Loop sequencer': 'Secuenciador de loops',
  'Low': 'Bajo',
  'Low-Moderate': 'Bajo-moderado',
  'Machine or iLok': 'Machine o iLok',
  'Mahogany': 'Caoba',
  'Mahogany + maple': 'Caoba con tapa de arce',
  'Maple': 'Arce',
  'Marshall amp suite': 'Suite de amplis Marshall',
  'Mastering suite': 'Suite de mastering',
  'Measurement mic': 'Micro de medición',
  'Micro-USB rechargeable': 'Recargable por Micro-USB',
  'Micro-scale solid-body': 'Cuerpo sólido a microescala',
  'Midfield monitor stands': 'Soportes de monitores midfield',
  'Mixing plugin suite': 'Suite de plugins de mezcla',
  'MIDI sampler and remixer': 'Sampler MIDI y remixer',
  'Modeling combo': 'Combo con modelado',
  'Modeling smart amp': 'Ampli inteligente con modelado',
  'Moderate': 'Moderado',
  'Moderate-High (28 modules)': 'Moderado-alto (28 módulos)',
  'Moderate-High (9 bands)': 'Moderado-alto (9 bandas)',
  'Modular delay workstation': 'Estación de delay modular',
  'Mono looper': 'Looper mono',
  'Mono/paraphonic': 'Mono/parafónico',
  'MPC FX rack insert chains': 'Cadenas de inserts FX MPC',
  'MPC sampler + plugins': 'Sampler MPC + plugins',
  'Multi-FX / amp modeler': 'Multi-FX / modelador de amplis',
  'Multi-FX bundle': 'Bundle multi-FX',
  'Multi-algorithm reverb': 'Reverb multialgoritmo',
  'Multi-effects': 'Multi-efectos',
  'Multi-effects / modeler': 'Multi-efectos / modelador',
  'Multi-pattern': 'Multipatrón',
  'Multi-track looper': 'Looper multipista',
  'Multiband Distortion': 'Distorsión multibanda',
  'Music theory workstation': 'Estación de teoría musical',
  'Neodymium pickup': 'Pastilla de neodimio',
  'None (wireless)': 'Ninguno (inalámbrico)',
  'North American alder': 'Aliso norteamericano',
  'Open-back': 'Abierto',
  'Open-back planar': 'Planar abierto',
  'Oregon pine': 'Pino de Oregón',
  'P + J passive': 'P + J pasivas',
  'Passive': 'Pasivo',
  'Passive + switchable active EQ': 'Pasivo + EQ activo conmutable',
  'Passive / active switchable': 'Pasivo / activo conmutable',
  'Passive split-coil': 'Split-coil pasiva',
  'Passive stereo transformer': 'Transformador estéreo pasivo',
  'Passive transformer': 'Transformador pasivo',
  'Passive transformer (DI/LI modes)': 'Transformador pasivo (modos DI/LI)',
  'Pine': 'Pino',
  'Pitch correction': 'Corrección de afinación',
  'Pitch correction & editing': 'Corrección y edición de afinación',
  'Pocket groovebox': 'Groovebox de bolsillo',
  'Pocket sampler': 'Sampler de bolsillo',
  'Podcast console + recorder': 'Consola de podcast + grabadora',
  'Polyphonic pitch mapper': 'Mapeador de tono polifónico',
  'Polyphonic subtractive synth': 'Sinte sustractivo polifónico',
  'Pop filter': 'Antipop',
  'Poplar': 'Álamo',
  'Poplar / soft maple': 'Álamo / arce blando',
  'Production console + interface': 'Consola de producción + interfaz',
  'Pure analog + Color drive': 'Analógico puro + drive Color',
  'Quad-star shielded': 'Blindaje quad-star',
  'Reference & metering tool': 'Herramienta de referencia y medición',
  'Reverb (Spring/Plate/Hall)': 'Reverb (muelle/placa/sala)',
  'Rhythm performer': 'Caja de ritmos para directos',
  'Rhythmic Modulation Suite': 'Suite de modulación rítmica',
  'Ribbon': 'Cinta',
  'Roasted poplar': 'Álamo tostado',
  'Room calibration kit': 'Kit de calibración de sala',
  'Room correction software': 'Software de corrección de sala',
  'Rosewood': 'Palo rosa',
  'Sampled Model D grand': 'Cola Model D muestreada',
  'Sampled grand/upright/EP': 'Cola/vertical/EP muestreados',
  'Sampler platform': 'Plataforma de sampler',
  'Sampling': 'Muestreo',
  'Select alder': 'Aliso seleccionado',
  'Semi-modular softsynth': 'Softsynth semimodular',
  'Semi-open': 'Semiabierto',
  'Serial (Product Portal)': 'Serie (Product Portal)',
  'Short-scale ceramic single-coil': 'Single-coil cerámicas de escala corta',
  'Short-scale single-cut': 'Single-cut de escala corta',
  'Short-scale solid-body': 'Cuerpo sólido de escala corta',
  'Single-amp valve simulator': 'Simulador de válvulas de un ampli',
  'Sinker redwood': 'Secuoya roja sumergida',
  'Sitka spruce': 'Abeto Sitka',
  'Smart modeling combo': 'Combo con modelado inteligente',
  'Solid A+ Sitka spruce': 'Abeto Sitka macizo A+',
  'Solid Sitka spruce': 'Abeto Sitka macizo',
  'Solid alder': 'Aliso macizo',
  'Solid cedar': 'Cedro macizo',
  'Solid mahogany': 'Caoba maciza',
  'Solid okoume': 'Okume macizo',
  'Solid spruce': 'Abeto macizo',
  'Solid-body short-scale': 'Cuerpo sólido de escala corta',
  'Solid-state': 'Estado sólido',
  'Solid-state Class-D': 'Clase-D de estado sólido',
  'Solid-state analog combo': 'Combo analógico de estado sólido',
  'Solid-state combo': 'Combo de estado sólido',
  'Solid-state modeling': 'Modelado de estado sólido',
  'Spectral compressor': 'Compresor espectral',
  'Split P + J bridge': 'Split P + J en el puente',
  'Spruce': 'Abeto',
  'Stagebox mixer': 'Mesa stagebox',
  'Stainless steel': 'Acero inoxidable',
  'Standalone sampler/sequencer': 'Sampler/secuenciador independiente',
  'Steel': 'Acero',
  'Step-Sequenced Multi-FX': 'Multi-FX por secuenciador de pasos',
  'Stereo looper': 'Looper estéreo',
  'Stereo samples + machines': 'Muestras estéreo + máquinas',
  'Streaming + video capture interface': 'Interfaz de streaming + captura de vídeo',
  'Streaming mixer + HDMI capture': 'Mixer de streaming + captura HDMI',
  'Studio room emulation': 'Emulación de sala de estudio',
  'Studio to pro features, notation': 'Funciones de la gama pro y notación',
  'Supercardioid': 'Supercardioide',
  'Swamp ash': 'Swamp ash',
  'Three angle positions': 'Tres posiciones de ángulo',
  'Time-Stretch / Pitch Effect': 'Efecto de time-stretch / tono',
  'Torrefied spruce': 'Abeto tostado',
  'Transparent': 'Transparente',
  'Travel solid-body': 'Cuerpo sólido de viaje',
  'True / buffered selectable': 'True / buffer conmutable',
  'True / enhanced switchable': 'True / enhanced conmutable',
  'True-peak limiter': 'Limitador true-peak',
  'Tube channel strip': 'Canal de válvulas',
  'Twin-layer mesh': 'Malla de doble capa',
  'UAD DSP hardware required': 'Requiere hardware DSP UAD',
  'USB (Windows only)': 'USB (solo Windows)',
  'USB interface': 'Interfaz USB',
  'USB interface + stand mount': 'Interfaz USB + soporte de mesa',
  'USB powered': 'Alimentado por USB',
  'USB stereo + XLR outs': 'USB estéreo + salidas XLR',
  'USB, Wi-Fi, app control': 'USB, Wi-Fi, control por app',
  'USB 14-in/12-out': 'USB 14 entradas/12 salidas',
  'USB 32-track (SQ-Drive)': 'USB 32 pistas (SQ-Drive)',
  'USB, MIDI Out, 3 pedal inputs': 'USB, salida MIDI, 3 entradas de pedal',
  'USB-C 12-in/10-out': 'USB-C 12 entradas/10 salidas',
  'USB-C 16-in/16-out': 'USB-C 16 entradas/16 salidas',
  'USB-C host, XLR in, 3.5mm out': 'USB-C host, entrada XLR, salida 3.5mm',
  'USB-C, MIDI In/Out, 4 pedal inputs': 'USB-C, MIDI in/out, 4 entradas de pedal',
  'USB-C interface with HDMI capture': 'Interfaz USB-C con captura HDMI',
  'USB-C plus USB-A hub': 'USB-C con hub USB-A',
  'Under-saddle piezo': 'Piezo bajo la selleta',
  'Virtual analog': 'Analógico virtual',
  'Vocal alignment plugin': 'Plugin de alineación vocal',
  'Vocal doubler': 'Doblador vocal',
  'Vocal production bundle': 'Bundle de producción vocal',
  'Vocal production suite': 'Suite de producción vocal',
  'Vocal tuning': 'Corrección vocal',
  'Wavetable synthesizer': 'Sinte wavetable',
  'Wavetable workstation': 'Estación wavetable',
  'Wired IEM (single dynamic)': 'IEM con cable (un dinámico)',
  'Wired reference IEM (quad-BA)': 'IEM de referencia con cable (4 BA)',
  'Wireless': 'Inalámbrico',
  'Wireless headphone amp': 'Ampli de auriculares inalámbrico',
  'Wireless modeling headphone amp': 'Ampli de auriculares con modelado inalámbrico',
  'XLR mic cable': 'Cable de micro XLR',
  'Yes — hardware buses': 'Sí — buses por hardware',
  'Yes — hardware dual-bus': 'Sí — bus dual por hardware',
  '1 XLR with phantom': '1 XLR con phantom',
  '1/4" TRS in (stereo sum), XLR out': 'TRS 1/4" in (suma estéreo), XLR out',
  '10 (4 mic)': '10 (4 micros)',
  '10 analog voices': '10 voces analógicas',
  '10 voices': '10 voces',
  '10-in / 6-out': '10 entradas / 6 salidas',
  '1000W dynamic': '1000W dinámico',
  '1020W dynamic': '1020W dinámico',
  '108 effects': '108 efectos',
  '1100W dynamic': '1100W dinámico',
  '12 (7 mic)': '12 (7 micros)',
  '12 (8 mic)': '12 (8 micros)',
  '12 haptic keys + dials': '12 teclas hápticas + diales',
  '12 voices': '12 voces',
  '16 in / 20 out': '16 entradas / 20 salidas',
  '16 line, 10 mic': '16 línea, 10 micros',
  '16-input, 2-bus': '16 entradas, 2 buses',
  '167 dB dynamic range': '167 dB de rango dinámico',
  '18" with 4" voice coil': '18" con bobina de voz de 4"',
  '18-in / 20-out (+ ADAT)': '18 entradas / 20 salidas (+ ADAT)',
  '1x 9V battery': '1 pila 9V',
  '1x ceramic humbucker': '1 humbucker cerámica',
  '2 Hi-Z + 2 mic pres': '2 Hi-Z + 2 previos de micro',
  '2-in / 2-out': '2 entradas / 2 salidas',
  '2-in / 4-out': '2 entradas / 4 salidas',
  '4-in / 4-out analog (12x12 with ADAT)': '4 entradas / 4 salidas analógicas (12x12 con ADAT)',
  '2 preamps, up to +65 dB (76 dB range)': '2 previos, hasta +65 dB (rango de 76 dB)',
  '4x4 analog in/out (12x12 ADAT)': '4x4 anal\u00f3gicas (12x12 ADAT)',
  '2x6 analog in/out (10x6 ADAT)': '2x6 anal\u00f3gicas (10x6 ADAT)',
  '1 Hi-Z + 2 mic preamps': '1 Hi-Z + 2 previos micro',
  '2 preamps (+55 dB)': '2 previos (+55 dB)',
  '2 preamps (+75 dB)': '2 previos (+75 dB)',
  '2 preamps (+60 dB)': '2 previos (+60 dB)',
  '2 preamps (+69 dB)': '2 previos (+69 dB)',
  '2 preamps (+64 dB)': '2 previos (+64 dB)',
  '2 Unison preamps (+65 dB)': '2 previos Unison (+65 dB)',
  '2 preamps (+65 dB)': '2 previos (+65 dB)',
  '2x4 analog in/out (10x4 ADAT)': '2x4 anal\u00f3gicas (10x4 ADAT)',
  '2x2 analog in/out': '2x2 anal\u00f3gicas',
  '2 preamps (58 dB)': '2 previos (58 dB)',
  '2 preamps (60 dB)': '2 previos (60 dB)',
  '2-in / 4-out (+ ADAT)': '2 entradas / 4 salidas (+ ADAT)',
  '2-in / 5-out': '2 entradas / 5 salidas',
  '200W RMS (pair)': '200W RMS (par)',
  '240W peak (pair)': '240W pico (par)',
  '24 channels (up to 48)': '24 canales (hasta 48)',
  '25 keys (capacitive, poly-AT)': '25 teclas (capacitivas, poly-AT)',
  '25 mini keys': '25 mini teclas',
  '2x M3 ceramic humbuckers': '2 humbuckers cerámicas M3',
  '2x PowerSpan humbuckers': '2 humbuckers PowerSpan',
  '2x ceramic single-coil J': '2 single-coils cerámicas J',
  '30 days': '30 días',
  '32 channels (16 XLR + 16 Combo)': '32 canales (16 XLR + 16 Combo)',
  '32 channels (up to 40)': '32 canales (hasta 40)',
  '33-35 in multiscale (G33-B35)': 'Multiescala de 33–35 in (G33-B35)',
  '34-37 in multiscale (G34-B37)': 'Multiescala de 34–37 in (G34-B37)',
  '36 LCD keys + dials + touch strip': '36 teclas LCD + diales + touch strip',
  '37 keys': '37 teclas',
  '37 semi-weighted with aftertouch': '37 semipestadas con aftertouch',
  '4 customizable SMART pads': '4 SMART pads personalizables',
  '4 hybrid voices': '4 voces híbridas',
  '4 voices': '4 voces',
  '4 voices (paraphonic)': '4 voces (parafónicas)',
  '4-in / 4-out (12 total)': '4 entradas / 4 salidas (12 en total)',
  '40+ engines, 1,800+ presets': '40+ motores, 1.800+ presets',
  '41 multi-FX + 17 input FX': '41 multi-FX + 17 FX de entrada',
  '420+ tone models': '420+ modelos de tono',
  '44 keys (semi-weighted)': '44 teclas (semipestadas)',
  '45 modeled instruments suite': 'Suite de 45 instrumentos modelados',
  '45mm (Stellar dynamic)': '45mm (dinámico Stellar)',
  '45mm (Tesla dynamic)': '45mm (dinámico Tesla)',
  '49 keys': '49 teclas',
  '49 keys (PolyTouch)': '49 teclas (PolyTouch)',
  '49 keys (semi-weighted)': '49 teclas (semipestadas)',
  '49 semi-weighted': '49 semipestadas',
  '5 voices': '5 voces',
  '50mm headphone drivers': 'Drivers de 50mm',
  '6 faders + 8 SMART pads + touchscreen': '6 faders + 8 SMART pads + pantalla táctil',
  '6 master FX + 12 punch-in FX': '6 FX master + 12 FX punch-in',
  '6 programmable keys + Matrix pads': '6 teclas programables + pads Matrix',
  '6 voices': '6 voces',
  '60 days': '60 días',
  '60 mm faders + 6 sound pads': 'Faders de 60 mm + 6 pads de sonido',
  '61 keys': '61 teclas',
  '61 keys, velocity + AT': '61 teclas, velocity + AT',
  '61 semi-weighted + AT': '61 semipestadas + AT',
  '61 semi-weighted, poly aftertouch': '61 semipestadas, aftertouch poli',
  '61 waterfall semi-weighted': '61 semipestadas waterfall',
  '7 engines (SGX-2 to HD-1)': '7 motores (de SGX-2 a HD-1)',
  '7 hours on 4x AA': '7 horas con 4 pilas AA',
  '7 mm dynamic': '7 mm dinámico',
  '8 (ToneMatch presets)': '8 (presets ToneMatch)',
  '8 Bose with 48 V phantom': '8 Bose con phantom 48 V',
  '8 LCD keys + 4 dials + touch strip': '8 teclas LCD + 4 diales + touch strip',
  '8 voices': '8 voces',
  '8-band filtered delay': 'Delay filtrado de 8 bandas',
  '8-input digital mixer': 'Mixer digital de 8 entradas',
  '88 GEX weighted + poly AT': '88 GEX contrapesadas + poly AT',
  '88 fully-weighted hammer': '88 hammer totalmente contrapesadas',
  '90 days': '90 días',
  'AWM2 + organ, 363 voices': 'AWM2 + órgano, 363 voces',
  'Chorus (Juno-106 modeling)': 'Chorus (modelado Juno-106)',
  'Elastic audio, 512 tracks': 'Elastic audio, 512 pistas',
  'Faders + 8 lit sound pads': 'Faders + 8 pads de sonido iluminados',
  'H-1 ceramic humbucker': 'Humbucker cerámica H-1',
  'Spatial / Reverb (3 engines)': 'Espacial / Reverb (3 motores)',
  '25.5 in': '648 mm (25,5")',
  '24.75 in': '629 mm (24,75")',
  'Dynamic / Lavalier': 'Dinámico / Solapa',
  'Cardioid / Omnidirectional': 'Cardioide / Omnidireccional',
  'Analog UHF': 'Analógico UHF',
  'Cardioid / Omni': 'Cardioide / Omni',
  '1 ceramic single-coil': '1 single-coil cerámica',
  'Active (Phat II)': 'Activo (Phat II)',
  'Supercardioid / Lobar': 'Supercardioide / Lobar',
  '25.4 in': '645 mm',
  '23.5 in': '597 mm',
  '25 in': '635 mm',
  '25 9/16 in': '650 mm (25 9/16")',
  '25.3 in': '643 mm (25,3")',
  '25.6 in': '650 mm (25,6")',
  '23 in': '584 mm (23")',
  '34 in': '864 mm',
  'macOS & Windows': 'macOS y Windows',
  'Fixed 38-inch': 'Altura fija de 38 pulgadas',
  '12 analog': '12 analógicos',
  '12 (8 digital + 4 analog)': '12 (8 digitales + 4 analógicas)',
  '6xAA batteries': '6 pilas AA',
  'Figure-8': 'Figura de 8',
  '3 patterns': '3 patrones',
  '9 patterns': '9 patrones',
  '4 patterns': '4 patrones',
  'Groovebox (8-track)': 'Groovebox (8 pistas)',
  '88 triple-sensor hammer + AT': '88 hammer triple sensor + AT',
  'Piano + Organ + Wave 2 Synth': 'Piano + órgano + Wave 2 Synth',
  '61 synth-action': '61 acción de sinte',
  '61 touch-sensitive': '61 sensibles al tacto',
  '2, +69 dB gain': '2, +69 dB de ganancia',
  '2, 64 dB gain': '2, 64 dB de ganancia',
  '2, 58 dB gain': '2, 58 dB de ganancia',
  '2, 60 dB gain': '2, 60 dB de ganancia',
  '2, 55 dB gain': '2, 55 dB de ganancia',
  '2 EVO, 58 dB gain': '2 EVO, 58 dB de ganancia',
  '2× Console': '2× consola',
  '90W bass + 90W treble': '90W graves + 90W agudos',
  '14 plug-ins': '14 plugins',
  '11 parts + trigger': '11 partes + trigger',
  '8 motorized, 100mm': '8 motorizados, 100mm',
  '9 motorized, 100mm': '9 motorizados, 100mm',
  '9 motorized': '9 motorizados',
  '8 motorized': '8 motorizados',
  '1 motorized': '1 motorizado',
  'Tube (2x EL84)': 'Válvulas (2x EL84)',
  'Tube (4x EL84)': 'Válvulas (4x EL84)',
  'Tube (2x EL34)': 'Válvulas (2x EL34)',
  '250W (500W w/ ext. cab)': '250W (500W con caja ext.)',
  '350W (500W w/ ext. cab)': '350W (500W con caja ext.)',
  '300W (500W w/ ext cab)': '300W (500W con caja ext.)',
  '75° axisymmetric': '75° axisimétrico',
  '127 dB peak': '127 dB pico',
  '134 dB peak': '134 dB pico',
  '129 dB peak': '129 dB pico',
  '131 dB peak': '131 dB pico',
  '132 dB peak': '132 dB pico',
  '125 dB peak': '125 dB pico',
  '117.2 dB (peak)': '117.2 dB (pico)',
  '2000W (peak)': '2000W (pico)',
  '800W (peak)': '800W (pico)',
  '1300W (peak)': '1300W (pico)',
  '1200W (peak)': '1200W (pico)',
  '1000W (peak)': '1000W (pico)',
  '2500W (peak)': '2500W (pico)',
  '1500W (peak)': '1500W (pico)',
  '400W (peak)': '400W (pico)',
  '1400W (peak)': '1400W (pico)',
  '1100W (peak)': '1100W (pico)',
  '1600W (peak)': '1600W (pico)',
  '2500W peak': '2500W pico',
  '1000W Class-D': '1000W Clase D',
  '160W Class-D': '160W Clase D',
  '130W Class-D': '130W Clase D',
  '700W Class-D': '700W Clase D',
  '400W Class-D': '400W Clase D',
  '1200W Class-D': '1200W Clase D',
  '2100W peak Class-D': '2100W pico Clase D',
  '3600W peak Class-D': '3600W pico Clase D',
  '80W Class D': '80W Clase D',
  '130W Class D': '130W Clase D',
  '70W Class-D (50W + 20W)': '70W Clase D (50W + 20W)',
  '100W Class-D (50W + 50W)': '100W Clase D (50W + 50W)',
  '64 W (2x32 W, Class D)': '64 W (2x32 W, Clase D)',
  '50 W (2x25 W, Class AB)': '50 W (2x25 W, Clase AB)',
  '50 W (2×25 W bi-amp)': '50 W (2×25 W biamp)',
  '600W class G': '600W clase G',
  '300W Class AB': '300W Clase AB',
  '2000W peak / 1000W RMS': '2000W pico / 1000W RMS',
  '2500W peak / 1250W RMS': '2500W pico / 1250W RMS',
  '250W cont. / 1000W peak': '250W cont. / 1000W pico',
  '175W cont. / 700W peak': '175W cont. / 700W pico',
  '300W cont. / 1,200W peak': '300W cont. / 1.200W pico',
  '120W cont. / 150W peak (90W + 30W)': '120W cont. / 150W pico (90W + 30W)',
  '113 dB cont. / 119 dB peak': '113 dB cont. / 119 dB pico',
  '60W RMS (110W peak)': '60W RMS (110W pico)',
  '120 dB (peak at 1m)': '120 dB (pico a 1m)',
  '106 dB (peak at 40 Hz)': '106 dB (pico a 40 Hz)',
  '190W RMS Total': '190W RMS total',
  '50W RMS per speaker': '50W RMS por altavoz',
  '9-ply mahogany/walnut': 'caoba/nogal de 9 capas',
  '4 panels': '4 paneles',
  '106 mm planar': 'planar de 106 mm',
  '90 mm planar': 'planar de 90 mm',
  '2x 7" woofers': '2 woofers de 7"',
  '11" sub + 5" mid': '11" sub + 5" medios',
  'Active (2-band EQ)': 'Activo (EQ de 2 bandas)',
  'Active (3-band EQ)': 'Activo (EQ de 3 bandas)',
  'Active (48V phantom)': 'Activo (48V phantom)',
  'Active/Passive (S-1 switch)': 'Activo/Pasivo (interruptor S-1)',
  '18V active preamp': 'Previo activo de 18V',
  'Active preamp/DI, 9V or DC': 'Previo activo/DI, 9V o DC',
  'Active preamp, 9V or phantom': 'Previo activo, 9V o phantom',
  '8 GB RAM / 128 GB storage': '8 GB RAM / 128 GB de almacenamiento',
  '4 GB RAM / 64 GB storage': '4 GB RAM / 64 GB de almacenamiento',
  '32 plugin + 16 audio': '32 plugins + 16 audio',
  '60 FX types across 4 processors': '60 tipos de FX en 4 procesadores',
  '200+ HX amps': '200+ amplis HX',
  '300+ Helix amps, cabs': '300+ amplis y cajas Helix',
  '52 amps, 15 cabs': '52 amplis, 15 cajas',
  '4-tool restoration suite': 'Suite de restauración de 4 herramientas',
  'Mastering bundle, 4 plugins': 'Bundle de mastering, 4 plugins',
  '13-module vocal suite': 'Suite vocal de 13 módulos',
  'Under 4 lb': 'Menos de 4 lb',
  'High (4 bands + spectral)': 'Alto (4 bandas + espectral)',
  'High (3 engines)': 'Alto (3 motores)',
  '1 multifunction dial + tap-to-mute': '1 dial multifunción + tap-to-mute',
  'Nine 100mm faders + 10.1in touchscreen': '9 faders de 100mm + pantalla táctil de 10.1in',
  '6 × 60mm channel faders': '6 faders de canal de 60mm',
  '4-channel USB streaming mixer': 'Mixer de streaming USB de 4 canales',
  '4 faders + cough/censor buttons': '4 faders + botones de silencio/censura',
  '8-channel livestreaming mixer': 'Mixer de livestreaming de 8 canales',
  'USB 8in/14out, smartphone, AUX': 'USB 8 entradas/14 salidas, smartphone, AUX',
  '4 XLR (70dB) + TRRS phone in': '4 XLR (70dB) + entrada de teléfono TRRS',
  'Bluetooth app control + 10×2 USB': 'Control por app Bluetooth + 10×2 USB',
  '8x console, 75dB': '8x consola, 75dB',
  '12x discrete, 75dB': '12x discretos, 75dB',
  '130 dB, AFC clock': '130 dB, reloj AFC',
  '4 URX pres, 78dB': '4 previos URX, 78dB',
  'Yes — Multi-Stream ×3': 'Sí — Multi-Stream ×3',
  '2x vintage single coils': '2 single-coils vintage',
  '2-3 FD-3N neodymium': '2-3 FD-3N de neodimio',
  '2x Dynamix H (passive)': '2x Dynamix H (pasivas)',
  '2 Revolution preamps': '2 previos Revolution',
  '8, MIDAS-designed': '8, diseño MIDAS',
  '15 mix buses': '15 buses de mezcla',
  '26 mix buses': '26 buses de mezcla',
  '44-bus architecture': 'arquitectura de 44 buses',
  '24 (20 preamps)': '24 (20 previos)',
  '18 (16 preamps)': '18 (16 previos)',
  '32 (16 preamps)': '32 (16 previos)',
  '22 (16 preamps)': '22 (16 previos)',
  '48 (24 preamps)': '48 (24 previos)',
  '16 (12 preamps)': '16 (12 previos)',
  '12 mix + 4 subgroups': '12 mix + 4 subgrupos',
  '4U rack digital': 'Rack digital 4U',
  '3U rack digital': 'Rack digital 3U',
  '1U rack digital': 'Rack digital 1U',
  '2U rack digital': 'Rack digital 2U',
  '6 drum + 1 bass': '6 de batería + 1 de bajo',
  '2 synth + 4 drum + 2 MIDI': '2 de sinte + 4 de batería + 2 MIDI',
  '128 MB internal (999 slots)': '128 MB internos (999 slots)',
  '16 GB internal + SD card': '16 GB internos + tarjeta SD',
  '8GB internal + microSD': '8GB internos + microSD',
  '285 s mono total (140 s stereo)': '285 s mono total (140 s estéreo)',
  '228 s per pack + microSD': '228 s por pack + microSD',
  'AWM2 + FM + sampling': 'AWM2 + FM + muestreo',
  '12-bit sampling': 'muestreo de 12 bits',
  'Sampling + 5 synth engines': 'Muestreo + 5 motores de sinte',
  'Hybrid synthesis, 37 engines': 'Síntesis híbrida, 37 motores',
  'Granular engine, 20 MFX, Vinyl Sim': 'Motor granular, 20 MFX, Vinyl Sim',
  'VCM Organ + AWM2 + FM': 'VCM órgano + AWM2 + FM',
  'Organ 3 + Piano + new Synth': 'Órgano 3 + Piano + sinte nuevo',
  '2x10" Eminence + horn': '2x10" Eminence + trompeta',
  '918SG 18" ferrite': '918SG 18" de ferrita',
  '18" long-excursion': '18" de gran excursión',
  '18" woofer': 'woofer de 18"',
  '4" woofer': 'woofer de 4"',
  '5" cone': 'cono de 5"',
  '6.5" Flax cone': 'cono Flax de 6.5"',
  '5" Kevlar': 'Kevlar de 5"',
  '7" Kevlar': 'Kevlar de 7"',
  '5" polypropylene': 'polipropileno de 5"',
  '4.5" Black Kevlar': 'Kevlar negro de 4.5"',
  '3.5" aluminum': 'aluminio de 3.5"',
  '3.5" glass fibre': 'fibra de vidrio de 3.5"',
  '3.5" woven composite': 'compuesto tejido de 3.5"',
  '3.5" woven': 'tejido de 3.5"',
  '4.5" woven': 'tejido de 4.5"',
  '5.25" woven composite': 'compuesto tejido de 5.25"',
  '2x 8" aluminum': '2x aluminio de 8"',
  '40 mm Mylar/Titanium': 'Mylar/titanio de 40 mm',
  '6.5" + 2 radiators': '6.5" + 2 radiadores pasivos',
  'Dual 6.5" composite W cone woofers': 'woofers dobles de 6.5" cono compuesto W',
  '2 x custom full-range': '2 full-range custom',
  '2x3.5" full-range stereo': '2x3.5" full-range estéreo',
  '4 balanced armature': '4 armaduras balanceadas',
  '20+ filter groups': '20+ grupos de filtros',
  '500+ headphone profiles': '500+ perfiles de auriculares',
  'USB 32-track': 'USB 32 pistas',
  'USB 34-track': 'USB 34 pistas',
  'Dual SD 32-track': 'SD dual de 32 pistas',
  '10 (12-track SD recorder)': '10 (grabadora SD de 12 pistas)',
  'Wi-Fi, Ethernet, USB 2-track': 'Wi-Fi, Ethernet, USB 2 pistas',
  'USB, 4 groups': 'USB, 4 grupos',
  '100W (22W tube sim)': '100W (sim de válvulas de 22W)',
  '≥113 dB short-term': '≥113 dB a corto plazo',
  '105 dB (half space)': '105 dB (medio espacio)',
  '109 dB (half space)': '109 dB (medio espacio)',
  '16 stereo/MIDI': '16 estéreo/MIDI',
  '48 total': '48 en total',
  '10 (4 mono + 3 stereo)': '10 (4 mono + 3 estéreo)',
  '16 (8 mono + 4 stereo)': '16 (8 mono + 4 estéreo)',
  'digital + analog filters': 'Filtros digitales + analógicos',
  'digital synth (wave morphing)': 'Sinte digital (wave morphing)',
  'digital synth + samples': 'Sinte digital + muestras',
  'iLok account': 'Cuenta iLok',
  '40 (16 local XLR)': '40 (16 XLR locales)',
  '1,350W total': '1.350W en total',
  'USB-C': 'USB-C',
  'VST2/VST3/AU/AAX': 'VST2/VST3/AU/AAX',
  'VST2/VST3/AU/AAX/CLAP': 'VST2/VST3/AU/AAX/CLAP',
  'SSS': 'SSS',
  'Omni': 'Omni',
  '2.4 GHz': '2.4 GHz',
  'Session View, Max for Live': 'Session View, Max for Live',
  'VST3/AU/AAX': 'VST3/AU/AAX',
  'HSS': 'HSS',
  '0 ms (analog)': '0 ms (analógico)',
  'VST/VST3/AU/AAX': 'VST/VST3/AU/AAX',
  '40 Hz–15 kHz': '40 Hz–15 kHz',
  'iLok': 'iLok',
  'Dreadnought': 'Dreadnought',
  '16 MIDAS': '16 MIDAS',
  'Overdrive': 'Overdrive',
  'Shotgun': 'Shotgun',
  '20 Hz–20 kHz': '20 Hz–20 kHz',
  '50 Hz–20 kHz': '50 Hz–20 kHz',
  'True bypass': 'True bypass',
  '49 Hz – 20 kHz (±3 dB)': '49 Hz – 20 kHz (±3 dB)',
  'USB': 'USB',
  'Thunderbolt 3': 'Thunderbolt 3',
  'USB-C (USB 2.0)': 'USB-C (USB 2.0)',
  '50 Hz–15 kHz': '50 Hz–15 kHz',
  'Digital': 'Digital',
  'USB 2.0': 'USB 2.0',
  '2x Fender alnico J': '2x Fender alnico J',
  'Wi-Fi, USB, 6 aux': 'Wi-Fi, USB, 6 aux',
  '40 Hz–18 kHz': '40 Hz–18 kHz',
  'USB/XLR': 'USB/XLR',
  '47 Hz – 20 kHz (±3 dB)': '47 Hz – 20 kHz (±3 dB)',
  'Grand Auditorium': 'Grand Auditorium',
  'PHA-4 Standard (escapement)': 'PHA-4 Standard (escapement)',
  '1/4" in + thru, XLR out': 'entrada de 1/4" + thru, salida XLR',
  '2 Unison': '2 Unison',
  '2x10" + 1" tweeter': '2x10" + tweeter de 1"',
  '16 MIDAS PRO': '16 MIDAS PRO',
  'AES50, USB, 16 out': 'AES50, USB, 16 salidas',
  '15 Hz – 20 kHz': '15 Hz – 20 kHz',
  '50 Hz–16 kHz': '50 Hz–16 kHz',
  '1x12" Jensen C-12N': '1x12" Jensen C-12N',
  '2x Player Alnico 5 J': '2x Player Alnico 5 J',
  'MCU/HUI': 'MCU/HUI',
  'MPC3 Pro FX pack, XYFX': 'Pack MPC3 Pro FX, XYFX',
  'USB-C, MIDI, WiFi, Bluetooth': 'USB-C, MIDI, WiFi, Bluetooth',
  'Meranti': 'Meranti',
  '20 Studer': '20 Studer',
  'Wi-Fi, Ethernet, USB multitrack': 'Wi-Fi, Ethernet, USB multipista',
  '4 D-PRE': '4 D-PRE',
  'USB 2x2': 'USB 2x2',
  '32x32 USB': '32x32 USB',
  '30 Hz–17 kHz': '30 Hz–17 kHz',
  '47 Hz – 21 kHz (±3 dB)': '47 Hz – 21 kHz (±3 dB)',
  '145W RMS (97W + 48W)': '145W RMS (97W + 48W)',
  '45 Hz – 36 kHz (±3 dB)': '45 Hz – 36 kHz (±3 dB)',
  'Lobar': 'Lobar',
  'AN-X + AWM2 + FM-X': 'AN-X + AWM2 + FM-X',
  'Player split coil P': 'Player split coil P',
  '1.35 lbs (612 g)': '1.35 libras (612 g)',
  'USB-C, SD, USB drive': 'USB-C, SD, memoria USB',
  '48 Hz – 20 kHz (±2 dB)': '48 Hz – 20 kHz (±2 dB)',
  'VST3/AU/AAX + ARA': 'VST3/AU/AAX + ARA',
  'Split P + J (Dynamix)': 'Split P + J (Dynamix)',
  '2x Marcus Revolution single-coil': '2x Marcus Revolution single-coil',
  '2x YGD humbuckers': '2x YGD humbuckers',
  'Nyatoh': 'Nyatoh',
  '16 aux + LR': '16 aux + LR',
  '1 x 10" Special Design': '1 x 10" Special Design',
  '16 mix + 6 matrix': '16 mix + 6 matriz',
  '16 D-PRE': '16 D-PRE',
  'USB 18x18, network': 'USB 18x18, red',
  'USB, AES50, 16 out': 'USB, AES50, 16 salidas',
  'GHC (Graded Hammer Compact)': 'GHC (Graded Hammer Compact)',
  'Nylon': 'Nylon',
  'USB-C, MIDI I/O, sync I/O': 'USB-C, E/S MIDI, E/S de sync',
  'USB, 2x dSnake, tablet': 'USB, 2x dSnake, tablet',
  '40 Hz – 35 kHz (±3 dB)': '40 Hz – 35 kHz (±3 dB)',
  '48 Hz – 20 kHz': '48 Hz – 20 kHz',
  'Delay': 'Delay',
  'Dual USB-C, BT, WiFi, microSD': 'Doble USB-C, BT, WiFi, microSD',
  '100 Hz–16 kHz': '100 Hz–16 kHz',
  'Groovebox': 'Groovebox',
  'Ultra II Noiseless P + J': 'Ultra II Noiseless P + J',
  '200 Hz – 4 kHz': '200 Hz – 4 kHz',
  '1.9 GHz': '1.9 GHz',
  '7" MLM': '7" MLM',
  '110W RMS (90W + 20W)': '110W RMS (90W + 20W)',
  '44 Hz – 41 kHz': '44 Hz – 41 kHz',
  '242W total': '242W en total',
  '47 Hz – 25 kHz': '47 Hz – 25 kHz',
  'Dual 8.6 x 4 in obround': 'Doble oblongo de 8.6 x 4 pulgadas',
  '38 Hz – 20 kHz (±1.5 dB)': '38 Hz – 20 kHz (±1.5 dB)',
  'Harmonic Spectral Processor': 'Harmonic Spectral Processor',
  '~3.6 kg (7.9 lbs)': '~3.6 kg (7.9 libras)',
  '~2.9 kg (6.4 lbs)': '~2.9 kg (6.4 libras)',
  'USB 64x64 + SD': 'USB 64x64 + SD',
  '16 XMAX-R': '16 XMAX-R',
  'USB 64x64, AVB, SD': 'USB 64x64, AVB, SD',
  'Okoume': 'Okoume',
  'Bartolini BH2': 'Bartolini BH2',
  '1x10" + tweeter': '1x10" + tweeter',
  '30W stereo': '30W estéreo',
  '2x ESP SB-4 humbuckers': '2x ESP SB-4 humbuckers',
  'YGD V5 P/J (Alnico V)': 'YGD V5 P/J (Alnico V)',
  '8 x Ultra-HDDA': '8 x Ultra-HDDA',
  '8 x HiVolt': '8 x HiVolt',
  'USB-C audio/MIDI, MIDI I/O, SD slot': 'USB-C audio/MIDI, E/S MIDI, ranura SD',
  '5 Hz – 48 kHz': '5 Hz – 48 kHz',
  '45 Hz–18 kHz': '45 Hz–18 kHz',
  'USB-C, MIDI Out': 'USB-C, salida MIDI',
  '10x D-PRE': '10x D-PRE',
  '45 Hz – 21 kHz (±3 dB)': '45 Hz – 21 kHz (±3 dB)',
  '74 Hz – 20 kHz (±2.5 dB)': '74 Hz – 20 kHz (±2.5 dB)',
  '57 Hz – 21 kHz (±3 dB)': '57 Hz – 21 kHz (±3 dB)',
  'Agathis': 'Agathis',
  'Native Access': 'Native Access',
  '50W RMS': '50W RMS',
  'USB-C audio/MIDI, MIDI I/O': 'USB-C audio/MIDI, E/S MIDI',
  'USB-C, MIDI In/Out/Thru, sync out': 'USB-C, MIDI In/Out/Thru, salida de sync',
  '2x12" Celestion G12M Greenback': '2x12" Celestion G12M Greenback',
  '60 Hz–18 kHz': '60 Hz–18 kHz',
  '1x12" Celestion V-Type': '1x12" Celestion V-Type',
  'USB-C, Ethernet': 'USB-C, Ethernet',
  'USB 3.0 + MADI': 'USB 3.0 + MADI',
  '30 Hz – 50 kHz (-20 dB)': '30 Hz – 50 kHz (-20 dB)',
  '50 Hz – 15 kHz': '50 Hz – 15 kHz',
  '6 XENYX': '6 XENYX',
  'Orchestra Model': 'Orchestra Model',
  '20 aux + LR': '20 aux + LR',
  '16 FlexMix + LR': '16 FlexMix + LR',
  'Diamond SuperRock MM + Diamond P': 'Diamond SuperRock MM + Diamond P',
  'YGD Custom V5 Alnico V PJ': 'YGD Custom V5 Alnico V PJ',
  'V-Mod II x2': 'V-Mod II x2',
  'Ultra II Noiseless Vintage J': 'Ultra II Noiseless Vintage J',
  'Concert': 'Concierto',
  'Modified 0': '0 modificado',
  '4 x GSPre': '4 x GSPre',
  'USB 4x4 24-bit/96kHz': 'USB 4x4 24-bit/96kHz',
  '7 Onyx': '7 Onyx',
  'USB 2x4 24-bit/192kHz': 'USB 2x4 24-bit/192kHz',
  '4 x SuperAnalogue (+72dB)': '4 x SuperAnalogue (+72dB)',
  '8 Ghost': '8 Ghost',
  '300W (500W w/ ext. cab)': '300W (500W con caja ext.)',
  '1x12" + tweeter': '1x12" + tweeter',
  '2x Bartolini BH2': '2x Bartolini BH2',
  '2x Marcus Pure-H humbuckers': '2x Marcus Pure-H humbuckers',
  '2x Steinberger humbuckers': '2x Steinberger humbuckers',
  'Alnico 5 split P + single J': 'Alnico 5 split P + single J',
  '2x single-coil': '2x single-coil',
  '1 x 8" Orange': '1 x 8" Orange',
  '24 mix + 8 matrix': '24 mix + 8 matriz',
  '12 mix + 8 matrix': '12 mix + 8 matriz',
  '16 FlexMixes + 4 FX': '16 FlexMixes + 4 FX',
  '12 Soundcraft': '12 Soundcraft',
  '24 Midas PRO': '24 Midas PRO',
  'USB 48x48, AES50, SD': 'USB 48x48, AES50, SD',
  'Smart Scaled Hammer Action': 'Smart Scaled Hammer Action',
  'GrandTouch-S (escapement)': 'GrandTouch-S (escapement)',
  'GHS (no escapement)': 'GHS (no escapement)',
  'GrandTouch-E (escapement)': 'GrandTouch-E (escapement)',
  'ACB 808/909/606 + TB-303': 'ACB 808/909/606 + TB-303',
  'Bluetooth, USB': 'Bluetooth, USB',
  'EVS-18L 18"': 'EVS-18L 18"',
  'Looper': 'Looper',
  'XLR': 'XLR',
  '100W (sub) + 2 x 20W': '100W (sub) + 2 x 20W',
  '54 Hz – 21 kHz (±3 dB)': '54 Hz – 21 kHz (±3 dB)',
  '40 Hz – 40 kHz': '40 Hz – 40 kHz',
  '42 Hz – 22 kHz (-10 dB)': '42 Hz – 22 kHz (-10 dB)',
  '36 Hz – 32 kHz (-10 dB)': '36 Hz – 32 kHz (-10 dB)',
  '55W RMS (35W + 20W)': '55W RMS (35W + 20W)',
  '54 Hz – 30 kHz (±3 dB)': '54 Hz – 30 kHz (±3 dB)',
  '47 Hz – 25 kHz (-6 dB)': '47 Hz – 25 kHz (-6 dB)',
  '45 Hz – 23.2 kHz (-6 dB)': '45 Hz – 23.2 kHz (-6 dB)',
  '45 Hz – 25 kHz': '45 Hz – 25 kHz',
  '54 Hz – 30 kHz (-10 dB)': '54 Hz – 30 kHz (-10 dB)',
  'VST/AU/AAX': 'VST/AU/AAX',
  'VST3/AU/AAX via Kontakt': 'VST3/AU/AAX vía Kontakt',
  '1x10" Voice of the World': '1x10" Voice of the World',
  'True bypass / trails': 'True bypass / trails',
  '4 GB RAM / 32 GB + 64 GB SD': '4 GB RAM / 32 GB + 64 GB SD',
  'USB-A/B, MIDI I/O, WiFi, Link': 'USB-A/B, E/S MIDI, WiFi, Link',
  'USB-A/B, MIDI, WiFi, Bluetooth': 'USB-A/B, MIDI, WiFi, Bluetooth',
  '16 GB RAM / 256 GB NVMe SSD': '16 GB RAM / 256 GB NVMe SSD',
  '2x USB-A, USB-B, 4x MIDI out': '2x USB-A, USB-B, 4x salidas MIDI',
  '88 PHA-50 hybrid wood': '88 PHA-50 hybrid wood',
  '21.7 kg (47 lbs 14 oz)': '21.7 kg (47 libras 14 onzas)',
  'V-Piano + SuperNATURAL': 'V-Piano + SuperNATURAL',
  '88 NW-GH3 wooden graded': '88 NW-GH3 wooden graded',
  '88 PHA-50 hybrid + channel AT': '88 PHA-50 hybrid + channel AT',
  'ZEN-Core + V-Piano + ACB': 'ZEN-Core + V-Piano + ACB',
  '88 RH3 hammer': '88 martillos RH3',
  '88 GHS graded hammer': '88 GHS con martillos graduados',
  'Wavetable + granular': 'Wavetable + granular',
  '2x ProBucker 760 humbuckers': '2x ProBucker 760 humbuckers',
  '2x Marcus Vintage-J Revolution': '2x Marcus Vintage-J Revolution',
  '2x G&L MFD humbuckers': '2x G&L MFD humbuckers',
  'USB 2.0 (Type-B)': 'USB 2.0 (Type-B)',
  '20 Hz – 20 kHz': '20 Hz – 20 kHz',
  'AA / USB': 'AA / USB',
  '1/4" in; XLR + 2x 1/4" outs': 'entrada de 1/4"; XLR + 2x salidas de 1/4"',
  '2x 1/4" in + thru, 2x XLR out': '2x entradas de 1/4" + thru, 2x salidas XLR',
  'V-Mod II split coil': 'V-Mod II split coil',
  'V-Mod III split coil': 'Split-coil V-Mod III',
  'Neodymium humbucker': 'Humbucker de neodimio',
  '18V preamp': 'Previo de 18 V',
  '18V 3-band': '3 bandas a 18 V',
  '37"-35" multiscale': '37"-35" multiescala',
  'Okoume/Ash': 'Okoume / Fresno',
  '3-band + bypass': '3 bandas + bypass',
  'Alder/Maple/Alder': 'Aliso / Arce / Aliso',
  'Passive VVT': 'Pasiva VVT',
  'Select hardwoods': 'Maderas seleccionadas',
  'T1 humbuckers': 'Pastillas T1',
  '2x V-Mod III J single coils': '2x singles V-Mod III J',
  '2x V-Mod II J single coils': '2x V-Mod II J single coils',
  'VST2/AU/AAX (no VST3/CLAP)': 'VST2/AU/AAX (no VST3/CLAP)',
  '200W (100W standalone)': '200W (100W autónomo)',
  '1x15" custom Lavoce': '1x15" Lavoce a medida',
  '1x12" Celestion': '1x12" Celestion',
  '2x10" + piezo tweeter': '2x10" + piezo tweeter',
  '1x12" Jensen Neo': '1x12" Jensen Neo',
  'Phaser': 'Phaser',
  '1/4" TRS in, XLR out': 'entrada TRS de 1/4", salida XLR',
  '1.8 lbs (816 g)': '1.8 libras (816 g)',
  'USB, Ethernet': 'USB, Ethernet',
  'EUCON': 'EUCON',
  'Mackie Control/HUI': 'Mackie Control/HUI',
  'MCU/HUI/Logic': 'MCU/HUI/Logic',
  'USB, MIDI': 'USB, MIDI',
  '6.5" Slatefiber': '6.5" Slatefiber',
  '40 Hz – 22 kHz (±3 dB)': '40 Hz – 22 kHz (±3 dB)',
  '24-bit/48 kHz': '24-bit/48 kHz',
  'Omni 20 Hz – 20 kHz': 'Omni 20 Hz – 20 kHz',
  'USB-C + OTG USB-C + USB-A hub': 'USB-C + OTG USB-C + USB-A hub',
  'A/D 136 dBA': 'A/D 136 dBA',
  '2× Neumann, 78 dB': '2× Neumann, 78 dB',
  'USB-C + AES67/RAVENNA': 'USB-C + AES67/RAVENNA',
  'USB-C + ADAT/AES': 'USB-C + ADAT/AES',
  '8× Unison': '8× Unison',
  'Thunderbolt/USB-C': 'Thunderbolt/USB-C',
  '32-bit/192kHz ESS': '32-bit/192kHz ESS',
  'Thunderbolt 3 + USB': 'Thunderbolt 3 + USB',
  '30 Hz – 40 kHz (±3 dB)': '30 Hz – 40 kHz (±3 dB)',
  'Dual USB-C, HDMI, XLR combo': 'Doble USB-C, HDMI, combo XLR',
  'Single USB-C, HDMI in, USB-C hub': 'USB-C único, entrada HDMI, hub USB-C',
  'USB, Bluetooth, TRRS call, SD': 'USB, Bluetooth, llamadas TRRS, SD',
  '160W RMS': '160W RMS',
  '400W Class D': '400W Clase D',
  'Standalone + VST3/AU/AAX': 'Autónomo + VST3/AU/AAX',
  '65 Hz – 20 kHz (-3 dB)': '65 Hz – 20 kHz (-3 dB)',
  '80 Hz – 20 kHz': '80 Hz – 20 kHz',
  '69 Hz – 22 kHz': '69 Hz – 22 kHz',
  '70 Hz – 20 kHz (-3 dB)': '70 Hz – 20 kHz (-3 dB)',
  '70 Hz – 20 kHz (±3 dB)': '70 Hz – 20 kHz (±3 dB)',
  '68 Hz – 20 kHz': '68 Hz – 20 kHz',
  'Sapelli': 'Sapelli',
};
function qfValueEs(v) {
  if (typeof v !== 'string') return v;
  const m = QF_ES_MAP[v.trim()];
  return m !== undefined ? m : v;
}

function normHead(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
const STOP_TOKENS = new Set(['audio','pro','live','series','edition','mk','the','and','vs','for','your','studio','best','what','which','with','from','how','why','es','el','la','los','las','para','una','un','mejor','del','de','y','o','a','en','que','como','cuando','donde','cual','son','se','su','this','that','are','is','do','does','should','buy','get','use','system','wireless','digital','microphone','mic','interface','monitor','monitors','guitar','bass','drums','piano','synth','pedal','pedals','speaker','speakers','mixer','mixers','headphones','keyboard','keyboards','amp','amps','preamp','console','software','usb','pair']);
function prodTokens(p) {
  const t = normHead((p.title || '') + ' ' + (p.brand || ''));
  return t.split(' ').filter(function (w) { return w.length > 2 && !STOP_TOKENS.has(w); });
}
function sectionTopicProduct(s, prods) {
  const head = normHead((s.heading_es || '') + ' ' + (s.heading || ''));
  let best = null, bestCount = 0;
  prods.forEach(function (p) {
    const toks = prodTokens(p);
    const count = topicScore(head, toks);
    if (count > bestCount) { best = p; bestCount = count; }
  });
  return bestCount > 0 ? best : (prods.length ? prods[0] : null);
}

function topicScore(head, toks) {
  var s = 0;
  toks.forEach(function (t) {
    if (head.indexOf(t) > -1) s += /[0-9]/.test(t) ? 3 : 1;
  });
  return s;
}

var TMG_STORE_NAMES = { amazon: 'Amazon', zzounds: 'zZounds', gear4music: 'Gear4Music', andertons: 'Andertons', musicstore: 'Music Store', reverb: 'Reverb', pluginboutique: 'Plugin Boutique', hollyland: 'Hollyland', official: 'Official Store' };
var TMG_CAT_NAMES = {
  microphones: ['Microphones', 'Micrófonos'], strings: ['Strings', 'Cuerdas'],
  keyboards: ['Keyboards', 'Teclados'], interfaces: ['Interfaces', 'Interfaces'],
  monitors: ['Monitors', 'Monitores'], headphones: ['Headphones', 'Auriculares'],
  'drum-machine': ['Drum Machines', 'Máquinas de batería'], guitars: ['Guitars', 'Guitarras'],
  basses: ['Basses', 'Bajos'], tres: ['Cuban Tres', 'Tres Cubano'],
  plugins: ['Plugins', 'Plugins'], accessories: ['Accessories', 'Accesorios'],
  amps: ['Amps', 'Amplificadores'], pedals: ['Pedales', 'Pedales'],
  live_sound: ['Live Sound', 'Sonido en vivo'], mixers: ['Mixers', 'Mezcladores'],
  daw: ['DAW', 'DAW'], streaming: ['Streaming & Creators', 'Streaming y creadores'],
  production: ['Top Gear', 'Top Gear']
};
// aboutName (JSON-LD "about") en español — fallback: valor EN tal cual
var TMG_ABOUT_ES = {
  'Acoustic Guitars for Beginners': 'Guitarras acústicas para principiantes',
  'Amp Modelers for Guitar': 'Modeladores de amplis para guitarra',
  'Audio Interfaces': 'Interfaces de audio',
  'Audio Plugins': 'Plugins de audio',
  'Bass Amplifiers': 'Amplificadores de bajo',
  'Bass Guitars Under $700': 'Bajos de menos de $700',
  'Basses': 'Bajos',
  'Beginner Bass Guitars': 'Bajos para principiantes',
  'Budget Bass Guitars': 'Bajos económicos',
  'Budget Microphones for Content Creators': 'Micrófonos económicos para creadores de contenido',
  'DAW Controllers': 'Controladores DAW',
  'Drum Machines': 'Máquinas de batería',
  'Electric Guitars 2026': 'Guitarras eléctricas',
  'Guitar Amplifiers': 'Amplificadores de guitarra',
  'Guitar Pedals': 'Pedales de guitarra',
  'Guitars': 'Guitarras',
  'Hardware Samplers for Beat Makers': 'Samplers de hardware para beatmakers',
  'Headphones': 'Auriculares',
  'Keyboards': 'Teclados',
  'Live Sound': 'Sonido en vivo',
  'Live Sound Equipment': 'Equipos de sonido en vivo',
  'Live Sound PA Speakers': 'Altavoces PA de sonido en vivo',
  'MIDI Keyboards': 'Teclados MIDI',
  'Microphones': 'Micrófonos',
  'Mixers': 'Mezcladores',
  'Monitor Setup & Room Calibration': 'Configuración de monitores y calibración de sala',
  'Parlor Acoustic Guitars': 'Guitarras acústicas parlor',
  'Shotgun & Video Microphones': 'Micrófonos shotgun y de vídeo',
  'Stage Keyboards': 'Teclados de escenario',
  'Streaming Audio Interfaces': 'Interfaces de audio para streaming',
  'Streaming Mixers & Controllers': 'Mezcladores y controladores para streaming',
  'Studio Accessories': 'Accesorios de estudio',
  'Studio Monitors': 'Monitores de estudio',
  'Studio Subwoofers': 'Subwoofers de estudio',
  'Top Gear': 'Equipo destacado',
  'Wireless In-Ear Monitoring': 'Monitoreo in-ear inalámbrico',
  'Wireless Intercom Systems': 'Sistemas de intercomunicación inalámbrica',
  'Wireless Lapel Mics': 'Micrófonos de solapa inalámbricos',
  'digital Audio Workstations': 'Estaciones de trabajo de audio digital'
};
function tmgCatCrumb(cat, isEs) {
  var e = TMG_CAT_NAMES[cat];
  // Categorias fuera del mapa (ej. starter-studio en 'misc', sin seccion propia):
  // migaja "Guias" que lleva a la home, vista de TODAS las guias (sin ?cat=).
  if (!e) return { name: isEs ? 'Guías' : 'Guides', url: (isEs ? '/es/' : '/') + '#guides' };
  var name = isEs ? e[1] : e[0];
  var url = (isEs ? '/es/' : '/') + '?cat=' + encodeURIComponent(cat || '') + '#guides';
  return { name: name, url: url };
}
function tmgPriceParts(priceStr) {
  if (!priceStr) return null;
  var num = parseFloat(String(priceStr).replace(/[,]/g, '').replace(/[^0-9.]/g, ''));
  if (!isFinite(num)) return null;
  return { price: num, priceCurrency: String(priceStr).indexOf('€') > -1 ? 'EUR' : String(priceStr).indexOf('£') > -1 ? 'GBP' : 'USD' };
}
// Multi-store offers for SEO: one Offer per store (with seller + real availability)
// plus an AggregateOffer (low/high/count) over the largest same-currency group.
function tmgOffers(p, fallbackUrl) {
  var cfg = (typeof TEST_SHOP_BTN !== 'undefined' ? TEST_SHOP_BTN[p.id] : null) || {};
  var pr = cfg.prices || {};
  var st = getResolvedStores(p);
  var oos = cfg.oos || [], na = cfg.na || [];
  var isHolly = !!st.hollyland;
  var offers = [];
  function pushOffer(storeKey, rawUrl, priceStr) {
    var url = storeKey === 'hollyland' ? wrapAffiliate('hollyland', rawUrl || '') : wrapAffiliate(storeKey, rawUrl || '');
    if (!url) return;
    var o = { "@type": "Offer", "availability": (oos.indexOf(storeKey) > -1 || na.indexOf(storeKey) > -1) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", "url": url };
    var pp = tmgPriceParts(priceStr);
    if (pp) { o.price = pp.price; o.priceCurrency = pp.priceCurrency; }
    if (TMG_STORE_NAMES[storeKey]) o.seller = { "@type": "Organization", "name": TMG_STORE_NAMES[storeKey] };
    offers.push(o);
  }
  if (isHolly) {
    var holly = hollyPickEntry(cfg, hollyDefaultRegion());
    pushOffer('hollyland', holly ? holly.u || '' : '', holly ? holly.p || '' : '');
  } else {
    ['amazon', 'zzounds', 'gear4music', 'andertons', 'musicstore', 'reverb', 'pluginboutique'].forEach(function(k) {
      if (k === 'amazon' && p.category === 'plugins') return;
      // Reverb es un marketplace: su Offer apunta a la busqueda, no a una ficha /p/
      var u = k === 'reverb' ? (st[k] || '') : ((cfg.urls && cfg.urls[k]) || st[k] || '');
      if (!u) return;
      pushOffer(k, u, pr[k] || '');
    });
  }
  // Google rejects Offers without price: only priced offers are emitted.
  // Products with no verified price get no offers key (valid, just no snippet).
  var priced = offers.filter(function(o) { return isFinite(o.price); });
  if (!priced.length) return null;
  if (priced.length >= 2) {
    var groups = {};
    priced.forEach(function(o) { (groups[o.priceCurrency] = groups[o.priceCurrency] || []).push(o); });
    var gkeys = Object.keys(groups).sort(function(a, b) {
      if (groups[b].length !== groups[a].length) return groups[b].length - groups[a].length;
      if (a === 'USD') return -1; if (b === 'USD') return 1; return 0;
    });
    var g = groups[gkeys[0]];
    var nums = g.map(function(o) { return o.price; });
    return [{ "@type": "AggregateOffer", "offerCount": g.length, "lowPrice": Math.min.apply(null, nums), "highPrice": Math.max.apply(null, nums), "priceCurrency": gkeys[0] }].concat(priced);
  }
  return priced[0];
}

function criticalCss() {
  return [
    '@font-face{font-family:Inter;src:url(/fonts/Inter.woff2) format("woff2");font-display:swap;font-weight:400 900;font-style:normal}',
    '*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}',
    ':root{--accent:#3b82f6;--accent-dark:#2563eb;--accent-light:#dbeafe;--accent-glow:rgba(59,130,246,0.2);--accent-glow-strong:rgba(59,130,246,0.35);--bg:#0d0d0d;--bg-secondary:#141414;--bg-card:#1a1a1a;--bg-card-hover:#222;--surface:#1e1e1e;--surface-light:#2a2a2a;--border:#2a2a2a;--border-light:#333;--text:#f0f0f0;--text-secondary:#a0a0a0;--text-muted:#909090;--white:#fff;--shadow-sm:0 1px 3px rgba(0,0,0,.3);--shadow:0 4px 12px rgba(0,0,0,.4);--shadow-md:0 8px 24px rgba(0,0,0,.5);--shadow-lg:0 16px 40px rgba(0,0,0,.5);--shadow-xl:0 24px 60px rgba(0,0,0,.6);--radius-sm:6px;--radius:10px;--radius-lg:14px;--radius-xl:18px;--transition:opacity .25s cubic-bezier(.4,0,.2,1),transform .25s cubic-bezier(.4,0,.2,1),filter .25s cubic-bezier(.4,0,.2,1)}',
    'html{scroll-behavior:smooth;background:#0d0d0d;margin:0!important;padding:0!important;scrollbar-width:thin;scrollbar-color:var(--accent) var(--surface)}',
    '::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:var(--surface)}::-webkit-scrollbar-thumb{background:var(--accent);border-radius:6px}::-webkit-scrollbar-thumb:hover{background:var(--accent-dark)}',
    'body{margin:0!important;padding:0!important;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--text);background:var(--bg);line-height:1.6;-webkit-font-smoothing:antialiased}',
    'a{text-decoration:none;color:inherit}',
    'img{max-width:100%;display:block}',
    '.skip-link{position:absolute;left:-9999px;top:0;z-index:9999;padding:8px 16px;background:var(--accent);color:#fff;font-size:14px;text-decoration:none;border-radius:0 0 6px 0}',
    '.skip-link:focus{left:0}',
    'header{background:#0d0d0d;border-bottom:1px solid var(--border);z-index:100;position:-webkit-sticky;position:sticky;top:0!important;margin:0!important;padding:0!important}',
    '.header-inner{max-width:100%;margin:0;padding:0 12px;display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}',
    '.header-left{display:flex;align-items:center;gap:24px;flex-shrink:0}',
    '.header-right{display:flex;align-items:center;gap:6px;flex-shrink:0}',
    '.header-social{display:flex;align-items:center;gap:2px}.header-social .header-social-link{font-size:15px;color:var(--text-secondary)}.header-social .header-social-link[title="YouTube"]{font-size:17px}.header-social .header-social-link .sb-icon{width:20px;height:20px;opacity:1;filter:brightness(0) invert(0.753)}.header-social .header-social-link .fiverr-icon{width:20px;height:20px;opacity:1;filter:brightness(0) invert(0.753)}',
    '.logo{font-size:20px;font-weight:900;color:var(--white);text-decoration:none;display:flex;align-items:center;gap:10px;letter-spacing:-.5px;white-space:nowrap}',
    '.logo-text{display:flex;flex-direction:column;line-height:1.2}',
    '.logo-icon{width:36px;height:36px;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}',
    '.header-tagline-bar{text-align:center;font-size:17px;font-weight:500;color:var(--text-muted);letter-spacing:.3px;padding:6px 16px}',
    '.logo span{color:var(--accent)}',
    'nav{display:flex;gap:4px;flex:1}',
    '.lang-switcher{display:flex;gap:3px;flex-shrink:0;margin-left:8px}',
    '.header-social-link{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;color:var(--text-muted);font-size:12px;text-decoration:none}.header-social-link .sb-icon{width:14px;height:14px;opacity:0.55;filter:brightness(0) invert(1);transition:opacity 0.2s,filter 0.2s}.header-social-link .fiverr-icon{width:16px;height:16px;opacity:0.55;filter:brightness(0) invert(1);transition:opacity 0.2s,filter 0.2s}',
'.lang-btn{display:flex;align-items:center;justify-content:center;padding:5px;border-radius:5px;border:1px solid var(--border);background:transparent;color:var(--text-muted);font-size:12px;font-weight:700;font-family:inherit;cursor:pointer;transition:opacity .25s cubic-bezier(.4,0,.2,1),transform .25s cubic-bezier(.4,0,.2,1),filter .25s cubic-bezier(.4,0,.2,1)}',
'.lang-btn:hover{border-color:var(--accent)}',
'.lang-btn.active{background:rgba(255,255,255,0.1);border-color:var(--white);color:var(--white)}',
'.lang-flag{display:block;border-radius:2px;flex-shrink:0}',
    '.nav-link{display:inline-flex;align-items:center;padding:8px 14px;border-radius:6px;color:var(--text-secondary);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;background:transparent;border:none;font-family:inherit;letter-spacing:.3px}',
    '.nav-link.active{color:var(--accent);background:rgba(59,130,246,.1)}',
    '.nav-dd{position:relative;display:inline-flex}.nav-dd-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:6px;color:var(--text-secondary);font-size:13px;font-weight:600;cursor:pointer;transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1),opacity 0.2s;white-space:nowrap;background:transparent;border:none;font-family:inherit;letter-spacing:.3px;-webkit-tap-highlight-color:transparent}.nav-dd-btn:hover{color:var(--accent)}.nav-dd-caret{display:inline-flex;width:12px;height:12px;color:currentColor;transition:transform 0.25s cubic-bezier(0.4,0,0.2,1);flex-shrink:0}.nav-dd.open .nav-dd-caret{transform:rotate(180deg)}.nav-dd-panel{position:absolute;top:calc(100% + 8px);left:14px;transform:translateY(-6px);min-width:160px;background:rgba(30,30,30,0.95);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow-md);padding:6px;opacity:0;visibility:hidden;pointer-events:none;transition:opacity 0.2s cubic-bezier(0.4,0,0.2,1),transform 0.2s cubic-bezier(0.4,0,0.2,1),visibility 0.2s;z-index:120}.nav-dd.open .nav-dd-panel{opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0)}.nav-dd-link{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:6px;color:var(--white);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap;transition:background 0.15s,color 0.15s}.nav-dd-link:hover{color:var(--accent)}.nav-dd-link-icon{width:18px;height:18px;flex-shrink:0;object-fit:contain}.nav-dd-mobile{display:none}.nav-dd-mobile .nav-dd-panel{left:14px;right:auto;transform:translateY(-6px)}.nav-dd-mobile.open .nav-dd-panel{transform:translateY(0)}',
    'body>*:not(header):not(.skip-link):not(.bg-hero):not(.crawl-guides):not(#cookie-banner):not(#toast){position:relative;z-index:2}',
    '.bg-hero{position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;background-image:url("../img/me-600.webp");background-size:cover;background-position:center;opacity:.12}',
'.hero{position:relative;z-index:2;overflow:hidden;padding:0 32px 60px;min-height:calc(100vh - 64px);box-shadow:inset 0 0 120px 60px rgba(0,0,0,.45)}',
'.hero-inner{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-width:960px;margin:0 auto;position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:calc(100vh - 64px)}',
    '.hero-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.25);color:var(--accent);padding:6px 16px;border-radius:50px;font-size:12px;font-weight:700;margin-bottom:16px;letter-spacing:.5px;text-transform:uppercase}',
    '.hero .hero-subtitle{font-size:clamp(48px,8vw,80px);font-weight:900;line-height:1.1;color:var(--white);margin-bottom:20px;letter-spacing:-1px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;max-width:none}',
    '.hero .hero-subtitle span{background:linear-gradient(135deg,var(--accent),#60a5fa,#93c5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}',
    '.hero p{font-size:clamp(16px,2vw,19px);color:var(--text-secondary);max-width:600px;margin:0 auto 32px;line-height:1.7;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center}',
    '.hero-actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.btn-primary{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,var(--accent),#60a5fa);color:#fff;padding:14px 32px;border-radius:50px;font-weight:700;font-size:15px;text-decoration:none}',
    '.btn-secondary{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.06);color:var(--white);padding:14px 32px;border-radius:50px;font-weight:600;font-size:15px;text-decoration:none;border:1px solid rgba(255,255,255,.1)}',
    '.hamburger{display:none;flex-direction:column;gap:5px;background:none;border:none;padding:8px;cursor:pointer;position:relative;z-index:102}',
    '.hamburger span{width:22px;height:2px;background:var(--text-secondary);border-radius:2px}',
    '.mobile-nav{display:flex;flex-direction:column;gap:4px;position:fixed;top:0;right:16px;padding-top:16px;z-index:101;opacity:0;pointer-events:none}',
    '.mobile-nav.open{opacity:1;pointer-events:auto}',
    '.audio-mini{flex:1;display:flex;justify-content:center}.audio-mini-inner{display:flex;align-items:center;gap:12px;white-space:nowrap}.audio-mini-label{font-size:13px;font-weight:600;color:var(--white);letter-spacing:.3px;display:block;line-height:1.45}.audio-mini-marquee{display:block}.audio-mini-marquee-item{white-space:normal}.audio-mini audio{width:260px;height:36px;border-radius:6px;filter:invert(1) hue-rotate(180deg)}.audio-mini-player{display:inline-flex;background:rgba(255,255,255,0.08);border-radius:6px;padding:2px}',
    '.guide-faq{margin:40px 0 20px;padding-top:8px;border-top:1px solid var(--border)}.guide-faq-title{font-size:22px;font-weight:700;margin:0 0 24px;color:var(--white)}.guide-faq-list{display:flex;flex-direction:column}.guide-faq-item{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;background:var(--bg-card);margin-bottom:8px}.guide-faq-item:last-child{margin-bottom:0}.guide-faq-question{width:100%;padding:16px 20px;background:none;border:none;color:var(--text);font-size:15px;font-weight:600;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;font-family:inherit;line-height:1.4}.guide-faq-question:hover{background:var(--bg-card-hover)}.guide-faq-icon{font-size:20px;font-weight:300;color:var(--accent);flex-shrink:0;transition:transform .25s ease}.guide-faq-question.open .guide-faq-icon{transform:rotate(45deg)}.guide-faq-answer{padding:0 20px 16px;color:var(--text-secondary);font-size:14px;line-height:1.7;max-height:0;overflow:hidden;transition:max-height .3s ease}',
    '.guide-verdict{background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.2);border-radius:var(--radius);padding:14px 22px;margin-bottom:40px}.verdict-label{font-size:20px;font-weight:800;color:var(--white);margin-bottom:12px}.verdict-text{font-size:15px;color:var(--text-secondary);line-height:1.8}.verdict-product-name{color:var(--white);font-weight:700;font-size:15px;margin-bottom:8px}.product-name{color:var(--accent);font-weight:700}',
    '.guide-detail{padding:20px 32px 60px}@media(max-width:768px){.guide-detail{padding:16px 16px 40px}}@media(max-width:480px){.guide-detail{padding:12px 12px 32px}}',
    '.guide-detail .guide-detail-img{width:100%;border-radius:var(--radius-lg);overflow:hidden;margin-bottom:32px;border:1px solid var(--border);max-height:500px;background:#fff}.guide-detail .guide-detail-img img{width:100%;display:block;aspect-ratio:21/9;object-fit:cover;max-height:500px}.guide-detail .guide-detail-img.guide-detail-img--cutout{background:#5a5a5a}.guide-detail .guide-detail-img--cutout img{object-fit:contain;padding:6px;box-sizing:border-box}',
    '.guide-product-card{contain:layout style;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;display:flex;flex-direction:column}.guide-product-card-img{width:100%;aspect-ratio:4/3;overflow:hidden;background:#fff}.guide-product-card-img img{width:100%;height:100%;object-fit:contain;padding:8px;box-sizing:border-box}.guide-product-card .guide-product-card-img--cutout{background:#5a5a5a}.guide-product-card--cutout{background:rgba(255,255,255,.06)}.guide-product-card--cutout .guide-product-card-img img{object-fit:contain;padding:10px;box-sizing:border-box}.guide-products-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}@media(max-width:900px){.guide-products-cards{grid-template-columns:repeat(2,1fr)}}@media(max-width:600px){.guide-products-cards{grid-template-columns:1fr;gap:16px}.guide-products-cards .guide-product-card-img{aspect-ratio:16/9}.guide-reviews{padding:16px}}.guide-products-grid{margin-top:48px;padding-top:32px;border-top:1px solid var(--border)}',
    '.guide-section-imgs{display:flex;gap:12px;margin-top:16px;flex-wrap:wrap;width:100%}.guide-section-img{width:120px;height:120px;object-fit:contain;padding:4px;box-sizing:border-box;border-radius:var(--radius-sm);background:var(--white);display:block;overflow:hidden;transition:transform .2s ease}.guide-section-img.guide-section-img--cutout{background:#5a5a5a;object-fit:contain;padding:6px;box-sizing:border-box}.guide-section-img:hover{transform:scale(1.08)}',
    '.guide-detail .guide-back-link{display:inline-flex;align-items:center;gap:8px;color:var(--accent);margin-bottom:32px;font-weight:500;text-decoration:none}',
    '.guide-detail .guide-back-link:hover{text-decoration:underline}',


    '.guide-comp-table{min-width:100%;width:auto;max-width:none;border-collapse:separate;border-spacing:0;font-size:13px}',
    '.guide-comp-table th,.guide-comp-table td{padding:8px 10px;border:1px solid var(--border);text-align:left}',
    '.guide-comp-table th{background:var(--surface);font-weight:700;color:var(--text);white-space:nowrap}',
    '.guide-comp-table th:first-child,.guide-comp-table td.label{position:sticky;left:0;z-index:2;background:var(--bg);box-shadow:1px 0 0 var(--border)}',
    '.guide-comp-table td.label{font-weight:600;color:var(--accent);white-space:nowrap;width:1%}',
    '.guide-comp-table td.val{color:var(--text-secondary)}',
    '.guide-comp-table th:not(:first-child),.guide-comp-table td:not(.label){min-width:var(--guide-col-min,0)}',
    '.guide-comp-title{font-size:22px;font-weight:700;margin:8px 0 16px;text-align:center}',
    '.guide-comp-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;min-width:0}.guide-comp-scroll::-webkit-scrollbar{display:none}.guide-comp-scroll-wrap{margin:24px 0}.guide-comp-controls{display:flex;align-items:center;gap:12px;margin:12px 0 0}.guide-comp-controls-top{margin:0 0 10px}.guide-comp-progress{flex:1;min-width:0;height:4px;background:var(--border);border-radius:99px;overflow:hidden}.guide-comp-progress-bar{height:100%;width:0;background:var(--accent);border-radius:99px;transition:width .15s ease}.guide-comp-arrow{background:none;border:none;color:#fff;cursor:pointer;font-size:22px;line-height:1;padding:6px;box-shadow:none;-webkit-tap-highlight-color:transparent;display:inline-flex;align-items:center;justify-content:center;transition:color .2s}.guide-comp-arrow:hover,.guide-comp-arrow:active{color:var(--accent)}.guide-comp-arrow svg{width:1em;height:1em;filter:drop-shadow(0 0 6px rgba(0,0,0,.6))}.guide-comp-arrow-left{margin-left:-6.7px}.guide-comp-arrow-right{margin-right:-6.7px}',
    '@media(max-width:768px){.guide-comp-table{font-size:13px}.guide-comp-table td{padding:3px 4px}.guide-comp-table th{white-space:nowrap;padding:5px 4px}.guide-comp-table th:first-child,.guide-comp-table td.label{position:sticky!important;left:0;z-index:5;background:var(--bg)!important;box-shadow:2px 0 6px rgba(0,0,0,.5)!important}.guide-comp-title{font-size:17px;margin:4px 0 8px}.guide-comp-scroll-wrap{margin:16px 0}.guide-comp-controls{gap:12px}.guide-comp-arrow{font-size:20px}}@media(max-width:480px){.guide-comp-arrow{font-size:18px}}',

    '.stats-bar{background:rgba(10,10,10,0.5);border-bottom:1px solid rgba(255,255,255,0.05);padding:28px 32px}',
    '.stats-inner{max-width:none;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}',
    '.stat-item{text-align:center;padding:8px;contain:layout style}',
    '.stat-number{font-size:clamp(28px,4vw,38px);font-weight:900;background:linear-gradient(135deg,var(--accent),#60a5fa);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;line-height:1.1}',
    '.stat-label{font-size:14px;color:var(--text-secondary);font-weight:500;margin-top:4px}',
    '@media(max-width:768px){.header-social{display:none}.header-tagline-bar{font-size:13px;padding:2px 12px}.hamburger{display:none}.hero{padding:12px 20px 40px;min-height:50vh}.hero h1{font-size:40px;margin-bottom:2px}.hero .hero-subtitle{font-size:40px}.hero p{margin-bottom:12px}.hero-badge{margin-bottom:4px}.hero-inner{gap:4px;min-height:auto;justify-content:flex-start;padding-top:8px}.stats-bar{padding:20px 16px}.stats-inner{grid-template-columns:repeat(3,1fr);gap:8px}.stat-number{font-size:24px;line-height:1}.stat-label{font-size:11px;margin-top:0}.nav-dd-mobile{display:inline-flex}.nav-dd-mobile .nav-dd-panel{min-width:160px;background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:none}.cuban3-link{display:none}}',
    '.audio-eq{display:flex;align-items:flex-end;gap:2px;height:20px;opacity:0.3;transition:opacity 0.3s}.playing .audio-eq{opacity:1}.audio-eq i{display:block;width:3px;height:100%;background:var(--accent);border-radius:2px;transform-origin:bottom;animation:eq .8s ease-in-out infinite}.audio-eq i:nth-child(1){transform:scaleY(0.6);animation-delay:0s}.audio-eq i:nth-child(2){transform:scaleY(1);animation-delay:.2s}.audio-eq i:nth-child(3){transform:scaleY(0.4);animation-delay:.4s}.audio-eq i:nth-child(4){transform:scaleY(0.8);animation-delay:.6s}@keyframes eq{0%,100%{transform:scaleY(0.4)}50%{transform:scaleY(1)}}.playing .audio-mini-player{box-shadow:0 0 12px rgba(59,130,246,0.3);transition:box-shadow 0.3s}.audio-mini-player{transition:box-shadow 0.3s}#cookie-banner.cookie-visible{transform:translateY(0)!important}'
  ].join('');
}

// ===== LOAD DATA =====
const dir = __dirname;

// Load guide/product data from JSON, store meta from constants
const guides = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'guides.json'), 'utf8').replace(/^\ufeff/, ''));
console.log("DEBUG: guides loaded, DrumBrute has dolar:", guides.find(g=>g.id==="best-drum-machine").sections[2].content_es.includes("dólar"));
const products = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'products.json'), 'utf8'));
const reviews = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'reviews.json'), 'utf8').replace(/^\ufeff/, ''));
eval(fs.readFileSync(path.join(dir, 'js', 'constants.js'), 'utf8').replace(/^\ufeff/, '').replace(/^const /gm, 'var '));
eval(fs.readFileSync(path.join(dir, 'js', 'guide-scores.js'), 'utf8').replace(/^\ufeff/, ''));

// Pre-bake bold first sentence into guides.json so SPA gets bold regardless of app.js version
guides.forEach(g => {
  g.sections.forEach(s => {
    if (s.content) s.content = boldFirstSentence(s.content);
    if (s.content_es) s.content_es = boldFirstSentence(s.content_es);
  });
});

// Single source of truth: strip Rating rows from guides.json too so the SPA can never re-render them
// (price rows are kept: tables show estimated price ranges)
guides.forEach(g => {
  if (g.comparison && Array.isArray(g.comparison.rows)) {
    g.comparison.rows = g.comparison.rows.filter(r => { var l = (r.label || '').trim().toLowerCase(); if (l === 'rating') return false; return true; });
  }
});

// Longest product name per table computed inline at render time so each table sizes its own columns

// Auto-increment cache busters from file content hash
// Include guides.json hash so JS cache busters change when data changes (SPA cache invalidation)
const dataVer = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'data', 'guides.json'))).digest('hex').slice(0, 6);
const cacheVerJs = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'js', 'app.js'))).digest('hex').slice(0, 8);
const cacheVerJsMin = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'js', 'app.min.js'))).digest('hex').slice(0, 8);
const cacheVerConstants = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'js', 'constants.js'))).digest('hex').slice(0, 8);
const cacheVerCss = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'css', 'style.min.css'))).digest('hex').slice(0, 8);
const OVERRIDES_VERSION = '59';
const RECAPTCHA_SITE_KEY = "6Lf083QtAAAAACTzrVpmKX5_syRkkw_U1Za8K6C2";
const today = new Date().toISOString().split('T')[0];
const YEAR = new Date().getFullYear();
const Y = (s) => typeof s === 'string' ? s.replace(/2026/g, String(YEAR)) : s;



function trunc(s, max) {
  if (!s || s.length <= max) return s || '';
  var i = s.lastIndexOf(' ', max);
  return s.substring(0, i > 0 ? i : max) + '...';
}

function ensurePbAff(url) {
  return url && url.indexOf('a_aid=') < 0 && url.indexOf('pluginboutique.com') >= 0 ? url + (url.includes('?') ? '&' : '?') + 'a_aid=6a01e859cbe1a' : url;
}

function normalizeMusicStore(url) {
  if (!url) return url;
  if (url.indexOf('awin1.com') >= 0) {
    const m = url.match(/ued=([^&]+)/);
    if (!m) return url;
    const inner = decodeURIComponent(m[1]);
    const norm = normalizeMusicStoreInner(inner);
    return url.replace(m[1], encodeURIComponent(norm));
  }
  return normalizeMusicStoreInner(url);
}
function normalizeMusicStoreInner(u) {
  if (u.indexOf('musicstore.com/') < 0) { u = u.replace(/https?:\/\/www\.musicstore\.de\//, 'https://www.musicstore.com/'); }
  if (u.indexOf('www.musicstore.com/') < 0) return u;
  const withCurrency = /musicstore\.com\/[A-Za-z]{2}_[A-Za-z]{2}\/[A-Za-z]{3}\//;
  if (withCurrency.test(u)) return u.replace(withCurrency, 'musicstore.com/en_OE/EUR/');
  const localeOnly = /musicstore\.com\/[A-Za-z]{2}_[A-Za-z]{2}\//;
  if (localeOnly.test(u)) return u.replace(localeOnly, 'musicstore.com/en_OE/EUR/');
  return u;
}

function wrapAndertons(url) {
  if (!url) return url;
  if (url.indexOf('pxf.io') >= 0 || url.indexOf('andertonsmusiccompany.pxf.io') >= 0) return url;
  var clean = url.replace(/([?&])(irpid|irgwc|afsrc|im_ref|sharedid)=[^&]*/g, '$1').replace(/([?&])+/g, '$1').replace(/[?&]+$/, '');
  return 'https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=' + encodeURIComponent(clean);
}

function wrapAffiliate(storeKey, url) {
  if (!url) return url;
  if (storeKey === 'pluginboutique') return ensurePbAff(url);
  if (storeKey === 'amazon' && url.indexOf('tag=topmusicg-20') < 0 && (url.indexOf('/dp/') >= 0 || url.indexOf('amazon.com') >= 0 || url.indexOf('amazon.co.uk') >= 0)) return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'tag=topmusicg-20';
  if (storeKey === 'andertons') return wrapAndertons(url);
  if (storeKey === 'reverb' && url.indexOf('awin1.com') < 0 && url.indexOf('reverb.com') >= 0) return 'https://www.awin1.com/cread.php?awinmid=67144&awinaffid=2891111&ued=' + encodeURIComponent(url);
  if (storeKey === 'musicstore' && url.indexOf('awin1.com') < 0 && url.indexOf('musicstore.com') >= 0) return 'https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=' + encodeURIComponent(normalizeMusicStore(url));
  if (storeKey === 'zzounds' && url.indexOf('anrdoezrs.net') < 0 && url.indexOf('zzounds.com') >= 0) return 'https://www.anrdoezrs.net/click-101857888-10439229?url=' + encodeURIComponent(url.replace('/a--925521', ''));
  if (storeKey === 'gear4music' && url.indexOf('awin1.com') < 0 && url.indexOf('gear4music.com') >= 0) return 'https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=' + encodeURIComponent(url);
  if (storeKey === 'hollyland' && url.indexOf('awin1.com') < 0 && url.indexOf('hollyland.com') >= 0) return 'https://www.awin1.com/cread.php?awinmid=128051&awinaffid=2891111&ued=' + encodeURIComponent(url);
  return url;
}

// Nombre EXACTO del producto para los buscadores de cada tienda (regla del usuario:
// nunca acortar el nombre; que se muestre tal cual lo escribimos, exista o no en la tienda).
// Solo se retira el sufijo de unidad ("(Pair)", "(Each)") porque las tiendas no lo indexan.
function searchTerm(title) {
  const t = String(title || '').trim();
  const limpio = t.replace(/\s*\((each|pair|set|2 headsets?)\)\s*$/i, '').trim();
  return limpio || t;
}

function shortTitle(title) {
  const removeWords = ['Desktop','Modeling','Model','Amp','Microphone','Mic','Condenser','Dynamic',
    'Shotgun','Supercardioid','Cardioid','Headphones','Headphone','Over-Ear','On-Ear','In-Ear',
    'Monitor','Speaker','Studio','Active','Passive','Guitar','Bass','Electric','Acoustic',
    'Classical','Nylon','Steel','Pedal','Effects','Multi-Effects','Keyboard','Piano','Digital',
    'Portable','Interface','Audio','USB','Thunderbolt','Short','On-Camera','Helix','Wireless',
    'Bluetooth','Stereo','Mono','Dual','System','Set','Kit','Bundle','Pack','Pair','Combo',
    'Package','Parlor','All-Mahogany','Acoustic-Electric','XLR','Gaming','Streaming','Podcast',
    'Recording','Creator','Vlogger','Filmmaker','Camera','Video','Compact','Large-Diaphragm',
    'UHF','Lavalier','Lapel','Headset','Instrument','Drum','Reference','Nearfield','Closed-Back',
    'Open-Back','Earbuds','Earphones','Analog','Synthesizer','Groovebox','Drum Machine','Sampler',
    'Sequencer','Turntable','DJ','Controller','Mixer','PA','Powered','Subwoofer','Tuning',
    'Tuner','Metronome','Power','Cable','Stand','Arm','Boom','Clamp','Windshield','Pop Filter',
    'Shock Mount','Reflection','Isolation','Acoustic Treatment','Panels','Absorber','Diffuser',
    'Bass Trap','Pad','Pads','Vocal','Podcasting','Broadcast','Pro'];
  let words = title.split(' ');
  let lastNumIdx = -1;
  for (let i = words.length - 1; i >= 0; i--) {
    if (/\d/.test(words[i])) { lastNumIdx = i; break; }
  }
  if (lastNumIdx >= 0) {
    // Keep one trailing model word (Rack, LIVE, Pro...) so store searches
    // don't collapse variants: "Behringer X32 Rack" must not become "Behringer X32".
    var end = lastNumIdx + 1;
    if (end === words.length - 1 && /^[A-Za-z]+$/.test(words[end])) end++;
    return words.slice(0, end).join(' ');
  }
  let result = [];
  for (let w of words) {
    if (removeWords.includes(w)) break;
    result.push(w);
  }
  return result.length > 0 ? result.join(' ') : words.slice(0, 3).join(' ');
}

function getResolvedStores(product) {
  const allStoreKeys = ['pluginboutique','gear4music','amazon','reverb','andertons','musicstore','zzounds','official','macappstore'];
  const searchUrls = {
    pluginboutique: (t) => `https://www.pluginboutique.com/search?q=${encodeURIComponent(t)}&a_aid=6a01e859cbe1a`, gear4music: (t) => `https://www.gear4music.com/search?q=${encodeURIComponent(t)}`, amazon: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(t)}&tag=topmusicg-20`, reverb: (t) => `https://reverb.com/marketplace?query=${encodeURIComponent(t)}`, andertons: (t) => `https://www.andertons.co.uk/search.php?search_query=${encodeURIComponent(t)}`, musicstore: (t) => `https://www.musicstore.com/en_OE/EUR/search?SearchText=${encodeURIComponent(t)}`, zzounds: (t) => `https://www.zzounds.com/prodsearch?form=search&q=${encodeURIComponent(t).replace(/%20/g, '+')}`
  };
  const s = {};
  const isMacOnly = !!product.stores.macappstore;
  const excluded = product.excludeStores || [];
  allStoreKeys.forEach(key => {
    if (excluded.includes(key)) return;
    if (key === 'reverb') {
      // Reverb es un marketplace (nuevo y usado): la fila y el Offer del JSON-LD
      // SIEMPRE apuntan a la busqueda del marketplace, nunca a una ficha /p/<slug>.
      if (!isMacOnly) s.reverb = searchUrls.reverb(searchTerm(product.title));
      return;
    }
    if (key === 'amazon' && product.category === 'plugins') return;
    if (key === 'pluginboutique' && product.category !== 'plugins' && product.category !== 'daw') return;
    const specificUrl = product.stores[key];
    if (specificUrl) {
      if (key === 'gear4music' && specificUrl === 'https://www.gear4music.com/search') {
        s[key] = `https://www.gear4music.com/search?q=${encodeURIComponent(searchTerm(product.title))}`;
      } else if (key === 'amazon' && (specificUrl.startsWith('https://www.amazon.com/dp/') || specificUrl.startsWith('https://www.amazon.co.uk/dp/') || specificUrl.match(/\/dp\/[A-Z0-9]+/))) {
        s[key] = (product.amazonNotag || specificUrl.includes('tag=topmusicg-20')) ? specificUrl : specificUrl + (specificUrl.includes('?') ? '&' : '?') + 'tag=topmusicg-20';
      } else {
        s[key] = specificUrl;
      }
    } else if (!isMacOnly && key !== 'amazon' && searchUrls[key]) {
      s[key] = searchUrls[key](searchTerm(product.title));
    }
  });
  if (product.stores.hollyland) {
    s.hollyland = wrapAffiliate('hollyland', product.stores.hollyland);
  }
  if (s.reverb && !s.reverb.startsWith('https://www.awin1.com/cread.php?awinmid=67144')) {
    s.reverb = `https://www.awin1.com/cread.php?awinmid=67144&awinaffid=2891111&ued=${encodeURIComponent(s.reverb)}`;
  }
  if (s.musicstore && !s.musicstore.startsWith('https://www.awin1.com/cread.php?awinmid=63816')) {
    s.musicstore = `https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=${encodeURIComponent(normalizeMusicStore(s.musicstore))}`;
  } else if (s.musicstore) {
    s.musicstore = normalizeMusicStore(s.musicstore);
  }
  if (s.gear4music && !s.gear4music.startsWith('https://www.awin1.com/cread.php?awinmid=1117')) {
    s.gear4music = `https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=${encodeURIComponent(s.gear4music)}`;
  }
  if (s.zzounds && !s.zzounds.startsWith('https://www.anrdoezrs.net/click-101857888-10439229')) {
    s.zzounds = `https://www.anrdoezrs.net/click-101857888-10439229?url=${encodeURIComponent(s.zzounds.replace('/a--925521', ''))}`;
  }
  if (s.andertons) {
    s.andertons = wrapAndertons(s.andertons);
  }
  return s;
}

function formatPrice(price) {
  if (price >= 1000) return `$${(price / 1000).toFixed(1)}k`;
  return `$${price}`;
}

function capitalizeUnit(u) {
  return u ? u.charAt(0).toUpperCase() + u.slice(1) : u;
}

function stars(rating) {
  return "★".repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? "½" : "");
}

function reviewStars(rating) {
  var filled = Math.round(rating);
  if (filled > 5) filled = 5;
  if (filled < 0) filled = 0;
  var s = "";
  for (var i = 0; i < filled; i++) s += '<span class="guide-star">★</span>';
  for (var j = 0; j < 5 - filled; j++) s += '<span class="guide-star-empty">★</span>';
  return s;
}

function reviewStats(pid) {
  const rv = reviews.filter(r => r.productId === pid);
  if (!rv.length) return null;
  const avg = Math.round((rv.reduce((s, r) => s + r.rating, 0) / rv.length) * 10) / 10;
  return { ratingValue: avg, reviewCount: rv.length, reviews: rv };
}

function fixIconPath(html) {
  return html.replace(/src="img\//g, 'src="../img/');
}

function productRatingLine(p, lang) {
  const st = reviewStats(p.id);
  const word = st ? (lang === 'es' ? (st.reviewCount === 1 ? 'reseña' : 'reseñas') : (st.reviewCount === 1 ? 'review' : 'reviews')) : '';
  const ratingHtml = st ? `<span class="guide-product-card-rating">${reviewStars(st.ratingValue)} <strong class="guide-product-card-rating-num">${st.ratingValue.toFixed(1)}</strong> <a href="#reviews" class="guide-product-card-rating-count" onclick="var r=document.getElementById('reviews');if(r){var y=r.getBoundingClientRect().top+window.pageYOffset-90;window.scrollTo({top:y,behavior:'smooth'});}return false;">(${st.reviewCount} ${word})</a></span>` : '<span class="guide-product-card-rating"></span>';
  return `<div class="guide-product-card-rating-row">${ratingHtml}</div>`;
}

let CURRENT_GUIDE_CAT = null;
let CURRENT_GUIDE_ID = null;
// Mapa global de fotos recortadas (fondo transparente -> WebP) generado por
// temp/cut_all_images.py + temp/apply_cut_results.js. Clave = URL exacta del producto.
let CUT_IMAGES = {};
try { CUT_IMAGES = require('./data/cut-images.json'); } catch (e) { CUT_IMAGES = {}; }

function cutFor(url) {
  if (!url) return null;
  const u = String(url).trim();
  return CUT_IMAGES[u] || CUT_IMAGES[u.replace(/^\.\.\//, '')] || null;
}

// Devuelve la imagen recortada si existe, o la original del producto
// INTERRUPTOR: recortes de fondo DESACTIVADOS (20/10/2026, a peticion del usuario).
// Las guias vuelven a usar la foto original del producto sobre su fondo blanco.
// Para reactivar: poner CUTOUTS_ENABLED = true (el resto del codigo ya esta listo).
const CUTOUTS_ENABLED = false;

function guideCutImg(p) {
  const cut = CUTOUTS_ENABLED ? cutFor(p && p.img) : null;
  if (cut) return { src: '../' + cut, cut: true };
  const raw = (p && p.img) || '';
  return { src: raw.startsWith('http') ? raw : '../' + raw, cut: false };
}
let CURRENT_LANG = 'en';

function storeChips(p, lang) {
  lang = lang || 'en';
  return shopButtonsTest(p, lang);
  return Object.entries(getResolvedStores(p)).map(([key, url]) => {
    const iconHtml = storeIcons[key] ? '<span class="icon">' + fixIconPath(storeIcons[key]) + '</span>' : '';
    return `<a href="${url}" target="_blank" rel="noopener noreferrer sponsored" class="chip-store" style="background:${storeColors[key] || '#555'}">${iconHtml} ${storeNames[key] || key}</a>`;
  }).join("");
}

const SHOP_LOGO_STYLE = {
  gear4music: "font-family:'Quicksand','Segoe UI',sans-serif;font-weight:700;color:#fff;letter-spacing:-.3px;font-size:15px", andertons: "font-family:'Yellowtail',cursive;font-weight:400;color:#fff;font-size:19px", musicstore: "font-family:'Open Sans Condensed','Arial Narrow',Arial,sans-serif;font-weight:700;color:#fff;font-size:18px;letter-spacing:.5px", zzounds: "font-family:'Poppins',Arial,sans-serif;font-weight:800;font-style:italic;color:#fff;letter-spacing:-.5px;font-size:15px", reverb: "font-family:'Kaushan Script',cursive;font-weight:400;color:#fff;font-size:17px", hollyland: "font-family:'Poppins',Arial,sans-serif;font-weight:800;color:#fff;letter-spacing:-.3px;font-size:15px"
};
const SHOP_LOGO_TEXT = { gear4music: 'Gear4music', andertons: 'Andertons', musicstore: "Music Store", zzounds: 'zZounds', reverb: "Reverb", amazon: "Amazon", hollyland: 'Hollyland', thomann: 'Thomann' };
const SHOP_PRIMARY_FONT = "font-weight:800;color:#FFC107";
const SHOP_ROW_FONT = "font-weight:800";
let FLAG_UID = 0;
function flagBadge(inner) {
  const cid = 'flgc' + (++FLAG_UID);
  return '<svg viewBox="0 0 24 16" width="20" height="14" style="display:inline-block;vertical-align:-2px;flex-shrink:0;margin-right:5px">' +
    '<defs><clipPath id="' + cid + '"><rect width="24" height="16" rx="3.2"/></clipPath></defs>' +
    '<g clip-path="url(#' + cid + ')">' + inner + '</g>' +
    '<rect x=".5" y=".5" width="23" height="15" rx="2.7" fill="none" stroke="#ffffff" stroke-opacity=".35"/>' +
    '</svg>';
}
function usaFlag() {
  let s = '<rect width="24" height="16" fill="#fff"/><g fill="#B22234">';
  [0, 2.46, 4.92, 7.38, 9.85, 12.31, 14.77].forEach(function (y) { s += '<rect y="' + y + '" width="24" height="1.23"/>'; });
  s += '</g><rect width="10" height="8.62" fill="#3C3B6E"/><g fill="#fff">';
  [[1.9, 1.8], [4.1, 1.8], [6.3, 1.8], [8.5, 1.8], [3, 3.1], [5.2, 3.1], [7.4, 3.1], [1.9, 4.4], [4.1, 4.4], [6.3, 4.4], [8.5, 4.4], [3, 5.7], [5.2, 5.7], [7.4, 5.7]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".42"/>'; });
  return flagBadge(s + '</g>');
}
function ukFlag() {
  return flagBadge('<rect width="24" height="16" fill="#012169"/>' +
    '<path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" stroke-width="3.4"/>' +
    '<path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" stroke-width="1.3"/>' +
    '<path d="M12,0 V16 M0,8 H24" stroke="#fff" stroke-width="5.6"/>' +
    '<path d="M12,0 V16 M0,8 H24" stroke="#C8102E" stroke-width="3.4"/>');
}
function euFlag() {
  var scx = 12, scy = 8, sr = 5.5, ssr = 1.35, pts = [];
  for (var i = 0; i < 12; i++) {
    var a = (i * 30 - 90) * Math.PI / 180;
    var cx = scx + sr * Math.cos(a), cy = scy + sr * Math.sin(a);
    var sp = '';
    for (var j = 0; j < 5; j++) {
      var ao = ((j * 72 - 90) * Math.PI / 180), ai = (((j * 72 + 36) - 90) * Math.PI / 180);
      sp += (cx + ssr * Math.cos(ao)).toFixed(2) + ',' + (cy + ssr * Math.sin(ao)).toFixed(2) + ' ';
      sp += (cx + ssr * 0.38 * Math.cos(ai)).toFixed(2) + ',' + (cy + ssr * 0.38 * Math.sin(ai)).toFixed(2) + ' ';
    }
    pts.push(sp.trim());
  }
  var cid = 'flgc' + (++FLAG_UID);
  return '<svg viewBox="0 0 24 16" width="22" height="15" style="display:inline-block;vertical-align:-3px;flex-shrink:0;margin-right:5px">' +
    '<defs><clipPath id="' + cid + '"><rect width="24" height="16" rx="3.2"/></clipPath></defs>' +
    '<g clip-path="url(#' + cid + ')">' +
    '<rect width="24" height="16" fill="#003399"/>' +
    pts.map(function(p) { return '<polygon points="' + p + '" fill="#FFCC00"/>'; }).join('') +
    '</g>' +
    '<rect x=".5" y=".5" width="23" height="15" rx="2.7" fill="none" stroke="#ffffff" stroke-opacity=".35"/>' +
    '</svg>';
}
function globeIcon() {
  const gid = 'glg' + (++FLAG_UID);
  const gcid = 'glc' + (++FLAG_UID);
  return '<svg viewBox="0 0 20 20" width="21" height="19" style="display:inline-block;vertical-align:-5px;flex-shrink:0;margin-right:5px">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67c6f8"/><stop offset="1" stop-color="#2563eb"/></linearGradient>' +
    '<clipPath id="' + gcid + '"><circle cx="10" cy="10" r="8.75"/></clipPath></defs>' +
    '<circle cx="10" cy="10" r="8.75" fill="url(#' + gid + ')"/>' +
    '<g clip-path="url(#' + gcid + ')">' +
    '<path d="M2.6,6.4 Q4.4,4.2 6.6,5 Q8.5,5.7 8.2,7.5 Q7.8,9.4 5.7,9.4 Q2.9,9.3 2.6,6.4 Z" fill="#34d399"/>' +
    '<path d="M11.6,3.2 Q13.8,2.6 14.9,4.4 Q15.8,6 13.9,6.9 Q12,7.7 11.2,5.9 Q10.5,4.3 11.6,3.2 Z" fill="#34d399"/>' +
    '<path d="M11.9,11.7 Q14,10.9 15.2,12.5 Q16.3,14.2 14.6,15.5 Q12.8,16.8 11.4,15.1 Q10.2,13.5 11.9,11.7 Z" fill="#22c55e"/>' +
    '<path d="M4.2,12.3 Q5.8,11.7 6.6,13 Q7.3,14.3 6,15.3 Q4.5,16.3 3.5,15 Q2.6,13.5 4.2,12.3 Z" fill="#22c55e"/>' +
    '<ellipse cx="10" cy="10" rx="4.4" ry="8.75" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width=".7"/>' +
    '<path d="M1.25,10 H18.75" stroke="#ffffff" stroke-opacity=".35" stroke-width=".7"/>' +
    '</g>' +
    '<circle cx="10" cy="10" r="8.75" fill="none" stroke="#ffffff" stroke-opacity=".4"/>' +
    '<ellipse cx="7.2" cy="6.2" rx="3.2" ry="1.8" fill="#ffffff" opacity=".25"/>' +
    '</svg>';
}
const SHOP_FLAG = { zzounds: usaFlag, reverb: globeIcon, gear4music: ukFlag, musicstore: euFlag, andertons: ukFlag, amazon: globeIcon, thomann: euFlag };
const TEST_SHOP_BTN = {
  103: { prices: { gear4music: "£289.00", musicstore: "€349.00", zzounds: "$379,519.99", amazon: "$349.00", andertons: "£289.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Yamaha-Pacifica-112V-Natural-Satin/3SL4", musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-Pacifica-112V-RL-Black/art-GIT0056349-000", amazon: "https://www.amazon.com/dp/B0010X7LF8", andertons: "https://www.andertons.co.uk/yamaha-pacifica-112v-mx-in-yellow-natural-satin-with-remote-lesson/", zzounds: "https://www.zzounds.com/a--925521/item--YAMPAC112V" } },
  459: { prices: { gear4music: "£129.00", andertons: "£129.00", musicstore: "€129.00", zzounds: "$239.99", amazon: "$149.99" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Yamaha-C40-III-Classical-Guitar/A20", andertons: "https://www.andertons.co.uk/yamaha-c40ii-nylon-classical-guitar/", musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-C40-Classical-Guitar-/art-GIT0000636-000", zzounds: "https://www.zzounds.com/item--YAMC40PK" } },
  3001: { prices: { gear4music: "£145.00", musicstore: "€179.00", zzounds: "$199.99", andertons: "£139.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Fender-Studio-Pro-8/7SI3", musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Studio-Pro-8-License-Code/art-PCM0018746-000", zzounds: "https://www.zzounds.com/item--FENSTUDIOPRO", andertons: "https://www.andertons.co.uk/fender-studio-pro-8-daw" } },
  3002: { prices: { gear4music: "£69.00", musicstore: "€79.00", andertons: "£69.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Ableton-Live-12-Intro/6A9I", musicstore: "https://www.musicstore.com/en_OE/EUR/Ableton-Live-12-Intro-License-Code/art-PCM0018005-000", andertons: "https://www.andertons.co.uk/ableton-live-12-intro-esd" }, oos: ["zzounds"] },
  3003: { prices: { gear4music: "£43.00", musicstore: "€99.00", zzounds: "$99.99" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Cubase-Elements-16-Full-Version/8M3A", musicstore: "https://www.musicstore.com/en_OE/EUR/Steinberg-Cubase-Elements-16/art-PCM0019136-000", zzounds: "https://www.zzounds.com/item--STECUBASEELM16" } },
  553: { prices: {gear4music: "£189.00", andertons: "£189.00", musicstore: "€215.00",
      thomann: "€259.00"
    }, urls: {amazon: "https://www.amazon.com/dp/B07K2JLS56?tag=topmusicg-20", gear4music: "https://www.gear4music.com/Guitar-and-Bass/Fender-CN-60S-Nylon-Walnut-Fingerboard-Natural/2VXD", andertons: "https://www.andertons.co.uk/fender-classic-design-cn60s-nylon-strung-classical-guitar-in-natural-w-walnut-fingerboard/?search_query=Fender%20CN-60S", musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-CN-60S-Natural-/art-GIT0049159-000",
      thomann: "https://go.linkapprove.com/ulmPFhV3n"
    } },
  1058: { prices: { gear4music: "£319.00", andertons: "£379.00", zzounds: "$449.99" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Cordoba-Iberia-C5-Classical-Acoustic-Guitar-Gloss-Finish/18OQ", andertons: "https://www.andertons.co.uk/cordoba-iberia-c5-classical-guitar/", zzounds: "https://www.zzounds.com/item--CODC5" } },
  1059: { prices: { musicstore: "€209.00" }, urls: { zzounds: "https://www.zzounds.com/item--ORTR121", gear4music: "https://www.gear4music.com/search?q=Ortega%20R121", andertons: "https://www.andertons.co.uk/search.php?search_query=Ortega%20R121", musicstore: "https://www.musicstore.com/en_OE/EUR/Ortega-R121-NT/art-GIT0014064-000" } },
  1060: { prices: { gear4music: "£655.00", andertons: "£699.00", zzounds: "$799.00", musicstore: "€769.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Taylor-Academy-12e-N-Natural/6BTP", andertons: "https://www.andertons.co.uk/taylor-academy-series-12en-walnut-nylon-string/", zzounds: "https://www.zzounds.com/item--TAYACADEMY12EN", musicstore: "https://www.musicstore.com/en_OE/EUR/Taylor-Academy-12e-N/art-GIT0040877-000" } },
  1061: { prices: { gear4music: "£279.00", andertons: "£285.00", musicstore: "€289.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Yamaha-CG122MS-Classical-Acoustic-Guitar-Natural/CJS", andertons: "https://www.andertons.co.uk/yamaha-cg122c-classical-with-spruce-top/", musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-CG122MS-Classical-Guitar-Matt-e-Natural/art-GIT0018380-000" } },
  1062: { prices: { gear4music: "£339.00", andertons: "£299.00", zzounds: "$379.99" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Ibanez-GA35TCE-Natural/7Q1C", andertons: "https://www.andertons.co.uk/ibanez-ga35tce-nt-classical-nylon-string-electro-acoustic-guitar-natural-high-gloss/", zzounds: "https://www.zzounds.com/item--IBAGA35TCE" } },
  1063: { prices: { andertons: "£175.00", zzounds: "$229.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Cordoba-Protege-C1-3-4-Size-Classical-Guitar/1FC9", andertons: "https://www.andertons.co.uk/cordoba-protege-c1m-34-classical-guitar/", zzounds: "https://www.zzounds.com/item--CODC1M34?siid=231497" }, oos: ["gear4music"] },
  1064: { prices: { gear4music: "£147.25", andertons: "£139.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Admira-Alba-Classical-Guitar-4-4/1LBE", andertons: "https://www.andertons.co.uk/admira-alba-full-size-classical-guitar/" } },
  1065: { prices: { gear4music: "£279.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Takamine-GC1CE-Electro-Classical-Guitar-Natural/1LGI" } },
  1052: {
    prices: {
      gear4music: "£142.00",
      musicstore: "€119.00"
    }
  },
  1057: {
    prices: {
      andertons: "£249.00",
      zzounds: "$349.00",
      gear4music: "£249.00",
      amazon: "$349.99"
    },
    urls: {
      andertons: "https://www.andertons.co.uk/alvarez-artist-series-dreadnought-acoustic-guitar/",
      zzounds: "https://www.zzounds.com/item--ALVAD30?siid=107025",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/DISC-Alvarez-AD30-Dreadnought-Acoustic-Guitar-Natural/PVX",
      amazon: "https://www.amazon.com/dp/B0057GPHNM?plpRedirect=mhFallback&ref=clp_hp_h_pc"
    }
  },
  1055: {
    prices: {andertons: "£114.00",
      zzounds: "$199.00",
      musicstore: "€169.00",
      gear4music: "£119.00",
      amazon: "$179.00",
      thomann: "€149.00"
    }
  },
  1056: {
    prices: {
      andertons: "£81.00",
      zzounds: "$119.00",
      musicstore: "€102.00",
      gear4music: "£81.00",
      amazon: "$119.00"
    }
  },
  1051: {
    prices: {
      gear4music: "£221.00",
      musicstore: "€279.00",
      andertons: "£235.00",
      zzounds: "$210.00",
      amazon: "$229.99"
    }
  },
  1050: {
    prices: {
      gear4music: "£1,533.00",
      musicstore: "€2,090.00"
    }
  },
  1049: {
    prices: {
      gear4music: "£100.00",
      andertons: "£90.00",
      amazon: "$147.00"
    }
  },
  1043: {
    prices: {
      gear4music: "£100.00",
      musicstore: "€109.00",
      amazon: "$139.00"
    }
  },
  1046: {
    prices: {
      gear4music: "£82.00",
      andertons: "£105.00",
      musicstore: "€87.00",
      zzounds: "$100.00",
      amazon: "$99.99"
    }
  },
  1048: {
    prices: {
      gear4music: "£118.00",
      musicstore: "€139.00",
      zzounds: "$130.00",
      amazon: "$129.99"
    }
  },
  1042: {
    prices: {
      gear4music: "£81.50",
      andertons: "£71.00",
      musicstore: "€114.00",
      zzounds: "$100.00",
      amazon: "$99.99"
    }
  },
  1: {
    prices: {
      amazon: "$439.00",
      zzounds: "$439.00",
      gear4music: "£387.00",
      andertons: "£379.00",
      musicstore: "€398.00",
      thomann: "€419.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/bLLImyZqX"
    }
  },
  2: {
    prices: {
      amazon: "$3,750.00",
      zzounds: "$3,995.00",
      andertons: "£3,007.00",
      gear4music: "£2,908.40",
      musicstore: "€2,999.00"
    }
  },
  3: {
    prices: {
      amazon: "$212.00",
      zzounds: "$214.00",
      gear4music: "£188.00",
      andertons: "£182.00",
      musicstore: "€199.00",
      thomann: "€229.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/Wo0BbjQcx"
    }
  },
  4: {
    prices: {
      amazon: "$1,225.00",
      zzounds: "$1,299.00",
      gear4music: "£893.00",
      andertons: "£849.00",
      musicstore: "€990.00",
      thomann: "€1,199.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/g2Un8edDn"
    }
  },
  5: {
    prices: {
      amazon: "$109.00",
      zzounds: "$109.00",
      gear4music: "£103.75",
      andertons: "£103.00",
      musicstore: "€105.00",
      thomann: "€99.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/tZHgP27K9"
    }
  },
  6: {
    prices: {
      amazon: "$1,839.99",
      zzounds: "$1,799.99",
      gear4music: "£1,799.00",
      musicstore: "€1,799.00",
      andertons: "£1,799.00"
    }
  },
  7: {
    prices: {
      amazon: "$4,234.33",
      zzounds: "$2,799.00",
      andertons: "£2,499.00",
      gear4music: "£2,499.00",
      musicstore: "€2,949.00"
    }
  },
  8: {
    prices: {
      amazon: "$2,499.00",
      gear4music: "£2,111.00",
      andertons: "£2,299.00",
      musicstore: "€3,212.00"
    }
  },
  11: {
    prices: {
      amazon: "$5,999.00",
      zzounds: "$5,999.00",
      andertons: "£3,890.00",
      gear4music: "£3,890.00",
      musicstore: "€4,275.00"
    }
  },
  30: {
    prices: {
      pluginboutique: "€553.58",
      andertons: "£479.00",
      gear4music: "£479.00",
      musicstore: "€452.90"
    },
    pbCur: {
      us: "$499.00",
      uk: "£397.15"
    },
  },
  32: {
    prices: {
      pluginboutique: "€621.13",
      amazon: "$599.00",
      gear4music: "£489.00",
      musicstore: "€599.00"
    },
    pbCur: {
      us: "$599.00",
      uk: "£476.74"
    },
    oos: [
      "zzounds",
      "andertons"
    ]
  },
  33: {
    prices: {
      amazon: "$749.99",
      zzounds: "$899.00",
      andertons: "£681.00",
      gear4music: "£680.00",
      musicstore: "€669.00"
    }
  },
  39: {
    prices: {
      amazon: "$49.00",
      andertons: "£45.00",
      gear4music: "£53.50",
      musicstore: "€49.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--ASTSWIFTSHIELD"
    },
    oos: [
      "zzounds"
    ]
  },
  42: {
    prices: {
      amazon: "$1,299.99",
      zzounds: "$1,299.99",
      andertons: "£1,039.00",
      gear4music: "£1,039.00",
      musicstore: "€1,099.00"
    }
  },
  50: {
    prices: {
      amazon: "$99.00",
      zzounds: "$109.00",
      gear4music: "£105.00",
      andertons: "£103.00",
      musicstore: "€119.00"
    }
  },
  51: {
    prices: {
      amazon: "$275.00",
      zzounds: "$319.00",
      gear4music: "£222.00",
      andertons: "£231.00",
      musicstore: "€249.00",
      thomann: "€249.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/5wl9tu5ui"
    }
  },
  52: {
    prices: {
      amazon: "$449.00",
      zzounds: "$449.00",
      gear4music: "£575.00",
      andertons: "£549.00",
      musicstore: "€639.00",
      thomann: "€499.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/N8OK6dg2Q"
    }
  },
  53: {
    prices: {
      amazon: "$294.01",
      zzounds: "$399.99",
      gear4music: "£175.00",
      andertons: "£175.00",
      musicstore: "€255.01",
      thomann: "€259.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/ulmPFhV3n"
    }
  },
  54: {
    prices: {amazon: "$199.95",
      zzounds: "$199.95",
      gear4music: "£226.00",
      andertons: "£210.00",
      musicstore: "€235.00",
      thomann: "€199.00"
    }
  },
  55: {
    prices: {
      amazon: "$179.00",
      zzounds: "$199.00",
      gear4music: "£142.00",
      andertons: "£149.00",
      musicstore: "€168.00"
    }
  },
  56: {
    prices: {
      amazon: "$169.00",
      zzounds: "$200.00",
      andertons: "£149.00",
      gear4music: "£138.00",
      musicstore: "€159.00"
    }
  },
  57: {
    prices: {
      amazon: "$139.80",
      andertons: "£134.00",
      gear4music: "£134.00",
      musicstore: "€121.43"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--AKGK371"
    },
    oos: ["zzounds"]
  },
  58: {
    prices: {
      amazon: "$108.99",
      zzounds: "$108.99",
      andertons: "£54.00",
      gear4music: "£54.70",
      musicstore: "€54.00"
    }
  },
  59: {
    prices: {
      gear4music: "£82.20",
      musicstore: "€70.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--KMS26754"
    },
    oos: [
      "zzounds"
    ]
  },
  60: {
    prices: {
      pluginboutique: "€29.25",
      andertons: "£25.00"
    },
    pbCur: {
      us: "$199.00",
      uk: "£158.38"
    },
  },
  61: {
    prices: {
      pluginboutique: "€50.41",
      gear4music: "£41.99"
    },
    pbCur: {
      us: "$50.00",
      uk: "£39.80"
    },
    oos: [
      "andertons",
      "musicstore"
    ]
  },
  62: {
    prices: {
      pluginboutique: "€170.40",
      zzounds: "$199.00",
      gear4music: "£119.00",
      musicstore: "€169.00",
      andertons: "£119.00"
    },
    pbCur: {
      us: "$199.00",
      uk: "£158.38"
    },
  },
  63: {
    prices: {
      pluginboutique: "€170.40",
      zzounds: "$199.00",
      gear4music: "£145.00",
      musicstore: "€169.00",
      andertons: "£139.00"
    },
    pbCur: {
      us: "$199.00",
      uk: "£158.38"
    },
  },
  65: {
    prices: {
      amazon: "$862.39",
      zzounds: "$879.99",
      andertons: "£749.00",
      gear4music: "£739.00",
      musicstore: "€844.00"
    }
  },
  68: {
    prices: {
      amazon: "$204.99",
      andertons: "£179.00",
      gear4music: "£179.00",
      musicstore: "€239.00",
      zzounds: "$229.99"
    }
  },
  71: {
    prices: {
      amazon: "$789.99",
      zzounds: "$789.99",
      andertons: "£749.00",
      gear4music: "£749.00",
      musicstore: "€859.00"
    }
  },
  72: {
    prices: {
      amazon: "$349.99",
      zzounds: "$350.00",
      andertons: "£279.00",
      gear4music: "£269.00",
      musicstore: "€328.00"
    }
  },
  73: {
    prices: {
      amazon: "$1,799.99",
      zzounds: "$1,799.99",
      andertons: "£1,629.00",
      gear4music: "£970.00",
      musicstore: "€1,149.00"
    }
  },
  74: {
    prices: {
      amazon: "$749.99",
      zzounds: "$749.99",
      andertons: "£599.00",
      gear4music: "£599.00",
      musicstore: "€699.00"
    }
  },
  75: {
    prices: {
      amazon: "$749.99",
      zzounds: "$749.99",
      andertons: "£649.00",
      gear4music: "£649.00",
      musicstore: "€729.00"
    }
  },
  76: {
    prices: {
      amazon: "$749.99",
      zzounds: "$749.99",
      andertons: "£749.00",
      gear4music: "£749.00",
      musicstore: "€888.00"
    }
  },
  91: {
    prices: {
      amazon: "$659.00",
      zzounds: "$659.00",
      andertons: "£589.00",
      gear4music: "£595.00",
      musicstore: "€539.00"
    }
  },
  92: {
    prices: {
      amazon: "$849.00",
      musicstore: "€769.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Sennheiser-EW-100-G4-Wireless-Microphone-System-with-935-S-E-Band/2BBJ",
      zzounds: "https://www.zzounds.com/a--925521/item--SENEW100G4935S"
    },
    oos: [
      "andertons",
      "zzounds"
    ]
  },
93: {
    prices: {
      zzounds: "$1,099.00",
      gear4music: "£755.00",
      andertons: "£759.00",
      musicstore: "€998.00"
    }
  },
  95: {
    prices: {
      amazon: "$749.00",
      zzounds: "$749.00",
      andertons: "£518.00",
      gear4music: "£518.00",
      musicstore: "€675.00"
    }
  },
  96: {
    prices: {
      amazon: "$99.00",
      zzounds: "$99.99",
      andertons: "£105.00",
      gear4music: "£105.00",
      musicstore: "€148.00"
    }
  },
  97: {
    prices: {
      amazon: "$186.20",
      zzounds: "$197.99",
      andertons: "£174.99",
      gear4music: "£166.00",
      musicstore: "€179.00"
    }
  },
  98: {
    prices: {
      amazon: "$103.50",
      zzounds: "$109.99",
      andertons: "£89.99",
      gear4music: "£84.20",
      musicstore: "€99.00"
    }
  },
  99: {
    prices: {
      amazon: "$99.99",
      zzounds: "$99.99",
      andertons: "£99.99",
      gear4music: "£99.00",
      musicstore: "€169.00"
    }
  },
  100: {
    prices: {
      amazon: "$129.00",
      andertons: "£95.00",
      gear4music: "£95.00",
      musicstore: "€110.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--TCEHALLOFFAME2"
    },
    oos: [
      "zzounds"
    ]
  },
  102: {
    prices: {
      amazon: "$229.00",
      andertons: "£299.00",
      gear4music: "£239.00",
      musicstore: "€269.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--YAMFG800"
    },
    oos: [
      "zzounds"
    ]
  },
  104: {
    prices: {
      amazon: "$3,499.99",
      andertons: "£3,599.00",
      musicstore: "€3,499.00",
      gear4music: "£3,199.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--MRTD28"
    },
    oos: ["zzounds"]
  },
  105: {
    prices: {
      amazon: "$549.00",
      zzounds: "$549.00",
      andertons: "£436.00",
      gear4music: "£469.00",
      musicstore: "€599.00"
    }
  },
  106: {
    prices: {
      amazon: "$899.99",
      zzounds: "$899.99",
      andertons: "£845.00",
      gear4music: "£856.00",
      musicstore: "€999.00"
    }
  },
  107: {
    prices: {
      amazon: "$469.00",
      zzounds: "$469.00",
      andertons: "£398.00",
      gear4music: "£399.00",
      musicstore: "€449.00"
    }
  },
  108: {
    prices: {
      amazon: "$909.99",
      zzounds: "$909.99",
      gear4music: "£659.00",
      musicstore: "€611.00"
    },
    oos: [
      "andertons"
    ]
  },
  109: {
    prices: {
      amazon: "$1,781.01",
      zzounds: "$1,899.00",
      andertons: "£1,333.00",
      gear4music: "£1,325.00",
      musicstore: "€1,699.00"
    }
  },
  110: {
    prices: {
      amazon: "$749.00",
      andertons: "£599.00",
      gear4music: "£529.00",
      musicstore: "€599.00"
    }
  },
  112: {
    prices: {
      amazon: "$165.00",
      zzounds: "$179.00",
      gear4music: "£192.25",
      musicstore: "€299.00",
      andertons: "£199.00"
    }
  },
  113: {
    prices: {
      gear4music: "£594.00",
      amazon: "$599.00",
      andertons: "£549.00",
      zzounds: "$599.00",
      musicstore: "€599.00",
      pluginboutique: "€834.90"
    },
    pbCur: {
      us: "$805.00",
      uk: "£640.70"
    },
  },
  114: {
    prices: {
      gear4music: "£479.00",
      amazon: "$579.99",
      andertons: "£479.00",
      zzounds: "$579.99",
      musicstore: "€569.00",
      pluginboutique: "€583.83",
      thomann: "€549.00"
    },
    pbCur: {
      us: "$579.99",
      uk: "£461.61"
    },
    urls: {
      thomann: "https://go.linkapprove.com/DA7r9kP1Q"
    }
  },
  115: {
    prices: {
      andertons: "£299.00",
      gear4music: "£245.00",
      pluginboutique: "€289.19"
    },
    pbCur: {
      us: "$299.00",
      uk: "£237.97"
    },
  },
  116: {
     prices: {amazon: "$199.00",
       andertons: "£165.00",
       gear4music: "£165.00",
       musicstore: "€195.00",
      thomann: "€999.00"
    }
   },
  117: {
    prices: {amazon: "$249.00",
      zzounds: "$249.00",
      andertons: "£169.00",
      gear4music: "£194.00",
      musicstore: "€199.00",
      thomann: "€899.00"
    }
  },
  119: {
    prices: {
      pluginboutique: "€168.19"
    },
    pbCur: {
      us: "$166.79",
      uk: "£132.75"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--WAVSSLNAT"
    },
    oos: [
      "zzounds"
    ],
    na: [
      "gear4music",
      "musicstore"
    ]
  },
  120: {
    prices: {
      pluginboutique: "€99.83",
      zzounds: "$99.00",
      gear4music: "£74.99",
      amazon: "$119.00",
      musicstore: "€99.00",
      andertons: "£74.00"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
  },
  121: {
    prices: {
      pluginboutique: "€503.15",
      andertons: "£869.00",
      zzounds: "$999.00",
      gear4music: "£899.00"
    },
    pbCur: {
      us: "$999.00",
      uk: "£795.10"
    },
    oos: [
      "musicstore"
    ]
  },
  122: {
    prices: {
      pluginboutique: "€1,511.50",
      gear4music: "£1,299.00",
      musicstore: "€1,349.00",
      andertons: "£1,299.00"
    },
    pbCur: {
      us: "$1,399.00",
      uk: "£1,113.46"
    },
  },
  123: {
    prices: {
      gear4music: "£1,124.00",
      pluginboutique: "€1,259.40",
      andertons: "£1,124.00",
      zzounds: "$1,249.00",
      musicstore: "€1,249.00"
    },
    pbCur: {
      us: "$1,249.00",
      uk: "£994.08"
    },
  },
  124: {
    prices: {
      gear4music: "£729.00",
      amazon: "$879.99",
      zzounds: "$879.99",
      andertons: "£919.00",
      musicstore: "€859.00"
    }
  },
  126: {
    prices: {
      gear4music: "£1,742.00",
      amazon: "$1,839.99",
      zzounds: "$1,839.99",
      musicstore: "€1,799.00"
    },
    oos: [
      "andertons"
    ]
  },
  127: {
    prices: {
      amazon: "$1,099.00",
      zzounds: "$1,099.00",
      andertons: "£799.00",
      gear4music: "£799.00",
      musicstore: "€868.00"
    }
  },
  128: {
    prices: {
      amazon: "$469.99",
      zzounds: "$469.00",
      andertons: "£369.00",
      gear4music: "£369.00",
      musicstore: "€399.00"
    }
  },
  129: {
    prices: {
      amazon: "$404.40",
      zzounds: "$479.00",
      andertons: "£319.00",
      gear4music: "£358.00",
      musicstore: "€281.00"
    }
  },
  130: {
    prices: {
      gear4music: "£99.00",
      amazon: "$99.99",
      zzounds: "$99.99",
      andertons: "£95.00",
      musicstore: "€99.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Vox-Pathfinder-10-Guitar-Combo-Amp/AKV",
      musicstore: "https://www.musicstore.com/en_OE/EUR/VOX-Pathfinder-10-Combo/art-GIT0001104-000",
      amazon: "https://www.amazon.com/dp/B0000WS0RI",
      andertons: "https://www.andertons.co.uk/vox-pathfinder-10w-combo/",
      zzounds: "https://www.zzounds.com/item--VOXV9160"
    }
  },
  131: {
    prices: {
      amazon: "$349.00",
      zzounds: "$349.00",
      andertons: "£239.00",
      gear4music: "£238.00",
      musicstore: "€284.00"
    }
  },
  132: {
    prices: {
      andertons: "£859.00",
      gear4music: "£829.00",
      amazon: "$949.99",
      musicstore: "€884.00"
    }
  },
  133: {
    prices: {
      amazon: "$109.99",
      zzounds: "$109.99",
      andertons: "£109.99",
      gear4music: "£99.10",
      musicstore: "€104.00"
    }
  },
  134: {
    prices: {
      amazon: "$88.00",
      zzounds: "$119.99",
      andertons: "£85.00",
      gear4music: "£79.00",
      musicstore: "€95.00"
    }
  },
  135: {
    prices: {
      amazon: "$679.00",
      zzounds: "$679.00",
      andertons: "£679.00",
      gear4music: "£679.00",
      musicstore: "€699.00"
    }
  },
  136: {
    prices: {
      amazon: "$108.57",
      zzounds: "$115.99",
      andertons: "£119.99",
      gear4music: "£119.00",
      musicstore: "€139.00"
    }
  },
  137: {
    prices: {
      amazon: "$250.74",
      zzounds: "$325.00",
      andertons: "£225.00",
      gear4music: "£225.50",
      musicstore: "€279.00"
    }
  },
  138: {
    prices: {
      amazon: "$1,398.00",
      andertons: "£991.00",
      gear4music: "£1,037.00",
      musicstore: "€1,298.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/prodsearch?form=search&q=Behringer+X32+Compact"
    },
    oos: [
      "zzounds"
    ]
  },
  139: {
    prices: {
      gear4music: "£3,050.00",
      amazon: "$3,999.00",
      andertons: "£2,599.00",
      musicstore: "€2,990.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--AAHSQ5"
    },
    oos: [
      "zzounds"
    ]
  },
  140: {
    prices: {
      amazon: "$749.99",
      zzounds: "$769.99",
      andertons: "£496.00",
      gear4music: "£489.00",
      musicstore: "€599.00"
    }
  },
  141: {
    prices: {
      amazon: "$649.99",
      andertons: "£584.00",
      gear4music: "£584.00",
      musicstore: "€619.00",
      zzounds: "$699.99"
    }
  },
  142: {
    prices: {
      amazon: "$684.39",
      zzounds: "$699.99",
      andertons: "£489.00",
      gear4music: "£489.00",
      musicstore: "€611.00"
    }
  },
  143: {
    prices: {
      amazon: "$1,899.00",
      zzounds: "$1,899.00",
      andertons: "£1,469.00",
      gear4music: "£1,594.00",
      musicstore: "€1,679.00"
    }
  },
  144: {
    prices: {
      gear4music: "£286.00",
      andertons: "£249.00",
      zzounds: "$299.00",
      musicstore: "€299.00"
    }
  },
  145: {
    prices: {
      amazon: "$509.00",
      andertons: "£315.00",
      gear4music: "£315.00",
      musicstore: "€369.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/prodsearch?form=search&q=Behringer+XR18"
    },
    oos: [
      "zzounds"
    ]
  },
  146: {
    prices: {
      amazon: "$380.00",
      zzounds: "$379.99",
      andertons: "£281.00",
      gear4music: "£291.50",
      musicstore: "€349.00"
    }
  },
  147: {
    prices: {
      amazon: "$1,099.99",
      zzounds: "$1,199.99",
      andertons: "£829.00",
      gear4music: "£819.00",
      musicstore: "€1,059.00"
    }
  },
  148: {
    prices: {
      gear4music: "£2,009.00",
      andertons: "£1,452.00",
      musicstore: "€2,099.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--MIDM32RLIVE"
    },
    oos: [
      "zzounds"
    ]
  },
  149: {
    prices: {
      gear4music: "£504.00",
      amazon: "$675.00",
      zzounds: "$573.74",
      andertons: "£504.00",
      musicstore: "€599.00"
    }
  },
  150: {
    prices: {
      gear4music: "£188.50",
      amazon: "$268.00",
      andertons: "£169.00",
      musicstore: "€195.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--BEHX1222USB"
    },
    oos: [
      "zzounds"
    ]
  },
  151: {
    prices: {
      gear4music: "£407.00",
      amazon: "$374.99",
      musicstore: "€335.29"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--MACTHUMP215XT"
    },
    oos: [
      "andertons",
      "zzounds"
    ]
  },
  152: {
    prices: {
      amazon: "$1,232.49",
      zzounds: "$1,450.00",
      andertons: "£975.00",
      gear4music: "£975.00",
      musicstore: "€1,299.00"
    }
  },
  153: {
    prices: {
      amazon: "$399.00",
      zzounds: "$399.00",
      andertons: "£295.00",
      gear4music: "£315.00",
      musicstore: "€489.00"
    }
  },
  154: {
    prices: {
      amazon: "$390.99",
      andertons: "£394.00",
      gear4music: "£394.00",
      musicstore: "€366.47"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--YAMDBR12"
    },
    oos: [
      "zzounds"
    ]
  },
  155: {
    prices: {
      zzounds: "$1,849.99",
      andertons: "£1,949.00",
      gear4music: "£1,949.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-American-Professional-Precision-Bass-RW-3-Color-Sunburst/art-BAS0013322-000"
    }
  },
  156: {
    prices: {
      zzounds: "$1,899.99",
      andertons: "£1,899.00",
      gear4music: "£1,899.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-American-Professional-Jazz-Bass-RW-3-Color-Sunburst/art-BAS0013332-000"
    }
  },
  157: {
    prices: {
      amazon: "$529.99",
      andertons: "£419.00",
      gear4music: "£419.00",
      musicstore: "€488.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--SQU0374530?siid=262218"
    }
  },
  158: {
    prices: {
      amazon: "$351.49",
      andertons: "£249.00",
      gear4music: "£251.50",
      musicstore: "€299.00",
      zzounds: "$369.99"
    }
  },
  159: {
    prices: {
      amazon: "$419.99",
      zzounds: "$450.00",
      andertons: "£399.00",
      gear4music: "£397.00",
      musicstore: "€439.00"
    }
  },
  160: {
    prices: {
      amazon: "$379.99",
      zzounds: "$379.99",
      andertons: "£349.00",
      gear4music: "£296.00",
      musicstore: "€369.00"
    }
  },
  161: {
    prices: {
      amazon: "$399.99",
      zzounds: "$399.99",
      andertons: "£399.00",
      gear4music: "£399.00",
      musicstore: "€539.00"
    }
  },
  162: {
    prices: {
      andertons: "£749.00",
      gear4music: "£707.00",
      musicstore: "€756.00"
    }
  },
  163: {
    prices: {
      amazon: "$599.00",
      zzounds: "$599.00",
      andertons: "£349.00",
      gear4music: "£419.00"
    }
  },
  164: {
    prices: {
      amazon: "$649.00",
      zzounds: "$649.00",
      andertons: "£599.00",
      gear4music: "£599.00"
    },
    oos: [
      "musicstore"
    ]
  },
  165: {
    prices: {
      zzounds: "$649.00",

      amazon: "$599.00",
      musicstore: "€699.00"
    },
    oos: [
      "andertons"
    ]
  },
  166: {
    prices: {
      andertons: "£319.00",
      gear4music: "£349.00",
      amazon: "$399.00",
      musicstore: "€369.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--HOFIVB",
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FHofner-Ignition-Violin-Bass-Sunburst%2F8CKL"
    },
    oos: [
      "zzounds",
      "gear4music"
    ]
  },
  167: {
    prices: {
      amazon: "$53.95",
      zzounds: "$65.95",
      gear4music: "£44.99",
      musicstore: "€45.00",
      andertons: "£41.00"
    },
    urls: {
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fmogami-2534-quad-neglex-3m-xlrf-xlrm-mic-cable-neutrik-black-gold-xlr%2F",
      amazon: "https://www.amazon.com/dp/B0002E1P2G"
    }
  },
  170: {
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/G4M-Acoustics-Squarewave-4-Pack/5KYU"
    },
    oos: [
      "gear4music",
      "zzounds"
    ]
  },
  173: {
    prices: {
      gear4music: "£17.99",
      amazon: "$23.00",
      musicstore: "€17.90"
    },
    oos: [
      "andertons"
    ]
  },
  174: {
    prices: {
      amazon: "$3,599.99",
      zzounds: "$3,599.99",
      gear4music: "£3,699.99",
      andertons: "£2,999.00",
      musicstore: "€3,399.00"
    }
  },
  175: {
    prices: {
      gear4music: "£4,337.00",
      amazon: "$4,399.99",
      zzounds: "$4,399.99",
      andertons: "£3,899.00",
      musicstore: "€4,679.00"
    }
  },
  176: {
    prices: {
      amazon: "$3,299.00",
      zzounds: "$3,499.00",
      andertons: "£2,778.00",
      gear4music: "£2,850.00",
      musicstore: "€3,149.00"
    }
  },
  177: {
    prices: {
      amazon: "$2,995.00",
      gear4music: "£2,899.00"
    },
    oos: [
      "andertons",
      "musicstore"
    ]
  },
  178: {
    prices:{
      amazon: "$1,199.00",
      gear4music: "£1,159.00",
      musicstore: "€1,244.00"
    ,andertons:"£999.00"}
  },
  9011: {
    prices: {amazon: "$219.00", zzounds: "$219.00", gear4music: "£189.00", musicstore: "€219.00", andertons: "£189.00",
      thomann: "€149.00"
    },
    urls: {amazon: "https://www.amazon.com/dp/B0BXP4P1QJ?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--ADIID2?siid=399388",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Audient-iD2-MK3-10-in-6-out-USB-Audio-Interface/8LHA",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audient-iD2/art-PCM0019062-000",
      andertons: "https://www.andertons.co.uk/audient-id2-10in6out-high-performance-usb-audio-interface/",
      thomann: "https://www.thomann.de/intl/audient-id2.htm"
    }
  },
  9012: {
    prices: {amazon: "$219.00", zzounds: "$219.00", gear4music: "£142.00", musicstore: "€168.00", andertons: "£149.00",
      thomann: "€179.00"
    },
    urls: {amazon: "https://www.amazon.com/clp/B0HJDDFDH7?lv=shuf&channelId=500",
      zzounds: "https://www.zzounds.com/item--UADVOLT2G2?siid=394656",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Universal-Audio-Volt-2-Gen-2-Audio-Interface/8F8X",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Universal-Audio-Volt-2-Gen-2/art-PCM0019051-000",
      andertons: "https://www.andertons.co.uk/universal-audio-volt-2-gen-2-audio-interface/",
      thomann: "https://www.thomann.de/intl/universal-audio-volt-2-gen-2.htm"
    }
  },
  9013: {
    prices: {gear4music: "£510.00", musicstore: "€599.00", zzounds: "$499.00", amazon: "$595.00", andertons: "£438.00", reverb: "$599.00",
      thomann: "€699.00"
    },
    urls: {gear4music: "https://www.gear4music.com/Recording-and-Computers/Universal-Audio-Apollo-Solo-USB-Heritage-Edition-Desktop-Win/3RU4",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Universal-Audio-Apollo-Solo-USB-Heritage-Edition/art-PCM0016754-000",
      zzounds: "https://www.zzounds.com/item--UADAPOLLOSOLOUSB",
      amazon: "https://www.amazon.com/dp/B08NYL1J34",
      andertons: "https://www.andertons.co.uk/universal-audio-apollo-solo-heritage-edition-usb-audio-interface/",
      reverb: "https://reverb.com/p/universal-audio-apollo-solo-heritage-edition-usb-3-dot-0-audio-interface",
      thomann: "https://www.thomann.de/intl/universal-audio-apollo-solo-heritage.htm"
    }
  },
  9014: {
    prices: {gear4music: "£581.00", musicstore: "€549.00", zzounds: "$519.95", reverb: "$399.00",
      thomann: "€599.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Apogee-Duet-3-DSP-Audio-Interface/3X95",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Apogee-Duet-3-2X4-USB-C/art-PCM0016973-000",
      zzounds: "https://www.zzounds.com/item--APODUET3",
      amazon: "https://www.amazon.com/dp/B0947MR358",
      reverb: "https://reverb.com/p/apogee-duet-3-usb-c-audio-interface"
    },
    oos: ["gear4music"]
  },
  9015: {
    prices: {gear4music: "£685.00", musicstore: "€699.00", amazon: "$699.95", andertons: "£629.00", reverb: "$699.95",
      thomann: "€899.00"
    },
    urls: {gear4music: "https://www.gear4music.com/Recording-and-Computers/MOTU-Ultralite-MK5-Audio-Interface/3WU9",
      musicstore: "https://www.musicstore.com/en_OE/EUR/MOTU-UltraLite-MK5/art-PCM0016919-000",
      amazon: "https://www.amazon.com/dp/B091V1VWNB",
      andertons: "https://www.andertons.co.uk/motu-ultralite-mk5-18x22-usb-audio-interface-with-dsp-mixing-and-effects/",
      reverb: "https://reverb.com/p/motu-ultralite-mk5-usb-c-audio-interface",
      thomann: "https://www.thomann.de/intl/motu-ultralite-mk5.htm"
    }
  },
  180: {
    prices: {
      amazon: "$3,999.99",
      gear4music: "£2,954.00",
      musicstore: "€3,389.00"
    },
    oos: [
      "andertons"
    ]
  },
  181: {
    prices: {
      amazon: "$4,199.00",
      gear4music: "£3,120.00",
      musicstore: "€3,585.00"
    },
    oos: [
      "andertons"
    ]
  },
  182: {
    prices: {
      amazon: "$4,999.00",
      zzounds: "$3,999.00",
      andertons: "£3,821.00",
      gear4music: "£4,255.00",
      musicstore: "€3,640.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Universal-Audio-Apollo-x16-with-UAD-Analog-Classics/art-PCM0018211-000"
    }
  },
  183: {
    prices: {amazon: "$3,199.00",
      zzounds: "$3,199.00",
      andertons: "£2,434.00",
      gear4music: "£2,213.00",
      musicstore: "€2,899.00",
      thomann: "€1999.00"
    }
  },
  185: {
    prices: {
      amazon: "$2,299.99",
      zzounds: "$2,299.99",
      andertons: "£2,199.00",
      gear4music: "£2,165.00",
      musicstore: "€2,349.00"
    }
  },
  186: {
    prices: {
      gear4music: "£2,599.00",
      amazon: "$2,749.00",
      zzounds: "$2,549.00",
      andertons: "£2,599.00",
      musicstore: "€2,015.97"
    }
  },
  187: {
    prices: {
      gear4music: "£2,599.00",
      amazon: "$3,499.00",
      zzounds: "$3,499.00",
      andertons: "£2,566.00",
      musicstore: "€3,079.00"
    }
  },
  188: {
    prices: {
      amazon: "$1,699.00",
      zzounds: "$1,699.00",
      andertons: "£1,399.00",
      gear4music: "£1,399.00",
      musicstore: "€1,599.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/AKAI-Professional-MPC-Live-III/art-SYN0009363-000"
    }
  },
  191: {
    prices: {
      gear4music: "£363.00",
      amazon: "$479.00",
      zzounds: "$479.00",
      musicstore: "€379.00"
    },
    oos: [
      "andertons"
    ]
  },
  192: {
    prices: {
      amazon: "$424.99",
      zzounds: "$499.00",
      andertons: "£449.00",
      gear4music: "£449.00",
      musicstore: "€525.00"
    }
  },
  193: {
    prices: {
      gear4music: "£374.00",
      amazon: "$499.99",
      zzounds: "$499.99",
      andertons: "£349.00",
      musicstore: "€399.00"
    }
  },
  194: {
    prices: {
      amazon: "$199.00",
      zzounds: "$299.00",
      andertons: "£272.00",
      gear4music: "£273.50",
      musicstore: "€309.00"
    }
  },
  195: {
    prices: {
      amazon: "$119.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Elgato-WAVE3-Microphone/43BD"
    },
    oos: [
      "andertons",
      "gear4music"
    ]
  },
  196: {
    prices: {
      amazon: "$99.00",
      zzounds: "$119.00",
      andertons: "£79.00",
      gear4music: "£82.60",
      musicstore: "€98.00",
      thomann: "€95.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/XWKhNMjC7"
    }
  },
  197: {
    prices: {
      amazon: "$99.00",
      zzounds: "$86.00",
      andertons: "£86.00",
      gear4music: "£61.00",
      musicstore: "€75.00"
    }
  },
  198: {
    prices: {
      gear4music: "£106.50",
      amazon: "$79.00",
      zzounds: "$109.00",
      andertons: "£97.00",
      musicstore: "€119.00"
    }
  },
  199: {
    prices: {
      gear4music: "£319.00",
      amazon: "$399.00",
      zzounds: "$499.00",
      andertons: "£299.00",
      musicstore: "€389.00"
    }
  },
  200: {
    prices: {
      amazon: "$204.99",
      zzounds: "$219.99",
      andertons: "£219.00",
      gear4music: "£196.00",
      musicstore: "€229.00"
    }
  },
  201: {
    prices: {
      amazon: "$83.90",
      andertons: "£58.00",
      gear4music: "£58.00",
      musicstore: "€66.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--TCEDITTO"
    },
    oos: [
      "zzounds"
    ]
  },
  202: {
    prices: {
      amazon: "$599.99",
      zzounds: "$599.99",
      andertons: "£499.00",
      gear4music: "£526.00",
      musicstore: "€599.00"
    }
  },
  203: {
    prices: {
      amazon: "$228.50",
      zzounds: "$229.99",
      gear4music: "£199.00",
      musicstore: "€259.00",
      andertons: "£219.00"
    }
  },
  204: {
    prices: {
      gear4music: "£284.00",
      amazon: "$349.99",
      zzounds: "$384.99",
      andertons: "£309.00",
      musicstore: "€295.00"
    }
  },
  205: {
    prices: {
      gear4music: "£419.00",
      amazon: "$449.00",
      zzounds: "$499.00",
      andertons: "£439.00",
      musicstore: "€495.00"
    }
  },
  206: {
    prices: {
      amazon: "$1,599.00",
      zzounds: "$1,599.00",
      andertons: "£1,399.00",
      gear4music: "£1,399.00",
      musicstore: "€1,799.00",
      thomann: "€1,699.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/er2EWnZSb"
    }
  },
  207: {
    prices: {
      amazon: "$1,762.00",
      andertons: "£1,069.00",
      gear4music: "£1,099.00",
      musicstore: "€1,279.00",
      thomann: "€1,699.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/SNMfMsi6R"
    }
  },
  208: {
    prices: {
      amazon: "$849.00",
      zzounds: "$899.00",
      andertons: "£709.00",
      gear4music: "£709.28",
      musicstore: "€729.00",
      thomann: "€749.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/wMZWZUniC"
    }
  },
  209: {
    prices: {
      amazon: "$1,399.00",
      andertons: "£879.00",
      musicstore: "€1,199.00",
      thomann: "€1,299.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Austrian-Audio-OC818-Studio-Set-Black/4PIK",
      zzounds: "https://www.zzounds.com/a--925521/item--AAUOC818STUDSET",
      thomann: "https://go.linkapprove.com/CDSRppxn5"
    },
    oos: [
      "zzounds",
      "gear4music"
    ]
  },
  210: {
    prices: {
      amazon: "$219.00",
      zzounds: "$219.00",
      andertons: "£149.00",
      gear4music: "£149.50",
      musicstore: "€149.00",
      thomann: "€169.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/WrSUUGIi5"
    }
  },
  211: {
    prices: {
      gear4music: "£377.00",
      amazon: "$399.00",
      zzounds: "$399.00",
      andertons: "£372.00",
      musicstore: "€349.00",
      thomann: "€359.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--BEYM201TG",
      thomann: "https://go.linkapprove.com/gpiACrnre"
    }
  },
  212: {
    prices: {
      gear4music: "£196.00",
      amazon: "$219.00",
      zzounds: "$219.00",
      andertons: "£193.00",
      musicstore: "€209.00",
      thomann: "€199.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/cZQMPBNnw"
    }
  },
  213: {
    prices: {
      amazon: "$199.00",
      zzounds: "$199.00",
      andertons: "£179.00",
      gear4music: "£185.50",
      musicstore: "€219.00",
      thomann: "€229.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/v74V4DNwW"
    }
  },
  214: {
    prices: {
      zzounds: "$159.00",
      andertons: "£112.00",
      gear4music: "£111.00",
      musicstore: "€139.00",
      thomann: "€149.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/ka1JGYwG2"
    }
  },
  215: {
    prices: {
      gear4music: "£532.00",
      amazon: "$660.00",
      andertons: "£405.00",
      thomann: "€599.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--DPAVO4099D",
      thomann: "https://go.linkapprove.com/dAPnEnCUo"
    },
    oos: [
      "zzounds"
    ]
  },
  216: {
    prices: {
      gear4music: "£1,016.00",
      amazon: "$1,699.00",
      andertons: "£899.00",
      musicstore: "€1,249.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--RCFNX912SMA"
    },
    oos: [
      "zzounds"
    ]
  },
  217: {
    prices: {
      gear4music: "£918.00",
      amazon: "$949.00",
      zzounds: "$949.00",
      andertons: "£787.00",
      musicstore: "€929.00"
    }
  },
  218: {
    prices: {amazon: "$669.99",
      zzounds: "$670.00",
      andertons: "£463.00",
      gear4music: "£463.00",
      musicstore: "€586.00",
      thomann: "€299.00"
    }
  },
  219: {
    prices: {
      gear4music: "£568.00",
      amazon: "$696.99",
      zzounds: "$845.00",
      andertons: "£555.00",
      musicstore: "€749.00"
    }
  },
    222: {},
  226: {
    prices: {
      amazon: "$179.00",
      zzounds: "$179.00",
      andertons: "£163.00",
      musicstore: "€175.00",
      gear4music: "£163.50",
      thomann: "€169.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/TPY16oq5q"
    }
  },
227: {
    prices: {
      gear4music: "£153.50",
      amazon: "$199.95",
      zzounds: "$199.95",
      andertons: "£148.00",
      musicstore: "€179.00"
    }
  },
228: {
    prices: {
      gear4music: "£148.25",
      amazon: "$214.00",
      zzounds: "$219.00",
      andertons: "£149.00",
      musicstore: "€153.00"
    }
  },
229: {
    prices: {
      gear4music: "£249.00",
      amazon: "$249.00",
      zzounds: "$249.00",
      andertons: "£249.00",
      musicstore: "€315.00"
    }
  },
230: {
    prices: {
      gear4music: "£75.00",
      amazon: "$131.60",
      zzounds: "$139.00",
      andertons: "£99.00",
      musicstore: "€89.00"
    }
  },
231: {
    prices: {
      amazon: "$259.00",
      andertons: "£236.00",
      gear4music: "£236.50",
      musicstore: "€225.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--AUDOM7"
    },
    oos: [
      "zzounds"
    ]
  },
232: {
    prices: {
      amazon: "$169.00",
      zzounds: "$169.00",
      andertons: "£129.00",
      gear4music: "£139.00",
      musicstore: "€189.00"
    }
  },
  233: {
    prices: {
      amazon: "$2,199.99",
      zzounds: "$2,199.99",
      andertons: "£1,599.00",
      gear4music: "£1,770.00",
      musicstore: "€1,931.93"
    }
  },
  234: {
    prices: {
      amazon: "$3,499.00",
      zzounds: "$3,849.00",
      andertons: "£2,549.00",
      musicstore: "€2,898.00"
    },
    urls: {
      musicstore: "https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=https%3A%2F%2Fwww.musicstore.com%2Fen_OE%2FEUR%2FRCF-SUB-8004-AS-18-%2Fart-PAH0014398-000"
    },
    oos: [
      "gear4music"
    ]
  },
  235: {
    prices: {
      amazon: "$999.00",
      zzounds: "$1,099.00",
      andertons: "£803.00",
      gear4music: "£848.00",
      musicstore: "€1,100.00"
    }
  },
  236: {
    prices: {
      gear4music: "£1,139.00",
      amazon: "$1,349.00",
      zzounds: "$1,499.00",
      andertons: "£1,149.00",
      musicstore: "€1,399.00"
    }
  },
  237: {
    prices: {
      gear4music: "£1,452.00",
      amazon: "$1,739.99",
      andertons: "£1,452.00",
      musicstore: "€1,999.00"
    }
  },
  238: {
    prices: {
      pluginboutique: "€102.85",
      gear4music: "£74.00",
      amazon: "$99.00",
      musicstore: "€95.00"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    oos: [
      "andertons"
    ]
  },
  239: {
    prices: {amazon: "$438.50",
      zzounds: "$488.00",
      andertons: "£386.00",
      gear4music: "£366.00",
      musicstore: "€385.00",
      thomann: "€499.00"
    }
  },
  240: {
    prices: {
      gear4music: "£358.00",
      amazon: "$499.99",
      zzounds: "$459.99",
      musicstore: "€269.00"
    },
    oos: [
      "andertons"
    ]
  },
  243: {
    prices: {
      amazon: "$159.99",
      musicstore: "€199.00"
    },
    oos: [
      "andertons"
    ]
  },
  244: {
    prices: {
      gear4music: "£239.50",
      amazon: "$249.00",
      zzounds: "$229.00",
      musicstore: "€293.28"
    },
    oos: [
      "andertons"
    ]
  },
  246: {
    prices: {
      amazon: "$169.99"
    },
    oos: [
      "andertons"
    ]
  },
  247: {
    prices: {
      amazon: "$799.99",
      zzounds: "$799.00",
      andertons: "£521.00",
      musicstore: "€649.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Mackie-DLZ-Creator-Digital-Streaming-Mixer/5NE6"
    }
  },
  248: {
    prices: {
      amazon: "$529.00",
      zzounds: "$595.00",
      andertons: "£519.00",
      gear4music: "£519.00",
      musicstore: "€635.00"
    }
  },
  249: {
    prices: {
      amazon: "$219.00",
      musicstore: "€259.00"
    }
  },
  250: {
    prices: {
      gear4music: "£261.50",
      amazon: "$260.00",
      zzounds: "$260.00",
      andertons: "£258.00",
      musicstore: "€335.29"
    }
  },
  251: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/lark-m2",
        p: "€92.00"
      },
      us: {
        u: "https://store.hollyland.com/products/lark-m2",
        p: "$68.40"
      },
      uk: {
        u: "https://uk.hollyland.com/products/lark-m2",
        p: "£78.00"
      }
    },
    prices: {
      amazon: "$76.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  252: {
    prices: {
      gear4music: "£165.00",
      amazon: "$173.85",
      zzounds: "$190.00",
      andertons: "£169.00",
      musicstore: "€199.00"
    }
  },
  253: {
    prices: {
      amazon: "$109.99"
    },
    oos: [
      "andertons",
      "musicstore"
    ]
  },
  254: {
    prices: {
      musicstore: "€99.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/DJI-Mic-Mini-2-2-TX-1-RX-Charging-Case-/art-REC0017234-000"
    }
  },
  255: {
    prices: {
      amazon: "$449.99",
      zzounds: "$519.99",
      andertons: "£473.00",
      gear4music: "£473.00",
      musicstore: "€499.00"
    }
  },
  256: {
    prices: {
      amazon: "$799.00",
      zzounds: "$799.00",
      andertons: "£719.00",
      gear4music: "£719.00",
      musicstore: "€829.00"
    }
  },
  257: {
    prices: {
      gear4music: "£339.00",
      amazon: "$399.00",
      zzounds: "$399.00",
      andertons: "£329.00",
      musicstore: "€461.34"
    }
  },
  258: {
    prices: {
      gear4music: "£249.99",
      amazon: "$249.99",
      zzounds: "$199.99",
      andertons: "£249.00",
      musicstore: "€269.00"
    }
  },
  259: {
    prices: {
      gear4music: "£399.00",
      amazon: "$499.99",
      zzounds: "$599.99",
      andertons: "£399.00",
      musicstore: "€498.00"
    }
  },
  262: {
    prices: {amazon: "$129.99",
      zzounds: "$179.00",
      andertons: "£91.00",
      gear4music: "£94.00",
      musicstore: "€115.00",
      thomann: "€129.00"
    }
  },
  263: {
    prices: {amazon: "$299.00",
      zzounds: "$299.00",
      andertons: "£225.00",
      gear4music: "£234.00",
      musicstore: "€234.45",
      thomann: "€279.00"
    }
  },
  264: {
    prices: {
      gear4music: "£329.99",
      amazon: "$349.99"
    },
    oos: [
      "andertons"
    ]
  },
  265: {
    prices: {
      amazon: "$149.90"
    },
    oos: [
      "andertons"
    ]
  },
  659: {
    prices: {
      gear4music: "£110.25",
      musicstore: "€158.00",
      andertons: "£153.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/TC-Helicon-GoXLR-Mini/3R1T",
      amazon: "https://www.amazon.com/Helicon-Online-Broadcast-Interface-Preamp/dp/B07XH41DLN",
      musicstore: "https://www.musicstore.com/en_OE/EUR/TC-Helicon-GoXLR-Mini/art-REC0014497-000",
      zzounds: "https://www.zzounds.com/item--TCEGOXLRMINI",
      andertons: "https://www.andertons.co.uk/tc-helicon-go-xlr-mini-in-white/"
    },
    oos: ["zzounds","andertons"]
  },
  661: {
    prices: {
      andertons: "£101.00",
      zzounds: "$299.00",
      musicstore: "€329.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Mackie-MainStream-Streaming-Interface/651X",
      zzounds: "https://www.zzounds.com/item--MACMAINSTREAM",
      andertons: "https://www.andertons.co.uk/mackie-mainstream-live-streaming-video-capture-interface/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Mackie-MainStream/art-LIG0019371-000"
    }
  },
  662: {
    prices: {
      musicstore: "€459.00",
      andertons: "£405.00",
      zzounds: "$499.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-AG08-BL/art-REC0016318-000",
      andertons: "https://www.andertons.co.uk/yamaha-ag08-bl/",
      zzounds: "https://www.zzounds.com/item--YAMAG08"
    }
  },
  663: {
    prices: {
      gear4music: "£371.00",
      andertons: "£368.00",
      zzounds: "$499.00",
      musicstore: "€449.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Tascam-Mixcast-4-Podcast-Recording-Console/41NY",
      andertons: "https://www.andertons.co.uk/tascam-mixcast-4-podcast-recording-console-with-built-in-recorder-usb-interface/",
      zzounds: "https://www.zzounds.com/item--TASMIXCAST4",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Tascam-Mixcast-4/art-REC0015460-000"
    },
    oos: ["andertons"]
  },
  664: {
    prices: {
      gear4music: "£157.00",
      andertons: "£157.00",
      zzounds: "$179.00",
      musicstore: "€172.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Zoom-Podtrak-P4Next-Podcasting-Interface/7TPP",
      andertons: "https://www.andertons.co.uk/podtrak-p4next--next-generation-podcast-recorder/",
      zzounds: "https://www.zzounds.com/item--ZOOZP4NEXT",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Zoom-PodTrak-P4next-4-Track-Podcast-Recorder/art-REC0017137-000"
    },
    oos: ["andertons"]
  },
   666: {
    prices: {
      amazon: "$169.00",
      zzounds: "$169.00",
      andertons: "£141.00",
      gear4music: "£141.00",
      musicstore: "€209.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Rode-NT-USBplus/58QD",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Rode-NT-USB-/art-REC0016237-000"
    }
  },
     670: {
    prices: {
      amazon: "$169.00",
      andertons: "£69.00",
      gear4music: "£69.00",
      musicstore: "€115.00"
    },
    urls: { zzounds: "https://www.zzounds.com/prodsearch?form=search&q=sE+Electronics+Neom",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/sE-Electronics-NEOM-USB-Condenser-Microphone/4OZA",
      andertons: "https://www.andertons.co.uk/se-electronics-neom-usb-cardioid-condenser-microphone/?search_query=sE%20Electronics%20NEOM%20USB",
      musicstore: "https://www.musicstore.com/en_OE/EUR/sE-electronics-NEOM/art-REC0015955-000"
     }, oos: [ "zzounds" ] },
  266: {
    prices: {
      gear4music: "£1,180.00",
      amazon: "$1,749.00",
      zzounds: "$1,749.00",
      andertons: "£1,180.00",
      musicstore: "€1,398.00"
    }
  },
  267: {
    prices: {
      amazon: "$419.99",
      zzounds: "$989.00",
      andertons: "£859.00",
      gear4music: "£875.00",
      musicstore: "€959.00"
    }
  },
  268: {
    prices: {
      amazon: "$1,699.95"
    },
    oos: [
      "andertons"
    ]
  },
  269: {
    prices: {
      amazon: "$989.00",
      zzounds: "$999.00",
      andertons: "£866.00",
      gear4music: "£902.00",
      musicstore: "€1,049.00"
    }
  },
  270: {
    prices: {
      amazon: "$219.99"
    },
    oos: [
      "andertons",
      "musicstore"
    ]
  },
  271: {
    prices: {
      amazon: "$499.00",
      andertons: "£449.00",
      gear4music: "£425.00",
      musicstore: "€485.00",
      zzounds: "$499.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--TAYGSMINISV2"
    }
  },
  272: {
    prices: {
      amazon: "$879.99",
      andertons: "£699.00",
      gear4music: "£749.00",
      musicstore: "€789.00"
    }
  },
  273: {
    prices: {
      amazon: "$879.99",
      andertons: "£699.00",
      gear4music: "£706.00",
      musicstore: "€799.00"
    }
  },
  274: {
    prices: {
      gear4music: "£309.00",
      amazon: "$239.99",
      musicstore: "€335.29"
    },
    oos: [
      "andertons"
    ]
  },
  275: {
    prices: {
      gear4music: "£349.00",
      amazon: "$329.99",
      musicstore: "€399.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--TRAULNY"
    },
    oos: [
      "andertons",
      "zzounds"
    ]
  },
  276: {
    prices: {
      gear4music: "£95.00",
      amazon: "$69.99",
      zzounds: "$99.99",
      musicstore: "€98.00"
    },
    oos: [
      "andertons"
    ]
  },
  277: {
    prices: {
      amazon: "$69.99"
    },
    oos: [
      "andertons"
    ]
  },
  278: {
    prices: {
      amazon: "$67.99"
    },
    oos: [
      "andertons"
    ]
  },
  279: {
    prices: {
      amazon: "$54.99"
    },
    oos: [
      "andertons"
    ]
  },
  280: { prices: { amazon: "$59.99" }, urls: { amazon: "https://www.amazon.com/dp/B0CT787NLW?tag=topmusicg-20" } },
  281: {
    prices: {
      amazon: "$45.00",
      zzounds: "$44.99",
      gear4music: "£39.00",
      musicstore: "€35.29"
    },
    oos: [
      "andertons"
    ]
  },
  284: {
    prices: {
      amazon: "$30.00"
    },
    oos: [
      "andertons"
    ]
  },
  286: {
    prices: {
      gear4music: "£135.50",
      amazon: "$159.00",
      andertons: "£129.00",
      musicstore: "€145.00",
      zzounds: "$159.00"
    }
  },
  287: {
    prices: {
      amazon: "$19.99",
      zzounds: "$19.99",
      gear4music: "£17.00",
      musicstore: "€15.97"
    },
    oos: [
      "andertons"
    ]
  },
  289: {
    prices: {
      amazon: "$32.99"
    },
    oos: [
      "andertons"
    ]
  },
  290: {
    prices: {
      musicstore: "€135.00",
      gear4music: "£99.99",
      amazon: "$149.00",
      zzounds: "$109.00"
    },
    oos: [
      "andertons"
    ],
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Rode-X-XCM-50/art-REC0016293-000"
    }
  },
  291: {
    prices: {
      amazon: "$168.00",
      zzounds: "$169.00",
      andertons: "£111.00",
      musicstore: "€135.00"
    },
    urls: {
      // G4M sigue en la fila pero SIN precio (agotado); la URL real se conserva para
      // que la fila "Agotado" enlace a la ficha del producto, no a la home.
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Audio-Technica-AT2020USBX-Cardioid-Condenser-Microphone/528M",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audio-Technica-AT2020USB-X-USB-Condenser-Mic-with-Stand-Black-/art-REC0016176-000",
      andertons: "https://www.andertons.co.uk/audio-technica-at2020usb-x-cardioid-condenser-mic-with-headphone-amp/"
    },
    oos: [
      "gear4music",
      "zzounds"
    ]
  },
  292: {
    prices: {
      amazon: "$103.00",
      zzounds: "$105.00",
      gear4music: "£84.20",
      andertons: "£85.00",
      musicstore: "€95.00"
    }
  },
  293: {
    prices: {
      gear4music: "£299.00",
      amazon: "$329.99",
      zzounds: "$369.99",
      andertons: "£299.00",
      musicstore: "€320.00"
    }
  },
  294: {
    prices: {
      gear4music: "£279.00",
      amazon: "$279.00",
      zzounds: "$349.00",
      musicstore: "€377.31",
      andertons: "£269.00"
    }
  },
  295: {
    prices: {
      amazon: "$295.99"
    },
    oos: [
      "andertons"
    ]
  },
  296: {
    prices: {
      amazon: "$699.00",
      andertons: "£799.00"
    }
  },
  297: {
    prices: {
      amazon: "$154.00",
      zzounds: "$159.00",
      andertons: "£119.99",
      gear4music: "£119.99",
      musicstore: "€128.00",
      thomann: "€149.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/FFfe5wMPv"
    }
  },
  298: {
    prices: {
      amazon: "$159.00",
      zzounds: "$159.00",
      andertons: "£159.00",
      musicstore: "€179.00",
      gear4music: "£166.00"
    }
  },
  299: {
    prices: {
      gear4music: "£104.99",
      amazon: "$198.00",
      zzounds: "$199.00",
      andertons: "£159.00",
      musicstore: "€143.00"
    }
  },
  300: {
    prices: {
      andertons: "£499.00",
      amazon: "$599.00",
      zzounds: "$599.00",
      musicstore: "€599.00",
      gear4music: "£499.00"
    }
  },
  301: {
    prices: {
      zzounds: "$599.99",
      andertons: "£629.00",
      gear4music: "£629.00",
      musicstore: "€699.00",
      amazon: "$599.99"
    }
  },
  302: {
    prices: {
      gear4music: "£499.00",
      amazon: "$599.99",
      zzounds: "$299.99",
      andertons: "£249.00",
      musicstore: "€489.00"
    }
  },
  303: {
    prices: {
      gear4music: "£277.00",
      amazon: "$395.00",
      andertons: "£288.00",
      musicstore: "€299.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--GEN8010APM"
    },
    oos: [
      "zzounds"
    ]
  },
  304: {
    prices: {
      andertons: "£449.00",
      gear4music: "£499.00",
      amazon: "$599.00",
      musicstore: "€649.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--KAAINUNF"
    },
    oos: [
      "zzounds"
    ]
  },
  305: {
    prices: {
      gear4music: "£504.42",
      amazon: "$593.75",
      zzounds: "$599.00",
      andertons: "£499.00",
      musicstore: "€469.00"
    }
  },
  306: {
    prices: {
      gear4music: "£267.50",
      amazon: "$289.99",
      zzounds: "$349.99",
      andertons: "£260.00",
      musicstore: "€251.26"
    }
  },
  307: {
    prices: {
      amazon: "$349.00",
      zzounds: "$349.00",
      andertons: "£276.99",
      gear4music: "£259.00",
      musicstore: "€349.00"
    }
  },
  308: {
    prices: {
      gear4music: "£650.00",
      amazon: "$799.99",
      zzounds: "$799.99",
      andertons: "£609.00",
      musicstore: "€399.00"
    }
  },
  309: {
    prices: {
      amazon: "$139.99"
    },
    oos: [
      "andertons"
    ]
  },
  310: {
    prices: {
      amazon: "$319.99",
      zzounds: "$319.99",
      gear4music: "£229.00",
      musicstore: "€269.00",
      andertons: "£239.00"
    }
  },
  311: {
    prices: {
      amazon: "$499.99",
      zzounds: "$499.99",
      gear4music: "£379.00",
      musicstore: "€455.00",
      andertons: "£399.00"
    }
  },
  312: {
    prices: {
      amazon: "$949.00",
      zzounds: "$949.00",
      andertons: "£799.00",
      gear4music: "£829.00",
      musicstore: "€699.00"
    }
  },
  313: {
    prices: {
      gear4music: "£145.00",
      amazon: "$249.99",
      zzounds: "$249.99",
      andertons: "£139.00",
      musicstore: "€179.00"
    }
  },
  314: {
    prices: {
      gear4music: "£398.00",
      amazon: "$419.99",
      andertons: "£399.00",
      musicstore: "€399.00"
    }
  },
  315: {
    prices: {
      gear4music: "£295.00",
      amazon: "$259.99",
      zzounds: "$279.99",
      andertons: "£299.00",
      musicstore: "€329.00"
    }
  },
  316: {
    prices: {
      amazon: "$449.99",
      zzounds: "$449.99",
      andertons: "£449.00",
      musicstore: "€499.00",
      gear4music: "£419.00"
    }
  },
  317: {
    prices: {
      zzounds: "$1,149.00",
      andertons: "£999.00"
    },
    oos: [
      "gear4music"
    ]
  },
  318: {
    prices: {
      gear4music: "£1,690.00",
      amazon: "$2,199.99",
      zzounds: "$2,199.99",
      andertons: "£1,699.00",
      musicstore: "€2,099.00"
    }
  },
  319: {
    prices: {
      amazon: "$2,275.00",
      zzounds: "$2,629.00",
      andertons: "£2,699.00",
      musicstore: "€2,499.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/ESP-E-II-Eclipse-Tobacco-Sunburst/273H",
      andertons: "https://www.andertons.co.uk/esp-e-ii-eclipse-db-gransp-granite-sparkle/"
    },
    oos: [
      "andertons"
    ]
  },
  321: {
    prices: {
      gear4music: "£511.00",
      amazon: "$549.00",
      zzounds: "$549.00",
      andertons: "£508.00",
      musicstore: "€522.00",
      thomann: "€549.00"
    },
    urls: {
      thomann: "https://go.linkapprove.com/GT3vKq8jZ"
    }
  },
  323: {
    prices: {
      amazon: "$99.00",
      zzounds: "$99.99",
      andertons: "£91.00",
      gear4music: "£91.30",
      musicstore: "€99.00"
    }
  },
  324: {
    prices: {
      amazon: "$129.99",
      zzounds: "$129.99",
      andertons: "£99.00",
      gear4music: "£102.00",
      musicstore: "€99.00"
    }
  },
  325: {
    prices: {
      gear4music: "£380.00",
      amazon: "$549.00",
      zzounds: "$549.00",
      musicstore: "€503.36",
      andertons: "£379.00"
    }
  },
  326: {
    prices: {
      gear4music: "£399.00",
      andertons: "£399.00",
      zzounds: "$599.00"
    }
  },
   328: {
    prices: {gear4music: "£139.99",
      amazon: "$219.00",
      zzounds: "$219.00",
      andertons: "£152.00",
      musicstore: "€199.16",
      thomann: "€99.00"
    }
  },
  329: {
    prices: {
      amazon: "$199.00",
      zzounds: "$218.00",
      andertons: "£164.00",
      gear4music: "£164.00"
    },
    oos: [
      "musicstore"
    ]
  },
  330: {
    prices: {
      gear4music: "£16.80",
      amazon: "$20.99",
      andertons: "£16.00",
      musicstore: "€22.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--BEHXM8500"
    },
    oos: [
      "zzounds"
    ]
  },
  331: {
    prices: {
      andertons: "£3,579.00",
      musicstore: "€3,669.00"
    }
  },
  332: {
    prices: {
      gear4music: "£540.00",
      amazon: "$599.00",
      zzounds: "$599.00",
      andertons: "£525.00",
      musicstore: "€472.44"
    }
  },
  333: {
    prices: {
      gear4music: "£246.00",
      amazon: "$459.99",
      zzounds: "$460.00",
      andertons: "£246.00",
      musicstore: "€359.00"
    }
  },
  334: {
    prices: {
      gear4music: "£1,708.00",
      amazon: "$3,299.99",
      zzounds: "$3,299.99",
      andertons: "£1,499.00",
      musicstore: "€2,499.00"
    }
  },
  335: {
    prices: {
      amazon: "$999.99",
      zzounds: "$744.95"
    },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Korg-Soundlink-MW1608-Hybrid-Mixer/38AJ"
    },
    oos: [
      "musicstore",
      "andertons",
      "gear4music"
    ]
  },
  337: {
    prices: {
      gear4music: "£1,565.79",
      amazon: "$1,999.00",
      zzounds: "$1,999.00",
      andertons: "£1,565.00",
      musicstore: "€1,489.00"
    }
  },
  338: {
    prices: {
      andertons: "£1,019.00",
      musicstore: "€587.39"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Genelec-7050C-Subwoofer/8M",
      zzounds: "https://www.zzounds.com/a--925521/item--GEN7050CPM"
    },
    oos: [
      "gear4music",
      "zzounds"
    ]
  },
  339: {
    prices: {
      gear4music: "£739.00",
      amazon: "$999.00",
      zzounds: "$999.00",
      andertons: "£739.00",
      musicstore: "€839.34"
    }
  },
  340: {
    prices: {
      amazon: "$485.00",
      zzounds: "$485.00",
      andertons: "£472.00",
      gear4music: "£491.00",
      musicstore: "€478.15"
    }
  },
  341: {
    prices: {
      amazon: "$559.00",
      zzounds: "$641.52",
      gear4music: "£564.00",
      musicstore: "€574.79"
    },
    oos: [
      "andertons"
    ]
  },
  342: {
    prices: {
      amazon: "$329.95",
      zzounds: "$349.00",
      andertons: "£222.00",
      gear4music: "£223.50",
      musicstore: "€221.85"
    }
  },
  343: {
    prices: {
      amazon: "$269.00",
      zzounds: "$269.00",
      musicstore: "€293.28"
    },
    oos: [
      "andertons",
      "gear4music"
    ]
  },
  344: {
    prices: {
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  345: {
    prices: {
      gear4music: "£191.50",
      amazon: "$239.40",
      zzounds: "$239.40",
      andertons: "£219.00",
      musicstore: "€239.00"
    }
  },
  346: {
    prices: {
      gear4music: "£173.75",
      amazon: "$187.51",
      zzounds: "$219.00",
      musicstore: "€298.00"
    },
    oos: [
      "andertons"
    ]
  },
  347: {
    prices: {
      gear4music: "£180.82",
      zzounds: "$249.99",
      andertons: "£175.00",
      amazon: "$199.99",
      musicstore: "€235.00"
    }
  },
  348: {
    prices: {
      gear4music: "£482.39",
      zzounds: "$478.00",
      andertons: "£433.00",
      amazon: "$479.99"
    }
  },
  349: {
    prices: {
      amazon: "$1,090.00",
      zzounds: "$1,249.00",
      andertons: "£899.00",
      gear4music: "£881.00",
      musicstore: "€949.00"
    }
  },
  350: {
    prices: {
      zzounds: "$228.99",
      amazon: "$228.99"
    },
    oos: [
      "musicstore",
      "andertons"
    ]
  },
  352: {
    prices: {
      gear4music: "£179.00",
      amazon: "$189.00",
      zzounds: "$249.99",
      andertons: "£189.00",
      musicstore: "€158.80"
    }
  },
  353: {
    prices: {
      gear4music: "£499.00",
      amazon: "$529.99",
      musicstore: "€539.00"
    },
    oos: [
      "andertons"
    ]
  },
  354: {
    prices: {
      gear4music: "£499.00",
      andertons: "£379.00",
      amazon: "$599.00",
      musicstore: "€419.33"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--PAUSEP20F"
    },
    oos: [
      "zzounds"
    ]
  },
  355: {
    prices: {
      gear4music: "£339.00",
      musicstore: "€335.29"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B009WU5SV0?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/a--925521/item--EPIEE00"
    },
    oos: [
      "amazon",
      "zzounds",
      "andertons"
    ]
  },
  356: {
    prices: {
      gear4music: "£189.00",
      amazon: "$199.99",
      musicstore: "€219.00"
    },
    oos: [
      "andertons"
    ]
  },
  357: {
    prices: {
      gear4music: "£515.00",
      amazon: "$599.99",
      andertons: "£485.00",
      musicstore: "€604.20"
    }
  },
  358: {
    prices: {
      amazon: "$189.00",
      zzounds: "$189.00",
      musicstore: "€124.37"
    },
    oos: [
      "andertons"
    ]
  },
  359: {
    prices: {
      gear4music: "£87.70",
      amazon: "$94.99",
      musicstore: "€82.35"
    },
    oos: [
      "andertons"
    ]
  },
  360: {
    prices: {
      amazon: "$1,499.00",
      zzounds: "$1,499.00",
      musicstore: "€1,368.90"
    },
    oos: [
      "andertons"
    ]
  },
  361: {
    prices: {
      gear4music: "£886.00",
      amazon: "$999.00",
      zzounds: "$999.99",
      andertons: "£829.00",
      musicstore: "€755.46"
    }
  },
  362: {
    prices: {
      amazon: "$649.00",
      zzounds: "$649.00",
      andertons: "£479.00",
      gear4music: "£479.00",
      musicstore: "€599.00"
    }
  },
  363: {
    prices: {
      amazon: "$279.99",
      zzounds: "$279.99",
      gear4music: "£222.00",
      andertons: "£209.00",
      musicstore: "€269.00"
    }
  },
  364: {
    prices: {
      zzounds: "$1,049.99",
      andertons: "£799.00",
      gear4music: "£788.00",
      musicstore: "€798.00",
      thomann: "€899.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/beyerdynamic-M160-Double-Ribbon-Microphone/92T",
      thomann: "https://go.linkapprove.com/HP5KWo8Cr"
    }
  },
  365: {
    prices: {
      zzounds: "$519.00",
      andertons: "£323.00",
      gear4music: "£466.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/sE-Electronics-VR2-Active-Ribbon-Microphone/8C4S",
      zzounds: "https://www.zzounds.com/item--SEEVR2NG?siid=399661",
      andertons: "https://www.andertons.co.uk/se-electronics-vr2-ng-active-ribbon-microphone/",
      thomann: "https://go.linkapprove.com/k8wsb7Tkj"
    }
  },
  366: {
    prices: {
      amazon: "$99.95",
      zzounds: "$99.95",
      thomann: "€109.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--MXLR144HE",
      thomann: "https://go.linkapprove.com/h4aevsqeb"
    },
    oos: [
      "zzounds",
      "andertons"
    ]
  },
  370: {
    prices: {
      amazon: "$384.99",
      zzounds: "$384.99",
      andertons: "£319.00",
      gear4music: "£315.00",
      musicstore: "€349.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FKeyboards-and-Pianos%2FRoland-GOKEYS-3-Music-Creation-Keyboard-Midnight-Blue%2F6AB8",
      zzounds: "https://www.zzounds.com/item--ROLGOKEYS3",
      amazon: "https://www.amazon.com/dp/B0CWHG3NVR"
    }
  },
  371: {
    prices: {
      amazon: "$199.99",
      zzounds: "$239.99",
      andertons: "£118.00",
      gear4music: "£125.00",
      musicstore: "€159.00"
    }
  },
  372: {
    prices: {
      andertons: "£517.00",
      gear4music: "£540.00",
      musicstore: "€453.78"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--GEN8030CP"
    },
    oos: [
      "zzounds"
    ]
  },
  374: {
    prices: {
      pluginboutique: "€99.83"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    urls: {
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/53-Multi-Effect-/9819-ShaperBox-3-Bundle"
    },
    na: [
      "andertons",
      "gear4music",
      "musicstore"
    ]
  },
  375: {
    prices: {
      pluginboutique: "€99.83",
      gear4music: "£22.00",
      musicstore: "€91.00"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/XLN-Audio-RC-20-Retro-Color/3NGQ",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/44-Saturation/3016-RC-20-Retro-Color",
      musicstore: "https://www.musicstore.com/en_OE/EUR/XLN-Audio-RC-20-Retro-Color/art-PCM0018798-000"
    }
  },
  376: {
    prices: {
      pluginboutique: "€10.08"
    },
    pbCur: {
      us: "$12.00",
      uk: "£9.55"
    },
    urls: {
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/53-Multi-Effect-/3952-HalfTime"
    },
    na: [
      "andertons",
      "gear4music",
      "musicstore"
    ]
  },
  377: {
    prices: {
      pluginboutique: "€120.00",
      gear4music: "£111.00",
      andertons: "£99.00",
      musicstore: "€129.00"
    },
    pbCur: {
      us: "$129.00",
      uk: "£102.67"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Baby-Audio-Transit-2/6RY2",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fbaby-audio-transit-2-motion-effects-plugin%2F",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/53-Multi-Effect-/13431-Transit-2",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Baby-Audio-Transit-2-License-Code/art-PCM0018531-000"
    }
  },
  378: {
    prices: {
      pluginboutique: "€99.83",
      andertons: "£82.80",
      gear4music: "£82.80"
    },
    pbCur: {
      us: "$89.00",
      uk: "£70.84"
    },
  },
  379: {
    prices: {
      pluginboutique: "€42.35"
    },
    pbCur: {
      us: "$175.00",
      uk: "£139.28"
    },
  },
  380: {
    prices: {
      pluginboutique: "€120.99"
    },
    pbCur: {
      us: "$129.99",
      uk: "£103.46"
    },
    urls: {
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/53-Multi-Effect-/7627-Infiltrator-2"
    },
    na: [
      "andertons",
      "gear4music",
      "musicstore"
    ]
  },
  381: {
    prices: {
      pluginboutique: "€331.75",
      gear4music: "£252.00",
      andertons: "£252.00",
      musicstore: "€309.00",
      amazon: "$299"
    },
    pbCur: {
      us: "$299.00",
      uk: "£237.97"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/iZotope-Neutron-5-Advanced/6U5K",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fizotope-neutron-5-standard--esd%2F",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/21-Channel-Strip/13502-Neutron-5",
      musicstore: "https://www.musicstore.com/en_OE/EUR/iZotope-Neutron-5-License-Code/art-PCM0018250-000"
    }
  },
  382: {
    prices: {
      pluginboutique: "€99.83"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    urls: {
      pluginboutique: "https://www.pluginboutique.com/product/3-Studio-Tools/93-Music-Theory-Tools/14563-Scaler-3"
    },
    na: [
      "andertons",
      "gear4music",
      "musicstore"
    ]
  },
  383: {
    prices: {
      pluginboutique: "€130.08",
      gear4music: "£119.00",
      musicstore: "€99.00"
    },
    pbCur: {
      us: "$129.00",
      uk: "£102.67"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Sonible-SmartEQ-4/65LT",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/16-EQ/11784-smart-EQ-4",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Sonible-smart-EQ-4-License-Code/art-PCM0017947-000"
    },
    na: [
      "andertons"
    ]
  },
  384: {
    prices: {
      pluginboutique: "€130.08",
      gear4music: "£119.00",
      musicstore: "€99.00"
    },
    pbCur: {
      us: "$129.00",
      uk: "£102.67"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Sonible-SmartLimit/4M4S",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/9-Limiter/8476-smart-limit",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Sonible-Smart-limit-License-Code/art-PCM0017210-000"
    },
    na: [
      "andertons"
    ]
  },
  385: {
    prices: {
      pluginboutique: "€70.54"
    },
    pbCur: {
      us: "$80.00",
      uk: "£63.67"
    },
  },
  386: {
    prices: {
      pluginboutique: "€109.90",
      gear4music: "£95.00",
      andertons: "£95.00",
      musicstore: "€99.00"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/iZotope-Trash/6AAU",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fizotope-trash-creative-distortion-plugin%2F",
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/30-Distortion/11987-Trash",
      musicstore: "https://www.musicstore.com/en_OE/EUR/iZotope-Trash-License-Code/art-PCM0018334-000"
    }
  },
  387: {
    prices: {
      pluginboutique: "€79.65"
    },
    pbCur: {
      us: "$79.00",
      uk: "£62.88"
    },
    urls: {
      pluginboutique: "https://www.pluginboutique.com/product/2-Effects/53-Multi-Effect-/8036-Lifeline-Expanse"
    },
    na: [
      "andertons",
      "gear4music",
      "musicstore"
    ]
  },
  389: {
    prices: {
      gear4music: "£82.00",
      pluginboutique: "€99.83",
      musicstore: "€95.00"
    },
    pbCur: {
      us: "$49.00",
      uk: "£39.00"
    },
    urls: {
    }
  },
  390: {
    prices: {
      gear4music: "£37.00",
      pluginboutique: "€51.43",
      zzounds: "$99.00",
      andertons: "£37.00"
    },
    pbCur: {
      us: "$49.00",
      uk: "£39.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--ARACHORUSJUN6?siid=351840",
      andertons: "https://www.andertons.co.uk/arturia-chorus-jun-6/"
    }
  },
  392: {
    prices: {
      pluginboutique: "€89.75",
      zzounds: "$99.00",
      gear4music: "£74.99",
      musicstore: "€89.00"
    },
    pbCur: {
      us: "$99.00",
      uk: "£78.79"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--DSXREPEATER",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Slate-Digital-Repeater-Delay/41TU",
      musicstore: "https://www.musicstore.com/en_OE/EUR/D16-Group-Repeater-License-Code/art-PCM0015075-000"
    }
  },
  394: {
    prices: {
      pluginboutique: "€79.65"
    },
    pbCur: {
      us: "$79.00",
      uk: "£62.88"
    },
  },
  395: {
    prices: {
      amazon: "$467.46",
      zzounds: "$499.99",
      gear4music: "£449.00",
      andertons: "£419.00",
      musicstore: "€529.00"
    }
  },
  396: {
    prices: {
      amazon: "$419.00",
      gear4music: "£266.00",
      andertons: "£266.00",
      musicstore: "€298.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--BEHXTOUCH"
    },
    oos: [
      "zzounds"
    ]
  },
  397: {
    prices: {
      amazon: "$699.99",
      zzounds: "$699.99",
      gear4music: "£496.00",
      andertons: "£496.00",
      musicstore: "€639.00"
    }
  },
  398: {
    prices: {
      zzounds: "$1,495.00",
      musicstore: "€1,349.00",
      amazon: "$1,295",
      andertons: "£1,549.00"
    }
  },
  399: {
    prices: {
      musicstore: "€318.49"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B071XHN18K?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/a--925521/item--ICNPLATFORMMPLUS"
    },
    oos: [
      "amazon",
      "zzounds"
    ]
  },
  400: {
    prices: {
      amazon: "$1,299.99",
      zzounds: "$1,399.99",
      musicstore: "€1,032.77"
    },
    oos: [
      "andertons"
    ]
  },
  401: {
    prices: {
      amazon: "$899.00",
      gear4music: "£770.00",
      andertons: "£849.00",
      musicstore: "€899.00",
      zzounds: "$999.00"
    }
  },
  402: { prices: { amazon: "$1,999.00", gear4music: "£1,348.00", andertons: "£1,234.00", musicstore: "€1,555.00" }, urls: { zzounds: "https://www.zzounds.com/item--BEHX32" }, oos: [ "zzounds" ] },
  403: { prices: { gear4music: "£2,969.00", amazon: "$2,499", andertons: "£2,659.00", musicstore: "€2,977.00" }, urls: { zzounds: "https://www.zzounds.com/a--925521/item--MIDM32LIVE" }, oos: [ "zzounds" ] },
  406: {
    prices: {
      zzounds: "$1,599.00",
      gear4music: "£1,510.00",
      amazon: "$1,599.99",
      andertons: "£1,510.00",
      musicstore: "€1,789.00"
    }
  },
  408: {
    prices: {
      zzounds: "$1,399.99",
      amazon: "$1,399.99",
      gear4music: "£1,036.00",
      musicstore: "€1,365.46"
    },
    oos: [
      "andertons"
    ]
  },
  410: {
    prices: {
      amazon: "$1,499.00",
      zzounds: "$999.00",
      gear4music: "£730.00",
      andertons: "£749.00",
      musicstore: "€869.00"
    }
  },
  411: { prices: { amazon: "$1,799.99", zzounds: "$1,799.99", andertons: "£1,399.00", gear4music: "£1,447.00", musicstore: "€1,699.00" } },
  658: {
    prices: {
      zzounds: "$999.00",
      andertons: "£799.00",
      musicstore: "€899.00",
      gear4music: "£728.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Bose-T8S-ToneMatch-Digital-Mixer/2ADL",
      amazon: "https://www.amazon.com/BOSE-785491-0110-Bose-T8S-toneMatch/dp/B07CG81TLC",
      zzounds: "https://www.zzounds.com/item--BOET8STONEMATCH",
      andertons: "https://www.andertons.co.uk/bose-t8s-tonematch/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Bose-T8S-ToneMatch-Mixer/art-PAH0019778-000"
    }
  },
  412: {
    prices: {
      gear4music: "£2,399.00",
      andertons: "£2,159.00",
      musicstore: "€1,899.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--PRSSTUDIOLIVE32S",
      musicstore: "https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=https%3A%2F%2Fwww.musicstore.com%2Fen_OE%2FEUR%2FPresonus-StudioLive-32S%2Fart-REC0014236-000"
    }
  },
  413: {
    prices: {
      amazon: "$1,689.99",
      musicstore: "€1,427.73",
      andertons: "£1,399.00"
    }
  },
  414: {
    prices: {
      zzounds: "$5,999.00",
      gear4music: "£3,799.00",
      musicstore: "€4,499.00",
      andertons: "£3,799.00"
    },
    urls: {
      andertons: "https://www.andertons.co.uk/allen-heath-sq-6-digital-mixer-2/?search_query=Allen%20%26%20Heath%20SQ-6"
    }
  },
  418: {
    prices: {
      amazon: "$2,999.00",
      zzounds: "$3,099.00",
      andertons: "£3,449.00",
      musicstore: "€4,498.00"
    }
  },
  419: {
    prices: {
      amazon: "$99.00",
      gear4music: "£75.00",
      musicstore: "€89.00"
,
      zzounds: "$99.95",
      andertons: "£75.00"
    }
  },
  420: {
    prices: {
      amazon: "$99.00",
      gear4music: "£92.00",
      musicstore: "€111.00",
      zzounds: "$109.00",
      andertons: "£90.00"
    }
  },
  9049: {
    prices: {
      amazon: "$1,349.00",
      gear4music: "£1,019.00",
      musicstore: "€1,099.00",
      zzounds: "$1,269.00"
    }
  },
  9048: {
    prices: {
      amazon: "$1,299.00",
      gear4music: "£1,244.00"
    }
  },
  9047: {
    prices: {
      amazon: "$179.99",
      gear4music: "£130.75",
      musicstore: "€144.00",
      zzounds: "$149.99",
      andertons: "£126.00"
    }
  },
  9046: {
    prices: {
      amazon: "$169.00",
      gear4music: "£137.00",
      musicstore: "€125.20",
      zzounds: "$169.00",
      andertons: "£131.00"
    },
    oos: ["andertons"]
  },
  421: {
    prices: {
      amazon: "$249.00",
      zzounds: "$329.00",
      andertons: "£169.00",
      gear4music: "£169.00",
      musicstore: "€215.00"
    }
  },
  422: { urls: { zzounds: "https://www.zzounds.com/item--SENHD600" },
    prices: {
      amazon: "$279.00",
      gear4music: "£149.00",
      musicstore: "€304.00"
     }, oos: [ "zzounds" ] },
  423: {
    prices: {
      zzounds: "$379.00",
      amazon: "$379.00",
      andertons: "£279.00",
      gear4music: "£305.00",
      musicstore: "€349.00"
    }
  },
  424: {
    prices: {
      zzounds: "$699.00",
      amazon: "$599.00",
      andertons: "£525.00",
      gear4music: "£559.00",
      musicstore: "€545.00"
    }
  },

  610: { prices: { andertons: "£177.00", gear4music: "£178.00", zzounds: "$249.00" }, urls: { amazon: "https://www.amazon.com/dp/B0B11K62XF?tag=topmusicg-20", gear4music: "https://www.gear4music.com/Recording-and-Computers/Roland-Aira-Compact-T-8-Beat-Machine/4TXY", zzounds: "https://www.zzounds.com/item--ROLT8?siid=318855" } },
  612: {
    prices: {
      gear4music: "£920.00", zzounds: "$1,149.00",
      andertons: "£799.00",
      musicstore: "€997.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B09YPSR8N5?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--ELKSYNTAKT?siid=318234"
    }
  },
  613: {
    prices: {
      gear4music: "£1,649.00",
      musicstore: "€1,965.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B0CFVZNN89?tag=topmusicg-20"
    }
  },
  614: {
    prices: {
      andertons: "£222.00",
      zzounds: "$299.00",
      gear4music: "£246.00",
      musicstore: "€259.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B07FPYBVHP?tag=topmusicg-20"
    }
  },
  609: {
    prices: {
      amazon: "$59.00",
      gear4music: "£48.00",
      musicstore: "€59.00",
      zzounds: "$59.00",
      andertons: "£48.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/a--925521/item--AUTATHM20X"
    }
  },
  608: {
    prices: {
      gear4music: "£241.00",
      andertons: "£253.00",
      zzounds: "$329.00",
      musicstore: "€299.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B00SC80YLM?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/a--925521/item--AUTATHM70X",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audio-Technica-ATH-M70X/art-REC0011133-000"
    },
    oos: [
      "andertons"
    ]
  },
  606: {
    prices: {
      amazon: "$186.78",
      andertons: "£145.00",
      gear4music: "£148.50",
      musicstore: "€175.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Sennheiser-HD-300-PRO/art-REC0013894-000"
    }
  },
  605: {
    prices: {
      amazon: "$549.00",
      zzounds: "$599.00",
      andertons: "£434.00",
      gear4music: "£434.04",
      musicstore: "€479.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Neumann-NDH-20/art-REC0014175-000"
    }
  },
  604: {prices:{zzounds:"$199.00",amazon:"$87.99",gear4music:"£59.99",andertons:"£63.00",musicstore:"€76.00"},urls:{zzounds:"https://www.zzounds.com/item--AKGK240MKII",amazon:"https://www.amazon.com/dp/B0016MNBAM",andertons:"https://www.andertons.co.uk/akg-k240-mkii-semi-open-circumaural-studio-headphones/"}},
  602: {
    prices: {
      amazon: "$279.99",
      zzounds: "$280.00",
      andertons: "£219.00",
      gear4music: "£239.50",
      musicstore: "€239.00"
    }
  },
  603: {
    prices: {
      amazon: "$599.99",
      zzounds: "$649.99",
      andertons: "£475.00",
      gear4music: "£557.00",
      musicstore: "€499.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/beyerdynamic-DT-1990-PRO-MKII/art-REC0016806-000"
    }
  },
  426: {
    prices: {
      amazon: "$149.00",
      gear4music: "£99.00"
    },
    oos: [
      "zzounds"
    ]
  },
  427: {
    prices: {
      amazon: "$99.00",
      gear4music: "£87.40",
      musicstore: "€99.00",
      zzounds: "$99.00"
    }
  },
  428: {
    prices: {
      amazon: "$37.49",
      zzounds: "$50.00"
    }
  },
  429: {
    urls: {
      zzounds: "https://www.zzounds.com/item--BLUYETINANO",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Blue-Yeti-Nano-USB-Mic-Black/3U2R"
    },
    oos: [
      "zzounds",
      "gear4music",
      "andertons"
    ]
  },
  430: {
    prices: {
      amazon: "$39.99",
      gear4music: "£35.00",
      musicstore: "€31.93"
    },
    oos: [
      "andertons"
    ]
  },
  431: {
    prices: {
      amazon: "$90.88",
      zzounds: "$105.00",
      gear4music: "£79.00",
      andertons: "£75.00",
      musicstore: "€98.00"
    }
  },
  432: {
    prices: {
      amazon: "$99.99"
    }
  },
  433: {
    prices: {
      amazon: "$143.39",
      zzounds: "$149.99",
      andertons: "£199.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/us/en/Recording-and-Computers/OFFLINE-Samson-Q9U-USB-XLR-Dynamic-Broadcast-Microphone/3JKA"
    },
    oos: [
      "gear4music"
    ]
  },
  434: {
    prices: {
      amazon: "$79.99",
      gear4music: "£95.00",
      musicstore: "€105.00",
      thomann: "€89.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--AKGP120",
      thomann: "https://go.linkapprove.com/k5K2vcG1D"
    },
    oos: [
      "andertons",
      "zzounds"
    ]
  },
  435: {
    prices: {
      amazon: "$39.90",
      gear4music: "£25.70",
      andertons: "£26.00",
      musicstore: "€46.00"
    }
  },
  436: {
    prices: {
      amazon: "$49.99"
    },
    oos: [
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  437: {
    prices: {
      amazon: "$37.99"
    }
  },
  438: {
    prices: {
      amazon: "$52.13",
      zzounds: "$79.99",
      gear4music: "£50.00",
      andertons: "£62.00",
      musicstore: "€77.00"
    }
  },
  439: {
    prices: {
      amazon: "$35.99"
    }
  },
  440: {
    prices: {
      amazon: "$2,299.99",
      zzounds: "$2,299.99",
      gear4music: "£1,899.00",
      musicstore: "€1,847.90",
      andertons: "£1,999.00"
    }
  },
  441: {
    prices: {
      amazon: "$849.99",
      zzounds: "$849.99",
      gear4music: "£812.00",
      musicstore: "€899.00",
      andertons: "£799.00"
    }
  },
  442: {
    prices: {
      amazon: "$849.99",
      zzounds: "$849.99",
      gear4music: "£804.00",
      musicstore: "€899.00",
      andertons: "£799.00"
    }
  },
  443: {
    prices: {
      amazon: "$83.50",
      zzounds: "$83.50",
      gear4music: "£75.00",
      musicstore: "€66.00",
      andertons: "£69.99"
    }
  },
  444: {
    prices: {
      amazon: "$849.99",
      zzounds: "$849.99",
      gear4music: "£699.00",
      musicstore: "€671.43",
      andertons: "£799.00"
    }
  },
  445: {
    prices: {
      amazon: "$259.99",
      zzounds: "$259.99",
      gear4music: "£256.00",
      musicstore: "€259.00",
      andertons: "£260.00"
    }
  },
  446: {
    prices: {
      amazon: "$399.00",
      zzounds: "$399.00",
      gear4music: "£349.00",
      musicstore: "€399.00"
    }
  },
  447: {
    prices: {
      amazon: "$269.95",
      gear4music: "£259.00",
      musicstore: "€299.00",
      andertons: "£259.00",
      zzounds: "$269.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--TECBSDRV2?siid=189179"
    }
  },
  448: {
    prices: {
      amazon: "$209.99",
      zzounds: "$209.99",
      gear4music: "£206.00",
      musicstore: "€198.00",
      andertons: "£198.00"
    }
  },
  449: { urls: { zzounds: "https://www.zzounds.com/item--WLRCANVAS" },
    prices: {
      amazon: "$149.99",
      musicstore: "€133.60",
      andertons: "£139.00",
     zzounds: "$149.99" }
  },
  450: {
    prices: {
      amazon: "$79.00",
      zzounds: "$79.00"
    }
  },
  451: {
    prices: {
      amazon: "$229.00",
      gear4music: "£249.00",
      musicstore: "€249.00",
      andertons: "£199.00",
      zzounds: "$229.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--LRBPARADI"
    }
  },
  452: {
    prices: {
      zzounds: "$4,599.99",
      amazon: "$4,399.00",
      gear4music: "£4,749.00",
      andertons: "£4,599.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Martin-D-28-Modern-Deluxe/2WVL"
    },
    oos: [
      "gear4music"
    ]
  },
  453: {
    prices: {
      andertons: "£6,799.00",
      musicstore: "€6,599.00"
    },
    urls: {
    },
    oos: ["amazon"]
  },
  454: {
    prices: {
      zzounds: "$5,999.00",
      gear4music: "£4,499.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B0D777R4L2?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Taylor-Builders-Edition-914ce-Sinker-Redwood-Top-Honduran-Rosewood-Back-and-Sides/7M78"
    },
    oos: [
      "amazon",
      "gear4music"
    ]
  },
  455: {
    prices: {
      zzounds: "$8,999.00",
      gear4music: "£7,499.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B0BD48TMYK?tag=topmusicg-20"
    },
    oos: [
      "amazon"
    ]
  },
  456: {
    prices: {
      zzounds: "$4,999.00",
      gear4music: "£4,599.00",
      andertons: "£4,199.00",
      musicstore: "€4,444.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B001R2ITEE?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Gibson-1942-Banner-J-45-Vintage-Sunburst/39E5"
    },
    oos: [
      "amazon",
      "gear4music"
    ]
  },
  457: {
    prices: {
      zzounds: "$5,799.00",
      gear4music: "£4,499.00",
      andertons: "£5,699.00",
      musicstore: "€4,798.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B0CTKDGRHP?tag=topmusicg-20"
    },
    oos: [
      "amazon"
    ]
  },
  458: {
    prices: {
      amazon: "$199.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Epiphone-Les-Paul-Special-Satin-E1-Les-Paul-Special-VE-Ebony/1LQB"
    },
    oos: [
      "gear4music"
    ]
  },
  460: {
    prices: {
      zzounds: "$249.99",
      gear4music: "£197.00",
      andertons: "£209.00",
      musicstore: "€249.00"
    },
    oos: [
      "amazon"
    ]
  },
  461: {
    prices: {
      amazon: "$169.00",
      gear4music: "£155.00"
    },
    oos: [
      "zzounds"
    ]
  },
  462: {
    prices: {
      gear4music: "£159.00",
      amazon: "$249.99",
      zzounds: "$249.99",
      andertons: "£159.00",
      musicstore: "€189.00"
    }
  },
  463: {
    prices: {
      gear4music: "£199.00",
      andertons: "£209.00",
      musicstore: "€211.00",
      zzounds: "$269.99"
    }
  },
  464: {
    prices: {
      gear4music: "£409.00",
      andertons: "£399.00",
      zzounds: "$599.99",
      amazon: "$539.99",
      musicstore: "€479.00"
    }
  },
  465: {
    prices: {
      gear4music: "£119.00",
      amazon: "$219.00"
    }
  },
  466: {
    prices: {
      gear4music: "£179.00"
    }
  },
  467: {
    prices: {
      gear4music: "£635.00",
      andertons: "£659.00",
      musicstore: "€669.00",
      zzounds: "$629.00",
      amazon: "$599.99"
    }
  },
  468: {
    prices: {
      andertons: "£3,399.00",
      musicstore: "€3,869.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B0FSGYBWZQ?tag=topmusicg-20",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Neumann-KH-810-II/art-REC0017051-000",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fneumann-kh-810-ii-10-active-subwoofer%2F",
      zzounds: "https://www.zzounds.com/item--NEMKH810II"
    },
    na: [
      "gear4music"
    ]
  },
  470: {},
  472: {
    prices: {
      pluginboutique: "€120.00",
      gear4music: "£109.00",
      andertons: "£109.00",
      musicstore: "€129.00"
    },
    pbCur: {
      us: "$129.00",
      uk: "£102.67"
    },
  },
  473: {
    prices: {
      pluginboutique: "€42.35"
    },
    pbCur: {
      us: "$125.00",
      uk: "£99.49"
    },
  },
  474: {
    prices: {
      pluginboutique: "€70.54"
    },
    pbCur: {
      us: "$80.00",
      uk: "£63.67"
    },
  },
  475: {
    prices: {
      amazon: "$349.00",
      zzounds: "$349.00",
      andertons: "£264.00",
      musicstore: "€319.00"
    },
    oos: ["gear4music"]
  },
  476: {
    prices: {
      amazon: "$929.00",
      andertons: "£449.00",
      musicstore: "€699.00"
    },
    oos: ["gear4music", "zzounds"]
  },
  477: {
    prices: {
      amazon: "$1,399.00",
      zzounds: "$1,399.00",
      gear4music: "£1,099.00",
      andertons: "£1,058.00",
      musicstore: "€1,299.00"
    }
  },
  478: {
    prices: {
      amazon: "$1,399.99",
      zzounds: "$1,499.00",
      gear4music: "£1,510.00",
      andertons: "£1,399.00",
      musicstore: "€1,459.00"
    }
  },
  479: {
    prices: {
      zzounds: "$2,999.00",
      andertons: "£2,199.00",
      musicstore: "€2,590.00"
    }
  },
  480: {
    prices: {
      gear4music: "£2,910.00",
      andertons: "£2,599.00",
      musicstore: "€2,829.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FRecording-and-Computers%2FGenelec-7370A-Smart-Active-Monitoring-Subwoofer-Dark-Grey%2F1MYN"
    },
    oos: [
      "zzounds"
    ]
  },
  481: {},
  482: {
    prices: {
      amazon: "$2,999.00",
      andertons: "£1,829.00",
      musicstore: "€2,179.00",
      gear4music: "£1,859.00"
    }
  },
  484: {
    prices: {
      amazon: "$399.00",
      gear4music: "£259.00",
      andertons: "£269.00",
      zzounds: "$399.00"
    }
  },
  485: {
    prices: {
      gear4music: "£999.00",
      andertons: "£1,099.00",
      amazon: "$1,099.99",
      musicstore: "€1,083.00"
    }
  },
  486: {
    prices: {
      zzounds: "$499.00",
      amazon: "$525.00",
      andertons: "£422.00",
      gear4music: "£458.00",
      musicstore: "€444.00"
    }
  },
  487: {
    prices: {
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--SOUSIG12MTK"
    },
    oos: [
      "zzounds"
    ]
  },
  488: {
    prices: {
      zzounds: "$349.99",
      amazon: "$318.99",
      andertons: "£319.00",
      gear4music: "£285.50",
      musicstore: "€379.00"
    }
  },
  489: {
    prices: {
      zzounds: "$199.00",
      amazon: "$199.00",
      andertons: "£199.99",
      musicstore: "€179.00",
      gear4music: "£149.00"
    }
  },
  490: {
    prices: {
      zzounds: "$269.99",
      andertons: "£319.00",
      gear4music: "£319.00",
      musicstore: "€349.00"
    }
  },
  491: {
    prices: {
      zzounds: "$249.00",
      amazon: "$249.00",
      andertons: "£179.00",
      gear4music: "£165.00",
      musicstore: "€199.00"
    }
  },
  492: {
    prices: {
      zzounds: "$449.99",
      amazon: "$328.98",
      andertons: "£349.00",
      gear4music: "£349.00",
      musicstore: "€399.00"
    }
  },
  493: {
    prices: {
      zzounds: "$569.00",
      amazon: "$439.20",
      andertons: "£459.00",
      gear4music: "£463.00",
      musicstore: "€549.00"
    }
  },
  494: {
    prices: {
      zzounds: "$529.99",
      andertons: "£368.00",
      gear4music: "£374.00",
      musicstore: "€429.00"
    }
  },
  495: {
    prices: {
      zzounds: "$949.00",
      amazon: "$849.00",
      gear4music: "£659.00",
      musicstore: "€819.00"
    },
    oos: [
      "andertons"
    ]
  },
  496: {
    prices: {
      zzounds: "$1,099.00",
      amazon: "$1,099.00",
      andertons: "£1,049.00",
      musicstore: "€1,199.00"
    },
    oos: [
      "gear4music"
    ]
  },
  497: {
    prices: {
      zzounds: "$415.00",
      amazon: "$399.00",
      gear4music: "£335.50",
      musicstore: "€365.00"
    }
  },
  499: {
    prices: {
      zzounds: "$267.00",
      gear4music: "£354.00",
      musicstore: "€389.00"
    }
  },
  500: {
    prices: {
      zzounds: "$466.95",
      gear4music: "£418.00",
      musicstore: "€469.00"
    }
  },
  501: {
    prices: {
      gear4music: "£379.00",
      andertons: "£379.00",
      musicstore: "€399.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--TURTFX122MAN"
    }
  },
  502: {
    prices: {
      zzounds: "$779.99",
      amazon: "$749.99",
      gear4music: "£749.00",
      musicstore: "€789.00"
    }
  },
  503: {
    prices: {
      gear4music: "£439.00",
      amazon: "$599.99",
      zzounds: "$599.99",
      andertons: "£439.00",
      musicstore: "€499.00"
    }
  },
  504: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/lark-max",
        p: "€143.00"
      },
      us: {
        u: "https://store.hollyland.com/products/lark-max",
        p: "$139.00"
      }
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore",
      "amazon"
    ]
  },
  505: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/lark-a2",
        p: "€44.99"
      },
      us: {
        u: "https://store.hollyland.com/products/lark-a2",
        p: "$44.99"
      },
      uk: {
        u: "https://uk.hollyland.com/products/lark-a2",
        p: "£46.30"
      }
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore",
      "amazon"
    ]
  },
  506: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/lark-max-2?variant=51364345807115",
        p: "€212.00"
      },
      us: {
        u: "https://store.hollyland.com/products/lark-max-2?variant=46839711826179",
        p: "$269.00"
      },
      uk: {
        u: "https://uk.hollyland.com/products/lark-max-2?variant=48696453267684",
        p: "£180.20"
      }
    },
    prices: {
      amazon: "$249.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  508: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/melo-p1",
        p: "€369.00"
      },
      us: {
        u: "https://store.hollyland.com/products/melo-p1",
        p: "$249.00"
      },
      uk: {
        u: "https://uk.hollyland.com/products/melo-p1",
        p: "£301.00"
      }
    },
    prices: {
      amazon: "$249.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  509: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/solidcom-c1?variant=45698861072651",
        p: "€364.00"
      },
      us: {
        u: "https://store.hollyland.com/products/solidcom-c1?variant=42779547435267",
        p: "$399.00"
      },
      uk: {
        u: "https://uk.hollyland.com/products/solidcom-c1?variant=49084502081764",
        p: "£309.40"
      }
    },
    prices: {
      amazon: "$399.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  510: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/solidcom-c1-pro?variant=45698811003147",
        p: "€589.00"
      },
      us: {
        u: "https://store.hollyland.com/products/solidcom-c1-pro?variant=43796065779971",
        p: "$649.00"
      },
      uk: {
        u: "https://uk.hollyland.com/products/solidcom-c1-pro?variant=49084560507108",
        p: "£539.00"
      }
    },
    prices: {
      amazon: "$649.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  511: {
    holly: {
      eu: {
        u: "https://eu.hollyland.com/de-de/products/solidcom-se-pro?variant=51170563358987",
        p: "€342.00"
      },
      us: {
        u: "https://store.hollyland.com/products/solidcom-se-pro?variant=46564892803331",
        p: "$369.00"
      },
      uk: {
        u: "https://uk.hollyland.com/products/solidcom-se-pro?variant=48696449302756",
        p: "£290.70"
      }
    },
    prices: {
      amazon: "$369.00"
    },
    na: [
      "zzounds",
      "reverb",
      "gear4music",
      "andertons",
      "musicstore"
    ]
  },
  9016: {
    prices: { gear4music: "£205.50", zzounds: "$249.99", andertons: "£205.00", musicstore: "€235.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/beyerdynamic-DT-700-Pro-X-Closed-Back-Headphones-48-Ohm/45KW",
      zzounds: "https://www.zzounds.com/item--BEYDT700PROX",
      amazon: "https://www.amazon.com/dp/B09G75RWN2",
      andertons: "https://www.andertons.co.uk/beyerdynamic-dt700-pro-x-closed-back-studio-headphones-for-recording-monitoring-48-ohm/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/beyerdynamic-DT-700-Pro-X/art-REC0015729-000"
    },
    oos: ["amazon"]
  },
  9017: {
    prices: { gear4music: "£503.00", musicstore: "€444.00" },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Beyerdynamic-DT-70-IE-Mixing-and-Critical-Listening/6YYY",
      zzounds: "https://www.zzounds.com/item--BEYDT70IE",
      amazon: "https://www.amazon.com/dp/B0DWSY2K66",
      musicstore: "https://www.musicstore.com/en_OE/EUR/beyerdynamic-DT-70-IE/art-PAH0024060-000"
    },
    oos: ["amazon"]
  },
  9043: {
    prices: { zzounds: "$109.00" },
    urls: { zzounds: "https://www.zzounds.com/item--SENIE100PRO?siid=293791" }
  },
  9040: {
    prices: { zzounds: "$849.00" },
    urls: { zzounds: "https://www.zzounds.com/item--SHUSE846G2?siid=322922" }
  },
  9042: {
    prices: { zzounds: "$439.00" },
    urls: { zzounds: "https://www.zzounds.com/item--AUTATHE70?siid=183377" }
  },
  9018: {
    prices: { gear4music: "£377.00", zzounds: "$419.00", andertons: "£407.00", musicstore: "€448.00" },
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Shure-SE535-Sound-Isolating-Earphones-Clear/UG8",
      zzounds: "https://www.zzounds.com/item--SHUSE535",
      amazon: "https://www.amazon.com/dp/B003NSBKSW",
      andertons: "https://www.andertons.co.uk/shure-se535-sound-isolating-earphones-in-clear/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Shure-SE535/art-PAH0020298-000"
    }
  },
  9019: {
    prices: { gear4music: "£38.05", zzounds: "$49.99", musicstore: "€35.00" },
    oos: ["gear4music"],
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Mackie-HM-4-Headphone-Amplifier/2B0T",
      zzounds: "https://www.zzounds.com/item--MACHM4",
      amazon: "https://www.amazon.com/dp/B079C8MLG8",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Mackie-HM-4/art-REC0013664-000"
    }
  },
  9020: {
    prices: { gear4music: "£114.00", zzounds: "$149.99", musicstore: "€128.00", andertons: "£114.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/PreSonus-HP4-4-Channel-Distribution-Amplifier/S8Y",
      zzounds: "https://www.zzounds.com/item--PRSHP4",
      amazon: "https://www.amazon.com/dp/B0002D0QDQ",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Presonus-HP4/art-REC0004609-000",
      andertons: "https://www.andertons.co.uk/presonus-hp4-headphone-amp-preamp/"
    }
  },
  9021: {
    prices: { gear4music: "£108.75", musicstore: "€129.00", andertons: "£108.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Behringer-HA8000-V2-8-Channel-Headphone-Amplifier/1WM5",
      amazon: "https://www.amazon.com/dp/B06WRRB59R",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Behringer-HA8000-V2-8-Channel-Headphone-Amplifier/art-PAH0018694-000",
      andertons: "https://www.andertons.co.uk/behringer-ha8000-v2-rack-mount-headphone-amp/",
      zzounds: "https://www.zzounds.com/item--BEHHA8000V2"
    },
    oos: ["zzounds"]
  },
  9022: {
    prices: { gear4music: "£205.00", zzounds: "$249.99", musicstore: "€249.00", andertons: "£209.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Mackie-HM-800-Headphone-Amp/2B0X",
      zzounds: "https://www.zzounds.com/item--MACHM800",
      amazon: "https://www.amazon.com/dp/B079C8XNLK",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Mackie-HM-800/art-REC0013666-000",
      andertons: "https://www.andertons.co.uk/mackie-hm-800-headphone-preamp/"
    }
  },
  9023: {
    prices: { gear4music: "£269.00", zzounds: "$229.99", musicstore: "€295.00", andertons: "£244.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/ART-HeadAmp-6-Pro-Six-Channel-Stereo-Headphone-Amplifier/VT1",
      zzounds: "https://www.zzounds.com/item--ARTHEADAMP6PRO",
      amazon: "https://www.amazon.com/dp/B0012NQAHQ",
      musicstore: "https://www.musicstore.com/en_OE/EUR/ART-HeadAmp6-PRO-6-Channel-Headphone-Amplifier/art-REC0005949-000",
      andertons: "https://www.andertons.co.uk/art-headamp-6-pro/"
    }
  },
  9024: {
    prices: { gear4music: "£258.50", zzounds: "$349.99", musicstore: "€289.00", andertons: "£248.00" },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/PreSonus-HP60-6-Channel-Headphone-Amp/QY0",
      zzounds: "https://www.zzounds.com/item--PRSHP60",
      amazon: "https://www.amazon.com/dp/B000V0EKXC",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Presonus-HP60-6-Channel-Headphone-Amp/art-REC0005586-000",
      andertons: "https://www.andertons.co.uk/presonus-hp60-headphone-amp/"
    },
    oos: ["andertons"]
  },

  512: {
    prices: {
      amazon: "$1,995.00",
      zzounds: "$1,995.00",
      gear4music: "£1,525.00",
      andertons: "£1,525.00",
      musicstore: "€1,799.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Neumann-MT48-Premium-Audio-Interface/5E3S",
      amazon: "https://www.amazon.com/dp/B0BTGVGCJN?tag=topmusicg-20",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2FNeumann-MT-48-Audio-Interface-Universal-PSU-inc-USB-Connection%2F",
      zzounds: "https://www.zzounds.com/item--NEMMT48U?siid=373526",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Neumann-Neumann-MT-48-U/art-PCM0017584-000"
    },
    
  },
  513: {
    prices: {
      amazon: "$3,299.00",
      zzounds: "$3,399.00",
      gear4music: "£2,899.00",
      andertons: "£2,899.00",
      musicstore: "€3,399.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Universal-Audio-Apollo-x8p-Gen-2-Essentialsand-Edition/6P0K",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Fapollo-x8p-gen-2-ess%2F",
      amazon: "https://www.amazon.com/dp/B0DC13HNN3?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--UADAPX8PG2E",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Universal-Audio-Apollo-x8p-Gen2-Studio-/art-PCM0018210-000"
    },
    oos: []
  },
   515: {
    prices: {
      amazon: "$3,499.99",
      zzounds: "$3,499.99",
      gear4music: "£2,454.00",
      andertons: "£2,200.00",
      musicstore: "€3,239.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Audient-ORIA-Interface-and-Immersive-Monitor-Controller-for-Dolby-Atmos/66Y3",
      andertons: "https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=https%3A%2F%2Fwww.andertons.co.uk%2Faudient-oria-usb-interface%2F",
      amazon: "https://www.amazon.com/dp/B0CTW4MD53?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--ADIORIA",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audient-ORIA/art-PCM0017953-000"
    },
    oos: []
  },
   518: {
    prices: {
      amazon: "$129.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Blue-Yeti-USB-Microphone-Slate/3U30"
    }
  },
  527: {
    prices: {
      pluginboutique: "€89.00",
      andertons: "£76.00",
      musicstore: "€99.00",
      gear4music: "£76.00",
      zzounds: "$99.00"
    },
    pbCur: {
      us: "$108.90",
      uk: "£86.67"
    },
    urls: {
      andertons: "https://www.andertons.co.uk/baby-audio-spaced-out-reverb-plugin/?search_query=Baby%20Audio%20Spaced%20Out",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Baby-Audio-Spaced-Out-License-Code/art-PCM0018528-000",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Baby-Audio-Spaced-Out/46NE",
      zzounds: "https://www.zzounds.com/item--BBYSPACEDOUT?siid=307771"
    }
  },
  528: {
    prices: {
      andertons: "£899.00",
      musicstore: "€1,159.00",
      zzounds: "$1,300.00",
      gear4music: "£899.00"
    }
  },
  529: {
    prices: {
      andertons: "£579.00",
      gear4music: "£699.00",
      zzounds: "$899.00"
    }
  },
  530: {
    prices: {
      gear4music: "£419.00",
      musicstore: "€444.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--TRAULB"
    },
    oos: [
      "zzounds"
    ]
  },
  531: {
    prices: {
      gear4music: "£399.00",
      zzounds: "$499.00",
      amazon: "$499.00",
      musicstore: "€429.00"
    }
  },
  532: {
    prices: {
      amazon: "$369.00",
      gear4music: "£289.00"
    }
  },
  533: {
    prices: {
      gear4music: "£679.00",
      andertons: "£679.00",
      musicstore: "€759.00",
      zzounds: "$849.99"
    }
  },
  534: {
    urls: {
      amazon: "https://www.amazon.com/Gretsch-G2220-Junior-Bass-Short-Scale/dp/B09NYLL9QK",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Gretsch-G2220-Junior-Jet-Bass-II-Bass-Guitar-Black/QIO",
      zzounds: "https://www.zzounds.com/item--GRE2514620",
      musicstore: "https://www.musicstore.com/en_OT/EUR/Gretsch-G2220-Junior-Jet-II-Bass-Guita-r-Black-/art-BAS0005818-000"
    },
    oos: [
      "gear4music",
      "amazon",
      "zzounds",
      "musicstore"
    ]
  },
  535: {
    prices: {
      amazon: "$219.99",
      andertons: "£179.00",
      gear4music: "£179.00",
      musicstore: "€209.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--JAC2915555"
    },
    oos: [
      "zzounds"
    ]
  },
    536: {
    prices: {
      gear4music: "£170.00",
      andertons: "£159.00",
      zzounds: "$260.00",
      musicstore: "€199.00"
    }
  },
  537: {
    prices: {
      gear4music: "£190.00",
      andertons: "£209.00",
      zzounds: "$220.00",
      musicstore: "€229.00"
    }
  },

  539: {
    prices: {
      andertons: "£449.00",
      zzounds: "$400.00",
      musicstore: "€489.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Sterling-SUB-Ray5-Bass-RW-Walnut-Satin/VF1"
    },
    oos: [
      "gear4music"
    ]
  },
  540: {
    prices: {
      gear4music: "£416.00",
      andertons: "£429.00",
      musicstore: "€499.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--YAMTRBX305"
    },
    oos: [
      "zzounds"
    ]
  },



  544: {
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Ibanez-SR505E-5-String-Bass-Brown-Mahogany/78BG"
    },
    oos: [
      "gear4music"
    ]
  },

  9035: {
    prices: {
      gear4music: "£2,599.00"
    }
  },
  9036: {
    prices: {
      gear4music: "£1,139.00"
    }
  },
  9037: {
    prices: {
      gear4music: "£899.00"
    }
  },
  9038: {
    prices: {
      gear4music: "£1,049.00"
    }
  },
  9039: {
    prices: {
      gear4music: "£439.00"
    }
  },
  546: {
    prices: {
      gear4music: "£1,999.00",
      andertons: "£1,899.00",
      musicstore: "€2,249.00"
    }
  },



  550: {
    prices: {
      gear4music: "£142.00",
      andertons: "£179.00",
      musicstore: "€179.00",
      amazon: "$229.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B01ET9GCGS?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--BEHUMC1820"
    }
  },
  551: {
    prices: {
      zzounds: "$199.00",
      amazon: "$199.00",
      gear4music: "£115.00",
      andertons: "£114.00",
      musicstore: "€139.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B09HL4GZF9?tag=topmusicg-20",
      musicstore: "https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=https%3A%2F%2Fwww.musicstore.com%2Fen_OE%2FEUR%2FArturia-MiniFuse-2-Black%2Fart-PCM0017077-000"
    }
  },
  
  552: {
    prices: {
      zzounds: "$450.00",
      andertons: "£379.00",
      gear4music: "£347.00",
      musicstore: "€399.00"
    }
  },
554: {
    prices: {
      gear4music: "£209.00",
      amazon: "$349.00",
      zzounds: "$349.00",
      musicstore: "€299.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Takamine-GC1-Classical-Guitar-Natural/1FSN",
      amazon: "https://www.amazon.com/dp/B00EOADUTU?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--TAKGC1?siid=178306",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Takamine-GC1N/art-GIT0063165-001"
    }
  },
  556: {
    prices: {
      zzounds: "$629.00",
      gear4music: "£519.00",
      andertons: "£539.00",
      musicstore: "€599.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--AMPRB115",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Ampeg-Rocket-Bass-115/3T6U",
      andertons: "https://www.andertons.co.uk/ampeg-rocket-rb-115-200w-bass-combo/?search_query=Ampeg%20Rocket%20Bass%20RB-115",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Ampeg-RB-115-Rocket-Bass-Amplifier/art-BAS0011676-000"
    }
  },
  557: {
    prices: {
      gear4music: "£324.50",
      andertons: "£359.00",
      musicstore: "€419.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--BOSKTN50EXV3",
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Boss-Katana-50-EX-Gen-3-1x12-Combo/6E9C",
      andertons: "https://www.andertons.co.uk/boss-katana-50-ex-gen-3-50w-guitar-amp-combo/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Boss-Katana-50-EX-Gen-3-Combo/art-GIT0061743-000",
      amazon: "https://www.amazon.com/Katana-50-50-watt-12-inch-Combo-Amplifier/dp/B0D1ZCK91X"
    }
  },
  558: {
    prices: {
      andertons: "£1,169.00",
      gear4music: "£1,169.00",
      musicstore: "€1,285.00"
    }
  },
  559: {
    prices: {
      amazon: "$979.00",
      andertons: "£666.00",
      gear4music: "£666.00",
      musicstore: "€790.00"
    },
    oos: [
      "zzounds"
    ],
    urls: {
      zzounds: "https://www.zzounds.com/item--BEHX32RACK"
    }
  },
  560: {
    prices: {
      amazon: "$1,299.00",
      andertons: "£580.00",
      gear4music: "£749.00",
      musicstore: "€799.00"
    },
    oos: [
      "zzounds"
    ],
    urls: {
      zzounds: "https://www.zzounds.com/item--MIAM32C"
    }
  },
  561: {
    prices: {
      amazon: "$999.99",
      zzounds: "$999.99",
      andertons: "£730.00",
      gear4music: "£736.00",
      musicstore: "€808.00"
    }
  },
  564: {
    prices: {
      andertons: "£1,199.00",
      gear4music: "£1,199.00",
      musicstore: "€1,489.00",
      zzounds: "$1,299.00"
    }
  },
  563: {
    prices: {
      andertons: "£1,999.00",
      zzounds: "$2,799.00",
      musicstore: "€2,499.00"
    }
  },
  565: { prices: { amazon: "$1,319.99", zzounds: "$1,319.99", gear4music: "£799.00", andertons: "£839.00", musicstore: "€989.00" } },
  567: { prices: { amazon: "$1,749.99", zzounds: "$1,749.99", gear4music: "£1,175.00", andertons: "£1,175.00", musicstore: "€1,399.00" } },
  570: { prices: { amazon: "$3,299.99", gear4music: "£1,469.00", andertons: "£1,513.00", musicstore: "€1,799.00" }, na: ["zzounds"] },
  571: { prices: { zzounds: "$729.99", gear4music: "€505.00", andertons: "£399.00", musicstore: "€499.00" } },
  572: { prices: { amazon: "$499.99", andertons: "£399.00", gear4music: "£355.00", musicstore: "€419.00" }, oos: ["zzounds"] },
  573: { prices: { amazon: "$1,299.99", zzounds: "$1,299.99", andertons: "£899.00", gear4music: "£899.00", musicstore: "€1,049.00" }, urls: { gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Yamaha-YDP-146-Digital-Piano-Black/86R5" } },
  577: { prices: { zzounds: "$799.99", gear4music: "£445.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Zoom-G11-Multi-Effects-Processor/54OK" } },
  578: { prices: { zzounds: "$659.99", gear4music: "£635.00", andertons: "£649.00", musicstore: "€777.00" } },
  579: { prices: { zzounds: "$1,799.00", andertons: "£1,449.00", musicstore: "€1,585.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Neural-DSP-Quad-Cortex/61MZ" } },
  580: { prices: { musicstore: "€599.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Mooer-GE300-Multi-Effects-Pedal/2UHQ" }, oos: ["gear4music"] },
  581: { prices: { zzounds: "$168.45", gear4music: "£159.00", andertons: "£180.00" } },
  582: { prices: { zzounds: "$199.97", gear4music: "£189.00", andertons: "£189.00", musicstore: "€215.00" } },
  583: { prices: { zzounds: "$199.00", gear4music: "£175.00", andertons: "£174.00", musicstore: "€259.00" } },
  584: { prices: { zzounds: "$99.99", gear4music: "£109.00", andertons: "£109.00", musicstore: "€109.00" } },
  585: { prices: { zzounds: "$186.99", gear4music: "£157.00", andertons: "£169.00", musicstore: "€169.00" } },
  586: { prices: { zzounds: "$351.99", gear4music: "£273.00", andertons: "£299.00", musicstore: "€299.00" } },
  587: { prices: { gear4music: "£150.00", andertons: "£150.00", musicstore: "€239.00" }, urls: { zzounds: "https://www.zzounds.com/item--TCEDITTOX4LOOPER" }, oos: ["zzounds"] },
  588: { prices: { zzounds: "$181.40", gear4music: "£149.00", andertons: "£150.00", musicstore: "€158.00" } },
  590: { prices: { zzounds: "$159.99", gear4music: "£159.00", musicstore: "€199.00", andertons: "£160.00" } },
  591: { prices: { zzounds: "$449.00", gear4music: "£429.00", andertons: "£429.00", musicstore: "€469.00" } },
  592: { prices: { gear4music: "£668.00", andertons: "£619.00", musicstore: "€799.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Meris-LVX-Modular-Delay-System-Pedal/4V7F" } },
  593: { prices: { gear4music: "£384.00" }, urls: { zzounds: "https://www.zzounds.com/item--EVTTIMEFACTOR" }, oos: ["zzounds"] },
  594: { prices: { zzounds: "$299.99", andertons: "£319.00" } },
  595: { prices: { zzounds: "$199.00", andertons: "£209.00" } },
  596: { prices: { zzounds: "$399.00", gear4music: "£293.00", andertons: "£319.00", musicstore: "€369.00" } },
  597: { prices: { zzounds: "$160.00", gear4music: "£159.00", andertons: "£160.00", musicstore: "€199.00" } },
  598: { prices: { zzounds: "$349.00", gear4music: "£299.00", andertons: "£379.00", musicstore: "€349.00" } },
  599: { prices: { zzounds: "$320.99", gear4music: "£243.00", andertons: "£259.00", musicstore: "€289.00" } },
  600: { prices: { gear4music: "£199.00" }, urls: { zzounds: "https://www.zzounds.com/item--EHXSNCO03E" }, oos: ["zzounds"] },
  601: { prices: { zzounds: "$659.99", gear4music: "£461.00", andertons: "£499.00", musicstore: "€499.00" } },
  615: { prices: { andertons: "\u00a3289.00", gear4music: "\u00a3289.00", zzounds: "$329.00", musicstore: "\u20ac349.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Teenage-Engineering-EP-133-128-MB-KO-II/7TH8", zzounds: "https://www.zzounds.com/item--TEEEP133KOII?siid=345972", musicstore: "https://www.musicstore.com/en_OE/EUR/Teenage-Engineering-EP-133-K-O-II-128MB/art-SYN0009460-000" } },
  616: { prices: { andertons: "\u00a3849.00", gear4music: "\u00a3849.00", zzounds: "$999.00", musicstore: "\u20ac979.00" }, urls: { gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Akai-Professional-MPC-Key-37-Gen-2/81LK", zzounds: "https://www.zzounds.com/item--AKAMPCKEY37G2?siid=392057", musicstore: "https://www.musicstore.com/en_OE/EUR/AKAI-Professional-MPC-Key-37-G2/art-SYN0009522-000" } },

  617: { prices: { andertons: "\u00a3177.00", gear4music: "\u00a3179.00", zzounds: "$269.00", musicstore: "\u20ac199.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Roland-Aira-Compact-P-6-Creative-Sampler/6MDZ", zzounds: "https://www.zzounds.com/item--ROLP6?siid=360113", musicstore: "https://www.musicstore.com/en_OE/EUR/Roland-P-6-Creative-Sampler/art-SYN0009091-000" } },
  618: { prices: { andertons: "\u00a3342.00", gear4music: "\u00a3360.00", zzounds: "$430.00", musicstore: "\u20ac375.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Novation-Circuit-Rhythm/3V5S", zzounds: "https://www.zzounds.com/item--NOVCIRCUITRHYTHM?siid=298357", musicstore: "https://www.musicstore.com/en_OE/EUR/Novation-Circuit-Rhythm/art-SYN0007908-000" } },
  619: { prices: { andertons: "\u00a32,172.00", gear4music: "\u00a32,180.00", zzounds: "$2,899.00", musicstore: "\u20ac2,499.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Akai-Professional-MPC-XL-Standalone-Sampler-and-Sequencer/7OPO", zzounds: "https://www.zzounds.com/item--AKAMPCXL?siid=383057", musicstore: "https://www.musicstore.com/en_OE/EUR/AKAI-Professional-MPC-XL/art-SYN0009438-000" } },
  620: { prices: { andertons: "\u00a3749.00", gear4music: "\u00a3899.00", zzounds: "$999.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Native-Instruments-Maschineand/3JKB", zzounds: "https://www.zzounds.com/item--NINMASCHINEPLUS?siid=286031", musicstore: "https://www.musicstore.com/en_OE/EUR/Native-Instruments-Maschine-/art-SYN0007645-000" } },
  621: { prices: { gear4music: "\u00a3445.00", zzounds: "$299.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Yamaha-SEQTRAK-Black/66QJ", zzounds: "https://www.zzounds.com/item--YAMSEQTRAK?siid=347183", musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-SEQTRAK-BLACK/art-SYN0008890-001" } },
  622: { prices: { andertons: "\u00a3249.00", gear4music: "\u00a3249.00", zzounds: "$306.00", musicstore: "\u20ac299.00" }, urls: { gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Elektron-ModelSamples-Six-Track-Sample-Player/2UHB", zzounds: "https://www.zzounds.com/item--ELKMODELSAMPLES?siid=254275", musicstore: "https://www.musicstore.com/en_OE/EUR/Elektron-Model-Samples/art-SYN0006852-000" } },
  623: { prices: { amazon: "$239.00", andertons: "\u00a3229.00", musicstore: "\u20ac319.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Sonicware-LIVEN-LoFi-12/5AR3", musicstore: "https://www.musicstore.com/en_OE/EUR/Sonicware-LIVEN-Lofi-12/art-SYN0008472-000", andertons: "https://www.andertons.co.uk/sonicware-liven-lofi-12-sampling-groovebox/" } },
  624: { prices: { andertons: "\u00a3119.00", gear4music: "\u00a3119.00", zzounds: "$124.00" }, urls: { gear4music: "https://www.gear4music.com/Recording-and-Computers/Korg-Volca-Sample-2-Digital-Sample-Sequencer/3JY6", zzounds: "https://www.zzounds.com/item--KORVOLCASAMPLE2?siid=284757" } },
  625: { prices: { andertons: "\u00a3659.00", zzounds: "$799.00" }, urls:{ zzounds: "https://www.zzounds.com/item--PLYTRACKERMINI?siid=335703", gear4music: "https://www.gear4music.com/Recording-and-Computers/Polyend-Tracker-Mini-Portable-Audio-Workstation/5K7D" ,musicstore:"https://www.musicstore.com/en_OE/EUR/Polyend-Tracker-Mini/art-SYN0008648-000"} },
  626: { prices: { andertons: "\u00a3866.00", gear4music: "\u00a3866.00", zzounds: "$1,099.00", musicstore: "\u20ac1,069.00" }, urls: { andertons: "https://www.andertons.co.uk/electrovoice-everse-12-potable-speaker/", zzounds: "https://www.zzounds.com/item--ELEEVERSE12US?siid=346531", musicstore: "https://www.musicstore.com/en_OE/EUR/Electro-Voice-EVERSE-12/art-PAH0023691-000" } },
  627: { prices: { andertons: "\u00a3549.00", gear4music: "\u00a3569.00", zzounds: "$499.00", musicstore: "\u20ac619.00" }, urls: { andertons: "https://www.andertons.co.uk/fender-mustang-gtx100-modelling-combo-amp/", zzounds: "https://www.zzounds.com/item--FEN2310700?siid=275184", musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Mustang-GTX100/art-GIT0052219-000" } },
  628: { prices: { andertons: "\u00a3928.00", gear4music: "\u00a3928.00", musicstore: "\u20ac989.00" } },
  629: { prices: { andertons: "\u00a31,079.00", gear4music: "\u00a31,079.00", zzounds: "$1,199.00", musicstore: "\u20ac1,219.00" }, urls: { andertons: "https://www.andertons.co.uk/fender-tone-master-deluxe-reverb-1x12-guitar-amp-combo/", zzounds: "https://www.zzounds.com/item--FEN2274100?siid=264387", musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Tone-Master-Deluxe-Reverb/art-GIT0050563-000" } },
  630: { prices: { andertons: "\u00a3575.00", gear4music: "\u00a3579.00", zzounds: "$799.00" }, urls: { andertons: "https://www.andertons.co.uk/alto-professional-ts18s-x-subwoofer/?search_query=Alto%20Professional%20TS18S", zzounds: "https://www.zzounds.com/item--APATS18SXUS?siid=339921" } },
  631: { prices: { andertons: "\u00a3833.00", gear4music: "\u00a3825.00", zzounds: "$1,099.00", musicstore: "\u20ac1,099.00" }, urls: { musicstore: "https://www.musicstore.com/en_OE/EUR/JBL-EON-718S/art-PAH0022714-000", andertons: "https://www.andertons.co.uk/jbl-eon718s-18-15kw-subwoofer-with-3-channel-mixer-dsp-bluetooth/", zzounds: "https://www.zzounds.com/item--JBLEON718S?siid=308811" } },
  632: {
    prices: {
      andertons: "£145.00",
      gear4music: "£150.00",
      zzounds: "$200.00",
      musicstore: "€165.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Yamaha-HS5-Active-Studio-Monitor/QSS",
      zzounds: "https://www.zzounds.com/a--925521/item--YAMHS5",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-HS-5-5-/art-REC0010557-000"
    }
  },
  633: {
    prices: { amazon: "$199.00",
      gear4music: "£141.00",
      zzounds: "$199.00",
      musicstore: "€195.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/KRK-ROKIT-RP5-G5-Studio-Monitor-Single/674P",
      zzounds: "https://www.zzounds.com/item--KRKRP5G5NA?siid=343049",
      musicstore: "https://www.musicstore.com/en_OE/EUR/KRK-Rokit-RP5-G5/art-REC0016599-000"
    }
  },

  634: {
    prices: {
      zzounds: "$219.00",
      andertons: "£149.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--SENE906",
      amazon: "https://www.amazon.com/dp/B000AQHJQ2?tag=topmusicg-20",
      andertons: "https://www.andertons.co.uk/sennheiser-e906-dynamic-instrument-mic",
      reverb: "https://reverb.com/p/sennheiser-e906"
    }
  },
  635: {
    prices: {
      zzounds: "$105.00",
      amazon: "$94.63",
      gear4music: "£95.30",
      andertons: "£91.00",
      musicstore: "€115.00",
      thomann: "€109.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--AUDI5",
      amazon: "https://www.amazon.com/dp/B0002IHNA0?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Audix-I5-All-Purpose-Dynamic-Instrument-Microphone-VLM-Type-B/OIL",
      andertons: "https://www.andertons.co.uk/audix-i5-dynamic-mic",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audix-i-5/art-PAH0006797-000",
      reverb: "https://reverb.com/p/audix-i5",
      thomann: "https://go.linkapprove.com/k6z27Wus6"
    }
  },
  636: {
    prices: {
      zzounds: "$159.00",
      gear4music: "£153.00",
      andertons: "£151.00",
      musicstore: "€149.00",
      thomann: "€169.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--SHUBETA57A",
      amazon: "https://www.amazon.com/dp/B0002BACAK?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Shure-Beta-57A-Dynamic-Microphone/1UV",
      andertons: "https://www.andertons.co.uk/shure-beta-57a-dynamic-instrument-microphone",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Shure-Beta-57-A-dynamic-Microphone/art-PAH0000168-000",
      reverb: "https://reverb.com/p/shure-beta-57a",
      thomann: "https://go.linkapprove.com/k5K2vcG1D"
    }
  },

  637: {
    prices: {
      zzounds: "$2,899.00",
      gear4music: "£2,333.00",
      andertons: "£2,299.00",
      musicstore: "€2,888.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--ROLRD2000EX",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Roland-RD-2000-EX-Digital-Stage-Piano/6KU9",
      andertons: "https://www.andertons.co.uk/roland-rd2000-ex-stage-piano/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Roland-RD-2000-EX/art-KEY0006021-000",
      reverb: "https://reverb.com/p/roland-rd-2000ex-88-key-digital-stage-piano"
    }
  },
  638: {
    prices: {
      andertons: "£2,441.00",
      musicstore: "€2,799.00",
      zzounds: "$3,199.99",
      gear4music: "£2,398.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--YAMYC88",
      amazon: "https://www.amazon.com/dp/B08RNKDLMN?tag=topmusicg-20",
      andertons: "https://www.andertons.co.uk/yamaha-yc88-88-key-drawbar-organ-stage-keyboard",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-YC88/art-KEY0005386-000",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Yamaha-YC88-Digital-Stage-Keyboard-with-Drawbars/3Q2G"
    }
  },
    639: {
    prices: {
      amazon: "$4,699.99",
      zzounds: "$4,499.99",
      gear4music: "£4,290.00",
      andertons: "£4,290.00"
    },
    na: ["musicstore"],
    urls: {
      zzounds: "https://www.zzounds.com/item--YAMMONTAGEM8X",
      amazon: "https://www.amazon.com/dp/B0CFBC7MNY?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Yamaha-Montage-M8X-Synthesizer/7H6C",
      andertons: "https://www.andertons.co.uk/yamaha-montage-m8x-synthesizer/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-Montage-M8x/art-SYN0008831-000",
      reverb: "https://reverb.com/p/yamaha-montage-m8x-88-key-synthesizer"
    }
  },
  640: {
    prices: {
      zzounds: "$4,629.99",
      gear4music: "£3,802.00",
      andertons: "£3,736.00",
      musicstore: "€3,869.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--ROLFANTOM8EX",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Roland-Fantom-8-EX-88-Key-Synthesizer-Keyboard/6DQZ",
      andertons: "https://www.andertons.co.uk/roland-fantom-8-ex-88-key-flagship-synthesizer/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Roland-FANTOM-8-EX/art-SYN0008964-000",
      reverb: "https://reverb.com/p/roland-fantom-8-ex-88-key-workstation-keyboard"
    }
  },
  641: {
    prices: {
      zzounds: "$3,299.00",
      gear4music: "£1,899.00",
      andertons: "£1,929.00",
      musicstore: "€2,219.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--NORELECTRO7D61",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Nord-Electro-7-61-Key-Semi-Weighted-Keyboard/7T19",
      andertons: "https://www.andertons.co.uk/nord-electro-7-61-stage-piano/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Clavia-Nord-Electro-7-61/art-KEY0006274-000"
    }
  },
  642: {
    prices: {
      zzounds: "$1,999.99",
      gear4music: "£1,749.00",
      andertons: "£1,749.00",
      musicstore: "€2,299.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--KORGRANDSTAGEX",
      amazon: "https://www.amazon.com/dp/B0DKN7FL2J?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Korg-Grandstage-X/6707",
      andertons: "https://www.andertons.co.uk/Korg-Grandstage-X-Stage-Piano",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Korg-Grandstage-X-inkl-Wooden-stand/art-KEY0005938-000",
      reverb: "https://reverb.com/p/korg-grandstage-x-88-key-digital-piano"
    }
  },
  643: {
    prices: {
      zzounds: "$1,599.00",
      gear4music: "£1,399.00",
      andertons: "£1,159.00",
      musicstore: "€1,369.00"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--ARAASTROLAB",
      amazon: "https://www.amazon.com/dp/B0CVBHTGVR?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Arturia-Astrolab-61-Note-Stage-Keyboard-Silver/82CQ",
      andertons: "https://www.andertons.co.uk/arturia-astrolab-61-key-synth",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Arturia-AstroLab-61/art-SYN0008965-000"
    }
  },
  644: {
    prices: {
      andertons: "£1,188.00",
      gear4music: "£1,188.00",
      musicstore: "€1,399.00",
      zzounds: "$1,499.99"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--YAMCK88",
      amazon: "https://www.amazon.com/dp/B0BTQ3HXRS?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Keyboards-and-Pianos/Yamaha-CK88-Stage-Keyboard/5HLE",
      andertons: "https://www.andertons.co.uk/yamaha-ck88-88-key-ghs-graded-hammer-standard-keyboard/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-CK88/art-KEY0005768-000"
    }
  },
  645: {
    prices: {
      gear4music: "£277.00",
      andertons: "£275.00",
      musicstore: "€304.00",
      zzounds: "$429.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Focal-Alpha-65-Evo-Active-Studio-Monitor/3T37",
      andertons: "https://www.andertons.co.uk/focal-alpha-65-evo-active-studio-monitor-each/",
      amazon: "https://www.amazon.com/Focal-Professional-Alpha-Studio-Monitors/dp/B0989ZV9BH",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Focal-Alpha-65-Evo/art-REC0015459-000",
      zzounds: "https://www.zzounds.com/item--FOLALPHA65EVO"
    }
  },
  646: {
    prices: {
      musicstore: "€169.00",
      zzounds: "$156.00",
      andertons: "£132.00",
      gear4music: "£149.00"
    },
    urls: {
      amazon: "https://www.amazon.com/IsoAcoustics-ISO-200-Isolation-Stands-Monitors/dp/B07D7K4Q54",
      zzounds: "https://www.zzounds.com/item--ISOISO200",
      musicstore: "https://www.musicstore.com/en_OE/EUR/IsoAcoustics-ISO-200/art-REC0013752-000",
      andertons: "https://www.andertons.co.uk/isoacoustics-200-stands-pair-black/",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/IsoAcoustics-ISO-200-Stands-Pair/2I7W"
    }
  },
  648: {
    prices: {
      amazon: "$79.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B00N4Q25R8?tag=topmusicg-20"
    },
    na: ["musicstore","gear4music","zzounds","andertons","reverb"]
  },
  647: {
    prices: {
      musicstore: "€285.00",
      zzounds: "$249.00",
      gear4music: "£199.00",
      andertons: "£219.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/SONARWORKS-SoundID-Reference-Speakers-Headphones-Mic/art-PCM0016890-000",
      zzounds: "https://www.zzounds.com/item--SNWSOUNDIDSPHP",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Sonarworks-SoundID-Reference-Speaker-and-Headphone/6RQC",
      andertons: "https://www.andertons.co.uk/sonarworks-soundid-reference-for-speakers--headphones-esd/"
    }
  },
  649: {
    prices: {
      musicstore: "€315.00",
      gear4music: "£249.00",
      andertons: "£309.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Genelec-GLM-Set/art-REC0012270-000",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Genelec-GLM-3-Genelec-Loudspeaker-Manager-User-Kit/226N",
      andertons: "https://www.andertons.co.uk/genelec-glm-3-loudspeaker-manager-user-kit/"
    },
    na: ["zzounds","reverb","amazon"]
  },
  650: {
    prices: {
      amazon: "$39.99"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Auralex-MoPad-XL-Speaker-Pad-Set/art-REC0011572-000",
      amazon: "https://www.amazon.com/dp/B00266HBSU?tag=topmusicg-20"
    },
    oos: ["musicstore"],
    na: ["gear4music","andertons","reverb","zzounds"]
  },
  651: {
    prices: {
      zzounds: "$399.15",
      amazon: "$599.99"
    },
    urls: {
      zzounds: "https://www.zzounds.com/item--ULTMS100B",
      amazon: "https://www.amazon.com/Ultimate-Support-MS-100B-Professional-Adjustable/dp/B005OWHATS"
    },
    na: ["musicstore","gear4music","andertons","reverb"]
  },
  652: {
    prices: {
      gear4music: "£215.00",
      musicstore: "€264.00",
      zzounds: "$249.00",
      andertons: "£205.00",
      thomann: "€259.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Lewitt-LCT-440-PURE-Condenser-Microphone/1ZJI",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Lewitt-LCT-440-Pure/art-REC0013117-000",
      zzounds: "https://www.zzounds.com/item--LEWLCT440PURE?siid=244282",
      andertons: "https://www.andertons.co.uk/lewitt-lct-440-pure-large-diaphragm-condenser-microphone/",
      thomann: "https://go.linkapprove.com/GgqzfWLlg"
    }
  },
  654: {
    prices: {
      gear4music: "£976.00",
      zzounds: "$1,295.00",
      andertons: "£966.00",
      musicstore: "€1,039.00",
      thomann: "€1,049.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Neumann-TLM-103-Condenser-Microphone-Nickel/22FD",
      zzounds: "https://www.zzounds.com/item--NEUTLM103",
      andertons: "https://www.andertons.co.uk/neumann-tlm103-studio-condenser-mic/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Neumann-TLM103-ni-Condenser-Microphone/art-REC0000317-000",
      thomann: "https://go.linkapprove.com/hXBcfTFwp"
    }
  },
  655: {
    prices: {
      gear4music: "£1,020.00",
      andertons: "£949.00",
      zzounds: "$1,299.00",
      musicstore: "€1,149.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Warm-Audio-WA-8000-Condenser-Microphone/436V",
      andertons: "https://www.andertons.co.uk/warm-audio-wa-8000-large-diaphragm-condenser-microphone/",
      zzounds: "https://www.zzounds.com/item--WAUWA8000",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Warm-Audio-WA-8000/art-REC0015721-000",
      thomann: "https://go.linkapprove.com/k5K2vcG1D"
    }
  },
  656: {
    prices: {
      gear4music: "£1,283.00",
      andertons: "£1,226.00",
      zzounds: "$1,499.00",
      musicstore: "€1,489.00",
      thomann: "€1,449.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Universal-Audio-Sphere-DLX-Modeling-Microphone/5B0C",
      amazon: "https://www.amazon.com/Universal-Audio-Sphere-Modeling-Microphone/dp/B0C35LC2JZ",
      zzounds: "https://www.zzounds.com/item--UADSPHEREDLX",
      andertons: "https://www.andertons.co.uk/universal-audio-sphere-dlx-modelling-microphone",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Universal-Audio-Sphere-DLX-Modeling-Microphone/art-REC0016277-000",
      thomann: "https://go.linkapprove.com/7jp4n3eYX"
    }
  },
  657: {
    prices: {
      gear4music: "£177.00",
      andertons: "£143.00",
      zzounds: "$299.00",
      musicstore: "€259.00",
      thomann: "€249.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/sE-Electronics-SE2200-Large-Diaphragm-Condenser-Microphone/2CYA",
      amazon: "https://www.amazon.com/SE-ELECTRONICS-Diaphragm-Condenser-Shockmount/dp/B077HZJJSJ",
      andertons: "https://www.andertons.co.uk/se-electronics-se2200a-microphone",
      zzounds: "https://www.zzounds.com/item--SEESE2200",
      musicstore: "https://www.musicstore.com/en_OE/EUR/sE-electronics-sE2200/art-REC0013378-000",
      thomann: "https://go.linkapprove.com/6lwGTocvD"
    }
  },

  671: {
    prices: {
      gear4music: "£144.00",
      amazon: "$199.00",
      andertons: "£144.00",
      musicstore: "€169.00"
    },
    oos: [
      "zzounds"
    ],
    urls: {
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Behringer-FLOW-8-8-Channel-Digital-Mixer/3N67",
      amazon: "https://www.amazon.com/dp/B08NDBQM5W?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--BEHFLOW8",
      andertons: "https://www.andertons.co.uk/behringer-flow-8-8-input-digital-mixer-with-bluetooth-audio-app-contro/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Behringer-Flow-8/art-PAH0022110-000"
    }
  },
  672: {
    prices: {
      zzounds: "$99.00",
      musicstore: "€129.00",
      gear4music: "£82.00",
      andertons: "£82.00",
      thomann: "€119.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B072F5J32C?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--LEWLCT240PRO",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Lewitt-LCT-240-Pro-Black-/art-REC0013523-000",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Lewitt-LCT-240-PRO-Large-Diaphragm-Condenser-Microphone-Black/24PS",
      andertons: "https://www.andertons.co.uk/lewitt-lct-240-pro-bk-ea-condenser-microphone-fet-sound/?search_query=Lewitt%20LCT%20240%20PRO",
      thomann: "https://go.linkapprove.com/v1VBvtvYo"
    }
  },
  673: {
    prices: {
      gear4music: "£198.25",
      musicstore: "€299.00",
      andertons: "£199.00",
      thomann: "€279.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Aston-Microphones-Origin-Cardioid-Condenser-Microphone/1F3F",
      amazon: "https://www.amazon.com/dp/B019RVU0C0?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--ASTORIGIN",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Aston-Microphones-Origin-Black-Bundle/art-REC0014747-000",
      andertons: "https://www.andertons.co.uk/aston-origin-cardioid-condenser-microphone/",
      thomann: "https://go.linkapprove.com/FpBlfVG7c"
    }
  },
  676: {
    prices: {
      gear4music: "£2,199.00",
      zzounds: "$3,499.00",
      andertons: "£2,199.00",
      musicstore: "€2,489.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Audient-Horizon-8P-Thunderbolt-3-Audio-Interface/8EJC",
      zzounds: "https://www.zzounds.com/item--ADIHORIZON8P?siid=398233",
      andertons: "https://www.andertons.co.uk/audient-horizon-8p-audio-interface/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Audient-Horizon-8P/art-PCM0019045-000"
    }
  },
  681: {
    prices: {
      gear4music: "£369.00",
      andertons: "£379.00",
      musicstore: "€399.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FYamaha-BB-234-4-String-Bass-Guitar-Black%2F21QT",
      zzounds: "https://www.zzounds.com/item--YAMBB234",
      andertons: "https://www.andertons.co.uk/yamaha-bb234-bass-guitar-in-black/",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-BB234-Black/art-BAS0009147-000"
    }
  },
  682: {
    prices: {
      gear4music: "£219.00",
      zzounds: "$249.00",
      andertons: "£229.00",
      musicstore: "€239.00",
      amazon: "$249.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FIbanez-TMB30-Talman-Bass-Black%2F297J",
      zzounds: "https://www.zzounds.com/item--IBATMB30?siid=227612",
      andertons: "https://www.andertons.co.uk/ibanez-tmb30-bk-30-short-scale-bass-in-black/?search_query=Ibanez%20TMB30%20Talman",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Ibanez-Standard-TMB30-BK-Black/art-BAS0008306-000",
      amazon: "https://www.amazon.com/Ibanez-TMB30-Talman-Standard-Black/dp/B01BLLE250"
    }
  },
  9027: {
    prices: {
      gear4music: "£1,399.00",
      andertons: "£1,399.00"
    }
  },
  9028: {
    prices: {
      gear4music: "£685.00",
      andertons: "£749.00"
    }
  },
  9030: {
    prices: {
      gear4music: "£299.00"
    }
  },
  9034: {
    prices: {
      gear4music: "£1,099.00",
      andertons: "£1,049.00"
    }
  },
  9031: {
    prices: {
      gear4music: "£404.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FSquier-Paranormal-Rascal-Bass-HH-Metallic-Black%2F5F9D",
      zzounds: "https://www.zzounds.com/item--SQUPRBHH"
    },
    oos: ["gear4music", "zzounds"]
  },
  9032: {
    prices: {
      gear4music: "£409.00",
      andertons: "£419.00"
    }
  },
  9033: {
    prices: {
      gear4music: "£327.00",
      andertons: "£399.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FEpiphone-Newport-Bass-Pacific-Blue%2F51PH"
    },
    oos: ["gear4music"]
  },
  683: {
    prices: {
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2Fus%2Fen%2FGuitar-and-Bass%2FGandL-Tribute-L-2000-Electric-Bass-Black-Gloss%2F1YLG",
      zzounds: "https://www.zzounds.com/item--GLGTL2000",
      musicstore: "https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=https%3A%2F%2Fwww.musicstore.com%2Fen_OE%2FEUR%2FG-L-Tribute-L-2000-Premium-MN-BB-Blueburst%2Fart-BAS0002876-000"
    },
    oos: [ "andertons" ]
  },
  680: {
    prices: {
      gear4music: "£170.00",
      zzounds: "$259.00",
      andertons: "£159.00",
      musicstore: "€199.00"
    },
    urls: {
      gear4music: "https://www.awin1.com/cread.php?awinmid=1117&awinaffid=2891111&ued=https%3A%2F%2Fwww.gear4music.com%2FGuitar-and-Bass%2FSquier-Sonic-Bronco-Bass-Black%2F5E5O",
      zzounds: "https://www.zzounds.com/item--SQU0373800?siid=334385",
      andertons: "https://www.andertons.co.uk/squier-sonic-bronco-bass-guitar-black/?im_ref=RXMUIbRfWxyZTGWz-ZyhoTUcUkr1igXv5Sfr3I0&sharedid=&irpid=7292297&irgwc=1&afsrc=1",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Squier-Sonic-Bronco-Bass-IL-Black/art-BAS0012451-000?utm_source=awin&sv1=affiliate&sv_campaign_id=2891111&awc=63816_1792002030_39c2c8c452e5613efa90f53100a9b635&ProgramUUID=_FwKAQMErFkAAAGNPHB7dnnu"
    }
  },
  679: {
    prices: {
      zzounds: "$399.00",
      andertons: "£279.00",
      musicstore: "€399.00"
    },
    urls: {
      amazon: "https://www.amazon.com/dp/B07MWZ9FMR?tag=topmusicg-20",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/IK-Multimedia-AXE-IO/2SMV",
      zzounds: "https://www.zzounds.com/item--IKMAXEIO?siid=253067",
      andertons: "https://www.andertons.co.uk/ik-multimedia-axe-i-o-usb-audio-interface-w-advanced-guitar-tone-shaping/?search_query=IK%20Multimedia%20AXE%20IO",
      musicstore: "https://www.musicstore.com/en_OE/EUR/IK-Multimedia-AXE-I-O-AmpliTube-5-Max/art-PCM0016881-000"
    }
  },
  678: {
    prices: {
      musicstore: "€749.00",
      gear4music: "£587.00",
      andertons: "£587.00",
      zzounds: "$699.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/Yamaha-URX44V-Black/art-PCM0018734-000",
      gear4music: "https://www.gear4music.com/PA-DJ-and-Lighting/Yamaha-URX44V-USB-Streaming-Mixer-with-HDMI-Black/7QPI",
      andertons: "https://www.andertons.co.uk/yamaha-urx44v-b-premium-audio-interface-with-video-thru/",
      zzounds: "https://www.zzounds.com/item--YAMURX44V?siid=383385"
    }
  },
  677: {
    prices: {
      zzounds: "$2,995.00",
      andertons: "£2,039.00",
      musicstore: "€2,399.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Antelope-Audio-Orion-Studio-Synergy-Core/33P8",
      zzounds: "https://www.zzounds.com/item--ANEORNSTDSYNCORE?siid=268656",
      andertons: "https://www.andertons.co.uk/antelope-audio-orion-studio-synergy-core/?search_query=Antelope%20Orion%20Studio%20Synergy%20Core",
      musicstore: "https://www.musicstore.com/en_OE/EUR/ANTELOPE-Orion-Studio-Synergy-Core/art-PCM0015924-000"
    }
  },
  675: {
    prices: {
      zzounds: "$249.00",
      gear4music: "£149.00",
      musicstore: "€229.00",
      andertons: "£149.00"
    },
    urls: {
      musicstore: "https://www.musicstore.com/en_OE/EUR/sE-electronics-X1R-Ribbon-Microphone-/art-REC0009426-000",
      gear4music: "https://www.gear4music.com/Recording-and-Computers/sE-Electronics-sE-X1R-Ribbon-Microphone/I6K",
      zzounds: "https://www.zzounds.com/item--SEEX1R?siid=133957",
      andertons: "https://www.andertons.co.uk/se-electronics-se-x1-r-ribbon-mic/",
      thomann: "https://go.linkapprove.com/k5K2vcG1D"
    }
  },
  674: {
    prices: {
      zzounds: "$799.00",
      gear4music: "£599.00",
      musicstore: "€589.00",
      andertons: "£598.00",
      thomann: "€619.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Recording-and-Computers/Neumann-TLM-102-Condenser-Microphone-Black/C56",
      amazon: "https://www.amazon.com/dp/B003HGLPC6?tag=topmusicg-20",
      zzounds: "https://www.zzounds.com/item--NEUTLM102",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Neumann-TLM-102-Studio-Microphone-Nickel/art-REC0007197-000",
      andertons: "https://www.andertons.co.uk/neumann-tlm102-studio-condenser-mic-in-nickel-finish/",
      thomann: "https://go.linkapprove.com/ohTbvlegh"
    }
  },
  13: {prices:{amazon:"$299.00",zzounds:"$299.00",andertons:"£215.00",gear4music:"£215.00",musicstore:"€249.00"}},
  14: {prices:{amazon:"$839.95",zzounds:"$849.00",gear4music:"£699.00",musicstore:"€849.00"}},
  15: {prices:{amazon:"$199.00",zzounds:"$224.99",gear4music:"£189.00",andertons:"£185.00",musicstore:"€172.00"}},
  16: {prices:{amazon:"$999.00",zzounds:"$999.00",gear4music:"£849.00",andertons:"£849.00",musicstore:"€945.00"}},
  17: {prices:{amazon:"$999.00",zzounds:"$999.00",gear4music:"£715.00",andertons:"£715.00",musicstore:"€889.00"}},
  18: {prices:{amazon:"$249.99",zzounds:"$299.99",gear4music:"£230.00",andertons:"£227.00",musicstore:"€295.00"}},
  19: {prices:{amazon:"$398.99",zzounds:"$398.99",gear4music:"£263.00",andertons:"£254.00",musicstore:"€289.00"}},
  20: {prices:{amazon:"$269.00",zzounds:"$269.00",gear4music:"£199.25",musicstore:"€266.00"}},
  21: {prices:{amazon:"$899.99",zzounds:"$939.00",andertons:"£600.00",gear4music:"£600.00",musicstore:"€649.00"}},
  22: {prices:{andertons:"£959.00",gear4music:"£812.00",musicstore:"€949.00"}},
  23: {prices:{amazon:"$199.99",andertons:"£129.00",gear4music:"£129.00",musicstore:"€149.00",zzounds:"$199.99"}},
  24: {prices:{amazon:"£339.00",andertons:"£295.00",gear4music:"£298.00",musicstore:"€359.00"},urls:{zzounds:"https://www.zzounds.com/item--SENHD490PRO?siid=346773"}},
  1053: {prices:{amazon:"$499.00",andertons:"£351.00",gear4music:"£351.00",musicstore:"€432.00",zzounds:"$499.00"},urls:{zzounds:"https://www.zzounds.com/item--SENHD490PROPLUS?siid=346774",gear4music:"https://www.gear4music.com/Recording-and-Computers/Sennheiser-HD-490-Pro-Plus-Open-Back-Headphones/62YL"},oos:[]},
  1054: {prices:{andertons:"£540.00",gear4music:"£568.00",musicstore:"€699.00",zzounds:"$899.00"}},
  25: {prices:{amazon:"$169.00",zzounds:"$159.00",gear4music:"£148.00",andertons:"£133.00",musicstore:"€149.00"}},
  26: { prices: { amazon: "$113.00", gear4music: "£85.00", musicstore: "€89.00" }, urls: { zzounds: "https://www.zzounds.com/item--SNYMDR7506" }, oos: ["zzounds"] },
  29: {prices:{pluginboutique:"€906.50",andertons:"£639.00",zzounds:"$1,069.00",gear4music:"£639.00",musicstore:"€899.00"},pbCur:{us:"$1,069.00",uk:"£789.00"}},
  684: {prices:{amazon:"$149.99",gear4music:"£115.00",andertons:"£105.00",zzounds:"$149.99",musicstore:"€138.00"}},

1001: {prices:{pluginboutique:"€200.65",gear4music:"£100.00",andertons:"£163.00",zzounds:"$199.00",musicstore:"€199.00"},pbCur:{us:"$199.00",uk:"£179.00"}},

1002: {prices:{pluginboutique:"€182.01",gear4music:"£125.00",andertons:"£128.00",zzounds:"$179.00",musicstore:"€159.00"},pbCur:{us:"$179.00",uk:"£166.00"}},

1003: {prices:{pluginboutique:"€184.48",andertons:"£199.00"},pbCur:{us:"$199.00",uk:"£158.95"}},


1004: {prices:{pluginboutique:"€226.88"},pbCur:{us:"$249.00",uk:"£199.00"}},

1005: {prices:{pluginboutique:"€114.95",gear4music:"£67.00",andertons:"£125.00",zzounds:"$189.00"},pbCur:{us:"$94.00",uk:"£99.95"}},

1006: {prices:{pluginboutique:"€200.65",gear4music:"£168.00",zzounds:"$199.00",musicstore:"€189.00"},pbCur:{us:"$199.00",uk:"£179.00"}},
1007: {prices:{pluginboutique:"€99.83"},pbCur:{us:"$99.00",uk:"£99.00"}},
1008: {prices:{pluginboutique:"€120.00"},pbCur:{us:"$128.00",uk:"£99.00"}},

1009: {prices:{pluginboutique:"€20.06"},pbCur:{us:"$19.90",uk:"£18.00"}},
1010: {prices:{pluginboutique:"€89.75",gear4music:"£65.00"},pbCur:{us:"$89.00",uk:"£75.00"}},

1011: {prices:{pluginboutique:"€49.40",gear4music:"£39.00"},pbCur:{us:"$55.00",uk:"£42.00"}},

1012: {prices:{pluginboutique:"€83.70",gear4music:"£65.00"},pbCur:{us:"$79.00",uk:"£71.00"}},
1013: {prices:{pluginboutique:"€89.75"},pbCur:{us:"$89.00",uk:"£74.95"}},

1014: {prices:{pluginboutique:"€301.50",gear4music:"£269.50",musicstore:"€295.00"},pbCur:{us:"$299.00",uk:"£269.00"}},

1015: {prices:{pluginboutique:"€704.83",gear4music:"£547.00",zzounds:"$699.00",andertons:"£547.00",musicstore:"€629.00"},pbCur:{us:"$699.00",uk:"£699.00"}},
1016: {prices:{pluginboutique:"€99.83",gear4music:"£88.00"},pbCur:{us:"$99.00",uk:"£88.00"}},

1017: {prices:{pluginboutique:"€150.25"},pbCur:{us:"$139.00",uk:"£129.00"}},
1018: {prices:{pluginboutique:"€150.25",gear4music:"£104.00",andertons:"£104.00",zzounds:"$149.00"},pbCur:{us:"$149.00",uk:"£134.00"}},

1019: {prices:{pluginboutique:"€240.79",musicstore:"€229.00",andertons:"£189.00",zzounds:"$299.00"},pbCur:{us:"$199.00",uk:"£188.00"}},

1020: {prices:{pluginboutique:"€131.08"},pbCur:{us:"$129.99",uk:"£112.00"}},

1021: {prices:{pluginboutique:"€49.40",gear4music:"£73.00",zzounds:"$79.00",andertons:"£70.00",musicstore:"€77.00"},pbCur:{us:"$49.00",uk:"£44.00"}},


1022: {prices:{pluginboutique:"€64.53"},pbCur:{us:"$69.99",uk:"£49.96"}},
1023: {prices:{pluginboutique:"€59.50"},pbCur:{us:"$59.00",uk:"£50.00"}},

1025: {prices:{pluginboutique:"€442.65",gear4music:"£389.00",andertons:"£389.00",musicstore:"€429.00"},pbCur:{us:"$399.00",uk:"£389.00"}},
1027: {prices:{pluginboutique:"€130.08"},pbCur:{us:"$129.00",uk:"£109.00"}},
1028: {prices:{pluginboutique:"€99.83",gear4music:"£83.00"},pbCur:{us:"$99.00",uk:"£79.00"}},

1030: {prices:{pluginboutique:"€310.97",gear4music:"£249.00"},pbCur:{us:"$269.00",uk:"£255.60"}},
1041: {prices:{pluginboutique:"€331.75",gear4music:"£295.00",andertons:"£289.00",musicstore:"€319.00"},pbCur:{us:"$299.00",uk:"£280.00"}},

1040: {prices:{pluginboutique:"€72.00",gear4music:"£125.00"},pbCur:{us:"$74.50",uk:"£65.40"}},
1032: {prices:{pluginboutique:"€99.83",zzounds:"$99.00",gear4music:"£74.99",amazon:"$119.00",musicstore:"€99.00",andertons:"£74.00"},pbCur:{us:"$99.00",uk:"£85.00"}},

1034: {prices:{pluginboutique:"€442.65",gear4music:"£379.00",andertons:"£319.00",zzounds:"$519.00",musicstore:"€439.00"},pbCur:{us:"$519.00",uk:"£389.00"}},

1035: {prices:{pluginboutique:"€216.59",gear4music:"£155.00"},pbCur:{us:"$199.00",uk:"£190.80"}},

1036: {prices:{pluginboutique:"€144.60",gear4music:"£250.00"},pbCur:{us:"$149.50",uk:"£119.40"}},

1038: {prices:{pluginboutique:"€146.20",gear4music:"£149.00",musicstore:"€194.00"},pbCur:{us:"$149.00",uk:"£124.80"}},

1039: {prices:{pluginboutique:"€271.04",gear4music:"£215.00"},pbCur:{us:"$249.00",uk:"£238.80"}},

  9001: { prices: { andertons: "£40.00", gear4music: "£40.00", musicstore: "€49.00", zzounds: "$49.00" }, urls: { andertons: "https://www.andertons.co.uk/tc-electronic-polytune-clip-black/", gear4music: "https://www.gear4music.com/Guitar-and-Bass/TC-Electronic-Polytune-Clip-Black/1QOV", musicstore: "https://www.musicstore.com/en_OE/EUR/TC-Electronic-PolyTune-Clip/art-GIT0035089-000", amazon: "https://www.amazon.com/dp/B00ZU4G0ZK?tag=topmusicg-20", zzounds: "https://www.zzounds.com/item--TCEPOLYTUNECLIP" }, oos: ["zzounds"] },

  61: { prices: { andertons: "£60.00", zzounds: "$60.00", gear4music: "£59.00", musicstore: "€89.00", amazon: "$59.99" }, urls: { andertons: "https://www.andertons.co.uk/peterson-stroboclip-hd-tuner/", zzounds: "https://www.zzounds.com/item--PET403868?siid=353715", gear4music: "https://www.gear4music.com/Guitar-and-Bass/Peterson-StroboClip-HD-Clip-On-Strobe-Tuner/200W", musicstore: "https://www.musicstore.com/en_OE/EUR/Peterson-StroboClip-HDC/art-ACC0011868-000", amazon: "https://www.amazon.com/dp/B06ZZX99G8?tag=topmusicg-20" } },

  9004: { prices: { andertons: "£59.00", gear4music: "£55.00", musicstore: "€94.00", zzounds: "$99.00" }, urls: { andertons: "https://www.andertons.co.uk/tc-electronic-polytune-3-tuner-pedal-bonafide-buffer/", gear4music: "https://www.gear4music.com/Guitar-and-Bass/TC-Electronic-PolyTune-3-Tuner-Pedal/1YEL", musicstore: "https://www.musicstore.com/en_OE/EUR/TC-Electronic-PolyTune-3/art-GIT0042309-000", amazon: "https://www.amazon.com/dp/B06Y4G7NQD?tag=topmusicg-20", zzounds: "https://www.zzounds.com/item--TCEPOLYTUNE3" }, oos: ["zzounds"] },

  9003: { prices: { zzounds: "$149.00", musicstore: "€149.00", andertons: "£149.00", gear4music: "£128.00", amazon: "$149.00" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Peterson-StroboStomp-HD-Compact-Strobe-Pedal-Tuner/2VSD", musicstore: "https://www.musicstore.com/en_OE/EUR/Peterson-StroboStomp-HD/art-GIT0048384-000", andertons: "https://www.andertons.co.uk/peterson-strobostomp-hd-compact-strobe-pedal-tuner/", zzounds: "https://www.zzounds.com/item--PET403884?siid=353716", amazon: "https://www.amazon.com/dp/B07PW9KBBJ?tag=topmusicg-20" } },

  9005: { prices: { andertons: "£79.00", gear4music: "£73.00", zzounds: "$83.00", musicstore: "€99.00", amazon: "$99.00" }, urls: { andertons: "https://www.andertons.co.uk/korg-pitchblack-x-chromatic-pedal-tuner/", gear4music: "https://www.gear4music.com/Guitar-and-Bass/Korg-Pitchblack-X-Chromatic-Pedal-Tuner/57UD", zzounds: "https://www.zzounds.com/item--KORPBX?siid=324712", amazon: "https://www.amazon.com/dp/B0BDMXG1N3?tag=topmusicg-20", musicstore: "https://www.musicstore.com/en_OE/EUR/Korg-Pitchblack-X/art-GIT0059526-000" } },

  9006: { prices: { andertons: "£145.00", zzounds: "$149.00", musicstore: "€152.00", amazon: "$149.00" }, urls: { andertons: "https://www.andertons.co.uk/walrus-audio-canvas-tuner-pedal/", zzounds: "https://www.zzounds.com/item--WLRCANVASTUNER?siid=340870", amazon: "https://www.amazon.com/dp/B0CF66FMZ3?tag=topmusicg-20", musicstore: "https://www.musicstore.com/en_OE/EUR/Walrus-Audio-Canvas-Tuner/art-GIT0063151-000" } },

  9007: { prices: { musicstore: "€25.00", gear4music: "£24.00", amazon: "$29.99" }, urls: { gear4music: "https://www.gear4music.com/Guitar-and-Bass/Korg-AW-LT100B-Clip-on-Bass-Tuner/1YYP", amazon: "https://www.amazon.com/dp/B071X4VP15?plpRedirect=mhFallback&ref=clp_hp_h_pc&th=1&tag=topmusicg-20", musicstore: "https://www.musicstore.com/en_OE/EUR/Korg-AW-LT100B/art-ACC0007551-000" }, oos: ["gear4music"] },

  9008: { prices: { zzounds: "$20.00", gear4music: "£18.00", amazon: "$24.99" }, urls: { zzounds: "https://www.zzounds.com/item--SNAST8T", amazon: "https://www.amazon.com/dp/B0CJRXHK6H?tag=topmusicg-20", gear4music: "https://www.gear4music.com/Guitar-and-Bass/Snark-ST-8-Super-Tight-Rechargable-Tuner-Titanium/6NCL" }, oos: ["gear4music"] },
  9051: {
    prices: { gear4music: '£248.00', zzounds: '$299.99', andertons: '£249.00', reverb: '$279.00' },
    urls: {
      gear4music: 'https://www.gear4music.com/Guitar-and-Bass/Ampeg-Rocket-Bass-110/3T6Q',
      zzounds: 'https://www.zzounds.com/item--AMPRB110',
      andertons: 'https://www.andertons.co.uk/ampeg-rocket-rb-110-50w-bass-combo',
      reverb: 'https://reverb.com/p/ampeg-rocket-bass-rb-110'
    }
  },
  9052: {
    prices: { zzounds: '$149.99', andertons: '£159.00', reverb: '$149.99' },
    urls: {
      zzounds: 'https://www.zzounds.com/item--FEN2370200',
      andertons: 'https://www.andertons.co.uk/Fender-Rumble-25-V3-Bass-Amp-230v-UK',
      reverb: 'https://reverb.com/p/fender-rumble-25'
    }
  },
  9053: {
    prices: { gear4music: '£79.00', zzounds: '$84.99', musicstore: '€75.00', reverb: '$79.00' },
    urls: {
      gear4music: 'https://www.gear4music.com/Guitar-and-Bass/Blackstar-Fly3-Bass-Mini-Amplifier/1JD3',
      zzounds: 'https://www.zzounds.com/item--BLCFLY3BASS',
      musicstore: 'https://www.musicstore.com/en_OE/EUR/Blackstar-Fly-3-Bass-Mini-Amp/art-BAS0008501-000',
      andertons: 'https://www.andertons.co.uk/blackstar-fly-bass-mini-bass-guitar-amp/?search_query=Blackstar%20Fly%203%20Bass',
      reverb: 'https://reverb.com/p/blackstar-fly-3-bass'
    }
  },
  9055: {
    prices: { gear4music: '£499.00', zzounds: '$499.99', andertons: '£449.00', musicstore: '€479.00', amazon: '$499.99', reverb: '$499.00' },
    urls: {
      gear4music: 'https://www.gear4music.com/Guitar-and-Bass/Markbass-Micromark-801-Bass-Combo-Amp/1AJ8',
      zzounds: 'https://www.zzounds.com/item--MBAMICROMARK801',
      andertons: 'https://www.andertons.co.uk/markbass-mm801-micromark-801-combo/?search_query=Markbass%20Micromark%20801',
      musicstore: 'https://www.musicstore.com/en_OE/EUR/Markbass-Micromark-801-Combo/art-BAS0005748-000',
      amazon: 'https://www.amazon.com/dp/B08HXQZ5XY',
      reverb: 'https://reverb.com/p/markbass-micromark-801'
    }
  },
  9056: {
    prices: {
      gear4music: "£419.00",
      amazon: "$449.99",
      zzounds: "$429.99",
      andertons: "£419.00",
      musicstore: "€429.00"
    }
  ,
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Blackstar-HT-1R-MkIII-1W-Combo/6D75",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Blackstar-HT-1RH-MKIII-1x8-Combo/art-GIT0061717-000",
      amazon: "https://www.amazon.com/dp/B0D5VH8P5T",
      andertons: "https://www.andertons.co.uk/Blackstar-HT-1R-MkIII-Valve-Combo-Reverb",
      zzounds: "https://www.zzounds.com/item--BLCHT1RHMK3?siid=363403"
    }
  },
  9057: {
    prices: {
      gear4music: "£239.00",
      amazon: "$269.99",
      zzounds: "$259.99",
      andertons: "£239.00",
      musicstore: "€249.00"
    }
  ,
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Marshall-DSL1CR-1W-1x8-Valve-Combo-with-Reverb/26GQ",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Marshall-DSL1CR-2-Channel-Valve-Combo-1W-Black/art-GIT0043109-000",
      amazon: "https://www.amazon.com/dp/B079BZZYW2",
      andertons: "https://www.andertons.co.uk/marshall-amps/marshall-dsl1r-1w-combo",
      zzounds: "https://www.zzounds.com/item--MSHDSL1CR"
    }
  },
  9058: {
    prices: {
      gear4music: "£179.00",
      amazon: "$179.99",
      zzounds: "$179.99",
      andertons: "£175.00",
      musicstore: "€179.00"
    }
  ,
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Fender-Mustang-LT25-Combo/2RA7",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Mustang-LT25-Combo/art-GIT0048376-000",
      amazon: "https://www.amazon.com/dp/B07N29M92M",
      andertons: "https://www.andertons.co.uk/fender-mustang-lt25-230v-eu",
      zzounds: "https://www.zzounds.com/item--FEN2311100"
    }
  },
  9059: {
    prices: {
      gear4music: "£1,199.00",
      zzounds: "$1,199.99",
      andertons: "£1,099.00",
      musicstore: "€1,099.00",
      amazon: "$1,199.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Fender-Hot-Rod-Deluxe-IV/28KU",
      zzounds: "https://www.zzounds.com/item--FEN223120",
      andertons: "https://www.andertons.co.uk/fender-hot-rod-deluxe-iv-blk-2231204000",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Hot-Rod-Deluxe-IV/art-GIT0044442-000",
      amazon: "https://www.amazon.com/dp/B0798463RD"
    }
  },
  9060: {
    prices: {
      gear4music: "£261.00",
      zzounds: "$249.99",
      andertons: "£259.99",
      musicstore: "€259.00",
      amazon: "$269.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Blackstar-Debut-50R-50w-1x12-Combo-Amp-Black/5GXJ",
      zzounds: "https://www.zzounds.com/item--BLCDEBUT50R",
      andertons: "https://www.andertons.co.uk/blackstar-debut-50r-50w-1-x-12-combo-in-black",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Blackstar-Debut-50R-Combo-Black/art-GIT0062598-000",
      amazon: "https://www.amazon.com/dp/B0BVRS6GMJ"
    }
  },
  9061: {
    prices: {
      gear4music: "£562.00",
      musicstore: "€539.00",
      andertons: "£562.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Roland-CUBE-Street-EX-Battery-Powered-Stereo-Amplifier/ZKA",
      andertons: "https://www.andertons.co.uk/roland-cube-street-ex-battery-powered-stereo-amplifier",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Roland-Cube-Street-EX-Black/art-GIT0031342-000"
    }
  },
  9062: {
    prices: {
      gear4music: "£728.00",
      zzounds: "$749.99",
      andertons: "£729.00",
      musicstore: "€729.00",
      amazon: "$729.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/EVH-5150-Iconic-40w-112-Combo-Black/3ZM0",
      zzounds: "https://www.zzounds.com/item--EVH5150IC4012",
      andertons: "https://www.andertons.co.uk/evh-5150-iconic-series-40w-1x12-combo-black",
      musicstore: "https://www.musicstore.com/en_OE/EUR/EVH-5150-Iconic-Series-40-Watt-Combo-Black/art-GIT0057175-000",
      amazon: "https://www.amazon.com/dp/B0866YQ2R3"
    }
  },
  9063: {
    prices: {
      gear4music: "£1,199.00",
      zzounds: "$1,399.99",
      andertons: "£1,199.00",
      musicstore: "€1,199.00",
      amazon: "$1,399.99"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Fender-Tone-Master-Twin-Reverb/2ZWA",
      zzounds: "https://www.zzounds.com/item--FEN2274200",
      andertons: "https://www.andertons.co.uk/fender-tonemaster-twin-reverb-black-combo-amp",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Fender-Tone-Master-Twin-Reverb/art-GIT0050564-000",
      amazon: "https://www.amazon.com/dp/B07TXW2WHQ"
    }
  },
  9064: {
    prices: {
      gear4music: "£159.00",
      zzounds: "$215.88",
      andertons: "£159.00",
      musicstore: "€169.00",
      amazon: "$229.00"
    },
    urls: {
      gear4music: "https://www.gear4music.com/Guitar-and-Bass/Orange-Crush-20RT-Combo/168J",
      zzounds: "https://www.zzounds.com/item--ORACRUSH20RT",
      andertons: "https://www.andertons.co.uk/orange-crush-20rt-guitar-amplifier-combo",
      musicstore: "https://www.musicstore.com/en_OE/EUR/Orange-Crush-20RT-/art-GIT0034363-000",
      amazon: "https://www.amazon.com/dp/B00XAMKPFK"
    }
  }};function hollyDefaultRegion() {
  var isUsa = false;
  try { var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; isUsa = tz.indexOf('America/') === 0 && (tz.indexOf('New_York') > -1 || tz.indexOf('Chicago') > -1 || tz.indexOf('Denver') > -1 || tz.indexOf('Los_Angeles') > -1 || tz.indexOf('Anchorage') > -1 || tz.indexOf('Honolulu') > -1 || tz.indexOf('Phoenix') > -1 || tz.indexOf('Detroit') > -1 || tz.indexOf('Indiana') > -1); } catch(e) {}
  return isUsa ? 'us' : 'eu';
}
function hollyPickEntry(cfg, r) {
  if (!cfg || !cfg.holly) return null;
  return cfg.holly[r] || cfg.holly.eu || cfg.holly.us || cfg.holly.uk || null;
}
// Plain-text amount (no label, no markup): strips decimals and re-applies the
// thousands separator. Used for data-* attributes and for the geo-swap.
function fmtPricePlain(raw) {
  if (!raw) return '';
  var s = String(raw);
  var m = s.match(/^([$\u00a3\u20ac])\s*([\d,]+)(?:\.(\d+))?\s*$/);
  if (!m) return s;
  var whole = parseInt(String(m[2]).replace(/,/g, ''), 10);
  if (!isFinite(whole)) return s;
  return m[1] + String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Formats a store price for display: strips decimals (truncates) and renders
// the "Approx." label in the "Check price" typography (12px, semibold, italic)
// followed by the plain amount.
// Label color depends on the surface: #a8a8a8 on the dark store rows, and
// #ffffff on the blue primary button where gray would not be readable.
// Always re-applies the thousands separator so values above 999 keep the
// comma (AGENTS rule). The plain amount is kept in data-price so the
// geo-swap script can move prices between the primary button and the rows
// without parsing HTML.
function fmtPrice(raw, lang, primary) {
  if (!raw) return '';
  var s = String(raw);
  var m = s.match(/^([$\u00a3\u20ac])\s*([\d,]+)(?:\.(\d+))?\s*$/);
  if (!m) return s;
  var whole = parseInt(String(m[2]).replace(/,/g, ''), 10);
  if (!isFinite(whole)) return s;
  var out = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  var label = lang === 'es' ? 'Aprox.' : 'Approx.';
  var color = primary ? '#ffffff' : '#a8a8a8';
  return '<span class=\'shop-price\' data-price=\'' + m[1] + out + '\'>' +
    '<span style=\'font-size:12px;font-weight:600;color:' + color + ';font-style:italic\'>' + label + '</span> ' +
    m[1] + out + '</span>';
}

function shopButtonsTest(p, lang) {
  const cfg = TEST_SHOP_BTN[p.id] || {};
  const prices = cfg.prices || {};
  const stores = getResolvedStores(p);
  const isDaw = p.category === 'daw';
  const isLogic = isDaw && !!stores.official;
  const isHolly = !!stores.hollyland;
  const hollyRegion = hollyDefaultRegion();
  const hollyPick = hollyPickEntry(cfg, hollyRegion);
  const dawHasAmazon = isDaw && !isLogic && prices.amazon;
  const t = (es, en) => lang === 'es' ? es : en;
  const starSvg = '<svg viewBox="0 0 576 512" width="1em" height="1em" fill="#FFC107" style="flex-shrink:0"><path d="M259.3 17.8L194 150.2 47.9 171.5c-26.2 3.8-36.7 36.1-17.7 54.6l105.7 103-25 145.5c-4.5 26.3 23.2 46 46.4 33.7L288 439.6l130.7 68.7c23.2 12.2 50.9-7.4 46.4-33.7l-25-145.5 105.7-103c19-18.5 8.5-50.8-17.7-54.6L374 150.2 308.7 17.8c-11.7-23.6-45.6-23.9-57.4 0z"/></svg>';
  const cartSvg = '<svg viewBox="0 0 576 512" width="1em" height="1em" fill="#fff" style="flex-shrink:0"><path d="M0 24C0 10.7 10.7 0 24 0L69.5 0c22 0 41.5 12.8 50.6 32l411 0c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3l-288.5 0-5.4 21.7c-1.1 4.5-.6 9.2 1.4 13.3L482.3 320l24 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-88 0c-30.9 0-56-25.1-56-56c0-25.9 17.6-47.6 41.5-53.9L442 128l-305.6 0c-14 26-33.1 60.1-44.4 81.5c-11 20.6-36.6 28.4-57.2 17.4c-20.6-11-28.4-36.6-17.4-57.2C35.7 133 63 82.9 74.5 61.8C83.5 45.1 100.9 34 120.8 34L96 34C82.7 34 72 23.3 72 20L0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/></svg>';
  const chevSvg = '<svg viewBox="0 0 512 512" width="1.1em" height="1.1em" fill="currentColor" style="flex-shrink:0;transition:transform .3s ease;margin-top:2px"><path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>';
  // Amazon solo entra en la lista si de verdad hay un ASIN de producto. En plugins
  // casi nunca lo hay (y antes la fila acababa apuntando a la portada de Amazon).
  const _amazonUrl = (cfg.urls && cfg.urls.amazon) || stores.amazon || '';
  const amazonReal = /\/dp\/[A-Z0-9]{10}/i.test(_amazonUrl);
  const _allStores = ['amazon', 'reverb', 'zzounds', 'gear4music', 'andertons', 'musicstore', 'thomann'];
  const order = isLogic ? [] : (dawHasAmazon ? _allStores : isDaw ? ['zzounds', 'reverb', 'gear4music', 'andertons', 'musicstore', 'thomann'] : (p.category === 'plugins' && !amazonReal ? _allStores.filter(k => k !== 'amazon') : _allStores));
  const naList = cfg.na || [];
  const oosList = cfg.oos || [];
  const avail = order.filter(k => naList.indexOf(k) === -1 && ((cfg.urls && cfg.urls[k]) || k === 'reverb' || stores[k]));
  // REGLA FIJA: Reverb es un marketplace (nuevo y usado), NO una tienda con ficha
  // propia. La fila de Reverb SIEMPRE abre la busqueda del marketplace con el
  // nombre del producto; nunca una pagina /p/<slug> aunque exista stores.reverb
  // o cfg.urls.reverb. Asi el visitante ve todas las ofertas disponibles.
  const revUrl = 'https://www.awin1.com/cread.php?awinmid=67144&awinaffid=2891111&ued=' + encodeURIComponent('https://reverb.com/marketplace?query=' + encodeURIComponent(searchTerm(p.title)));
  const storeSearch = {
    zzounds: () => 'https://www.zzounds.com/prodsearch?form=search&q=' + encodeURIComponent(searchTerm(p.title)).replace(/%20/g, '+'),
    amazon: () => 'https://www.amazon.com/s?k=' + encodeURIComponent(searchTerm(p.title)).replace(/%20/g, '+') + '&tag=topmusicg-20',
    reverb: () => revUrl,
    gear4music: () => 'https://www.gear4music.com/search?q=' + encodeURIComponent(searchTerm(p.title)),
    andertons: () => 'https://www.andertons.co.uk/search.php?search_query=' + encodeURIComponent(searchTerm(p.title)),
    musicstore: () => 'https://www.musicstore.com/en_OE/EUR/search?SearchText=' + encodeURIComponent(searchTerm(p.title))
  };
  const isPlugins = p.category === 'plugins';
  const storeHome = {
    zzounds: () => 'https://www.zzounds.com/a--925521/',
    amazon: () => 'https://www.amazon.com/?tag=topmusicg-20',
    reverb: () => 'https://reverb.com/',
    gear4music: () => 'https://www.gear4music.com/',
    andertons: () => 'https://www.andertons.co.uk/',
    musicstore: () => 'https://www.musicstore.com/en_OE/EUR'
  };
  // Si la URL ya es un enlace de afiliado (viene envuelto desde getResolvedStores),
  // no reenvelopar -> evitar doble-wrap que rompe el enlace. URLs directas de producto
  // se envuelven una sola vez con wrapAffiliate.
  const isAffWrapped = u => !!u && (u.indexOf('awin1.com') >= 0 || u.indexOf('anrdoezrs.net') >= 0 || u.indexOf('andertonsmusiccompany.pxf.io') >= 0);
  const rowUrl = k => { if (k === 'reverb') return revUrl; var u = (cfg.urls && cfg.urls[k]) ? cfg.urls[k] : stores[k]; if (!u && storeSearch[k]) u = storeSearch[k](); return isAffWrapped(u) ? u : wrapAffiliate(k, u); };
  var isUsa = false;
  try { var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; isUsa = tz.indexOf('America/') === 0 && (tz.indexOf('New_York') > -1 || tz.indexOf('Chicago') > -1 || tz.indexOf('Denver') > -1 || tz.indexOf('Los_Angeles') > -1 || tz.indexOf('Anchorage') > -1 || tz.indexOf('Honolulu') > -1 || tz.indexOf('Phoenix') > -1 || tz.indexOf('Detroit') > -1 || tz.indexOf('Indiana') > -1); } catch(e) {}
  const hasAmazon = !isLogic && !isPlugins && !isHolly;
  const primaryStoreKey = isHolly ? 'hollyland' : isLogic ? 'official' : isPlugins ? 'pluginboutique' : isUsa ? 'zzounds' : 'amazon';
  // Precio del boton primario. Amazon no tiene precio propio en casi ningun
  // producto (Amazon solo aporta el enlace con tag), asi que antes se
  // sustituia por "Check price" y se descartaba el precio que si existe en
  // otra tienda. Ahora: si hay precio de Amazon se usa; si no, se cae al
  // primer precio disponible. El geo-swap del navegador sigue cambiando
  // tienda e importe por zona.
  const _ownPrice = (k) => (cfg.prices && cfg.prices[k]) || prices[k] || '';
  const _order = [primaryStoreKey, isLogic ? 'official' : isPlugins ? 'pluginboutique' : null,
                  isUsa ? 'zzounds' : null, 'gear4music', 'musicstore', 'andertons',
                  dawHasAmazon ? 'amazon' : null, 'zzounds'].filter(Boolean);
  let _precio = '';
  for (const k of _order) { if (!_precio && _ownPrice(k)) _precio = _ownPrice(k); }
  // REGLA FIJA: Amazon y Reverb siempre muestran "Check Price" / "Verificar precio"
  const isAmRePrimary = primaryStoreKey === 'amazon' || primaryStoreKey === 'reverb';
  if (primaryStoreKey === 'amazon') _precio = '';
  const primaryNoLabelStores = ['gear4music','pluginboutique','musicstore','hollyland','amazon','reverb'];
  const hidePrimaryLabel = primaryNoLabelStores.includes(primaryStoreKey);
  const pPriceRaw = isHolly
    ? fmtPrice(hollyPick ? hollyPick.p || '' : '', lang, true)
    : isAmRePrimary
      ? t('Ver precio', 'View Price')
      : (_precio ? t('Ver precio', 'View Price') : t('Consultar stock', 'Check Stock'));
  const pPrice = hidePrimaryLabel ? '' : pPriceRaw;
  const zzoundsSearchUrl = 'https://www.zzounds.com/prodsearch?form=search&q=' + encodeURIComponent(searchTerm(p.title || p.name)).replace(/%20/g, '+');
  const amazonSearchUrl = 'https://www.amazon.com/s?k=' + encodeURIComponent(searchTerm(p.title || p.name)).replace(/%20/g, '+') + '&tag=topmusicg-20';
  var pUrlRaw = isLogic ? stores.official : isHolly ? (hollyPick ? hollyPick.u || '' : stores.hollyland || '') : isPlugins ? (stores.pluginboutique || stores.amazon || 'https://www.pluginboutique.com/search?q=' + encodeURIComponent(searchTerm(p.title)) + '&a_aid=6a01e859cbe1a') : isUsa ? (stores.zzounds || zzoundsSearchUrl) : (stores.amazon || amazonSearchUrl);
  var pUrl = isAffWrapped(pUrlRaw) ? pUrlRaw : wrapAffiliate(primaryStoreKey, pUrlRaw);
  if (!pUrl) return '';
  var hollyAttrs = '';
  if (isHolly) {
    ['eu', 'us', 'uk'].forEach(function(r) {
      var he = hollyPickEntry(cfg, r);
      if (he) {
        hollyAttrs += ' data-hu-' + r + '="' + wrapAffiliate('hollyland', he.u || '') + '" data-hu-' + r + '-p="' + fmtPricePlain(he.p || '') + '"';
      }
    });
  }
  var pbAttrs = '';
  if (primaryStoreKey === 'pluginboutique' && cfg.pbCur) {
    pbAttrs = ' data-pb-eu-p="' + fmtPricePlain(prices.pluginboutique || '') + '"';
    if (cfg.pbCur.us) pbAttrs += ' data-pb-us-p="' + fmtPricePlain(cfg.pbCur.us) + '"';
    if (cfg.pbCur.uk) pbAttrs += ' data-pb-uk-p="' + fmtPricePlain(cfg.pbCur.uk) + '"';
  }
  const primaryBtn =
    '<a data-store="' + (primaryStoreKey) + '" href="' + pUrl + '"' + hollyAttrs + pbAttrs + ' target="_blank" rel="noopener noreferrer sponsored" class="shop-btn-primary" ' +
    'style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:0 16px;height:40px;border-radius:12px;' +
    'background:#3b82f6;color:#ffffff;font-size:15px;font-weight:800;text-decoration:none;border:none;cursor:pointer;' +
    'box-shadow:0 4px 16px rgba(59,130,246,.35);transition:box-shadow .2s ease,filter .2s ease,transform .18s ease" ' +
    'onmouseover="this.style.filter=\'brightness(1.05)\'" onmouseout="this.style.filter=\'\'">' +
    '<span style="display:flex;align-items:center;gap:10px">' + cartSvg + '<span style="display:flex;align-items:center;gap:10px">' + (isLogic ? t('Tienda Oficial', 'Official Store') : t('Comprar en', 'Buy at')) + (isLogic ? '' : isHolly ? '<span style="' + SHOP_PRIMARY_FONT + '">' + SHOP_LOGO_TEXT.hollyland + '</span>' : dawHasAmazon ? '<span style=\'' + SHOP_PRIMARY_FONT + '\'>Amazon</span>' : isDaw ? '<span style="' + SHOP_PRIMARY_FONT + '">' + SHOP_LOGO_TEXT.gear4music + '</span>'     : isPlugins ? '<span style=\'' + SHOP_PRIMARY_FONT + '\'>PluginBoutique</span>' : (primaryStoreKey === 'zzounds' ? '<span style=' + SHOP_PRIMARY_FONT + '>zZounds</span>' : primaryStoreKey === 'gear4music' ? '<span style=' + SHOP_PRIMARY_FONT + '>' + SHOP_LOGO_TEXT.gear4music + '</span>' : primaryStoreKey === 'amazon' ? '<span style=' + SHOP_PRIMARY_FONT + '>Amazon</span>' : primaryStoreKey === 'pluginboutique' ? '<span style=' + SHOP_PRIMARY_FONT + '>PluginBoutique</span>' : primaryStoreKey === 'official' ? '<span style=' + SHOP_PRIMARY_FONT + '>Official Store</span>' : primaryStoreKey === 'hollyland' ? '<span style=' + SHOP_PRIMARY_FONT + '>Hollyland</span>' : '<span style="' + SHOP_PRIMARY_FONT + '">' + (SHOP_LOGO_TEXT[primaryStoreKey]||primaryStoreKey) + '</span>')) + (pPrice ? '<span>- ' + pPrice + '</span>' : '') + '</span></a>';
  const rowsTmp = order.filter(k => k !== primaryStoreKey).map(k => {
    const nm = SHOP_LOGO_TEXT[k] || storeNames[k] || k;
    const st = SHOP_ROW_FONT;
    const storeNotes = { zzounds: ['(Planes de pago f\u00e1ciles)', '(Easy Payment Plans)'], reverb: ['(Mercado nuevo y usado)', '(New & Used Market)'], gear4music: ['(Env\u00edos r\u00e1pidos UK)', '(Fast UK Delivery)'], andertons: ['(Soporte experto)', '(Expert Support)'], musicstore: ['(Garant\u00eda de 3 a\u00f1os)', '(3-Year Warranty)'], amazon: ['(Env\u00edo Prime)', '(Prime Delivery)'], thomann: ['(Devoluciones 30 d\u00edas)', '(30-Day Returns)'] };
    const storeNote = '';
    const ds = ' data-store="' + k + '"';
    let isCheck = false;
    if (naList.indexOf(k) > -1 || (!(cfg.urls && cfg.urls[k]) && k !== 'reverb' && !stores[k])) {
      const naUrl = storeSearch[k] ? wrapAffiliate(k, storeSearch[k]()) : rowUrl(k);
      const html = '<a' + ds + ' href="' + naUrl + '" target="_blank" rel="noopener noreferrer sponsored" style="width:100%;box-sizing:border-box;flex:none;min-height:40px;display:flex;align-items:center;gap:8px;padding:8px 16px;min-height:40px;height:auto;flex-wrap:wrap;row-gap:2px;border-radius:12px;background:#262626;color:#ffffff;font-size:15px;font-weight:800;text-decoration:none"><span style="white-space:nowrap;flex-shrink:0;' + st + '" class="shop-wm">' + (SHOP_FLAG[k] ? SHOP_FLAG[k]() : '') + nm + '</span>' + storeNote + '<span style="margin-left:auto;font-weight:700;color:#a8a8a8;white-space:nowrap">' + t('Consultar stock', 'Check Stock') + '</span>' + '</a>';
      return {html, isCheck: true};
    }
    if (oosList.indexOf(k) > -1) {
      // If a product URL is provided, always open it even if out of stock
      const hasCfgUrl = cfg.urls && cfg.urls[k];
      const oosUrl = hasCfgUrl ? rowUrl(k) : (storeSearch[k] ? wrapAffiliate(k, storeSearch[k]()) : rowUrl(k));
      const html = '<a' + ds + ' href="' + oosUrl + '" target="_blank" rel="noopener noreferrer sponsored" style="width:100%;box-sizing:border-box;flex:none;min-height:40px;display:flex;align-items:center;gap:8px;padding:8px 16px;min-height:40px;height:auto;flex-wrap:wrap;row-gap:2px;border-radius:12px;background:#262626;color:#ffffff;font-size:15px;font-weight:800;text-decoration:none"><span style="white-space:nowrap;flex-shrink:0;' + st + '" class="shop-wm">' + (SHOP_FLAG[k] ? SHOP_FLAG[k]() : '') + nm + '</span>' + storeNote + '<span style="margin-left:auto;font-weight:700;color:#a8a8a8;white-space:nowrap">' + t('Consultar stock', 'Check Stock') + '</span>' + '</a>';
      return {html, isCheck: true};
    }
    // Amazon no tiene precio propio en casi ningun producto (solo aporta el
    // enlace con tag). Antes se mostraba "Verificar precio" y se perdia el
    // precio que si existe en otra tienda: ahora se cae al primer precio
    // disponible, igual que en el boton primario.
    // REGLA FIJA: Amazon y Reverb siempre muestran "Check price" / "Verificar precio"
    const isAmRe = k === 'amazon' || k === 'reverb';
    const isThomannFallback = k === 'thomann' && (cfg.urls && cfg.urls.thomann && cfg.urls.thomann.includes('k5K2vcG1D'));
    const hasPrice = !isThomannFallback && !!(prices[k] && prices[k] !== '');
    const hasRealUrl = !!((cfg.urls && cfg.urls[k]) || (stores[k] && !/search/i.test(String(stores[k]))));
    const showLabel = isAmRe || hasPrice || (hasRealUrl && !isThomannFallback) ? t('Ver precio', 'View Price') : t('Consultar stock', 'Check Stock');
    const rowBg = isAmRe || hasPrice || (hasRealUrl && !isThomannFallback) ? '#333333' : '#262626';
    const labelColor = (isAmRe || hasPrice || (hasRealUrl && !isThomannFallback)) ? '#fff' : '#a8a8a8';
    const rowHref = (!isAmRe && !hasPrice && !rowUrl(k) && storeSearch[k]) ? wrapAffiliate(k, storeSearch[k]()) : rowUrl(k);
    const html = '<a' + ds + ' href="' + rowHref + '" target="_blank" rel="noopener noreferrer sponsored" ' +
      'style="width:100%;box-sizing:border-box;flex:none;min-height:40px;display:flex;align-items:center;gap:8px;padding:8px 16px;min-height:40px;height:auto;flex-wrap:wrap;row-gap:2px;border-radius:12px;background:' + rowBg + ';transition:transform .18s ease,background .18s ease,box-shadow .18s ease;' +
      'color:#ffffff;text-decoration:none;font-size:15px;font-weight:800;border:none"><span style="white-space:nowrap;flex-shrink:0;' + st + '" class="shop-wm">' + (SHOP_FLAG[k] ? SHOP_FLAG[k]() : '') + nm + '</span>' + storeNote + '<span style="margin-left:auto;font-weight:700;color:' + labelColor + ';white-space:nowrap">' + showLabel + '</span></a>';
    isCheck = !(isAmRe || hasPrice || hasRealUrl);
    return {html, isCheck};
  });
  const mixed = rowsTmp.some(r => r.isCheck) && rowsTmp.some(r => !r.isCheck);
  if (mixed) rowsTmp.sort((a,b) => a.isCheck - b.isCheck);
  const rows = rowsTmp.map(r => r.html).join('');
  // Fila final del desplegable: escribir reseña. Se declara fuera del .map() de
  // rows para que quede SIEMPRE después de todas las tiendas.
  const reviewRow = '<button type="button" class="shop-btn-review" onclick="openReviewModal(' + p.id + ')" ' +
    'style="width:100%;box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 16px;min-height:40px;' +
    'border-radius:12px;background:#262626;color:#ffffff;font-family:inherit;font-size:15px;font-weight:800;' +
    'border:none;cursor:pointer;transition:transform .18s ease,background .18s ease,box-shadow .18s ease" ' +
    'onmouseover="this.style.background=\'#34383d\'" onmouseout="this.style.background=\'#262626\'">' +
    starSvg + '<span style="white-space:nowrap">' + t('Escribe una reseña', 'Write a Review') + '</span></button>';
  const rowCount = order.filter(k => k !== primaryStoreKey).length;
  const moreBtn =
    '<button type="button" class="shop-btn-more" ' +
    'onclick="var l=this.nextElementSibling;var open=l.style.maxHeight&&l.style.maxHeight!==\'0px\';if(open){l.style.overflow=\'hidden\';l.style.maxHeight=l.scrollHeight+\'px\';void l.offsetHeight;l.style.maxHeight=\'0px\';setTimeout(function(){if(l.style.maxHeight===\'0px\'){l.style.display=\'none\';l.style.overflow=\'hidden\';}},330);}else{l.style.display=\'flex\';l.style.overflow=\'hidden\';l.style.maxHeight=l.scrollHeight+\'px\';setTimeout(function(){if(l.style.maxHeight!==\'0px\'){l.style.maxHeight=\'none\';l.style.overflow=\'visible\';}},330);}var s=this.querySelectorAll(\'svg\')[1];if(s)s.style.transform=open?\'\':\'rotate(180deg)\';" ' +
    'style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:0 16px;height:40px;border-radius:12px;' +
    'background:#333333;color:#ffffff;font-family:inherit;font-size:15px;font-weight:800;text-decoration:none;border:none;cursor:pointer;transition:background .2s ease,transform .18s ease" ' +
    'onmouseover="this.style.background=\'#3d3d3d\'" onmouseout="this.style.background=\'#333333\'">' +
    '<span style="display:flex;align-items:center;gap:10px">' + cartSvg + '<span style="display:flex;align-items:center;gap:10px">' + t('Comparar en ' + rowCount + ' tiendas más', 'Compare ' + rowCount + ' More Stores') + chevSvg + '</span></span>' + '</button>' +
    '<div class="shop-more-list" style="width:100%;box-sizing:border-box;display:none;flex-direction:column;gap:6px;overflow:hidden;max-height:0;transition:max-height .3s ease">' + rows + '</div>' + reviewRow;
  return isLogic ? primaryBtn + reviewRow : primaryBtn + moreBtn;
}


// La nota depende de la GUIA: un mismo producto puede ser el flagship en una
// comparativa y una alternativa de relegada en otra. La nota por guia (en
// GUIDE_SCORES, generada desde temp/score_overrides.js) manda; si la guia no
// tiene nota propia para ese producto se usa la global de products.json.
function guideScore(p, guideId) {
  if (guideId && GUIDE_SCORES && GUIDE_SCORES[guideId]) {
    var g = GUIDE_SCORES[guideId];
    var unitLabel = p.unit === 'each' ? (CURRENT_LANG === 'es' ? ' (Unidad)' : ' (Each)') : p.unit === 'pair' ? (CURRENT_LANG === 'es' ? ' (Par)' : ' (Pair)') : p.unit === 'headset' ? (CURRENT_LANG === 'es' ? ' (2 auriculares)' : ' (2 headsets)') : '';
    var base = (CURRENT_LANG === 'es' && p.title_es ? p.title_es : p.title);
    var full = base + unitLabel;
    var s = g[full];
    if (s === undefined) s = g[base];
    if (s === undefined && unitLabel) s = g[full.replace(/ \(.*\)$/, '')];
    if (s === undefined) {
      var nk = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      s = g['#' + nk];
    }
    if (s !== undefined && s !== null) return s;
  }
  return p.score;
}

function scoreBadge(p, lang) {
  var gs = guideScore(p, CURRENT_GUIDE_ID);
  if (gs === undefined || gs === null) return '';
  var score = Number(gs).toFixed(1);
  var pct = (Number(gs) - 5) / 5 * 100;
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  var isEs = lang === 'es';
  var label = isEs ? 'Nota' : 'Score';
  var aria = isEs
    ? 'Nuestra nota: ' + score + ' sobre 10 (escala de 5 a 10)'
    : 'Our score: ' + score + ' out of 10 (scale 5 to 10)';
  return '<div style="position:absolute;top:12px;left:12px;z-index:3;width:var(--badge-size);height:var(--badge-size);border-radius:50%;background:rgba(10,20,44,.88);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.25);box-shadow:0 4px 14px rgba(0,20,60,.35);display:flex;align-items:center;justify-content:center;" role="img" aria-label="' + aria + '">' +
    '<svg width="100%" height="100%" viewBox="0 0 100 100" style="position:absolute;top:0;left:0;transform:rotate(-90deg);" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="41" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="6" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>' +
      '<circle cx="50" cy="50" r="41" fill="none" stroke="#40A4FF" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="' + pct + ' 100" stroke-dashoffset="0" style="transition:stroke-dashoffset 600ms ease-out;"/>' +
    '</svg>' +
    '<div style="position:relative;z-index:1;text-align:center;line-height:1.05;">' +
      '<div style="color:#fff;font-weight:800;font-size:calc(var(--badge-size)*0.34);letter-spacing:-.01em;">' + score + '</div>' +
      '<div style="color:#fff;font-weight:800;font-size:calc(var(--badge-size)*0.11);letter-spacing:.12em;text-transform:uppercase;margin-top:.06em;">' + label + '</div>' +
    '</div>' +
  '</div>';
}

// Card text: every card should read like the Yamaha P-225 one (~42 words).
// Leading sentences are kept whole while they fit; when the next sentence is
// clearly too long, the card ends on a clause boundary (":", ";", " — ",
// conjunction or comma) so it never chops a word or a number in half. The full
// text stays untouched in data/products.json.
const CARD_WORDS_TARGET = 42;      // same length as the Yamaha P-225 card
const CARD_WORDS_MIN = 38;         // good enough, stop adding sentences
const CARD_WORDS_MAX = 80;         // 2-3 words over the target is fine, more is not
const CARD_WORDS_HARD_MAX = 90;    // finish a whole sentence before cutting it
const CARD_WORDS_LAST_RESORT = 100; // better a long complete sentence than a stub

// Words that must never be the last thing on a card (dangling connectors).
const CARD_STOP_WORDS = /^(y|e|o|u|ni|que|con|sin|para|por|de|del|en|a|al|la|el|los|las|un|una|unos|unas|su|sus|and|or|but|with|for|of|in|to|the|a|an|that|which|while|desde|hasta|entre|sobre|como|más|menos|muy|per|clase|class)$/i;

function cardWords(s) {
  return String(s || '').split(/\s+/).filter(Boolean).length;
}

// Removes a dangling parenthesis group, connector or separator at the end and
// makes sure the text finishes with real punctuation.
function cardCleanEnd(s) {
  let words = String(s).trim().split(/\s+/);
  for (let guard = 0; guard < 20 && words.length > 6; guard++) {
    const joined = words.join(' ');
    if ((joined.match(/\(/g) || []).length <= (joined.match(/\)/g) || []).length) break;
    const idx = joined.lastIndexOf('(');
    if (idx < 0) break;
    words = joined.slice(0, idx).trim().split(/\s+/);
  }
  for (let guard = 0; guard < 30 && words.length > 6; guard++) {
    const last = words[words.length - 1];
    const core = last.replace(/[,;:.\u2014-]+$/, '');
    if (!core || CARD_STOP_WORDS.test(core) || /^[(\[]$/.test(core)) { words.pop(); continue; }
    words[words.length - 1] = core;
    break;
  }
  let t = words.join(' ').replace(/[\s,;:\u2014-]+$/, '');
  if (!/[.!?]["')\]]?$/.test(t)) t += '.';
  return t;
}

// Boundaries inside one sentence, with priority: 3 = colon/semicolon,
// 2 = em dash or coordinating conjunction, 1 = comma. Parentheses are skipped
// so a cut never leaves an open group behind.
function cardClauseCuts(sentence) {
  const s = String(sentence);
  const cuts = [];
  let depth = 0;
  const re = /[()]|[:;]\s+|\s+\u2014\s+|,\s+|\s+(?=(?:and|but|while|yet|so|plus|porque|pero|mientras|aunque|y|e|o|ni)\s)/gi;
  let m;
  while ((m = re.exec(s))) {
    const txt = m[0];
    if (txt === '(') { depth++; continue; }
    if (txt === ')') { depth = Math.max(0, depth - 1); continue; }
    if (depth !== 0) continue;
    let strength;
    if (/^[:;]/.test(txt)) strength = 3;
    else if (/^,\s+$/.test(txt)) strength = 1;
    else strength = 2;
    cuts.push({ idx: m.index, strength: strength });
  }
  return cuts;
}

// Cuts a sentence at the latest boundary that fits the word budget, so the card
// gets as close to the target as possible. minStrength 3 only uses colon and
// semicolon cuts, 1 allows any boundary.
function cardClauseCut(sentence, budget, minWords, minStrength) {
  const cuts = cardClauseCuts(sentence).filter(function (c) {
    return c.strength >= minStrength && cardWords(sentence.slice(0, c.idx)) <= budget;
  });
  if (!cuts.length) return '';
  const best = cuts.reduce(function (a, b) { return b.idx > a.idx ? b : a; });
  const text = cardCleanEnd(sentence.slice(0, best.idx));
  if (cardWords(text) < minWords) return '';
  return text;
}

function cardDesc(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return t;
  if (cardWords(t) <= CARD_WORDS_MAX) return t;
  const sentences = t.split(/(?<=[.!?])\s+(?=[A-Z\u00C0-\u00DE\u00BF\u00A1"'0-9(])/).filter(Boolean);
  let out = '';
  let n = 0;
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const w = cardWords(s);
    if (n === 0) {
      if (w <= CARD_WORDS_LAST_RESORT) { out = s; n = w; if (n >= CARD_WORDS_MIN) break; continue; }
      const p = cardClauseCut(s, CARD_WORDS_MAX, 16, 1);
      out = p || cardCleanEnd(s.split(/\s+/).slice(0, CARD_WORDS_MAX).join(' '));
      n = cardWords(out);
      break;
    }
    if (n >= CARD_WORDS_MIN) break;
    if (n + w <= CARD_WORDS_MAX) { out += ' ' + s; n += w; continue; }
    let p = cardClauseCut(s, CARD_WORDS_MAX - n, CARD_WORDS_MIN - n, 2) ||
      cardClauseCut(s, CARD_WORDS_MAX - n, CARD_WORDS_MIN - n, 1);
    if (p) { out += ' ' + p; break; }
    if (n + w <= CARD_WORDS_HARD_MAX) { out += ' ' + s; break; }
    p = cardClauseCut(s, CARD_WORDS_HARD_MAX - n, CARD_WORDS_MIN - n, 1);
    if (p) { out += ' ' + p; break; }
    if (n + w <= CARD_WORDS_LAST_RESORT) { out += ' ' + s; break; }
    break;
  }
  return cardCleanEnd(out.trim());
}


﻿function productCard(p, lang) {
  const unitLabel = p.unit === 'each' ? (lang === 'es' ? ' (Unidad)' : ' (Each)') : p.unit === 'pair' ? (lang === 'es' ? ' (Par)' : ' (Pair)') : p.unit === 'headset' ? (lang === 'es' ? ' (2 auriculares)' : ' (2 headsets)') : '';
  const rawTitle = (lang === 'es' && p.title_es ? p.title_es : p.title);
  const title = rawTitle.replace(/\s*\((each|pair|unidad|par|cada uno|cada una)\)\s*$/i, function (m, u) {
    var map = { each: 'Each', pair: 'Pair', unidad: 'Unidad', par: 'Par' };
    return ' (' + (map[u.toLowerCase()] || 'Unidad') + ')';
  }) + unitLabel;
  const desc = cardDesc(lang === 'es' && p.desc_es ? p.desc_es : p.desc);
  const stores = storeChips(p, lang);
  const gi = guideCutImg(p);
  const imgSrc = gi.src;
  const cutout = gi.cut;
  return `<div class="guide-product-card${cutout ? ' guide-product-card--cutout' : ''}">
    <div class="guide-product-card-img${cutout ? ' guide-product-card-img--cutout' : ''}"><img src="${imgSrc}" alt="${title}" loading="lazy" class="lb-img" style="cursor:zoom-in">${scoreBadge(p, lang)}</div>    <div class="guide-product-card-body">
      <div class="guide-product-card-title-row">
        <h3 class="guide-product-card-title">${title}</h3>
        ${productRatingLine(p, lang)}
      </div>
            <div class="guide-product-card-desc-wrap"><div class="guide-product-card-desc">${desc}</div></div>
      <div class="guide-product-card-stores">${stores}</div>
    </div>
  </div>`;
}
function jsonLdScript(data) {
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

function guideDates(guide, idx) {
  var pub = guide.datePublished;
  if (!pub) {
    var base = new Date('2026-01-15');
    base.setDate(base.getDate() + idx * 3);
    pub = base.toISOString().split('T')[0];
  }
  if (pub > today) pub = today;
  var mod = guide.dateModified || today;
  if (mod > today) mod = today;
  return { published: pub, modified: mod };
}

function stripHtml(s) {
  return s ? s.replace(/<[^>]*>/g, '') : '';
}
function guideDesc(guide, introFallback, isEs) {
  var d = isEs ? (guide.description_es || trunc(stripHtml(introFallback), 155)) : (guide.description || trunc(stripHtml(introFallback), 155));
  return Y(d);
}

function esText(esVal, enVal) {
  return esVal && esVal.length > enVal.length * 0.1 ? esVal : enVal;
}

var faqBase = {
  microphones: [
    { q: "What is the best microphone for recording vocals?", q_es: "¿Cuál es el mejor micrófono para grabar voces?", a: "The Shure SM7B is the industry standard for professional vocal recording, used on countless hit records. For home studios on a budget, the Rode NT1-A delivers studio-quality condenser sound at $269, while the Shure SM57 at $99 is the best starting point for any home recordist.", a_es: "El Shure SM7B es el estándar de la industria para grabación vocal profesional. Para estudios caseros con presupuesto limitado, el Rode NT1-A ofrece sonido de calidad de estudio por $269, mientras que el Shure SM57 a $99 es el mejor punto de partida." },
    { q: "What microphone is best for home recording?", q_es: "¿Qué micrófono es mejor para grabación casera?", a: "For home recording, start with the Shure SM57 ($99) for instruments and the Audio-Technica AT2020 ($99) for vocals. The Focusrite Scarlett 2i2 bundle with the Rode NT1-A is an excellent all-in-one starter package that covers both microphone and audio interface needs.", a_es: "Para grabación casera, comienza con el Shure SM57 ($99) para instrumentos y el Audio-Technica AT2020 ($99) para voces. El pack Focusrite Scarlett 2i2 con Rode NT1-A es un excelente paquete completo." },
    { q: "Do I need a condenser or dynamic microphone?", q_es: "¿Necesito un micrófono de condensador o dinámico?", a: "Condenser mics like the Rode NT1-A capture more detail and high frequencies, making them ideal for studio vocals and acoustic instruments. Dynamic mics like the Shure SM7B and SM57 are more rugged, reject background noise better, and work great for loud sources like guitar amps and live vocals.", a_es: "Los micrófonos de condensador como el Rode NT1-A capturan más detalle y son ideales para voces de estudio. Los dinámicos como el Shure SM7B son más resistentes y funcionan mejor para fuentes ruidosas como amplificadores de guitarra." },
    { q: "How much should I spend on a good microphone?", q_es: "¿Cuánto debería gastar en un buen micrófono?", a: "A good starter microphone costs $99-$200. The sweet spot for home studio quality is $200-$400, where you find options like the Rode NT1-A ($269) and Shure SM7B ($399). Professional mics like the Neumann U 87 Ai cost upwards of $3,000 but are rarely necessary for home recording.", a_es: "Un buen micrófono inicial cuesta entre $99 y $200. El punto óptimo para calidad de estudio casero es $200-$400, donde encuentras opciones como el Rode NT1-A ($269) y Shure SM7B ($399)." },
    { q: "What is the best microphone under $200?", q_es: "¿Cuál es el mejor micrófono por menos de $200?", a: "The Shure SM57 ($99) is the best under-$200 microphone for its versatility, durability, and legendary status. The Audio-Technica AT2020 ($99) is the best budget condenser for vocals. The Rode NT-USB ($169) is the top choice for USB plug-and-play simplicity.", a_es: "El Shure SM57 ($99) es el mejor micrófono por menos de $200 por su versatilidad y durabilidad legendaria. El Audio-Technica AT2020 ($99) es el mejor condensador económico para voces." } ],
  interfaces: [
    { q: "What is the best audio interface for home recording?", q_es: "¿Cuál es la mejor interfaz de audio para grabación casera?", a: "The Focusrite Scarlett 2i2 4th Gen ($199) is the best all-around audio interface for home recording, offering pro-grade preamps, low latency, and easy setup. The Universal Audio Volt 2 ($189) is excellent if you want vintage tube preamp emulation. Both are reliable choices for beginners and experienced producers alike.", a_es: "La Focusrite Scarlett 2i2 4ta Gen ($199) es la mejor interfaz de audio para grabación casera, con prevas de grado profesional y baja latencia. La Universal Audio Volt 2 ($189) es excelente si buscas emulación de previo vintage." },
    { q: "How many inputs do I need on an audio interface?", q_es: "¿Cuántas entradas necesito en una interfaz de audio?", a: "For a solo musician recording one instrument at a time, 2 inputs is sufficient. If you record vocals and guitar simultaneously, or want to record in stereo, 2-4 inputs work well. Bands recording live should look for 8+ inputs. The Focusrite Scarlett 2i2 covers most home studio needs.", a_es: "Para un músico grabando un instrumento a la vez, 2 entradas son suficientes. Si grabas voz y guitarra simultáneamente, 2-4 entradas funcionan bien. Bandas grabando en vivo necesitan 8+ entradas." },
    { q: "Is USB or Thunderbolt better for audio interfaces?", q_es: "¿Es mejor USB o Thunderbolt para interfaces de audio?", a: "Thunderbolt offers lower latency and higher bandwidth, making it ideal for professional studios with large sessions. USB (especially USB-C) is perfectly adequate for home studios, with latency low enough for real-time monitoring. The RME Babyface Pro FS uses USB and rivals Thunderbolt performance.", a_es: "Thunderbolt ofrece menor latencia y mayor ancho de banda, ideal para estudios profesionales. USB (especialmente USB-C) es perfectamente adecuado para estudios caseros. El RME Babyface Pro FS usa USB con rendimiento comparable a Thunderbolt." },
    { q: "What is the best budget audio interface?", q_es: "¿Cuál es la mejor interfaz de audio económica?", a: "The Focusrite Scarlett Solo ($139) and Universal Audio Volt 1 ($169) are the best budget audio interfaces. Both offer excellent preamp quality, reliable drivers, and come with useful software bundles including DAWs and plugins. The Scarlett series is the most popular choice worldwide.", a_es: "La Focusrite Scarlett Solo ($139) y Universal Audio Volt 1 ($169) son las mejores interfaces económicas. Ambas ofrecen excelente calidad de previo y vienen con paquetes de software útiles." },
    { q: "Do I need a high-end audio interface as a beginner?", q_es: "¿Necesito una interfaz de audio de alta gama como principiante?", a: "No. A Focusrite Scarlett 2i2 ($199) or Universal Audio Volt 2 ($189) provides more than enough quality for beginners. High-end interfaces like the RME Babyface Pro FS or Antelope Audio interfaces are designed for professional environments where every dB of dynamic range matters.", a_es: "No. Una Focusrite Scarlett 2i2 ($199) o Universal Audio Volt 2 ($189) ofrecen más que suficiente calidad para principiantes. Las interfaces de alta gama son para entornos profesionales." } ],
  monitors: [
    { q: "What are the best studio monitors for home recording?", q_es: "¿Cuáles son los mejores monitores de estudio para grabación casera?", a: "The Yamaha HS8 ($698/pair) are the industry standard for mixing — brutally honest and revealing. The KRK Rokit 7 G5 ($498/pair) offers great value with built-in DSP room correction. For smaller rooms, the Yamaha HS5 or KRK Rokit 5 G5 are excellent choices that won't overwhelm your space.", a_es: "Los Yamaha HS8 ($698/par) son el estándar de la industria para mezcla — brutalmente honestos y reveladores. Los KRK Rokit 7 G5 ($498/par) ofrecen gran valor con corrección de sala DSP incorporada. Para habitaciones pequeñas, los Yamaha HS5 o KRK Rokit 5 G5 son excelentes opciones que no abrumarán tu espacio." },
    { q: "Do I need a subwoofer for studio monitors?", q_es: "¿Necesito un subwoofer para monitores de estudio?", a: "A subwoofer is not essential for most home studios. It becomes important when mixing genres that rely on sub-bass frequencies like EDM, hip-hop, or film scoring. The Yamaha HS8S subwoofer pairs well with HS series monitors. In small rooms, a sub can create more problems than it solves due to room modes.", a_es: "Un subwoofer no es esencial para la mayoría de estudios caseros. Se vuelve importante para géneros que dependen de frecuencias sub-graves como EDM o hip-hop. En habitaciones pequeñas puede crear más problemas de los que resuelve." },
    { q: "What size studio monitors should I get?", q_es: "¿De qué tamaño deberían ser mis monitores de estudio?", a: "For small rooms under 150 sq ft, 5-inch monitors like the Yamaha HS5 are ideal. Medium rooms up to 250 sq ft work well with 6.5-7 inch monitors like the KRK Rokit 7 G5. Larger rooms benefit from 8-inch monitors like the Yamaha HS8. The key is matching monitor size to room size.", a_es: "Para habitaciones pequeñas, monitores de 5 pulgadas como los Yamaha HS5 son ideales. Habitaciones medianas funcionan bien con 6.5-7 pulgadas. Habitaciones grandes se benefician de monitores de 8 pulgadas." },
    { q: "How should I position my studio monitors?", q_es: "¿Cómo debería posicionar mis monitores de estudio?", a: "Position monitors at ear level forming an equilateral triangle with your listening position. Keep them at least 8 inches from walls to reduce bass buildup. Angle them toward your ears (toe-in). Use monitor isolation pads to decouple them from your desk. The tweeters should be at ear height when seated.", a_es: "Coloca los monitores a la altura del oído formando un triángulo equilátero con tu posición de escucha. Mantenlos al menos a 20 cm de las paredes. Usa pads de aislamiento para desacoplarlos del escritorio." },
    { q: "Are expensive studio monitors worth it?", q_es: "¿Valen la pena los monitores de estudio caros?", a: "Expensive monitors like the Genelec 8040B or Adam A7V offer more accurate frequency response, better stereo imaging, and higher SPL before distortion. For critical mixing and mastering work, they're worth the investment. For home studio enthusiasts, quality monitors in the $300-$700 range like Yamaha HS or KRK Rokit series provide excellent value.", a_es: "Los monitores caros ofrecen una respuesta de frecuencia más precisa y mejor imagen estéreo. Para mezcla crítica, valen la inversión. Para entusiastas, monitores de $300-$700 como Yamaha HS o KRK Rokit ofrecen excelente valor." } ],
  headphones: [
    { q: "What are the best studio headphones for mixing?", q_es: "¿Cuáles son los mejores auriculares de estudio para mezclar?", a: "The beyerdynamic DT 900 Pro X are the best open-back headphones for mixing, offering excellent soundstage and natural frequency response. The Sennheiser HD 490 Pro Plus is another top choice. For closed-back options, the beyerdynamic DT 770 Pro is the industry standard for tracking and mixing.", a_es: "Los beyerdynamic DT 900 Pro X son los mejores auriculares abiertos para mezclar. Los Sennheiser HD 490 Pro Plus son otra excelente opción. Para auriculares cerrados, los DT 770 Pro son el estándar de la industria." },
    { q: "Open-back vs closed-back headphones for studio?", q_es: "¿Auriculares abiertos vs cerrados para estudio?", a: "Open-back headphones like the beyerdynamic DT 900 Pro X provide a wider soundstage and more natural sound, making them better for critical mixing. Closed-back headphones like the DT 770 Pro isolate sound, making them ideal for tracking vocals and instruments to prevent bleed into the microphone.", a_es: "Los auriculares abiertos como los DT 900 Pro X ofrecen un escenario sonoro más amplio, ideales para mezcla. Los cerrados como los DT 770 Pro aíslan el sonido, perfectos para grabación." },
    { q: "Can I mix with headphones instead of monitors?", q_es: "¿Puedo mezclar con auriculares en vez de monitores?", a: "Yes, but with caveats. Headphones can cause ear fatigue faster and don't translate bass frequencies as accurately as monitors. However, with open-back headphones and reference tracks, you can achieve professional results. The beyerdynamic DT 900 Pro X is excellent for headphone mixing.", a_es: "Sí, pero con precaución. Los auriculares causan fatiga auditiva más rápido y no traducen los graves con tanta precisión. Con auriculares abiertos y pistas de referencia, puedes lograr resultados profesionales." },
    { q: "What is the best budget headphones for music production?", q_es: "¿Cuáles son los mejores auriculares económicos para producción musical?", a: "The Audio-Technica ATH-M50X ($169) is the best budget headphone for music production, offering a balanced frequency response and good detail. The Sony MDR-7506 ($99) is another excellent budget option that's been an industry standard for decades.", a_es: "Los Audio-Technica ATH-M50X ($169) son los mejores auriculares económicos para producción musical. Los Sony MDR-7506 ($99) son otra excelente opción que ha sido estándar de la industria por décadas." },
    { q: "Do I need a headphone amplifier for studio headphones?", q_es: "¿Necesito un amplificador de auriculares para auriculares de estudio?", a: "High-impedance headphones like the beyerdynamic DT 770 Pro 250 Ohm benefit significantly from a dedicated headphone amplifier. Lower impedance models like the DT 770 Pro 80 Ohm or Audio-Technica ATH-M50X work well directly from most audio interfaces. If your headphones sound quiet or weak, a headphone amp will help.", a_es: "Los auriculares de alta impedancia como los DT 770 Pro 250 Ohm se benefician de un amplificador dedicado. Los modelos de menor impedancia funcionan bien directamente desde la mayoría de interfaces de audio." } ],
  plugins: [
    { q: "What are the essential mixing plugins for beginners?", q_es: "¿Cuáles son los plugins de mezcla esenciales para principiantes?", a: "Start with an EQ (FabFilter Pro-Q 3), a compressor (FabFilter Pro-C 2), a reverb (Valhalla Room), a limiter (FabFilter Pro-L 2), and a pitch correction tool (Celemony Melodyne 5). These five plugins cover 90% of mixing needs. The FabFilter Total Bundle is worth the investment if you can afford it.", a_es: "Comienza con un EQ (FabFilter Pro-Q 3), un compresor (FabFilter Pro-C 2), una reverberación (Valhalla Room), un limitador (FabFilter Pro-L 2) y afinación (Celemony Melodyne 5). Estos cinco plugins cubren el 90% de las necesidades de mezcla. El FabFilter Total Bundle vale la inversión si puedes permitírtelo." },
    { q: "Are expensive plugins better than free ones?", q_es: "¿Son los plugins caros mejores que los gratuitos?", a: "Not necessarily. Many free plugins like those from ValhallaDSP, TDR, and Analog Obsession are excellent. However, paid plugins like FabFilter offer better workflow, more intuitive interfaces, and premium sound quality. The best approach is to start with free plugins and upgrade only when you hit their limitations.", a_es: "No necesariamente. Muchos plugins gratuitos de ValhallaDSP, TDR y Analog Obsession son excelentes. Los plugins de pago como FabFilter ofrecen mejor flujo de trabajo. Empieza con gratuitos y actualiza solo cuando llegues a sus limitaciones." },
    { q: "What is the best EQ plugin for mixing?", q_es: "¿Cuál es el mejor plugin de EQ para mezclar?", a: "FabFilter Pro-Q 3 is widely considered the best EQ plugin for mixing. Its dynamic EQ mode, intuitive interface, and natural sound make it indispensable. Other excellent options include the iZotope Ozone EQ for mastering, and SSL Native Channel Strip for that classic analog console sound.", a_es: "FabFilter Pro-Q 3 es considerado el mejor plugin de EQ para mezclar. Su modo EQ dinámico, interfaz intuitiva y sonido natural lo hacen indispensable. Otras opciones excelentes incluyen iZotope Ozone EQ y SSL Native Channel Strip." },
    { q: "Do I need analog modeling plugins?", q_es: "¿Necesito plugins de modelado analógico?", a: "Analog modeling plugins add warmth, character, and color that can make digital mixes sound more musical. While not essential, plugins like the Universal Audio UAD series, SSL Native, and Waves CLA series can help achieve a more polished, professional sound. They're especially useful for adding harmonics and saturation.", a_es: "Los plugins de modelado analógico añaden calidez y carácter a las mezclas digitales. Aunque no son esenciales, plugins como Universal Audio UAD y SSL Native pueden ayudar a lograr un sonido más profesional." },
    { q: "What plugins do professional mixers use?", q_es: "¿Qué plugins usan los mezcladores profesionales?", a: "Professional mixers commonly use FabFilter Total Bundle (EQ, compression, limiting), iZotope Ozone and RX suites (mastering, repair), Celemony Melodyne (pitch correction), ValhallaDSP (reverb), Soundtoys (effects), and Universal Audio UAD (analog modeling). Many also rely on Waves and Plugin Alliance for specific tools.", a_es: "Los mezcladores profesionales usan FabFilter Total Bundle, iZotope Ozone y RX, Celemony Melodyne, ValhallaDSP, Soundtoys y Universal Audio UAD. Muchos también confían en Waves y Plugin Alliance." } ],
  accessories: [
    { q: "What studio accessories do I actually need?", q_es: "¿Qué accesorios de estudio realmente necesito?", a: "Essential studio accessories include a quality microphone stand (K&M), XLR cables (Mogami or Monster), pop filter, monitor isolation pads, and a sturdy desk or stand for your gear. A MIDI controller like the Arturia KeyLab Essential also helps enormously with music production workflow.", a_es: "Los accesorios esenciales incluyen un soporte de micrófono de calidad, cables XLR, filtro antipop, pads de aislamiento para monitores y un controlador MIDI como el Arturia KeyLab Essential." },
    { q: "Are expensive XLR cables worth it?", q_es: "¿Valen la pena los cables XLR caros?", a: "For most home studios, mid-range XLR cables from companies like Mogami, Monster, or Pro Co provide excellent value. Spending $20-30 per cable ensures reliable performance and noise rejection. Ultra-expensive cables offer diminishing returns — the difference between a $30 cable and a $100 cable is negligible for most applications.", a_es: "Para la mayoría de estudios caseros, cables de gama media de Mogami o Monster ofrecen excelente valor. Gastar $20-30 por cable asegura rendimiento confiable. Los cables ultra caros ofrecen rendimientos decrecientes." },
    { q: "What is the best mic stand for studio recording?", q_es: "¿Cuál es el mejor soporte de micrófono para grabación?", a: "K&M microphone stands are widely considered the best for studio recording due to their German engineering, durability, and stability. The K&M 210/9 boom stand is a classic choice. For budget options, On-Stage Stands offers decent quality at half the price.", a_es: "Los soportes K&M son considerados los mejores para grabación por su durabilidad y estabilidad. El K&M 210/9 es un clásico. Para opciones económicas, On-Stage Stands ofrece calidad decente a mitad de precio." },
    { q: "Do I need monitor stands for my studio?", q_es: "¿Necesito soportes de monitor para mi estudio?", a: "Monitor stands significantly improve sound quality by decoupling speakers from surfaces and positioning them at the correct height and angle. If your monitors sit on your desk, isolation pads are a budget-friendly alternative. For the best results, dedicated floor stands with sand-filled columns are ideal.", a_es: "Los soportes de monitor mejoran significativamente la calidad del sonido al desacoplar los altavoces. Si tus monitores están en el escritorio, los pads de aislamiento son una alternativa económica." },
    { q: "What is the best MIDI controller for beginners?", q_es: "¿Cuál es el mejor controlador MIDI para principiantes?", a: "The Arturia KeyLab Essential 49 Mk3 is the best MIDI controller for beginners, offering great keybed feel, excellent software integration, and useful controls. The Akai MPK Mini MK3 is a compact, affordable choice for smaller spaces. Both come with software bundles that include DAWs and virtual instruments.", a_es: "El Arturia KeyLab Essential 49 Mk3 es el mejor controlador MIDI para principiantes. El Akai MPK Mini MK3 es una opción compacta y económica. Ambos incluyen paquetes de software con DAWs e instrumentos virtuales." } ],
  basses: [
    { q: "What is the best budget bass that sounds expensive?", q_es: "¿Cuál es el mejor bajo barato que suena a caro?", a: "The Squier Classic Vibe '60s Jazz Bass ($450) is widely considered the best budget bass that sounds like a much more expensive instrument. It delivers 90% of the tone of a vintage Fender Jazz Bass at a fraction of the cost. The Sire Marcus Miller V3 ($350) is another top contender with its active EQ and premium build quality.", a_es: "El Squier Classic Vibe '60s Jazz Bass ($450) es ampliamente considerado el mejor bajo barato que suena como uno mucho más caro. Ofrece el 90% del tono de un Fender Jazz Bass vintage a una fracción del costo." },
    { q: "Which bass guitar is best for rock music on a budget?", q_es: "¿Qué bajo es mejor para rock con presupuesto ajustado?", a: "The Squier Affinity PJ Bass ($280) is the best budget bass for rock, with a punchy split-coil pickup and a P-bass look that suits the style. If you want the iconic reverse-body shape instead, the Epiphone Thunderbird '64 ($849) is the modern revival, with a 9-ply neck-through build and dual ProBucker 760 humbuckers — but it sits well above budget level.", a_es: "El Squier Affinity PJ Bass ($280) es el mejor bajo económico para rock, con su pastilla split-coil y el aspecto de una P-bass que encaja con el estilo. Si prefieres la icónica silueta de cuerpo inverso, el Epiphone Thunderbird '64 ($849) es la resurrección moderna, con construcción neck-through de 9 capas y dos humbuckers ProBucker 760, pero queda muy por encima del presupuesto." },
    { q: "How much should I spend on a first bass guitar?", q_es: "¿Cuánto debería gastar en mi primer bajo?", a: "A budget of $250-$450 is the sweet spot for a quality beginner bass. The Squier Affinity PJ ($280) and Ibanez SR300E ($350) are excellent starters. Avoid basses under $200 as they often have playability issues. The Sterling Ray4 ($350) offers the best value for players interested in funk and slap styles.", a_es: "Un presupuesto de $250-$450 es el punto óptimo para un bajo de principiante de calidad. El Squier Affinity PJ ($280) y el Ibanez SR300E ($350) son excelentes para empezar. Evita bajos de menos de $200." },
    { q: "Should I get a 4-string or 5-string bass as a beginner?", q_es: "¿Debería comprar un bajo de 4 o 5 cuerdas como principiante?", a: "Start with a 4-string bass. It's easier to learn on, strings are cheaper, and most music is written for 4-string bass. The Squier Classic Vibe '60s Jazz Bass ($450) is an excellent 4-string choice. Upgrade to a 5-string like the Sterling Ray5 once you need that low B string for modern genres.", a_es: "Empieza con un bajo de 4 cuerdas. Es más fácil aprender, las cuerdas son más baratas y la mayoría de la música está escrita para 4 cuerdas. El Squier Classic Vibe '60s Jazz Bass ($450) es una excelente opción." },
    { q: "What is the difference between active and passive bass pickups?", q_es: "¿Cuál es la diferencia entre pastillas activas y pasivas?", a: "Active pickups use a battery-powered preamp for higher output and more tonal control via EQ. They're great for modern styles like metal and slap. Passive pickups have a warmer, more natural tone and don't need batteries. The Yamaha TRBX304 has an active EQ while the Squier Classic Vibe uses vintage-style passive pickups.", a_es: "Las pastillas activas usan un previo alimentado por batería para mayor salida y control de tono. Son ideales para estilos modernos. Las pasivas tienen un tono más cálido y natural. El Yamaha TRBX304 tiene EQ activo mientras el Squier Classic Vibe usa pastillas pasivas estilo vintage." } ],
  guitars: [
    { q: "What is the best electric guitar for home recording?", q_es: "¿Cuál es la mejor guitarra eléctrica para grabación casera?", a: "The Fender American Pro Stratocaster is the most versatile studio guitar, offering pristine cleans, punchy mids, and a comfortable neck. For budget-conscious players, the Squire Classic Vibe series delivers exceptional value. The Les Paul Standard is unmatched for thick, sustained rock tones.", a_es: "La Fender American Pro Stratocaster es la guitarra de estudio más versátil, ofreciendo limpias prístinas y medios potentes. Para presupuestos ajustados, la serie Squier Classic Vibe ofrece valor excepcional. La Les Paul Standard es insuperable para tonos rock gruesos y sostenidos." },
    { q: "Acoustic vs electric guitar for beginners?", q_es: "¿Guitarra acústica vs eléctrica para principiantes?", a: "Electric guitars are easier on the fingers, have thinner strings and lower action, making them more comfortable for beginners. Acoustic guitars build finger strength faster but can be uncomfortable at first. For home recording, an electric guitar with an audio interface offers the most versatility.", a_es: "Las guitarras eléctricas son más cómodas para los dedos, tienen cuerdas más finas y una acción más baja. Las acústicas desarrollan la fuerza de los dedos más rápido pero pueden ser incómodas al principio. Para grabación casera, una guitarra eléctrica con interfaz de audio ofrece la mayor versatilidad." },
    { q: "How much should I spend on a first guitar?", q_es: "¿Cuánto debería gastar en mi primera guitarra?", a: "A budget of $200-$500 is the sweet spot for a quality beginner guitar. The Yamaha Pacifica 112V ($349) and Squier Affinity Stratocaster ($299) are excellent starters that won't hold you back. Avoid guitars under $150 as they often have playability issues that frustrate beginners.", a_es: "Un presupuesto de $200-$500 es el punto óptimo para una guitarra de principiante de calidad. La Yamaha Pacifica 112V ($349) y Squier Affinity Stratocaster ($299) son excelentes opciones que no te limitarán. Evita guitarras de menos de $150, ya que suelen tener problemas de tocabilidad." },
    { q: "What guitar amp should a beginner buy?", q_es: "¿Qué amplificador de guitarra debería comprar un principiante?", a: "A modeling amp like the Boss Katana 50 ($259) is the best choice for beginners, offering dozens of effects and amp models in one affordable package. For practice, the Fender Mustang LT25 ($149) is excellent. Tube amps like the Marshall DSL40CR ($999) are for intermediate to advanced players.", a_es: "Un amplificador de modelado como el Boss Katana 50 ($259) es la mejor opción para principiantes, ofreciendo docenas de efectos y modelos de amplificador en un paquete asequible. Para práctica, el Fender Mustang LT25 ($149) es excelente." },
    { q: "What is the best guitar for recording and live performance?", q_es: "¿Cuál es la mejor guitarra para grabación y directo?", a: "The Fender American Pro Stratocaster excels in both studio and stage. Its versatile pickups cover everything from clean funk to overdriven rock. The HSS configuration provides humbucking power for high-gain tones while retaining single-coil clarity for cleans.", a_es: "La Fender American Pro Stratocaster destaca tanto en estudio como en escenario. Sus pastillas versátiles cubren desde funk limpio hasta rock saturado. La configuración HSS proporciona potencia humbucking para tonos de alta ganancia manteniendo la claridad single-coil para limpios." } ],
  live_sound: [
    { q: "What is the best powered PA speaker for live performances?", q_es: "¿Cuál es el mejor altavoz PA activo para presentaciones en vivo?", a: "The QSC K12.2 is the industry standard for live sound, offering 2000W of Class D power, a 12-inch woofer, and a 1.4-inch compression driver. The Electro-Voice ZLX-12P is an excellent budget-friendly alternative at half the price.", a_es: "El QSC K12.2 es el estándar de la industria para sonido en vivo, ofreciendo 2000W de potencia Clase D, un woofer de 12 pulgadas y un driver de compresión de 1.4 pulgadas. El Electro-Voice ZLX-12P es una excelente alternativa económica a la mitad del precio." },
    { q: "How many watts do I need for a PA speaker?", q_es: "¿Cuántos vatios necesito para un altavoz PA?", a: "For small to medium venues (up to 300 people), 1000-2000W peak powered speakers like the QSC K12.2 or EV ZLX-12P are sufficient. For larger venues, look for 2000W+ systems with subwoofers. SPL rating matters more than wattage.", a_es: "Para lugares pequeños y medianos (hasta 300 personas), los altavoces activos de 1000-2000W pico como el QSC K12.2 o EV ZLX-12P son suficientes. Para lugares más grandes, busca sistemas de 2000W+ con subwoofers. La clasificación SPL importa más que el vataje." },
    { q: "Do I need a subwoofer with my PA speakers?", q_es: "¿Necesito un subwoofer con mis altavoces PA?", a: "For live music with bass guitars and kick drums, a subwoofer is essential for full-range sound. For spoken word events, 12-inch or 15-inch tops alone may suffice. The QSC KS112 or EV ELX200-12S pair well with the K12.2 and ZLX-12P respectively.", a_es: "Para música en vivo con bajos y bombos, un subwoofer es esencial para sonido de rango completo. Para eventos de voz, los tops de 12 o 15 pulgadas pueden ser suficientes. El QSC KS112 o EV ELX200-12S combinan bien con el K12.2 y ZLX-12P respectivamente." },
    { q: "What is the difference between active and passive PA speakers?", q_es: "¿Cuál es la diferencia entre altavoces PA activos y pasivos?", a: "Active speakers like the QSC K12.2 have built-in amplifiers and DSP, making them easier to set up — just plug in a microphone or mixer. Passive speakers require an external amplifier and crossover but offer more customization and easier serviceability.", a_es: "Los altavoces activos como el QSC K12.2 tienen amplificadores y DSP incorporados, facilitando la configuración — solo conecta un micrófono o mezclador. Los pasivos requieren un amplificador externo y crossover pero ofrecen más personalización." },
    { q: "How do I choose between a 12-inch and 15-inch PA speaker?", q_es: "¿Cómo elijo entre un altavoz PA de 12 y 15 pulgadas?", a: "12-inch speakers like the QSC K12.2 offer a good balance of portability and low-end response, ideal for most venues. 15-inch speakers provide more bass but are heavier. For full-range sound without a sub, 15-inch is better. With a subwoofer, 12-inch tops are preferred.", a_es: "Los altavoces de 12 pulgadas como el QSC K12.2 ofrecen buen equilibrio entre portabilidad y respuesta de graves, ideales para la mayoría de lugares. Los de 15 pulgadas proporcionan más graves pero pesan más. Para sonido de rango completo sin sub, 15 pulgadas es mejor. Con subwoofer, los tops de 12 pulgadas son preferidos." } ],
  production: [
    { q: "What equipment do I need for making beats?", q_es: "¿Qué equipo necesito para hacer beats?", a: "Start with a DAW (Ableton Live, FL Studio), a MIDI controller like the Akai MPC or Arturia KeyLab, studio headphones like the beyerdynamic DT 770 Pro, and a good audio interface like the Focusrite Scarlett 2i2.", a_es: "Comienza con un DAW (Ableton Live, FL Studio), un controlador MIDI como Akai MPC o Arturia KeyLab, auriculares de estudio como los beyerdynamic DT 770 Pro, y una buena interfaz de audio como la Focusrite Scarlett 2i2." },
    { q: "What is the best DAW for beat-making?", q_es: "¿Cuál es el mejor DAW para hacer beats?", a: "Ableton Live is the most popular choice for beat-making due to its intuitive workflow, powerful MIDI editing, and session view. FL Studio is another top choice with its step sequencer and pattern-based approach. Both are excellent for electronic music production.", a_es: "Ableton Live es la opción más popular para hacer beats por su flujo de trabajo intuitivo, potente edición MIDI y vista de sesión. FL Studio es otra excelente opción con su secuenciador de pasos y enfoque basado en patrones. Ambos son excelentes para producción de música electrónica." },
    { q: "Do I need a drum machine or can I use software?", q_es: "¿Necesito una caja de ritmos o puedo usar software?", a: "Software drum machines and samplers in your DAW can produce professional results. However, hardware drum machines like the Roland TR-8S or Akai MPC One offer tactile control and can inspire creativity. Many producers use both.", a_es: "Las cajas de ritmos y samplers de software en tu DAW pueden producir resultados profesionales. Sin embargo, las cajas de ritmos hardware como Roland TR-8S o Akai MPC One ofrecen control táctil y pueden inspirar creatividad. Muchos productores usan ambos." } ],
  amps: [
    { q: "What is the best guitar amp for beginners?", q_es: "¿Cuál es el mejor amplificador de guitarra para principiantes?", a: "The Boss Katana 50 ($259) is the best modeling amp for beginners, offering dozens of effects and amp models in one affordable package. The Fender Mustang LT25 ($149) is excellent for practice. Tube amps like the Marshall DSL40CR ($999) are for intermediate to advanced players.", a_es: "El Boss Katana 50 ($259) es el mejor amplificador de modelado para principiantes. El Fender Mustang LT25 ($149) es excelente para práctica. Los amplificadores a válvulas como el Marshall DSL40CR ($999) son para niveles intermedios y avanzados." },
    { q: "Modeling vs tube amp — which is better?", q_es: "¿Amplificador de modelado vs válvulas — cuál es mejor?", a: "Modeling amps like the Boss Katana offer versatility with many amp models and effects built-in, perfect for home practice and recording. Tube amps like the Marshall DSL40CR provide dynamic response and natural compression that many guitarists prefer for live performance and studio recording.", a_es: "Los amplificadores de modelado como el Boss Katana ofrecen versatilidad con muchos modelos de amplificador y efectos incorporados. Los amplificadores a válvulas como el Marshall DSL40CR ofrecen respuesta dinámica que muchos guitarristas prefieren para directo." },
    { q: "How many watts do I need for a guitar amp?", q_es: "¿Cuántos vatios necesito para un amplificador de guitarra?", a: "For home practice, 5-20 watts is sufficient. For rehearsals with a band, 20-50 watts. For live performances without PA support, 50-100 watts. Modeling amps like the Katana have power attenuation, letting you get great tone at any volume level.", a_es: "Para práctica en casa, 5-20 vatios son suficientes. Para ensayos con banda, 20-50 vatios. Para presentaciones en vivo sin apoyo de PA, 50-100 vatios. Los amplificadores de modelado como el Katana tienen atenuación de potencia." } ],
  pedals: [
    { q: "What guitar pedals should every guitarist have?", q_es: "¿Qué pedales de guitarra debería tener todo guitarrista?", a: "Essential guitar pedals include a tuner, overdrive/distortion (like the Ibanez Tube Screamer), delay (like the Boss DD-8), reverb, and a volume or wah pedal. A multi-effects pedal like the Line 6 HX Stomp can replace many individual pedals.", a_es: "Los pedales esenciales incluyen afinador, overdrive/distorsión (como Ibanez Tube Screamer), delay (como Boss DD-8), reverb y un pedal de volumen o wah. Un pedal multiefectos como el Line 6 HX Stomp puede reemplazar muchos pedales individuales." },
    { q: "Are expensive guitar pedals worth it?", q_es: "¿Valen la pena los pedales de guitarra caros?", a: "Expensive pedals from brands like Strymon, Chase Bliss, and Eventide offer superior build quality, more features, and better sound quality. However, budget pedals from brands like Boss, MXR, and TC Electronic offer excellent value and are used by many professionals.", a_es: "Los pedales caros de marcas como Strymon, Chase Bliss y Eventide ofrecen calidad de construcción superior. Sin embargo, los pedales económicos de Boss, MXR y TC Electronic ofrecen excelente valor." },
    { q: "Should I buy individual pedals or a multi-effects unit?", q_es: "¿Debería comprar pedales individuales o un multiefectos?", a: "Individual pedals allow you to customize your tone and mix and match brands. Multi-effects units like the Line 6 HX Stomp or Boss GT-1000 offer convenience, presets, and cost-effectiveness. Many players start with a multi-effects unit and add individual pedals later.", a_es: "Los pedales individuales permiten personalizar tu sonido y combinar marcas. Los multiefectos como Line 6 HX Stomp o Boss GT-1000 ofrecen conveniencia y rentabilidad. Muchos músicos empiezan con un multiefectos y añaden pedales individuales después." } ],
  daw: [
    { q: "What is the best DAW for music production?", q_es: "¿Cuál es el mejor DAW para producción musical?", a: "Ableton Live is the best for electronic music and beat-making, Pro Tools is the industry standard for recording and mixing, Logic Pro is excellent for songwriting on Mac, and Cubase offers powerful MIDI and scoring features. The best DAW depends on your workflow and genre.", a_es: "Ableton Live es ideal para música electrónica, Pro Tools es el estándar de la industria para grabación, Logic Pro es excelente para composición en Mac, y Cubase ofrece potentes funciones MIDI. El mejor DAW depende de tu flujo de trabajo." },
    { q: "Do I need an expensive DAW as a beginner?", q_es: "¿Necesito un DAW caro como principiante?", a: "No. GarageBand (Mac), BandLab (web), and Cakewalk (Windows) are free and capable. Ableton Live Intro, FL Studio Fruity Edition, and Logic Pro (Mac) offer professional features at reasonable prices. Start with a free option and upgrade when you need more features.", a_es: "No. GarageBand (Mac), BandLab (web) y Cakewalk (Windows) son gratuitos y capaces. Ableton Live Intro, FL Studio Fruity Edition y Logic Pro (Mac) ofrecen funciones profesionales a precios razonables. Empieza con una opción gratuita." },
    { q: "What is the difference between Ableton Live and Pro Tools?", q_es: "¿Cuál es la diferencia entre Ableton Live y Pro Tools?", a: "Ableton Live is designed for electronic music production with its session view, warping, and MIDI workflow. Pro Tools is optimized for recording, editing, and mixing audio with industry-standard editing tools and automation. Many professionals use both for different stages of production.", a_es: "Ableton Live está diseñado para producción de música electrónica. Pro Tools está optimizado para grabación, edición y mezcla de audio. Muchos profesionales usan ambos para diferentes etapas de producción." } ],
  keyboards: [
    { q: "What is the best MIDI keyboard for music production?", q_es: "¿Cuál es el mejor teclado MIDI para producción musical?", a: "The Arturia KeyLab Essential 49 Mk3 offers the best value with great keybed feel, DAW integration, and included software. The Novation Launchkey 49 is excellent for Ableton users. For portability, the Akai MPK Mini MK3 is a compact powerhouse.", a_es: "El Arturia KeyLab Essential 49 Mk3 ofrece el mejor valor con buen tacto de teclas e integración DAW. El Novation Launchkey 49 es excelente para usuarios de Ableton. Para portabilidad, el Akai MPK Mini MK3 es un compacto potente." },
    { q: "How many keys do I need on a MIDI keyboard?", q_es: "¿Cuántas teclas necesito en un teclado MIDI?", a: "25 keys is sufficient for basslines, leads, and chord stabs. 49 keys is the sweet spot for most producers, allowing two-handed playing. 61 or 88 keys are best for pianists and those who want to play complex arrangements. Consider your desk space and portability needs.", a_es: "25 teclas son suficientes para líneas de bajo y leads. 49 teclas es el punto óptimo para la mayoría de productores. 61 u 88 teclas son mejores para pianistas. Considera tu espacio y portabilidad." },
    { q: "Weighted vs semi-weighted keys — which is better?", q_es: "¿Teclas contrapesadas vs semi-pesadas — cuál es mejor?", a: "Weighted keys simulate the feel of an acoustic piano and are best for pianists. Semi-weighted keys offer a balance between synth-action and weighted, suitable for most production styles. Synth-action (unweighted) keys are lighter and better for fast leads and synth playing.", a_es: "Las teclas contrapesadas simulan un piano acústico. Las semi-pesadas ofrecen equilibrio entre acción de sintetizador y contrapesadas. Las teclas de acción de sintetizador son más ligeras." } ],
  'drum-machine': [
    { q: "What is the best drum machine for music production?", q_es: "¿Cuál es la mejor caja de ritmos para producción musical?", a: "The Roland TR-8S is the best all-around drum machine with authentic 808/909 sounds, sample import, and hands-on control. The Akai MPC One is a powerful groovebox that combines drum sampling, sequencing, and production in one unit. The Korg Volca Beats is a great budget entry point.", a_es: "La Roland TR-8S es la mejor caja de ritmos versátil con sonidos auténticos 808/909. La Akai MPC One es una groovebox potente. La Korg Volca Beats es un gran punto de entrada económico." },
    { q: "Drum machine vs drum software — which should I choose?", q_es: "¿Caja de ritmos vs software de batería — cuál elegir?", a: "Software like Battery, EZDrummer, or Superior Drummer offers unlimited sounds and deep editing. Hardware drum machines like the Roland TR-8S provide tactile control and are more inspiring for live performance and beat-making. Many producers combine both approaches.", a_es: "El software como Battery o Superior Drummer ofrece sonidos ilimitados. Las cajas de ritmos hardware como Roland TR-8S proporcionan control táctil. Muchos productores combinan ambos enfoques." },
    { q: "Can I use a drum machine without a computer?", q_es: "¿Puedo usar una caja de ritmos sin computadora?", a: "Yes. Hardware drum machines like the Roland TR-8S, Akai MPC One, and Elektron Digitakt are standalone devices that don't require a computer. They have built-in sounds, sequencers, and effects. You can record their output directly into an audio interface or mixer.", a_es: "Sí. Las cajas de ritmos hardware como Roland TR-8S y Akai MPC One son dispositivos independientes que no requieren computadora. Tienen sonidos, secuenciadores y efectos incorporados." } ],
  streaming: [
    { q: "What is the best microphone for streaming?", q_es: "¿Cuál es el mejor micrófono para streaming?", a: "The Shure SM7B is the industry standard for streaming and podcasting vocals, with the Electro-Voice RE20 as the classic broadcast alternative. For USB simplicity, the Shure MV7+ ($299) and Elgato Wave:3 ($150) plug straight into your PC with zero setup, while the Rode NT1 5th Generation ($269) adds studio-grade condenser detail.", a_es: "El Shure SM7B es el estándar de la industria para voces de streaming y podcast, con el Electro-Voice RE20 como la alternativa clásica de broadcast. Para simplicidad USB, el Shure MV7+ ($299) y el Elgato Wave:3 ($150) se conectan directo a tu PC sin configuración, mientras el Rode NT1 5th Generation ($269) añade detalle de condensador de estudio." },
    { q: "USB vs XLR microphone for streaming — which is better?", q_es: "¿Micrófono USB vs XLR para streaming — cuál es mejor?", a: "USB mics like the Elgato Wave:3 or Shure MV7+ are plug-and-play and perfect for beginners. XLR mics like the Shure SM7B or Electro-Voice RE20 require an audio interface but sound better and allow gain control, plus room to upgrade with a Cloudlifter. The MV7+ and NT1 5th Gen do both, giving you USB today and XLR later.", a_es: "Los micros USB como el Elgato Wave:3 o Shure MV7+ son plug-and-play y perfectos para empezar. Los micros XLR como el Shure SM7B o Electro-Voice RE20 requieren una interfaz de audio pero suenan mejor y permiten controlar la ganancia, con margen para mejorar con un Cloudlifter. El MV7+ y el NT1 5th Gen ofrecen ambos: USB hoy y XLR mañana." },
    { q: "Do I need an audio interface for streaming?", q_es: "¿Necesito una interfaz de audio para streaming?", a: "Only if you use an XLR microphone. A 2-input interface like the Focusrite Scarlett 2i2 4th Gen ($199) covers a single streamer with room to grow, and models like the SSL 2+ ($299) add high headroom and MIDI. For a solo USB setup, no interface is needed at all.", a_es: "Solo si usas un micrófono XLR. Una interfaz de 2 entradas como la Focusrite Scarlett 2i2 4th Gen ($199) cubre a un streamer con margen de crecimiento, y modelos como el SSL 2+ ($299) añaden alto margen y MIDI. Para un setup USB individual, no necesitas interfaz." },
    { q: "How do I stop microphone background noise when streaming?", q_es: "¿Cómo evito el ruido de fondo del micrófono al hacer streaming?", a: "Use a dynamic microphone like the Shure SM7B or MV7+, which rejects off-axis sound much better than condensers. Set a sensible gain level so you're not boosting room noise, position the mic close (2-6 inches), and apply a noise gate in your streaming software. USB mics like the Wave:3 include built-in clipguard and software filters.", a_es: "Usa un micrófono dinámico como el Shure SM7B o MV7+, que rechazan el sonido fuera de eje mucho mejor que los condensadores. Ajusta una ganancia sensata para no amplificar el ruido de la sala, coloca el micro cerca (5-15 cm) y aplica una puerta de ruido en tu software. Los micros USB como el Wave:3 incluyen clipguard y filtros por software." },
    { q: "What do I need for a two-host podcast setup?", q_es: "¿Qué necesito para un podcast con dos presentadores?", a: "For two mics, the simplest solution is a dual-XLR interface or mixer like the Elgato Wave XLR Pro ($350) handling two microphones, or two USB mics into a laptop. The Rode Streamer X and BEACN Mix Create also route multiple audio sources. The Elgato Stream Deck+ ($160) makes mute and scene switching one press.", a_es: "Para dos micros, la solución más simple es una interfaz o mezcladora de doble XLR como el Elgato Wave XLR Pro ($350) gestionando dos micrófonos, o dos micros USB a un portátil. El Rode Streamer X y el BEACN Mix Create también enrutan múltiples fuentes de audio. El Elgato Stream Deck+ ($160) hace que silenciar o cambiar de escena sea un solo toque." } ]
};

function boldFirstSentence(html) {
  let t = html.trim();
  if (/^(<p>\s*)?<strong/i.test(t)) return html;
  let prefix = '', suffix = '';
  const pOpen = t.match(/^(<p[^>]*>)/i);
  if (pOpen) {
    prefix = pOpen[1];
    t = t.slice(pOpen[1].length);
    const pClose = t.match(/(<\/p>)$/i);
    if (pClose) { suffix = pClose[1]; t = t.slice(0, -pClose[1].length); }
  }
  t = t.replace(/^((?:[^.]|\.(?=\d))*?\.(?=\s|$))/, '<strong>$1</strong>');
  return prefix + t + suffix;
}

const YEAR_TAG = String(new Date().getFullYear());

function normImg(path) {
  return path && path.startsWith('../') ? path.substring(3) : path;
}

function fmtReviewDate(iso, es) {
  var d = new Date(String(iso).replace(/-/g, '/') + ' 00:00:00');
  if (isNaN(d)) return String(iso);
  var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var esmo = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var mo = es ? esmo : en;
  return es ? (d.getDate() + ' ' + mo[d.getMonth()] + ' ' + d.getFullYear()) : (mo[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear());
}

function fmtMonthYear(iso, es) {
  var d = new Date(String(iso).replace(/-/g, '/') + ' 00:00:00');
  if (isNaN(d)) return String(iso);
  var esmo = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var enmo = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var mo = es ? esmo : enmo;
  return mo[d.getMonth()] + ' ' + d.getFullYear();
}

function userReviewsSection(guide, isEs) {
  var pids = [...new Set(guide.sections.flatMap(s => s.products))];
  if (!pids.length) return '';
  var rv = [];
  pids.forEach(function(pid) {
    var p = products.find(pr => pr.id === pid);
    var name = p ? (isEs && p.title_es ? p.title_es : p.title) : ('#' + pid);
    reviews.filter(r => r.productId === pid).forEach(function(r) {
      rv.push({ productName: name, author: r.author, rating: r.rating, text: r.text, text_es: r.text_es, text_en: r.text_en, date: r.date });
    });
  });
  rv = rv.filter(function(r) { return isEs ? !!r.text_es : (!!r.text_en || !!r.text); });
  rv.sort(function(a, b) { return String(b.date).localeCompare(String(a.date)); });
  var sum = rv.reduce(function(s, r) { return s + r.rating; }, 0);
  var avg = rv.length ? Math.round((sum / rv.length) * 10) / 10 : 0;
  var reviewWord = rv.length === 1 ? (isEs ? 'reseña' : 'review') : (isEs ? 'reseñas' : 'reviews');
  var empty = rv.length === 0;
  var title = isEs ? 'Reseñas' : 'Reviews';
  var head = '<div class="guide-reviews-head' + (empty ? ' is-empty' : '') + '">' +
    '<h2 class="guide-reviews-title">' + title + '</h2>' +
    '<div class="guide-reviews-count">(' + rv.length + ' ' + reviewWord + ')</div>' +
  '</div>';
  if (empty) {
    return '<div class="guide-reviews" id="reviews">' + head + '</div>';
  }
  var limit = 3;
  var hiddenExtra = rv.length > limit ? rv.slice(limit) : [];
  var itemAuthor = function(r) { return isEs && String(r.author).toLowerCase() === 'anonymous' ? 'Anónimo' : r.author; };
  var items = rv.slice(0, limit).map(function(r) {
    var txt = isEs ? (r.text_es || r.text) : (r.text_en || r.text);
    return '<div class="guide-review-item">' +
      '<div class="guide-review-item-head"><span class="guide-review-author">' + itemAuthor(r) + '</span><span class="guide-review-product">' + r.productName + '</span><span class="guide-review-date">' + fmtReviewDate(r.date, isEs) + '</span></div>' +
      '<div class="guide-review-stars">' + reviewStars(r.rating) + ' <span class="guide-review-stars-num">' + r.rating.toFixed(1) + '</span></div>' +
      '<p class="guide-review-text">' + txt + '</p>' +
    '</div>';
  }).join('');
  var hiddenItems = hiddenExtra.map(function(r) {
    var txt = isEs ? (r.text_es || r.text) : (r.text_en || r.text);
    return '<div class="guide-review-item" style="display:none" data-extra>' +
      '<div class="guide-review-item-head"><span class="guide-review-author">' + itemAuthor(r) + '</span><span class="guide-review-product">' + r.productName + '</span><span class="guide-review-date">' + fmtReviewDate(r.date, isEs) + '</span></div>' +
      '<div class="guide-review-stars">' + reviewStars(r.rating) + ' <span class="guide-review-stars-num">' + r.rating.toFixed(1) + '</span></div>' +
      '<p class="guide-review-text">' + txt + '</p>' +
    '</div>';
  }).join('');
  var moreBtn = hiddenExtra.length ? '<button type="button" class="guide-reviews-more" onclick="var l=this.parentElement.querySelectorAll(\'.guide-review-item[data-extra]\');l.forEach(function(e){e.style.display=\'block\'});this.style.display=\'none\'">' + (isEs ? ('Ver ' + hiddenExtra.length + ' más reseñas') : ('See ' + hiddenExtra.length + ' more reviews')) + '</button>' : '';
  return '<div class="guide-reviews" id="reviews">' + head +
    '<div class="guide-reviews-list">' + items + hiddenItems + moreBtn + '</div>' +
  '</div>';
}

function guideCompProgress() {
  return '<div class="guide-comp-progress"><div class="guide-comp-progress-bar"></div></div>';
}

function guideCompLeftArrow(isEs) {
  return '<button type="button" class="guide-comp-arrow guide-comp-arrow-left" onclick="var s=this.closest(\'.guide-comp-wrap\').querySelector(\'.guide-comp-scroll\');s.scrollBy({left:-Math.max(240,s.clientWidth*0.7),behavior:\'smooth\'})" aria-label="' + (isEs ? 'Desplazar a la izquierda' : 'Scroll left') + '">' + icon('chevron-left', 'fa-solid') + '</button>';
}
function guideCompRightArrow(isEs) {
  return '<button type="button" class="guide-comp-arrow guide-comp-arrow-right" onclick="var s=this.closest(\'.guide-comp-wrap\').querySelector(\'.guide-comp-scroll\');s.scrollBy({left:Math.max(240,s.clientWidth*0.7),behavior:\'smooth\'})" aria-label="' + (isEs ? 'Desplazar a la derecha' : 'Scroll right') + '">' + icon('chevron-right', 'fa-solid') + '</button>';
}
function guideCompControls(isEs, extra) {
  var cls = 'guide-comp-controls' + (extra ? ' ' + extra : '');
  return '<div class="' + cls + '">' + guideCompLeftArrow(isEs) + guideCompProgress() + guideCompRightArrow(isEs) + '</div>';
}

function navDropdown(isEs) {
  return `<div class="nav-dd">
    <button type="button" class="nav-dd-btn" aria-haspopup="true" aria-expanded="false" onclick="toggleNavDropdown(this)">${isEs ? 'Nuevos lanzamientos' : 'New Releases'}<svg class="nav-dd-caret" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg></button>
    <div class="nav-dd-panel" role="menu">
      <a class="nav-dd-link" href="https://www.awin1.com/cread.php?awinmid=1117&amp;awinaffid=2891111&amp;ued=https%3A%2F%2Fwww.gear4music.com%2FNew-Releases" target="_blank" rel="noopener noreferrer sponsored"><img src="../img/gear4music-icon.png" alt="" class="nav-dd-link-icon">Gear4Music</a>
      <a class="nav-dd-link" href="https://andertonsmusiccompany.pxf.io/Gb3Q7k" target="_blank" rel="noopener noreferrer sponsored"><img src="../img/andertons-icon.png" alt="" class="nav-dd-link-icon">Andertons</a>
      <a class="nav-dd-link" href="https://www.awin1.com/cread.php?awinmid=63816&amp;awinaffid=2891111&amp;ued=https%3A%2F%2Fwww.musicstore.com%2Fen_OE%2FEUR%2FNew-Products%2Fcat-NEWPRODUCTS" target="_blank" rel="noopener noreferrer sponsored"><img src="../img/musicstore-icon.png" alt="" class="nav-dd-link-icon">Music Store</a>
      <a class="nav-dd-link" href="https://www.anrdoezrs.net/click-101857888-10439229?url=https%3A%2F%2Fwww.zzounds.com%2Flp%2Fnew-products%2F219" target="_blank" rel="noopener noreferrer sponsored"><img src="../img/zzounds-icon.png" alt="" class="nav-dd-link-icon">zZounds</a>
      <a class="nav-dd-link" href="https://www.pluginboutique.com/?a_aid=6a01e859cbe1a" target="_blank" rel="noopener noreferrer sponsored"><img src="../img/pluginboutique-icon.png" alt="" class="nav-dd-link-icon">Plugin Boutique</a>
      <a class="nav-dd-link" href="https://www.amazon.com/gp/new-releases/musical-instruments?tag=topmusicg-20" target="_blank" rel="noopener noreferrer sponsored"><svg data-fa="amazon" class="nav-dd-link-icon" style="font-size:18px;color:#ff9900" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M257.2 162.7c-48.7 1.8-169.5 15.5-169.5 117.5 0 109.5 138.3 114 183.5 43.2 6.5 10.2 35.4 37.5 45.3 46.8l56.8-56S341 288.9 341 261.4V114.3C341 89 316.5 32 228.7 32 140.7 32 94 87 94 136.3l73.5 6.8c16.3-49.5 54.2-49.5 54.2-49.5 40.7-.1 35.5 29.8 35.5 69.1zm0 86.8c0 80-84.2 68-84.2 17.2 0-47.2 50.5-56.7 84.2-57.8v40.6zm136 163.5c-7.7 10-70 67-174.5 67S34.2 408.5 9.7 379c-6.8-7.7 1-11.3 5.5-8.3C88.5 415.2 203 488.5 387.7 401c7.5-3.7 13.3 2 5.5 12zm39.8 2.2c-6.5 15.8-16 26.8-21.2 31-5.5 4.5-9.5 2.7-6.5-3.8s19.3-46.5 12.7-55c-6.5-8.3-37-4.3-48-3.2-10.8 1-13 2-14-.3-2.3-5.7 21.7-15.5 37.5-17.5 15.7-1.8 41-.8 46 5.7 3.7 5.1 0 27.1-6.5 43.1z"/></svg>Amazon</a>
      <a class="nav-dd-link" href="https://www.awin1.com/cread.php?awinmid=67144&amp;awinaffid=2891111&amp;ued=https%3A%2F%2Freverb.com%2Fcollection%2Fnew-gear-releases-1" target="_blank" rel="noopener noreferrer sponsored"><span class="nav-dd-link-icon" style="font-weight:900;font-size:13px;line-height:1;display:inline-flex;align-items:center;justify-content:center;background:#d6562b;color:#fff;border-radius:3px;">R</span>Reverb</a>
    </div>
  </div>`;
}

// Helper: get product names from guide's featuredProducts (+ verdictProsCons fallback)
function getGuideProductNames(guide, isEs) {
  var names = [];
  if (guide.featuredProducts && guide.featuredProducts.length) {
    guide.featuredProducts.forEach(function(pid) {
      var p = products.find(function(pr) { return pr.id === pid; });
      if (p) names.push(isEs && p.title_es ? p.title_es : p.title);
    });
  }
  if (guide.verdictProsCons && guide.verdictProsCons.length) {
    guide.verdictProsCons.forEach(function(v) {
      var n = isEs && v.name_es ? v.name_es : v.name;
      if (n && names.indexOf(n) === -1) names.push(n);
    });
  }
  return names;
}

// Helper: generate variations of a product name for flexible matching
function generateNameVariations(name) {
  var variations = [name];
  // Common patterns: remove brand prefix, remove suffixes, etc.
  // "Martin D-28 Dreadnought" -> also match "Martin D-28", "D-28"
  // "Taylor PS14ce Presentation Series" -> also match "PS14ce", "Taylor PS14ce"
  // "Gibson Custom Shop 1942 Banner J-45" -> also match "Gibson 1942 Banner J-45", "1942 Banner J-45", "J-45"
  // "Gibson SJ-200" -> also match "SJ-200"
  
  // Remove common brand prefixes
  var brands = ['Martin ', 'Taylor ', 'Gibson ', 'Gibson Custom Shop ', 'Fender ', 'Yamaha ', 'Epiphone ', 'Takamine ', 'Guild ', 'Seagull ', 'Larrivee ', 'Collings ', 'Santa Cruz ', 'Bourgeois ', 'Huss & Dalton '];
  brands.forEach(function(brand) {
    if (name.startsWith(brand)) {
      variations.push(name.slice(brand.length)); // "D-28 Dreadnought"
      // Also try just the model
      var model = name.slice(brand.length).split(' ')[0]; // "D-28"
      if (model.length > 2) variations.push(model);
    }
  });
  
  // Remove common suffixes
  var suffixes = [' Dreadnought', ' Presentation Series', ' Builder\'s Edition', ' Vintage Sunburst', ' Standard', ' Custom', ' Deluxe', ' Modern Deluxe', ' Custom Shop', ' Next Generation'];
  suffixes.forEach(function(suffix) {
    if (name.endsWith(suffix)) {
      variations.push(name.slice(0, -suffix.length)); // "Martin D-28", "Taylor PS14ce"
    }
  });
  
  // Handle possessive forms: "Taylor's 914ce" -> "Taylor 914ce"
  variations.forEach(function(v) {
    variations.push(v.replace(/^([A-Z][a-z]+)'s /, '$1 '));
  });
  
  // Remove duplicates
  return [...new Set(variations)].filter(function(v) { return v.length > 2; });
}

// Helper: wrap product names in text with blue span
function highlightProductNames(text, productNames) {
  if (!text || !productNames || !productNames.length) return text;

  // Protect existing product-name spans so we don't double-wrap
  const saved = [];
  let work = text.replace(/<span class="product-name">[\s\S]*?<\/span>/gi, function(m) {
    saved.push(m);
    return '\u0000' + (saved.length - 1) + '\u0000';
  });

  // Use only full product names, no generic variations
  const names = productNames.filter(n => n && n.trim().length > 2);
  if (!names.length) {
    return work.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[+i]);
  }

  // Longest first to avoid partial matches
  const uniq = [...new Set(names)];
  uniq.sort((a, b) => b.length - a.length);

  // Build a regex with word boundaries for each full name
  const pattern = uniq.map(v => {
    const esc = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return '\\b' + esc + '\\b';
  }).join('|');

  if (!pattern) {
    return work.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[+i]);
  }

  const re = new RegExp(pattern, 'gi');
  work = work.replace(re, '<span class="product-name">$&</span>');

  // Restore protected spans
  return work.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[+i]);
}

function buildGuidePage(guide, lang, idx) {
  CURRENT_GUIDE_CAT = guide.category;
  CURRENT_GUIDE_ID = guide.id;
  CURRENT_LANG = lang;
  const isEs = lang === 'es';
  const isVs = /-vs-/i.test(guide.id);
  const title = Y((isEs ? (guide.h1_es || guide.titleTag_es) : (guide.h1 || guide.titleTag)) || (isEs && guide.title_es ? guide.title_es : guide.title));
  // El año NO se añade al título: Google corta los <title> a los ~60 caracteres
  // (unos 580px) y el sufijo automático empujaba al límite (o lo pasaba) en casi
  // todas las páginas. El año vive en el schema y en la firma de autor.
  const titleTag = Y((isEs ? guide.titleTag_es : guide.titleTag) || (isEs && guide.title_es ? guide.title_es : guide.title));
  const intro = esText(isEs && guide.intro_es, guide.intro) || "";
  const introTableMatch = intro.match(/<table[\s\S]*?<\/table>/);
  const introTable = introTableMatch ? '<div class="guide-comp-wrap"><div class="guide-comp-controls guide-comp-controls-top">' + guideCompLeftArrow(false) + guideCompProgress() + guideCompRightArrow(false) + '</div><div class="guide-comp-scroll-wrap"><div class="guide-comp-scroll">' + introTableMatch[0] + '</div></div></div>' : '';
  const introWithoutTable = intro.replace(/<table[\s\S]*?<\/table>/, '').trim();
  const conclusion = esText(isEs && guide.conclusion_es, guide.conclusion);
  const verdict = esText(isEs && guide.verdict_es, guide.verdict);
  const productNames = getGuideProductNames(guide, isEs);
  // Mapa nombre->id para data-pid en product-name del veredicto (desde TODOS los productos de la guia)
  const _nameToId = {};
  var _allPids = new Set();
  (guide.featuredProducts || []).forEach(function(pid) { _allPids.add(pid); });
  (guide.sections || []).forEach(function(s) { (s.products || []).forEach(function(pid) { _allPids.add(pid); }); });
  _allPids.forEach(function(pid) {
    var pr = products.find(function(p) { return p.id === pid; });
    if (pr) {
      if (pr.title) _nameToId[pr.title.toLowerCase()] = pid;
      if (pr.title_es) _nameToId[pr.title_es.toLowerCase()] = pid;
    }
  });
  (guide.verdictProsCons || []).forEach(function(vp) {
    var nm = (vp.name || '').trim(); var nme = (vp.name_es || '').trim();
    var pr2 = products.find(function(p) { return (nm && p.title && p.title.toLowerCase() === nm.toLowerCase()) || (nme && p.title_es && p.title_es.toLowerCase() === nme.toLowerCase()) || (nm && p.title && p.title.toLowerCase().indexOf(nm.toLowerCase()) >= 0) || (nme && p.title_es && p.title_es.toLowerCase().indexOf(nme.toLowerCase()) >= 0); });
    if (pr2) { if (nm) _nameToId[nm.toLowerCase()] = pr2.id; if (nme) _nameToId[nme.toLowerCase()] = pr2.id; }
  });
  function addPidSpans(html) {
    return html.replace(/<span class="product-name">([^<]+)<\/span>/g, function(m, name) {
      var key = String(name).toLowerCase().trim();
      var pid = _nameToId[key];
      if (!pid) {
        // match tolerante (substring)
        for (var k in _nameToId) { if (key.indexOf(k) >= 0 || k.indexOf(key) >= 0) { pid = _nameToId[k]; break; } }
      }
      return pid ? '<span class="product-name" data-pid="' + pid + '">' + name + '</span>' : m;
    });
  }
  const verdictHighlighted = addPidSpans(highlightProductNames(verdict, productNames));
  const conclusionHighlighted = guide.noHighlightConclusion ? conclusion : addPidSpans(highlightProductNames(conclusion, productNames));
  const image = guide.image || '../img/og-image.png';
  const fullImage = guide.image && guide.image.startsWith('http') ? guide.image : 'https://topmusiciangear.com/' + (normImg(guide.image) || 'img/og-image.png');
  const heroCut = CUTOUTS_ENABLED ? cutFor(guide.image) : null;
  const filename = isEs ? `${guide.id}_es.html` : `${guide.id}.html`;
  const canonical = `https://topmusiciangear.com/guides/${isEs ? guide.id + '_es' : guide.id}.html`;
  const alternateEn = `https://topmusiciangear.com/guides/${guide.id}.html`;
  const alternateEs = `https://topmusiciangear.com/guides/${guide.id}_es.html`;

  const _productScore = function(pid) {
    var p = products.find(function(pr) { return pr.id === pid; });
    var s = p ? parseFloat(guideScore(p, CURRENT_GUIDE_ID)) : NaN;
    if (isNaN(s)) s = p ? parseFloat(p.score) : NaN;
    return isNaN(s) ? -1 : s;
  };
  const _sectionScore = function(s) {
    var pids = (s && s.products) ? s.products : [];
    var best = -1;
    for (var i = 0; i < pids.length; i++) {
      var sc = _productScore(pids[i]);
      if (sc > best) best = sc;
    }
    return best;
  };
  // Keep intro/no-product/skipMedia/buying-guide sections in place; sort product-review sections by score desc.
  const orderedSections = (function() {
    var src = guide.sections || [];
    var out = new Array(src.length);
    var reviewIdx = [];
    var isIntroLike = function(s) {
      var h = String((s.heading || '') + ' ' + (s.heading_es || '')).toLowerCase();
      return /what to look for|how to choose|before you buy|buying guide|what to consider|things to consider|qu[eé] buscar|c[oó]mo elegir|antes de comprar|gu[ií]a de compra|qu[eé] considerar|aspectos a considerar/.test(h);
    };
    src.forEach(function(s, i) {
      var hasProducts = s && s.products && s.products.length > 0;
      var isReview = hasProducts && !s.skipMedia && !isIntroLike(s);
      if (isReview) reviewIdx.push(i); else out[i] = s;
    });
    var sortedReviews = reviewIdx.map(function(i) { return { i: i, s: src[i], score: _sectionScore(src[i]) }; })
      .sort(function(a, b) { return (b.score - a.score) || (a.i - b.i); })
      .map(function(x) { return x.s; });
    reviewIdx.forEach(function(i, k) { out[i] = sortedReviews[k]; });
    return out.filter(Boolean);
  })();
  const allProductIdsOrdered = [...new Set(orderedSections.flatMap(function(s) { return s.products || []; }))];
  const allProductIds = allProductIdsOrdered.slice().sort(function(a, b) {
    return (_productScore(b) - _productScore(a)) || (allProductIdsOrdered.indexOf(a) - allProductIdsOrdered.indexOf(b));
  });

  const renderedProducts = new Set();
  // Photo ownership: each product's photo belongs to its dedicated section -
  // the single-product section whose heading names it (first wins on ties).
  // Generic overviews never steal the photo from the dedicated one.
  const photoOwner = {};
  (function() {
    var byPid = {};
    orderedSections.forEach(function(s, si) {
      if (s.skipMedia) return;
      var prods = s.products || [];
      if (prods.length !== 1) return;
      var pid = prods[0];
      var head = normHead(((s.heading_es || '') + ' ' + (s.heading || '')));
      var pr = null;
      try { pr = products.find(function(x) { return x.id === pid; }); } catch (e) { pr = null; }
      var score = 0;
      if (pr) {
        var toks = prodTokens(pr);
        score = topicScore(head, toks);
      }
      (byPid[pid] = byPid[pid] || []).push({ si: si, score: score });
    });
    Object.keys(byPid).forEach(function(pid) {
      var c = byPid[pid].sort(function(a, b) { return (b.score - a.score) || (a.si - b.si); });
      photoOwner[pid] = c[0].si;
    });
  })();
  const sectionsHtml = orderedSections.map((s, si) => {
    const h = isEs && (s.heading_es || s.h_es || '') ? (s.heading_es || s.h_es || '') : (s.heading || s.h || '');
    const c = esText(isEs && s.content_es, s.content);
    const boldedC = boldFirstSentence(c);
    const sectionProducts = s.products ? s.products.map(pid => products.find(pr => pr.id === pid)).filter(Boolean) : [];
    let sectionChips = '', productImgs = '', splitSide = false;
    if (!s.skipMedia && s.splitProducts && sectionProducts.length > 1) {
      const blocks = sectionProducts.map(p => {
        if (renderedProducts.has(p.id)) return '';
        if ((p.id in photoOwner) && photoOwner[p.id] !== si) return '';
        renderedProducts.add(p.id);
        const t = isEs && p.title_es ? p.title_es : p.title;
        var prodVideo = p.video || null;
        var prodVideoHtml = '';
        if (prodVideo) {
          prodVideoHtml = '<div class="guide-video-thumb lb-video" data-yt="' + prodVideo + '" role="button" aria-label="Play video" tabindex="0">' +
            '<img src="https://i.ytimg.com/vi/' + prodVideo + '/maxresdefault.jpg" alt="' + t + '" class="guide-video-poster" loading="lazy" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + prodVideo + '/hqdefault.jpg\'">' +
            '<span class="guide-video-play"><svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.6)" stroke="#fff" stroke-width="1.3"/><path d="M9.5 7.2v9.6l8.2-4.8z" fill="#fff"/></svg></span>' +
          '</div>';
        } else {
          prodVideoHtml = '<div class="guide-video-thumb guide-video-placeholder" aria-hidden="true"></div>';
        }
        const gi = guideCutImg(p);
        return '<div class="guide-section-prod">' +
          '<div class="guide-section-prod-name">' + t + '</div>' +
          '<div class="guide-section-prod-imgs"><img src="' + gi.src + '" alt="' + t + '" class="guide-section-img lb-img' + (gi.cut ? ' guide-section-img--cutout' : '') + '" style="cursor:zoom-in">' + prodVideoHtml + '</div>' +
          '<div class="guide-section-buy">' + storeChips(p, isEs ? 'es' : 'en') + '</div>' +
        '</div>';
      }).filter(Boolean).join('');
      productImgs = blocks ? '<div class="guide-section-prods">' + blocks + '</div>' : '';
      splitSide = !!s.sideProducts && !!blocks;
    } else if (!s.skipMedia) {
      const firstProduct = sectionProducts.length ? sectionTopicProduct(s, sectionProducts) : null;
      const ownedElsewhere = firstProduct && (firstProduct.id in photoOwner) && photoOwner[firstProduct.id] !== si;
      const isFirstNew = firstProduct && !renderedProducts.has(firstProduct.id) && !ownedElsewhere;
      var quickFactsHtml = '';
      if (isFirstNew) {
        renderedProducts.add(firstProduct.id);
        sectionChips = '<div class="store-buttons guide-section-buy">' + storeChips(firstProduct, isEs ? 'es' : 'en') + '</div>';
        if (firstProduct.bestFor && firstProduct.facts && firstProduct.facts.length) {
          const _bf = (isEs ? firstProduct.bestFor.es : firstProduct.bestFor.en) || '';
          const _bfl = isEs ? 'Ideal para' : 'Best for';
          function _qfIcon(name, color) {
            if (name === 'star') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><polygon points="12,3 14.5,9.5 21,9.5 15.75,13.5 17.5,20.5 12,16 6.5,20.5 8.25,13.5 3,9.5 9.5,9.5"/></svg>';
            }
            if (name === 'layout') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="10" rx="2"/><line x1="12" y1="3" x2="12" y2="13"/></svg>';
            }
            if (name === 'format') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="10" rx="2"/><circle cx="12" cy="10" r="2.5"/></svg>';
            }
            if (name === 'wave' || name === 'sineWave') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><path d="M1 8 C 4 2, 7 2, 10 8 S 16 14, 19 8 S 22 2, 23 8"/></svg>';
            }
            if (name === 'gauge') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><path d="M3 14 A 9 9 0 0 1 21 14"/><line x1="12" y1="14" x2="17" y2="6" stroke-width="2"/></svg>';
            }
            if (name === 'freq') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><line x1="4" y1="14" x2="4" y2="8"/><line x1="12" y1="14" x2="12" y2="3"/><line x1="20" y1="14" x2="20" y2="6"/></svg>';
            }
            if (name === 'ruler') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><line x1="2" y1="8" x2="22" y2="8"/><line x1="2" y1="4" x2="2" y2="12"/><line x1="22" y1="4" x2="22" y2="12"/><line x1="8" y1="5" x2="8" y2="11"/><line x1="16" y1="5" x2="16" y2="11"/></svg>';
            }
            if (name === 'wood') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><path d="M3 13 C 3 6, 10 2, 21 2 C 21 11, 13 14, 3 13 Z"/><path d="M5 12 L 15 4"/></svg>';
            }
            if (name === 'layers') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><path d="M12 2 L 21 6 L 12 10 L 3 6 Z"/><path d="M3 10 L 12 14 L 21 10"/></svg>';
            }
            if (name === 'weight') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><line x1="8" y1="8" x2="16" y2="8"/><rect x="4" y="4" width="3.2" height="8" rx="1"/><rect x="16.8" y="4" width="3.2" height="8" rx="1"/><line x1="1.5" y1="6" x2="1.5" y2="10"/><line x1="22.5" y1="6" x2="22.5" y2="10"/></svg>';
            }
            if (name === 'strings') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><line x1="5" y1="2" x2="5" y2="14"/><line x1="9" y1="3.5" x2="9" y2="12.5"/><line x1="14" y1="2" x2="14" y2="14"/><line x1="18" y1="3.5" x2="18" y2="12.5"/></svg>';
            }
            if (name === 'lock') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="6" y="7" width="12" height="8" rx="2"/><path d="M9 7 V 5 a 3 3 0 0 1 6 0 V 7"/></svg>';
            }
            if (name === 'chip') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="7" y="4" width="10" height="8" rx="1.5"/><line x1="10" y1="1.5" x2="10" y2="4"/><line x1="14" y1="1.5" x2="14" y2="4"/><line x1="10" y1="12" x2="10" y2="14.5"/><line x1="14" y1="12" x2="14" y2="14.5"/></svg>';
            }
            if (name === 'cone') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><path d="M3 8 L 19 3.5"/><path d="M3 8 L 19 12.5"/><path d="M19 3.5 A 9 9 0 0 1 19 12.5"/></svg>';
            }
            if (name === 'speaker') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="6.4"/><circle cx="12" cy="8" r="2"/></svg>';
            }
            if (name === 'signal') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><line x1="12" y1="14" x2="12" y2="11.5"/><path d="M9 9 A 5 5 0 0 1 15 9"/><path d="M5.8 5.5 A 9.4 9.4 0 0 1 18.2 5.5"/></svg>';
            }
            if (name === 'battery') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="4" width="15.5" height="8" rx="1.5"/><line x1="20.5" y1="6.5" x2="20.5" y2="9.5"/><line x1="6.5" y1="6" x2="6.5" y2="10"/><line x1="10.5" y1="6" x2="10.5" y2="10"/></svg>';
            }
            if (name === 'piano') {
              return '<svg viewBox="0 0 24 16" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="20" height="8" rx="1"/><line x1="5" y1="6" x2="5" y2="14"/><line x1="10" y1="6" x2="10" y2="14"/><line x1="15" y1="6" x2="15" y2="14"/><line x1="20" y1="6" x2="20" y2="14"/><rect x="6.5" y="3" width="2" height="5" rx="0.5"/><rect x="11.5" y="3" width="2" height="5" rx="0.5"/><rect x="16.5" y="3" width="2" height="5" rx="0.5"/></svg>';
            }
            // Fallback a Font Awesome para nombres no mapeados
            return icon(name, 'fa-solid');
          }
          const _cardBase = 'background:#22252c;border-radius:8px;padding:4px 6px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:2px;overflow:hidden;';
          quickFactsHtml = '<div class="guide-section-quickfacts">' +
            '<div class="qf-card qf-bestfor" style="text-align:center">' +
              '<div class="qf-label">' + _bfl + '</div>' +
              '<div class="qf-value">' + _bf + '</div>' +
            '</div>' +
            firstProduct.facts.filter(function (f) {
              const en = (f.label && f.label.en || '').trim().toLowerCase();
              const es = (f.label && f.label.es || '').trim().toLowerCase();
              return !(en === 'ideal for' || es === 'ideal para');
            }).map(function (f) {
              const lbl = isEs ? (f.label && f.label.es) : (f.label && f.label.en);
              const val = (typeof f.value === 'object' && f.value) ? (isEs ? (f.value.es || f.value.en) : (f.value.en || f.value.es)) : (isEs && typeof f.value === 'string' ? qfValueEs(f.value) : (f.value || ''));
              const col = '#4ade80';
              return '<div class="qf-card qf-fact">' +
                '<span class="qf-icon" style="color:' + col + '">' + _qfIcon(f.icon, col) + '</span>' +
                '<div class="qf-text">' +
                  '<div class="qf-value">' + val + '</div>' +
                  '<div class="qf-label">' + (lbl || '') + '</div>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>';
        }
      }
      var sectionVideo = s.video || (firstProduct && firstProduct.video) || null;
      if (isFirstNew && sectionVideo) {
        const vt = isEs && firstProduct.title_es ? firstProduct.title_es : firstProduct.title;
        const gifp = guideCutImg(firstProduct);
        const psrc = gifp.src;
        productImgs = '<div class="guide-section-imgs">' +
          '<div style="position:relative;display:inline-block">' +
            '<img src="' + psrc + '" alt="' + (isEs && firstProduct.title_es ? firstProduct.title_es : firstProduct.title) + '" class="guide-section-img lb-img' + (gifp.cut ? ' guide-section-img--cutout' : '') + '" style="cursor:zoom-in">' +
            scoreBadge(firstProduct, isEs ? 'es' : 'en') +
          '</div>' +
          quickFactsHtml +
          sectionChips +
          '<div class="guide-video-thumb lb-video" data-yt="' + sectionVideo + '" role="button" aria-label="Play video" tabindex="0">' +
            '<img src="https://i.ytimg.com/vi/' + sectionVideo + '/maxresdefault.jpg" alt="' + vt + '" class="guide-video-poster" loading="lazy" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + sectionVideo + '/hqdefault.jpg\'">' +
            '<span class="guide-video-play"><svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.6)" stroke="#fff" stroke-width="1.3"/><path d="M9.5 7.2v9.6l8.2-4.8z" fill="#fff"/></svg></span>' +
          '</div>' +
        '</div>';
      } else if (isFirstNew) {
        const gis = guideCutImg(firstProduct);
        productImgs = '<div class="guide-section-imgs">' +
          '<div style="position:relative;display:inline-block">' +
            '<img src="' + gis.src + '" alt="' + (isEs && firstProduct.title_es ? firstProduct.title_es : firstProduct.title) + '" class="guide-section-img lb-img' + (gis.cut ? ' guide-section-img--cutout' : '') + '" style="cursor:zoom-in">' +
            scoreBadge(firstProduct, isEs ? 'es' : 'en') +
          '</div>' +
          quickFactsHtml +
          sectionChips +
          '<div class="guide-video-thumb guide-video-placeholder" aria-hidden="true"></div>' +
        '</div>';
      }
    }
    const mediaBuy = (productImgs)
      ? '<div class="guide-section-mediabuy" style="margin-top:1rem">' + productImgs + '</div>'
      : productImgs + sectionChips;
    const bodyHtml = boldedC + mediaBuy;
    const _secPid = (sectionProducts.length === 1) ? (' data-pid="' + sectionProducts[0].id + '"') : '';
    return `<div class="guide-section${splitSide ? ' guide-section-wide' : ''}"${_secPid ? ' data-pid="' + sectionProducts[0].id + '"' : ''}>
      ${h ? '<h2 class="guide-section-heading" id="sec-' + (si + 1) + '"' + _secPid + '>' + h + '</h2>' : ''}
      <div class="guide-section-content">${bodyHtml}</div>
    </div>`;
  }).join('');

  const productCards = allProductIds.map(pid => {
    const p = products.find(pr => pr.id === pid);
    return p ? productCard(p, lang) : '';
  }).join('');

  
const tocHtml = '';

  const authorBoxHtml = `<div class="guide-author-box">
    <div class="guide-author-box-body">
      <span class="guide-author-box-name">${isEs ? 'Por Daniel Carnago · ' + fmtMonthYear(guideDates(guide, idx).modified, true) : 'By Daniel Carnago · ' + fmtMonthYear(guideDates(guide, idx).modified, false)}</span>
      <p class="guide-author-box-bio">${isEs ? 'Músico de sesión y de escenarios con más de 20 años de trayectoria internacional. Gran parte del equipo que recomiendo lo he probado yo mismo en giras, producciones profesionales y en mi propio estudio.' : 'Session and stage musician with 20+ years of an international career. A great deal of the gear I recommend here I have used myself, on tours, in professional productions and in my own studio.'}</p>
    </div>
  </div>`;

  var dPub = guideDates(guide, idx).published, dMod = guideDates(guide, idx).modified;
  var d = guideDesc(guide, intro, isEs).replace(/"/g, '&quot;');
  var escapedTitleTag = titleTag.replace(/"/g, '&quot;');
  var escapedTitle = title.replace(/"/g, '&quot;');
  var ogMeta = `  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapedTitleTag} | TopMusicianGear">
  <meta property="og:description" content="${d}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${fullImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="TopMusicianGear">
  <meta property="og:locale" content="${isEs ? 'es_ES' : 'en_US'}">
  <meta property="og:locale:alternate" content="${isEs ? 'en_US' : 'es_ES'}">
  <meta property="article:published_time" content="${dPub}">
  <meta property="article:modified_time" content="${dMod}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapedTitleTag}">
  <meta name="twitter:description" content="${d}">
  <meta name="twitter:image" content="${fullImage}">
  <meta name="twitter:site" content="@Cuban3Beats">
  <meta name="twitter:creator" content="@Cuban3Beats">`;

  // JSON-LD
  const ldArticle = {
    "@context": "https://schema.org", "@type": "Article",
    "headline": title,
    "description": guideDesc(guide, intro, isEs),
    "author": { "@type": "Person", "name": "Daniel Carnago", "givenName": "Daniel", "familyName": "Carnago", "alternateName": "Cuban3Beats", "jobTitle": isEs ? "Músico profesional e ingeniero de audio" : "Professional Musician & Audio Engineer", "url": "https://topmusiciangear.com/about.html", "sameAs": ["https://www.youtube.com/@Cuban3Beats","https://open.spotify.com/artist/3HMtcts1AYCzkI4pBQKRzX","https://www.tiktok.com/@cuban3beats","https://www.facebook.com/Cuban3Beats/","https://www.instagram.com/cuban3beats","https://x.com/Cuban3Beats"], "knowsAbout": isEs ? ["Ingeniería de audio","Producción musical","Sonido en vivo","Grabación en estudio","Equipo musical"] : ["Audio Engineering","Music Production","Live Sound","Studio Recording","Music Gear"] },
    "publisher": { "@type": "Organization", "name": "TopMusicianGear", "url": "https://topmusiciangear.com", "logo": { "@type": "ImageObject", "url": "https://topmusiciangear.com/img/favicon.png" } },
    "brand": { "@type": "Brand", "name": "TopMusicianGear", "url": "https://topmusiciangear.com", "logo": { "@type": "ImageObject", "url": "https://topmusiciangear.com/img/favicon.png" } },
    "writer": { "@type": "Person", "name": "Daniel Carnago", "url": "https://topmusiciangear.com/about.html" },
    "image": { "@type": "ImageObject", "url": fullImage, "width": 1200, "height": 630 },
    "thumbnailUrl": fullImage,
    "datePublished": guideDates(guide, idx).published, "dateModified": guideDates(guide, idx).modified,
    "mainEntityOfPage": { "@type": "WebPage", "@id": canonical },
    "speakable": { "@type": "SpeakableSpecification", "cssSelector": [".guide-detail-intro", ".verdict-label"] },
    "about": { "@type": "Thing", "name": isEs ? (TMG_ABOUT_ES[guide.aboutName] || guide.aboutName) : (guide.aboutName || "Music Gear") },
    "inLanguage": lang
  };

  const items = [];
  const productSchemas = [];
  // Google marca como invalido el Product sin offers, review ni aggregateRating:
  // solo entran en el JSON-LD los que tengan al menos uno de los tres.
  const qualifiedIds = allProductIds.filter(function(pid) {
    const pp = products.find(function(pr) { return pr.id === pid; });
    if (!pp) return false;
    if (tmgOffers(pp, 'https://topmusiciangear.com/guides/' + guide.id + '.html')) return true;
    if (reviewStats(pid)) return true;
    if (reviews.some(function(r) { return r.productId === pid; })) return true;
    return false;
  });
  qualifiedIds.forEach((pid, idx) => {
    const p = products.find(pr => pr.id === pid);
    if (p) {
      const generatedSku = "TMG-" + (p.category || "gear").toUpperCase() + "-" + String(p.id).padStart(3, "0");
      const title = isEs && p.title_es ? p.title_es : p.title;
      var pc = null;
      if (guide.verdictProsCons) {
        pc = guide.verdictProsCons.find(function(v) { return (isEs && v.name_es ? v.name_es : v.name) === title; });
      }
      var pn = pc ? (isEs && pc.pros_es ? pc.pros_es : pc.pros) : undefined;
      if (pc && pc.name === "Arturia DrumBrute Impact" && isEs) console.log("DEBUG pn:", pn ? pn[3] : "none");
      var cn = pc ? (isEs && pc.cons_es ? pc.cons_es : pc.cons) : undefined;
      var agg = (function(){ var st = reviewStats(p.id); return st ? { "@type": "AggregateRating", "ratingValue": st.ratingValue, "reviewCount": st.reviewCount, "bestRating": 5, "worstRating": 1 } : null; })();
      var reviewEnts = reviews.filter(function(r) { return r.productId === p.id; }).map(function(r) {
        var rvBody = isEs ? (r.text_es || r.text) : (r.text_en || r.text);
        return { "@type": "Review", "author": { "@type": "Person", "name": r.author }, "datePublished": r.date, "reviewBody": rvBody, "reviewRating": { "@type": "Rating", "ratingValue": r.rating, "bestRating": 5 } };
      });
      var listItem = {
        "@type": "ListItem", "position": idx + 1,
        "item": {
          "@type": "Product",
          "name": title,
          "brand": { "@type": "Brand", "name": p.brand || "" },
          "mpn": p.mpn || generatedSku,
          "sku": generatedSku,
          "description": trunc(isEs && p.desc_es ? p.desc_es : p.desc, 155),
          "image": (p.img||"").startsWith('http') ? p.img : `https://topmusiciangear.com/${p.img}`,
          "positiveNotes": pn,
          "negativeNotes": cn
        }
      };
      var _off = tmgOffers(p, 'https://topmusiciangear.com/guides/' + guide.id + '.html');
      if (_off) listItem.item.offers = _off;
      if (agg) listItem.item.aggregateRating = agg;
      if (reviewEnts.length) listItem.item.review = reviewEnts;
      items.push(listItem);
      var pSchema = {
        "@type": "Product",
        "name": title,
        "brand": { "@type": "Brand", "name": p.brand || "" },
        "image": (p.img||"").startsWith('http') ? p.img : `https://topmusiciangear.com/${p.img}`,
        "positiveNotes": pn,
        "negativeNotes": cn
      };
      var _off2 = tmgOffers(p, 'https://topmusiciangear.com/guides/' + guide.id + '.html');
      if (_off2) pSchema.offers = _off2;
      if (agg) pSchema.aggregateRating = agg;
      if (reviewEnts.length) pSchema.review = reviewEnts;
      productSchemas.push(pSchema);
    }
  });

  function guideFaqs(guide) {
    if (guide.faq && guide.faq.length) return guide.faq;
    if (guide.featuredSnippet && guide.featuredSnippet.faq_q1_en) {
      return [1,2,3,4,5,6,7,8,9].map(function(i) {
        return { q: guide.featuredSnippet['faq_q' + i + '_en'], q_es: guide.featuredSnippet['faq_q' + i + '_es'], a: guide.featuredSnippet['faq_a' + i + '_en'], a_es: guide.featuredSnippet['faq_a' + i + '_es'] };
      }).filter(function(f) { return f.q; });
    }
    if (guide.faq_q1) {
      return [1,2,3,4,5,6,7,8,9].map(function(i) {
        return { q: guide['faq_q' + i], q_es: guide['faq_q' + i + '_es'], a: guide['faq_a' + i], a_es: guide['faq_a' + i + '_es'] };
      }).filter(function(f) { return f.q; });
    }
    return faqBase[guide.category] || faqBase.interfaces;
  }
  function genFaq(g, es) {
    var faqs = guideFaqs(g);
    return { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faqs.map(function(f) {
      return { "@type": "Question", "name": es && f.q_es ? f.q_es : f.q, "acceptedAnswer": { "@type": "Answer", "text": es && f.a_es ? f.a_es : f.a } };
    })};
  }
  return ko`<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0d0d0d">
  <meta name="linkapprove-verification" content="14582b50-fbf9-4c22-a4a8-ca4923fc8060">
  
  <link rel="preload" as="font" href="/fonts/Inter.woff2" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yellowtail&family=Quicksand:wght@700&family=Poppins:ital,wght@1,800&family=Open+Sans+Condensed:wght@700&family=Kaushan+Script&display=block">
  <style>@media(hover:hover){.shop-btn-primary:hover{transform:scale(1.05)}.shop-btn-more:hover{transform:scale(1.05)}.shop-btn-review:hover{transform:scale(1.05);box-shadow:0 4px 16px rgba(0,0,0,.5)}.shop-more-list a:hover{transform:scale(1.05);background:#34383d;box-shadow:0 4px 16px rgba(0,0,0,.5)}.shop-more-list .shop-wm{transition:color .18s ease}.shop-more-list a:hover .shop-wm{color:#FFB300}}</style><style>.guide-section-quickfacts{flex:0 0 160px;width:160px;height:160px;min-width:0;background:#22252c;border-radius:8px;padding:6px 8px;box-sizing:border-box;display:grid;grid-template-rows:repeat(4,1fr);gap:4px;overflow:hidden;align-self:stretch}.qf-card{background:#22252c;border-radius:8px;padding:5px 8px;box-sizing:border-box;overflow:hidden;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}.qf-fact{flex-direction:row;align-items:center;gap:6px;padding:3px 8px}.qf-label{font-size:9px;color:#4d8dff;letter-spacing:.04em;text-transform:uppercase;font-weight:600;line-height:1.1}.qf-value{font-size:11px;font-weight:600;color:#fff;line-height:1.1}.qf-text{display:flex;flex-direction:column;gap:0;min-width:0}.qf-icon{width:16px;height:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center}@media(max-width:900px){.guide-section-quickfacts{flex:0 0 120px;width:120px;height:120px;padding:4px 6px;gap:3px}.qf-card{padding:3px 6px;gap:1px}.qf-label{font-size:8px}.qf-value{font-size:10px}.qf-fact{padding:2px 6px;gap:4px}.qf-icon{width:14px;height:14px}@media(max-width:900px){.guide-section-mediabuy .guide-section-img,.guide-section-mediabuy .guide-video-thumb{width:120px;height:120px;flex:none}}@media(min-width:901px){.guide-section-mediabuy .guide-section-img,.guide-section-mediabuy .guide-video-thumb{width:160px;height:160px;flex:none}}}</style><style>.guide-section-quickfacts{flex:0 0 120px;width:120px;height:120px;min-width:0;background:#22252c;border-radius:8px;padding:4px 6px;box-sizing:border-box;display:grid;grid-template-rows:repeat(4,1fr);gap:3px;overflow:hidden;align-self:stretch}@media(min-width:901px){.guide-section-quickfacts{flex:0 0 160px;width:160px;height:160px;padding:6px 8px;gap:4px}}@media(max-width:900px){.guide-section-mediabuy .guide-section-img,.guide-section-mediabuy .guide-video-thumb{width:120px;height:120px}}</style></style><style>.gpq{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:stretch;margin:0 0 12px}.gpq-photo{background:#fff;border-radius:8px;padding:8px;display:flex;align-items:center;justify-content:center;position:relative;min-height:150px;overflow:hidden}.gpq-photo img{max-width:100%;max-height:100%;object-fit:contain}.gpq-photo .score-badge{position:absolute;top:6px;left:6px}.gpq-facts{display:flex;flex-direction:column;gap:7px}.gpq-bestfor{background:#22252c;border-radius:8px;padding:8px 10px}.gpq-bestfor-label{font-size:11px;color:#4d8dff;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px}.gpq-bestfor-value{font-size:13px;font-weight:500;color:#fff;line-height:1.3}.gpq-fact{background:#22252c;border-radius:8px;padding:7px 10px;display:flex;flex-direction:row;gap:8px;align-items:center}.gpq-fact-icon{width:18px;height:18px;flex-shrink:0;display:flex;align-items:center;justify-content:center}.gpq-fact-icon svg{width:18px;height:18px}.gpq-fact-body{display:flex;flex-direction:column;gap:1px;min-width:0}.gpq-fact-value{font-size:13px;font-weight:500;color:#fff;line-height:1.2}.gpq-fact-label{font-size:11px;color:#9aa0ab;line-height:1.2}.gpq-fact--good .gpq-fact-icon{color:#4ade80}.gpq-fact--tradeoff .gpq-fact-icon{color:#f5a524}.gpq-cta{grid-column:1/-1;display:flex;flex-direction:column;gap:8px;margin-top:4px}.gpq-cta .shop-btn-primary{min-height:48px;border-radius:10px}.gpq-cta .shop-btn-more{min-height:44px;border-radius:10px}@media(min-width:768px){.gpq{grid-template-columns:200px 1fr 280px}.gpq-cta{grid-column:3;grid-row:1;margin-top:0}.gpq-photo{min-height:0}}.guide-products-cards .guide-product-card--quickfacts{grid-column:1/-1}.guide-product-card--quickfacts{margin-bottom:12px}</style>
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <title>${titleTag}</title>
  <meta name="description" content="${guideDesc(guide, intro, isEs).replace(/"/g, '&quot;')}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="x-default" href="${alternateEn}">
  <link rel="alternate" hreflang="en" href="${alternateEn}">
  <link rel="alternate" hreflang="es" href="${alternateEs}">
${ogMeta}
  <style>${criticalCss()}</style><script>/*tmgLangScrollEarly*/(function(){try{var y=parseInt(sessionStorage.getItem('tmgLangScroll')||'-1',10);if(y>=0){document.documentElement.style.visibility='hidden';history.scrollRestoration='manual';}}catch(e){}})();</script>
  <link rel="preload" as="style" href="/css/style.min.css?v=${cacheVerCss}" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="/css/style.min.css?v=${cacheVerCss}"></noscript>
  <link rel="stylesheet" href="/css/overrides.css?v=${OVERRIDES_VERSION}">
  <style id="hf-overrides">
.mobile-social{padding:48px 16px 0!important}
main:has(.mobile-social)+footer{padding-top:48px!important}
footer{padding-top:64px!important}
@media(max-width:768px){.mobile-social{padding:36px 16px 0!important}.audio-mini-mobile{padding-bottom:12px!important}html,body{touch-action:manipulation!important}.nav-dd-mobile{display:none!important}}
.guide-back-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;width:100%;box-sizing:border-box}
.guide-search-wrap{flex:0 0 auto;min-width:120px;max-width:200px;margin-left:auto;position:relative}
.guide-search-input{width:100%;padding:6px 10px 6px 28px;font-size:13px;color:var(--text);background:var(--bg-card);border:1px solid var(--border);border-radius:20px;outline:none;font-family:inherit;box-sizing:border-box}
.guide-search-input:focus{border-color:var(--accent)}
.guide-search-icon{position:absolute;left:8px;top:50%;transform:translateY(-50%);color:var(--text-muted);pointer-events:none}
.guide-search-hit{background:var(--accent);color:#fff;border-radius:2px;padding:0 2px;outline:2px solid #fff}
.guide-search-hit--active{background:var(--accent);outline:2px solid #fff}
.header-right{position:relative!important}
header{position:sticky!important;top:0!important;transform:none!important}
.top-search-actions{display:flex;gap:6px;margin-top:6px;justify-content:flex-end}
.top-search-btn{background:none;border:1px solid var(--border);color:#fff;cursor:pointer;padding:4px 8px;font-size:14px;border-radius:4px;line-height:1}
.top-search-btn:hover{color:var(--accent);border-color:var(--accent)}
.top-search-toggle{background:none!important;border:none!important;color:#fff!important;cursor:pointer;padding:4px 6px;font-size:22px;line-height:1}.top-search-toggle:hover{color:var(--accent)}.top-search-drop{position:fixed;top:70px;right:16px;margin-top:0;background:var(--bg-card);border:1px solid var(--accent);border-radius:8px;padding:8px;min-width:260px;box-shadow:0 8px 24px rgba(0,0,0,.4);z-index:9999}.top-search-drop[hidden]{display:none}.top-search-input-wrap{position:relative}.top-search-input{width:100%;padding:8px 12px 8px 34px;font-size:13px;color:var(--text);background:var(--bg-secondary);border:none!important;border-radius:6px;outline:none!important;box-shadow:none;box-sizing:border-box}.top-search-go{position:absolute;left:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:#fff!important;cursor:pointer;padding:2px 4px;font-size:14px;line-height:1}.top-search-go:hover{color:var(--accent)}.top-search-input::placeholder{color:#fff;opacity:1}.top-search-results{max-height:300px;overflow-y:auto;margin-top:0}.top-search-item{display:block;padding:8px 10px;font-size:13px;color:var(--text);text-decoration:none;border-radius:4px}.top-search-item:hover{background:var(--bg-card-hover);color:var(--accent)}
  </style>
  <link rel="icon" type="image/svg+xml" sizes="48x48" href="/img/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon.png?v=2">
  <link rel="apple-touch-icon" href="/img/favicon.png?v=2">
  ${jsonLdScript(ldArticle)}
  ${items.length ? jsonLdScript({ "@context": "https://schema.org", "@type": "ItemList", "itemListElement": items }) : ''}
  ${productSchemas.length ? jsonLdScript({ "@context": "https://schema.org", "@graph": productSchemas }) : ''}
  ${jsonLdScript({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": isEs ? "Inicio" : "Home", "item": "https://topmusiciangear.com/" },
    { "@type": "ListItem", "position": 2, "name": tmgCatCrumb(guide.category, isEs).name, "item": "https://topmusiciangear.com" + tmgCatCrumb(guide.category, isEs).url },
    { "@type": "ListItem", "position": 3, "name": title, "item": canonical } ]})}
  ${jsonLdScript(genFaq(guide, isEs))}
  ${guide.steps && guide.steps.length ? jsonLdScript({ "@context": "https://schema.org", "@type": "HowTo", "name": title, "description": guideDesc(guide, intro, isEs), "step": guide.steps.map(function(s, i) { return { "@type": "HowToStep", "position": i + 1, "name": isEs && s.name_es ? s.name_es : s.name, "text": isEs && s.text_es ? s.text_es : s.text, "url": s.url || canonical }; }) }) : ''}
  ${jsonLdScript({ "@context": "https://schema.org", "@type": "Person", "name": "Daniel Carnago", "givenName": "Daniel", "familyName": "Carnago", "alternateName": "Cuban3Beats", "jobTitle": isEs ? "Músico profesional e ingeniero de audio" : "Professional Musician & Audio Engineer", "description": isEs ? "Músico profesional con más de 20 años de experiencia en escenarios de todo el mundo, de Glastonbury a Broadway y Abbey Road." : "Touring musician with 20+ years of experience on world stages including Glastonbury, Broadway, and Abbey Road.", "url": "https://topmusiciangear.com/about.html", "sameAs": ["https://www.youtube.com/@Cuban3Beats","https://open.spotify.com/artist/3HMtcts1AYCzkI4pBQKRzX","https://www.tiktok.com/@cuban3beats","https://www.facebook.com/Cuban3Beats/","https://www.instagram.com/cuban3beats","https://x.com/Cuban3Beats"], "knowsAbout": isEs ? ["Ingeniería de audio","Producción musical","Sonido en vivo","Grabación en estudio","Equipo musical"] : ["Audio Engineering","Music Production","Live Sound","Studio Recording","Music Gear"] })}
<script>(function(){try{var a=localStorage.getItem('tmg_v');var u='https://api.github.com/repos/topmusiciangear/topmusiciangear.github.io/contents/version.txt?ref=main&v='+Date.now();function gv(){return fetch(u,{headers:{Accept:'application/vnd.github.v3.raw'}}).then(function(r){if(r.ok)return r;return fetch('/version.txt?t='+Date.now())})}gv().then(function(r){return r.text()}).then(function(b){b=b.trim();if(a===b)return;localStorage.setItem('tmg_v',b)})}catch(e){}})();</script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{'analytics_storage':'denied','ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','functionality_storage':'granted','security_storage':'granted'});gtag('js',new Date());gtag('config','G-0752B4SE9L',{anonymize_ip:true})</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-0752B4SE9L"></script>
</head>
<body style="margin:0;padding:0;">
  <a href="#mainContent" class="skip-link">${isEs ? 'Saltar al contenido principal' : 'Skip to main content'}</a>
  <div class="bg-hero"></div>

  <header style="margin-top:0;padding-top:0;">
    <div class="header-inner">
      <div class="header-left">
        <a href="${isEs ? '/es/' : '/'}" class="logo">
          <span class="logo-icon"><img src="/img/favicon.png?v=2" alt="TMG" style="width:36px;height:36px;border-radius:8px"></span>
          <div class="logo-text">
            <span>Top</span>MusicianGear
          </div>
        </a>
        <nav aria-label="${isEs ? 'Navegación principal' : 'Main navigation'}">
          <a href="${isEs ? '/es/#guides' : '/#guides'}" class="nav-link">${isEs ? 'Guías' : 'Guides'}</a>
          <a href="${isEs ? '/deals_es.html' : '/deals.html'}" class="nav-link">${isEs ? 'Ofertas' : 'Deals'}</a>
          ${navDropdown(isEs)}
        </nav>
      </div>
            <div class="header-badge"><div class="hero-badge"><svg data-fa="circle-check" class="icon fa-solid fa-circle-check" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"/></svg> <span>${isEs ? 'Con la confianza de músicos de todo el mundo' : 'Trusted by musicians worldwide'}</span></div></div>
      <div class="header-right">
                <div class="nav-dd nav-dd-mobile">
          ${navDropdown(isEs)}
        </div>
        <button type="button" id="topSearchToggle" class="top-search-toggle" aria-label="Search" title="Search"><svg viewBox="0 0 512 512" width="16" height="16" fill="currentColor"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg></button>
        <div id="topSearchDrop" class="top-search-drop" hidden>
          <div class="top-search-input-wrap">
            <input type="search" id="topSearchInput" class="top-search-input" placeholder="${isEs ? 'Buscar...' : 'Search...'}" autocomplete="off">
            <button type="button" id="topSearchGo" class="top-search-go" aria-label="${isEs ? 'Buscar' : 'Search'}"><svg viewBox="0 0 512 512" width="14" height="14" fill="currentColor"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg></button>
          </div>
          <div id="topSearchResults" class="top-search-results"></div>
        </div>
        <div class="lang-switcher">
          <button class="lang-btn ${isEs ? '' : 'active'}" title="English" onclick="try{sessionStorage.setItem('tmgLangScroll',String(window.scrollY))}catch(e){};location.href='${isEs ? `/guides/${guide.id}.html` : '#'}'"><img class="lang-flag" src="../img/flag-en.svg" alt="EN" width="20" height="15"></button>
          <button class="lang-btn ${isEs ? 'active' : ''}" title="Español" onclick="try{sessionStorage.setItem('tmgLangScroll',String(window.scrollY))}catch(e){};location.href='${isEs ? '#' : `/guides/${guide.id}_es.html`}'"><img class="lang-flag" src="../img/flag-es.svg" alt="ES" width="20" height="15"></button>
        </div>
        <button class="hamburger" id="hamburger" aria-label="${isEs ? 'Menú' : 'Menu'}" onclick="document.getElementById('mobileNav').classList.toggle('open')">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>

  <div class="mobile-nav" id="mobileNav">
    <a class="nav-link" href="${isEs ? '/es/#guides' : '/#guides'}">${isEs ? 'Guías' : 'Guides'}</a>
    ${navDropdown(isEs)}
  </div>

  <main id="mainContent">

    <div class="guide-detail">
      <nav class="guide-breadcrumb" aria-label="Breadcrumb">
        <a href="${isEs ? '/es/' : '/'}">${isEs ? 'Inicio' : 'Home'}</a> / <a href="${tmgCatCrumb(guide.category, isEs).url}">${tmgCatCrumb(guide.category, isEs).name}</a> / <span>${title}</span>
      </nav>
      <div class="guide-back-row">
        <a href="${tmgCatCrumb(guide.category, isEs).url}" class="guide-back-btn">${icon('arrow-left', 'fa-solid')} ${isEs ? 'Volver a guías' : 'Back to Guides'}</a>
      </div>
      <div class="guide-detail-header">
        <h1 class="guide-detail-title">${title}</h1>
      </div>
      <div class="guide-detail-img${heroCut ? ' guide-detail-img--cutout' : ''}"><img src="${heroCut ? '../' + heroCut : fullImage}" alt="${title}" class="lb-img" style="cursor:zoom-in"></div>
      <div class="guide-detail-intro"><p>${introWithoutTable}</p></div>
      ${authorBoxHtml}
      ${introTable}
      ${guide.verdict ? `<div class="guide-verdict">
        <div class="verdict-label">${isEs ? 'Veredicto' : 'Verdict'}</div>
        <div class="verdict-text">${verdictHighlighted}</div>
        ${guide.verdictProsCons ? (function(){ var _normN=function(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}; var _vpcScore=function(vp){ var sa=_productScore((vp.productId||vp.id)); if(sa>=0) return sa; var vn=_normN(vp.name), ve=_normN(vp.name_es); var best=null; for(var i=0;i<products.length;i++){ var pr=products[i]; var pt=_normN(pr.title), pe=_normN(pr.title_es); var m=(vn&& (pt===vn||pe===vn||pt.indexOf(vn)===0||vn.indexOf(pt)===0||vn.indexOf(pt)>=0||pt.indexOf(vn)>=0)) || (ve&& (pt===ve||pe===ve||pt.indexOf(ve)===0||ve.indexOf(pt)===0||ve.indexOf(pt)>=0||pt.indexOf(ve)>=0)); if(m){ var sc=parseFloat(guideScore(pr, CURRENT_GUIDE_ID)); if(isNaN(sc)) sc=parseFloat(pr.score); if(!isNaN(sc) && (best==null||sc>best)) best=sc; } } return best!=null?best:-1; }; var vpc=guide.verdictProsCons.slice().map(function(p,idx){return {p:p,idx:idx,sc:_vpcScore(p)};}).sort(function(a,b){ return (b.sc-a.sc)||(a.idx-b.idx); }).map(function(x){return x.p;}); return '<div class="guide-verdict-grid">' + vpc.map(function(p){ var n=isEs&&p.name_es?p.name_es:p.name; var ps=isEs&&p.pros_es?p.pros_es:p.pros; var cs=isEs&&p.cons_es?p.cons_es:p.cons; return '<div class="verdict-col"><div class="verdict-product-name">'+n+'</div>'+(guide.verdictSideBySide ? '<div class="verdict-pros-cons">' : '')+'<div class="verdict-list-group"><span class="verdict-list-label pros">Pros</span><ul class="verdict-pros-list">'+ps.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul></div><div class="verdict-list-group"><span class="verdict-list-label cons">'+(isEs?'Contras':'Cons')+'</span><ul class="verdict-cons-list">'+cs.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul></div>'+(guide.verdictSideBySide ? '</div>' : '')+'</div>' }).join('') + '</div>'; })() : ''}
      </div>` : ''}
      ${guide.comparison ? (function(){ var comp = guide.comparison; var oldSchema = Array.isArray(comp.headers); var headers = oldSchema ? comp.headers : []; var valKeys = oldSchema ? ['val','val2','val3','val4','val5','val6'] : ['val1','val2','val3','val4','val5','val6']; if(!oldSchema){ var fs = guide.featuredSnippet || {}; if(fs.name1_en && fs.name2_en){ headers = [isEs ? (fs.name1_es || fs.name1_en) : fs.name1_en, isEs ? (fs.name2_es || fs.name2_en) : fs.name2_en]; } else if((guide.verdictProsCons||[]).length === 2){ headers = guide.verdictProsCons.map(function(p){ return isEs && p.name_es ? p.name_es : p.name; }); } } if(headers && headers.length > 0){ valKeys = valKeys.slice(0, headers.length); } var colMin = 0; headers.forEach(function(h){ if(String(h).length>colMin) colMin=String(h).length; }); colMin += 2; var thHtml = headers.map(function(h,i){ var hn = h; if(oldSchema && isEs && comp['header'+(i+1)+'_es']) hn = comp['header'+(i+1)+'_es']; return '<th>'+hn+'</th>'; }).join(''); var trs = comp.rows.filter(function(r){ var l=(r.label||'').trim().toLowerCase(); if(l==='rating') return false; return true; }).map(function(r){ var tds = '<td class="label">'+(isEs?r.label_es:r.label)+'</td>'; valKeys.forEach(function(k){ var esK = k+'_es'; var v = isEs && r[esK] ? r[esK] : r[k]; tds += '<td class="val">'+(v||'')+'</td>'; }); return '<tr>'+tds+'</tr>'; }).join(''); /* GUARD: detectar filas de comparison con valores cruzados (peso<->voces, etc.) */
(function(){
  var badRows = [];
  comp.rows.forEach(function(r, idx){
    var label = (r.label||'').toLowerCase();
    var vals = [r.val1, r.val2, r.val1_es, r.val2_es].filter(Boolean).join(' ');
    // Peso debe contener kg o g, NUNCA numeros de voces sin unidad
    if(label === 'weight' || label === 'peso'){
      if(!/kg|g\b|lb/i.test(vals) && /\d/.test(vals)){
        badRows.push('ROW'+idx+' ('+r.label+'): valores sin unidad de peso -> '+vals);
      }
    }
    // Voces/sonidos deben contener cifras de presets, NO kg
    if(label === 'voices' || label === 'voces' || label === 'sounds' || label === 'sonidos' || label === 'presets'){
      if(/kg|\d,\d kg/i.test(vals)){
        badRows.push('ROW'+idx+' ('+r.label+'): valores con kg (peso cruzado) -> '+vals);
      }
    }
    // Polifonia debe contener 'notas' o cifras de polifonia, NO kg
    if(label === 'polyphony' || label === 'polifonia'){
      if(/kg/i.test(vals)){
        badRows.push('ROW'+idx+' ('+r.label+'): valores con kg (peso cruzado) -> '+vals);
      }
    }
  });
  if(badRows.length > 0){
    throw new Error('COMPARISON GUARD - filas con valores cruzados en '+guide.id+':\n'+badRows.join('\n'));
  }
})();
return '<div class="guide-comp-wrap"><h2 class="guide-comp-title">'+(isEs?(comp.title_es||'¿Cómo se comparan?'):(comp.title||'How Do They Compare?'))+'</h2>'+guideCompControls(isEs,'guide-comp-controls-top')+'<div class="guide-comp-scroll-wrap"><div class="guide-comp-scroll"><table class="guide-comp-table" style="--guide-col-min:'+colMin+'ch"><thead><tr><th></th>'+thHtml+'</tr></thead><tbody>'+trs+'</tbody></table></div>'+guideCompControls(isEs)+'</div></div>'; })() : ''}
      ${guide.productTable && guide.productTable.columns && guide.productTable.columns.length > 0 && guide.productTable.rows && guide.productTable.rows.length > 0 ? (function(){
        var rows = guide.productTable.rows || [];
        if (!rows.length) return '';
        var _normC=function(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();};
        var _colScore=function(col){
          var cn=_normC(isEs&&col.title_es?col.title_es:col.title), ce=_normC(col.title_es), en=_normC(col.title);
          var best=null;
          for(var i=0;i<products.length;i++){
            var pr=products[i], pt=_normC(pr.title), pe=_normC(pr.title_es);
            var names=[cn,ce,en].filter(Boolean);
            var match=false;
            for(var n=0;n<names.length;n++){
              var nm=names[n];
              if(nm && (pt===nm||pe===nm||pt.indexOf(nm)>=0||nm.indexOf(pt)>=0||(pe&&(pe.indexOf(nm)>=0||nm.indexOf(pe)>=0)))) { match=true; break; }
            }
            if(match){ var sc=parseFloat(guideScore(pr, CURRENT_GUIDE_ID)); if(isNaN(sc)) sc=parseFloat(pr.score); if(!isNaN(sc) && (best==null||sc>best)) best=sc; }
          }
          return best;
        };
        var colInfo=guide.productTable.columns.map(function(col,idx){ return {col:col, idx:idx, sc:_colScore(col)}; });
        var canSort=colInfo.length>0 && colInfo.every(function(c){ return c.sc!=null; });
        if(canSort) colInfo.sort(function(a,b){ return (b.sc-a.sc)||(a.idx-b.idx); });
        var colMin = 0;
        var headers = colInfo.map(function(ci){
          var col=ci.col;
          var ttxt = isEs && col.title_es ? col.title_es : col.title;
          if (ttxt && ttxt.length > colMin) colMin = ttxt.length;
          return '<th>' + ttxt + '</th>';
        }).join('');
        colMin += 2;
        var body = rows.map(function(r){
          return '<tr><td class="label">' + (isEs && r.label_es ? r.label_es : r.label) + '</td>' + colInfo.map(function(ci){
            var v = (r.values||[])[ci.idx] || {};
            return '<td class="val">' + (isEs && v.value_es ? v.value_es : v.value) + '</td>';
          }).join('') + '</tr>';
        }).join('');
        return '<div class="guide-comp-wrap"><h2 class="guide-comp-title">' + (isEs && guide.productTable.title_es ? guide.productTable.title_es : (guide.productTable.title || (isEs ? 'Comparativa de productos' : 'Product Comparison'))) + '</h2>' + guideCompControls(isEs, 'guide-comp-controls-top') + '<div class="guide-comp-scroll-wrap"><div class="guide-comp-scroll"><table class="guide-comp-table" style="--guide-col-min:' + colMin + 'ch"><thead><tr><th></th>' + headers + '</tr></thead><tbody>' + body + '</tbody></table></div>' + guideCompControls(isEs) + '</div></div>';
      })() : ''}
      <div class="guide-detail-sections">${sectionsHtml}</div>
      <div class="guide-product-card-currency-note note-collapsible">
        <div class="note-header"><span class="note-icon">ℹ️</span><span>${isEs ? 'A tener en cuenta' : 'Good to Know'}</span></div>
        <div class="note-row note-lead"><span class="note-icon">💵</span><span>${isEs ? 'Como Asociado de Amazon, gano por las compras que cumplen los requisitos. También gano comisiones a través de las otras tiendas que aparecen aquí, sin coste adicional para ti.' : 'As an Amazon Associate I earn from qualifying purchases. I also earn commissions from the other stores listed, at no extra cost to you.'}</span></div>
        <div class="note-more">
        <div class="note-row"><span class="note-icon">💲</span><span>${isEs ? 'Los precios pueden variar según tu ubicación; el total final se confirma en tu moneda local al pagar.' : 'Prices may vary depending on your location; your final total is confirmed in your local currency at checkout.'}</span></div>
        <div class="note-row"><span class="note-icon">📦</span><span>${isEs ? 'Cada tienda aplica su propia política de envío: algunas envían gratis, otras cobran envío y otras ofrecen envío gratuito a partir de un mínimo de compra. zZounds solo envía a EE.&nbsp;UU., sus territorios y Canadá.' : 'Each store applies its own shipping policy: some ship for free, others charge a fee, and others offer free shipping above a minimum order. zZounds only ships within the U.S., its territories, and Canada.'}</span></div>
        <div class="note-row"><span class="note-icon">🌍</span><span>${isEs ? 'Si un producto no está disponible, puede deberse a restricciones regionales. Según tu ubicación, una tienda puede mostrar el artículo como agotado, no venderlo en tu país o redirigirte a un producto similar al que buscas; ese comportamiento lo decide la propia tienda, no nosotros. Si ocurre, revisa las otras tiendas que mostramos, cada una con su propio inventario. Algunas, como Reverb y Music Store, te permiten cambiar tu región desde su sitio para ver precios y disponibilidad en tu país.' : 'If a product shows as unavailable, it may be due to regional restrictions. Depending on your location, a store may show the item as out of stock, may not sell it in your country, or may redirect you to a similar product on their site — this is decided by the store itself, not by us. If that happens, check the other stores we list, each with its own inventory. Some stores, like Reverb and Music Store, let you switch your region on their site to see prices and availability in your country.'}</span></div>
        </div>
        <button type="button" class="note-toggle" aria-expanded="false" data-open="${isEs ? 'Ver más detalles' : 'More details'}" data-close="${isEs ? 'Ver menos' : 'Show less'}"><span class="note-toggle-text">${isEs ? 'Ver más detalles' : 'More details'}</span><span class="note-toggle-arrow" aria-hidden="true">▼</span></button>
      </div>
      <script>(function(){var b=document.querySelector('.guide-product-card-currency-note .note-toggle');if(!b)return;var box=b.parentNode,ar=b.querySelector('.note-toggle-arrow'),tx=b.querySelector('.note-toggle-text');b.addEventListener('click',function(){var open=box.classList.toggle('is-open');b.setAttribute('aria-expanded',open?'true':'false');ar.textContent=open?'▲':'▼';tx.textContent=open?b.getAttribute('data-close'):b.getAttribute('data-open')})})();</script>
      ${(function(){ var faqs = guideFaqs(guide); if (!faqs || !faqs.length) return ''; return '<div class="guide-faq"><h2 class="guide-faq-title">' + (isEs ? 'Preguntas frecuentes' : 'Frequently Asked Questions') + '</h2><div class="guide-faq-list">' + faqs.map(function(f){ return '<div class="guide-faq-item"><button class="guide-faq-question" onclick="var a=this.nextElementSibling;if(a.dataset.open){a.style.maxHeight=\'0px\';a.dataset.open=\'\';this.classList.remove(\'open\');setTimeout(function(){if(!a.dataset.open){a.style.display=\'none\'}},300)}else{this.classList.add(\'open\');a.style.display=\'block\';void a.offsetHeight;a.style.maxHeight=a.firstElementChild.scrollHeight+\'px\';a.dataset.open=\'1\'}">' + (isEs && f.q_es ? f.q_es : f.q) + '<span class="guide-faq-icon">+</span></button><div class="guide-faq-answer" style="display:none;max-height:0;overflow:hidden"><div class="guide-faq-answer-inner">' + (isEs && f.a_es ? f.a_es : f.a) + '</div></div></div>'; }).join('') + '</div></div>'; })()}
      ${conclusion ? `<div class="guide-conclusion"><h2 class="guide-conclusion-title">${isEs && guide.conclusion_title_es ? guide.conclusion_title_es : (guide.conclusion_title || (isEs ? 'Conclusión' : 'Conclusion'))}</h2><div class="guide-conclusion-content">${conclusionHighlighted.replace(/<strong>/g, '<strong style="color:var(--accent)">')}</div></div>` : ''}

      ${productCards ? `<div class="guide-products-grid"><h2 class="guide-products-title">${isEs ? (guide.productsTitle_es || '¿Qué productos hay en esta guía?') : (guide.productsTitle || 'What Products Are in This Guide?')}</h2><div class="guide-products-cards">${productCards}</div></div>` : ''}
      ${userReviewsSection(guide, isEs)}
      <script>setTimeout(function(){document.querySelectorAll('.guide-comp-wrap').forEach(function(w){var s=w.querySelector('.guide-comp-scroll');if(!s)return;if(s.scrollWidth<=s.clientWidth+1){w.querySelectorAll('.guide-comp-controls').forEach(function(c){c.style.display='none'})}});document.querySelectorAll('.guide-comp-scroll').forEach(function(s){function upd(){var w=s.closest('.guide-comp-wrap');if(!w)return;var max=s.scrollWidth-s.clientWidth;var pct=max>0?(s.scrollLeft/max*100):0;w.querySelectorAll('.guide-comp-progress-bar').forEach(function(b){b.style.width=pct+'%'})}s.addEventListener('scroll',upd);upd()})},100)</script>
      <script>(function(){function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}var STOP=['audio','the','la','el','los','las','de','by','monitor','monitores','studio','estudio'];function keywords(s){return norm(s).split(' ').filter(function(w){return w.length>1&&STOP.indexOf(w)<0;});}function scrollToEl(el){var y=el.getBoundingClientRect().top+window.pageYOffset-90;window.scrollTo({top:y,behavior:'smooth'});}function flash(el){el.style.transition='background .3s';el.style.background='rgba(59,130,246,.15)';setTimeout(function(){el.style.background='';},1500);}var verdictNames=document.querySelectorAll('.verdict-text .product-name, .verdict-product-name');if(!verdictNames.length)return;verdictNames.forEach(function(el){if(el.dataset.tmgVerdict)return;el.dataset.tmgVerdict='1';el.style.cursor='pointer';el.addEventListener('click',function(){var pid=el.getAttribute('data-pid');var target=norm(el.textContent);var kws=keywords(el.textContent);var best=null;if(pid){var sec=document.querySelector('.guide-section[data-pid="'+pid+'"]');if(sec){best=sec.querySelector('.guide-section-heading')||sec;}}if(!best){var secs=document.querySelectorAll('.guide-section');var bestScore=-1;for(var i=0;i<secs.length;i++){var h=secs[i].querySelector('.guide-section-heading');if(!h)continue;var ht=norm(h.textContent);var score=0;if(ht===target)score=1000;else if(ht.indexOf(target)>=0||target.indexOf(ht)>=0)score=500;else{var matched=0;kws.forEach(function(k){if(ht.indexOf(k)>=0)matched++;});score=matched*10;}if(score>bestScore){bestScore=score;best=h;}}if(bestScore<=0)best=null;}if(best){scrollToEl(best);flash(best);}else{var rev=document.getElementById('reviews');if(rev)scrollToEl(rev);}});});})();</script>
      <script>(function(){var d=document,h=d.documentElement,sb=h.style.scrollBehavior,EV=['touchstart','wheel','mousedown','keydown'],raf=0,n=0,done=false;function getY(){try{return parseInt(sessionStorage.getItem('tmgLangScroll')||'-1',10)}catch(e){return -1}}function end(){if(done)return;done=true;if(raf)cancelAnimationFrame(raf);EV.forEach(function(e){window.removeEventListener(e,input,{passive:true})});h.style.visibility='';h.style.scrollBehavior=sb;try{sessionStorage.removeItem('tmgLangScroll')}catch(e){}}function input(){end()}function step(){if(done)return;var yy=getY();if(yy<0){end();return;}window.scrollTo(0,yy);n++;if(n>48){end();return;}raf=requestAnimationFrame(step)}if(getY()<0){h.style.scrollBehavior=sb;return;}EV.forEach(function(e){window.addEventListener(e,input,{passive:true})});step();setTimeout(end,1500);})();</script>
      <div class="guide-related">
        <h2 class="guide-related-title">${isEs ? 'Guías relacionadas' : 'Related Guides'}</h2>
        <div class="guide-related-list">
          ${(function(){ var r; if (guide.relatedGuides) { r = guide.relatedGuides.map(function(id) { return guides.find(function(g) { return g.id === id; }); }).filter(Boolean); } if (!r || !r.length) { r = guides.filter(function(g) { return g.id !== guide.id && g.category === guide.category; }); if (!r.length) r = guides.filter(function(g) { return g.id !== guide.id; }); } return r.slice(0, 6).map(function(g) { var gt = isEs && g.title_es ? g.title_es : g.title; return '<a href="/guides/' + g.id + (isEs ? '_es' : '') + '.html" class="guide-link-btn">' + gt + '</a>'; }).join(''); })()}
        </div>
      </div>
      <div class="guide-back-row">
        <a href="${tmgCatCrumb(guide.category, isEs).url}" class="guide-back-btn">${icon('arrow-left', 'fa-solid')} ${isEs ? 'Volver a guías' : 'Back to Guides'}</a>
      </div>
    </div>



        <div class="mobile-social" id="mobileSocial">
      <a href="https://www.youtube.com/@Cuban3Beats" target="_blank" rel="noopener noreferrer" class="header-social-link" title="YouTube">${icon('youtube', 'fa-brands')}</a>
      <a href="https://open.spotify.com/artist/3HMtcts1AYCzkI4pBQKRzX" target="_blank" rel="noopener noreferrer" class="header-social-link" title="Spotify">${icon('spotify', 'fa-brands')}</a>
      <a href="https://www.tiktok.com/@cuban3beats" target="_blank" rel="noopener noreferrer" class="header-social-link" title="TikTok">${icon('tiktok', 'fa-brands')}</a>
      <a href="https://www.facebook.com/Cuban3Beats/" target="_blank" rel="noopener noreferrer" class="header-social-link" title="Facebook">${icon('facebook-f', 'fa-brands')}</a>
      <a href="https://www.instagram.com/cuban3beats" target="_blank" rel="noopener noreferrer" class="header-social-link" title="Instagram">${icon('instagram', 'fa-brands')}</a>
      <a href="https://x.com/Cuban3Beats" target="_blank" rel="noopener noreferrer" class="header-social-link" title="X">${icon('x-twitter', 'fa-brands')}</a>
      <a href="https://soundbetter.com/profiles/721440-daniel-carnago" target="_blank" rel="noopener noreferrer" class="header-social-link" title="SoundBetter"><img src="https://d2p6ecj15pyavq.cloudfront.net/assets/SoundBetterBadge-c84cb3e75c4267f5bee41f7f617a81d9.svg" alt="SoundBetter" class="sb-icon"></a>
      <a href="https://t.me/topmusiciangear" target="_blank" rel="noopener noreferrer" class="header-social-link" title="Telegram">${icon('telegram', 'fa-brands')}</a>
      <a href="https://www.fiverr.com/s/yvzbmLz" target="_blank" rel="noopener noreferrer" class="header-social-link" title="Fiverr"><img src="../img/fiverr-icon.svg?v=3" alt="Fiverr" class="fiverr-icon"></a>
    </div>
  </main>

  <footer>
    <div class="footer-bottom">
      <p>${isEs ? '<strong>TopMusicianGear</strong> participa en programas de afiliados incluyendo Plugin Boutique, Gear4Music, Amazon, Reverb, Andertons, zZounds, Music Store, Thomann y Hollyland. Como afiliado, ganamos comisiones por compras realizadas sin coste adicional para ti. <a href="/es/affiliate-disclosure.html" id="disclosureLink">M\u00e1s info</a>' : '<strong>TopMusicianGear</strong> is a participant in affiliate programs including Plugin Boutique, Gear4Music, Amazon, Reverb, Andertons, zZounds, Music Store, Thomann and Hollyland. As an affiliate, we earn from qualifying purchases at no additional cost to you. <a href="/affiliate-disclosure.html" id="disclosureLink">More info</a>'}</p>
      <p>&copy; 2026 TopMusicianGear. ${isEs ? 'Todos los derechos reservados.' : 'All rights reserved.'} ${isEs ? 'Creada por un m\u00fasico, para m\u00fasicos.' : 'Built by a musician, for musicians.'}</p>
    </div>
  </footer>



  <!-- Affiliate Disclosure Modal -->
  <div id="affiliate-modal" style="display:none;position:fixed!important;inset:0!important;z-index:2147483647!important;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.8);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)">
    <div style="background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:32px;max-width:600px;width:100%;max-height:80vh;overflow-y:auto;position:relative;color:var(--text)">
      <button onclick="hideAffiliateDisclosure()" style="position:absolute;top:16px;right:16px;background:none;border:none;color:var(--text);font-size:24px;cursor:pointer;line-height:1;padding:4px 8px;opacity:.5">&times;</button>
      <h3 style="font-size:20px;font-weight:700;margin:0 0 16px;padding-right:30px">${isEs ? 'Divulgación de afiliados' : 'Affiliate Disclosure'}</h3>
      <p style="font-size:14px;line-height:1.7;color:var(--text-secondary)">${isEs ? 'TopMusicianGear participa en programas de marketing de afiliación pensados para que los sitios web obtengan ingresos por publicidad y por enlaces a minoristas asociados, entre ellos Plugin Boutique, Gear4Music, Amazon, Reverb, Andertons, zZounds y Music Store. Cuando haces clic en un enlace de producto de este sitio y realizas una compra, podemos ganar una pequeña comisión sin ningún coste adicional para ti. Esto ayuda a mantener el sitio y nos permite seguir publicando reseñas y recomendaciones honestas. Todas las opiniones de este sitio son nuestras. Solo recomendamos productos en los que creemos de verdad y que hemos probado personalmente o investigado a fondo.' : 'TopMusicianGear is a participant in affiliate marketing programs designed to provide a means for sites to earn advertising fees by advertising and linking to partner retailers including Plugin Boutique, Gear4Music, Amazon, Reverb, Andertons, zZounds, and Music Store. When you click on a product link on this site and make a purchase, we may earn a small commission at no additional cost to you. This helps support the site and allows us to continue creating honest reviews and recommendations. All opinions expressed on this site are our own. We only recommend products we genuinely believe in and have personally used or thoroughly researched.'}</p>
      <button onclick="hideAffiliateDisclosure()" style="margin-top:20px;padding:10px 28px;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:14px;background:var(--accent);color:#fff">${isEs ? 'Entendido' : 'Got it'}</button>
    </div>
  </div>

  <!-- Cookie Consent Banner -->
<div id="cookie-banner" style="position:fixed!important;bottom:0!important;left:0!important;right:0!important;background:#1a1a2e;color:#f0f0f0;padding:12px 18px;z-index:2147483647!important;flex-wrap:wrap;align-items:center;gap:8px;border-top:2px solid #3b82f6;font-size:12px;line-height:1.5;box-shadow:0 -4px 20px rgba(0,0,0,.5);font-family:sans-serif;transform:translateY(100%);transition:transform .3s ease">
  <p style="margin:0;flex:1;min-width:180px;font-size:11px">${isEs ? "<span class=\"cookie-lang-es\">Usamos cookies esenciales para que nuestro sitio funcione. Con tu consentimiento, tambi&eacute;n podemos usar cookies no esenciales para mejorar la experiencia, personalizar contenido y analizar el tr&aacute;fico. Por estas razones, podemos compartir tus datos de uso con nuestros socios de an&aacute;lisis. Al hacer clic en <strong>Aceptar</strong>, aceptas el uso de cookies como se describe en nuestra <a href=\"/es/cookie-policy.html\" style=\"color:#60a5fa;text-decoration:underline\">Pol&iacute;tica de Cookies</a>. Puedes cambiar tu configuraci&oacute;n en cualquier momento haciendo clic en <strong>Preferencias</strong>.</span>" : "<span class=\"cookie-lang-en\">We use essential cookies to make our site work. With your consent, we may also use non-essential cookies to improve user experience, personalise content, and analyse website traffic. For these reasons, we may share your site usage data with our social media and analytics partners. By clicking <strong>Accept</strong>, you agree to our website&#39;s cookie use as described in our <a href=\"/cookie-policy.html\" style=\"color:#60a5fa;text-decoration:underline\">Cookie Policy</a>. You can change your cookie settings at any time by clicking <strong>Preferences</strong>."}</p>
  <div style="display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap">
    <button id="cb-prefs" style="padding:8px 18px;border:none;border-radius:6px;cursor:pointer;font-weight:600;font-size:12px;white-space:nowrap;background:#444;color:#f0f0f0">${isEs ? "<span class=\"cookie-lang-es\">Preferencias</span>" : "<span class=\"cookie-lang-en\">Preferences"}</button>
    <button id="cb-accept" style="padding:8px 18px;border:none;border-radius:6px;cursor:pointer;font-weight:600;font-size:12px;white-space:nowrap;background:#2563eb;color:#fff">${isEs ? "<span class=\"cookie-lang-es\">Aceptar</span>" : "<span class=\"cookie-lang-en\">Accept"}</button>
  </div>
</div>

<!-- Cookie Preferences Modal -->
<div id="cookie-modal" style="display:none;position:fixed!important;inset:0!important;z-index:2147483647!important;background:rgba(0,0,0,.85);align-items:center;justify-content:center;font-family:'Inter',sans-serif;transform:none!important">
  <div style="background:#1e1e2e;border:1px solid #333;border-radius:12px;padding:28px;max-width:500px;width:90%;max-height:80vh;overflow-y:auto;color:#f0f0f0;position:relative">
    <button id="cm-close" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#aaa;font-size:20px;cursor:pointer;line-height:1;padding:4px 8px">&times;</button>
    <h3 style="font-size:18px;font-weight:700;margin:0 0 16px;color:#fff;padding-right:30px">${isEs ? "<span class=\"cookie-lang-es\">Preferencias de Cookies</span>" : "<span class=\"cookie-lang-en\">Cookie Preferences"}</h3>
    <p style="font-size:13px;color:#aaa;margin-bottom:16px;line-height:1.6">${isEs ? "<span class=\"cookie-lang-es\">Usamos diferentes tipos de cookies para optimizar tu experiencia. Haz clic en las categor&iacute;as para conocer sus prop&oacute;sitos. Puedes elegir qu&eacute; tipos de cookies permitir y cambiar tus preferencias en cualquier momento. Recuerda que deshabilitar cookies puede afectar tu experiencia. Puedes obtener m&aacute;s informaci&oacute;n visitando nuestra <a href=\"/es/cookie-policy.html\" style=\"color:#60a5fa\">Pol&iacute;tica de Cookies</a>.</span>" : "<span class=\"cookie-lang-en\">We use different types of cookies to optimise your experience. Click on the categories below to learn more about their purposes. You may choose which types of cookies to allow and can change your preferences at any time. Remember that disabling cookies may affect your experience. You can learn more by visiting our <a href=\"/cookie-policy.html\" style=\"color:#60a5fa\">Cookie Policy</a>."}</p>
    <div style="padding:14px 0;border-bottom:1px solid #2a2a3e">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <input type="checkbox" checked disabled style="margin-top:2px;accent-color:#3b82f6;width:18px;height:18px;flex-shrink:0">
        <div style="flex:1">
          <strong style="font-size:14px;color:#fff">${isEs ? "<span class=\"cookie-lang-es\">Esenciales</span>" : "<span class=\"cookie-lang-en\">Essential"}</strong>
          <p style="font-size:12px;color:#aaa;margin:3px 0 0">${isEs ? "<span class=\"cookie-lang-es\">Estas cookies son necesarias para la funcionalidad principal de nuestro sitio web y algunas de sus caracter&iacute;sticas, como el acceso a &aacute;reas seguras.</span>" : "<span class=\"cookie-lang-en\">These cookies are necessary for the core functionality of our website and some of its features, such as access to secure areas."}</p>
        </div>
      </div>
    </div>
    <div style="padding:14px 0;border-bottom:1px solid #2a2a3e">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <input type="checkbox" id="cm-analytics" checked aria-label="Enable analytics cookies" style="margin-top:2px;accent-color:#3b82f6;width:18px;height:18px;flex-shrink:0">
        <div style="flex:1">
          <strong style="font-size:14px;color:#fff">${isEs ? "<span class=\"cookie-lang-es\">Anal&iacute;ticas</span>" : "<span class=\"cookie-lang-en\">Analytics"}</strong>
          <p style="font-size:12px;color:#aaa;margin:3px 0 0">${isEs ? "<span class=\"cookie-lang-es\">Estas cookies recopilan informaci&oacute;n que nos ayuda a entender c&oacute;mo se utilizan nuestros sitios web. Tambi&eacute;n pueden usarse para medir la efectividad de nuestras campa&ntilde;as o para ofrecer una experiencia personalizada.</span>" : "<span class=\"cookie-lang-en\">These cookies collect information that can help us understand how our websites are being used. This information can also be used to measure effectiveness in our marketing campaigns or to curate a personalised site experience for you."}</p>
        </div>
      </div>
    </div>
    
    <div style="padding:14px 0">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <input type="checkbox" id="cm-affiliate" checked aria-label="Enable affiliate tracking cookies" style="margin-top:2px;accent-color:#3b82f6;width:18px;height:18px;flex-shrink:0">
        <div style="flex:1">
          <strong style="font-size:14px;color:#fff">${isEs ? "<span class=\"cookie-lang-es\">Seguimiento de Afiliados</span>" : "<span class=\"cookie-lang-en\">Affiliate Tracking"}</strong>
          <p style="font-size:12px;color:#aaa;margin:3px 0 0">${isEs ? "<span class=\"cookie-lang-es\">Estas cookies rastrean referencias a tiendas asociadas para que podamos ganar comisiones en compras.</span>" : "<span class=\"cookie-lang-en\">These cookies track referrals to partner retailers so we may earn commissions on qualifying purchases."}</p>
        </div>
      </div>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px;justify-content:space-between;flex-wrap:wrap">
      <button id="cm-decline" style="padding:10px 22px;border:1px solid #555;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px;background:transparent;color:#f0f0f0;white-space:nowrap">${isEs ? "<span class=\"cookie-lang-es\">Rechazar Todas</span>" : "<span class=\"cookie-lang-en\">Decline All"}</button>
      <button id="cm-allow" style="padding:10px 22px;border:none;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px;background:#3b82f6;color:#fff;white-space:nowrap">${isEs ? "<span class=\"cookie-lang-es\">Permitir Todas</span>" : "<span class=\"cookie-lang-en\">Allow All"}</button>
    </div>
  </div>
</div>

  <script defer src="/js/translations.js?v=8"></script>
  <script defer src="/js/constants.js?v=${cacheVerConstants}"></script>
  <script defer src="/js/app.js?v=${cacheVerJs}${dataVer}"></script>
<script>(function(){var b=document.getElementById('cookie-banner');if(!b)return;var m=document.getElementById('cookie-modal');var c=null;var Y=31536000000;if(window.location.search.indexOf('reset-cookies')>-1)try{localStorage.removeItem('cookiePrefs')}catch(e){}try{c=JSON.parse(localStorage.getItem('cookiePrefs')||'null')}catch(e){}if(c&&c._ts&&Date.now()-c._ts>Y)c=null;var h=document.documentElement;var pg=h.getAttribute('lang');if(pg==='en'||pg==='es'){h.classList.add('lang-'+pg);document.querySelectorAll('.cookie-lang-en').forEach(function(e){e.style.removeProperty('display')});document.querySelectorAll('.cookie-lang-es').forEach(function(e){e.style.removeProperty('display')});if(pg==='es'){document.querySelectorAll('.cookie-lang-en').forEach(function(e){e.style.setProperty('display','none','important')})}else{document.querySelectorAll('.cookie-lang-es').forEach(function(e){e.style.setProperty('display','none','important')})}}if(!c){b.classList.add('cookie-visible')}else{b.classList.remove('cookie-visible');gtag('consent','update',{'analytics_storage':c.analytics?'granted':'denied'});if(c.affiliate)loadAffiliate()}function loadAffiliate(){if(!document.getElementById('impact-script')){var s=document.createElement('script');s.src='https://utt.impactcdn.com/P-A7292297-bda5-4465-a26a-2017d1cc16b51.js';s.id='impact-script';s.async=true;document.body.appendChild(s);window.impactStat=function(){}}}
window.cookieAccept=function(){try{var p={essential:true,analytics:true,affiliate:true,_ts:Date.now()};localStorage.setItem('cookiePrefs',JSON.stringify(p))}catch(e){}gtag('consent','update',{'analytics_storage':'granted'});if(b)b.style.display='none';if(m)m.style.display='none';if(p.affiliate)loadAffiliate()}
window.cookieDecline=function(){try{var p={essential:true,analytics:false,affiliate:false,_ts:Date.now()};localStorage.setItem('cookiePrefs',JSON.stringify(p))}catch(e){}gtag('consent','update',{'analytics_storage':'denied'});if(b)b.style.display='none';if(m)m.style.display='none'}
window.cookiePrefs=function(){if(m)m.style.display='flex';try{var s=JSON.parse(localStorage.getItem('cookiePrefs')||'null')||{essential:true,analytics:true,affiliate:true};var ca=document.getElementById('cm-analytics');if(ca)ca.checked=s.analytics;var ca3=document.getElementById('cm-affiliate');if(ca3)ca3.checked=s.affiliate}catch(e){}}
window.cookieSave=function(){try{var p={essential:true,analytics:document.getElementById('cm-analytics')?.checked??false,affiliate:document.getElementById('cm-affiliate')?.checked??false,_ts:Date.now()};localStorage.setItem('cookiePrefs',JSON.stringify(p))}catch(e){}gtag('consent','update',{'analytics_storage':p.analytics?'granted':'denied'});if(b)b.style.display='none';if(m)m.style.display='none';if(p.affiliate)loadAffiliate()};document.getElementById('cb-accept')?.addEventListener('click',window.cookieAccept);document.getElementById('cb-prefs')?.addEventListener('click',window.cookiePrefs);document.getElementById('cm-close')?.addEventListener('click',function(){if(m)m.style.display='none'});document.getElementById('cm-decline')?.addEventListener('click',window.cookieDecline);document.getElementById('cm-allow')?.addEventListener('click',window.cookieAccept);})();
window.showAffiliateDisclosure=function(){var d=document.getElementById('affiliate-modal');if(d)d.style.display='flex'};
window.hideAffiliateDisclosure=function(){var d=document.getElementById('affiliate-modal');if(d)d.style.display='none'};
</script>
<script>
(function(){
  var wraps=document.querySelectorAll('.guide-table-wrap');
  if(!wraps.length)return;
  var L='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>';
  var R='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>';
  wraps.forEach(function(w){
    if(w.querySelector('.cat-carousel-arrow'))return;
    var bl=document.createElement('button');bl.className='cat-carousel-arrow cat-carousel-arrow-left';bl.innerHTML=L;bl.setAttribute('aria-label','Scroll left');
    var br=document.createElement('button');br.className='cat-carousel-arrow cat-carousel-arrow-right';br.innerHTML=R;br.setAttribute('aria-label','Scroll right');
    w.appendChild(bl);w.appendChild(br);
    function upd(){
      var s=w.scrollLeft,mx=w.scrollWidth-w.clientWidth;
      w.classList.toggle('is-scrollable',mx>10);
      bl.classList.toggle('is-hidden',s<10);
      br.classList.toggle('is-hidden',s>=mx-10);
    }
    bl.onclick=function(){w.scrollBy({left:-120,behavior:'smooth'})};
    br.onclick=function(){w.scrollBy({left:120,behavior:'smooth'})};
    w.addEventListener('scroll',upd);
    upd();
    new ResizeObserver(upd).observe(w);
  });
})();
</script>
<script>
(function(){
  var gText={zzounds:'zZounds',gear4music:'Gear4music',musicstore:'Music Store',andertons:'Andertons',reverb:'Reverb',amazon:'Amazon'};
  var gPrimFont="font-weight:800;color:#FFC107";var gRowFont="font-weight:800";
  var gStyle={zzounds:"font-family:'Poppins',Arial,sans-serif;font-weight:800;font-style:italic;color:#fff;letter-spacing:-.5px;font-size:15px",gear4music:"font-family:'Quicksand','Segoe UI',sans-serif;font-weight:700;color:#fff;letter-spacing:-.3px;font-size:15px",andertons:"font-family:'Yellowtail',cursive;font-weight:400;color:#fff;font-size:19px",musicstore:"font-family:'Open Sans Condensed','Arial Narrow',Arial,sans-serif;font-weight:700;color:#fff;font-size:18px;letter-spacing:.5px",reverb:"font-family:'Kaushan Script',cursive;font-weight:400;color:#fff;font-size:17px"};
  var gFlagUid=0;
  function flagRect(inner){
    var cid='flgcGeo'+(++gFlagUid);
    return '<svg viewBox="0 0 24 16" width="20" height="14" style="display:inline-block;vertical-align:-2px;flex-shrink:0;margin-right:5px"><defs><clipPath id="'+cid+'"><rect width="24" height="16" rx="3.2"/></clipPath></defs><g clip-path="url(#'+cid+')">'+inner+'</g><rect x=".5" y=".5" width="23" height="15" rx="2.7" fill="none" stroke="#ffffff" stroke-opacity=".35"/></svg>';
  }
  function gFlag(k){
    if(k==='zzounds'){
      var s='<rect width="24" height="16" fill="#fff"/><g fill="#B22234">';
      [0,2.46,4.92,7.38,9.85,12.31,14.77].forEach(function(y){s+='<rect y="'+y+'" width="24" height="1.23"/>';});
      s+='</g><rect width="10" height="8.62" fill="#3C3B6E"/><g fill="#fff">';
      [[1.9,1.8],[4.1,1.8],[6.3,1.8],[8.5,1.8],[3,3.1],[5.2,3.1],[7.4,3.1],[1.9,4.4],[4.1,4.4],[6.3,4.4],[8.5,4.4],[3,5.7],[5.2,5.7],[7.4,5.7]].forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r=".42"/>';});
      return flagRect(s+'</g>');
    }
    if(k==='gear4music'||k==='andertons'){
      return flagRect('<rect width="24" height="16" fill="#012169"/><path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" stroke-width="3.4"/><path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" stroke-width="1.3"/><path d="M12,0 V16 M0,8 H24" stroke="#fff" stroke-width="5.6"/><path d="M12,0 V16 M0,8 H24" stroke="#C8102E" stroke-width="3.4"/>');
    }
    if(k==='musicstore'){
      var scx=12,scy=8,sr=5.5,ssr=1.35,pts=[],i,a,cx,cy,j,ao,ai,sp;
      for(i=0;i<12;i++){a=(i*30-90)*Math.PI/180;cx=scx+sr*Math.cos(a);cy=scy+sr*Math.sin(a);sp='';for(j=0;j<5;j++){ao=((j*72-90)*Math.PI/180);ai=(((j*72+36)-90)*Math.PI/180);sp+=(cx+ssr*Math.cos(ao)).toFixed(2)+','+(cy+ssr*Math.sin(ao)).toFixed(2)+' ';sp+=(cx+ssr*0.38*Math.cos(ai)).toFixed(2)+','+(cy+ssr*0.38*Math.sin(ai)).toFixed(2)+' ';}pts.push(sp.trim());}
      var msCid='mscGeo'+(++gFlagUid);
      return '<svg viewBox="0 0 24 16" width="22" height="15" style="display:inline-block;vertical-align:-3px;flex-shrink:0;margin-right:5px"><defs><clipPath id="'+msCid+'"><rect width="24" height="16" rx="3.2"/></clipPath></defs><g clip-path="url(#'+msCid+')"><rect width="24" height="16" fill="#003399"/>'+pts.map(function(p){return '<polygon points="'+p+'" fill="#FFCC00"/>';}).join('')+'</g><rect x=".5" y=".5" width="23" height="15" rx="2.7" fill="none" stroke="#ffffff" stroke-opacity=".35"/></svg>';
    }
    var gid='glgGeo'+(++gFlagUid), gcid='glcGeo'+(++gFlagUid);
    return '<svg viewBox="0 0 20 20" width="21" height="19" style="display:inline-block;vertical-align:-5px;flex-shrink:0;margin-right:5px"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67c6f8"/><stop offset="1" stop-color="#2563eb"/></linearGradient><clipPath id="'+gcid+'"><circle cx="10" cy="10" r="8.75"/></clipPath></defs><circle cx="10" cy="10" r="8.75" fill="url(#'+gid+')"/><g clip-path="url(#'+gcid+')"><path d="M2.6,6.4 Q4.4,4.2 6.6,5 Q8.5,5.7 8.2,7.5 Q7.8,9.4 5.7,9.4 Q2.9,9.3 2.6,6.4 Z" fill="#34d399"/><path d="M11.6,3.2 Q13.8,2.6 14.9,4.4 Q15.8,6 13.9,6.9 Q12,7.7 11.2,5.9 Q10.5,4.3 11.6,3.2 Z" fill="#34d399"/><path d="M11.9,11.7 Q14,10.9 15.2,12.5 Q16.3,14.2 14.6,15.5 Q12.8,16.8 11.4,15.1 Q10.2,13.5 11.9,11.7 Z" fill="#22c55e"/><path d="M4.2,12.3 Q5.8,11.7 6.6,13 Q7.3,14.3 6,15.3 Q4.5,16.3 3.5,15 Q2.6,13.5 4.2,12.3 Z" fill="#22c55e"/><ellipse cx="10" cy="10" rx="4.4" ry="8.75" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width=".7"/><path d="M1.25,10 H18.75" stroke="#ffffff" stroke-opacity=".35" stroke-width=".7"/></g><circle cx="10" cy="10" r="8.75" fill="none" stroke="#ffffff" stroke-opacity=".4"/><ellipse cx="7.2" cy="6.2" rx="3.2" ry="1.8" fill="#ffffff" opacity=".25"/></svg>';
  }
  function tmgIsEsDoc(){return (document.documentElement.lang||'en').indexOf('es')===0;}
  function tmgPriceHtml(plain,primary){
    if(!plain)return '';
    var lab=tmgIsEsDoc()?'Aprox.':'Approx.';
    var col=primary?'#ffffff':'#a8a8a8';
    return '<span class="shop-price" data-price="'+plain+'"><span style="font-size:12px;font-weight:600;color:'+col+';font-style:italic">'+lab+'</span> '+plain+'</span>';
  }
  function doSwap(T){
    document.querySelectorAll('.guide-product-card-stores, .guide-section-buy').forEach(function(c){
    var pb=c.querySelector('.shop-btn-primary');
    if(!pb)return;
    var curStore=pb.getAttribute('data-store')||'';
    if(curStore==='pluginboutique'){
      var pbReg=(T==='musicstore')?'eu':(T==='gear4music')?'uk':'us';
      var pbP=pb.getAttribute('data-pb-'+pbReg+'-p');
      if(pbP){
        var pbPE=pb.querySelector('.shop-price');
        if(pbPE)pbPE.outerHTML=tmgPriceHtml(pbP,true);
        else pb.innerHTML=pb.innerHTML.replace(/- [\u00a3$\u20ac][0-9.,]+/,'- '+tmgPriceHtml(pbP,true));
      }
      return;
    }
    if(curStore==='hollyland'){
      var hr=(T==='musicstore')?'eu':(T==='gear4music')?'uk':'us';
      var hu=pb.getAttribute('data-hu-'+hr);
      if(hu){
        pb.setAttribute('href',hu);
        var hp=pb.getAttribute('data-hu-'+hr+'-p');
        if(hp){
          var hpEl=pb.querySelector('.shop-price');
          if(hpEl)hpEl.outerHTML=tmgPriceHtml(hp,true);
          else pb.innerHTML=pb.innerHTML.replace(/- [£$€][0-9.,]+/,'- '+tmgPriceHtml(hp,true));
        }
      }
      return;
    }
    if(curStore===T)return;
    if(!curStore)return;
    var tmgCheckLabel=tmgIsEsDoc()?'Ver precio':'View Price';
    var zRow=c.querySelector('[data-store="'+T+'"]');
    if(!zRow)return;
    if(!zRow.getAttribute('href'))return;
    var ml=c.querySelector('.shop-more-list');
    var zUrl=zRow.getAttribute('href');var zAff=zRow.getAttribute('data-aff');
    var zAffAttr=zAff?' data-aff="'+zAff+'"':'';
    var zPriceEl=zRow.querySelector('.shop-price');
    var zPlain=zPriceEl?zPriceEl.getAttribute('data-price'):'';
    var zPriceHtml=(T==='amazon')?'<span style="margin-left:auto;font-weight:700;color:#fff;white-space:nowrap">'+tmgCheckLabel+'</span>':(zPlain?tmgPriceHtml(zPlain,true):'<span style="margin-left:auto;font-weight:700;color:#a8a8a8;white-space:nowrap">'+(tmgIsEsDoc()?'Consultar stock':'Check Stock')+'</span>');
    var aUrl=pb.getAttribute('href');var aAff=pb.getAttribute('data-aff');
    var aAffAttr=aAff?' data-aff="'+aAff+'"':'';
    var newPrimary='<a data-store="'+T+'" href="'+zUrl+'"'+zAffAttr+' target="_blank" rel="noopener noreferrer sponsored" class="shop-btn-primary" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:0 16px;height:40px;border-radius:12px;background:#3b82f6;color:#fff;font-size:15px;font-weight:800;text-decoration:none;border:none;cursor:pointer;box-shadow:0 4px 16px rgba(59,130,246,.35);transition:box-shadow .2s ease,filter .2s ease,transform .18s ease" onmouseover="this.style.filter=\\'brightness(1.05)\\'" onmouseout="this.style.filter=\\'\\'"><span style="display:flex;align-items:center;gap:10px"><svg viewBox="0 0 576 512" width="1em" height="1em" fill="#fff" style="flex-shrink:0"><path d="M0 24C0 10.7 10.7 0 24 0L69.5 0c22 0 41.5 12.8 50.6 32l411 0c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3l-288.5 0-5.4 21.7c-1.1 4.5-.6 9.2 1.4 13.3L482.3 320l24 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-88 0c-30.9 0-56-25.1-56-56c0-25.9 17.6-47.6 41.5-53.9L442 128l-305.6 0c-14 26-33.1 60.1-44.4 81.5c-11 20.6-36.6 28.4-57.2 17.4c-20.6-11-28.4-36.6-17.4-57.2C35.7 133 63 82.9 74.5 61.8C83.5 45.1 100.9 34 120.8 34L96 34C82.7 34 72 23.3 72 20L0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/></svg><span style="display:flex;align-items:center;gap:10px">'+(tmgIsEsDoc()?'Comprar en':'Buy at')+'<span style="'+gPrimFont+'">'+(gText[T]||T)+'</span></span></span></a>';
    if(zRow.__tmgDisp===undefined)zRow.__tmgDisp=zRow.style.display||'flex';
    zRow.style.display='none';
    pb.insertAdjacentHTML('beforebegin',newPrimary);
    pb.remove();
    if(ml){
      var oldRow=ml.querySelector('[data-store="'+curStore+'"]');
      if(oldRow){oldRow.style.display=(oldRow.__tmgDisp!==undefined?oldRow.__tmgDisp:'flex');}
      else{
      var dispEl=pb.querySelector('.shop-price');
      var dispPlain=dispEl?dispEl.getAttribute('data-price'):'';
      var dispPriceSpan = curStore==='amazon' ? '<span style="margin-left:auto;font-weight:700;color:#fff;white-space:nowrap">'+tmgCheckLabel+'</span>' : (dispPlain ? '<span style="margin-left:auto;display:flex;align-items:baseline;gap:6px;white-space:nowrap;flex-shrink:0"><span style="font-weight:700;color:#fff">'+tmgPriceHtml(dispPlain)+'</span></span>' : '<span style="margin-left:auto;font-weight:700;color:#a8a8a8;white-space:nowrap">'+(tmgIsEsDoc()?'Consultar stock':'Check Stock')+'</span>');
      var dispNotes={zzounds:['(Planes de pago f\u00e1ciles)','(Easy Payment Plans)'],reverb:['(Mercado nuevo y usado)','(New & Used Market)'],gear4music:['(Env\u00edos r\u00e1pidos UK)','(Fast UK Delivery)'],andertons:['(Soporte experto)','(Expert Support)'],musicstore:['(Garant\u00eda de 3 a\u00f1os)','(3-Year Warranty)'],amazon:['(Env\u00edo Prime)','(Prime Delivery)'],thomann:['(Devoluciones 30 d\u00edas)','(30-Day Returns)']};
      var isEs=tmgIsEsDoc();
      var dispNote='';
      var dispRow='<a data-store="'+curStore+'" href="'+aUrl+'"'+aAffAttr+' target="_blank" rel="noopener noreferrer sponsored" style="width:100%;box-sizing:border-box;flex:none;min-height:40px;display:flex;align-items:center;gap:8px;padding:8px 16px;min-height:40px;height:auto;flex-wrap:wrap;row-gap:2px;border-radius:12px;background:#333333;transition:transform .18s ease,background .18s ease,box-shadow .18s ease;color:#ffffff;text-decoration:none;font-size:15px;font-weight:800;border:none"><span style="white-space:nowrap;flex-shrink:0;'+gRowFont+'" class="shop-wm">'+gFlag(curStore)+(gText[curStore]||curStore)+'</span>'+dispNote+dispPriceSpan+'</a>';
      
       var orderArr=['amazon','reverb','zzounds','gear4music','andertons','musicstore'];
       var curIdx=orderArr.indexOf(curStore);
       var insertBefore=null;
       for(var oi=curIdx+1;oi<orderArr.length;oi++){var c=ml.querySelector('[data-store="'+orderArr[oi]+'"]');if(c){insertBefore=c;break;}}
       var tmpD=document.createElement('div');tmpD.innerHTML=dispRow;var dNode=tmpD.firstChild;
       if(insertBefore)ml.insertBefore(dNode,insertBefore);else ml.appendChild(dNode);
      }
    }
  });
  }
  function quickTarget(){
    var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
    var isUSTZ=/^America[\/](New_York|Chicago|Denver|Los_Angeles|Anchorage|Phoenix|Indiana|Detroit|Boise|Menominee|Kentucky|North_Dakota|Pangnirtung|Rankin_Inlet|Resolute|Yellowknife|Whitehorse|Dawson|Vancouver|Edmonton|Regina|Swift_Current|Winnipeg|Thunder_Bay|Nipigon|IQaluit|Moncton|St_Johns|Halifax|Glace_Bay|Blanc_Sablon|Atikokan|Goose_Bay|Nassau|Fortaleza|Bahia_Banderas|Curacao|Guadeloupe|Martinique|St_Barthelemy|St_Kitts|St_Lucia|St_Thomas|St_Vincent|Aruba|Turks_and_Caicos|Cayman|Bermuda|Puerto_Rico|Virgin)\\b/.test(tz);
    if(isUSTZ)return 'zzounds';
    if(/^Europe[/]London([/]|$)/.test(tz))return 'gear4music';
    return null;
  }
  function applyNow(T){
    if(T==='none')T='amazon';
    if(!T)return;
    doSwap(T);
  }
  var quick=quickTarget();
  if(quick)applyNow(quick);
  function geoZone(c){
    var MS={'AT':1,'BE':1,'BA':1,'BG':1,'HR':1,'CZ':1,'DK':1,'EE':1,'FI':1,'FR':1,'DE':1,'GR':1,'HU':1,'IE':1,'IT':1,'LV':1,'LT':1,'LU':1,'NL':1,'NO':1,'PL':1,'PT':1,'RO':1,'RU':1,'RS':1,'SI':1,'ZA':1,'ES':1,'SE':1,'CH':1,'TR':1};
    c=(c||'').toUpperCase();
    return c==='US' ? 'zzounds' : c==='GB' ? 'gear4music' : MS[c] ? 'musicstore' : 'none';
  }
  var gres=false;
  function gApply(c){
    if(!c||gres)return;
    c=(c||'').toUpperCase();
    if(c==='XX')return;
    gres=true;
    applyNow(geoZone(c));
  }
  function gTrace(){
    if(gres)return;
    var t=new XMLHttpRequest();
    t.open('GET','https://1.1.1.1/cdn-cgi/trace',true);
    t.timeout=4000;
    t.onload=function(){
      try{var m=/(?:^|\\n)loc=(\\S+)/.exec(t.responseText);if(m&&m[1]){gApply(m[1]);return;}}catch(e){}
      gTz();
    };
    t.onerror=t.ontimeout=function(){gTz();};
    t.send();
  }
  var y=new XMLHttpRequest();
  y.open('GET','https://ipinfo.io/json',true);
  y.timeout=4000;
  y.onload=function(){
    try{var r=JSON.parse(y.responseText);if(r&&r.country){gApply(r.country);return;}}catch(e){}
    gSecond();
  };
  y.onerror=y.ontimeout=function(){gSecond();};
  function gTz(){
    if(typeof gres!=='undefined'&&gres)return;
    var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
    if(/^Europe\\//.test(tz)){try{gres=true;}catch(e){}applyNow('musicstore');}
  }
  y.send();
  function gSecond(){
    if(gres)return;
    var q=new XMLHttpRequest();
    q.open('GET','https://ipapi.co/json/',true);
    q.timeout=4000;
    q.onload=function(){
      try{var r2=JSON.parse(q.responseText);if(r2&&r2.country_code){gApply(r2.country_code);return;}}catch(e){}
      gTrace();
    };
    q.onerror=q.ontimeout=function(){gTrace();};
    q.send();
  }
})();
</script>
</body>
</html>`;
}

function ko(strings, ...values) {
  return strings.reduce((acc, s, i) => acc + s + (values[i] || ''), '');
}

// ===== GENERATE =====
const outDir = path.join(dir, 'guides');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

var onlyIds = process.env.ONLY_GUIDES ? process.env.ONLY_GUIDES.split(',') : null;
// OVERRIDES POR GUIA: textos de tarjeta/facts especificos de UNA guia para productos que
// aparecen en varias (REGLA: cada guia tiene su texto unico; products.json NUNCA cambia por esto).
var GUIDE_PRODUCT_OVERRIDES = {
  'best-guitar-amps': {
    73: {
      desc: "The sound of British rock. 30 tube watts driven by two 12\" Celestion speakers. That characterful chime that defined The Beatles, Queen and half a century of English rock. Its Top Boost channel brings a presence that cuts through any mix. For guitarists chasing the sound that made history.",
      desc_es: "El sonido del rock británico. 30 vatios a válvulas movidos por dos altavoces Celestion de 12 pulgadas. Ese brillo con carácter que definió a The Beatles, Queen y medio siglo de rock inglés. Su canal Top Boost aporta una presencia que corta cualquier mezcla. Para guitarristas que buscan el sonido que hizo historia.",
      facts: [
        { icon: 'chip', value: 'Tube (4 x EL84)', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '30 W', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '2 x 12" Celestion', label: { en: 'Speaker', es: 'Altavoces' }, tone: 'good' },
        { icon: 'weight', value: '32.2 kg', label: { en: 'Weight', es: 'Peso' }, tone: 'good' }
      ]
    },
    557: {
      desc: "The Katana 50 built for live performance. It keeps the 50 watts and its custom-designed 12\" speaker, but adds exactly what gigging players asked for: full GA-FC and GA-FC EX footcontroller support, a dedicated line out to the desk, Stereo Expand to link a second Katana and a Power Amp In for your multi-effects board.",
      desc_es: "El Katana 50 pensado para el directo. Mantiene los 50 vatios y su altavoz de 12 pulgadas diseñado a medida, pero añade justo lo que pedían quienes tocan en vivo: compatibilidad total con pedaleras GA-FC y GA-FC EX, salida de línea directa a mesa, Stereo Expand para enlazar un segundo Katana y entrada Power Amp In para conectar tu pedalera multiefectos.",
      facts: [
        { icon: 'chip', value: 'Digital modeling', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '50 W (0,5 W mín.)', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '1 x 12"', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' },
        { icon: 'weight', value: '11.7 kg', label: { en: 'Weight', es: 'Peso' }, tone: 'good' }
      ]
    },
    9059: {
      desc: "The world's best-selling tube combo. 40 watts with a 12\" Celestion A-Type speaker, three footswitchable channels (Normal, Drive and More Drive), an improved spring reverb, an effects loop and the two-button footswitch included. A stage standard that pairs wonderfully with pedals.",
      desc_es: "El combo a válvulas más vendido del mundo. 40 vatios con un altavoz Celestion A-Type de 12\", tres canales seleccionables por pedal (Normal, Drive y More Drive), reverb de muelles mejorada, bucle de efectos y pedal conmutador de dos botones incluido. Un estándar en cualquier escenario que se lleva de maravilla con los pedales.",
      facts: [
        { icon: 'chip', value: 'Tube (2 x 6L6)', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '40 W', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '1 x 12" Celestion A-Type', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' },
        { icon: 'weight', value: '18.6 kg', label: { en: 'Weight', es: 'Peso' }, tone: 'good' }
      ]
    },
    74: {
      desc: "The rock classic, brought up to date. 40 tube watts with a 12\" Celestion V-Type speaker. Its two channels (Classic Gain and Ultra Gain) cover everything from clean blues to the hardest rock. This is the Marshall sound you know: punchy mids, good crunch and that unmistakable British roar.",
      desc_es: "El clásico de rock, puesto al día. 40 vatios a válvulas con un altavoz Celestion V-Type de 12 pulgadas. Sus dos canales (Classic Gain y Ultra Gain) cubren desde un blues limpio hasta el rock más duro. Es el sonido Marshall de siempre: medios con pegada, buen crujido y ese rugido británico inconfundible.",
      facts: [
        { icon: 'chip', value: 'Tube (4 x EL84)', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '40 W (20 W)', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '1 x 12" Celestion V-type', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' },
        { icon: 'weight', value: '22.9 kg', label: { en: 'Weight', es: 'Peso' }, tone: 'good' }
      ]
    },
    503: {
      desc: "The most complete wireless desktop amp. 30 W of true stereo with two 3.5\" speakers and good low-end response. It carries a built-in wireless receiver, effects, Bluetooth and a rechargeable battery so you can practice anywhere in the house with studio sound and zero cables in between.",
      desc_es: "El ampli de escritorio inalámbrico más completo. 30 W en estéreo real con dos altavoces de 3,5\" y buena respuesta en graves. Lleva receptor inalámbrico integrado, efectos, Bluetooth y batería recargable para practicar en cualquier rincón de casa con sonido de estudio y cero cables por medio.",
      facts: [
        { icon: 'chip', value: 'Desktop modeling', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '30 W estéreo', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '2 x 3,5"', label: { en: 'Speaker', es: 'Altavoces' }, tone: 'good' },
        { icon: 'battery', value: '~5 h', label: { en: 'Battery', es: 'Batería' }, tone: 'good' }
      ]
    },
    294: {
      desc: "A 50 W stereo smart amp designed to enjoy practicing at home. It creates automatic accompaniments while you play, downloads thousands of sounds from its cloud, works as a Bluetooth speaker or records straight to your computer over USB-C. It includes a mic input in a compact size ideal for the desk.",
      desc_es: "Un ampli inteligente de 50 W en estéreo pensado para disfrutar practicando en casa. Crea acompañamientos automáticos mientras tocas, descarga miles de sonidos desde su nube, úsalo como altavoz Bluetooth o graba directo al ordenador por USB-C. Incluye entrada de micro en un tamaño compacto ideal para la mesa.",
      facts: [
        { icon: 'chip', value: 'Smart modeling', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '50 W estéreo', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '2 x 4"', label: { en: 'Speaker', es: 'Altavoces' }, tone: 'good' },
        { icon: 'weight', value: '5.5 kg', label: { en: 'Weight', es: 'Peso' }, tone: 'good' }
      ]
    },
    9061: {
      desc: "The undisputed king for playing on the street and traveling. A 50-watt stereo battery amp (25 W + 25 W) with two 8\" speakers and two tweeters. It offers four channels for guitar, voice and backing tracks, a connection to play along to songs from your phone, effects and up to 20 hours of battery life with eight AA batteries.",
      desc_es: "El rey indiscutible para tocar en la calle y viajar. Un ampli estéreo a pilas de 50 vatios (25 W + 25 W) con dos altavoces de 8\" y dos tweeters. Ofrece cuatro canales para guitarra, voz y pistas de acompañamiento, conexión para tocar sobre canciones del móvil, efectos y hasta 20 horas de autonomía con ocho pilas AA.",
      facts: [
        { icon: 'chip', value: 'Modeling, battery', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '50 W (25 + 25)', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '2 x 8" + tweeters', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' },
        { icon: 'battery', value: '8 pilas AA', label: { en: 'Battery', es: 'Batería' }, tone: 'good' }
      ]
    },
  },
  'blues-junior-vs-ac30': {
    71: {
      desc: "The quintessential compact tube combo. Its 15 watts through a 12\" Celestion A-Type speaker, three-band EQ, spring reverb and Fat button make it a studio and stage classic. From blues to jazz, it offers a warm, dynamic sound that responds instantly to your playing.",
      desc_es: "El combo compacto de válvulas por excelencia. Sus 15 vatios a través de un altavoz Celestion A-Type de 12 pulgadas, ecualización de tres bandas, reverb de muelles y botón Fat lo convierten en un clásico del estudio y el directo. Desde blues hasta jazz, ofrece un sonido cálido y dinámico que responde al instante a tu forma de tocar.",
      facts: [
        { icon: 'chip', value: 'Tube (2 x EL84)', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '15 W', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '1 x 12" Celestion A-Type', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' }
      ]
    },
    73: {
      desc: "The classic sound of British rock. It delivers 30 watts of tube power through two 12\" Celestion speakers, with the unmistakable chime that defined The Beatles and Queen. Its Top Boost channel brings a unique presence in any mix, ideal for guitarists chasing the sound that shaped rock history.",
      desc_es: "El sonido clásico del rock británico. Entrega 30 vatios de válvulas a través de dos altavoces Celestion de 12 pulgadas, con ese brillo inconfundible que definió a The Beatles y Queen. Su canal Top Boost aporta una presencia única en cualquier mezcla, ideal para guitarristas que buscan el sonido que marcó la historia del rock.",
      facts: [
        { icon: 'chip', value: 'Tube (4 x EL84)', label: { en: 'Type', es: 'Tipo' }, tone: 'good' },
        { icon: 'gauge', value: '30 W', label: { en: 'Power', es: 'Potencia' }, tone: 'good' },
        { icon: 'speaker', value: '2 x 12" Celestion G12M Greenback', label: { en: 'Speaker', es: 'Altavoz' }, tone: 'good' }
      ]
    }
  },
  'ew-iem-g4-twin-vs-psm300': {
    266: {
      desc: "Half-rack wireless stereo monitoring double pack made up of one SR IEM G4 transmitter, two EK IEM G4 bodypacks and two pairs of IE 4 earphones. It operates in the E band (823–865 MHz) with 42 MHz of tuning bandwidth, 1680 selectable frequencies, HDX compression and a range of up to 90 m (300 ft).",
      desc_es: "Pack doble de monitoreo estéreo inalámbrico de medio rack compuesto por un transmisor SR IEM G4, dos petacas EK IEM G4 y dos pares de auriculares IE 4. Opera en la banda E (823–865 MHz) con 42 MHz de ancho de banda de sintonización, 1680 frecuencias seleccionables, compresor HDX y alcance de hasta 90 m (300 ft).",
      bestFor: {en:"Duos & rehearsals",es:"Dúos y ensayos"},
      facts: [
        {"icon":"signal","value":"90 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    267: {
      desc: "Professional stereo in-ear monitoring system with a single-channel P3T transmitter, metal P3RA bodypack and SE215 earphones. It transmits 24-bit digital audio over a stable analogue RF link of up to 90 m (300 ft), with a 38 Hz – 15 kHz response, less than 0.5 % harmonic distortion and fast one-touch scanning.",
      desc_es: "Sistema profesional de monitoreo in-ear estéreo con transmisor P3T de un canal, petaca metálica P3RA y auriculares SE215. Transmite audio digital de 24 bits sobre un enlace RF analógico estable de hasta 90 m (300 ft), con respuesta de 38 Hz – 15 kHz, menos del 0,5 % de distorsión armónica y escaneo rápido con un toque.",
      bestFor: {en:"Start small, scale up",es:"Empezar y ampliar"},
      facts: [
        {"icon":"signal","value":"90 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    }
  },
  'atc-vs-genelec': {
    222: {
      desc: "3-way active monitor handbuilt in England with the legendary SM75-150 soft-dome midrange transducer. Its sealed enclosure with a 6.5-inch woofer and dual-suspension tweeter offers the utmost mid-frequency precision for mixing and mastering.",
      desc_es: "Monitor activo de 3 vías fabricado a mano en Inglaterra con el legendario transductor de medios de cúpula blanda SM75-150. Su recinto sellado con woofer de 6,5\" y tweeter de doble suspensión ofrece la máxima precisión en frecuencias medias para mezcla y masterización.",
      bestFor: {en:"Mixing and mastering reference",es:"Referencia de mezcla y masterización"},
      facts: [
        {"icon":"speaker","value":{"en":"6.5\" / 164 mm","es":"6,5\" / 164 mm"},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":{"en":"242 W total","es":"242 W en total"},"label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":{"en":"47 Hz – 25 kHz","es":"47 Hz – 25 kHz"},"label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    331: {
      desc: "Finnish 3-way point-source coaxial monitor with hidden woofers, minimal diffraction and 550 W of class D power. It reaches a maximum SPL of 113 dB and lets you adapt its acoustic response to any room via the GLM AutoCal DSP calibration system.",
      desc_es: "Monitor coaxial finlandés de 3 vías y fuente puntual con woofers ocultos, mínima difracción y 550 W de potencia en clase D. Alcanza un SPL máximo de 113 dB y permite adaptar su respuesta acústica a cualquier sala mediante el sistema de calibración DSP GLM AutoCal.",
      bestFor: {en:"Room-calibrated reference mixing",es:"Mezcla de referencia calibrada a la sala"},
      facts: [
        {"icon":"speaker","value":{"en":"Dual 8.6\" x 4\" obround","es":"Doble ovalado 8,6\" x 4\""},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":{"en":"550 W (250 W + 150 W + 150 W)","es":"550 W (250 W + 150 W + 150 W)"},"label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":{"en":"38 Hz – 20 kHz (±1.5 dB)","es":"38 Hz – 20 kHz (±1,5 dB)"},"label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'adam-vs-genelec': {
    21: {
      desc: "Latest-generation 2-way monitor with a 7-inch woofer and folded X-ART ribbon tweeter. It offers ultra-fast transient response, a 3D image, three Voicing equalisation profiles and a front bass-reflex port to place it close to the wall.",
      desc_es: "Monitor de 2 vías de última generación con woofer de 7 pulgadas y tweeter de cinta plegada X-ART. Ofrece respuesta a los transitorios ultrarrápida, imagen 3D, tres perfiles Voicing de ecualización y puerto bass-reflex frontal para colocarlo cerca de la pared.",
      bestFor: {en:"Detailed nearfield mixing",es:"Campo cercano con detalle"},
      facts: [
        {"icon":"speaker","value":"7\" MLM","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":{"en":"130 W RMS (110 W + 20 W)","es":"130 W RMS (110 W + 20 W)"},"label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":{"en":"44 Hz – 41 kHz","es":"44 Hz – 41 kHz"},"label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    22: {
      desc: "Reference studio monitor with a cast aluminium enclosure, 6.5-inch woofer and metal dome tweeter. Its Directivity Control waveguide orders the dispersion off the central axis, while the rear controls adjust bass and treble to your room.",
      desc_es: "Monitor de estudio de referencia con recinto de aluminio fundido, woofer de 6,5 pulgadas y tweeter de cúpula metálica. Su guía de ondas Directivity Control ordena la dispersión fuera del eje central, mientras que los controles traseros ajustan graves y agudos a tu sala.",
      bestFor: {en:"Small-room reference mixing",es:"Referencia en salas pequeñas"},
      facts: [
        {"icon":"speaker","value":{"en":"6.5\" / 165 mm","es":"6,5\" / 165 mm"},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":{"en":"90 W bass + 90 W treble","es":"90 W graves + 90 W agudos"},"label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":{"en":"48 Hz – 20 kHz (±2 dB)","es":"48 Hz – 20 kHz (±2 dB)"},"label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'best-monitors-for-small-rooms': {
    305: {
      desc: "4-inch near-field active monitor with an MMD waveguide and internal DSP engine. Compatible with the MA 1 measurement microphone, it automatically calibrates the response to your room to offer maximum precision on small desks.",
      desc_es: "Monitor activo de campo cercano de 4 pulgadas con guía de ondas MMD y motor DSP interno. Compatible con el micrófono de medición MA 1, calibra automáticamente la respuesta a tu habitación para ofrecer máxima precisión en escritorios pequeños.",
      bestFor: {en:"DSP-calibrated precision",es:"Precisión con calibración DSP"},
      facts: [
        {"icon":"speaker","value":"4\" (100 mm)","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"120 W cont. / 150 W peak","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"57 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    302: {
      desc: "Ultracompact 2-way pair that fits in any backpack. Its 3-inch woofers reach 107.3 dB of peak and go down to 42 Hz (-10 dB), adding the microphone and ARC 4 calibration software to tame untreated rooms.",
      desc_es: "Pareja ultracompacta de 2 vías que cabe en cualquier mochila. Sus woofers de 3 pulgadas alcanzan 107,3 dB de pico y bajan hasta 42 Hz (-10 dB), sumando el micrófono y el software de calibración ARC 4 para domar habitaciones sin tratar.",
      bestFor: {en:"Untreated desks",es:"Escritorios sin tratar"},
      facts: [
        {"icon":"speaker","value":"3\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"50 W RMS per speaker","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"42 Hz – 22 kHz (-10 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    372: {
      desc: "5-inch bi-amplified near-field monitor with an MDE cast aluminium enclosure and DCW waveguide. It offers 100 W of class D, an Iso-Pod mount and rear room switches, achieving ±2 dB linearity in compact studios.",
      desc_es: "Monitor de campo cercano biamplificado de 5 pulgadas con recinto de aluminio fundido MDE y guía de ondas DCW. Ofrece 100 W en clase D, soporte Iso-Pod e interruptores traseros de sala, logrando una linealidad de ±2 dB en estudios compactos.",
      bestFor: {en:"Pro reference monitoring",es:"Referencia profesional"},
      facts: [
        {"icon":"speaker","value":"5\" (130 mm)","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"100 W Class D (50 W + 50 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 25 kHz (-6 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    633: {
      desc: "5-inch bi-amplified monitor with a Kevlar cone, 55 W of class D and a slotted front port to place it against the wall. It includes a rear LCD screen with 25 equalisation profiles and three sound modes (Mix, Focus and Create).",
      desc_es: "Monitor biamplificado de 5 pulgadas con cono de Kevlar, 55 W en clase D y puerto ranurado frontal para pegarlo a la pared. Incorpora pantalla LCD trasera con 25 perfiles de ecualización y tres modos sonoros (Mix, Focus y Create).",
      bestFor: {en:"Budget DSP controls",es:"Controles DSP económicos"},
      facts: [
        {"icon":"speaker","value":"5\" Kevlar","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"55 W RMS (35 W + 20 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"54 Hz – 30 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    303: {
      desc: "Ultracompact 3-inch monitor that keeps the cast aluminium enclosure, ±2.5 dB precision and ISS saving mode of its bigger siblings. With 50 W of total power in just 19.5 cm, it is the ideal reference for minimal spaces.",
      desc_es: "Monitor ultracompacto de 3 pulgadas que conserva el recinto de aluminio fundido, la precisión de ±2,5 dB y el modo de ahorro ISS de sus hermanos mayores. Con 50 W totales en solo 19,5 cm, es la referencia ideal para espacios mínimos.",
      bestFor: {en:"Ultracompact reference",es:"Referencia ultracompacta"},
      facts: [
        {"icon":"speaker","value":"3\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"50 W (25 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"74 Hz – 20 kHz (±2.5 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    306: {
      desc: "Ultracompact desktop system that integrates the D-ART ribbon tweeter and 3.5-inch aluminium woofers with a double passive radiator. It delivers 240 W of peak per pair with direct USB-C connection and fits next to any laptop.",
      desc_es: "Sistema de escritorio ultracompacto que integra el tweeter de cinta D-ART y woofers de aluminio de 3,5 pulgadas con doble radiador pasivo. Entrega 240 W pico por pareja con conexión USB-C directa y cabe junto a cualquier portátil.",
      bestFor: {en:"Desk next to a bare wall",es:"Escritorio junto a pared"},
      facts: [
        {"icon":"speaker","value":"3.5\" aluminum","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"240 W peak (pair)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 23.2 kHz (-6 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    307: {
      desc: "Near-field monitor designed to work against the wall and the computer screen. It features 4.5-inch woofers, a front port, Boundary EQ filters against desk bounces and 160 W of class D with USB-C and Bluetooth connection.",
      desc_es: "Monitor de campo cercano diseñado para trabajar pegado a la pared y a la pantalla del ordenador. Equipa woofers de 4,5 pulgadas, puerto frontal, filtros Boundary EQ contra rebotes de mesa y 160 W en clase D con conexión USB-C y Bluetooth.",
      bestFor: {en:"Wall-adjacent near-field",es:"Campo cercano junto a pared"},
      facts: [
        {"icon":"speaker","value":"4.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"160 W Class D (pair)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"39 Hz – 25 kHz (-10 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    684: {
      desc: "5.25-inch bi-amplified monitor with 80 W of class AB, a front port and an EBM waveguide. Its narrow 60-degree vertical dispersion avoids desk bounces without relying on apps, going down to 48 Hz.",
      desc_es: "Monitor biamplificado de 5,25 pulgadas y 80 W en clase AB con puerto frontal y guía de ondas EBM. Su dispersión vertical estrecha de 60 grados evita los rebotes en el escritorio sin depender de apps, bajando hasta los 48 Hz.",
      bestFor: {en:"Wide budget sweet spot",es:"Punto ideal amplio"},
      facts: [
        {"icon":"speaker","value":"5.25\" woven composite","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W (45 W + 35 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"48 Hz – 20 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    116: {
      desc: "Renewed version of the classic 5-inch monitor with a silk-dome tweeter, front Slip Stream port and Image Control waveguide. Its 86 W of class D and 81 DSP room adjustments make it easy to adapt to small desks.",
      desc_es: "Versión renovada del clásico monitor de 5 pulgadas con tweeter de cúpula de seda, puerto frontal Slip Stream y guía de ondas Image Control. Sus 86 W en clase D y sus 81 ajustes DSP de sala permiten adaptarlo fácilmente a escritorios pequeños.",
      bestFor: {en:"Compact near-field mixing",es:"Campo cercano compacto"},
      facts: [
        {"icon":"speaker","value":"5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"86 W Class D (43 W + 43 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"55 Hz – 27 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    632: {
      desc: "5-inch reference standard with direct, revealing mids that help your mixes translate well to any system. Its 70 W of bi-amplification and the Room Control and High Trim controls trim the bass next to the wall.",
      desc_es: "Estándar de referencia de 5 pulgadas con medios directos y reveladores que ayudan a que tus mezclas se trasladen bien a cualquier equipo. Sus 70 W biamplificados y los controles Room Control y High Trim recortan los graves junto a la pared.",
      bestFor: {en:"Mix translation standard",es:"Estándar de traslación"},
      facts: [
        {"icon":"speaker","value":"5\" cone","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"70 W (45 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"54 Hz – 30 kHz (-10 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
,
    117: {
      desc: "6.5-inch monitor with excellent value for money, a front bass-reflex port and rear Boundary EQ switches. It avoids bass build-up next to the wall and offers a neutral 47 Hz to 21 kHz (±3 dB) response.",
      desc_es: "Monitor de 6,5 pulgadas con excelente relación calidad-precio, puerto bass-reflex frontal e interruptores traseros Boundary EQ. Evita la acumulación de graves junto a la pared y ofrece una respuesta neutra de 47 Hz a 21 kHz (±3 dB).",
      bestFor: {en:"Best value with front port",es:"Mejor calidad-precio con puerto frontal"},
      facts: [
        {"icon":"speaker","value":"6.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W (40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    308: {
      desc: "Compact reference monitor with two 3.5-inch woofers and a 1-inch tweeter in a D'Appolito design. It reduces desk and ceiling bounces at close distance, delivering 200 W RMS per pair with series ARC automatic calibration included.",
      desc_es: "Monitor de referencia compacto con dos woofers de 3,5 pulgadas y tweeter de 1 pulgada en diseño D'Appolito. Reduce los rebotes en mesa y techo a corta distancia, entregando 200 W RMS por pareja con calibración automática ARC incluida de serie.",
      bestFor: {en:"Desk and ceiling bounce control",es:"Control de rebotes en mesa y techo"},
      facts: [
        {"icon":"speaker","value":"2 x 3.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"200 W RMS (pair)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"36 Hz – 32 kHz (-10 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'hs8-vs-rokit-7': {
    19: {
      desc: "A true reference for mixing with precision. It mounts an 8-inch woofer, a 1-inch dome tweeter and rear controls to adapt it to your room. Its white cone goes low with firmness without needing a subwoofer, giving you a flat, uncoloured response so your mixes work well on any system, including the car.",
      desc_es: "Toda una referencia para mezclar con precisión. Monta un woofer de 8 pulgadas, tweeter de cúpula de 1 pulgada y controles traseros para adaptarlo a tu sala. Su cono blanco baja en graves con firmeza sin necesidad de subwoofer, ofreciéndote una respuesta plana y sin coloración para que tus mezclas funcionen bien en cualquier equipo, incluido el coche.",
      bestFor: {en:"Flat reference mixing",es:"Mezcla plana de referencia"},
      facts: [
        {"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"120 W (75 W + 45 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 24 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    20: {
      desc: "Active two-way studio monitor with a Kevlar cone, DSP equalisation and a front bass output. This fifth generation incorporates 32-bit processing with voicing modes and improved acoustic adjustment to compensate for placement problems in the room and achieve balanced mixes on any system.",
      desc_es: "Monitor de estudio activo de dos vías con cono de Kevlar, ecualización por DSP y salida de graves frontal. Esta quinta generación incorpora procesamiento de 32 bits con modos de sonoridad (Voicings) y ajuste acústico mejorado para compensar los problemas de colocación en sala y lograr mezclas equilibradas en cualquier sistema.",
      bestFor: {en:"Punchy rock & hip-hop",es:"Rock y hip-hop con pegada"},
      facts: [
        {"icon":"speaker","value":"7\" Kevlar","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"145 W RMS (97 W + 48 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 36 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'jbl-vs-kali': {
    116: {
      desc: "Renewed version of the classic compact 5-inch monitor, now with a front air output and Image Control waveguide. Its 86 W of power and 81 DSP adjustments make it easy to place close to the wall or on small desks without losing clarity.",
      desc_es: "Versión renovada del clásico monitor compacto de 5 pulgadas, ahora con salida de aire frontal y guía de ondas Image Control. Sus 86 W de potencia y sus 81 ajustes DSP facilitan colocarlo cerca de la pared o sobre escritorios pequeños sin perder claridad.",
      bestFor: {en:"Compact near-field mixing",es:"Campo cercano compacto"},
      facts: [
        {"icon":"speaker","value":"5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"86 W clase D (43 W + 43 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"55 Hz – 27 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    117: {
      desc: "Active studio monitor with a value-for-money ratio that is hard to beat. Its 6.5-inch woofer offers deep, defined bass, while its waveguide provides a very wide stereo image and its rear switches let you adapt it easily to any room.",
      desc_es: "Monitor de estudio activo con una relación calidad-precio difícil de superar. Su woofer de 6,5 pulgadas ofrece unos graves profundos y definidos, mientras que su guía de ondas proporciona una imagen estéreo muy amplia y sus interruptores traseros permiten adaptarlo fácilmente a cualquier habitación.",
      bestFor: {en:"Accurate on a budget",es:"Preciso y económico"},
      facts: [
        {"icon":"speaker","value":"6.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W (40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'acoustic-guitars-guide': {
    104: {
      desc: "The acoustic guitar that defined modern music. Solid Sitka spruce top, Indian rosewood back and sides. The standard by which all other acoustic guitars are measured. Fills a room without amplification and cuts through a band without needing a mic.",
      desc_es: "La guitarra acústica que definió la música moderna. Tapa maciza de abeto Sitka, fondo y aros de palo rosa de la India. El estándar con el que se miden todas las demás guitarras acústicas. Llena una sala sin amplificación y se oye por encima de una banda sin necesidad de micro."
    },
    452: {
      desc: "The elite of traditional tone. VTS torrefied Sitka spruce top, Liquidmetal tuners and hide glue construction. The aged tint and cream binding offer a vintage feel with modern playability. Delivers volume and bass that impress instantly.",
      desc_es: "La élite del tono tradicional. Tapa de abeto Sitka termotratada VTS, clavijas de Liquidmetal y ensamblada con cola animal. El tinte envejecido y el ribete color hueso ofrecen aire vintage con tacto moderno. Entrega un volumen y unos graves que impresionan al instante."
    },
    453: {
      desc: "The 42 style in its most balanced version. Orchestra-body with Sitka spruce top and Indian rosewood. Includes mother-of-pearl adornments, gold tuners and a very comfortable neck. Stands out for its clarity in the studio and when fingerpicking.",
      desc_es: "El estilo 42 en su versión más equilibrada. Caja tipo Orchestra con tapa de abeto Sitka y palosanto de la India. Incluye adornos de nácar, clavijeros dorados y un mástil muy cómodo. Destaca por su nitidez en estudio y al tocar con dedos."
    },
    454: {
      desc: "The most advanced in current acoustic design. Combines a redwood top with Hondurian rosewood and V-Class bracing. Its armrest bevel and lower cutaway offer great ergonomics. It carries an ES2 pickup to sound faithful when plugged in.",
      desc_es: "Lo más avanzado en diseño acústico actual. Combina tapa de secuoya con palosanto hondureño y refuerzos internos V-Class. Su rebaje para el brazo y el corte inferior aportan gran ergonomía. Lleva pastilla ES2 para sonar fiel al enchufarse."
    },
    456: {
      desc: "A historic icon made in Bozeman. Pairs a torrefied Adirondack spruce top with a mahogany body and hide glue. Recovers that warm, round, classic sound of the nineteen forties. Hand-built, it is ideal for accompanying the voice.",
      desc_es: "Un icono histórico fabricado en Bozeman. Une tapa de abeto Adirondack tostado con cuerpo de caoba y cola animal. Recupera ese sonido cálido, redondo y clásico de los años cuarenta. Construida artesanalmente, resulta ideal para acompañar la voz."
    },
    457: {
      desc: "The undisputed queen of large acoustics. Jumbo body of figured maple with Sitka spruce top and hand-carved bracing. Its classic bridge and decorated pickguard define a legendary aesthetic. Delivers a powerful, crystal-clear sound on stage.",
      desc_es: "La reina indiscutible de las acústicas grandes. Cuerpo jumbo de arce rizado con tapa de abeto Sitka y varetaje tallado a mano. Su puente clásico y golpeador decorado definen una estética mítica. Entrega un sonido potente y cristalino en el escenario."
    },
    455: {
      desc: "Maximum exclusivity caring for every detail. Uses top-grade selected redwood and Hondurian rosewood. Integrates V-Class architecture along with the ES2 amplification system. A lutherie masterpiece with great resonance for collectors.",
      desc_es: "Exclusividad máxima cuidando cada detalle. Emplea maderas seleccionadas de secuoya y palosanto hondureño de primer nivel. Integra arquitectura V-Class junto con el sistema de amplificación ES2. Una obra de lutería con gran resonancia para coleccionistas."
    }
  },
  'budget-mics': {
    1056: {
      desc: "Pencil condenser designed for natural acoustic detail. Its class A circuit and ultra-thin diaphragm capture guitars, pianos and cymbals with balanced highs. Offers 16 dBA of self-noise, -20 dB pad and 80 Hz filter; requires 48 V phantom.",
      desc_es: "Condensador tipo lápiz pensado para un detalle acústico natural. Su circuito de clase A y diafragma ultrafino capturan guitarras, pianos y platos con agudos equilibrados. Ofrece 16 dBA de ruido propio, pad de -20 dB y filtro de 80 Hz; requiere phantom de 48 V."
    }
  },
  'stage-wireless': {
    93: {
      desc: "Professional digital wireless system with an EW-D EM receiver, handheld mic with 835 capsule and ME 2 lavalier bodypack. Offers 134 dB of dynamic range, 1.9 ms of latency, management from the Smart Assist app and 100-metre range.",
      desc_es: "Sistema inalámbrico digital profesional con receptor EW-D EM, micrófono de mano con cápsula 835 y petaca con solapa ME 2. Ofrece 134 dB de rango dinámico, 1,9 ms de latencia, gestión desde la app Smart Assist y alcance de 100 metros."
    },
    91: {
      desc: "The industry standard for affordable dual-channel simultaneous wireless systems. Includes two handheld mics with PG58 capsules, one-step automatic scanning and up to 14 hours of reliable runtime on AA batteries.",
      desc_es: "El estándar de la industria para sistemas inalámbricos asequibles de doble canal simultáneo. Incluye dos micrófonos de mano con cápsula PG58, escaneo automático en un paso y hasta 14 horas de autonomía con pilas AA de forma fiable."
    },
    92: {
      desc: "Professional wireless used on tours worldwide with True Diversity reception to avoid dropouts. Offers 42 MHz of bandwidth, a very clear e935 vocal capsule and a robust metal chassis; works on a single channel.",
      desc_es: "Inalámbrico profesional usado en giras de todo el mundo con recepción True Diversity para evitar cortes. Ofrece 42 MHz de ancho de banda, cápsula vocal e935 de gran claridad y chasis metálico robusto; funciona en un solo canal."
    },
    95: {
      desc: "Digital handheld wireless system that transmits the e835 capsule's sound without noise or interference. Its UHF technology offers 56 MHz of bandwidth, fast automatic setup and remote control from the Smart Assist app.",
      desc_es: "Sistema inalámbrico digital de mano que transmite el sonido de la cápsula e835 sin ruido ni interferencias. Su tecnología UHF ofrece 56 MHz de ancho de banda, configuración rápida automática y control remoto desde la app Smart Assist."
    }
  },
  'beginner-guitar': {
    459: {
      desc: "The most recommended classical guitar for beginners. Combines a spruce top and meranti body with a 650 mm scale for a warm tone. Its nylon strings are very soft on the fingers and hold tuning well through every lesson.",
      desc_es: "La guitarra clásica más recomendada para principiantes. Combina tapa de abeto y cuerpo de meranti con escala de 650 mm para dar un tono cálido. Sus cuerdas de nylon son muy suaves para los dedos y mantienen bien la afinación en cada clase."
    },
    314: {
      desc: "The electro-acoustic version of the famous FG800. Adds a cutaway and the System 66 preamp with tuner and 3-band EQ over a solid spruce top. Ideal for playing plugged in or recording at home without losing its natural sound.",
      desc_es: "La versión electroacústica de la famosa FG800. Añade un corte cutaway y el previo System 66 con afinador y EQ de 3 bandas sobre tapa maciza de abeto. Resulta ideal para tocar enchufada o grabar en casa sin perder su sonido natural."
    },
    553: {
      desc: "A crossover guitar with a solid spruce top and mahogany body. Unites the softness of nylon strings with a narrow 43 mm neck and rounded edges. Very comfortable to start with if you have small hands or come from electric.",
      desc_es: "Una guitarra crossover con tapa maciza de abeto y cuerpo de caoba. Une la suavidad de las cuerdas de nylon con un mástil estrecho de 43 mm y bordes redondeados. Es muy cómoda para empezar si tienes manos pequeñas o vienes de la eléctrica."
    },
    295: {
      desc: "Carbon-fibre electric guitar with a built-in 10 W speaker and DSP effects to play without an amp. Includes an ES1 Pro preamp with four presets (clean, overdrive, crunch, lead) and two Alnico II and Alnico V humbucker pickups.",
      desc_es: "Guitarra eléctrica de fibra de carbono con altavoz integrado de 10 W y efectos DSP para tocar sin amplificador. Incluye previo ES1 Pro con cuatro presets (clean, overdrive, crunch, lead) y dos pastillas humbucker de Alnico II y Alnico V."
    }
  },
  'best-beginner-electric-guitar': {
    313: {
      desc: "The short-scale electric ideal for kids and small hands. Combines a lightweight alder body with a slim C-shaped maple neck that softens the strings. Its two ceramic single-coil pickups deliver a bright, very versatile sound.",
      desc_es: "La eléctrica de escala corta ideal para niños y manos pequeñas. Combina un cuerpo ligero de álamo con un mástil de arce delgado en forma de C que ablanda las cuerdas. Sus dos pastillas simples cerámicas entregan un sonido brillante muy versátil."
    },
    309: {
      desc: "The official entry point to the Fender universe at a very tight price. Offers a lightweight alder body, slim C neck, three single-coil pickups with a 5-way selector and tremolo. Comfortable, light and holds tuning to get started.",
      desc_es: "La puerta de entrada oficial al universo Fender con un precio muy ajustado. Ofrece cuerpo ligero de álamo, mástil delgado en C, tres pastillas simples con selector de 5 posiciones y trémolo. Es cómoda, ligera y mantiene la afinación para empezar."
    }
  },
  'martin-d28-vs-taylor-314': {
    8: {
      desc: "The 300-series benchmark with a Sitka spruce top and solid sapele body. Its scalloped V-Class bracing improves bass and volume, while the Action Control neck makes adjustments easy. Includes the Claria system to sound natural when plugged in.",
      desc_es: "El referente de la serie 300 con tapa de abeto Sitka y cuerpo de sapeli macizo. Su refuerzo V-Class festoneado mejora los graves y el volumen, mientras el mástil Action Control facilita los ajustes. Incluye el sistema Claria para sonar natural al enchufarse."
    }
  },
  'slg200s-vs-gs-mini': {
    272: {
      desc: "The steel-string Silent Guitar with a full 634 mm scale and removable frame for playing with headphones. Its SRT preamp offers tuner, reverb, chorus and aux input. Runs on two AA batteries and lets you practise at night without disturbing anyone.",
      desc_es: "La Silent Guitar de cuerdas de acero con escala completa de 634 mm y marco desmontable para tocar con auriculares. Su previo SRT ofrece afinador, reverb, chorus y entrada auxiliar. Funciona con dos pilas AA y permite practicar de noche sin molestar a nadie."
    },
    271: {
      desc: "A compact acoustic that keeps Taylor's full voice in a reduced size. Combines a solid Sitka spruce top with laminated sapele back and sides and a comfortable 597 mm scale. Includes a padded gig bag and needs no batteries or cables to play.",
      desc_es: "Una acústica compacta que conserva la voz completa de Taylor en un tamaño reducido. Combina tapa maciza de abeto Sitka con fondo y aros de sapeli laminado y una cómoda escala de 597 mm. Incluye funda acolchada y no necesita pilas ni cables para tocar."
    }
  },
  'best-nylon-guitars-for-beginners': {
    1060: {
      desc: "Taylor's proposal for playing nylon strings with maximum comfort. Its solid torrefied spruce top and walnut body deliver a warm tone with good attack. The Grand Concert body with carved armrest and ES-N electronics makes long sessions easy.",
      desc_es: "La propuesta de Taylor para tocar cuerdas de nylon con máxima comodidad. Su tapa maciza de abeto torrefactado y cuerpo de nogal entregan un tono cálido con buen ataque. El cuerpo Grand Concert con reposabrazos tallado y electrónica ES-N facilita largas sesiones."
    },
    1065: {
      desc: "Combines a spruce top and mahogany body to offer a warm, balanced nylon tone. Incorporates a Venetian cutaway, Takamine TP-E preamp with tuner and traditional classical dimensions. A very practical option for studying or playing amplified.",
      desc_es: "Combina tapa de abeto y cuerpo de caoba para ofrecer un tono de nylon cálido y equilibrado. Incorpora corte cutaway veneciano, previo Takamine TP-E con afinador y medidas clásicas tradicionales. Es una opción muy práctica para estudiar o tocar amplificado."
    },
    553: {
      desc: "A crossover guitar with a solid spruce top and mahogany body. Unites the softness of nylon strings with a narrow 43 mm neck and rounded edges. Very comfortable to start with if you have small hands or come from playing electric guitar.",
      desc_es: "Una guitarra crossover con tapa maciza de abeto y cuerpo de caoba. Une la suavidad de las cuerdas de nylon con un mástil estrecho de 43 mm y bordes redondeados. Es muy cómoda para empezar si tienes manos pequeñas o vienes de tocar la guitarra eléctrica."
    },
    1062: {
      desc: "A narrow-box electro-classical with a cutaway designed for live use. Its spruce top, sapele back and 46 mm nut are very comfortable for electric guitarists. The slim profile avoids feedback and connects directly to any system.",
      desc_es: "Una electroclásica de caja estrecha con corte cutaway pensada para el directo. Su tapa de abeto, fondo de sapeli y cejuela de 46 mm resultan muy cómodos para guitarristas eléctricos. El perfil delgado evita acoples y se conecta directo a cualquier equipo."
    }
  },
  'best-studio-monitors-under-150': {
    1048: {
      desc: "4.5-inch woven-fibre woofer and silk dome with 50 W RMS in Class AB. Goes down to 65 Hz (-3 dB), the deepest bass in its range, and includes a front tone control and placement switch in an MDF cabinet.",
      desc_es: "Woofer de fibra tejida de 4,5 pulgadas y cúpula de seda con 50 W RMS en Clase AB. Baja hasta 65 Hz (-3 dB), el grave más profundo de su gama, e incluye control de tono frontal y selector de ubicación en recinto de MDF."
    },
    1043: {
      desc: "4.5-inch black Kevlar woofer and 1-inch silk tweeter (69 Hz – 22 kHz) with 50 W RMS total. Incorporates rear bass and treble controls, a precise waveguide and foam isolation bases in the box.",
      desc_es: "Woofer de Kevlar negro de 4,5 pulgadas y tweeter de seda de 1 pulgada (69 Hz – 22 kHz) con 50 W RMS totales. Incorpora controles traseros de graves y agudos, guía de ondas precisa y bases aislantes de espuma en la caja."
    },
    1049: {
      desc: "3.5-inch fibreglass woofer and 1-inch silk dome with 64 W in Class D. Includes an advanced waveguide to stabilise the stereo image, rear equalisation (70 Hz / 12 kHz) and Bluetooth 5.3.",
      desc_es: "Woofer de fibra de vidrio de 3,5 pulgadas y cúpula de seda de 1 pulgada con 64 W en Clase D. Incluye guía de ondas avanzada para estabilizar la imagen estéreo, ecualización trasera (70 Hz / 12 kHz) y Bluetooth 5.3."
    },
    1042: {
      desc: "3.5-inch woven-composite woofer and 1-inch silk tweeter with 50 W in Class AB (80 Hz – 20 kHz). Stands out for its rear ±6 dB controls centred at 100 Hz and 10 kHz, plus its foam bases.",
      desc_es: "Woofer de compuesto tejido de 3,5 pulgadas y tweeter de seda de 1 pulgada con 50 W en Clase AB (80 Hz – 20 kHz). Destaca por sus controles traseros de ±6 dB centrados a 100 Hz y 10 kHz, además de sus bases de espuma.",
      bestFor: {en:"Cheapest true near-field",es:"Campo cercano económico"}
    },
    1046: {
      desc: "3.5-inch woven-fibre woofer and silk tweeter with 50 W RMS in Class AB. Combines a front tone dial, rear placement switch, standard isolation pads, headphone jack and TRS and RCA inputs.",
      desc_es: "Woofer de fibra tejida de 3,5 pulgadas y tweeter de seda con 50 W RMS en Clase AB. Combina dial de tono frontal, selector trasero de ubicación, almohadillas aislantes de serie, toma de auriculares y entradas TRS y RCA."
    },
    1052: {
      desc: "4-inch woofer and 1-inch silk dome with 50 W RMS in Class AB (68 Hz – 20 kHz) in a dense MDF box. Offers an elliptical waveguide, dedicated subwoofer output, headphone jack and bass boost.",
      desc_es: "Woofer de 4 pulgadas y cúpula de seda de 1 pulgada con 50 W RMS en Clase AB (68 Hz – 20 kHz) en caja de MDF denso. Ofrece guía de ondas elíptica, salida dedicada para subwoofer, toma de auriculares y refuerzo de graves."
    }
  },
  'studio-subwoofers-setup': {
    468: {
      desc: "German DSP-controlled subwoofer with a 10-inch ELFF woofer and 180 W amplifier that goes down to 18 Hz (±3 dB). Doubles the sound pressure of the KH 750 DSP, manages multichannel systems up to 7.1.4 and includes automatic MA 1 calibration.",
      desc_es: "Subwoofer alemán controlado por DSP con woofer ELFF de 10 pulgadas y amplificador de 180 W que baja hasta 18 Hz (±3 dB). Duplica la presión sonora del KH 750 DSP, gestiona sistemas multicanal hasta 7.1.4 e incluye calibración automática MA 1."
    },
    337: {
      desc: "German sealed-enclosure subwoofer with a 10-inch ELFF driver, 256 W in Class D and extension down to 16 Hz. Its bass manager with four routing modes and the automatic MA 1 calibration centralise any Neumann system.",
      desc_es: "Subwoofer alemán de recinto sellado con altavoz ELFF de 10 pulgadas, 256 W en Clase D y extensión hasta 16 Hz. Su gestor de graves con cuatro modos de enrutamiento y la calibración automática MA 1 centralizan cualquier sistema Neumann."
    },
    470: {
      desc: "Handbuilt in England, it mounts a 15-inch driver in a 120-litre sealed box with 300 W MOSFET in Class AB. Without DSP or digital menus, it delivers fast analogue bass down to 20 Hz (-6 dB) and 113 dB continuous for wide rooms.",
      desc_es: "Fabricado a mano en Inglaterra, monta un altavoz de 15 pulgadas en caja sellada de 120 litros con 300 W MOSFET en Clase AB. Sin DSP ni menús digitales, entrega graves analógicos rápidos hasta 20 Hz (-6 dB) y 113 dB continuos para salas amplias."
    },
    481: {
      desc: "Sealed stereo system with two opposed 8-inch drivers mechanically joined to cancel vibrations in the box. Offers 500 W per unit (1,000 W total), goes down to 25 Hz (-3 dB) and includes a fixed analogue 80 Hz high-pass filter.",
      desc_es: "Sistema estéreo sellado con dos altavoces opuestos de 8 pulgadas unidos mecánicamente para cancelar vibraciones en la caja. Ofrece 500 W por unidad (1.000 W en total), baja hasta 25 Hz (-3 dB) e incluye filtro paso alto analógico fijo a 80 Hz."
    },
    480: {
      desc: "Smart 12-inch subwoofer with 400 W in Class D that goes down to 19 Hz. Integrates distributed bass management for 7.1 systems and automatic GLM AutoCal network calibration, ideal for commercial rooms and Dolby Atmos post-production.",
      desc_es: "Subwoofer inteligente de 12 pulgadas con 400 W en Clase D que baja hasta 19 Hz. Integra gestión distribuida de graves para sistemas 7.1 y calibración automática GLM AutoCal en red, ideal para salas comerciales y postproducción en Dolby Atmos."
    },
    479: {
      desc: "French model with a 13-inch handbuilt \"W\" composite cone and 600 W RMS BASH Class G stage. Reaches 125 dB of peak without air noise thanks to its front laminar port and includes a bypass pedal for mastering.",
      desc_es: "Modelo francés con cono compuesto \"W\" de 13 pulgadas ensamblado a mano y etapa BASH en Clase G de 600 W RMS. Alcanza 125 dB de pico sin ruidos de aire gracias a su puerto laminar frontal e incluye pedal de bypass para masterización."
    }
  },
  'studio-subwoofers': {
    192: {
      desc: "8-inch active subwoofer designed to integrate with HS-series monitors. It mounts a 150 W amplifier, goes down to 22 Hz with great precision and includes rear crossover and phase-inversion controls.",
      desc_es: "Subwoofer activo de 8 pulgadas diseñado para integrarse con monitores de la serie HS. Monta un amplificador de 150 W, desciende hasta los 22 Hz con gran precisión e incluye controles traseros de cruce e inversión de fase."
    },
    191: {
      desc: "10-inch active subwoofer with a glass and aramid cone, 160 W Class D stage and a four-position crossover switch. Reaches 27 Hz with 117 dB of peak and a front port to integrate with any nearby monitor.",
      desc_es: "Subwoofer activo de 10 pulgadas con cono de vidrio y aramida, etapa en Clase D de 160 W y selector de cruce de cuatro posiciones. Alcanza los 27 Hz con 117 dB de pico y puerto frontal para integrarse con cualquier monitor cercano."
    },
    301: {
      desc: "The most compact model in the guide: combines a 6.5-inch driver with two passive radiators to go down to 25 Hz. Includes automatic ARC X acoustic calibration and USB and Bluetooth connectivity for small desks.",
      desc_es: "El modelo más compacto de la guía: combina un altavoz de 6,5 pulgadas con dos radiadores pasivos para bajar hasta 25 Hz. Incluye calibración acústica automática ARC X y conectividad USB y Bluetooth para escritorios pequeños."
    },
    300: {
      desc: "Compact subwoofer with two opposed 6.5-inch drivers that cancel box vibrations and offer the push of a 10-inch cone. Its 400 W in Class D go down to 27 Hz with a selectable crossover and 120 dB of peak.",
      desc_es: "Subwoofer compacto con dos altavoces opuestos de 6,5 pulgadas que cancelan las vibraciones de la caja y ofrecen el empuje de un cono de 10 pulgadas. Sus 400 W en Clase D bajan hasta 27 Hz con cruce seleccionable y 120 dB de pico."
    },
    193: {
      desc: "Compact 10-inch alternative with a floor-firing driver and 130 W Class D stage. Offers a 28 Hz to 120 Hz response, adjustable crossover filter, XLR and RCA connections and a narrow format that fits under the desk.",
      desc_es: "Alternativa compacta de 10 pulgadas con altavoz orientado hacia el suelo y etapa en Clase D de 130 W. Ofrece respuesta de 28 Hz a 120 Hz, filtro de cruce ajustable, conexiones XLR y RCA y un formato estrecho que cabe bajo la mesa."
    }
  },
  'monitor-setup': {
    647: {
      desc: "Calibration software that adjusts the sound to ±0.5 dB at your listening position. Includes a calibrated microphone, over 500 headphone profiles and works with any speaker brand without needing closed hardware.",
      desc_es: "Programa de calibración que ajusta el sonido a ±0,5 dB en tu punto de escucha. Incluye micrófono calibrado, más de 500 perfiles de auriculares y funciona con cualquier marca de altavoces sin necesidad de hardware cerrado."
    },
    19: {
      desc: "A true standard for mixing with precision. It mounts an 8-inch driver, a 1-inch tweeter and rear controls to adapt the bass to the room. Its white cone drops with firmness and helps your mixes sound good on any system.",
      desc_es: "Todo un estándar para mezclar con precisión. Monta un altavoz de 8 pulgadas, tweeter de 1 pulgada y controles traseros para adaptar los graves a la habitación. Su cono blanco baja con firmeza y ayuda a que tus mezclas suenen bien en cualquier equipo.",
      facts: [{"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},{"icon":"gauge","value":"120W (75W + 45W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},{"icon":"freq","value":"38 Hz – 30 kHz (−10 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}]
    },
    59: {
      desc: "Height-adjustable steel columns (677–1,132 mm) that support up to 35 kg, with insulating rubber feet and an internal guide to hide cables. They place the tweeters at ear height taking up very little floor space.",
      desc_es: "Columnas de acero regulables en altura (677–1.132 mm) que soportan hasta 35 kg, con patas de goma aislantes y guía interna para ocultar los cables. Sitúan los tweeters a la altura de tus oídos ocupando muy poco espacio en el suelo."
    },
    645: {
      desc: "6.5-inch active monitor with a front bass-reflex port, aluminium tweeter and Class D bi-amplification (55 W + 30 W). It offers XLR, TRS and RCA inputs and is the ideal option when you have to put the desk against the wall.",
      desc_es: "Monitor activo de 6,5 pulgadas con puerto bass-reflex delantero, tweeter de aluminio y biamplificación en Clase D (55 W + 30 W). Ofrece entradas XLR, TRS y RCA y es la opción ideal cuando tienes que pegar la mesa a la pared."
    },
    646: {
      desc: "A pair of desk isolation stands that cut desk vibrations and let you tilt the speakers up to 6.5 degrees towards your ears. They support up to 34 kg per side and combine ABS frames with steel tubes.",
      desc_es: "Pareja de soportes de aislamiento para escritorio que cortan las vibraciones de la mesa y permiten inclinar los altavoces hasta 6,5 grados hacia tus oídos. Soportan hasta 34 kg por lado y combinan marcos de ABS con tubos de acero."
    },
    648: {
      desc: "Plug-and-play USB measurement microphone with its own individual calibration file. 20 Hz to 20 kHz capture (±1 dB) at 24-bit and 48 kHz without needing an interface or phantom power, working with REW, Sonarworks and Dirac.",
      desc_es: "Micrófono USB de medición plug-and-play con su propio archivo de calibración individual. Captura de 20 Hz a 20 kHz (±1 dB) a 24 bits y 48 kHz sin necesitar interfaz ni alimentación phantom, funcionando con REW, Sonarworks y Dirac."
    },
    649: {
      desc: "Acoustic calibration package designed exclusively for Genelec SAM monitors. Includes a network adapter, reference microphone, stand, USB cable and GLM software with more than 20 filters and phase adjustment for subwoofers.",
      desc_es: "Paquete de calibración acústica diseñado exclusivamente para monitores Genelec SAM. Incluye adaptador de red, micrófono de referencia, soporte, cable USB y software GLM con más de 20 filtros y ajuste de fase para subwoofers."
    },
    650: {
      desc: "High-density foam pads (30.5 × 22.2 cm) designed to isolate large monitors on the desk. They offer five tilt angles between -8° and +8° to point at your ears and support up to 45 kg per box.",
      desc_es: "Almohadillas de espuma de alta densidad (30,5 × 22,2 cm) pensadas para aislar monitores grandes sobre la mesa. Ofrecen cinco ángulos de inclinación entre -8° y +8° para apuntar a tus oídos y soportan hasta 45 kg por caja."
    },
    651: {
      desc: "Robust fixed-height columns (96.5 cm) designed to hold heavy mid-field monitors of up to 34 kg. They incorporate three internal channels for cables and ballast, plus a base with pads and rubber feet.",
      desc_es: "Columnas robustas de altura fija (96,5 cm) diseñadas para sostener monitores pesados de campo medio de hasta 34 kg. Incorporan tres canales internos para cables y lastre, además de base con almohadillas y patas de goma."
    }
  },
  'kh750-vs-7050c': {
    337: {
      desc: "German sealed-enclosure subwoofer with a 10-inch ELFF driver, 256 W in Class D and extension down to 16 Hz. Its bass manager with four routing modes and automatic MA 1 calibration centralise any Neumann system.",
      desc_es: "Subwoofer alemán de recinto sellado con altavoz ELFF de 10 pulgadas, 256 W en Clase D y extensión hasta 16 Hz. Su gestor de graves con cuatro modos de enrutamiento y la calibración automática MA 1 centralizan cualquier sistema Neumann."
    },
    338: {
      desc: "Compact Finnish subwoofer that combines an 8-inch driver with Genelec's spiral bass-reflex enclosure (LSE) to reach down to 24 Hz without distortion. Its 130 W in Class D and analogue 5.1 management pair with 8010, 8020 and 8030 monitors.",
      desc_es: "Subwoofer finlandés compacto que combina un altavoz de 8 pulgadas con el recinto bass-reflex en espiral (LSE) de Genelec para bajar hasta 24 Hz sin distorsión. Sus 130 W en Clase D y gestión analógica 5.1 encajan con monitores 8010, 8020 y 8030."
    }
  },
  'best-headphones-for-mixing': {
    1050: {
      desc: "Open-back planar magnetic reference headphones co-designed with mix engineer Manny Marroquin. 90 mm Fluxor drivers, 5 Hz-50 kHz response, under 0.1% THD and a machined aluminium chassis at 495 g for long sessions. The open-back cups leak sound, ruling out tracking sessions.",
      desc_es: "Auriculares abiertos de referencia con drivers planares magnéticos, diseñados con el ingeniero de mezcla Manny Marroquin. Drivers Fluxor de 90 mm, respuesta de 5 Hz a 50 kHz, menos del 0,1% de THD y un chasis de aluminio mecanizado de 495 g para sesiones largas."
    },
    9049: {
      desc: "High-end dynamic open-back headphones with 40 mm magnesium transducers. They offer extraordinary response speed and stereo-image precision for critical mixing and mastering, and include a rigid case and spare pads.",
      desc_es: "Auriculares abiertos dinámicos de gama alta con transductores de magnesio de 40 mm. Ofrecen una velocidad de respuesta y una precisión en la imagen estéreo extraordinarias para mezcla crítica y mastering, e incluyen estuche rígido y almohadillas de repuesto."
    },
    1053: {
      desc: "Sennheiser's modern open-back studio reference: 38mm drivers, a wide and deep soundstage, and two sets of switchable earpads tuned for mixing or producing. The open-back design breathes like speakers, and the dearVR MIX-SE plugin helps check how mixes translate to other systems.",
      desc_es: "La referencia abierta moderna de Sennheiser: drivers de 38mm, escena sonora amplia y profunda, y dos juegos de almohadillas intercambiables para mezclar o producir. El diseño abierto respira como monitores, y el plugin dearVR MIX-SE ayuda a comprobar cómo traducen las mezclas en otros sistemas."
    },
    424: {
      desc: "Open-back studio reference headphones. Outstanding detail resolution, high-precision stereo imaging, and razor-sharp localization. TEC Award 2023 winner. It resolves detail, imaging and depth with monitor-like precision, and the stereo placement survives translation, though it wants a good amp and weighs 354 g.",
      desc_es: "Auriculares abiertos de referencia de estudio. Resolución de detalles excepcional, imagen estéreo de alta precisión y localización filosa. Ganador del TEC Award 2023. Resuelve detalle, imagen y profundidad como un monitor, y su colocación estéreo se mantiene, aunque pide buen amplificador y pesa 354 g."
    },
    603: {
      desc: "Beyerdynamic's renewed open-back reference with the new 30-ohm TESLA.45 transducers. They offer much more controlled, natural treble than the first generation, deep sub-bass and two sets of interchangeable pads for mixing or producing.",
      desc_es: "La referencia abierta renovada de Beyerdynamic con los nuevos transductores TESLA.45 de 30 ohmios. Ofrecen agudos mucho más controlados y naturales que en la primera generación, subgraves profundos y dos juegos de almohadillas intercambiables para mezclar o producir.",
      bestFor: {en:"Mixing and producing in open-back",es:"Mezcla y producción en abierto"}
    },
    422: {
      desc: "Open-back audiophile reference headphones. Natural, spatial imaging with excellent transient response. The classic choice for critical listening and mixing. Every part, from cable and pads to drivers, is replaceable, and the 300-ohm load rewards a dedicated headphone amplifier. The marble finish divides opinions.",
      desc_es: "Auriculares abiertos de referencia para audiófilos. Imagen natural y espacial con excelente respuesta transitoria. La elección clásica para escucha crítica y mezcla. Cada pieza, del cable a los drivers, es reemplazable, y los 300 ohmios piden un amplificador dedicado. El acabado mármol divide opiniones."
    },
    56: {
      desc: "Open-back mixing headphones with legendary bass extension. The spacious soundstage reveals reverb tails and stereo placement with surgical precision. The DT 770's open-back sibling. Sound leaks freely from the open rear, so they suit mixing and editing rather than vocal tracking.",
      desc_es: "Auriculares de mezcla abiertos con legendaria extensión de graves. El escenario sonoro espacioso revela colas de reverb y colocación estéreo con precisión quirúrgica. El hermano abierto del DT 770. El sonido se escapa por detrás; sirven para mezclar y editar, no para voces."
    },
    23: {
      desc: "The studio standard for closed-back tracking. It mounts 80-ohm drivers and very comfortable velvet pads for long sessions. Its cups block room noise and the clapboard, while the large transducers offer firm bass and very clear mids.",
      desc_es: "El estándar de estudio para grabación cerrada. Monta drivers de 80 ohmios y almohadillas de terciopelo muy cómodas para sesiones largas. Sus copas bloquean el ruido de sala y la claqueta, mientras los transductores grandes ofrecen graves firmes y medios muy claros."
    }
  },
  'budget-headphones': {
    26: {
      desc: "The classic radio and studio standard since 1991. They're closed-back, foldable and tremendously reliable for daily use. Their forward mids put vocals front and centre, exposing clicks, cuts or room noise when editing. Their fixed cable is worth looking after.",
      desc_es: "El estándar clásico de la radio y el estudio desde 1991. Son cerrados, plegables y tremendamente fiables para el uso diario. Sus medios adelantados ponen las voces en primer plano, dejando al descubierto chasquidos, cortes o ruido de sala al editar. Conviene cuidar su cable fijo."
    },
    198: {
      desc: "The most balanced model in Audio-Technica's M series. Their 40 mm transducers with CCAW voice coils offer a flat response ideal for mixing, while their foldable chassis, 90-degree swivelling cups and two detachable cables make them a very versatile portable tool.",
      desc_es: "El modelo más equilibrado de la serie M de Audio-Technica. Sus transductores de 40 mm con bobinas CCAW ofrecen una respuesta plana ideal para mezclar, mientras que su chasis plegable, sus copas giratorias de 90 grados y sus dos cables desmontables lo convierten en una herramienta portátil muy versátil."
    },
    419: {
      desc: "Monitoring closed-back headphones with outstanding acoustic isolation. They offer linear reproduction, a foldable design and a firm fit for long sessions. Their attenuation of up to 32 dB keeps out the clapboard and room noise, while their 64-ohm transducers deliver plenty of volume.",
      desc_es: "Auriculares cerrados de monitorización con un aislamiento acústico sobresaliente. Ofrecen una reproducción lineal, diseño plegable y ajuste firme para sesiones largas. Su atenuación de hasta 32 dB deja fuera la claqueta y el ruido de la sala, mientras sus transductores de 64 ohmios entregan volumen de sobra."
    },
    420: {
      desc: "Closed-back studio headphones with a precise, transparent sound. They feature 40 mm neodymium transducers, a detachable cable and a foldable structure. Their circumaural seal lets you track vocals without music leaking in, their response is very neutral and their replaceable pads extend their lifespan.",
      desc_es: "Auriculares de estudio cerrados con un sonido preciso y transparente. Incorporan transductores de neodimio de 40 mm, cable desmontable y estructura plegable. Su sellado circumaural permite grabar voces sin que se cuele la música, su respuesta es muy neutra y sus almohadillas recambiables alargan su vida útil."
    },
    426: {
      desc: "Reference open-back headphones with a natural, precise sound. Their angled transducers (E.A.R. technology) offer a wide soundstage in a light design of just 240 g. Their bass goes down to 20 Hz, their 120 ohms work from any interface and their velvet pads are very comfortable.",
      desc_es: "Auriculares abiertos de referencia con sonido natural y preciso. Sus transductores inclinados (tecnología E.A.R.) ofrecen una escena sonora amplia en un diseño ligero de solo 240 g. Sus graves bajan hasta 20 Hz, sus 120 ohmios funcionan desde cualquier interfaz y sus almohadillas de terciopelo resultan muy cómodas."
    },
    427: {
      desc: "The entry point to Audio-Technica's reference open-back series. Their 40 mm transducers offer a natural sound with defined bass, clear mids and soft treble, in an ultralight 210 g chassis with velvet pads. Their 36 ohms work without trouble on any interface or laptop.",
      desc_es: "La puerta de entrada a la serie abierta de referencia de Audio-Technica. Sus transductores de 40 mm ofrecen un sonido natural con graves definidos, medios claros y agudos suaves, en un chasis ultraligero de 210 g con almohadillas de terciopelo. Sus 36 ohmios funcionan sin problemas en cualquier interfaz o portátil."
    },
    428: {
      desc: "One of the best options to start in a home studio on a minimal budget. Their 50 mm semi-open transducers offer a clear sound with firm bass and defined treble, accompanied by a self-adjusting headband and very comfortable velvet pads for musicians and content creators.",
      desc_es: "Una de las mejores opciones para empezar en un estudio casero con presupuesto mínimo. Sus transductores semiabiertos de 50 mm ofrecen un sonido claro con graves firmes y agudos definidos, acompañados de una diadema autoajustable y almohadillas de terciopelo muy cómodas para músicos y creadores de contenido."
    },
    604: {
      desc: "A true semi-open studio classic since 1975. They feature 30 mm Varimotion transducers, a 55-ohm impedance compatible with any gear, a detachable mini-XLR cable and a self-adjusting headband. They offer a wider soundstage than any closed-back model at this price, although they come with a 3 m studio cable.",
      desc_es: "Todo un clásico semiabierto de estudio desde 1975. Montan transductores Varimotion de 30 mm, una impedancia de 55 ohmios compatible con cualquier equipo, cable desmontable mini-XLR y diadema autoajustable. Ofrecen una escena sonora más amplia que cualquier modelo cerrado de este precio, aunque llevan cable de estudio de 3 m."
    }
  },
  'dt770-vs-dt990': {
    23: {
      desc: "The studio standard for closed-back monitoring. They feature 80-ohm transducers, velvet pads and outstanding comfort for long sessions. Their sealed cups block room noise and keep the clapboard from leaking into the microphone, offering firm bass and clear mids.",
      desc_es: "El estándar de estudio para monitorización cerrada. Incorporan transductores de 80 ohmios, almohadillas de terciopelo y una comodidad sobresaliente para sesiones largas. Sus copas selladas bloquean el ruido de la sala y evitan que se cuele la claqueta en el micrófono, ofreciendo graves firmes y medios claros."
    },
    56: {
      desc: "Open-back mixing headphones with excellent bass extension and a wide soundstage that reveals reverb tails and the stereo panorama with great precision. They're the open-back version of the DT 770: they let sound escape out the back, making them ideal for mixing and editing, but not for tracking vocals.",
      desc_es: "Auriculares abiertos de mezcla con una excelente extensión en graves y una escena sonora amplia que revela las colas de reverberación y el panorama estéreo con gran precisión. Son la versión abierta de los DT 770: dejan escapar el sonido por detrás, por lo que son ideales para mezclar y editar, pero no para grabar voces."
    }
  },
  'hd490-pro-vs-dt990': {
    24: {
      desc: "Modern open-back reference for mixing. They feature 38 mm transducers, a wide, deep soundstage, two sets of interchangeable pads (for mixing or producing) and the dearVR MIX-SE plugin for reviewing the mix in virtual rooms. Their 130 ohms work without trouble from any interface or laptop.",
      desc_es: "Referencia abierta moderna para mezclar. Incorporan transductores de 38 mm, una escena sonora amplia y profunda, dos juegos de almohadillas intercambiables (para mezclar o producir) y el plugin dearVR MIX-SE para revisar la mezcla en salas virtuales. Sus 130 ohmios funcionan sin problemas desde cualquier interfaz o portátil."
    },
    56: {
      desc: "Open-back studio headphones with good bass extension and a wide soundstage that clearly reveals reverb tails and the stereo panorama. They're the open-back version of the DT 770: they let sound escape out the back, making them ideal for mixing and editing, but not for tracking vocals.",
      desc_es: "Auriculares abiertos de estudio con buena extensión en graves y una escena amplia que revela con nitidez las colas de reverberación y el panorama estéreo. Son la versión abierta de los DT 770: dejan escapar el sonido por detrás, por lo que son ideales para mezclar y editar, pero no para grabar voces."
    }
  },
  'k371-vs-mdr7506': {
    26: {
      desc: "The broadcast standard since 1991: closed-back, foldable and incredibly reliable. Used by professionals worldwide, their forward mids put vocals and dialogue front and centre, making clicks, cuts and room tone jump out instantly when editing. That said, their fixed cable requires careful handling.",
      desc_es: "El estándar del broadcast desde 1991: cerrados, plegables e increíblemente fiables. Usados por profesionales en todo el mundo, sus medios adelantados ponen voces y diálogos en primer plano, haciendo que chasquidos, cortes y el tono de sala salten al instante al editar. Eso sí, su cable fijo requiere tratarlo con cuidado."
    },
    57: {
      desc: "Tuned to the Harman curve to offer a natural, precise sound in closed-back headphones. They feature a foldable design, detachable cables and one of the most balanced frequency responses in their category. Their bass extension is deep but controlled, and they include a carrying case for comfortable transport anywhere.",
      desc_es: "Ajustados a la curva Harman para ofrecer un sonido natural y preciso en auriculares cerrados. Cuentan con diseño plegable, cables desmontables y una de las respuestas de frecuencia más equilibradas de su categoría. Su extensión de graves es profunda pero controlada, e incluyen funda de transporte para llevarlos cómodamente a cualquier parte."
    }
  },
  'm50x-vs-dt770': {
    23: {
      desc: "A studio classic for tracking. Their 80-ohm version has velvet pads and is incredibly comfortable for lasting through long sessions. Being closed-back, they hold back room noise and keep the clapboard from leaking into the mic, with defined bass and clear mids.",
      desc_es: "Todo un clásico para grabar en estudio. Su versión de 80 ohmios tiene almohadillas de terciopelo y es comodísima para aguantar sesiones largas. Al ser cerrados, frenan el ruido de la sala y evitan que la claqueta se cuele en el micro, con graves definidos y medios claros."
    },
    25: {
      desc: "A best-seller among producers and musicians. They have powerful bass, good treble brightness and fold up easily to carry anywhere. They include three detachable cables and their closed-back design isolates reasonably well for recording or producing at home.",
      desc_es: "Un superventas entre productores y músicos. Tienen graves potentes, buen brillo en agudos y se pliegan fácilmente para llevarlos a cualquier parte. Incluyen tres cables desmontables y su diseño cerrado aísla bastante bien para grabar o producir en casa."
    }
  },
  'm50x-vs-mdr7506': {
    25: {
      desc: "A best-seller among producers and musicians. They have powerful bass, good treble brightness and fold up flat to carry anywhere. They include three detachable cables and their closed-back design isolates reasonably well for recording or producing at home.",
      desc_es: "Un superventas entre productores y músicos. Tienen graves potentes, buen brillo en agudos y se pliegan hasta quedar planos para llevarlos a cualquier parte. Incluyen tres cables desmontables y su diseño cerrado aísla bastante bien para grabar o producir en casa."
    },
    26: {
      desc: "The broadcast standard since 1991: closed-back, foldable and very reliable. Used in studios worldwide, their forward mids put vocals and dialogue front and centre, making clicks, cuts and room tone jump out instantly when editing. That said, their fixed cable requires careful handling.",
      desc_es: "El estándar del broadcast desde 1991: cerrados, plegables y muy fiables. Usados en estudios de todo el mundo, sus medios adelantados ponen voces y diálogos en primer plano, haciendo que chasquidos, cortes y el tono de sala salten al instante al editar. Eso sí, su cable fijo requiere tratarlo con cuidado."
    }
  },
  'open-headphones': {
    56: {
      desc: "Open-back mixing headphones with great bass extension and a wide soundstage that exposes reverb tails and stereo planes in great detail. They're the open-back version of the DT 770 Pro: by letting sound escape out the back, they're designed for mixing and editing, not for tracking vocals.",
      desc_es: "Auriculares abiertos de mezcla con gran extensión de graves y una escena sonora amplia que deja al descubierto colas de reverb y planos estéreo con gran detalle. Es la versión abierta del DT 770 Pro: al dejar escapar el sonido por detrás, están pensados para mezclar y editar, no para grabar voces."
    },
    178: {
      desc: "Professional open-back reference headphones with 106 mm planar magnetic transducers that offer a precise, transparent sound with minimal distortion. 10 Hz to 50 kHz response, 103 dB sensitivity and 20-ohm impedance. Their suspension-strap headband distributes weight well in long sessions.",
      desc_es: "Auriculares abiertos de referencia profesional con transductores magneto-planares de 106 mm que ofrecen un sonido preciso, transparente y con una distorsión mínima. Respuesta de 10 Hz a 50 kHz, sensibilidad de 103 dB y 20 ohmios de impedancia. Su diadema con cinta de suspensión reparte bien el peso en sesiones largas."
    },
    422: {
      desc: "A reference classic both for studio and critical listening, with a natural stereo image and excellent transient response. Every part, from the cable to the capsules, is replaceable, although their 300 ohms ask for a dedicated amplifier. Their traditional design remains a true standard of neutrality.",
      desc_es: "Un clásico de referencia tanto para estudio como para escucha crítica, con imagen estéreo natural y excelente respuesta transitoria. Cada pieza, desde el cable hasta las cápsulas, es reemplazable, aunque sus 300 ohmios piden un amplificador dedicado. Su diseño tradicional sigue siendo todo un estándar de neutralidad."
    },
    423: {
      desc: "Professional reference open-back headphones with custom-designed 45 mm transducers and an acoustically transparent aluminium mesh housing. Detachable cable on both sides and featherweight. Their high impedance requires a dedicated amplifier, and their light clamping proves very comfortable for hours.",
      desc_es: "Auriculares abiertos de referencia profesional con transductores de 45 mm diseñados a medida y carcasa de malla de aluminio acústicamente transparente. Cable desmontable en ambos lados y peso pluma. Su alta impedancia requiere un amplificador dedicado, y su sujeción ligera resulta muy cómoda durante horas."
    },
    424: {
      desc: "Studio reference open-back headphones with exceptional resolution, high-precision stereo image and surgical localisation. Winner of the 2023 TEC Award. They resolve detail, planes and depth like a studio monitor, although they weigh 354 g and appreciate a good headphone output.",
      desc_es: "Auriculares abiertos de referencia de estudio con una resolución excepcional, imagen estéreo de alta precisión y localización quirúrgica. Ganador del TEC Award 2023. Resuelve el detalle, los planos y la profundidad como un monitor de estudio, aunque pesa 354 g y agradece una buena salida de auriculares."
    },
    602: {
      desc: "Studio open-back headphones with 48-ohm STELLAR.45 transducers that offer high, clean volume from any laptop, tablet or interface without an amplifier. Detailed, wide sound, detachable mini-XLR cables and velvet pads. Handmade in Germany.",
      desc_es: "Auriculares abiertos de estudio con transductores STELLAR.45 de 48 ohmios que ofrecen un volumen alto y limpio desde cualquier portátil, tablet o interfaz sin amplificador. Sonido detallado y amplio, cables mini-XLR desmontables y almohadillas de terciopelo. Fabricados a mano en Alemania."
    },
    603: {
      desc: "High-end open-back model with 45 mm TESLA.45 transducers and an easy-to-drive 30-ohm impedance. Includes two sets of velvet pads (production plus mixing and mastering), smoothed 8 kHz peak, detachable cables and hard case. Handmade in Germany.",
      desc_es: "Modelo abierto de gama alta con transductores TESLA.45 de 45 mm y una impedancia de 30 ohmios fácil de alimentar. Incluye dos juegos de almohadillas de terciopelo (producción más mezcla y mastering), pico de 8 kHz suavizado, cables desmontables y estuche rígido. Fabricados a mano en Alemania."
    },
    1053: {
      desc: "Sennheiser's modern open-back reference: 38 mm transducers, a wide, deep soundstage, and two sets of interchangeable pads for mixing or producing. Their open-back design offers a spatial feel close to monitors, and the dearVR MIX-SE plugin helps check how mixes translate to other systems.",
      desc_es: "La referencia abierta moderna de Sennheiser: transductores de 38 mm, escena sonora amplia y profunda, y dos juegos de almohadillas intercambiables para mezclar o producir. Su diseño abierto ofrece una sensación espacial cercana a unos monitores, y el plugin dearVR MIX-SE ayuda a comprobar cómo se trasladan las mezclas a otros sistemas."
    }
  },
  'best-drum-machine': {
    33: {
      desc: "A true standard for live performance. Combines the classic 808, 909 and 707 sounds with importing your own samples and advanced sequencing. Its faders, knobs and buttons let you play and vary patterns on the fly like an instrument, mixing imported samples with the classic kits.",
      desc_es: "Todo un estándar para el directo. Combina los sonidos clásicos de las 808, 909 y 707 with importación de samples propios and secuenciación avanzada. Sus faders, mandos y botones permiten tocar y variar patrones al vuelo como un instrumento, mezclando muestras importadas with los kits clásicos."
    },
    127: {
      desc: "Reference stereo drum machine and sampler, with 16 audio or MIDI tracks, Elektron's step sequencer, per-track overdrive and huge possibilities for transforming any sample. Its Overbridge integration lets you record independent tracks over USB to your computer.",
      desc_es: "Caja de ritmos y sampler estéreo de referencia, con 16 pistas de audio o MIDI, el secuenciador por pasos de Elektron, overdrive por pista y grandes posibilidades para transformar cualquier muestra. Su integración con Overbridge permite grabar pistas independientes por USB en tu ordenador."
    },
    129: {
      desc: "Standalone groovebox with built-in battery, four drum tracks, two polyphonic synthesizers and two MIDI tracks for controlling external gear without a computer. Includes reverb and delay effects, pattern chaining and microSD slot; it's one of the most intuitive options for starting out.",
      desc_es: "Groovebox autónoma with batería integrada, cuatro pistas de batería, dos sintetizadores polifónicos and dos pistas MIDI para controlar equipo externo sin ordenador. Incluye efectos de reverb and delay, encadenamiento de patrones and ranura microSD; es una de las opciones más intuitivas para empezar."
    },
    256: {
      desc: "The most recent standalone MPC: 8-core processor with four times the power of the previous generation, 7-inch touchscreen and 16 RGB pads. With MPC 3 OS it handles 16 stereo audio tracks and 32 plugins without using a computer.",
      desc_es: "La MPC autónoma más reciente: procesador de 8 núcleos con cuatro veces más potencia que la generación anterior, pantalla táctil de 7 pulgadas y 16 pads RGB. Con MPC 3 OS maneja 16 pistas de audio estéreo y 32 plugins sin usar ordenador."
    },
    610: {
      desc: "Pocket drum machine with Roland's ACB engines: classic 808, 909 and 606 sounds plus TB-303 bass in 6+1 tracks, 64 patterns and 4.5 hours of battery. At just 310 grams it fits in any backpack for getting ideas anywhere, although its controls are very small and it doesn't load samples.",
      desc_es: "Caja de ritmos de bolsillo with motores ACB de Roland: sonidos clásicos de 808, 909 y 606 más bajo TB-303 en 6+1 pistas, 64 patrones and 4,5 horas de batería. Con solo 310 gramos cabe en cualquier mochila para sacar ideas en cualquier sitio, aunque sus controles son muy pequeños and no carga samples."
    },
    612: {
      desc: "12-track hybrid drum machine and synthesizer (8 digital and 4 analog) with 37 different sound engines, 64-step sequencer with parameter locks and song mode. Combines analog punch with percussions and FM tones, its tracks serve to control external MIDI and Overbridge integrates it straight into your DAW.",
      desc_es: "Caja de ritmos y sintetizador híbrido de 12 pistas (8 digitales y 4 analógicas) con 37 motores de sonido distintos, secuenciador de 64 pasos con parameter locks and modo canción. Combina pegada analógica con percusiones and tonos FM, sus pistas sirven para controlar MIDI externo and Overbridge la integra directo en tu DAW."
    },
    613: {
      desc: "4-voice hybrid drum machine focused on techno: digital engines with independent analog filters per channel, analog BBD delay, 64 kits and a large panel with one knob per function and no menus. Its heavy metal chassis keeps it fixed in the studio and it doesn't let you load samples.",
      desc_es: "Caja de ritmos híbrida de 4 voces enfocada al techno: motores digitales con filtros analógicos independientes por canal, delay analógico BBD, 64 kits y un panel grande con un mando por función sin menús. Su chasis metálico pesado la mantiene fija en el estudio and no permite cargar samples."
    },
    614: {
      desc: "Ten 100% analog voices with independent Color control per instrument, 64-step polyrhythmic sequencer and distortion on the master output. Punchy rhythms instantly without screens or menus, with a live-modifiable FM percussion channel and roller and looper functions for improvising.",
      desc_es: "Diez voces 100 % analógicas with control Color independiente por instrumento, secuenciador polirrítmico de 64 pasos and distorsión en la salida general. Ritmos contundentes al instante sin pantallas ni menús, con un canal de percusión FM modificable en vivo and funciones roller and looper para improvisar."
    }
  },
  'best-hardware-samplers': {
    127: {
      desc: "Reference stereo drum machine and sampler, with 16 audio or MIDI tracks, Elektron's step sequencer, per-track overdrive and huge possibilities for transforming any sample. Its Overbridge integration lets you record independent tracks over USB to your computer.",
      desc_es: "Caja de ritmos y sampler estéreo de referencia, con 16 pistas de audio o MIDI, el secuenciador por pasos de Elektron, overdrive por pista y grandes posibilidades para transformar cualquier muestra. Su integración con Overbridge permite grabar pistas independientes por USB en tu ordenador."
    },
    188: {
      desc: "Akai's most complete portable MPC: 8-core processor, 8 GB of RAM, 128 GB of storage, pads with 3D expression, battery, speakers and built-in microphone. With the MPC 3 OS system and stem separation, it lets you produce entire songs without a computer.",
      desc_es: "La MPC portátil más completa de Akai: procesador de 8 núcleos, 8 GB de RAM, 128 GB de almacenamiento, pads con expresión 3D, batería, altavoces y micrófono integrados. Con sistema MPC 3 OS y separación de stems, permite producir canciones enteras sin ordenador."
    },
    255: {
      desc: "The reference sampler for lo-fi and live resampling. It keeps the classic 16-pad flow with batteries or USB-C and adds an OLED screen, 37 DJ-style effects, built-in microphone and speaker for recording and slicing sounds anywhere.",
      desc_es: "El sampler de referencia for lo-fi and resampling en directo. Mantiene el clásico flujo de 16 pads with pilas or USB-C y suma pantalla OLED, 37 efectos estilo DJ, micrófono and altavoz integrados para grabar and trocear sonidos en cualquier parte."
    },
    256: {
      desc: "The most recent standalone MPC: 8-core processor with four times the power of the previous generation, 7-inch touchscreen and 16 RGB pads. With MPC 3 OS it handles 16 stereo audio tracks and 32 plugins without using a computer.",
      desc_es: "La MPC autónoma más reciente: procesador de 8 núcleos con cuatro veces más potencia que la generación anterior, pantalla táctil de 7 pulgadas y 16 pads RGB. Con MPC 3 OS maneja 16 pistas de audio estéreo y 32 plugins sin usar ordenador."
    },
    257: {
      desc: "Akai portable sampler that brings the classic MPC60 workflow to a pocket format with battery. It includes 16 velocity-sensitive pads, a 2.4-inch color screen, microphone, speaker and direct USB-C sampling from your phone.",
      desc_es: "Sampler portátil de Akai que lleva el flujo clásico de la MPC60 a un formato de bolsillo with batería. Incluye 16 pads sensibles a la velocidad, pantalla a color de 2,4 pulgadas, micrófono, altavoz and muestreo directo por USB-C desde el móvil."
    },
    615: {
      desc: "Very light sampler and sequencer with live punch-in effects, pressure-sensitive keys and built-in microphone. Its 128 MB of memory can run short for long tracks and it has no song mode, but it's great for quick sketches.",
      desc_es: "Sampler y secuenciador muy ligero with efectos punch-in en vivo, teclas sensibles a la presión and micrófono integrado. Sus 128 MB de memoria pueden quedarse cortos for temas largos y no tiene modo canción, pero es genial for bocetos rápidos."
    },
    625: {
      desc: "Handheld portable tracker with stereo sampling, digital synthesis engines, 16 tracks, microphone and up to 8 hours of battery. At just 350 grams it fits in any backpack, although its vertical workflow with buttons asks for a few weeks of practice to master.",
      desc_es: "Tracker portátil de mano with sampling estéreo, motores de síntesis digital, 16 pistas, micrófono and hasta 8 horas de batería. Con solo 350 gramos cabe en cualquier mochila, aunque su flujo vertical with botones pide unas semanas de práctica para dominarlo."
    }
,
    619: {
      desc: "Akai's largest studio model, with a tilt-back 10.1-inch touchscreen, 16 motorized Q-Link knobs with OLED screens and 16 CV/Gate outputs. Its passive cooling keeps it completely silent for working without a computer next to sensitive microphones.",
      desc_es: "El modelo más grande de Akai para estudio, con pantalla táctil inclinable de 10,1 pulgadas, 16 mandos motorizados Q-Link con pantallas OLED y 16 salidas CV/Gate. Su refrigeración pasiva lo mantiene en completo silencio para trabajar sin ordenador junto a micrófonos sensibles."
    },
    620: {
      desc: "Groovebox and sampler for working without a computer, with a 16 GB factory library, Wi-Fi, Bluetooth and eight groups of 16 pads. Lets you change arrangements instantly live via Snapshots and connect as a full controller to the Maschine software in the studio.",
      desc_es: "Groovebox y sampler para trabajar sin ordenador, con librería de fábrica de 16 GB, Wi-Fi, Bluetooth y ocho grupos de 16 pads. Permite cambiar arreglos al instante en directo mediante Snapshots y conectarse como controlador completo al software Maschine en el estudio."
    },
    616: {
      desc: "MPC sampler and production hub with 37 full-size aftertouch keys, 16 velocity-sensitive pads and a 7-inch touchscreen. Includes CV/Gate outputs for external synthesizers and the MPC 3 OS system with linear sequencer.",
      desc_es: "Sampler y centro de producción MPC con 37 teclas de tamaño real con aftertouch, 16 pads sensibles a la velocidad y pantalla táctil de 7 pulgadas. Incluye salidas CV/Gate para sintetizadores externos y el sistema MPC 3 OS con secuenciador lineal."
    }
  },
  'best-samplers-drum-computers': {
    128: {
      desc: "Roland's classic ACB sounds (808, 909, 707, 500, 303, 505, 909) in a compact, affordable format. TR-REC sequencer, runs on six AA batteries or USB-C, and the easiest Roland drum machine to pick up and play.",
      desc_es: "Los sonidos ACB clásicos de Roland (808, 909, 707, 500, 303, 505, 909) en un formato compacto y asequible. Secuenciador TR-REC, funciona con seis pilas AA o USB-C, y la caja de ritmos Roland más fácil de coger y tocar."
    },
    129: {
      desc: "The most complete groovebox under $400: two polyphonic synths, four drum tracks, two MIDI tracks, 4-hour battery and a screenless workflow with 32 backlit pads. Its scene-chaining system is among the fastest to learn for building complete tracks.",
      desc_es: "La groovebox más completa por menos de $400: dos sintes polifónicos, cuatro pistas de batería, dos pistas MIDI, batería de 4 horas y un flujo sin pantallas con 32 pads retroiluminados. Su sistema de encadenamiento de escenas es de los más rápidos de aprender para montar temas completos."
    },
    257: {
      desc: "Akai's most portable sampler: classic MPC60 workflow with 16 velocity-sensitive pads, 2.4-inch color screen, built-in microphone, speaker and 5-hour battery. The easiest entry point to the MPC world.",
      desc_es: "El sampler más portátil de Akai: flujo clásico MPC60 con 16 pads sensibles a la velocidad, pantalla a color de 2,4 pulgadas, micrófono, altavoz y batería de 5 horas. La puerta de entrada más fácil al mundo MPC."
    },
    614: {
      desc: "Ten 100% analog voices with per-instrument Color control, 64-step polyrhythmic sequencer with roller and looper, and analog master distortion. Raw, organic character for rock, industrial and dark electronic.",
      desc_es: "Diez voces 100 % analógicas con control Color por instrumento, secuenciador polirrítmico de 64 pasos con roller y looper, y distorsión analógica master. Carácter crudo y orgánico para rock, industrial y electrónica oscura."
    },
    615: {
      desc: "Very light sampler with live punch-in effects, pressure-sensitive keys and built-in microphone. Its 128 MB of memory can run short for long tracks and it has no song mode, but it's great for quick sketches under $300.",
      desc_es: "Sampler muy ligero con efectos punch-in en vivo, teclas sensibles a la presión y micrófono integrado. Sus 128 MB de memoria pueden quedarse cortos para temas largos y no tiene modo canción, pero es genial para bocetos rápidos por menos de $300."
    },
    617: {
      desc: "Roland's granular engine in a pocket format. Record any sound, slice it into grains and process in real time with reverb, delay, filter and pitch. An experimental sound laboratory that fits in your hand.",
      desc_es: "El motor granular de Roland en formato bolsillo. Graba cualquier sonido, trocéalo en granos y procesa en tiempo real con reverb, delay, filtro y pitch. Un laboratorio de sonido experimental que cabe en la mano."
    },
    618: {
      desc: "The sampling half of the Circuit family: 16 velocity-sensitive pads for recording and resampling live, built-in per-track effects and a rechargeable battery. No synths, but a very direct tool for sampling on the go.",
      desc_es: "La mitad sampler de la familia Circuit: 16 pads sensibles a la velocidad para grabar y remuestrear en directo, efectos integrados por pista y batería recargable. Sin sintes, pero una herramienta muy directa para samplear sobre la marcha."
    },
    9050: {
      desc: "Faithful recreation of the legendary TR-909 with 11 analog-digital voices, per-sound tuning/attack/decay controls, dual-mode filter, 64-step sequencer and full MIDI/USB connectivity. The classic 909 sound without the vintage price.",
      desc_es: "Recreación fiel de la legendaria TR-909 con 11 voces analógico-digitales, controles de afinación/ataque/decay por sonido, filtro de doble modo, secuenciador de 64 pasos y conectividad MIDI/USB completa. El sonido 909 clásico sin el precio de una vintage."
    }
,
    621: {
      desc: "An 8-track groovebox with Yamaha's built-in effect engine (Reverb, Delay, Chorus, Comp/EQ), velocity-sensitive pads, a 5-inch touchscreen and a rechargeable battery. Sequences audio, MIDI and samples simultaneously in a portable format.",
      desc_es: "Groovebox de 8 pistas con el motor de efectos integrado de Yamaha (Reverb, Delay, Chorus, Comp/EQ), pads sensibles a la velocidad, pantalla táctil de 5 pulgadas y batería recargable. Secuencia audio, MIDI y samples simultáneamente en un formato portátil."
    }
  },
  'best-samplers-drum-computers': {
    129: {
      desc: "The most complete station under $400: two polyphonic synthesizers, four drum tracks, two MIDI tracks, a 4-hour rechargeable battery and direct screenless handling with 32 backlit pads. Its scene-chaining system is among the fastest to learn if you want to finish complete tracks.",
      desc_es: "La estación más completa por menos de $400: dos sintetizadores polifónicos, cuatro pistas de batería, dos pistas MIDI, batería recargable de 4 horas y un manejo directo sin pantallas con 32 pads retroiluminados. Su sistema para encadenar escenas es de los más rápidos de aprender si quieres terminar canciones enteras."
    },
    257: {
      desc: "Akai's most portable sampler: the classic MPC60 workflow with 16 velocity-sensitive pads, 2.4-inch color screen, microphone, speaker and 5 hours of battery. The simplest, cheapest entry point to the MPC world.",
      desc_es: "El sampler más portátil de Akai: el flujo clásico de la MPC60 con 16 pads sensibles a la velocidad, pantalla a color de 2,4 pulgadas, micrófono, altavoz y 5 horas de batería. La puerta de entrada más sencilla y económica al mundo MPC."
    },
    614: {
      desc: "Ten 100% analog sounds with per-instrument Color control, 64-step polyrhythmic sequencer with live rolls and loops, and analog distortion on the master output. Raw, organic punch ideal for rock, industrial and dark electronic.",
      desc_es: "Diez sonidos 100 % analógicos con control Color por instrumento, secuenciador polirrítmico de 64 pasos con redobles y bucles en directo, y distorsión analógica en la salida general. Pegada cruda y orgánica ideal para rock, industrial y electrónica oscura."
    },
    615: {
      desc: "Ultralight sampler with instant effects for live use, pressure-sensitive keys and built-in microphone. Its 128 MB of memory can run short for long tracks and it has no song mode, but it's tons of fun for quick sketches under $300.",
      desc_es: "Sampler ultraligero con efectos instantáneos para directo, teclas sensibles a la presión y micrófono integrado. Sus 128 MB de memoria se quedan cortos para proyectos largos y no tiene modo canción, pero es divertidísimo para montar bocetos rápidos por menos de $300."
    },
    617: {
      desc: "Roland's granular engine in a pocket format. Record any sound, slice it into grains and transform it in real time with reverb, delay, filter and pitch shift. An experimental sound laboratory that fits in the palm of your hand.",
      desc_es: "El motor granular de Roland en formato de bolsillo. Graba cualquier sonido, trocéalo en granos y transfórmalo en tiempo real con reverb, delay, filtro y cambio de tono. Un laboratorio de sonido experimental que cabe en la palma de la mano."
    },
    618: {
      desc: "The sampler version of the Circuit family: 32 velocity-sensitive pads for recording, slicing and resampling live, per-track effects and a rechargeable battery. No synthesizers, but a very agile tool for making beats on the go without looking at screens.",
      desc_es: "La versión sampler de la familia Circuit: 32 pads sensibles a la velocidad para grabar, cortar y remuestrear en directo, efectos por pista y batería recargable. No incluye sintetizadores, pero es una herramienta muy ágil para hacer beats sobre la marcha sin mirar pantallas."
    },
    621: {
      desc: "Portable 11-track station in a bar format with two synthesis engines (AWM2 and FM), seven drum tracks, sampler with built-in microphone and speaker, Yamaha effects and a rechargeable battery. A pocket studio controlled with physical knobs and a very visual mobile app.",
      desc_es: "Estación portátil de 11 pistas en formato barra con dos motores de síntesis (AWM2 y FM), siete pistas de batería, sampler con micrófono y altavoz integrados, efectos de Yamaha y batería recargable. Un estudio de bolsillo que se controla con perillas físicas y una aplicación móvil muy visual."
    },
    9050: {
      desc: "Faithful recreation of the legendary TR-909 with 11 analog-digital voices, dedicated tuning and decay controls per sound, dual-mode filter, 64-step sequencer and full MIDI and USB connectivity. The classic 909 punch without paying what an original costs.",
      desc_es: "Recreación fiel de la legendaria TR-909 con 11 voces analógico-digitales, controles dedicados de afinación y caída por sonido, filtro de doble modo, secuenciador de 64 pasos y conexión MIDI y USB completa. El golpe clásico de la 909 sin pagar lo que cuesta una original."
    }
  },
  'best-headphones': {
    178: {
      desc: "High-end open-back headphones with 106 mm planar magnetic transducers. They offer a fast, transparent, distortion-free sound, with very detailed bass for mastering. Their 20 ohms appreciate a good amplifier and their headband distributes their 612 grams well.",
      desc_es: "Auriculares abiertos de gama alta con transductores magnéticos planares de 106 mm. Ofrecen un sonido rápido, transparente y sin distorsión, con graves muy detallados para masterizar. Sus 20 ohmios agradecen un buen amplificador y su diadema reparte bien sus 612 gramos."
    },
    424: {
      desc: "Open-back studio reference and winner of the 2023 TEC Award. Its 38 mm drivers offer a level of detail and stereo imaging worthy of Neumann monitors. They require a quiet room and a good amplifier to unlock their full potential.",
      desc_es: "Referencia abierta de estudio ganadora del premio TEC 2023. Sus drivers de 38 mm ofrecen un nivel de detalle y una imagen estéreo dignos de unos monitores Neumann. Requieren una sala silenciosa y un buen amplificador para aprovechar todo su potencial."
    },
    1053: {
      desc: "Sennheiser's modern open-back reference: 38 mm drivers, a wide soundstage and two sets of interchangeable pads for mixing or producing. They're very light, easy to drive from any interface and include the dearVR MIX-SE plugin to check your mixes.",
      desc_es: "La referencia abierta moderna de Sennheiser: drivers de 38 mm, escena sonora amplia y dos juegos de almohadillas intercambiables para mezclar o producir. Son muy ligeros, fáciles de mover desde cualquier interfaz e incluyen el plugin dearVR MIX-SE para revisar tus mezclas."
    },
    23: {
      desc: "The studio standard for closed-back tracking. It mounts 80-ohm drivers and very comfortable velvet pads for long sessions. Its cups block room noise and the clapboard, while the large transducers offer firm bass and very clear mids.",
      desc_es: "El estándar de estudio para grabación cerrada. Monta drivers de 80 ohmios y almohadillas de terciopelo muy cómodas para sesiones largas. Sus copas bloquean el ruido de sala y la claqueta, mientras los transductores grandes ofrecen graves firmes y medios muy claros."
    },
    422: {
      desc: "An open-back classic for mixing and listening in detail since 1997. Its natural, fatigue-free treble makes mixes work well on any system. Its 300 ohms need a good amplifier and all its parts are replaceable.",
      desc_es: "Todo un clásico abierto para mezclar y escuchar con detalle desde 1997. Su sonido natural y sin fatiga en agudos hace que las mezclas funcionen bien en cualquier equipo. Sus 300 ohmios necesitan un buen amplificador y todas sus piezas son reemplazables."
    },
    423: {
      desc: "Professional, ultralight open-back headphones (just 199 grams). Their 45 mm drivers and metal-mesh cups offer a neutral, comfortable sound for mixing for hours. They include a dual detachable cable and require a powerful amplifier thanks to their 470 ohms.",
      desc_es: "Auriculares abiertos profesionales y ultraligeros (solo 199 gramos). Sus drivers de 45 mm y copas de malla metálica ofrecen un sonido neutro y cómodo para mezclar durante horas. Incluyen cable desmontable doble y requieren un amplificador potente por sus 470 ohmios."
    },
    25: {
      desc: "The world's most popular studio headphones. They stand out for their clarity, deep bass and foldable design to carry anywhere. Their balanced response makes long sessions pleasant without lying in the mix, and their firm fit works for tracking.",
      desc_es: "Los auriculares de estudio más populares del mundo. Destacan por su claridad, graves profundos y diseño plegable para llevarlos a cualquier parte. Su respuesta equilibrada hace agradables las sesiones largas sin engañar en la mezcla, y su sujeción firme sirve para grabar."
    },
    56: {
      desc: "Open-back headphones with deep bass and a wide soundstage that makes it easy to spot reverb tails and flaws. They're the open-back brother of the DT 770 Pro; they let sound escape from the back, so they suit mixing, not tracking vocals.",
      desc_es: "Auriculares abiertos con graves profundos y una escena amplia que permite detectar colas de reverb y fallos con facilidad. Son el hermano abierto de los DT 770 Pro; dejan escapar el sonido por detrás, así que sirven para mezclar, no para grabar voces."
    },
    57: {
      desc: "Tuned to the Harman curve for a natural sound in a closed-back format. They offer a foldable design, interchangeable cables and controlled bass, and include a case to carry them without taking up space.",
      desc_es: "Ajustados según la curva Harman para lograr un sonido natural en formato cerrado. Ofrecen diseño plegable, cables intercambiables y graves controlados, e incluyen funda para transportarlos sin ocupar espacio."
    },
    26: {
      desc: "A radio and studio standard since 1991. Closed-back, foldable and very reliable, used by technicians worldwide. Their presence-rich mids put voices and dialogue up front to catch mistakes when editing, although their fixed cable asks for care.",
      desc_es: "Un estándar de radio y estudio desde 1991. Cerrados, plegables y muy fiables, usados por técnicos en todo el mundo. Sus medios con presencia ponen voces y diálogos en primer plano para detectar fallos al editar, aunque su cable fijo pide cuidado."
    },
    609: {
      desc: "The entry point to the M series: 40 mm closed-back, 47 ohms and a fixed 3-metre cable at an unbeatable price. Their design blocks outside noise well for tracking vocals and their slight bass emphasis makes listening pleasant.",
      desc_es: "La puerta de entrada a la serie M: cerrados de 40 mm, 47 ohmios y cable fijo de 3 metros a un precio imbatible. Su diseño bloquea bien el ruido exterior para grabar voces y su ligero énfasis en graves hace agradable la escucha."
    },
    428: {
      desc: "An affordable option ideal for starting to mix at home. Their 50 mm semi-open drivers offer a wide soundstage with clear treble, while their self-adjusting headband and velvet pads are very comfortable during long working sessions.",
      desc_es: "Una opción económica ideal para empezar a mezclar en casa. Sus drivers semiabiertos de 50 mm ofrecen una escena sonora amplia con agudos claros, mientras su diadema autoajustable y almohadillas de terciopelo resultan muy cómodas durante sesiones largas de trabajo."
    },
    9048: {
      desc: "High-end closed-back headphones with 106 mm planar magnetic drivers. They offer a fast, clean, distortion-free sound with excellent isolation for tracking or mixing without outside noise. Their 20 ohms perform well and their headband distributes their 677 grams.",
      desc_es: "Auriculares cerrados de gama alta con drivers magnéticos planares de 106 mm. Ofrecen un sonido rápido, limpio y sin distorsión, con un aislamiento excelente para grabar o mezclar sin ruidos externos. Sus 20 ohmios rinden bien y su diadema reparte sus 677 gramos."
    }
  },
  'tracking-headphones': {
    605: {
      desc: "High-end closed-back model with 38 mm neodymium drivers, 150-ohm impedance and more than 34 dB of isolation. It offers the neutrality typical of Neumann monitors in a foldable machined-aluminum chassis with two detachable cables included.",
      desc_es: "Modelo cerrado de gama alta con drivers de neodimio de 38 mm, 150 ohmios de impedancia y más de 34 dB de aislamiento. Ofrece la neutralidad propia de los monitores Neumann en un chasis plegable de aluminio mecanizado con dos cables desmontables incluidos.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"150 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"38 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    23: {
      desc: "The studio standard for closed-back tracking. It mounts 80-ohm drivers and very comfortable velvet pads for long sessions. Its cups block room noise and the clapboard, while the large transducers offer firm bass and very clear mids.",
      desc_es: "El estándar de estudio para grabación cerrada. Monta drivers de 80 ohmios y almohadillas de terciopelo muy cómodas para sesiones largas. Sus copas bloquean el ruido de sala y la claqueta, mientras los transductores grandes ofrecen graves firmes y medios muy claros.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"80 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"45 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    421: {
      desc: "Closed-back reference headphones with exclusive cone technology. They provide precision, neutrality and good control over the whole spectrum with excellent isolation. Their bass goes down without smearing, the mids are natural and the treble avoids harshness, with a light, comfortable headband.",
      desc_es: "Auriculares cerrados de referencia con tecnología exclusiva de cono. Brindan precisión, neutralidad y buen control sobre todo el espectro con un excelente aislamiento. Sus graves bajan sin emborronar, los medios son naturales y los agudos evitan la aspereza, con diadema ligera y cómoda."
    },
    9047: {
      desc: "Closed-back studio headphones with 40 mm drivers, 32-ohm impedance and great passive isolation. Their defined mids put the voice up front without leaks into the microphone, and they include a reversible detachable cable, replaceable memory-foam pads and calibration software.",
      desc_es: "Auriculares cerrados de estudio con drivers de 40 mm, impedancia de 32 ohmios y gran aislamiento pasivo. Sus medios definidos ponen la voz en primer plano sin fugas al micrófono, e incluyen cable desmontable reversible, almohadillas viscoelásticas reemplazables y software de calibración."
    },
    25: {
      desc: "The world's most popular studio headphones. They stand out for their clarity, deep bass and foldable design to carry anywhere. Their balanced response makes long sessions pleasant without lying in the mix, and their firm fit works for tracking.",
      desc_es: "Los auriculares de estudio más populares del mundo. Destacan por su claridad, graves profundos y diseño plegable para llevarlos a cualquier parte. Su respuesta equilibrada hace agradables las sesiones largas sin engañar en la mezcla, y su sujeción firme sirve para grabar.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"38 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"45 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    9046: {
      desc: "Closed-back headphones optimised for critical listening and vocal tracking. They feature 40 mm neodymium drivers, 40-ohm impedance, a detachable locking cable and well-sealing pads. Their defined mids keep the voice clear without leaks into the microphone.",
      desc_es: "Auriculares cerrados optimizados para escucha crítica y grabación de voces. Cuentan con drivers de neodimio de 40 mm, impedancia de 40 ohmios, cable desmontable con cierre y almohadillas de gran sellado. Sus medios definidos mantienen la voz clara sin fugas al micrófono."
    },
    419: {
      desc: "Closed-back headphones with great ability to block outside noise. They offer precise, linear sound, a foldable design and comfortable fit for long sessions. Their 32 dB of attenuation keeps out the clapboard and room noise, with plenty of volume.",
      desc_es: "Auriculares cerrados con gran capacidad para bloquear el ruido exterior. Ofrecen sonido preciso y lineal, diseño plegable y ajuste cómodo para jornadas largas. Sus 32 dB de atenuación dejan fuera la claqueta y el ruido de sala, con volumen de sobra.",
      bestFor: {"en":"Isolation in noisy environments","es":"Aislamiento en entornos ruidosos"},
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"64 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"40 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    26: {
      desc: "A radio and studio standard since 1991. Closed-back, foldable and very reliable, used by technicians worldwide. Their presence-rich mids put voices and dialogue up front to catch mistakes when editing, although their fixed cable asks for care.",
      desc_es: "Un estándar de radio y estudio desde 1991. Cerrados, plegables y muy fiables, usados por técnicos en todo el mundo. Sus medios con presencia ponen voces y diálogos en primer plano para detectar fallos al editar, aunque su cable fijo pide cuidado.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"63 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"40 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    57: {
      desc: "Tuned to the Harman curve for a very natural sound in a closed-back format. They have a foldable design, detachable cables and a very flat response in their category. Their bass is deep but controlled, and the folding cups with pouch make transport easy.",
      desc_es: "Ajustados según la curva Harman para lograr un sonido muy natural en formato cerrado. Tienen diseño plegable, cables desmontables y una respuesta muy plana en su categoría. Sus graves son profundos pero controlados, y las copas plegables con funda facilitan el transporte.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"32 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"50 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    },
    198: {
      desc: "The model with the flattest response in Audio-Technica's M series. Its 40 mm drivers offer a neutral sound ideal for catching mistakes while recording, while its foldable design, swivelling cups and two detachable cables make them very practical.",
      desc_es: "El modelo con respuesta más plana dentro de la serie M de Audio-Technica. Sus drivers de 40 mm ofrecen un sonido neutro ideal para detectar fallos al grabar, mientras su diseño plegable, copas giratorias y dos cables desmontables los hacen muy prácticos.",
      facts: [{"icon":"headphones","value":"Closed-back","label":{"en":"Type","es":"Tipo"},"tone":"good"},{"icon":"gauge","value":"35 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},{"icon":"cone","value":"40 mm","label":{"en":"Driver size","es":"Tamaño del driver"},"tone":"good"}]
    }
  },
  'budget-monitors': {
    19: {
      desc: "8-inch active monitor with a 1-inch dome tweeter, 120 W bi-amplified and rear Room Control and High Trim selectors. It delivers a transparent, reliable response for mixing with confidence in any home studio.",
      desc_es: "Monitor activo de 8 pulgadas con tweeter de cúpula de 1 pulgada, 120 W biamplificados y selectores traseros Room Control y High Trim. Entrega una respuesta transparente y fiable para mezclar con seguridad en cualquier estudio doméstico.",
      bestFor: {en:"Flat reference mixing",es:"Mezcla plana de referencia"},
      facts: [
        {"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"120 W (75 W + 45 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 24 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    199: {
      desc: "3-way coaxial monitor with a point-source soundstage that combines an 8-inch cone with a 4-inch midrange and 1-inch tweeter. Its 140 W tri-amplified system delivers linearity, low distortion and great definition for demanding home studios.",
      desc_es: "Monitor coaxial de 3 vías con escena de fuente puntual que une un cono de 8 pulgadas con un medio de 4\" y agudo de 1\". Su sistema triamplificado de 140 W brinda linealidad, baja distorsión y gran definición para estudios domésticos exigentes.",
      bestFor: {en:"Project-studio detail",es:"Detalle en home studio"},
      facts: [
        {"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"140 W (60 W + 40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    645: {
      desc: "6.5-inch active monitor with a Slatefiber carbon-fibre cone and an inverted aluminium dome tweeter. Its 80 W of class D and double front bass-reflex port offer open mids and controlled bass under $500 per unit.",
      desc_es: "Monitor activo de 6,5 pulgadas con cono de fibra de carbono Slatefiber y tweeter de cúpula invertida de aluminio. Sus 80 W en clase D y su doble puerto bass-reflex frontal ofrecen medios abiertos y graves controlados por debajo de $500 la unidad.",
      bestFor: {en:"Natural mids and tonal balance",es:"Medios naturales y equilibrio tonal"},
      facts: [
        {"icon":"speaker","value":"6.5\" Slatefiber","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W clase D (55 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"40 Hz – 22 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    117: {
      desc: "Studio speaker with a great balance between cost and performance, featuring a 6.5-inch cone and rear filters for wall or desk. It offers a quiet front output, deep bass and a natural tonal balance in any room.",
      desc_es: "Altavoz de estudio con gran equilibrio entre coste y rendimiento, dotado de cono de 6,5 pulgadas y filtros traseros para pared o mesa. Ofrece salida delantera silenciosa, graves profundos y un balance tonal natural en cualquier habitación.",
      bestFor: {en:"Accurate on a budget",es:"Preciso y económico"},
      facts: [
        {"icon":"speaker","value":"6.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W (40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    9045: {
      desc: "7-inch bi-amplified monitor that incorporates the brand's characteristic U-ART ribbon tweeter and HPS waveguide. It delivers 70 W of class D, deep bass down to 39 Hz (-6 dB) and great high-frequency definition without breaking the budget.",
      desc_es: "Monitor biamplificado de 7 pulgadas que incorpora el característico tweeter de cinta U-ART de la marca y guía de ondas HPS. Entrega 70 W en clase D, graves profundos hasta 39 Hz (-6 dB) y gran definición en agudos sin superar el presupuesto.",
      bestFor: {en:"High-frequency definition",es:"Definición en agudos"},
      facts: [
        {"icon":"speaker","value":"7\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"70 W clase D (50 W + 20 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"39 Hz – 25 kHz (-6 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    303: {
      desc: "Ultracompact 3-inch monitor made in Finland with an edgeless cast aluminium chassis and a flat ±2.5 dB response. With 50 W of class D and automatic ISS power-on, it offers professional precision in just 19.5 cm of height.",
      desc_es: "Monitor ultracompacto de 3 pulgadas fabricado en Finlandia con chasis de aluminio fundido sin bordes y respuesta plana de ±2,5 dB. Con 50 W en clase D y encendido automático ISS, ofrece precisión profesional en apenas 19,5 cm de altura.",
      bestFor: {en:"Ultracompact precision",es:"Precisión ultracompacta"},
      facts: [
        {"icon":"speaker","value":"3\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"50 W clase D (25 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"74 Hz – 20 kHz (±2.5 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    20: {
      desc: "7-inch bi-amplified monitor with Kevlar cones, a front output and a rear screen with DSP adjustment. Its graphic profiles let you adapt the sound to untreated rooms, delivering firm bass and punch for modern production.",
      desc_es: "Monitor biamplificado de 7 pulgadas con conos de Kevlar, salida delantera y pantalla trasera con ajuste DSP. Sus perfiles gráficos permiten adaptar el sonido a cuartos sin tratar, entregando graves firmes y pegada para producción actual.",
      bestFor: {en:"Punchy rock & hip-hop",es:"Rock y hip-hop con pegada"},
      facts: [
        {"icon":"speaker","value":"7\" Kevlar","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"145 W RMS (97 W + 48 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 36 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    116: {
      desc: "Updated edition of the classic 5-inch speaker with a silk dome, a front output and a wide waveguide. Its 86 W of class D and 81 DSP presets make it easy to set up on desks and in small rooms.",
      desc_es: "Edición actualizada del clásico altavoz de 5 pulgadas con cúpula de seda, salida delantera y guía de ondas amplia. Sus 86 W en clase D y sus 81 preajustes DSP permiten configurarlo con facilidad en escritorios y cuartos pequeños.",
      bestFor: {en:"Compact near-field mixing",es:"Campo cercano compacto"},
      facts: [
        {"icon":"speaker","value":"5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"86 W clase D (43 W + 43 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"55 Hz – 27 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'best-monitors': {
    19: {
      desc: "Reference mixing standard with an 8-inch white-cone woofer, 1-inch dome tweeter and rear room controls. It offers a flat, honest response that goes low with authority and helps your mixes sound good on any system.",
      desc_es: "Estándar de referencia para mezcla con woofer de cono blanco de 8 pulgadas, tweeter de cúpula de 1 pulgada y controles traseros de sala. Ofrece una respuesta plana y honesta que baja con autoridad y facilita que tus mezclas suenen bien en cualquier equipo.",
      bestFor: {en:"Flat reference mixing",es:"Mezcla plana de referencia"},
      facts: [
        {"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"120 W (75 W + 45 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":{"en":"47 Hz – 24 kHz (-3 dB)","es":"47 Hz – 24 kHz (-3 dB)"},"label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    331: {
      desc: "Finnish 3-way point-source coaxial monitor with hidden woofers, minimal diffraction and 550 W of class D power. It reaches a maximum SPL of 113 dB and lets you adapt its acoustic response to any room via the GLM AutoCal DSP calibration system.",
      desc_es: "Monitor coaxial finlandés de 3 vías y fuente puntual con woofers ocultos, mínima difracción y 550 W de potencia en clase D. Alcanza un SPL máximo de 113 dB y permite adaptar su respuesta acústica a cualquier sala mediante el sistema de calibración DSP GLM AutoCal.",
      bestFor: {en:"Critical pro-studio mixing",es:"Mezcla crítica en estudio"},
      facts: [
        {"icon":"speaker","value":{"en":"Dual 8.6\" x 4\" obround","es":"Doble ovalado 8,6\" x 4\""},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"550 W (250 W + 150 W + 150 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"38 Hz – 20 kHz (±1.5 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    1072: {
      desc: "2.5-way active monitor for professional studios with two 6.5-inch W-cone woofers and a pure beryllium inverted-dome tweeter. It delivers 250 W RMS, huge dynamic headroom and Focus mode to instantly check how your mixes translate on small systems.",
      desc_es: "Monitor activo de 2,5 vías para estudios profesionales con dos woofers W-cone de 6,5 pulgadas y tweeter de cúpula invertida de berilio puro. Entrega 250 W RMS, gran margen dinámico y modo Focus para comprobar al instante la traslación de tus mezclas en sistemas pequeños.",
      bestFor: {en:"High-end mixing & mastering",es:"Mezcla y masterización de gama alta"},
      facts: [
        {"icon":"speaker","value":{"en":"Dual 6.5\" W-cone woofers","es":"Doble woofer W-cone 6,5\""},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"250 W RMS (2x 100 W + 50 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"40 Hz – 40 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    21: {
      desc: "Latest-generation 2-way monitor with a 7-inch woofer and folded X-ART ribbon tweeter. It offers ultra-fast transient response, a 3D image, three Voicing equalisation profiles and a front bass-reflex port to place it close to the wall.",
      desc_es: "Monitor de 2 vías de última generación con woofer de 7 pulgadas y tweeter de cinta plegada X-ART. Ofrece respuesta a los transitorios ultrarrápida, imagen 3D, tres perfiles Voicing de ecualización y puerto bass-reflex frontal para colocarlo cerca de la pared.",
      bestFor: {en:"Detailed near-field mixing",es:"Campo cercano con detalle"},
      facts: [
        {"icon":"speaker","value":"7\" MLM","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"130 W RMS (110 W + 20 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"44 Hz – 41 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    305: {
      desc: "4-inch near-field active monitor with Neumann's 800-series MMD waveguide and an internal DSP engine. Compatible with the MA 1 measurement microphone, it lets you automatically calibrate frequency and phase response to achieve absolute precision in small rooms.",
      desc_es: "Monitor activo de campo cercano de 4 pulgadas con la guía de ondas MMD de la serie 800 de Neumann y motor DSP interno. Compatible con el micrófono de medición MA 1, permite calibrar automáticamente la respuesta de frecuencia y fase para lograr precisión absoluta en salas pequeñas.",
      bestFor: {en:"Precision with DSP calibration",es:"Precisión con calibración DSP"},
      facts: [
        {"icon":"speaker","value":"4\" (100 mm)","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"120 W cont. / 150 W pico","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"57 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    117: {
      desc: "Studio monitor with excellent value for money, equipped with a 6.5-inch woofer and Boundary EQ equalisation via rear switches. It easily compensates for its placement on desks, walls or corners, offering deep bass and a very balanced sound.",
      desc_es: "Monitor de estudio con excelente relación calidad-precio, equipado con woofer de 6,5 pulgadas y ecualización Boundary EQ mediante interruptores traseros. Compensa fácilmente su ubicación en escritorios, paredes o esquinas, ofreciendo graves profundos y sonido muy equilibrado.",
      bestFor: {en:"Accurate on a budget",es:"Preciso y económico"},
      facts: [
        {"icon":"speaker","value":"6.5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"80 W (40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"47 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    199: {
      desc: "3-way coaxial monitor with a point-source image that combines an 8-inch woofer with a central 4-inch midrange and 1-inch tweeter assembly. Its 140 W tri-amplified system offers flat response, low distortion and great definition for demanding home studios.",
      desc_es: "Monitor coaxial de 3 vías con imagen de fuente puntual que combina un woofer de 8 pulgadas con un conjunto central de medio de 4\" y tweeter de 1\". Su sistema triamplificado de 140 W ofrece respuesta plana, baja distorsión y gran definición para home studios exigentes.",
      bestFor: {en:"Project-studio detail",es:"Detalle en home studio"},
      facts: [
        {"icon":"speaker","value":"8\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"140 W (60 W + 40 W + 40 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    303: {
      desc: "Ultracompact 3-inch monitor that keeps the cast aluminium enclosure, ±2.5 dB precision and ISS saving mode of its bigger siblings. With 50 W of total power in a format of just 19.5 cm, it is the ideal portable reference for mobile studios and tiny rooms.",
      desc_es: "Monitor ultracompacto de 3 pulgadas que conserva el recinto de aluminio fundido, la precisión de ±2,5 dB y el modo de ahorro ISS de sus hermanos mayores. Con 50 W totales en un formato de solo 19,5 cm, es la referencia portátil ideal para estudios móviles y salas diminutas.",
      bestFor: {en:"Ultracompact reference",es:"Referencia ultracompacta"},
      facts: [
        {"icon":"speaker","value":"3\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"50 W (25 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"74 Hz – 20 kHz (±2.5 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    1054: {
      desc: "Near-field monitor designed for small rooms thanks to its two side passive radiators instead of a bass-reflex port. It combines a 6.5-inch flax-cone woofer, inverted-dome tweeter and class AB amplification to mix without fatigue.",
      desc_es: "Monitor de campo cercano diseñado para salas pequeñas gracias a sus dos radiadores pasivos laterales en lugar de puerto bass-reflex. Combina un woofer de 6,5 pulgadas con cono de lino (Flax), tweeter de cúpula invertida y amplificación en clase AB para mezclar sin fatiga.",
      bestFor: {en:"Flax-cone near-field mixing",es:"Campo cercano con cono Flax"},
      facts: [
        {"icon":"speaker","value":{"en":"6.5\" flax cone","es":"6,5\" cono Flax"},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"105 W (80 W + 25 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"40 Hz – 35 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    20: {
      desc: "7-inch bi-amplified monitor with Kevlar transducers, a front bass-reflex port and an LCD screen with DSP equalisation. Its graphic profiles let you adapt the response to untreated rooms, offering punchy bass and good drive for modern production.",
      desc_es: "Monitor biamplificado de 7 pulgadas con transductores de Kevlar, puerto bass-reflex frontal y pantalla LCD con ecualización DSP. Sus perfiles gráficos permiten adaptar la respuesta a habitaciones sin tratar, ofreciendo graves contundentes y buena pegada para producción moderna.",
      bestFor: {en:"Punchy rock & hip-hop",es:"Rock y hip-hop con pegada"},
      facts: [
        {"icon":"speaker","value":"7\" Kevlar","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"145 W RMS (97 W + 48 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"45 Hz – 36 kHz (-3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    116: {
      desc: "Renewed version of the classic budget near-field monitor with a 5-inch woofer, front-firing Slip Stream port, JBL Image Control waveguide and 81 DSP room-EQ combinations. It stands out for offering a precise stereo image and a very wide optimal listening point at a hard-to-beat price.",
      desc_es: "Versión renovada del clásico monitor económico de campo cercano con woofer de 5 pulgadas, puerto Slip Stream frontal, guía de ondas Image Control de JBL y 81 combinaciones DSP de sala. Destaca por ofrecer una imagen estéreo precisa y un punto de escucha óptimo muy amplio a un precio difícil de superar.",
      bestFor: {en:"Compact near-field mixing",es:"Campo cercano compacto"},
      facts: [
        {"icon":"speaker","value":"5\"","label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"86 W clase D (43 W + 43 W)","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"49 Hz – 20 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    },
    304: {
      desc: "3-piece system designed for ultrashort desk listening: a bass unit with two opposed 4.5-inch woofers cancels desk vibrations, while two coaxial satellites place mids and highs at ear height without early reflections.",
      desc_es: "Sistema de 3 piezas diseñado para escucha ultracercana en escritorio: una unidad de graves con dos woofers opuestos de 4,5 pulgadas cancela las vibraciones de la mesa, mientras dos satélites coaxiales sitúan medios y agudos a la altura del oído sin reflexiones tempranas.",
      bestFor: {en:"Ultrashort desk pair",es:"Par de escritorio ultracercano"},
      facts: [
        {"icon":"speaker","value":{"en":"2 x 4.5\" (sub) + 4\" mids","es":"2 x 4,5\" (sub) + 4\" medios"},"label":{"en":"Woofer","es":"Woofer"},"tone":"good"},
        {"icon":"gauge","value":"100 W (sub) + 2 x 30 W","label":{"en":"Power","es":"Potencia"},"tone":"good"},
        {"icon":"freq","value":"54 Hz – 21 kHz (±3 dB)","label":{"en":"Frequency response","es":"Respuesta de frecuencia"},"tone":"good"}
      ]
    }
  },
  'dt70-ie-vs-se535': {
    9017: {
      desc: "Professional in-ear monitors with a low-distortion TESLA.11 dynamic driver: linear Fletcher-Munson-style response for mixing and critical listening, 16-ohm impedance suitable for any source, 39 dBA of isolation and IP68 certification. Handmade in Germany.",
      desc_es: "Monitores intrauriculares profesionales con driver dinámico TESLA.11 de baja distorsión: respuesta lineal tipo Fletcher-Munson para mezcla y escucha crítica, 16 ohmios de impedancia aptos para cualquier fuente, 39 dBA de aislamiento y certificación IP68. Fabricados a mano en Alemania.",
      bestFor: {en:"Mixing and critical listening",es:"Mezcla y escucha crítica"},
      facts: [
        {"icon":"signal","value":"16 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},
        {"icon":"layers","value":{"en":"113 dB SPL","es":"113 dB SPL"},"label":{"en":"Sensitivity","es":"Sensibilidad"},"tone":"good"},
        {"icon":"microphone","value":{"en":"IP68, 39 dBA","es":"IP68, 39 dBA"},"label":{"en":"Durability & Isolation","es":"Durabilidad y aislamiento"},"tone":"good"}
      ]
    },
    9018: {
      desc: "Acoustic-isolating earphones with a triple driver: two woofers and a dedicated tweeter to deliver a spacious sound with deep bass, 119 dB of sensitivity, 36-ohm impedance and a Kevlar-reinforced detachable MMCX cable. A stage standard with up to 37 dB of attenuation.",
      desc_es: "Auriculares con aislamiento acústico de triple driver: dos woofers y un tweeter dedicado para lograr un sonido amplio con graves profundos, 119 dB de sensibilidad, 36 ohmios de impedancia y cable MMCX desmontable reforzado con Kevlar. Un estándar sobre el escenario con hasta 37 dB de atenuación.",
      bestFor: {en:"Stage monitoring with deep bass",es:"Monitoreo de escenario con graves profundos"},
      facts: [
        {"icon":"layers","value":{"en":"Triple armature","es":"Triple armadura"},"label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"signal","value":"36 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"},
        {"icon":"microphone","value":{"en":"Up to 37 dB","es":"Hasta 37 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"}
      ]
    }
  },
  'best-wireless-iems': {
    349: {
      desc: "Professional-grade UHF stereo IEM system with true diversity reception, 1680 adjustable frequencies, a metal rack-format transmitter and included IE 4 earphones. The receiver always selects the antenna with the cleanest signal to avoid dropouts on large stages and lets several systems coexist without interference.",
      desc_es: "Sistema IEM estéreo UHF de nivel profesional con recepción true diversity, 1680 frecuencias ajustables, transmisor metálico en formato rack y auriculares IE 4 incluidos. El receptor selecciona siempre la antena con señal más limpia para evitar cortes en escenarios grandes y permite que varios sistemas convivan sin interferencias.",
      bestFor: {en:"Live professionals",es:"Profesionales en directo"},
      facts: [
        {"icon":"signal","value":"90 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    267: {
      desc: "Professional stereo in-ear monitoring system with a single-channel P3T transmitter, metal P3RA bodypack and SE215 earphones. It transmits 24-bit digital audio over a stable analogue RF link of up to 90 m (300 ft), with a 38 Hz – 15 kHz response, a signal-to-noise ratio above 90 dB, harmonic distortion below 0.5 % and one-touch frequency scanning.",
      desc_es: "Sistema profesional de monitoreo in-ear estéreo con transmisor P3T de un canal, petaca metálica P3RA y auriculares SE215. Transmite audio digital de 24 bits sobre un enlace RF analógico estable de hasta 90 m (300 ft), con respuesta de 38 Hz – 15 kHz, relación señal-ruido superior a 90 dB, distorsión armónica inferior al 0,5 % y escaneo de frecuencias con un solo toque.",
      bestFor: {en:"Live bands",es:"Bandas en directo"},
      facts: [
        {"icon":"signal","value":"90 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    266: {
      desc: "Half-rack wireless stereo monitoring package made up of one SR IEM G4 transmitter, two EK IEM G4 bodypacks and two pairs of IE 4 earphones. It operates in the E band (823 – 865 MHz) with 42 MHz of tuning bandwidth and 1680 selectable frequencies.",
      desc_es: "Equipo de monitoreo estéreo inalámbrico de medio rack compuesto por un transmisor SR IEM G4, dos petacas EK IEM G4 y dos pares de auriculares IE 4. Opera en la banda E (823 – 865 MHz) con 42 MHz de ancho de banda de sintonización y 1680 frecuencias seleccionables.",
      bestFor: {en:"Duos and rehearsals",es:"Dúos y ensayos"},
      facts: [
        {"icon":"signal","value":"90 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    348: {
      desc: "The package designed for the whole band: a single transmitter sends the signal from any mix output to four receivers so everyone hears the same thing without investing in an expensive wireless rack. All units recharge via Micro-USB through the included Y-cable.",
      desc_es: "El paquete pensado para toda la banda: un único transmisor envía la señal desde cualquier salida de mezcla a cuatro receptores para que todos escuchen lo mismo sin invertir en un rack inalámbrico costoso. Todas las unidades se recargan por Micro-USB mediante el cable en Y incluido.",
      bestFor: {en:"Full bands",es:"Bandas completas"},
      facts: [
        {"icon":"signal","value":"27 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":"< 5 ms","label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"Micro-USB rechargeable","es":"Recargable Micro-USB"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    362: {
      desc: "Sennheiser's entry-level UHF model, with a half-rack metal transmitter, Focus mode, equalisation and a limiter on the bodypack, and infrared sync for an unlimited number of receivers. Includes IE 4 earphones, a rack kit and two combo inputs (the A band is legal in the US and the E band in Europe).",
      desc_es: "El modelo UHF de entrada de Sennheiser, con transmisor metálico de medio rack, modo Focus, ecualización y limitador en la petaca, y sincronización por infrarrojos para un número ilimitado de receptores. Incluye auriculares IE 4, kit de rack y dos entradas combo (la banda A es legal en EE. UU. y la banda E en Europa).",
      bestFor: {en:"Live bands",es:"Bandas en directo"},
      facts: [
        {"icon":"signal","value":"50 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    347: {
      desc: "2.4 GHz digital IEM system with sub-5 ms latency, 27-metre range and USB-rechargeable batteries in both the transmitter and the receiver. It is the plug-and-play alternative to floor monitors, since it works without needing to coordinate frequencies (earphones not included).",
      desc_es: "Sistema IEM digital de 2,4 GHz con latencia inferior a 5 ms, alcance de 27 metros y baterías recargables por USB tanto en el transmisor como en el receptor. Es la alternativa plug and play a los monitores de suelo, ya que funciona sin necesidad de coordinar frecuencias (no incluye auriculares).",
      bestFor: {en:"Getting started without cables",es:"Empezar sin cables"},
      facts: [
        {"icon":"signal","value":"27 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":"< 5 ms","label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"Micro-USB rechargeable","es":"Recargable Micro-USB"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    },
    350: {
      desc: "Budget stereo IEM system with a metal rack-format transmitter, selectable UHF frequencies to dodge local interference, and balance, equalisation and limiter controls on the bodypack itself to adjust the mix without depending on the desk.",
      desc_es: "Sistema IEM estéreo económico con transmisor metálico en formato rack, frecuencias UHF seleccionables para esquivar interferencias locales y controles de balance, ecualización y limitador en la propia petaca para ajustar la mezcla sin depender de la mesa.",
      bestFor: {en:"Stereo monitoring in rehearsals",es:"Monitoreo estéreo en ensayos"},
      facts: [
        {"icon":"signal","value":"50 m","label":{"en":"Range","es":"Alcance"},"tone":"good"},
        {"icon":"clock","value":{"en":"< 1 ms (analog)","es":"< 1 ms (analógico)"},"label":{"en":"Latency","es":"Latencia"},"tone":"good"},
        {"icon":"battery","value":{"en":"2 AA batteries","es":"2 pilas AA"},"label":{"en":"Battery","es":"Batería"},"tone":"good"}
      ]
    }
  },
  'best-in-ear-monitors': {
    9040: {
      desc: "The professional reference standard for live and studio. It mounts four balanced armature drivers with a real low-pass filter to deliver deep sub-bass without smearing the vocals, plus interchangeable acoustic nozzles to customise the tonal response. Offers up to 37 dB of passive isolation and a reinforced detachable MMCX cable.",
      desc_es: "El estándar profesional de referencia para directo y estudio. Monta cuatro drivers de armadura balanceada con filtro paso bajo real para ofrecer subgraves profundos sin emborronar las voces, junto a boquillas acústicas intercambiables para personalizar la respuesta tonal. Ofrece hasta 37 dB de aislamiento pasivo y cable desmontable MMCX reforzado.",
      bestFor: {en:"Professional touring and studio",es:"Giras y estudio profesional"},
      facts: [
        {"icon":"signal","value":"4 BA","label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 37 dB","es":"Hasta 37 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"9 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9017: {
      desc: "A reference in-ear monitor designed for critical mixing and demanding stages. It incorporates a TESLA.11 dynamic driver with a balanced, detailed response, extreme passive isolation of up to 39 dB and IP68 certification against dust and sweat. Includes a detachable MMCX cable and silicone and memory-foam tips.",
      desc_es: "Monitor in-ear de referencia diseñado para mezcla crítica y escenarios exigentes. Incorpora un driver dinámico TESLA.11 con una respuesta equilibrada y detallada, un aislamiento pasivo extremo de hasta 39 dB y certificación IP68 contra el polvo y el sudor. Incluye cable desmontable MMCX y almohadillas de silicona y espuma viscoelástica.",
      bestFor: {en:"Mixing and critical listening",es:"Mezcla y escucha crítica"},
      facts: [
        {"icon":"signal","value":{"en":"1 TESLA.11 dynamic","es":"1 dinámico TESLA.11"},"label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 39 dB","es":"Hasta 39 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"16 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9018: {
      desc: "An undisputed classic on stages all over the world. Its three-balanced-armature-driver architecture (a dedicated tweeter and two woofers) prioritises clarity in the mid frequencies so that the voice and guitars stand out in any mix. Features up to 37 dB of passive isolation and a reinforced detachable cable.",
      desc_es: "Un clásico indiscutible en escenarios de todo el mundo. Su arquitectura de tres drivers de armadura balanceada (un tweeter y dos woofers dedicados) prioriza la claridad en frecuencias medias para que la voz y las guitarras destaquen en cualquier mezcla. Cuenta con hasta 37 dB de aislamiento pasivo y cable desmontable reforzado.",
      bestFor: {en:"Live vocals and stage classics",es:"Voces en directo y clásicos de escenario"},
      facts: [
        {"icon":"signal","value":"3 BA","label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 37 dB","es":"Hasta 37 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"36 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9042: {
      desc: "Audio-Technica's professional-series flagship, equipped with three balanced armature drivers and a flat response designed for producers, engineers and musicians seeking precision. It stands out for its excellent instrument separation, highly reliable detachable A2DC connectors and included Comply foam tips.",
      desc_es: "El buque insignia de la serie profesional de Audio-Technica, equipado con tres drivers de armadura balanceada y una respuesta plana pensada para productores, ingenieros y músicos que buscan precisión. Destaca por su excelente separación de instrumentos, conectores desmontables A2DC de alta fiabilidad y almohadillas de espuma Comply incluidas.",
      bestFor: {en:"Mixing and balanced monitoring",es:"Mezcla y monitoreo equilibrado"},
      facts: [
        {"icon":"signal","value":"3 BA","label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"High (Comply)","es":"Alto (Comply)"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"39 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9041: {
      desc: "The mid-range sweet spot between studio precision and stage durability. It uses two dedicated balanced armature drivers that deliver a natural, well-defined sound across the spectrum, accompanied by up to 37 dB of passive isolation and a Kevlar-reinforced detachable MMCX cable.",
      desc_es: "El punto de equilibrio en gama media entre precisión de estudio y resistencia para directo. Utiliza dos drivers de armadura balanceada dedicados que ofrecen un sonido natural y bien definido en todo el espectro, acompañado por hasta 37 dB de aislamiento pasivo y cable desmontable MMCX reforzado con Kevlar.",
      bestFor: {en:"Stage monitoring with dual drivers",es:"Monitoreo de escenario con doble driver"},
      facts: [
        {"icon":"signal","value":"2 BA","label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 37 dB","es":"Hasta 37 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"22 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9043: {
      desc: "The best entry-level option for clarity and comfort. Its 10 mm dynamic driver offers clean, distortion-free reproduction even at high volumes, while its ergonomic, ultra-flat capsule adapts easily for hours in both rehearsals and the studio.",
      desc_es: "La mejor opción de gama de entrada por claridad y comodidad. Su driver dinámico de 10 mm ofrece una reproducción limpia y sin distorsión incluso a volúmenes altos, mientras que su cápsula ergonómica y ultraplana se adapta con facilidad durante horas tanto en ensayos como en el estudio.",
      bestFor: {en:"Best value to start with clean sound",es:"Mejor relación calidad-precio para empezar"},
      facts: [
        {"icon":"signal","value":{"en":"1 10 mm dynamic","es":"1 dinámico 10 mm"},"label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 26 dB","es":"Hasta 26 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"20 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    },
    9044: {
      desc: "The most widely used budget in-ear monitor on stages and in rehearsal rooms. It combines a dynamic driver with a warm sound and good bass boost, up to 37 dB of passive isolation and a shielded detachable MMCX cable able to withstand the most demanding daily use.",
      desc_es: "El monitor in-ear económico más utilizado en escenarios y salas de ensayo. Combina un driver dinámico con un sonido cálido y buen refuerzo en graves, hasta 37 dB de aislamiento pasivo y un cable desmontable MMCX blindado capaz de aguantar el uso diario más exigente.",
      bestFor: {en:"Budget stage standard",es:"Estándar económico de escenario"},
      facts: [
        {"icon":"signal","value":{"en":"1 dynamic","es":"1 dinámico"},"label":{"en":"Drivers","es":"Drivers"},"tone":"good"},
        {"icon":"layers","value":{"en":"Up to 37 dB","es":"Hasta 37 dB"},"label":{"en":"Isolation","es":"Aislamiento"},"tone":"good"},
        {"icon":"gauge","value":"17 Ω","label":{"en":"Impedance","es":"Impedancia"},"tone":"good"}
      ]
    }
  },
  'p225-vs-fp30x': {
    141: {
      desc: "The affordable digital piano with the best touch on the market. It features 88 weighted keys with the PHA-4 Standard mechanism, SuperNATURAL Piano sound engine, built-in speakers and Bluetooth connection for both audio and MIDI. It offers a very faithful response to an acoustic grand piano in a portable format.",
      desc_es: "El piano digital econ\\u00f3mico con mejor tacto del mercado. Cuenta con 88 teclas contrapesadas con mecanismo PHA-4 Standard, motor de sonido SuperNATURAL Piano, altavoces integrados y conexi\\u00f3n Bluetooth tanto para audio como para MIDI. Ofrece una respuesta muy fiel a un piano de cola ac\\u00fastico en un formato port\\u00e1til.",
      bestFor: {en:"Piano technique and realism",es:"T\\u00e9cnica de piano y tacto realista"},
      facts: [
        {"icon":"piano","value":"PHA-4 Standard (escapement)","label":{"en":"Keyboard action","es":"Acci\\u00f3n del teclado"},"tone":"good"},
        {"icon":"layers","value":"256","label":{"en":"Polyphony","es":"Polifon\\u00eda"},"tone":"good"},
        {"icon":"weight","value":"14.8 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    140: {
      desc: "The successor to the mythical P-125. It incorporates 88 weighted keys with Yamaha\\u2019s Graded Hammer Compact (GHC) mechanism, the sound of the CFX concert grand piano with virtual resonance modelling (VRM Lite), Bluetooth audio and USB audio interface. Thinner, lighter and more compact than the previous model.",
      desc_es: "El sucesor del m\\u00edtico P-125. Incorpora 88 teclas contrapesadas con el mecanismo Graded Hammer Compact (GHC) de Yamaha, el sonido del piano de cola de concierto CFX con modelado de resonancia virtual (VRM Lite), audio por Bluetooth e interfaz de audio por USB. M\\u00e1s fino, ligero y compacto que el modelo anterior.",
      bestFor: {en:"Portability, studio and direct recording",es:"Portabilidad, estudio y grabaci\\u00f3n directa"},
      facts: [
        {"icon":"piano","value":"GHC (Graded Hammer Compact)","label":{"en":"Keyboard action","es":"Acci\\u00f3n del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifon\\u00eda"},"tone":"good"},
        {"icon":"weight","value":"11.5 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    }
  },
  'nord-stage-4-vs-montage-m8x': {
    11: {
      desc: "The reference stage piano. Triple Sensor weighted keyboard, seamless transitions and Nord\\u2019s mythical piano, organ and synthesizer engines in one single instrument. Its four gigabytes of piano sample memory accompany independent sections with physical controls to adjust everything instantly.",
      desc_es: "El piano de escenario de referencia. Teclado contrapesado de triple sensor, transiciones sin cortes y los m\u00edticos motores de piano, \u00f3rgano y sintetizador de Nord en un mismo instrumento. Sus 4 GB de memoria para muestras de piano acompa\u00f1an a secciones independientes con controles f\u00edsicos para ajustarlo todo al instante.",
      bestFor: {en:"Stage Performance",es:"Tocar en vivo y escenario"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas (Triple Sensor)","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"19.6 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"Piano + Organ + Wave 2 Synth","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    639: {
      desc: "Yamaha\\u2019s most powerful workstation for complex live and studio arrangements: 88 GEX weighted keys with polyphonic aftertouch, triple AN-X, AWM2 and FM-X engine, Super Knob control and balanced outputs with assignable auxiliary sends. Its 28.1 kg require a flight case and help to move it.",
      desc_es: "La workstation m\u00e1s potente de Yamaha para arreglos complejos en vivo y en estudio: 88 teclas contrapesadas GEX con aftertouch polif\u00f3nico, triple motor AN-X, AWM2 y FM-X, control Super Knob y salidas balanceadas con env\u00edos auxiliares asignables. Sus 28,1 kg piden flight case y ayuda para moverlo.",
      bestFor: {en:"Production & Sound Design",es:"Producci\u00f3n en estudio y dise\u00f1o sonoro"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas GEX","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"28.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"AN-X + AWM2 + FM-X","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    }
  },
  'best-synthesizers': {
    143: {
      desc: "The reference monophonic and paraphonic analog synthesizer. It mounts 37 standard-size keys with the classic Moog ladder filter, two oscillators with mixer and the characteristic sound that defined electronic music. This version incorporates the Multidrive saturation circuit, greater dynamic headroom and a more expressive keyboard than its predecessor.",
      desc_es: "El sintetizador analógico monofónico y parafónico de referencia. Monta 37 teclas de tamaño estándar con el clásico filtro ladder de Moog, dos osciladores con mezclador y el sonido característico que definió la música electrónica. Esta versión incorpora el circuito de saturación Multidrive, mayor margen dinámico (headroom) y un teclado más expresivo que su predecesor.",
      bestFor: {en:"Fat mono analog bass & leads",es:"Bajos y solos analógicos con pegada"},
      facts: [
        {"icon":"chip","value":"Analog synth (mono/paraphonic)","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"37 semicontrapesadas con aftertouch","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"Mono/paraphonic (2 notes)","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"}
      ]
    },
    639: {
      desc: "Yamaha\u2019s most powerful workstation for complex live and studio arrangements: 88 GEX weighted keys with polyphonic aftertouch, triple AN-X, AWM2 and FM-X engine, Super Knob control and balanced outputs with assignable auxiliary sends. Its 28.1 kg require a flight case and help to move it.",
      desc_es: "La workstation m\u00e1s potente de Yamaha para arreglos complejos en vivo y en estudio: 88 teclas contrapesadas GEX con aftertouch polif\u00f3nico, triple motor AN-X, AWM2 y FM-X, control Super Knob y salidas balanceadas con env\u00edos auxiliares asignables. Sus 28,1 kg piden flight case y ayuda para moverlo.",
      bestFor: {en:"Stage keys for gigging pros",es:"Producci\u00f3n total y escenario profesional"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas GEX","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"28.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"AN-X + AWM2 + FM-X","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    142: {
      desc: "The most versatile affordable polyphonic analog synthesizer on the market. It combines a 4-voice analog architecture with a third digital oscillator for wavetables, noise and custom engines. Includes programmable digital effects, a 16-step sequencer and an open platform (SDK) to load user-created oscillators and effects.",
      desc_es: "El sintetizador analógico polifónico económico más versátil del mercado. Combina una arquitectura analógica de 4 voces con un tercer oscilador digital para tablas de ondas (wavetables), ruido y motores personalizados. Incluye efectos digitales programables, secuenciador de 16 pasos y plataforma abierta (SDK) para cargar osciladores y efectos creados por usuarios.",
      bestFor: {en:"Analog poly synth on a budget",es:"Primer polifónico analógico versátil"},
      facts: [
        {"icon":"chip","value":"Hybrid synth (analog + digital)","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"37 teclas estrechas (slim)","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"4 voices","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"}
      ]
    },
    174: {
      desc: "6-voice polyphonic analog synthesizer created by Dave Smith and Tom Oberheim that unites the classic SEM sound with modern features: two real VCOs per voice, 2-pole variable state filter, dual digital effects, 64-step polyphonic sequencer, arpeggiator and direct panel with one control per function. 49-key semi-weighted keyboard with velocity sensitivity and aftertouch.",
      desc_es: "Sintetizador anal\u00f3gico polif\u00f3nico de 6 voces creado por Dave Smith y Tom Oberheim que une el sonido SEM cl\u00e1sico con prestaciones modernas: dos VCO reales por voz, filtro variable de estado de 2 polos, efectos digitales duales, secuenciador polif\u00f3nico de 64 pasos, arpegiador y panel directo con un control por funci\u00f3n. Teclado semicontrapesado de 49 teclas con sensibilidad a la velocidad y aftertouch.",
      bestFor: {en:"Huge analog poly for pads & leads",es:"Acordes amplios y car\u00e1cter anal\u00f3gico cl\u00e1sico"},
      facts: [
        {"icon":"chip","value":"Analog synth","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"49 semicontrapesadas con aftertouch","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"6 voices","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"}
      ]
    },
    475: {
      desc: "Paraphonic hybrid synthesizer that combines an analog SEM-style variable filter with 21 digital oscillator modes, including the Mutable Instruments engines. Its 25-key capacitive touch keyboard with polyphonic aftertouch, the 64-step sequencer, the arpeggiator and its CV/Gate connections make it a very portable and creative tool for any desk or live set.",
      desc_es: "Sintetizador parafónico híbrido que combina un filtro analógico variable estilo SEM con 21 modos de oscilador digital, incluyendo los motores de Mutable Instruments. Su teclado táctil capacitivo de 25 teclas con aftertouch polifónico, el secuenciador de 64 pasos, el arpegiador y sus conexiones CV/Gate lo convierten en una herramienta muy portátil y creativa para cualquier escritorio o directo.",
      bestFor: {en:"Budget hybrid with endless digital tones",es:"Experimentación y diseño sonoro económico"},
      facts: [
        {"icon":"chip","value":"Hybrid paraphonic synth","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"25 teclas capacitivas (aftertouch polifónico)","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"4 voices (paraphonic)","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"}
      ]
    },
    477: {
      desc: "49-key model with PolyTouch keyboard (polyphonic aftertouch), 8 voices and a deep digital engine based on the BioTone oscillator with 219 wavetables and wave morphing. Includes three oscillators per voice, dual multimode filter, Mutators modulators (FM, PWM, hard-sync), five LFO, five envelopes, ribbon touch controller, CV/Gate connections and 1,024 memories.",
      desc_es: "Modelo de 49 teclas con teclado PolyTouch (aftertouch polifónico), 8 voces y un profundo motor digital basado en el oscilador BioTone con 219 tablas de ondas y metamorfosis (wave morphing). Incluye tres osciladores por voz, doble filtro multimodo, moduladores Mutators (FM, PWM, hard-sync), cinco LFO, cinco envolventes, controlador táctil de cinta (ribbon), conexiones CV/Gate y 1.024 memorias.",
      bestFor: {en:"Deep sound design & PolyTouch playability",es:"Diseño sonoro moderno y expresividad"},
      facts: [
        {"icon":"chip","value":"Digital synth (wave morphing)","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"49 semicontrapesadas PolyTouch","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"8 voices","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"}
      ]
    },
    476: {
      desc: "12-voice real analog polyphonic synthesizer with two oscillators (DCO) per voice, 2/4-pole switchable filter, three envelopes, two LFO and 8-path modulation matrix. It incorporates four TC Electronic and Klark Teknik studio effects engines, 32-step sequencer, arpeggiator and wireless editing from a tablet via Wi-Fi.",
      desc_es: "Sintetizador analógico polifónico de 12 voces reales con dos osciladores (DCO) por voz, filtro conmutable de 2/4 polos, tres envolventes, dos LFO y matriz de modulación de 8 rutas. Incorpora cuatro motores de efectos de estudio de TC Electronic y Klark Teknik, secuenciador de 32 pasos, arpegiador y edición inalámbrica desde tableta por Wi-Fi.",
      bestFor: {en:"Warm pads for studio and stage",es:"Colchones (pads) cálidos con muchas voces"},
      facts: [
        {"icon":"chip","value":"Analog synth (12 voices)","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"49 semicontrapesadas con aftertouch","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"12 voices","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"}
      ]
    },
    478: {
      desc: "5-voice polyphonic analog synthesizer inspired by the classic Prophet-5: it mounts two VCOs plus sub-oscillator and noise per voice, the mythical 24 dB/oct Curtis filter, Vintage control to recreate the warmth of old models, two envelopes, two LFO per voice and a 44-key Fatar semi-weighted keyboard with division in two zones.",
      desc_es: "Sintetizador analógico polifónico de 5 voces inspirado en el clásico Prophet-5: monta dos VCO más suboscilador y ruido por voz, el mítico filtro Curtis de 24 dB/octava, el control Vintage para recrear la calidez de los modelos antiguos, dos envolventes, dos LFO por voz y un teclado Fatar de 44 teclas semicontrapesadas con división en dos zonas.",
      bestFor: {en:"Compact professional poly with key-split",es:"Polifónico analógico compacto con división de teclado"},
      facts: [
        {"icon":"chip","value":"Analog synth","label":{"en":"Type","es":"Tipo"},"tone":"good"},
        {"icon":"piano","value":"44 semicontrapesadas con aftertouch","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"layers","value":"5 voices","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"}
      ]
    }
  },
  'best-stage-keyboards': {
    11: {
      desc: "The reference stage piano. Triple Sensor weighted keyboard, seamless transitions and Nord\u2019s mythical piano, organ and synthesizer engines in one single instrument. Four gigabytes of piano sample memory accompany independent sections with physical controls to adjust everything instantly.",
      desc_es: "El piano de escenario de referencia. Teclado contrapesado de triple sensor, transiciones sin cortes y los míticos motores de piano, \u00f3rgano y sintetizador de Nord en un mismo instrumento. Sus 4 GB de memoria para muestras de piano acompa\u00f1an a secciones independientes con controles f\u00edsicos para ajustarlo todo al instante.",
      bestFor: {en:"Pro touring & versatility",es:"Uso profesional completo"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas (Triple Sensor)","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"19.6 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"Piano + Organ + Wave 2 Synth","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    639: {
      desc: "Yamaha\u2019s most powerful workstation for complex live arrangements: 88 GEX weighted keys with polyphonic aftertouch, triple AN-X, AWM2 and FM-X engine, Super Knob control and balanced outputs with assignable auxiliary sends. Its 28.1 kg require a flight case and help to move it.",
      desc_es: "La workstation m\u00e1s potente de Yamaha para arreglos complejos en vivo: 88 teclas contrapesadas GEX con aftertouch polif\u00f3nico, triple motor AN-X, AWM2 y FM-X, control Super Knob y salidas balanceadas con env\u00edos auxiliares asignables. Sus 28,1 kg piden flight case y ayuda para moverlo.",
      bestFor: {en:"Massive live orchestrations",es:"Orquestaciones y capas complejas"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas GEX","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"28.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"AN-X + AWM2 + FM-X","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    640: {
      desc: "Roland\u2019s most agile workstation for the stage: 88 PHA-50 hybrid keys, 7-inch touchscreen, ZEN-Core, V-Piano and SuperNATURAL engines, 16 RGB pads to launch clips, TR-REC sequencer and direct XLR outputs for the mixing desk.",
      desc_es: "La workstation m\u00e1s \u00e1gil de Roland para el escenario: 88 teclas h\u00edbridas PHA-50, pantalla t\u00e1ctil de 7 pulgadas, motores ZEN-Core, V-Piano y SuperNATURAL, 16 pads RGB para lanzar clips, secuenciador TR-REC y salidas XLR directas para la mesa de mezclas.",
      bestFor: {en:"Live sequencing & setlists",es:"Secuencias y disparo de clips"},
      facts: [
        {"icon":"keyboard","value":"88 h\u00edbridas PHA-50","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"27.7 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"ZEN-Core + V-Piano + SuperNATURAL","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    637: {
      desc: "Roland\u2019s high-end stage piano, with a hybrid wood and plastic PHA-50 keyboard, independent V-Piano and SuperNATURAL engines, 8 assignable zones to combine it with a computer and balanced XLR outputs; designed for pianists looking for the most faithful touch live.",
      desc_es: "El piano de escenario de gama alta de Roland, con teclado h\u00edbrido de madera y pl\u00e1stico PHA-50, motores independientes V-Piano y SuperNATURAL, 8 zonas asignables para combinarlo con un ordenador y salidas XLR balanceadas; pensado para pianistas que buscan el tacto m\u00e1s fiel en vivo.",
      bestFor: {en:"Piano realism & hybrid rigs",es:"Tacto de piano y uso con port\u00e1til"},
      facts: [
        {"icon":"keyboard","value":"88 h\u00edbridas de madera PHA-50","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"21.7 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"V-Piano + SuperNATURAL","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    638: {
      desc: "Yamaha\u2019s stage piano centred on the organ: 88 weighted wood keys, 9 physical drawbars with LED, VCM organ engine combined with the CFX grand piano and balanced XLR outputs in a robust 18.6 kg body.",
      desc_es: "El piano de escenario de Yamaha centrado en el \u00f3rgano: 88 teclas contrapesadas de madera, 9 tiradores f\u00edsicos (drawbars) con LED, motor de \u00f3rgano VCM combinado con el piano de cola CFX y salidas XLR balanceadas en un cuerpo robusto de 18,6 kg.",
      bestFor: {en:"Organ & rock stages",es:"\u00d3rgano y rock en escenario"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas de madera NW-GH3","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"18.6 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"VCM Organ + AWM2 + FM","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    641: {
      desc: "The lightweight Nord ideal for funk, blues and rock stages: it weighs barely 8.3 kg and mounts 61 waterfall-style semi-weighted keys, physical drawbars with LED, Organ 3 engine, piano library and a new analog and FM synthesizer section with seamless transitions.",
      desc_es: "El Nord ligero ideal para escenarios de funk, blues y rock: pesa apenas 8,3 kg y monta 61 teclas semicontrapesadas estilo waterfall, tiradores f\u00edsicos con LED, motor Organ 3, librer\u00eda de pianos y una nueva secci\u00f3n de sintetizador anal\u00f3gico y FM con transiciones sin cortes.",
      bestFor: {en:"Lightweight vintage tone",es:"Sonido cl\u00e1sico y m\u00e1xima ligereza"},
      facts: [
        {"icon":"keyboard","value":"61 semicontrapesadas estilo waterfall","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"8.3 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"Organ 3 + Piano + Synth","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    642: {
      desc: "Seven Korg sound engines over an RH3 weighted keyboard manufactured in Japan: it includes the SGX-2 and EP-1 pianos, the CX-3 and VOX organs, 100 favorite memories, 3-zone splits and balanced XLR outputs to send a clean signal to the desk.",
      desc_es: "Siete motores de sonido de Korg sobre un teclado contrapesado RH3 fabricado en Jap\u00f3n: incluye los pianos SGX-2 y EP-1, los \u00f3rganos CX-3 y VOX, 100 memorias favoritas, divisiones en 3 zonas y salidas XLR balanceadas para enviar una se\u00f1al limpia a mesa.",
      bestFor: {en:"Multi-engine stage piano",es:"Variedad de sonidos sin men\u00fas"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas de martillo RH3","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"25.0 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"7 engines (SGX-2 to HD-1)","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    643: {
      desc: "Take your computer sounds directly to the stage: 61 semi-weighted keys with aftertouch, more than 40 internal engines and more than 1,800 Analog Lab presets, with song lists (setlists), splits and USB-C to play without a laptop. Includes macro controls, arpeggiator and chord modes.",
      desc_es: "Lleva tus sonidos del ordenador directamente al escenario: 61 teclas semicontrapesadas con aftertouch, m\u00e1s de 40 motores internos y m\u00e1s de 1.800 presets de Analog Lab, con listas de canciones (setlists), divisiones y USB-C para tocar sin port\u00e1til. Incluye controles macro, arpegiador y modos de acordes.",
      bestFor: {en:"Software-to-stage rigs",es:"Llevar tus plugins sin ordenador"},
      facts: [
        {"icon":"keyboard","value":"61 semicontrapesadas","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"9.9 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"40+ engines, 1,800+ presets","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    644: {
      desc: "A very complete option for tight budgets: 88 GHS weighted keys, CP and CFX grand pianos, organ section with 9 physical drawbars, 3-zone splits, Live Sets memories, built-in speakers and AA battery operation to rehearse wherever you want. Weighs only 13.1 kg (without batteries).",
      desc_es: "Una opci\u00f3n muy completa para presupuestos ajustados: 88 teclas contrapesadas GHS, pianos de cola CP y CFX, secci\u00f3n de \u00f3rgano con 9 tiradores f\u00edsicos, divisiones en 3 zonas, memorias Live Sets, altavoces integrados y funcionamiento con pilas AA para ensayar donde quieras. Pesa solo 13,1 kg (sin pilas).",
      bestFor: {en:"Budget battery gigging",es:"Presupuesto ajustado y portabilidad"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas GHS","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"13.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"AWM2 + organ, 363 voices","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    }
  },
  'best-keyboard': {
    11: {
      desc: "The ultimate stage piano. Triple Sensor keybed, seamless transitions and Nord\\u2019s legendary piano, organ and synth engines in one instrument. Four gigabytes of piano sample memory sit behind dedicated organ, piano and synth sections that give instant control without menu diving.",
      desc_es: "El piano de escenario definitivo. Teclado Triple Sensor, transiciones sin cortes y los legendarios motores de piano, \u00f3rgano y sintetizador de Nord en un solo instrumento. Cuatro gigabytes de memoria para muestras de piano acompa\u00f1an secciones dedicadas de \u00f3rgano, piano y sintetizador con control instant\u00e1neo.",
      bestFor: {en:"Professional stage performance",es:"Tocar en vivo a nivel profesional"},
      facts: [
        {"icon":"keyboard","value":"88 contrapesadas (Triple Sensor)","label":{"en":"Keys & action","es":"Teclas y acci\u00f3n"},"tone":"good"},
        {"icon":"weight","value":"19.6 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"},
        {"icon":"wave","value":"Piano + Organ + Wave 2 Synth","label":{"en":"Sound engines","es":"Motores de sonido"},"tone":"good"}
      ]
    },
    141: {
      desc: "The best-feeling digital piano in its class. 88 keys with Roland\\u2019s PHA-4 Standard keyboard action, SuperNATURAL piano sound engine, and Bluetooth audio/MIDI connectivity. Built-in speakers and rich resonance make it a self-contained piano.",
      desc_es: "El piano digital con el mejor tacto de su gama. 88 teclas con la acci\u00f3n PHA-4 Standard de Roland, motor de sonido de piano SuperNATURAL y conectividad Bluetooth audio/MIDI. Altavoces integrados y rica resonancia lo convierten en un piano aut\u00f3nomo.",
      bestFor: {en:"Piano practice for beginners",es:"Aprender piano con tacto realista"},
      facts: [
        {"icon":"piano","value":"PHA-4 Standard (escapement)","label":{"en":"Keyboard action","es":"Acci\u00f3n del teclado"},"tone":"good"},
        {"icon":"layers","value":"256","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"},
        {"icon":"weight","value":"14.8 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    13: {
      desc: "The ultimate DAW controller. Deep integration with Analog Lab, Ableton Live, and Logic. 61 velocity-sensitive keys with no key aftertouch (polyphonic aftertouch on the pads only). DAW maps keep transport and faders close, while Analog Lab offers thousands of synth sounds.",
      desc_es: "El controlador DAW definitivo. Integraci\u00f3n profunda con Analog Lab, Ableton Live y Logic. 61 teclas sensibles a la velocidad sin aftertouch en el teclado (aftertouch polif\u00f3nico solo en los pads). Mapas DAW para transporte y faders, y Analog Lab con miles de sonidos.",
      bestFor: {en:"DAW production with Analog Lab",es:"Producir en DAW con Analog Lab"},
      facts: [
        {"icon":"piano","value":"61 con tacto de sintetizador","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"3.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    140: {
      desc: "The successor to the legendary P-125. 88 weighted keys with Yamaha\\u2019s new Graded Hammer Compact (GHC) action, CFX concert grand sound engine with Virtual Resonance Modeling, and Bluetooth audio. Slimmer, lighter, and more expressive than ever.",
      desc_es: "El sucesor del legendario P-125. 88 teclas contrapesadas con la nueva acci\u00f3n Graded Hammer Compact (GHC) de Yamaha, motor de sonido del piano de concierto CFX con Virtual Resonance Modeling y audio por Bluetooth. M\u00e1s delgado, m\u00e1s ligero y m\u00e1s expresivo que nunca.",
      bestFor: {en:"Home piano practice",es:"Estudiar piano en casa"},
      facts: [
        {"icon":"piano","value":"GHC (Graded Hammer Compact)","label":{"en":"Keyboard action","es":"Acci\u00f3n del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifon\u00eda"},"tone":"good"},
        {"icon":"weight","value":"11.5 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    14: {
      desc: "A 61-key smart controller built around the Native Instruments ecosystem. Fatar semi-weighted keybed with polyphonic aftertouch, RGB Light Guide, NKS browsing and Smart Play functions. USB-C with MIDI In/Out and four pedal inputs.",
      desc_es: "Un controlador inteligente de 61 teclas dise\u00f1ado para el ecosistema Native Instruments. Teclado Fatar semicontrapesado con aftertouch polif\u00f3nico, gu\u00eda de luces RGB, navegaci\u00f3n NKS y funciones Smart Play. USB-C con MIDI In/Out y cuatro entradas de pedal.",
      bestFor: {en:"Komplete-based composing",es:"Componer con Komplete"},
      facts: [
        {"icon":"piano","value":"61 semicontrapesadas","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB-C, MIDI In/Out","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"6.0 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    363: {
      desc: "The complete creative controller for your DAW. 49 semi-weighted keys, 16 polyphonic aftertouch pads, 8 endless encoders, 9 faders, OLED display and chord/scale modes. Deep integration with Ableton Live, Logic, Cubase and FL Studio.",
      desc_es: "El controlador creativo completo para tu DAW. 49 teclas semicontrapesadas, 16 pads con aftertouch polif\u00f3nico, 8 controles giratorios sin fin, 9 faders, pantalla OLED y modos de acordes y escalas. Integraci\u00f3n profunda con Ableton Live, Logic, Cubase y FL Studio.",
      bestFor: {en:"Ableton Live production",es:"Producir en Ableton Live"},
      facts: [
        {"icon":"piano","value":"49 semicontrapesadas","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB-C, MIDI Out","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"4.1 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    370: {
      desc: "A portable all-in-one keyboard with built-in speakers, more than 1,100 sounds, auto-accompaniment styles, and Bluetooth audio/MIDI. It works standalone without a computer.",
      desc_es: "Un teclado port\u00e1til todo en uno con altavoces integrados, m\u00e1s de 1.100 sonidos, estilos de acompa\u00f1amiento autom\u00e1tico y Bluetooth audio/MIDI. Funciona de forma independiente sin ordenador.",
      bestFor: {en:"Standalone practice & jamming",es:"Tocar e improvisar sin ordenador"},
      facts: [
        {"icon":"piano","value":"61 sensibles al tacto","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"Bluetooth, USB","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"4.5 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    323: {
      desc: "The best-selling compact MIDI controller. 25 velocity-sensitive mini keys, 8 MPC-style RGB pads, real pitch and mod wheels, a colour screen and 1,000+ bundled sounds (AIR, Akai Pro, Moog). USB-C with a 5-pin MIDI output.",
      desc_es: "El controlador MIDI compacto m\u00e1s vendido. 25 miniteclas sensibles a la velocidad, 8 pads RGB estilo MPC, ruedas f\u00edsicas de tono y modulaci\u00f3n, pantalla a color y m\u00e1s de 1.000 sonidos incluidos (AIR, Akai Pro, Moog). USB-C con salida MIDI de 5 pines.",
      bestFor: {en:"Portable beat-making",es:"Hacer beats en cualquier parte"},
      facts: [
        {"icon":"piano","value":"25 miniteclas","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB-C, MIDI Out","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"1.05 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    324: {
      desc: "The portable DAW controller for Ableton Live and beyond. 25 velocity-sensitive mini keys, 16 polyphonic aftertouch pads, 8 encoders, OLED display and chord/scale modes. Works out of the box with all the major DAWs.",
      desc_es: "El controlador DAW port\u00e1til para Ableton Live y m\u00e1s. 25 miniteclas sensibles a la velocidad, 16 pads con aftertouch polif\u00f3nico, 8 controles giratorios, pantalla OLED y modos de acordes y escalas. Funciona sin configuraciones previas con todos los DAW importantes.",
      bestFor: {en:"Ultra-portable DAW control",es:"Controlar el DAW en movilidad"},
      facts: [
        {"icon":"piano","value":"25 miniteclas","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"0.78 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    325: {
      desc: "The affordable way to get a real piano feel in your studio. 88 fully-weighted hammer-action keys, USB bus power with class-compliant operation, 5-pin MIDI output, pitch and mod wheels, and sustain, soft and expression pedal inputs.",
      desc_es: "La forma asequible de conseguir un tacto de piano real en tu estudio. 88 teclas contrapesadas de acci\u00f3n de martillo, alimentaci\u00f3n por USB con funci\u00f3n class-compliant, salida MIDI de 5 pines, ruedas de tono y modulaci\u00f3n y entradas de pedal de sustain, sordina y expresi\u00f3n.",
      bestFor: {en:"Piano practice in the DAW",es:"Grabar piano en el ordenador"},
      facts: [
        {"icon":"piano","value":"88 contrapesadas","label":{"en":"Keys","es":"Teclas"},"tone":"good"},
        {"icon":"signal","value":"USB, MIDI Out, 3 pedales","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"},
        {"icon":"weight","value":"17.5 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    }
  },
  'best-digital-pianos': {
    570: {
      desc: "The reference console model for demanding pianists at home. Combines the GrandTouch-S mechanics with escapement, CFX and Bösendorfer piano samples with Grand Expression Modeling, immersive 30 W × 2 speakers, Bluetooth audio and MIDI, USB audio interface (44.1 kHz / 24-bit) and a tall cabinet with the presence of an upright piano.",
      desc_es: "El modelo de consola de referencia para pianistas exigentes en casa. Combina la mecánica GrandTouch-S con escape, muestras de los pianos CFX y Bösendorfer con Grand Expression Modeling, altavoces envolventes de 30 W × 2, Bluetooth de audio y MIDI, interfaz de audio USB (44,1 kHz / 24 bits) y un mueble alto con presencia de piano vertical.",
      bestFor: {en:"Premium console closest to an acoustic grand",es:"Mueble premium más cercano al piano acústico"},
      facts: [
        {"icon":"piano","value":"GrandTouch-S (escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"256","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"57 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    141: {
      desc: "The portable piano with the best touch in its category. It incorporates 88 keys with the PHA-4 Standard mechanism with escapement and ivory feel, SuperNATURAL sound engine, 256-note polyphony, 22 W stereo speakers and Bluetooth audio and MIDI connectivity.",
      desc_es: "El piano portátil con mejor pulsación de su categoría. Incorpora 88 teclas con el mecanismo PHA-4 Standard con escape y tacto de marfil, motor de sonido SuperNATURAL, 256 notas de polifonía, altavoces estéreo de 22 W y conectividad Bluetooth de audio y MIDI.",
      bestFor: {en:"Best-feel portable for serious practice",es:"Portátil con mejor tacto para práctica seria"},
      facts: [
        {"icon":"piano","value":"PHA-4 Standard (escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"256","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"14.8 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    140: {
      desc: "The compact and light successor to the classic P-125. It mounts 88 weighted keys with Graded Hammer Compact (GHC) action, CFX concert piano samples with VRM Lite resonance, USB audio and MIDI interface and Bluetooth (audio depending on region) in only 11.5 kg.",
      desc_es: "El sucesor compacto y ligero del clásico P-125. Monta 88 teclas contrapesadas con acción Graded Hammer Compact (GHC), muestras del piano de concierto CFX con resonancia VRM Lite, interfaz USB de audio y MIDI y Bluetooth (con audio según la región) en solo 11,5 kg.",
      bestFor: {en:"Compact home piano with CFX sound",es:"Piano de hogar compacto con sonido CFX"},
      facts: [
        {"icon":"piano","value":"GHC (Graded Hammer Compact)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"11.5 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    567: {
      desc: "Classic living-room cabinet piano with GrandTouch-E mechanics (with escapement and synthetic ivory and ebony covers), CFX grand piano samples with VRM Lite, 192-note polyphony, three pedals and USB connection to use the Smart Pianist app. It is the ideal option for those who practise seriously at home.",
      desc_es: "Piano de mueble clásico para el salón con mecánica GrandTouch-E (con escape y cubiertas sintéticas de marfil y ébano), muestras del piano de cola CFX con VRM Lite, 192 notas de polifonía, tres pedales y conexión USB para usar la aplicación Smart Pianist. Es la opción ideal para quienes practican en serio en casa.",
      bestFor: {en:"Classic living-room console",es:"Mueble clásico para el salón"},
      facts: [
        {"icon":"piano","value":"GrandTouch-E (escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"42 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    565: {
      desc: "Affordable console piano equipped with the PHA-4 Standard action with escapement, SuperNATURAL sound engine, 256-note polyphony, integrated triple pedal unit and Bluetooth audio and MIDI. It is designed for students and beginners looking for a compact and reliable cabinet.",
      desc_es: "Piano de consola asequible equipado con la acción PHA-4 Standard con escape, motor de sonido SuperNATURAL, 256 notas de polifonía, pedalera triple integrada y Bluetooth de audio y MIDI. Está pensado para estudiantes y principiantes que buscan un mueble compacto y fiable.",
      bestFor: {en:"Console with true escapement feel",es:"Mueble con auténtico escape"},
      facts: [
        {"icon":"piano","value":"PHA-4 Standard (escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"256","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"37 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    573: {
      desc: "The entry point to the Arius range with 88 weighted GHS keys, CFX grand samples with VRM Lite, 192-note polyphony and USB connection for digital scores. It includes a fixed cabinet with sliding cover, triple pedal unit with half pedal and 8 W + 8 W speakers.",
      desc_es: "La puerta de entrada a la gama Arius con 88 teclas contrapesadas GHS, muestras del gran cola CFX con VRM Lite, 192 notas de polifonía y conexión USB para partituras digitales. Incluye mueble fijo con tapa deslizante, triple pedalera con medio pedal y altavoces de 8 W + 8 W.",
      bestFor: {en:"Most affordable furniture console",es:"Mueble más asequible"},
      facts: [
        {"icon":"piano","value":"GHS (no escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"38 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    572: {
      desc: "Compact 88-key portable piano that mounts exactly the same PHA-4 Standard keyboard with escapement as the FP-30X. It adds a SuperNATURAL sound engine, Bluetooth MIDI and built-in speakers, offering the most faithful hammer response in its price range.",
      desc_es: "Piano portátil compacto de 88 teclas que monta exactamente el mismo teclado PHA-4 Standard con escape que el FP-30X. Suma motor de sonido SuperNATURAL, Bluetooth MIDI y altavoces integrados, ofreciendo la respuesta de martillo más fiel en su franja de precio.",
      bestFor: {en:"First serious piano on a budget",es:"Primer piano serio con presupuesto ajustado"},
      facts: [
        {"icon":"piano","value":"PHA-4 Standard (escapement)","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"96","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"12.6 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    },
    571: {
      desc: "Ultrathin 88-key piano with Smart Scaled Hammer Action mechanics, AiR sound engine, 192-note polyphony, battery operation and Bluetooth adapter for audio and MIDI. With just 232 mm of depth, it is designed for small apartments without giving up weighted touch.",
      desc_es: "Piano ultradelgado de 88 teclas con mecánica Smart Scaled Hammer Action, motor de sonido AiR, 192 notas de polifonía, funcionamiento a pilas y adaptador Bluetooth para audio y MIDI. Con solo 232 mm de fondo, está pensado para pisos pequeños sin renunciar al tacto contrapesado.",
      bestFor: {en:"Slim apartment piano with full hammer feel",es:"Piano de apartamento fino con tacto de martillo completo"},
      facts: [
        {"icon":"piano","value":"Smart Scaled Hammer Action","label":{"en":"Keyboard action","es":"Acción del teclado"},"tone":"good"},
        {"icon":"layers","value":"192","label":{"en":"Polyphony","es":"Polifonía"},"tone":"good"},
        {"icon":"weight","value":"11.2 kg","label":{"en":"Weight","es":"Peso"},"tone":"good"}
      ]
    }
  },
  'scarlett-vs-volt': {
    15: {
      desc: "The fourth generation of the most popular interface on the market. It offers 120 dB of dynamic range, two clean preamps with 69 dB of gain capable of moving demanding dynamic microphones, automatic level adjustment with Clip Safe protection, Air mode to add vocal presence and loopback for live shows.",
      desc_es: "La cuarta generación de la interfaz más popular del mercado. Ofrece 120 dB de rango dinámico, dos previos limpios con 69 dB de ganancia capaces de mover micrófonos dinámicos exigentes, ajuste automático de niveles con protección Clip Safe, modo Air para dar presencia vocal y loopback para directos.",
      bestFor: {en:"Home studio recording",es:"Estudio casero, sencillez y voces limpias"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +69 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    55: {
      desc: "Universal Audio sound quality with simple, direct handling. It incorporates a Vintage mode that emulates the classic UA 610 valve preamp to bring warmth from the input, two preamps with 55 dB of clean gain, 24-bit/192 kHz conversion, 5-pin MIDI ports, direct monitoring and a metal chassis with a retro design.",
      desc_es: "Calidad de sonido Universal Audio con un manejo sencillo y directo. Incorpora un modo Vintage que emula el clásico previo a válvulas UA 610 para dar calidez desde la entrada, dos previos con 55 dB de ganancia limpia, conversión a 24 bits/192 kHz, puertos MIDI de 5 pines, monitorización directa y un chasis metálico con diseño retro.",
      bestFor: {en:"Home recording with analog character",es:"Estudio casero con carácter analógico y MIDI"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, 55 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'scarlett-vs-ssl': {
    18: {
      desc: "The classic sound of Solid State Logic on your work desk. It incorporates two preamps with 64 dB of gain, the analogue Legacy 4K circuit to give brightness and punch to vocals, 32-bit float / 192 kHz conversion, independent dual headphone outputs, MIDI ports, DC-coupled outputs and loopback function.",
      desc_es: "El sonido clásico de Solid State Logic sobre tu mesa de trabajo. Incorpora dos previos con 64 dB de ganancia, el circuito analógico Legacy 4K para dar brillo y pegada a las voces, conversión a 32 bits flotante / 192 kHz, doble salida de auriculares independiente, puertos MIDI, salidas acopladas en continua y función loopback.",
      bestFor: {en:"Home recording with analog character",es:"Estudio casero con carácter analógico y MIDI"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, 64 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    15: {
      desc: "The fourth generation of the most popular interface for home studios. It offers 120 dB of dynamic range, two clean preamps with 69 dB of gain capable of moving demanding microphones, automatic level adjustment with Clip Safe protection, Air mode to add vocal presence and loopback for live shows.",
      desc_es: "La cuarta generación de la interfaz más popular para estudios caseros. Ofrece 120 dB de rango dinámico, dos previos limpios con 69 dB de ganancia capaces de mover micrófonos exigentes, ajuste automático de niveles con protección Clip Safe, modo Air para dar presencia vocal y loopback para directos.",
      bestFor: {en:"Home studio recording",es:"Estudio casero, sencillez y voces limpias"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +69 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'scarlett-vs-motu': {
    15: {
      desc: "The fourth generation of the most popular interface on the market. It offers 120 dB of dynamic range, preamps with 69 dB of gain capable of moving any dynamic microphone, automatic level adjustment with Clip Safe protection, Air mode to add vocal presence and loopback routing for streaming and podcasts.",
      desc_es: "La cuarta generación de la interfaz más popular del mercado. Ofrece 120 dB de rango dinámico, previos con 69 dB de ganancia capaces de mover cualquier micrófono dinámico, ajuste automático de niveles con protección Clip Safe, modo Air para aportar presencia vocal y enrutamiento loopback para streaming y pódcasts.",
      bestFor: {en:"Home studio, streaming",es:"Estudio casero, directos y pódcasts"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +69 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    54: {
      desc: "One of the best value-for-money ratios in its category for home studios. It features ESS Sabre32 Ultra DAC converters, a built-in loopback function for live shows, 5-pin MIDI ports and a full-colour LCD with real-time level meters for all its inputs and outputs.",
      desc_es: "Una de las mejores relaciones calidad-precio de su categoría para estudios caseros. Equipa convertidores DAC ESS Sabre32 Ultra, función loopback integrada para directos, puertos MIDI de 5 pines y una pantalla LCD a todo color con medidores de nivel en tiempo real para todas sus entradas y salidas.",
      bestFor: {en:"Audio quality, headphone monitoring, metering",es:"Calidad de conversión, monitorización y medición visual"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps, 60 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C (USB 2.0)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'rme-vs-motu': {
    54: {
      desc: "The best value for money in its category for home studios. It features ESS Sabre32 Ultra DAC converters, a built-in loopback function for streaming and a full-colour LCD with real-time level meters for all its inputs and outputs, something unique in its price range.",
      desc_es: "La mejor relación calidad-precio de su categoría para estudios domésticos. Equipa convertidores DAC ESS Sabre32 Ultra, función loopback integrada para streaming y una pantalla LCD a todo color con medidores de nivel en tiempo real para todas sus entradas y salidas, algo único en su rango de precio.",
      bestFor: {en:"Budget home recording",es:"Grabación doméstica económica"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps, 60 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C (USB 2.0)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
,
    17: {
      desc: "The absolute reference in professional portable recording. Combines RME's legendary drivers with SteadyClock FS jitter suppression, impeccable AD/DA conversion, ADAT expansion and the TotalMix FX mixer with zero-latency effects and submixes.",
      desc_es: "La referencia absoluta en grabación portátil profesional. Combina los legendarios controladores de RME con la supresión de jitter SteadyClock FS, conversión AD/DA impecable, expansión ADAT y el mezclador TotalMix FX con efectos y submezclas a latencia cero.",
      bestFor: {en:"Portable recording reference",es:"Referencia de grabación portátil"},
      facts: [
        {"icon":"layers","value":"4x4 analog in/out (12x12 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps, up to +65 dB (76 dB range)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0 (TotalMix FX, SteadyClock FS)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'premium-interfaces': {
    183: {
      desc: "Professional 188-channel USB 3.0 interface with RME\u2019s legendary driver stability. It integrates 135 dB D/A conversion, SteadyClock FS clock, a 48-channel TotalMix FX mixer, autonomous DURec recording to USB memories, MADI connectivity and four Hi-Z instrument inputs.",
      desc_es: "Interfaz profesional USB 3.0 de 188 canales con la legendaria estabilidad de controladores de RME. Integra conversi\u00f3n D/A de 135 dB, reloj SteadyClock FS, mezclador TotalMix FX de 48 canales, grabaci\u00f3n aut\u00f3noma DURec a memorias USB, conectividad MADI y cuatro entradas de instrumento Hi-Z.",
      bestFor: {en:"Touring and complex routing",es:"Giras y enrutamiento complejo"},
      facts: [
        {"icon":"gauge","value":"D/A 135 dB","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"Transparent","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 3.0 + MADI","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    513: {
      desc: "A 16\u00d722-channel rack interface over Thunderbolt 3 equipped with eight Unison preamps and HEXA Core UAD processing. It lets you record with Neve, API and Manley emulations without perceptible latency, adding built-in monitor correction, automatic gain, 7.1 support and a 130 dB dual-crystal clock.",
      desc_es: "Interfaz en formato rack de 16\u00d722 canales por Thunderbolt 3 equipada con ocho previos Unison y procesamiento HEXA Core UAD. Permite grabar con emulaciones de Neve, API y Manley sin latencia perceptible, sumando correcci\u00f3n de monitores integrada, ganancia autom\u00e1tica, soporte 7.1 y reloj de doble cristal de 130 dB.",
      bestFor: {en:"Band tracking with UAD DSP",es:"Grabaci\u00f3n de bandas con DSP UAD"},
      facts: [
        {"icon":"gauge","value":"D/A 130 dB","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"8\u00d7 Unison","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Thunderbolt 3 (Tipo-C)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    512: {
      desc: "A USB-C desktop interface compatible with AES67 and Dante networks. It incorporates two Neumann preamps up to +78 dB, a touchscreen with DSP processing (equalisation, dynamics and reverb), 136 dBA reference conversion up to 192 kHz and a dual headphone amplifier with crossfeed function.",
      desc_es: "Interfaz de sobremesa USB-C compatible con redes AES67 y Dante. Incorpora dos previos Neumann de hasta +78 dB, pantalla t\u00e1ctil con procesamiento DSP (ecualizaci\u00f3n, din\u00e1mica y reverb), conversi\u00f3n de referencia de 136 dBA hasta 192 kHz y doble amplificador de auriculares con funci\u00f3n crossfeed.",
      bestFor: {en:"Reference conversion, 2 pres",es:"Conversi\u00f3n de referencia con 2 pres"},
      facts: [
        {"icon":"gauge","value":"A/D 136 dBA","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"2\u00d7 Neumann, 78 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C + AES67/RAVENNA","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    676: {
      desc: "A 24\u00d732-channel Thunderbolt 3 flagship with eight discrete console preamps (75 dB and Smartgain), 32-bit/192 kHz ESS conversion (133 dB) and ultra-fast native recording at 0.99 ms. macOS only, it includes DB25, ADAT, dual monitor outputs and physical ORBIT impedance control to shape dynamic and ribbon microphones.",
      desc_es: "Buque insignia de 24\u00d732 canales por Thunderbolt 3 con ocho previos discretos de consola (75 dB y Smartgain), conversi\u00f3n ESS de 32 bits/192 kHz (133 dB) y grabaci\u00f3n nativa ultrarr\u00e1pida a 0,99 ms. Exclusiva para macOS, incluye puertos DB25, ADAT, doble salida de monitores y control f\u00edsico de impedancia ORBIT para moldear micr\u00f3fonos din\u00e1micos y de cinta.",
      bestFor: {en:"Console sound, 8 pres",es:"Sonido de consola con 8 pres"},
      facts: [
        {"icon":"gauge","value":"32-bit/192 kHz ESS","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"8\u00d7 consola, 75 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Thunderbolt 3","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    515: {
      desc: "A USB-C interface and monitor controller designed for immersive mixing up to 9.1.6 Dolby Atmos via 16 analogue outputs. It integrates a dual DSP processor with 32 room calibration profiles, eight-band EQ per channel, bass management, ADAT/AES ports and two console preamps with a clean/colour switch.",
      desc_es: "Interfaz USB-C y controlador de monitores dise\u00f1ado para mezcla inmersiva hasta 9.1.6 Dolby Atmos mediante 16 salidas anal\u00f3gicas. Integra doble procesador DSP con 32 perfiles de calibraci\u00f3n de sala, ecualizaci\u00f3n de ocho bandas por canal, gesti\u00f3n de graves, puertos ADAT/AES y dos previos de consola con interruptor limpio/color.",
      bestFor: {en:"Immersive monitoring control",es:"Control de monitorizaci\u00f3n inmersiva"},
      facts: [
        {"icon":"gauge","value":"D/A 126.5 dB","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"2\u00d7 consola","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C + ADAT/AES","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    677: {
      desc: "A 1U rack interface with 30\u00d744 channels and dual Thunderbolt 3 and USB connectivity. It gathers twelve discrete 75 dB preamps, 24-bit/192 kHz conversion (130 dB) with AFC clock, room acoustic correction and a hybrid platform of 6 DSP and 2 FPGA with 50 integrated effects at near-zero latency.",
      desc_es: "Interfaz de rack 1U de 30\u00d744 canales con doble conectividad Thunderbolt 3 y USB. Re\u00fane doce previos discretos de 75 dB, conversi\u00f3n a 24 bits/192 kHz (130 dB) con reloj AFC, correcci\u00f3n ac\u00fasticas de sala y una plataforma h\u00edbrida de 6 DSP y 2 FPGA con 50 efectos integrados a latencia casi nula.",
      bestFor: {en:"DSP tracking with 12 pres",es:"Grabaci\u00f3n con DSP y 12 previos"},
      facts: [
        {"icon":"gauge","value":"130 dB, AFC clock","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"12\u00d7 discretos, 75 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Thunderbolt 3 + USB","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'portable-interfaces': {
    17: {
      desc: "The absolute reference for professional portable recording. Combines RME\u2019s legendary drivers with SteadyClock FS jitter suppression and pristine AD/DA conversion. Its TotalMix FX mixer offers effect sends and submixes at zero latency, maintaining an ultra-fast response both live and when playing demanding virtual instruments.",
      desc_es: "La referencia absoluta en grabaci\u00f3n port\u00e1til profesional. Combina la estabilidad de los controladores de RME con la supresi\u00f3n de jitter SteadyClock FS y una conversi\u00f3n AD/DA impecable. Su mezclador TotalMix FX ofrece env\u00edos de efectos y submezclas a latencia cero, manteniendo una respuesta ultrarr\u00e1pida tanto en directo como al tocar instrumentos virtuales exigentes.",
      bestFor: {en:"Pro mobile recording",es:"Grabaci\u00f3n m\u00f3vil profesional"},
      facts: [
        {"icon":"layers","value":"4-in / 4-out (12 total)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +65 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    512: {
      desc: "USB-C portable interface compatible with AES67 and Dante networks. Equips two Neumann preamps up to +78 dB, DSP processing with touchscreen (equalisation, dynamics and reverb), 136 dBA reference conversion up to 192 kHz and dual headphone amplifier with crossfeed function.",
      desc_es: "Interfaz port\u00e1til USB-C compatible con redes AES67 y Dante. Equipa dos previos Neumann de hasta +78 dB, procesamiento DSP con pantalla t\u00e1ctil (ecualizaci\u00f3n, din\u00e1mica y reverb), conversi\u00f3n de referencia de 136 dBA hasta 192 kHz y doble amplificador de auriculares con funci\u00f3n crossfeed.",
      bestFor: {en:"Reference conversion, 2 pres",es:"Conversi\u00f3n de referencia con 2 pres"},
      facts: [
        {"icon":"gauge","value":"A/D 136 dBA","label":{"en":"Conversion","es":"Conversi\u00f3n"},"tone":"good"},
        {"icon":"microphone","value":"2\u00d7 Neumann, 78 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C + AES67/RAVENNA","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    9013: {
      desc: "Universal Audio studio sound in a backpack format for Windows: two Unison preamps, 24-bit/192 kHz audio and an internal DSP processor for recording with classic emulations almost without latency. Its Heritage edition adds more than twenty effects as standard.",
      desc_es: "El sonido de estudio de Universal Audio en formato mochila para Windows: dos previos Unison, audio a 24 bits/192 kHz y procesador DSP interno para grabar con emulaciones cl\u00e1sicas casi sin retardo. Su edici\u00f3n Heritage suma m\u00e1s de veinte efectos de serie.",
      bestFor: {en:"Pro tracking with UAD DSP",es:"Grabaci\u00f3n profesional con DSP UAD"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 Unison, +65 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 3 Tipo-C (Windows)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    9014: {
      desc: "Apogee\u2019s slimmest travel option: 2 inputs and 4 outputs with +65 dB preamps, 125 dB conversion and built-in DSP. Its aluminium chassis fits in any computer sleeve and powers directly via USB-C.",
      desc_es: "La opci\u00f3n m\u00e1s delgada de Apogee para viajar: 2 entradas y 4 salidas con previos de +65 dB, conversi\u00f3n de 125 dB y DSP integrado. Su chasis de aluminio cabe en cualquier funda de ordenador y se alimenta directamente por USB-C.",
      bestFor: {en:"Ultrathin Mac and iPad conversion",es:"Conversi\u00f3n ultrafina para Mac e iPad"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +65 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Doble USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    9015: {
      desc: "18 inputs and 22 outputs in a half-rack steel chassis: +74 dB preamps, ESS Sabre32 conversion, digital ports, MIDI and autonomous mixing via CueMix 5 without the need for a computer. Ideal for tours with keyboards and live shows.",
      desc_es: "18 entradas y 22 salidas en una carcasa de acero de medio rack: previos de +74 dB, conversi\u00f3n ESS Sabre32, puertos digitales, MIDI y mezcla aut\u00f3noma mediante CueMix 5 sin necesidad de ordenador. Resulta ideal para giras con teclados y directos.",
      bestFor: {en:"Live rigs, synths and multi-I/O",es:"Directos, sintes y muchas entradas/salidas"},
      facts: [
        {"icon":"layers","value":"18-in / 22-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +74 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C, MIDI, ADAT","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    53: {
      desc: "Console-grade preamplifiers in a compact, rugged unit. It gathers two Class A preamps (58 dB), a JFET instrument input, dual headphone outputs and monitor control via ScrollControl, powered directly via USB-C.",
      desc_es: "Preamplificadores de consola en un equipo compacto y resistente. Re\u00fane dos previos Clase A (58 dB), entrada de instrumento JFET, doble salida de auriculares y control de monitores mediante ScrollControl, aliment\u00e1ndose directamente por USB-C.",
      bestFor: {en:"Warm console preamps on the road",es:"Previos c\u00e1lidos de consola para viajar"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out (+ ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 Clase A, +58 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    18: {
      desc: "The British character of Solid State Logic ready to carry: preamps with 64 dB of gain, the analogue Legacy 4K circuit and 32-bit float / 192 kHz conversion. It adds MIDI ports, DC-coupled outputs and loopback function.",
      desc_es: "El car\u00e1cter brit\u00e1nico de Solid State Logic listo para llevar: previos con 64 dB de ganancia, circuito anal\u00f3gico Legacy 4K y conversi\u00f3n a 32 bits flotante / 192 kHz. A\u00f1ade puertos MIDI, salidas acopladas en continua y funci\u00f3n loopback.",
      bestFor: {en:"High-headroom recording and MIDI",es:"Grabaci\u00f3n con mucho margen y MIDI"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +64 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    15: {
      desc: "The fourth generation of the most popular model on the market in a compact metal case powered via USB. It offers 120 dB of dynamic range, preamps with 69 dB of gain, Air mode to add vocal presence and loopback for recording outside the studio.",
      desc_es: "La cuarta generaci\u00f3n del modelo m\u00e1s popular del mercado en una carcasa met\u00e1lica compacta y alimentada por USB. Ofrece 120 dB de rango din\u00e1mico, previos con 69 dB de ganancia, modo Air para dar presencia vocal y loopback para grabar fuera del estudio.",
      bestFor: {en:"Best all-around entry interface",es:"La mejor interfaz de entrada vers\u00e1til"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +69 dB","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'fix-clipping-scarlett': {
    15: {
      desc: "The fourth generation of the most popular interface for home studios stands out for incorporating Auto Gain and Clip Safe protection, which automatically adjusts levels to avoid accidental distortion. It also offers 120 dB of dynamic range, preamps with 69 dB of gain capable of moving any dynamic microphone, Air mode to add vocal presence and loopback function for live streams and podcasts.",
      desc_es: "La cuarta generación de la interfaz más popular para estudios caseros destaca por incorporar Auto Gain y protección Clip Safe, que ajusta automáticamente los niveles para evitar distorsiones accidentales. Además, ofrece 120 dB de rango dinámico, previos con 69 dB de ganancia capaces de mover cualquier micrófono dinámico, modo Air para dar presencia vocal y función loopback para directos y pódcasts.",
      bestFor: {en:"Best all-around entry interface",es:"La opción de entrada más versátil"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, +69 dB gain","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'budget-interfaces': {
    53: {
      desc: "Console-grade preamps in a compact format. It packs the same Class-A microphone preamps as Audient\u2019s ASP8024 console (with 58 dB of gain), dual headphone outputs, a JFET DI instrument input and the ScrollControl function for easily managing your monitors.",
      desc_es: "Preamplificadores con calidad de consola en un formato compacto. Incorpora los mismos previos de micr\u00f3fono Clase A de la consola ASP8024 de Audient (con 58 dB de ganancia), doble salida de auriculares, entrada de instrumento DI JFET y la funci\u00f3n ScrollControl para gestionar los monitores con facilidad.",
      bestFor: {en:"Warm console preamps for home studios",es:"Previos c\u00e1lidos de consola en casa"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out (+ ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 Clase A (58 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    18: {
      desc: "Solid State Logic in an interface. Legendary SSL 4K preamps, Legacy 4K analogue channel strip, and professional monitoring features. Updated MKII with 32-bit/192 kHz converters. SSL preamps offer 64 dB of gain, while MIDI I/O, DC-coupled outputs and loopback suit keyboards and streaming.",
      desc_es: "El car\u00e1cter de Solid State Logic en tu escritorio. Incluye los cl\u00e1sicos previos SSL con 64 dB de ganancia, el circuito anal\u00f3gico Legacy 4K y funciones avanzadas de monitorizaci\u00f3n. Su versi\u00f3n renovada ofrece conversi\u00f3n a 32 bits / 192 kHz, puertos MIDI, salidas DC-coupled y loopback para teclados y directos.",
      bestFor: {en:"High-headroom recording and MIDI",es:"Grabaci\u00f3n con mucho margen y MIDI"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 (64 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    54: {
      desc: "One of the best value-for-money ratios in its category for home studios. ESS Sabre32 Ultra DAC converters, built-in loopback for streaming and a full-color LCD with real-time level meters for all inputs and outputs.",
      desc_es: "Una de las mejores relaciones calidad-precio de su categor\u00eda para estudios caseros. Equipa convertidores DAC ESS Sabre32 Ultra, funci\u00f3n loopback integrada para streaming y una pantalla LCD a todo color con medidores de nivel en tiempo real para todas sus entradas y salidas.",
      bestFor: {en:"Clear metering and great conversion",es:"Medici\u00f3n clara y gran conversi\u00f3n"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 (60 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C (USB 2.0)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    15: {
      desc: "The fourth generation of the most popular interface on the market. It offers 120 dB of dynamic range, preamps with 69 dB of gain capable of moving any dynamic microphone, Air mode to add vocal presence and loopback routing for streaming and podcasts.",
      desc_es: "La cuarta generaci\u00f3n de la interfaz m\u00e1s popular del mercado. Ofrece 120 dB de rango din\u00e1mico, previos con 69 dB de ganancia capaces de mover cualquier micr\u00f3fono din\u00e1mico, modo Air para aportar presencia vocal y enrutamiento loopback para streaming y p\u00f3dcasts.",
      bestFor: {en:"Best all-around entry interface",es:"La opci\u00f3n de entrada m\u00e1s vers\u00e1til"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 (69 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    263: {
      desc: "A 2-in/2-out USB-C interface combining a Vintage mode (based on the classic UA 610 valve preamp) with a real analogue compressor inspired by the mythical 1176. It features 24-bit/192 kHz conversion, 55 dB of clean gain, MIDI connections and an excellent headphone amplifier.",
      desc_es: "Interfaz USB-C de 2 entradas y 2 salidas que combina un modo Vintage (basado en el cl\u00e1sico previo a v\u00e1lvulas UA 610) con un compresor anal\u00f3gico real inspirado en el limitador 1176. Cuenta con conversi\u00f3n a 24 bits / 192 kHz, 55 dB de ganancia limpia, conexiones MIDI y un excelente amplificador de auriculares.",
      bestFor: {en:"Finished vocals with analog compression",es:"Voces pulidas con compresi\u00f3n anal\u00f3gica"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, Vintage 610 + compresor 76 (55 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    55: {
      desc: "Universal Audio sound quality with simple, direct handling. Its Vintage mode emulates the classic UA 610 valve preamp, accompanied by two preamps with 55 dB of clean gain, 24-bit/192 kHz conversion, MIDI connections, direct monitoring and a retro-styled metal chassis.",
      desc_es: "Calidad de sonido Universal Audio con un manejo sencillo y directo. Su modo Vintage emula el cl\u00e1sico previo a v\u00e1lvulas UA 610, acompa\u00f1ado de dos previos con 55 dB de ganancia limpia, conversi\u00f3n a 24 bits / 192 kHz, conexiones MIDI, monitorizaci\u00f3n directa y un chasis met\u00e1lico de est\u00e9tica retro.",
      bestFor: {en:"Vintage-toned home recording",es:"Grabaci\u00f3n casera con tono vintage"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2, modo Vintage 610 (55 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    262: {
      desc: "A compact 2-in/2-out USB-C interface designed for recording without complications. It stands out for its Smartgain system, which adjusts levels automatically while you play, plus 58 dB of clean gain, a JFET instrument input, loopback and direct USB power.",
      desc_es: "Interfaz USB-C compacta de 2 entradas y 2 salidas pensada para grabar sin complicaciones. Destaca por su sistema Smartgain, que ajusta los niveles autom\u00e1ticamente mientras tocas, adem\u00e1s de ofrecer 58 dB de ganancia limpia, entrada de instrumento JFET, loopback y alimentaci\u00f3n directa por USB.",
      bestFor: {en:"Easy recording for beginners",es:"Grabaci\u00f3n sencilla para principiantes"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 EVO (58 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    550: {
      desc: "A 24-bit/96 kHz USB 2.0 interface in 1U rack format with 18 inputs and 20 outputs, equipped with 8 MIDAS-designed preamps with phantom power. Includes dual headphone outputs, latency-free direct monitoring, MIDI and optical ADAT expansion to reach up to 16 preamps by connecting an ADA8200 module.",
      desc_es: "Interfaz USB 2.0 en formato rack de 18 entradas y 20 salidas, equipada con 8 previos dise\u00f1ados por MIDAS con alimentaci\u00f3n phantom. Incluye conversi\u00f3n a 24 bits / 96 kHz, doble salida de auriculares, monitorizaci\u00f3n directa sin latencia, MIDI y expansi\u00f3n \u00f3ptica ADAT para alcanzar hasta 16 previos conectando un m\u00f3dulo ADA8200.",
      bestFor: {en:"Multi-mic drums and bands on a budget",es:"Bater\u00edas y bandas con presupuesto ajustado"},
      facts: [
        {"icon":"layers","value":"18-in / 20-out (+ ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"8, dise\u00f1o MIDAS","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0 (Tipo-B)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    551: {
      desc: "A 2-in/2-out USB-C interface powered by USB, with 110 dB of dynamic range and conversion up to 24-bit/192 kHz. It integrates a rear USB-A port (up to 250 mA) for MIDI controllers, 5-pin MIDI ports and stereo loopback. Includes a complete software package with Ableton Live Lite, Analog Lab Intro, 4 Arturia effects, Guitar Rig 6 LE and 3-month subscriptions to Auto-Tune and Splice.",
      desc_es: "Interfaz USB-C de 2 entradas y 2 salidas alimentada por USB, con 110 dB de rango din\u00e1mico y conversi\u00f3n hasta 24 bits / 192 kHz. Integra un puerto USB-A trasero (hasta 250 mA) para controladores MIDI, puertos MIDI de 5 pines y loopback est\u00e9reo. Incluye un completo paquete de software con Ableton Live Lite, Analog Lab Intro, 4 efectos de Arturia, Guitar Rig 6 LE y suscripciones de 3 meses a Auto-Tune y Splice.",
      bestFor: {en:"Laptop producers needing hub plus software",es:"Productores con port\u00e1til que buscan hub y software"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 (56 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C + hub USB-A","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'best-interface': {
    17: {
      desc: "The absolute reference for professional portable recording. Combines RME\u2019s legendary drivers with SteadyClock FS jitter suppression and pristine AD/DA conversion. Its TotalMix FX mixer offers a routing matrix with FX sends and submixes with zero latency, while its drivers keep response ultra-fast both live and when playing demanding virtual instruments.",
      desc_es: "La referencia absoluta en grabaci\u00f3n port\u00e1til profesional. Combina los legendarios controladores de RME con la supresi\u00f3n de jitter SteadyClock FS y una conversi\u00f3n AD/DA impecable. Su mezclador TotalMix FX ofrece una matriz de enrutamiento con env\u00edos de efectos y submezclas sin latencia, mientras sus drivers mantienen una respuesta ultrarr\u00e1pida tanto en directo como al tocar instrumentos virtuales exigentes.",
      bestFor: {en:"Pro mobile recording",es:"Grabaci\u00f3n m\u00f3vil profesional"},
      facts: [
        {"icon":"layers","value":"4x4 analog in/out (12x12 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+65 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    16: {
      desc: "Elite-class 10x6 Thunderbolt 3 interface for Mac and Windows. UAD-2 DUO or QUAD Core processing, two Unison preamps with Auto-Gain, 24-bit/192 kHz conversion and the Essentials+ plugin bundle for near-zero-latency tracking. Its Unison technology reconfigures the input impedance and gain to replicate classic preamps like Neve or API.",
      desc_es: "Interfaz de \u00e9lite 10x6 Thunderbolt 3 para Mac y Windows. Incorpora procesamiento UAD-2 DUO o QUAD Core, dos preamplificadores Unison con funci\u00f3n Auto-Gain, conversi\u00f3n de 24 bits/192 kHz y el paquete de plugins Essentials+ para grabar con latencia casi nula. Su tecnolog\u00eda Unison reconfigura la impedancia y ganancia de entrada para replicar previos cl\u00e1sicos como Neve o API.",
      bestFor: {en:"Pro UAD plugin tracking",es:"Grabaci\u00f3n con plugins UAD"},
      facts: [
        {"icon":"layers","value":"2x6 analog in/out (10x6 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 Unison preamps (+65 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Thunderbolt 3","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    18: {
      desc: "Solid State Logic in an interface. Legendary SSL 4K preamps, Legacy 4K analogue channel strip, and professional monitoring features. Updated MKII with 32-bit/192 kHz converters. SSL preamps offer 64 dB of gain, while MIDI I/O, DC-coupled outputs and loopback suit keyboards and streaming.",
      desc_es: "El car\u00e1cter cl\u00e1sico de Solid State Logic en formato de escritorio. Sus dos previos entregan 64 dB de ganancia con conversi\u00f3n de 24 bits/192 kHz e incorporan el circuito anal\u00f3gico Legacy 4K para aportar pegada y brillo desde la toma. Suma puertos MIDI, salidas acopladas en CC, loopback y doble salida de auriculares independiente.",
      bestFor: {en:"Classic SSL sound and MIDI",es:"Sonido cl\u00e1sico SSL y MIDI"},
      facts: [
        {"icon":"layers","value":"2-in / 4-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+64 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    15: {
      desc: "The world's best-selling audio interface just got better. 120 dB dynamic range, Air mode, and Loopback for streaming. Studio-quality conversion. Up to 24-bit conversion captures clean takes, Air mode adds presence and gentle high lift, and generous gain handles dynamic microphones without a booster.",
      desc_es: "La puerta de entrada m\u00e1s intuitiva y vers\u00e1til para grabar en casa. Sus dos previos ofrecen hasta 69 dB de ganancia limpia con 120 dB de rango din\u00e1mico y conversi\u00f3n a 24 bits/192 kHz, sumando el modo Air para dar presencia a las voces y funci\u00f3n loopback para emisiones en directo.",
      bestFor: {en:"Best all-around entry interface",es:"Primera interfaz vers\u00e1til y sencilla"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+69 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    54: {
      desc: "The best value in its class for home studios. ESS Sabre32 Ultra DAC converters, built-in loopback for streaming and a full-color LCD with real-time level meters for all inputs and outputs \u2014 unique at this price.",
      desc_es: "La mejor relaci\u00f3n calidad-precio para empezar con precisi\u00f3n visual. Equipa convertidores ESS Sabre32 Ultra, funci\u00f3n loopback integrada para directos y una pantalla LCD a todo color con medidores de nivel en tiempo real para todas sus entradas y salidas, algo \u00fanico en su rango de precio.",
      bestFor: {en:"Clear metering for beginners",es:"Medidores precisos y conversi\u00f3n neutra"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+60 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C (USB 2.0)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    9011: {
      desc: "Console-grade preamps with ADAT expansion. Two Audient Console mic preamps with 75 dB of clean gain, 32-bit/192 kHz conversion with 128 dB dynamic range, and onboard DSP (EQ, compression, reverb). RoomTune monitor correction, Analogue Tone Suite (ORBIT, HMX, LIFT, GLOW), and monitor control for two speaker pairs. USB-C bus powered.",
      desc_es: "Sonido de consola profesional con expansi\u00f3n ADAT. Equipa dos previos de micr\u00f3fono Audient Console con 75 dB de ganancia limpia, conversi\u00f3n de 32 bits/192 kHz con 128 dB de rango din\u00e1mico y DSP integrado (ecualizaci\u00f3n, compresi\u00f3n y reverberaci\u00f3n). Incluye calibraci\u00f3n ac\u00fastica RoomTune, el paquete Analogue Tone Suite (ORBIT, HMX, LIFT, GLOW) y control para dos pares de monitores alimentado por USB-C.",
      bestFor: {en:"Console preamps with room to grow",es:"Previos de consola y expansi\u00f3n ADAT"},
      facts: [
        {"icon":"layers","value":"2x4 analog in/out (10x4 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+75 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    9012: {
      desc: "UA quality with three Tone Shaping modes and 32-bit/192 kHz conversion. Two digitally controlled preamps with 60 dB gain (Warmth, Focus, Shine modes), full-color Smart Display, Auto-Gain with Clip Protection, independent 48V phantom per channel, and bus-powered USB-C operation. Integrates with UAD Console and LUNA.",
      desc_es: "Sonido UA con control digital moderno. Cuenta con dos previos de 60 dB con tres perfiles tonales (Warmth, Focus y Shine), conversi\u00f3n de 32 bits/192 kHz, pantalla a color, funci\u00f3n Auto-Gain, alimentaci\u00f3n phantom independiente por canal e integraci\u00f3n con UAD Console.",
      bestFor: {en:"UA tone with modern control",es:"Sonido UA con control moderno"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+60 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    263: {
      desc: "A 2-in/2-out USB-C interface with a real analog 76 compressor inspired by the UA 1176 and a Vintage mode based on the UA 610 preamp. 24-bit/192 kHz conversion, 55 dB of clean gain, phantom power, MIDI I/O and a class-leading headphone amp.",
      desc_es: "Compresi\u00f3n anal\u00f3gica directa antes de llegar al ordenador. Combina dos previos de 55 dB con modo Vintage (basado en el previo a v\u00e1lvulas UA 610) y un compresor anal\u00f3gico real inspirado en el cl\u00e1sico 1176, adem\u00e1s de puertos MIDI de 5 pines y conversi\u00f3n de 24 bits/192 kHz.",
      bestFor: {en:"Compression on the way in",es:"Compresi\u00f3n anal\u00f3gica en la toma"},
      facts: [
        {"icon":"layers","value":"2-in / 2-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (+55 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    679: {
      desc: "Guitar-first 2-in/5-out USB interface with triple-topology Hi-Z inputs (JFET/PURE/ACTIVE), Z-TONE impedance, built-in tuner and noiseless Amp Out. 2 mic pres with phantom, MIDI, 24-bit/192 kHz, AmpliTube 5 SE + TONEX SE included. PURE, JFET and ACTIVE modes shape tone before any plugin loads.",
      desc_es: "La herramienta definitiva para grabar guitarra y bajo el\u00e9ctrico. Integra una entrada frontal Hi-Z con tres circuitos anal\u00f3gicos (JFET, PURE y ACTIVE), control de impedancia Z-TONE, afinador integrado y salida Amp Out para reamping, acompa\u00f1ada de dos previos de micro, MIDI y licencias de AmpliTube 5 SE y TONEX SE.",
      bestFor: {en:"Guitar and bass recording",es:"Grabaci\u00f3n de guitarra y bajo"},
      facts: [
        {"icon":"layers","value":"2-in / 5-out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"1 Hi-Z + 2 mic preamps","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'audient-vs-motu': {
    53: {
      desc: "Professional console sound in a desktop format. It mounts the same 58 dB Class A preamps as the ASP8024 desks, JFET instrument input, dual headphone output, 8-channel ADAT expansion and the ScrollControl wheel to handle your DAW.",
      desc_es: "Sonido de consola profesional en formato de escritorio. Monta los mismos previos Clase A de 58 dB que las mesas ASP8024, entrada de instrumento JFET, doble salida de auriculares, expansión ADAT de 8 canales y la rueda ScrollControl para manejar tu DAW.",
      bestFor: {en:"Console preamps at home",es:"Previos de consola en casa"},
      facts: [
        {"icon":"layers","value":"2x4 analog in/out (10x4 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (58 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    54: {
      desc: "The best value for money in its category for home studio. Equips ESS Sabre32 Ultra DAC converters, integrated loopback function for streaming and a full-colour LCD screen with real-time level meters for its inputs and outputs.",
      desc_es: "La mejor relación calidad-precio de su categoría para home studio. Equipa conversores DAC ESS Sabre32 Ultra, función loopback integrada para streaming y una pantalla LCD a todo color con medidores de nivel en tiempo real para sus entradas y salidas.",
      bestFor: {en:"Precise conversion and metering",es:"Conversión y medidores precisos"},
      facts: [
        {"icon":"layers","value":"2x2 analog in/out","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps (60 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB-C (USB 2.0)","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  },
  'apollo-vs-babyface': {
    17: {
      desc: "The absolute reference for professional portable recording. Combines RME\u2019s legendary drivers with SteadyClock FS jitter suppression and pristine AD/DA conversion. Its TotalMix FX mixer offers a routing matrix with FX sends and submixes with zero latency, while its drivers keep response ultra-fast both live and when playing demanding virtual instruments.",
      desc_es: "La referencia absoluta en grabaci\u00f3n port\u00e1til profesional. Combina los legendarios controladores de RME con la supresi\u00f3n de jitter SteadyClock FS y una conversi\u00f3n AD/DA impecable. Su mezclador TotalMix FX ofrece una matriz de enrutamiento con env\u00edos de efectos y submezclas sin latencia, mientras sus drivers mantienen una respuesta ultrarr\u00e1pida tanto en directo como al tocar instrumentos virtuales exigentes.",
      facts: [
        {"icon":"layers","value":"4x4 analog in/out (12x12 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 preamps, up to +65 dB (76 dB range)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"USB 2.0","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    },
    16: {
      desc: "Elite-class 10x6 Thunderbolt 3 interface for Mac and Windows. UAD-2 DUO or QUAD Core processing, two Unison preamps with Auto-Gain, 24-bit/192 kHz conversion and the Essentials+ plugin bundle for near-zero-latency tracking. Its Unison technology reconfigures the input impedance and gain to replicate classic preamps like Neve or API.",
      desc_es: "Interfaz de \u00e9lite 10x6 Thunderbolt 3 para Mac y Windows. Incorpora procesamiento UAD-2 DUO o QUAD Core, dos preamplificadores Unison con funci\u00f3n Auto-Gain, conversi\u00f3n de 24 bits/192 kHz y el paquete de plugins Essentials+ para grabar con latencia casi nula. Su tecnolog\u00eda Unison reconfigura la impedancia y ganancia de entrada para replicar previos cl\u00e1sicos como Neve o API.",
      facts: [
        {"icon":"layers","value":"2x6 analog in/out (10x6 ADAT)","label":{"en":"Inputs / Outputs","es":"Entradas / Salidas"},"tone":"good"},
        {"icon":"microphone","value":"2 previos Unison (+65 dB)","label":{"en":"Preamps","es":"Previos"},"tone":"good"},
        {"icon":"signal","value":"Thunderbolt 3","label":{"en":"Connectivity","es":"Conectividad"},"tone":"good"}
      ]
    }
  }
};

guides.forEach((guide, idx) => {
  if (onlyIds && onlyIds.indexOf(guide.id) === -1) return;
  // AUTO: portada = foto del ganador (producto con mayor score de esta guia)
  // EXCEPCION manual: guias con portada propia (NUNCA sobrescrita por el ganador)
  const GUIDE_COVER_OVERRIDES = { 'starter-studio': 'img/starter-studio.jpg', 'scarlett-vs-motu': 'img/products/f4a53a7544.webp' };
  (function(){
    if (GUIDE_COVER_OVERRIDES[guide.id]) { guide.image = GUIDE_COVER_OVERRIDES[guide.id]; return; }
    const ids = new Set();
    (guide.featuredProducts||[]).forEach(p=>ids.add(p));
    (guide.sections||[]).forEach(s=>(s.products||[]).forEach(p=>ids.add(p)));
    let best=null, bestSc=-1;
    ids.forEach(id=>{
      const pr = products.find(p=>p.id===id);
      if(!pr||!pr.img) return;
      let sc = NaN;
      const blk = GUIDE_SCORES[guide.id];
      if(blk){
        const cand = [pr.title, pr.title_es].map(t=>t&&blk[t]).find(v=>v!==undefined);
        if(cand!==undefined) sc = parseFloat(cand);
      }
      if(isNaN(sc)) sc = parseFloat(pr.score);
      if(!isNaN(sc) && sc>bestSc){ bestSc=sc; best=pr; }
    });
    if(best && best.img) guide.image = best.img;
  })();
  // Aplicar overrides de tarjeta SOLO para esta guia (restaurar despues del build EN+ES)
  const GPO = GUIDE_PRODUCT_OVERRIDES[guide.id];
  const GPO_SAVED = {};
  if (GPO) {
    Object.keys(GPO).forEach(function(pid){
      const pr = products.find(function(p){ return p.id === Number(pid); });
      if(!pr) return;
      GPO_SAVED[pid] = { desc: pr.desc, desc_es: pr.desc_es, facts: pr.facts, bestFor: pr.bestFor };
      const ov = GPO[pid];
      if(ov.desc !== undefined) pr.desc = ov.desc;
      if(ov.desc_es !== undefined) pr.desc_es = ov.desc_es;
      if(ov.bestFor !== undefined) pr.bestFor = ov.bestFor;
      if(ov.facts !== undefined) pr.facts = ov.facts;
    });
  }
  ['en', 'es'].forEach(lang => {
    const html = buildGuidePage(guide, lang, idx);
    const filename = lang === 'es' ? `${guide.id}_es.html` : `${guide.id}.html`;
    fs.writeFileSync(path.join(outDir, filename), html, 'utf8');
    console.log(`Generated: guides/${filename}`);
    if (guide.id === "best-drum-machine" && lang === "es") { console.log("DEBUG WRITE:", html.includes("dólar") ? "DOLAR" : "EURO"); }
    if (guide.id === "best-drum-machine" && lang === "es") console.log("DEBUG HTML DrumBrute ES:", html.includes("dólar") ? "DOLAR" : (html.includes("euro") ? "EURO" : "NEITHER"));
  });
  if (GPO_SAVED && Object.keys(GPO_SAVED).length) {
    Object.keys(GPO_SAVED).forEach(function(pid){
      const pr = products.find(function(p){ return p.id === Number(pid); });
      const sv = GPO_SAVED[pid];
      pr.desc = sv.desc; pr.desc_es = sv.desc_es; pr.facts = sv.facts; pr.bestFor = sv.bestFor;
    });
  }
});

// ===== GENERATE SITEMAP =====
function buildSitemap() {
  const site = 'https://topmusiciangear.com';
  const staticPages = [
    { loc: '/', priority: '1.0', changefreq: 'weekly' },
    { loc: '/about.html', priority: '0.7', changefreq: 'monthly' },
    { loc: '/contact.html', priority: '0.5', changefreq: 'monthly' },
    { loc: '/affiliate-disclosure.html', priority: '0.4', changefreq: 'monthly' },
    { loc: '/cookie-policy.html', priority: '0.4', changefreq: 'monthly' },
    { loc: '/terms.html', priority: '0.4', changefreq: 'monthly' },
    { loc: '/privacy-policy.html', priority: '0.4', changefreq: 'monthly' },
    { loc: '/404.html', priority: '0.1', changefreq: 'monthly' } ];
  var urls = staticPages.map(p => `<url><lastmod>${today}</lastmod><loc>${site}${p.loc}</loc><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`);
  guides.forEach((guide, idx) => {
    var d = guideDates(guide, idx).modified;
    ['', '_es'].forEach(sfx => {
      urls.push(`<url><lastmod>${d}</lastmod><loc>${site}/guides/${guide.id}${sfx}.html</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`);
    });
  });
  var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>';
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), xml, 'utf8');
  console.log('Generated: sitemap.xml (' + (urls.length) + ' URLs)');
}
buildSitemap();

// ===== UPDATE CACHE BUSTERS & INJECT CRAWLABLE GUIDE LINKS INTO INDEX.HTML =====
(function updateIndexHtml() {
  var indexFile = path.join(dir, 'index.html');
  var html = fs.readFileSync(indexFile, 'utf8');
  // Update CSS cache buster
  html = html.replace(/(css\/style\.min\.css\?v=)[a-zA-Z0-9]+/g, '$1' + cacheVerCss);
  // Update JS cache buster (min.js first to avoid partial match by app.js regex)
  // Append dataVer so JS cache busters change when guides.json data changes
  var jsVer = cacheVerJsMin + dataVer;
  html = html.replace(/(js\/app\.min\.js\?v=)[a-zA-Z0-9]+/g, '$1' + jsVer);
  html = html.replace(/(js\/app\.js\?v=)[a-zA-Z0-9]+/g, '$1' + cacheVerJs + dataVer);
  // Sync inline version check: record latest version in localStorage for diagnostics
  // WITHOUT reloading the page (the old location.replace() caused NO_FCP in Lighthouse
  // by navigating away before first paint under throttled network).
  var verCheck = "<script>(function(){try{var a=localStorage.getItem('tmg_v');var u='https://api.github.com/repos/topmusiciangear/topmusiciangear.github.io/contents/version.txt?ref=main&v='+Date.now();function gv(){return fetch(u,{headers:{Accept:'application/vnd.github.v3.raw'}}).then(function(r){if(r.ok)return r;return fetch('/version.txt?t='+Date.now())})}gv().then(function(r){return r.text()}).then(function(b){b=b.trim();if(a===b)return;localStorage.setItem('tmg_v',b)})}catch(e){}})();</script>";
  html = html.replace(/<script>\(function\(\)\{try\{var a=localStorage\.getItem\('tmg_v'\)[\s\S]*?<\/script>/, verCheck);
  // Fallback: if pattern above did not match, replace the version literal only
  html = html.replace(/var v="[a-zA-Z0-9]+"/, 'var v="' + jsVer + '"');
  // Always write index.html (cache busters may have changed)
  // The old .crawl-guides block injected ~5MB of ~50k hidden hreflang links into
  // the homepage, which the browser had to parse before first paint (Lighthouse
  // NO_FCP / slow home). All guide URLs are already fully indexed by
  // sitemap.xml (built above) and listed in robots.txt, so discovery is
  // preserved without the hidden-text block (which Google also discourages).
  var marker = '<!-- CRAWLABLE_GUIDE_LINKS -->';
  if (html.indexOf(marker) !== -1) {
    // Remove the entire hidden crawl-guides div + marker from the homepage.
    html = html.replace(/<div class="crawl-guides">[\s\S]*?<\/div>/, '');
    html = html.replace(/<!--\s*CRAWLABLE_GUIDE_LINKS\s*-->/g, '');
    // Drop the now-unused crawl-guides CSS rule if present.
    html = html.replace(/\.crawl-guides\{[^}]*\}\s*/g, '');
  }
  fs.writeFileSync(indexFile, html, 'utf8');
  // Sync version.txt with the JS cache buster hash
  try { fs.writeFileSync(path.join(dir, 'version.txt'), jsVer, 'utf8'); console.log('Updated: version.txt (' + jsVer + ')'); } catch(e) { console.log('Warning: could not update version.txt (' + e.message + ')'); }
})();

// ===== GENERATE IMAGE SITEMAP =====
// Include self-hosted images from guides, products, and the img/ folder
function buildImageSitemap() {
  const site = 'https://topmusiciangear.com';
  var imgUrls = [];
  var seen = new Set();
  var imgDir = path.join(dir, 'img');
  // All .webp files in img/ folder
  try {
    var files = fs.readdirSync(imgDir);
    files.filter(function(f) { return f.endsWith('.webp'); }).forEach(function(f) {
      var imgPath = site + '/img/' + f;
      if (!seen.has(imgPath)) { seen.add(imgPath); imgUrls.push(imgPath); }
    });
  } catch(e) {}
  // guide images that are self-hosted (not already in img/)
  guides.forEach(g => {
    if (g.image && !g.image.startsWith('http')) {
      var imgPath = site + '/' + normImg(g.image);
      if (!seen.has(imgPath)) { seen.add(imgPath); imgUrls.push(imgPath); }
    }
  });
  // product images that are self-hosted
  products.forEach(p => {
    if (p.img && !(p.img||"").startsWith('http')) {
      var imgPath = site + '/' + normImg(p.img);
      if (!seen.has(imgPath)) { seen.add(imgPath); imgUrls.push(imgPath); }
    }
  });
  var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  imgUrls.forEach(u => { xml += '\n  <url><loc>' + u + '</loc><lastmod>' + today + '</lastmod></url>'; });
  xml += '\n</urlset>';
  fs.writeFileSync(path.join(dir, 'sitemap-images.xml'), xml, 'utf8');
  console.log('Generated: sitemap-images.xml (' + imgUrls.length + ' images)');
}
buildImageSitemap();

// Write back pre-bolded data/guides.json for SPA consumption
// GUARD: never persist stringified-guide corruption (e.g. whole JSON dumped into
// intro/intro_es/conclusion/verdict). Fail loudly instead of deploying broken pages.
guides.forEach(g => {
  ['intro', 'intro_es', 'conclusion', 'conclusion_es', 'verdict', 'verdict_es', 'description', 'description_es'].forEach(f => {
    var v = g[f];
    if (typeof v === 'string' && v.indexOf('{"id":') > -1) throw new Error('CORRUPT ' + g.id + '.' + f + ': contains stringified guide JSON. Restore from git history, do not deploy.');
  });
});
fs.writeFileSync(path.join(dir, 'data', 'guides.json'), JSON.stringify(guides, null, 2), 'utf8');
console.log('Updated: data/guides.json with pre-bolded content');

console.log(`\nDone! Generated ${guides.length * 2} guide pages.`);

// --- Integrated post-build steps ---
try {
  console.log('\n[post-build] Regenerating shop-buttons.js...');
  const { execSync } = require('child_process');
  execSync('node temp/gen-shop-buttons.js', { stdio: 'inherit' });

  console.log('[post-build] Deferring affiliate links...');
  execSync('node temp/defere-aff.js', { stdio: 'inherit' });

  console.log('[post-build] Pre-rendering home categories...');
  execSync('node build-home-cats.js', { stdio: 'inherit' });

  console.log('[post-build] Updating cache hashes...');
  const crypto = require('crypto');
  const shopContent = fs.readFileSync(path.join(dir, 'js', 'shop-buttons.js'));
  const shopHash = crypto.createHash('md5').update(shopContent).digest('hex').substring(0, 8);
  const indexHtmlPath = path.join(dir, 'index.html');
  let indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  indexHtml = indexHtml.replace(/shop-buttons\.js\?v=[a-zA-Z0-9]+/, 'shop-buttons.js?v=' + shopHash);
  fs.writeFileSync(indexHtmlPath, indexHtml);
  const esIndexPath = path.join(dir, 'es', 'index.html');
  if (fs.existsSync(esIndexPath)) {
    let esHtml = fs.readFileSync(esIndexPath, 'utf8');
    const cssMatch = indexHtml.match(/css\/style\.min\.css\?v=([a-zA-Z0-9]+)/);
    const appMatch = indexHtml.match(/js\/app\.min\.js\?v=([a-zA-Z0-9]+)/);
    const cssHash = cssMatch ? cssMatch[1] : '';
    const appHash = appMatch ? appMatch[1] : '';
    esHtml = esHtml.replace(/css\/style\.min\.css\?v=[a-zA-Z0-9]+/g, 'css/style.min.css?v=' + cssHash);
    esHtml = esHtml.replace(/shop-buttons\.js\?v=[a-zA-Z0-9]+/g, 'shop-buttons.js?v=' + shopHash);
    esHtml = esHtml.replace(/js\/app\.min\.js\?v=[a-zA-Z0-9]+/g, 'js/app.min.js?v=' + appHash);
    fs.writeFileSync(esIndexPath, esHtml);
  }
  console.log('   shop-buttons.js?v=' + shopHash);

  console.log('[post-build] Running checks...');
  execSync('node check-guides.js', { stdio: 'inherit' });
} catch(e){
  console.error('[post-build] Error:', e.message);
  process.exit(1);
}
