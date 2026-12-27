const fs = require('fs');
let h = fs.readFileSync('data/guides.json', 'utf8');
const guides = JSON.parse(h);
const g = guides.find(x => x.id === 'sidechain-modulation-plugins');
if (!g) { console.log('Not found'); process.exit(1); }

// === 1. INTRO ES ===
g.intro_es = 'Un buen plugin de sidechain y modulación rítmica hace que tu mezcla respire, abre espacio para el bombo y convierte un acorde estático en algo con groove en segundos. Probamos las mejores opciones del mercado para hacerlo rápido y con control total.';

// === 1b. INTRO EN ===
g.intro = 'A good sidechain and rhythmic modulation plugin makes your mix breathe, opens space for the kick and turns a static chord into something with groove in seconds. We test the best options on the market to do it fast and with total control.';

// === 2. VERDICT ES ===
g.verdict_es = '<p><strong>La mejor opción general es <span class="product-name">Cableguys ShaperBox 3</span>.</strong> Reúne 11 efectos multibanda sincronizados al ritmo —Volume, Time, Drive, Filter, Crush, Pan, Width, Liquid, Reverb, Noise y Pitch— para dibujar curvas de bombeo (sidechain), filtros y cortes con precisión absoluta en segundos.</p><p><strong><span class="product-name">Devious Machines Infiltrator 2</span></strong>: Un multi-efectos muy potente con 54 módulos que permite apilar, secuenciar y modular hasta 10 efectos a la vez, acompañado de más de 1.500 presets creados por productores.</p><p><strong><span class="product-name">Cableguys HalfTime</span></strong>: La herramienta más rápida para bajar cualquier melodía o loop a mitad o cuarto de velocidad, logrando al instante ese sonido oscuro y grave típico del trap y el hip-hop moderno.</p><p><strong><span class="product-name">Eventide H3000 Band Delays Mk II</span></strong>: Recrea el clásico efecto del procesador Eventide H3000, dividiendo el audio en ocho bandas filtradas con retardo y modulación individual para crear ecos rítmicos y ambientes muy profundos.</p><p><strong><span class="product-name">Arturia Chorus JUN-6</span></strong>: Una recreación sencilla y muy fiel del famoso chorus analógico del sintetizador Roland Juno-6, ideal para ensanchar sintetizadores, guitarras y bajos con un solo clic.</p>';

// === 2b. VERDICT EN ===
g.verdict = '<p><strong>The best overall option is <span class="product-name">Cableguys ShaperBox 3</span>.</strong> It brings together 11 multiband effects synced to the rhythm —Volume, Time, Drive, Filter, Crush, Pan, Width, Liquid, Reverb, Noise and Pitch— to draw pumping (sidechain), filter and cut curves with absolute precision in seconds.</p><p><strong><span class="product-name">Devious Machines Infiltrator 2</span></strong>: A very powerful multi-effect with 54 modules that lets you stack, sequence and modulate up to 10 effects at once, accompanied by more than 1,500 presets created by producers.</p><p><strong><span class="product-name">Cableguys HalfTime</span></strong>: The fastest tool to bring any melody or loop down to half or quarter speed, instantly achieving that dark and deep sound typical of modern trap and hip-hop.</p><p><strong><span class="product-name">Eventide H3000 Band Delays Mk II</span></strong>: It recreates the classic effect of the Eventide H3000 processor, dividing the audio into eight filtered bands with individual delay and modulation to create rhythmic echoes and very deep atmospheres.</p><p><strong><span class="product-name">Arturia Chorus JUN-6</span></strong>: A simple and very faithful recreation of the famous analog chorus of the Roland Juno-6 synthesizer, ideal for widening synthesizers, guitars and basses with one click.</p>';

// === 3. CONCLUSION ES ===
g.conclusion_es = '<p>Si buscas una herramienta completa para controlar el sidechain y dar movimiento rítmico a tus producciones, la mejor opción es <span class="product-name">Cableguys ShaperBox 3</span>. Sus 11 efectos multibanda dibujables resuelven desde un bombeo limpio en los graves hasta filtros rítmicos y paradas de cinta sin llenar el proyecto de automatizaciones. Si prefieres opciones más específicas, <span class="product-name">Devious Machines Infiltrator 2</span> es imbatible para secuenciación experimental y glitch, <span class="product-name">Cableguys HalfTime</span> te da melodías oscuras a media velocidad en un clic, <span class="product-name">Eventide H3000 Band Delays Mk II</span> crea ecos filtrados llenos de profundidad y <span class="product-name">Arturia Chorus JUN-6</span> ensancha cualquier sintetizador o guitarra al instante.</p>';

// === 3b. CONCLUSION EN ===
g.conclusion = '<p>If you are looking for a complete tool to control the sidechain and give rhythmic movement to your productions, the best option is <span class="product-name">Cableguys ShaperBox 3</span>. Its 11 drawable multiband effects solve everything from a clean pump in the lows to rhythmic filters and tape stops without filling the project with automation. If you prefer more specific options, <span class="product-name">Devious Machines Infiltrator 2</span> is unbeatable for experimental sequencing and glitch, <span class="product-name">Cableguys HalfTime</span> gives you dark melodies at half speed in one click, <span class="product-name">Eventide H3000 Band Delays Mk II</span> creates filtered echoes full of depth and <span class="product-name">Arturia Chorus JUN-6</span> widens any synthesizer or guitar instantly.</p>';

// === 4. VPC - Update scores and pros/cons ===
g.verdictProsCons.forEach(v => {
  if (v.name && v.name.includes('ShaperBox')) {
    v.score = 9.5;
    v.pros_es = [
      '11 efectos multibanda en una ventana: Incluye volumen, filtro, distorsión, tiempo, reducción de bits (Crush), panorama, anchura estéreo y más.',
      'Disparo por audio (Audio Trigger) y MIDI: Reinicia la curva al instante con cada golpe de bombo o nota MIDI para un sidechain exacto.',
      'Proceso por bandas de frecuencia: Permite atenuar solo los graves cuando suena el bombo sin tocar los medios ni los agudos.',
      'Más de 200 patrones rítmicos incluidos: Trae curvas listas para bombeo, cortes rítmicos y paradas de cinta en un clic.'
    ];
    v.cons_es = [
      'Muchas funciones juntas al principio: Tener 11 módulos multibanda y rutas cruzadas puede abrumar cuando lo abres por primera vez.',
      'Los módulos completos salen caros si los compras sueltos: Conviene mucho más comprar el paquete entero que adquirir cada Shaper por separado.',
      'Lleva práctica dominar la modulación interna: Configurar que una banda module a otra requiere entender bien su matriz.',
      'Consume bastante CPU con varios módulos activos: Usar muchos efectos multibanda a la vez exige un ordenador potente.'
    ];
    v.pros = [
      '11 multiband effects in one window: It includes volume, filter, distortion, time, bit reduction (Crush), pan, stereo width and more.',
      'Audio trigger (Audio Trigger) and MIDI: It restarts the curve instantly with each kick hit or MIDI note for an exact sidechain.',
      'Process by frequency bands: It lets you attenuate only the lows when the kick sounds without touching the mids or highs.',
      'More than 200 rhythmic patterns included: It brings curves ready for pumping, rhythmic cuts and tape stops in one click.'
    ];
    v.cons = [
      'Many functions together at first: Having 11 multiband modules and cross routes can overwhelm when you open it for the first time.',
      'Full modules are expensive if you buy them separately: It is much better to buy the whole package than to acquire each Shaper separately.',
      'It takes practice to master the internal modulation: Configuring one band to modulate another requires understanding its matrix well.',
      'It consumes quite a bit of CPU with several modules active: Using many multiband effects at once demands a powerful computer.'
    ];
    console.log('ShaperBox VPC updated (score 9.5)');
  }
  if (v.name && v.name.includes('Infiltrator')) {
    v.score = 9.3;
    v.pros_es = [
      '54 módulos de efectos con secuenciador por pasos: Permite combinar filtros, delays, bitcrushers, cambios de formantes y reversas.',
      'Un efecto distinto en cada paso: Puedes programar secuencias rítmicas muy complejas donde cada golpe dispara un proceso diferente.',
      'Pad X-Y y macros para tocar en vivo: Permite transformar y modular varios parámetros a la vez en tiempo real.',
      'Procesamiento experimental y granular: Va mucho más allá del bombeo básico, ideal para glitch, IDM y transiciones agresivas.'
    ];
    v.cons_es = [
      'Lleva tiempo dominarlo: Con 54 módulos y secuenciadores internos, tiene una curva de aprendizaje importante.',
      'Consumo alto de CPU: Apilar 8 o 10 efectos a la vez con modulación rápida exige bastante procesador.',
      'Interfaz muy recargada: Tiene muchos pasos y controles pequeños que pueden cansar en pantallas compactas.',
      'Muchos presets son muy extremos: Suelen requerir bajar la mezcla (Dry/Wet) o suavizar filtros antes de encajarlos en una canción.'
    ];
    v.pros = [
      '54 effect modules with step sequencer: It lets you combine filters, delays, bitcrushers, formant changes and reverses.',
      'A different effect in each step: You can program very complex rhythmic sequences where each hit triggers a different process.',
      'X-Y pad and macros for live playing: It lets you transform and modulate several parameters at once in real time.',
      'Experimental and granular processing: It goes far beyond basic pumping, ideal for glitch, IDM and aggressive transitions.'
    ];
    v.cons = [
      'It takes time to master: With 54 modules and internal sequencers, it has an important learning curve.',
      'High CPU consumption: Stacking 8 or 10 effects at once with fast modulation demands quite a bit of processor.',
      'Very cluttered interface: It has many steps and small controls that can tire on compact screens.',
      'Many presets are very extreme: They usually require lowering the mix (Dry/Wet) or softening filters before fitting them into a song.'
    ];
    console.log('Infiltrator VPC updated (score 9.3)');
  }
  if (v.name && v.name.includes('HalfTime')) {
    v.score = 9.0;
    v.pros_es = [
      'La forma más rápida de lograr el efecto de media velocidad: Ralentiza cualquier melodía o loop a mitad o cuarto de velocidad en un clic.',
      'Sincronizado al tempo y con separación de bandas: Permite aplicar el efecto solo en graves o agudos para mantener claridad y pegada.',
      'Funciona al instante en cualquier pista: Basta con insertarlo en un piano, guitarra o voz para conseguir un tono oscuro tipo trap o hip-hop.',
      'Consumo mínimo de CPU y precio muy bajo: Apenas gasta recursos y es una de las herramientas más económicas de la lista.'
    ];
    v.cons_es = [
      'Hace una sola cosa: Está dedicado exclusivamente a ralentizar el audio y bajarlo de octava.',
      'Menos flexible que ShaperBox 3: Si buscas dibujar curvas personalizadas o combinar otros efectos rítmicos, se queda corto.',
      'Puede emborronar baterías rápidas: En loops de percusión muy marcados suele suavizar demasiado los golpes si lo pones al 100 % de mezcla.'
    ];
    v.pros = [
      'The fastest way to achieve the half-speed effect: It slows down any melody or loop to half or quarter speed in one click.',
      'Synced to tempo and with band separation: It lets you apply the effect only on lows or highs to maintain clarity and punch.',
      'Works instantly on any track: Just insert it on a piano, guitar or voice to get a dark tone like trap or hip-hop.',
      'Minimum CPU consumption and very low price: It barely uses resources and is one of the most economical tools on the list.'
    ];
    v.cons = [
      'It does one single thing: It is dedicated exclusively to slowing down the audio and dropping it an octave.',
      'Less flexible than ShaperBox 3: If you are looking to draw custom curves or combine other rhythmic effects, it falls short.',
      'Can smear fast drums: On very marked percussion loops it usually softens the hits too much if you put it at 100 % mix.'
    ];
    console.log('HalfTime VPC updated (score 9.0)');
  }
  if (v.name && v.name.includes('H3000')) {
    v.score = 9.1;
    v.pros_es = [
      'Recrea el clásico procesador Eventide H3000: Trae ese sonido legendario de estudio con funciones modernas adaptadas al DAW.',
      'Ocho bandas de delay independientes: Cada banda tiene su propio filtro, panorama, tiempo de retardo y modulación.',
      'LFOs y seguidor de envolvente integrados: Añaden movimiento rítmico sincronizado al tempo sin sonar mecánico.',
      'Crea ambientes profundos y rítmicos: Convierte acordes sencillos o guitarras en texturas estéreo llenas de vida.'
    ];
    v.cons_es = [
      'Precio alto: Como casi todo el catálogo de Eventide, cuesta bastante más que un delay convencional.',
      'Requiere entender su funcionamiento: Configurar ocho bandas filtradas a la vez cuesta más que ajustar un eco tradicional.',
      'Centrado solo en ecos filtrados: No es un multi-efectos general para hacer sidechain de volumen o distorsión rítmica.',
      'Fácil embarrar mezclas cargadas: Si usas muchas repeticiones largas en varias bandas, ocupa mucho espacio en la mezcla.'
    ];
    v.pros = [
      'Recreates the classic Eventide H3000 processor: It brings that legendary studio sound with modern functions adapted to the DAW.',
      'Eight independent delay bands: Each band has its own filter, pan, delay time and modulation.',
      'Built-in LFOs and envelope follower: They add rhythmic movement synced to the tempo without sounding mechanical.',
      'Creates deep and rhythmic atmospheres: It turns simple chords or guitars into stereo textures full of life.'
    ];
    v.cons = [
      'High price: Like almost everything in the Eventide catalog, it costs considerably more than a conventional delay.',
      'Requires understanding how it works: Configuring eight filtered bands at once costs more than adjusting a traditional echo.',
      'Focused only on filtered echoes: It is not a general multi-effect to do volume sidechain or rhythmic distortion.',
      'Easy to smear loaded mixes: If you use many long repetitions in several bands, it takes up a lot of space in the mix.'
    ];
    console.log('H3000 VPC updated (score 9.1)');
  }
  if (v.name && v.name.includes('Chorus')) {
    v.score = 8.9;
    v.pros_es = [
      'Emulación muy fiel del chorus del Roland Juno-6: Clava ese sonido ancho, cálido y clásico de los discos de los años 80.',
      'Controles modernos añadidos: Incluye perillas de mezcla (Mix) y profundidad (Depth) que no existían en el sintetizador original.',
      'Anchura estéreo inmediata: Ensancha sintetizadores, guitarras limpias, bajos y pianos eléctricos con un solo clic.',
      'Muy fácil de usar y económico: Apenas tiene cinco controles y su precio es muy accesible.'
    ];
    v.cons_es = [
      'Solo hace efecto chorus: No incluye flanger, phaser ni herramientas de bombeo rítmico.',
      'Un carácter muy concreto: Aunque suena genial, siempre mantiene el timbre propio del circuito del Juno.',
      'Sin sincronización al tempo del DAW: La velocidad de modulación se ajusta de forma libre en hercios, igual que en el hardware original.'
    ];
    v.pros = [
      'Very faithful emulation of the Roland Juno-6 chorus: It nails that wide, warm and classic sound of 80s records.',
      'Added modern controls: It includes Mix and Depth knobs that did not exist on the original synthesizer.',
      'Immediate stereo width: It widens synthesizers, clean guitars, basses and electric pianos with one click.',
      'Very easy to use and economical: It has barely five controls and its price is very accessible.'
    ];
    v.cons = [
      'It only does chorus effect: It does not include flanger, phaser or rhythmic pumping tools.',
      'A very specific character: Although it sounds great, it always maintains the own timbre of the Juno circuit.',
      'No sync to the DAW tempo: The modulation speed is adjusted freely in hertz, just like on the original hardware.'
    ];
    console.log('Chorus VPC updated (score 8.9)');
  }
});

// === 5. COMPARISON TABLE - Fix errors ===
g.comparison.headers = ['Cableguys ShaperBox 3', 'Devious Machines Infiltrator 2', 'Cableguys HalfTime', 'Eventide H3000 Band Delays Mk II', 'Arturia Chorus JUN-6'];
g.comparison.rows = [
  {
    label: 'Best For', label_es: 'Ideal para',
    val: 'Pumping (sidechain), filters and rhythmic cuts', val_es: 'Bombeo (sidechain), filtros y cortes rítmicos',
    val2: 'Glitch effects, sequencing and extreme movement', val2_es: 'Efectos glitch, secuenciación y movimiento extremo',
    val3: 'Dark melodies and basses at half speed', val3_es: 'Melodías y bajos oscuros a mitad de velocidad',
    val4: 'Rhythmic filtered echoes and stereo atmospheres', val4_es: 'Ecos filtrados rítmicos y ambientes estéreo',
    val5: 'Give 80s-style analog width to synthesizers', val5_es: 'Dar anchura analógica estilo años 80 a sintetizadores'
  },
  {
    label: 'Type', label_es: 'Tipo',
    val: 'Multiband rhythmic modulation suite', val_es: 'Suite multibanda de modulación rítmica',
    val2: 'Step-sequenced multi-effect', val2_es: 'Multi-efectos secuenciado por pasos',
    val3: 'Half-speed processor', val3_es: 'Procesador de media velocidad',
    val4: 'Filtered multiband delay (8 voices)', val4_es: 'Delay multibanda filtrado (8 voces)',
    val5: 'Analog chorus (BBD)', val5_es: 'Chorus analógico (BBD)'
  },
  {
    label: 'Modulation', label_es: 'Modulación',
    val: 'Drawable curves, LFO, envelope and sidechain', val_es: 'Curvas dibujables, LFO, envolvente y sidechain',
    val2: 'Step sequencer, LFOs and macros', val2_es: 'Secuenciador por pasos, LFOs y macros',
    val3: 'Input/output fades and MIDI trigger', val3_es: 'Fades de entrada/salida y disparo MIDI',
    val4: 'H3000 Function Generator, LFO and MIDI', val4_es: 'Generador de funciones H3000, LFO y MIDI',
    val5: 'Free LFO (no tempo sync)', val5_es: 'LFO libre (sin sincronización al tempo)'
  },
  {
    label: 'Included Effects', label_es: 'Efectos incluidos',
    val: '11 multiband effects (Shapers)', val_es: '11 efectos multibanda (Shapers)',
    val2: '54 chainable modules (up to 10 at once)', val2_es: '54 módulos encadenables (hasta 10 a la vez)',
    val3: '1 (half and quarter speed effect)', val3_es: '1 (efecto de mitad y cuarto de velocidad)',
    val4: '8 delay lines with independent filter', val4_es: '8 líneas de delay con filtro independiente',
    val5: '2 classic modes (I, II) + manual mode', val5_es: '2 modos clásicos (I, II) + modo manual'
  },
  {
    label: 'Multiband', label_es: 'Multibanda',
    val: 'Yes (up to 3 bands per effect)', val_es: 'Sí (hasta 3 bandas por efecto)',
    val2: 'Partial (filters and spectral processes)', val2_es: 'Parcial (filtros y procesos espectrales)',
    val3: 'Yes (frequency range selector)', val3_es: 'Sí (selector de rango de frecuencias)',
    val4: 'Yes (8 filtered bands)', val4_es: 'Sí (8 bandas filtradas)',
    val5: 'No', val5_es: 'No'
  },
  {
    label: 'Channels', label_es: 'Canales',
    val: 'Stereo (1 track per instance)', val_es: 'Estéreo (1 pista por instancia)',
    val2: 'Stereo (1 track per instance)', val2_es: 'Estéreo (1 pista por instancia)',
    val3: 'Stereo (1 track per instance)', val3_es: 'Estéreo (1 pista por instancia)',
    val4: 'Stereo with 8 parallel voices', val4_es: 'Estéreo con 8 voces paralelas',
    val5: 'Stereo (1 track per instance)', val5_es: 'Estéreo (1 pista por instancia)'
  }
];

fs.writeFileSync('data/guides.json', JSON.stringify(guides, null, 2));
console.log('Intro, verdict, conclusion, VPC and table updated');