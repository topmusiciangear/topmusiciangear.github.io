let currentLang = localStorage.getItem("lang") || "en";
let currentCategory = "all";
let searchQuery = "";
let currentGuideId = null;
let guidePageSize = 20;
let guideVisibleCount = 20;
let skipDetailScroll = false;
let disclosureBound = false;
let guides = [];
let products = [];
let reviews = [];


// Safe getter for guide properties with fallbacks
function safeGuide(g, key, fallback) {
  try {
    const v = g[key];
    return (v !== undefined && v !== null) ? v : fallback;
  } catch (e) {
    return fallback;
  }
}

function readingTime(guide, lang) {
  var texts = [];
  if (lang === 'es') {
    if (guide.intro_es) texts.push(guide.intro_es);
    if (guide.sections) guide.sections.forEach(function(s) { if (s.content_es) texts.push(s.content_es); });
    if (guide.conclusion_es) texts.push(guide.conclusion_es);
    if (guide.verdict_es) texts.push(guide.verdict_es);
    if (guide.productTable && guide.productTable.rows) guide.productTable.rows.forEach(function(r) { if (r.values) r.values.forEach(function(v) { if (v.value_es) texts.push(v.value_es); }); });
    if (guide.verdictProsCons) guide.verdictProsCons.forEach(function(vc) { if (vc.pros_es) texts.push(vc.pros_es.join(' ')); if (vc.cons_es) texts.push(vc.cons_es.join(' ')); });
    if (guide.featuredSnippet) { for (var i = 1; i <= 8; i++) { var a = guide.featuredSnippet['faq_a' + i + '_es']; if (a) texts.push(a); } }
    if (guide.faq) guide.faq.forEach(function(f) { if (f.a_es) texts.push(f.a_es); });
    if (guide.faq_q1) texts.push(guide.faq_q1 + ' ' + (guide.faq_a1 || ''));
  } else {
    if (guide.intro) texts.push(guide.intro);
    if (guide.sections) guide.sections.forEach(function(s) { if (s.content) texts.push(s.content); });
    if (guide.conclusion) texts.push(guide.conclusion);
    if (guide.verdict) texts.push(guide.verdict);
    if (guide.productTable && guide.productTable.rows) guide.productTable.rows.forEach(function(r) { if (r.values) r.values.forEach(function(v) { if (v.value) texts.push(v.value); }); });
    if (guide.verdictProsCons) guide.verdictProsCons.forEach(function(vc) { if (vc.pros) texts.push(vc.pros.join(' ')); if (vc.cons) texts.push(vc.cons.join(' ')); });
    if (guide.featuredSnippet) { for (var i = 1; i <= 8; i++) { var a = guide.featuredSnippet['faq_a' + i + '_en']; if (a) texts.push(a); } }
    if (guide.faq) guide.faq.forEach(function(f) { if (f.a) texts.push(f.a); });
    if (guide.faq_q1) texts.push(guide.faq_q1 + ' ' + (guide.faq_a1 || ''));
  }
  var html = texts.join(' ');
  var text = html.replace(/<[^>]*>/g, '');
  text = text.replace(/&[a-z]+;/g, ' ');
  text = text.replace(/[0-9.,$%]+/g, 'X');
  var words = text.split(/\s+/).filter(function(w) { return w.length > 0; }).length;
  return Math.max(1, Math.round(words / 180));
}

var faqBase = {
  microphones: [
    { q: "What is the best microphone for recording vocals?", q_es: "¿Cuál es el mejor micrófono para grabar voces?", a: "The Shure SM7B is the industry standard for professional vocal recording, used on countless hit records. For home studios on a budget, the Rode NT1 5th Generation delivers studio-quality condenser sound at $269, while the Shure SM57 at $99 is the best starting point for any home recordist.", a_es: "El Shure SM7B es el estándar de la industria para grabación vocal profesional. Para estudios caseros con presupuesto limitado, el Rode NT1 5th Generation ofrece sonido de calidad de estudio por $269, mientras que el Shure SM57 a $99 es el mejor punto de partida." },
    { q: "What microphone is best for home recording?", q_es: "¿Qué micrófono es mejor para grabación casera?", a: "For home recording, start with the Shure SM57 ($99) for instruments and the Audio-Technica AT2020 ($99) for vocals. The Focusrite Scarlett 2i2 bundle with the Rode NT1 5th Generation is an excellent all-in-one starter package that covers both microphone and audio interface needs.", a_es: "Para grabación casera, comienza con el Shure SM57 ($99) para instrumentos y el Audio-Technica AT2020 ($99) para voces. El pack Focusrite Scarlett 2i2 con Rode NT1 5th Generation es un excelente paquete completo." },
    { q: "Do I need a condenser or dynamic microphone?", q_es: "¿Necesito un micrófono de condensador o dinámico?", a: "Condenser mics like the Rode NT1 5th Generation capture more detail and high frequencies, making them ideal for studio vocals and acoustic instruments. Dynamic mics like the Shure SM7B and SM57 are more rugged, reject background noise better, and work great for loud sources like guitar amps and live vocals.", a_es: "Los micrófonos de condensador como el Rode NT1 5th Generation capturan más detalle y son ideales para voces de estudio. Los dinámicos como el Shure SM7B son más resistentes y funcionan mejor para fuentes ruidosas como amplificadores de guitarra." },
    { q: "How much should I spend on a good microphone?", q_es: "¿Cuánto debería gastar en un buen micrófono?", a: "A good starter microphone costs $99-$200. The sweet spot for home studio quality is $200-$400, where you find options like the Rode NT1 5th Generation ($269) and Shure SM7B ($399). Professional mics like the Neumann U 87 Ai cost upwards of $3,000 but are rarely necessary for home recording.", a_es: "Un buen micrófono inicial cuesta entre $99 y $200. El punto óptimo para calidad de estudio casero es $200-$400, donde encuentras opciones como el Rode NT1 5th Generation ($269) y Shure SM7B ($399)." },
    { q: "What is the best microphone under $200?", q_es: "¿Cuál es el mejor micrófono por menos de $200?", a: "The Shure SM57 ($99) is the best under-$200 microphone for its versatility, durability, and legendary status. The Audio-Technica AT2020 ($99) is the best budget condenser for vocals. The Rode NT-USB ($169) is the top choice for USB plug-and-play simplicity.", a_es: "El Shure SM57 ($99) es el mejor micrófono por menos de $200 por su versatilidad y durabilidad legendaria. El Audio-Technica AT2020 ($99) es el mejor condensador económico para voces." }
  ],
  interfaces: [
    { q: "What is the best audio interface for home recording?", q_es: "¿Cuál es la mejor interfaz de audio para grabación casera?", a: "The Focusrite Scarlett 2i2 4th Gen ($199) is the best all-around audio interface for home recording, offering pro-grade preamps, low latency, and easy setup. The Universal Audio Volt 2 ($189) is excellent if you want vintage tube preamp emulation. Both are reliable choices for beginners and experienced producers alike.", a_es: "La Focusrite Scarlett 2i2 4ta Gen ($199) es la mejor interfaz de audio para grabación casera, con prevas de grado profesional y baja latencia. La Universal Audio Volt 2 ($189) es excelente si buscas emulación de previo vintage." },
    { q: "How many inputs do I need on an audio interface?", q_es: "¿Cuántas entradas necesito en una interfaz de audio?", a: "For a solo musician recording one instrument at a time, 2 inputs is sufficient. If you record vocals and guitar simultaneously, or want to record in stereo, 2-4 inputs work well. Bands recording live should look for 8+ inputs. The Focusrite Scarlett 2i2 covers most home studio needs.", a_es: "Para un músico grabando un instrumento a la vez, 2 entradas son suficientes. Si grabas voz y guitarra simultáneamente, 2-4 entradas funcionan bien. Bandas grabando en vivo necesitan 8+ entradas." },
    { q: "Is USB or Thunderbolt better for audio interfaces?", q_es: "¿Es mejor USB o Thunderbolt para interfaces de audio?", a: "Thunderbolt offers lower latency and higher bandwidth, making it ideal for professional studios with large sessions. USB (especially USB-C) is perfectly adequate for home studios, with latency low enough for real-time monitoring. The RME Babyface Pro FS uses USB and rivals Thunderbolt performance.", a_es: "Thunderbolt ofrece menor latencia y mayor ancho de banda, ideal para estudios profesionales. USB (especialmente USB-C) es perfectamente adecuado para estudios caseros. El RME Babyface Pro FS usa USB con rendimiento comparable a Thunderbolt." },
    { q: "What is the best budget audio interface?", q_es: "¿Cuál es la mejor interfaz de audio económica?", a: "The Focusrite Scarlett Solo ($139) and Universal Audio Volt 1 ($169) are the best budget audio interfaces. Both offer excellent preamp quality, reliable drivers, and come with useful software bundles including DAWs and plugins. The Scarlett series is the most popular choice worldwide.", a_es: "La Focusrite Scarlett Solo ($139) y Universal Audio Volt 1 ($169) son las mejores interfaces económicas. Ambas ofrecen excelente calidad de previo y vienen con paquetes de software útiles." },
    { q: "Do I need a high-end audio interface as a beginner?", q_es: "¿Necesito una interfaz de audio de alta gama como principiante?", a: "No. A Focusrite Scarlett 2i2 ($199) or Universal Audio Volt 2 ($189) provides more than enough quality for beginners. High-end interfaces like the RME Babyface Pro FS or Antelope Audio interfaces are designed for professional environments where every dB of dynamic range matters.", a_es: "No. Una Focusrite Scarlett 2i2 ($199) o Universal Audio Volt 2 ($189) ofrecen más que suficiente calidad para principiantes. Las interfaces de alta gama son para entornos profesionales." }
  ],
  monitors: [
    { q: "What are the best studio monitors for home recording?", q_es: "¿Cuáles son los mejores monitores de estudio para grabación casera?", a: "The Yamaha HS8 ($698/pair) are the industry standard for mixing — brutally honest and revealing. The KRK Rokit 7 G5 ($498/pair) offers great value with built-in DSP room correction. For smaller rooms, the Yamaha HS5 or KRK Rokit 5 G5 are excellent choices that won't overwhelm your space.", a_es: "Los Yamaha HS8 ($698/par) son el estándar de la industria para mezcla. Los KRK Rokit 7 G5 ($498/par) ofrecen gran valor con corrección de sala DSP incorporada." },
    { q: "Do I need a subwoofer for studio monitors?", q_es: "¿Necesito un subwoofer para monitores de estudio?", a: "A subwoofer is not essential for most home studios. It becomes important when mixing genres that rely on sub-bass frequencies like EDM, hip-hop, or film scoring. The Yamaha HS8S subwoofer pairs well with HS series monitors. In small rooms, a sub can create more problems than it solves due to room modes.", a_es: "Un subwoofer no es esencial para la mayoría de estudios caseros. Se vuelve importante para géneros que dependen de frecuencias sub-graves como EDM o hip-hop. En habitaciones pequeñas puede crear más problemas de los que resuelve." },
    { q: "What size studio monitors should I get?", q_es: "¿De qué tamaño deberían ser mis monitores de estudio?", a: "For small rooms under 150 sq ft, 5-inch monitors like the Yamaha HS5 are ideal. Medium rooms up to 250 sq ft work well with 6.5-7 inch monitors like the KRK Rokit 7 G5. Larger rooms benefit from 8-inch monitors like the Yamaha HS8. The key is matching monitor size to room size.", a_es: "Para habitaciones pequeñas, monitores de 5 pulgadas como los Yamaha HS5 son ideales. Habitaciones medianas funcionan bien con 6.5-7 pulgadas. Habitaciones grandes se benefician de monitores de 8 pulgadas." },
    { q: "How should I position my studio monitors?", q_es: "¿Cómo debería posicionar mis monitores de estudio?", a: "Position monitors at ear level forming an equilateral triangle with your listening position. Keep them at least 8 inches from walls to reduce bass buildup. Angle them toward your ears (toe-in). Use monitor isolation pads to decouple them from your desk. The tweeters should be at ear height when seated.", a_es: "Coloca los monitores a la altura del oído formando un triángulo equilátero con tu posición de escucha. Mantenlos al menos a 20 cm de las paredes. Usa pads de aislamiento para desacoplarlos del escritorio." },
    { q: "Are expensive studio monitors worth it?", q_es: "¿Valen la pena los monitores de estudio caros?", a: "Expensive monitors like the Genelec 8040B or Adam A7V offer more accurate frequency response, better stereo imaging, and higher SPL before distortion. For critical mixing and mastering work, they're worth the investment. For home studio enthusiasts, quality monitors in the $300-$700 range like Yamaha HS or KRK Rokit series provide excellent value.", a_es: "Los monitores caros ofrecen una respuesta de frecuencia más precisa y mejor imagen estéreo. Para mezcla crítica, valen la inversión. Para entusiastas, monitores de $300-$700 como Yamaha HS o KRK Rokit ofrecen excelente valor." }
  ],
  headphones: [
    { q: "What are the best studio headphones for mixing?", q_es: "¿Cuáles son los mejores auriculares de estudio para mezclar?", a: "The beyerdynamic DT 900 Pro X are the best open-back headphones for mixing, offering excellent soundstage and natural frequency response. The Sennheiser HD 490 Pro Plus is another top choice. For closed-back options, the beyerdynamic DT 770 Pro is the industry standard for tracking and mixing.", a_es: "Los beyerdynamic DT 900 Pro X son los mejores auriculares abiertos para mezclar. Los Sennheiser HD 490 Pro Plus son otra excelente opción. Para auriculares cerrados, los DT 770 Pro son el estándar de la industria." },
    { q: "Open-back vs closed-back headphones for studio?", q_es: "¿Auriculares abiertos vs cerrados para estudio?", a: "Open-back headphones like the beyerdynamic DT 900 Pro X provide a wider soundstage and more natural sound, making them better for critical mixing. Closed-back headphones like the DT 770 Pro isolate sound, making them ideal for tracking vocals and instruments to prevent bleed into the microphone.", a_es: "Los auriculares abiertos como los DT 900 Pro X ofrecen un escenario sonoro más amplio, ideales para mezcla. Los cerrados como los DT 770 Pro aíslan el sonido, perfectos para grabación." },
    { q: "Can I mix with headphones instead of monitors?", q_es: "¿Puedo mezclar con auriculares en vez de monitores?", a: "Yes, but with caveats. Headphones can cause ear fatigue faster and don't translate bass frequencies as accurately as monitors. However, with open-back headphones and reference tracks, you can achieve professional results. The beyerdynamic DT 900 Pro X is excellent for headphone mixing.", a_es: "Sí, pero con precaución. Los auriculares causan fatiga auditiva más rápido y no traducen los graves con tanta precisión. Con auriculares abiertos y pistas de referencia, puedes lograr resultados profesionales." },
    { q: "What is the best budget headphones for music production?", q_es: "¿Cuáles son los mejores auriculares económicos para producción musical?", a: "The Audio-Technica ATH-M50X ($149) is the best budget headphone for music production, offering a balanced frequency response and good detail. The Sony MDR-7506 ($99) is another excellent budget option that's been an industry standard for decades.", a_es: "Los Audio-Technica ATH-M50X ($149) son los mejores auriculares económicos para producción musical. Los Sony MDR-7506 ($99) son otra excelente opción que ha sido estándar de la industria por décadas." },
    { q: "Do I need a headphone amplifier for studio headphones?", q_es: "¿Necesito un amplificador de auriculares para auriculares de estudio?", a: "High-impedance headphones like the beyerdynamic DT 770 Pro 250 Ohm benefit significantly from a dedicated headphone amplifier. Lower impedance models like the DT 770 Pro 80 Ohm or Audio-Technica ATH-M50X work well directly from most audio interfaces. If your headphones sound quiet or weak, a headphone amp will help.", a_es: "Los auriculares de alta impedancia como los DT 770 Pro 250 Ohm se benefician de un amplificador dedicado. Los modelos de menor impedancia funcionan bien directamente desde la mayoría de interfaces de audio." }
  ],
  plugins: [
    { q: "What are the essential mixing plugins for beginners?", q_es: "¿Cuáles son los plugins de mezcla esenciales para principiantes?", a: "Start with an EQ (FabFilter Pro-Q 3), a compressor (FabFilter Pro-C 2), a reverb (Valhalla Room), a limiter (FabFilter Pro-L 2), and a pitch correction tool (Celemony Melodyne 5). These five plugins cover 90% of mixing needs. The FabFilter Total Bundle is worth the investment if you can afford it.", a_es: "Comienza con un EQ (FabFilter Pro-Q 3), un compresor (FabFilter Pro-C 2), una reverberación (Valhalla Room), un limitador (FabFilter Pro-L 2) y afinación (Celemony Melodyne 5)." },
    { q: "Are expensive plugins better than free ones?", q_es: "¿Son los plugins caros mejores que los gratuitos?", a: "Not necessarily. Many free plugins like those from ValhallaDSP, TDR, and Analog Obsession are excellent. However, paid plugins like FabFilter offer better workflow, more intuitive interfaces, and premium sound quality. The best approach is to start with free plugins and upgrade only when you hit their limitations.", a_es: "No necesariamente. Muchos plugins gratuitos de ValhallaDSP, TDR y Analog Obsession son excelentes. Los plugins de pago como FabFilter ofrecen mejor flujo de trabajo. Empieza con gratuitos y actualiza solo cuando llegues a sus limitaciones." },
    { q: "What is the best EQ plugin for mixing?", q_es: "¿Cuál es el mejor plugin de EQ para mezclar?", a: "FabFilter Pro-Q 3 is widely considered the best EQ plugin for mixing. Its dynamic EQ mode, intuitive interface, and natural sound make it indispensable. Other excellent options include the iZotope Ozone EQ for mastering, and SSL Native Channel Strip for that classic analog console sound.", a_es: "FabFilter Pro-Q 3 es considerado el mejor plugin de EQ para mezclar. Su modo EQ dinámico, interfaz intuitiva y sonido natural lo hacen indispensable. Otras opciones excelentes incluyen iZotope Ozone EQ y SSL Native Channel Strip." },
    { q: "Do I need analog modeling plugins?", q_es: "¿Necesito plugins de modelado analógico?", a: "Analog modeling plugins add warmth, character, and color that can make digital mixes sound more musical. While not essential, plugins like the Universal Audio UAD series, SSL Native, and Waves CLA series can help achieve a more polished, professional sound. They're especially useful for adding harmonics and saturation.", a_es: "Los plugins de modelado analógico añaden calidez y carácter a las mezclas digitales. Aunque no son esenciales, plugins como Universal Audio UAD y SSL Native pueden ayudar a lograr un sonido más profesional." },
    { q: "What plugins do professional mixers use?", q_es: "¿Qué plugins usan los mezcladores profesionales?", a: "Professional mixers commonly use FabFilter Total Bundle (EQ, compression, limiting), iZotope Ozone and RX suites (mastering, repair), Celemony Melodyne (pitch correction), ValhallaDSP (reverb), Soundtoys (effects), and Universal Audio UAD (analog modeling). Many also rely on Waves and Plugin Alliance for specific tools.", a_es: "Los mezcladores profesionales usan FabFilter Total Bundle, iZotope Ozone y RX, Celemony Melodyne, ValhallaDSP, Soundtoys y Universal Audio UAD. Muchos también confían en Waves y Plugin Alliance." }
  ],
  accessories: [
    { q: "What studio accessories do I actually need?", q_es: "¿Qué accesorios de estudio realmente necesito?", a: "Essential studio accessories include a quality microphone stand (K&M), XLR cables (Mogami or Monster), pop filter, monitor isolation pads, and a sturdy desk or stand for your gear. A MIDI controller like the Arturia KeyLab Essential also helps enormously with music production workflow.", a_es: "Los accesorios esenciales incluyen un soporte de micrófono de calidad, cables XLR, filtro antipop, pads de aislamiento para monitores y un controlador MIDI como el Arturia KeyLab Essential." },
    { q: "Are expensive XLR cables worth it?", q_es: "¿Valen la pena los cables XLR caros?", a: "For most home studios, mid-range XLR cables from companies like Mogami, Monster, or Pro Co provide excellent value. Spending $20-30 per cable ensures reliable performance and noise rejection. Ultra-expensive cables offer diminishing returns — the difference between a $30 cable and a $100 cable is negligible for most applications.", a_es: "Para la mayoría de estudios caseros, cables de gama media de Mogami o Monster ofrecen excelente valor. Gastar $20-30 por cable asegura rendimiento confiable. Los cables ultra caros ofrecen rendimientos decrecientes." },
    { q: "What is the best mic stand for studio recording?", q_es: "¿Cuál es el mejor soporte de micrófono para grabación?", a: "K&M microphone stands are widely considered the best for studio recording due to their German engineering, durability, and stability. The K&M 210/9 boom stand is a classic choice. For budget options, On-Stage Stands offers decent quality at half the price.", a_es: "Los soportes K&M son considerados los mejores para grabación por su durabilidad y estabilidad. El K&M 210/9 es un clásico. Para opciones económicas, On-Stage Stands ofrece calidad decente a mitad de precio." },
    { q: "Do I need monitor stands for my studio?", q_es: "¿Necesito soportes de monitor para mi estudio?", a: "Monitor stands significantly improve sound quality by decoupling speakers from surfaces and positioning them at the correct height and angle. If your monitors sit on your desk, isolation pads are a budget-friendly alternative. For the best results, dedicated floor stands with sand-filled columns are ideal.", a_es: "Los soportes de monitor mejoran significativamente la calidad del sonido al desacoplar los altavoces. Si tus monitores están en el escritorio, los pads de aislamiento son una alternativa económica." },
    { q: "What is the best MIDI controller for beginners?", q_es: "¿Cuál es el mejor controlador MIDI para principiantes?", a: "The Arturia KeyLab Essential 49 Mk3 is the best MIDI controller for beginners, offering great keybed feel, excellent software integration, and useful controls. The Akai MPK Mini MK3 is a compact, affordable choice for smaller spaces. Both come with software bundles that include DAWs and virtual instruments.", a_es: "El Arturia KeyLab Essential 49 Mk3 es el mejor controlador MIDI para principiantes. El Akai MPK Mini MK3 es una opción compacta y económica. Ambos incluyen paquetes de software con DAWs e instrumentos virtuales." }
  ],
  guitars: [
    { q: "What is the best electric guitar for home recording?", q_es: "¿Cuál es la mejor guitarra eléctrica para grabación casera?", a: "The Fender American Pro Stratocaster is the most versatile studio guitar, offering pristine cleans, punchy mids, and a comfortable neck. For budget-conscious players, the Squire Classic Vibe series delivers exceptional value. The Les Paul Standard is unmatched for thick, sustained rock tones.", a_es: "La Fender American Pro Stratocaster es la guitarra de estudio más versátil, ofreciendo limpias prístinas y medios potentes. Para presupuestos ajustados, la serie Squier Classic Vibe ofrece valor excepcional. La Les Paul Standard es insuperable para tonos rock gruesos y sostenidos." },
    { q: "Acoustic vs electric guitar for beginners?", q_es: "¿Guitarra acústica vs eléctrica para principiantes?", a: "Electric guitars are easier on the fingers, have thinner strings and lower action, making them more comfortable for beginners. Acoustic guitars build finger strength faster but can be uncomfortable at first. For home recording, an electric guitar with an audio interface offers the most versatility.", a_es: "Las guitarras eléctricas son más cómodas para los dedos, tienen cuerdas más finas y una acción más baja. Las acústicas desarrollan la fuerza de los dedos más rápido pero pueden ser incómodas al principio. Para grabación casera, una guitarra eléctrica con interfaz de audio ofrece la mayor versatilidad." },
    { q: "How much should I spend on a first guitar?", q_es: "¿Cuánto debería gastar en mi primera guitarra?", a: "A budget of $200-$500 is the sweet spot for a quality beginner guitar. The Yamaha Pacifica 112V ($299) and Squier Affinity Stratocaster ($299) are excellent starters that won't hold you back. Avoid guitars under $150 as they often have playability issues that frustrate beginners.", a_es: "Un presupuesto de $200-$500 es el punto óptimo para una guitarra de principiante de calidad. La Yamaha Pacifica 112V ($299) y Squier Affinity Stratocaster ($299) son excelentes opciones que no te limitarán. Evita guitarras de menos de $150, ya que suelen tener problemas de tocabilidad." },
    { q: "What guitar amp should a beginner buy?", q_es: "¿Qué amplificador de guitarra debería comprar un principiante?", a: "A modeling amp like the Boss Katana 50 ($279) is the best choice for beginners, offering dozens of effects and amp models in one affordable package. For practice, the Fender Mustang LT25 ($149) is excellent. Tube amps like the Marshall DSL40CR ($749) are for intermediate to advanced players.", a_es: "Un amplificador de modelado como el Boss Katana 50 ($279) es la mejor opción para principiantes, ofreciendo docenas de efectos y modelos de amplificador en un paquete asequible. Para práctica, el Fender Mustang LT25 ($149) es excelente." },
    { q: "What is the best guitar for recording and live performance?", q_es: "¿Cuál es la mejor guitarra para grabación y directo?", a: "The Fender American Pro Stratocaster excels in both studio and stage. Its versatile pickups cover everything from clean funk to overdriven rock. The HSS configuration provides humbucking power for high-gain tones while retaining single-coil clarity for cleans.", a_es: "La Fender American Pro Stratocaster destaca tanto en estudio como en escenario. Sus pastillas versátiles cubren desde funk limpio hasta rock saturado. La configuración HSS proporciona potencia humbucking para tonos de alta ganancia manteniendo la claridad single-coil para limpios." }
  ],
  live_sound: [
    { q: "What is the best powered PA speaker for live performances?", q_es: "¿Cuál es el mejor altavoz PA activo para presentaciones en vivo?", a: "The QSC K12.2 is the industry standard for live sound, offering 2000W of Class D power, a 12-inch woofer, and a 1.4-inch compression driver. The Electro-Voice ZLX-12P is an excellent budget-friendly alternative at half the price.", a_es: "El QSC K12.2 es el estándar de la industria para sonido en vivo, ofreciendo 2000W de potencia Clase D, un woofer de 12 pulgadas y un driver de compresión de 1.4 pulgadas. El Electro-Voice ZLX-12P es una excelente alternativa económica a la mitad del precio." },
    { q: "How many watts do I need for a PA speaker?", q_es: "¿Cuántos vatios necesito para un altavoz PA?", a: "For small to medium venues (up to 300 people), 1000-2000W peak powered speakers like the QSC K12.2 or EV ZLX-12P are sufficient. For larger venues, look for 2000W+ systems with subwoofers. SPL rating matters more than wattage.", a_es: "Para lugares pequeños y medianos (hasta 300 personas), los altavoces activos de 1000-2000W pico como el QSC K12.2 o EV ZLX-12P son suficientes. Para lugares más grandes, busca sistemas de 2000W+ con subwoofers. La clasificación SPL importa más que el vataje." },
    { q: "Do I need a subwoofer with my PA speakers?", q_es: "¿Necesito un subwoofer con mis altavoces PA?", a: "For live music with bass guitars and kick drums, a subwoofer is essential for full-range sound. For spoken word events, 12-inch or 15-inch tops alone may suffice. The QSC KS112 or EV ELX200-12S pair well with the K12.2 and ZLX-12P respectively.", a_es: "Para música en vivo con bajos y bombos, un subwoofer es esencial para sonido de rango completo. Para eventos de voz, los tops de 12 o 15 pulgadas pueden ser suficientes. El QSC KS112 o EV ELX200-12S combinan bien con el K12.2 y ZLX-12P respectivamente." },
    { q: "What is the difference between active and passive PA speakers?", q_es: "¿Cuál es la diferencia entre altavoces PA activos y pasivos?", a: "Active speakers like the QSC K12.2 have built-in amplifiers and DSP, making them easier to set up — just plug in a microphone or mixer. Passive speakers require an external amplifier and crossover but offer more customization and easier serviceability.", a_es: "Los altavoces activos como el QSC K12.2 tienen amplificadores y DSP incorporados, facilitando la configuración — solo conecta un micrófono o mezclador. Los pasivos requieren un amplificador externo y crossover pero ofrecen más personalización." },
    { q: "How do I choose between a 12-inch and 15-inch PA speaker?", q_es: "¿Cómo elijo entre un altavoz PA de 12 y 15 pulgadas?", a: "12-inch speakers like the QSC K12.2 offer a good balance of portability and low-end response, ideal for most venues. 15-inch speakers provide more bass but are heavier. For full-range sound without a sub, 15-inch is better. With a subwoofer, 12-inch tops are preferred.", a_es: "Los altavoces de 12 pulgadas como el QSC K12.2 ofrecen buen equilibrio entre portabilidad y respuesta de graves, ideales para la mayoría de lugares. Los de 15 pulgadas proporcionan más graves pero pesan más. Para sonido de rango completo sin sub, 15 pulgadas es mejor. Con subwoofer, los tops de 12 pulgadas son preferidos." }
  ],
  production: [
    { q: "What equipment do I need for making beats?", q_es: "¿Qué equipo necesito para hacer beats?", a: "Start with a DAW (Ableton Live, FL Studio), a MIDI controller like the Akai MPC or Arturia KeyLab, studio headphones like the beyerdynamic DT 770 Pro, and a good audio interface like the Focusrite Scarlett 2i2.", a_es: "Comienza con un DAW (Ableton Live, FL Studio), un controlador MIDI como Akai MPC o Arturia KeyLab, auriculares de estudio como los beyerdynamic DT 770 Pro, y una buena interfaz de audio como la Focusrite Scarlett 2i2." },
    { q: "What is the best DAW for beat-making?", q_es: "¿Cuál es el mejor DAW para hacer beats?", a: "Ableton Live is the most popular choice for beat-making due to its intuitive workflow, powerful MIDI editing, and session view. FL Studio is another top choice with its step sequencer and pattern-based approach. Both are excellent for electronic music production.", a_es: "Ableton Live es la opción más popular para hacer beats por su flujo de trabajo intuitivo, potente edición MIDI y vista de sesión. FL Studio es otra excelente opción con su secuenciador de pasos y enfoque basado en patrones. Ambos son excelentes para producción de música electrónica." },
    { q: "Do I need a drum machine or can I use software?", q_es: "¿Necesito una caja de ritmos o puedo usar software?", a: "Software drum machines and samplers in your DAW can produce professional results. However, hardware drum machines like the Roland TR-8S or Akai MPC One offer tactile control and can inspire creativity. Many producers use both.", a_es: "Las cajas de ritmos y samplers de software en tu DAW pueden producir resultados profesionales. Sin embargo, las cajas de ritmos hardware como Roland TR-8S o Akai MPC One ofrecen control táctil y pueden inspirar creatividad. Muchos productores usan ambos." }
  ],
  amps: [
    { q: "What is the best guitar amp for beginners?", q_es: "¿Cuál es el mejor amplificador de guitarra para principiantes?", a: "The Boss Katana 50 ($279) is the best modeling amp for beginners, offering dozens of effects and amp models in one affordable package. The Fender Mustang LT25 ($149) is excellent for practice. Tube amps like the Marshall DSL40CR ($749) are for intermediate to advanced players.", a_es: "El Boss Katana 50 ($279) es el mejor amplificador de modelado para principiantes. El Fender Mustang LT25 ($149) es excelente para práctica. Los amplificadores a válvulas como el Marshall DSL40CR ($749) son para niveles intermedios y avanzados." },
    { q: "Modeling vs tube amp — which is better?", q_es: "¿Amplificador de modelado vs válvulas — cuál es mejor?", a: "Modeling amps like the Boss Katana offer versatility with many amp models and effects built-in, perfect for home practice and recording. Tube amps like the Marshall DSL40CR provide dynamic response and natural compression that many guitarists prefer for live performance and studio recording.", a_es: "Los amplificadores de modelado como el Boss Katana ofrecen versatilidad con muchos modelos de amplificador y efectos incorporados. Los amplificadores a válvulas como el Marshall DSL40CR ofrecen respuesta dinámica que muchos guitarristas prefieren para directo." },
    { q: "How many watts do I need for a guitar amp?", q_es: "¿Cuántos vatios necesito para un amplificador de guitarra?", a: "For home practice, 5-20 watts is sufficient. For rehearsals with a band, 20-50 watts. For live performances without PA support, 50-100 watts. Modeling amps like the Katana have power attenuation, letting you get great tone at any volume level.", a_es: "Para práctica en casa, 5-20 vatios son suficientes. Para ensayos con banda, 20-50 vatios. Para presentaciones en vivo sin apoyo de PA, 50-100 vatios. Los amplificadores de modelado como el Katana tienen atenuación de potencia." }
  ],
  pedals: [
    { q: "What guitar pedals should every guitarist have?", q_es: "¿Qué pedales de guitarra debería tener todo guitarrista?", a: "Essential guitar pedals include a tuner, overdrive/distortion (like the Ibanez Tube Screamer), delay (like the Boss DD-8), reverb, and a volume or wah pedal. A multi-effects pedal like the Line 6 HX Stomp can replace many individual pedals.", a_es: "Los pedales esenciales incluyen afinador, overdrive/distorsión (como Ibanez Tube Screamer), delay (como Boss DD-8), reverb y un pedal de volumen o wah. Un pedal multiefectos como el Line 6 HX Stomp puede reemplazar muchos pedales individuales." },
    { q: "Are expensive guitar pedals worth it?", q_es: "¿Valen la pena los pedales de guitarra caros?", a: "Expensive pedals from brands like Strymon, Chase Bliss, and Eventide offer superior build quality, more features, and better sound quality. However, budget pedals from brands like Boss, MXR, and TC Electronic offer excellent value and are used by many professionals.", a_es: "Los pedales caros de marcas como Strymon, Chase Bliss y Eventide ofrecen calidad de construcción superior. Sin embargo, los pedales económicos de Boss, MXR y TC Electronic ofrecen excelente valor." },
    { q: "Should I buy individual pedals or a multi-effects unit?", q_es: "¿Debería comprar pedales individuales o un multiefectos?", a: "Individual pedals allow you to customize your tone and mix and match brands. Multi-effects units like the Line 6 HX Stomp or Boss GT-1000 offer convenience, presets, and cost-effectiveness. Many players start with a multi-effects unit and add individual pedals later.", a_es: "Los pedales individuales permiten personalizar tu sonido y combinar marcas. Los multiefectos como Line 6 HX Stomp o Boss GT-1000 ofrecen conveniencia y rentabilidad. Muchos músicos empiezan con un multiefectos y añaden pedales individuales después." }
  ],
  daw: [
    { q: "What is the best DAW for music production?", q_es: "¿Cuál es el mejor DAW para producción musical?", a: "Ableton Live is the best for electronic music and beat-making, Pro Tools is the industry standard for recording and mixing, Logic Pro is excellent for songwriting on Mac, and Cubase offers powerful MIDI and scoring features. The best DAW depends on your workflow and genre.", a_es: "Ableton Live es el mejor para música electrónica, Pro Tools es el estándar de la industria para grabación, Logic Pro es excelente para composición en Mac, y Cubase ofrece potentes funciones MIDI. El mejor DAW depende de tu flujo de trabajo." },
    { q: "Do I need an expensive DAW as a beginner?", q_es: "¿Necesito un DAW caro como principiante?", a: "No. GarageBand (Mac), BandLab (web), and Cakewalk (Windows) are free and capable. Ableton Live Intro, FL Studio Fruity Edition, and Logic Pro (Mac) offer professional features at reasonable prices. Start with a free option and upgrade when you need more features.", a_es: "No. GarageBand (Mac), BandLab (web) y Cakewalk (Windows) son gratuitos y capaces. Ableton Live Intro, FL Studio Fruity Edition y Logic Pro (Mac) ofrecen funciones profesionales a precios razonables. Empieza con una opción gratuita." },
    { q: "What is the difference between Ableton Live and Pro Tools?", q_es: "¿Cuál es la diferencia entre Ableton Live y Pro Tools?", a: "Ableton Live is designed for electronic music production with its session view, warping, and MIDI workflow. Pro Tools is optimized for recording, editing, and mixing audio with industry-standard editing tools and automation. Many professionals use both for different stages of production.", a_es: "Ableton Live está diseñado para producción de música electrónica. Pro Tools está optimizado para grabación, edición y mezcla de audio. Muchos profesionales usan ambos para diferentes etapas de producción." }
  ],
  keyboards: [
    { q: "What is the best MIDI keyboard for music production?", q_es: "¿Cuál es el mejor teclado MIDI para producción musical?", a: "The Arturia KeyLab Essential 49 Mk3 offers the best value with great keybed feel, DAW integration, and included software. The Novation Launchkey 49 is excellent for Ableton users. For portability, the Akai MPK Mini MK3 is a compact powerhouse.", a_es: "El Arturia KeyLab Essential 49 Mk3 ofrece el mejor valor con buen tacto de teclas e integración DAW. El Novation Launchkey 49 es excelente para usuarios de Ableton. Para portabilidad, el Akai MPK Mini MK3 es un compacto potente." },
    { q: "How many keys do I need on a MIDI keyboard?", q_es: "¿Cuántas teclas necesito en un teclado MIDI?", a: "25 keys is sufficient for basslines, leads, and chord stabs. 49 keys is the sweet spot for most producers, allowing two-handed playing. 61 or 88 keys are best for pianists and those who want to play complex arrangements. Consider your desk space and portability needs.", a_es: "25 teclas son suficientes para líneas de bajo y leads. 49 teclas es el punto óptimo para la mayoría de productores. 61 u 88 teclas son mejores para pianistas. Considera tu espacio y portabilidad." },
    { q: "Weighted vs semi-weighted keys — which is better?", q_es: "¿Teclas contrapesadas vs semi-pesadas — cuál es mejor?", a: "Weighted keys simulate the feel of an acoustic piano and are best for pianists. Semi-weighted keys offer a balance between synth-action and weighted, suitable for most production styles. Synth-action (unweighted) keys are lighter and better for fast leads and synth playing.", a_es: "Las teclas contrapesadas simulan un piano acústico. Las semi-pesadas ofrecen equilibrio entre acción de sintetizador y contrapesadas. Las teclas de acción de sintetizador son más ligeras." }
  ],
  'drum-machine': [
    { q: "What is the best drum machine for music production?", q_es: "¿Cuál es la mejor caja de ritmos para producción musical?", a: "The Roland TR-8S is the best all-around drum machine with authentic 808/909 sounds, sample import, and hands-on control. The Akai MPC One is a powerful groovebox that combines drum sampling, sequencing, and production in one unit. The Korg Volca Beats is a great budget entry point.", a_es: "La Roland TR-8S es la mejor caja de ritmos versátil con sonidos auténticos 808/909. La Akai MPC One es una groovebox potente. La Korg Volca Beats es un gran punto de entrada económico." },
    { q: "Drum machine vs drum software — which should I choose?", q_es: "¿Caja de ritmos vs software de batería — cuál elegir?", a: "Software like Battery, EZDrummer, or Superior Drummer offers unlimited sounds and deep editing. Hardware drum machines like the Roland TR-8S provide tactile control and are more inspiring for live performance and beat-making. Many producers combine both approaches.", a_es: "El software como Battery o Superior Drummer ofrece sonidos ilimitados. Las cajas de ritmos hardware como Roland TR-8S proporcionan control táctil. Muchos productores combinan ambos enfoques." },
    { q: "Can I use a drum machine without a computer?", q_es: "¿Puedo usar una caja de ritmos sin computadora?", a: "Yes. Hardware drum machines like the Roland TR-8S, Akai MPC One, and Elektron Digitakt are standalone devices that don't require a computer. They have built-in sounds, sequencers, and effects. You can record their output directly into an audio interface or mixer.", a_es: "Sí. Las cajas de ritmos hardware como Roland TR-8S y Akai MPC One son dispositivos independientes que no requieren computadora. Tienen sonidos, secuenciadores y efectos incorporados." }
  ],
  streaming: [
    { q: "What is the best microphone for streaming?", q_es: "¿Cuál es el mejor micrófono para streaming?", a: "The Shure SM7B is the industry standard for streaming and podcasting vocals, with the Electro-Voice RE20 as the classic broadcast alternative. For USB simplicity, the Shure MV7+ ($299) and Elgato Wave:3 ($150) plug straight into your PC with zero setup, while the Rode NT1 5th Generation ($269) adds studio-grade condenser detail.", a_es: "El Shure SM7B es el estándar de la industria para voces de streaming y podcast, con el Electro-Voice RE20 como la alternativa clásica de broadcast. Para simplicidad USB, el Shure MV7+ ($299) y el Elgato Wave:3 ($150) se conectan directo a tu PC sin configuración, mientras el Rode NT1 5th Generation ($269) añade detalle de condensador de estudio." },
    { q: "USB vs XLR microphone for streaming — which is better?", q_es: "¿Micrófono USB vs XLR para streaming — cuál es mejor?", a: "USB mics like the Elgato Wave:3 or Shure MV7+ are plug-and-play and perfect for beginners. XLR mics like the Shure SM7B or Electro-Voice RE20 require an audio interface but sound better and allow gain control, plus room to upgrade with a Cloudlifter. The MV7+ and NT1 5th Gen do both, giving you USB today and XLR later.", a_es: "Los micros USB como el Elgato Wave:3 o Shure MV7+ son plug-and-play y perfectos para empezar. Los micros XLR como el Shure SM7B o Electro-Voice RE20 requieren una interfaz de audio pero suenan mejor y permiten controlar la ganancia, con margen para mejorar con un Cloudlifter. El MV7+ y el NT1 5th Gen ofrecen ambos: USB hoy y XLR mañana." },
    { q: "Do I need an audio interface for streaming?", q_es: "¿Necesito una interfaz de audio para streaming?", a: "Only if you use an XLR microphone. A 2-input interface like the Focusrite Scarlett 2i2 4th Gen ($199) covers a single streamer with room to grow, and models like the SSL 2+ ($299) add high headroom and MIDI. For a solo USB setup, no interface is needed at all.", a_es: "Solo si usas un micrófono XLR. Una interfaz de 2 entradas como la Focusrite Scarlett 2i2 4th Gen ($199) cubre a un streamer con margen de crecimiento, y modelos como el SSL 2+ ($299) añaden alto margen y MIDI. Para un setup USB individual, no necesitas interfaz." },
    { q: "How do I stop microphone background noise when streaming?", q_es: "¿Cómo evito el ruido de fondo del micrófono al hacer streaming?", a: "Use a dynamic microphone like the Shure SM7B or MV7+, which rejects off-axis sound much better than condensers. Set a sensible gain level so you're not boosting room noise, position the mic close (2-6 inches), and apply a noise gate in your streaming software. USB mics like the Wave:3 include built-in clipguard and software filters.", a_es: "Usa un micrófono dinámico como el Shure SM7B o MV7+, que rechazan el sonido fuera de eje mucho mejor que los condensadores. Ajusta una ganancia sensata para no amplificar el ruido de la sala, coloca el micro cerca (5-15 cm) y aplica una puerta de ruido en tu software. Los micros USB como el Wave:3 incluyen clipguard y filtros por software." },
    { q: "What do I need for a two-host podcast setup?", q_es: "¿Qué necesito para un podcast con dos presentadores?", a: "For two mics, the simplest solution is a dual-XLR interface or mixer like the Elgato Wave XLR Pro ($350) handling two microphones, or two USB mics into a laptop. The Rode Streamer X and BEACN Mix Create also route multiple audio sources. The Elgato Stream Deck+ ($160) makes mute and scene switching one press.", a_es: "Para dos micros, la solución más simple es una interfaz o mezcladora de doble XLR como el Elgato Wave XLR Pro ($350) gestionando dos micrófonos, o dos micros USB a un portátil. El Rode Streamer X y el BEACN Mix Create también enrutan múltiples fuentes de audio. El Elgato Stream Deck+ ($160) hace que silenciar o cambiar de escena sea un solo toque." }
  ]
};

function guideDates(guide, idx) {
  var base = new Date('2026-01-15');
  base.setDate(base.getDate() + idx * 3);
  var pub = base.toISOString().split('T')[0];
  var today = new Date().toISOString().split('T')[0];
  if (pub > today) pub = today;
  var mod = guide.dateModified || today;
  if (mod > today) mod = today;
  return { published: pub, modified: mod };
}

const dataPromise = Promise.all([
  fetch('https://topmusiciangear.com/data/guides.json?v=' + Date.now()).then(function(r) { if (!r.ok) throw new Error('Failed to load guides'); return r.json(); }).then(function(d) { guides = d; window.guides = guides; }),
  fetch('https://topmusiciangear.com/data/products.json?v=' + Date.now()).then(function(r) { if (!r.ok) throw new Error('Failed to load products'); return r.json(); }).then(function(d) { products = d; }),
  fetch('https://topmusiciangear.com/data/reviews.json?v=' + Date.now()).then(function(r) { if (!r.ok) return []; return r.json(); }).then(function(d) { reviews = d || []; }).catch(function() { reviews = []; })
]).catch(function(err) {
  console.error('Data error:', err);
  var grid = document.getElementById('guideGrid');
  if (grid) grid.innerHTML = '<div class="no-results"><h3>Error</h3><p>' + err.message + '</p></div>';
});

function t(key) {
  return translations[currentLang]?.[key] || translations.en[key] || key;
}

function getCatName(catId) {
  if (catId === "all") return t("allGuides");
  const key = "catName_" + catId;
  return t(key) !== key ? t(key) : (categoryInfo[catId]?.name || catId);
}

function setLang(lang) {
  var stY = window.scrollY || 0;
  currentLang = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.documentElement.classList.remove("lang-en", "lang-es");
  document.documentElement.classList.add("lang-" + lang);
  var s=document.getElementById('ls');if(s)s.textContent='.'+(lang==='es'?'lang-show-en':'lang-show-es')+',.'+(lang==='es'?'cookie-lang-en':'cookie-lang-es')+'{display:none!important}';
  translatePage();
  renderGuideCats();
  if (currentGuideId) {
    var guide = guides.find(function(g) { return g.id === currentGuideId; });
    if (guide) {
      var pageTitle = (lang === 'es' && guide.title_es ? guide.title_es : guide.title);
      var yr = new Date().getFullYear();
      document.title = pageTitle + ' | TopMusicianGear';
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        var descText = lang === 'es' && guide.intro_es ? guide.intro_es : guide.intro;
        metaDesc.content = descText.replace(/<[^>]*>/g, '').substring(0, 155);
      }
    }
    skipDetailScroll = true;
    renderGuideDetail(currentGuideId);
    history.replaceState({}, '', '/guides/' + currentGuideId + (lang === 'es' ? '_es' : '') + '.html');
  } else {
    document.querySelector('meta[name="description"]').content = t("metaDescription");
    renderGuideGrid();
    var onEsH = /^\/es(\/|$)/.test(window.location.pathname);
    var esH = 'https://topmusiciangear.com/es/';
    var hl = document.querySelectorAll('link[rel="alternate"][hreflang]');
    hl.forEach(function(el) {
      if (el.getAttribute('hreflang') === 'en') el.href = 'https://topmusiciangear.com';
      if (el.getAttribute('hreflang') === 'es') el.href = esH;
      if (el.getAttribute('hreflang') === 'x-default') el.href = 'https://topmusiciangear.com';
    });
    var canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = onEsH ? esH : 'https://topmusiciangear.com';
  }
  renderAbout();
  updateAudioLabel();
  renderMySetup();
  updateLangSwitcher();
  var psr = document.getElementById('productSearchResults');
  if (psr && psr.style.display !== 'none' && psr.innerHTML.trim()) {
    var psi = document.getElementById('productSearchInput');
    if (psi && psi.value.trim()) {
      var q = psi.value.toLowerCase().trim();
      var norm = function(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
      var stem = function(s) { return s.replace(/(es|s)$/i, ''); };
      var toWords = function(s) { return norm(s).split(/[\s\-\/]+/).filter(Boolean); };
      var qn = norm(q);
      var qWords = toWords(qn);
      var scored = products.reduce(function(acc, p) {
        var tWords = toWords(p.title);
        var teWords = toWords(p.title_es || "");
        var allWords = tWords.concat(teWords).concat(toWords(p.brand || "")).filter(function(w, i, a) { return a.indexOf(w) === i; });
        var b = norm(p.brand || "");
        var matched = 0, score = 0;
        for (var iq = 0; iq < qWords.length; iq++) {
          var qw = qWords[iq];
          var best = 0, hit = false;
          for (var iw = 0; iw < allWords.length; iw++) {
            var w = allWords[iw];
            if (w === qw) { best = 10; hit = true; }
            else if (w === stem(qw)) { best = 10; hit = true; }
            else if (w.indexOf(qw) === 0) { best = 6; hit = true; }
            else if (stem(w) === stem(qw)) { best = 6; hit = true; }
          }
          if (hit) { matched++; score += best; }
        }
        if (matched >= (qWords.length <= 4 ? qWords.length : qWords.length - 1)) {
          score += matched * 2;
          if (b.indexOf(qn) === 0) score += 1;
          acc.push({ product: p, score: score });
        }
        return acc;
      }, []).sort(function(a, b) { return b.score - a.score; }).map(function(x) { return x.product; });
      if (scored.length === 0) {
        psr.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">' + (currentLang === 'es' ? 'No se encontraron productos' : 'No products found') + '</p>';
      } else {
        psr.innerHTML = '<div class="product-search-grid">' + scored.map(function(p) {
          return '<div class="product-search-item">' + renderProductCard(p.id) + productGuidesHtml(p.id) + '</div>';
        }).join("") + '</div>';
        if (window.tmgGeoSwap) tmgGeoSwap();
      }
    }
  }
  if (window.__tmgLangEnd) window.__tmgLangEnd();
  var EVS = ["touchstart", "wheel", "mousedown", "keydown"], rafId = 0, n = 0, done = false;
  function endLock() {
    if (done) return;
    done = true;
    if (rafId) cancelAnimationFrame(rafId);
    EVS.forEach(function(ev) { window.removeEventListener(ev, endLock); });
    window.removeEventListener("load", onLoad);
    if (window.__tmgLangEnd === endLock) delete window.__tmgLangEnd;
  }
  function onLoad() { if (!done) window.scrollTo(0, stY); }
  window.__tmgLangEnd = endLock;
  (function st() {
    if (done || n >= 48) return endLock();
    window.scrollTo(0, stY);
    n++;
    rafId = requestAnimationFrame(st);
  })();
  EVS.forEach(function(ev) { window.addEventListener(ev, endLock, { passive: true }); });
  setTimeout(endLock, 1500);
  window.addEventListener("load", onLoad);
}

function showModal() {
  if (document.getElementById("disclosureModal")) return;
  var title = t("disclosureTitle");
  var text = t("disclosureText");
  var btn = t("disclosureGotIt");
  var html = '<div class="modal-content"><h3>' + title + '</h3><p>' + text + '</p><button onclick="hideModal()">' + btn + '</button></div>';
  var m = document.createElement("div");
  m.id = "disclosureModal";
  m.innerHTML = html;
  m.style.cssText = "display:flex;position:fixed;inset:0;z-index:9999;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.8);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)";
  m.addEventListener("click", function(e) { if (e.target === e.currentTarget) hideModal(); });
  document.body.appendChild(m);
}
function hideModal() {
  var m = document.getElementById("disclosureModal");
  if (m) m.remove();
}
function openLightbox(src) {
  var existing = document.getElementById("lightbox");
  if (existing) existing.remove();
  var lb = document.createElement("div");
  lb.id = "lightbox";
  lb.style.cssText = "display:flex;position:fixed;inset:0;z-index:99999;align-items:center;justify-content:center;padding:16px 12px;background:rgba(0,0,0,.92);touch-action:none;overflow:hidden";
  var stage = document.createElement("div");
  stage.style.cssText = "position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:grab;touch-action:none";
  var img = document.createElement("img");
  img.src = src;
  img.style.cssText = "width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;background:#fff;padding:8px;box-sizing:border-box;box-shadow:0 8px 40px rgba(0,0,0,.6);transition:none;will-change:transform;transform-origin:center center;user-select:none";
  img.draggable = false;
  img.style.userSelect = "none";
  img.setAttribute("draggable", "false");
  var close = document.createElement("button");
  close.innerHTML = "&times;";
  close.setAttribute("aria-label", "Close");
  close.style.cssText = "position:absolute;top:10px;right:10px;font-size:36px;color:#fff;background:rgba(0,0,0,.5);border:2px solid rgba(255,255,255,.3);border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;z-index:100001";
  close.onclick = function() { lb.remove(); };
  var out = document.createElement("button");
  out.innerHTML = "&minus;";
  out.setAttribute("aria-label", "Zoom out");
  out.style.cssText = "position:absolute;bottom:24px;right:82px;font-size:26px;color:#fff;background:rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.35);border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;z-index:100001";
  var zin = document.createElement("button");
  zin.innerHTML = "&#43;";
  zin.setAttribute("aria-label", "Zoom in");
  zin.style.cssText = "position:absolute;bottom:24px;right:26px;font-size:26px;color:#fff;background:rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.35);border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;z-index:100001";
  var scale = 1, tx = 0, ty = 0, minScale = 1;
  var pinch = null, dragging = false;
  function apply() {
    img.style.transform = "translate3d(" + tx + "px," + ty + "px,0) scale(" + scale + ")";
  }
  function fitDrag() {
    if (scale <= 1.001) { tx = 0; ty = 0; apply(); return; }
    var r = img.getBoundingClientRect();
    var maxX = Math.max(0, (r.width - stage.clientWidth) / 2);
    var maxY = Math.max(0, (r.height - stage.clientHeight) / 2);
    var nx = Math.max(-maxX, Math.min(maxX, tx));
    var ny = Math.max(-maxY, Math.min(maxY, ty));
    if (nx !== tx || ny !== ty) { tx = nx; ty = ny; apply(); }
  }
  function zoomBy(f, cx, cy) {
    var rect = img.getBoundingClientRect();
    var ox = cx - (rect.left + rect.width / 2);
    var oy = cy - (rect.top + rect.height / 2);
    var nf = Math.max(minScale, Math.min(6, scale * f));
    if (nf === scale) { fitDrag(); return; }
    var ratio = nf / scale;
    scale = nf;
    tx += ox * (1 - ratio);
    ty += oy * (1 - ratio);
    apply();
    fitDrag();
  }
  out.onclick = function(e) { e.stopPropagation(); zoomBy(0.8, stage.clientWidth / 2, stage.clientHeight / 2); };
  zin.onclick = function(e) { e.stopPropagation(); zoomBy(1.25, stage.clientWidth / 2, stage.clientHeight / 2); };
  img.addEventListener("wheel", function(e) {
    e.preventDefault(); e.stopPropagation();
    zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY);
  }, { passive: false });
  img.addEventListener("dblclick", function(e) {
    e.preventDefault();
    if (scale > 1) { scale = 1; tx = 0; ty = 0; apply(); }
    else zoomBy(2.2, e.clientX, e.clientY);
  });
  stage.addEventListener("touchstart", function(e) {
    if (e.touches.length === 2) {
      pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), s: scale };
    } else if (e.touches.length === 1 && scale > 1) {
      dragging = true;
      stage.style.cursor = "grabbing";
      pinch = { x: e.touches[0].clientX - tx, y: e.touches[0].clientY - ty, s: scale };
    }
  }, { passive: true });
  stage.addEventListener("touchmove", function(e) {
    e.preventDefault();
    if (e.touches.length === 2 && pinch) {
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      var cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      var cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      var rect = img.getBoundingClientRect();
      var ox = cx - (rect.left + rect.width / 2);
      var oy = cy - (rect.top + rect.height / 2);
      var oldScale = scale;
      var nf = Math.max(minScale, Math.min(6, pinch.s * (d / pinch.d)));
      if (nf !== oldScale) {
        var ratio = nf / oldScale;
        scale = nf;
        tx += ox * (1 - ratio);
        ty += oy * (1 - ratio);
      }
      stage.style.cursor = "grab";
      apply();
      fitDrag();
    } else if (e.touches.length === 1 && pinch && pinch.x !== undefined) {
      tx = e.touches[0].clientX - pinch.x;
      ty = e.touches[0].clientY - pinch.y;
      fitDrag();
      apply();
    }
  }, { passive: false });
  function touchEnd(e) {
    if (e.touches.length === 0) { pinch = null; dragging = false; stage.style.cursor = "grab"; }
  }
  stage.addEventListener("touchend", touchEnd);
  stage.addEventListener("touchcancel", touchEnd);
  stage.addEventListener("mousedown", function(e) {
    e.preventDefault();
    dragging = true;
    stage.style.cursor = "grabbing";
    pinch = { x: e.clientX - tx, y: e.clientY - ty, s: scale };
  });
  stage.addEventListener("mousemove", function(e) {
    if (!dragging || !pinch || pinch.x === undefined) return;
    tx = e.clientX - pinch.x;
    ty = e.clientY - pinch.y;
    fitDrag();
    apply();
  });
  stage.addEventListener("mouseup", function() { dragging = false; pinch = null; stage.style.cursor = "grab"; });
  stage.addEventListener("mouseleave", function() { dragging = false; pinch = null; stage.style.cursor = "grab"; });
  lb.appendChild(close);
  lb.appendChild(out);
  lb.appendChild(zin);
  lb.appendChild(stage);
  stage.appendChild(img);
  lb.addEventListener("click", function(e) { if (e.target === e.currentTarget) lb.remove(); });
  stage.addEventListener("click", function(e) { if (e.target === stage && scale === 1) lb.remove(); });
  document.body.appendChild(lb);
}

function openGuideVideo(v) {
  var existing = document.getElementById("lightbox");
  if (existing) existing.remove();
  var lb = document.createElement("div");
  lb.id = "lightbox";
  lb.style.cssText = "display:flex;position:fixed;inset:0;z-index:99999;align-items:center;justify-content:center;padding:16px 12px;box-sizing:border-box;background:rgba(0,0,0,.92)";
  var w = document.createElement("div");
  w.style.cssText = "position:relative;width:min(1100px,94vw);aspect-ratio:16/9";
  w.innerHTML = '<iframe src="https://www.youtube.com/embed/' + v + '?autoplay=1&rel=0" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px;box-shadow:0 8px 40px rgba(0,0,0,.6)" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen title="Video"></iframe>';
  var close = document.createElement("button");
  close.innerHTML = "&times;";
  close.setAttribute("aria-label", "Close");
  close.style.cssText = "position:absolute;top:10px;right:10px;font-size:36px;color:#fff;background:rgba(0,0,0,.5);border:2px solid rgba(255,255,255,.3);border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;z-index:100000";
  close.onclick = function() { lb.remove(); };
  lb.appendChild(close);
  lb.appendChild(w);
  lb.addEventListener("click", function(e) { if (e.target === e.currentTarget) lb.remove(); });
  document.body.appendChild(lb);
}
document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") { var el = document.getElementById("lightbox"); if (el) el.remove(); }
});
document.addEventListener("click", function(e) {
  var t = e.target;
  if (t.classList && t.classList.contains("lb-img")) {
    openLightbox(t.src);
  }
  var v = t.closest ? t.closest(".lb-video") : null;
  if (v && v.dataset.yt) {
    openGuideVideo(v.dataset.yt);
  }
});
function bindDisclosureLink() {
  if (disclosureBound) return;
  disclosureBound = true;
  document.addEventListener("click", function(e) {
    if (e.target.id === "disclosureLink" || (e.target.closest && e.target.closest("#disclosureLink"))) {
      e.preventDefault();
      showModal();
    }
  });
}
function translatePage() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const translated = t(key);
    if (el.dataset.i18nVal !== translated) {
      el.innerHTML = translated;
      el.dataset.i18nVal = translated;
    }
  });
  bindDisclosureLink();
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

function updateLangSwitcher() {
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });
}

function initLangSwitcher() {
  const container = document.getElementById("langSwitcher");
  if (!container) return;
  if (!container.querySelector(".lang-btn")) {
    container.innerHTML = Object.entries(languageNames).map(([code, name]) =>
      `<button class="lang-btn${code === currentLang ? " active" : ""}" data-lang="${code}">${name}</button>`
    ).join("");
  }
  updateLangSwitcher();
  container.addEventListener("click", e => {
    const btn = e.target.closest(".lang-btn");
    if (!btn) return;
    const t = btn.dataset.lang;
    if (!t) return;
    const onEs = /^\/es(\/|$)/.test(location.pathname);
    if (t === 'es' && !onEs) { localStorage.setItem('lang', 'es'); location.href = '/es/'; return; }
    if (t === 'en' && onEs) { localStorage.setItem('lang', 'en'); location.href = '/'; return; }
    setLang(t);
  });
}

function renderGuideCats() {
  const container = document.getElementById("guideCats");
  if (!container) return;
  // Keep the server-rendered carousel if the data fetch failed.
  if (!guides.length) return;
  const catMap = {};
  guides.forEach(g => { catMap[g.category] = (catMap[g.category] || 0) + 1; });
  const cats = [
    { id: "all", name: t("allGuides"), icon: '<svg data-fa="music" class="icon fa-solid fa-music" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M499.1 6.3c8.1 6 12.9 15.6 12.9 25.7v72V368c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V147L192 223.8V432c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V200 128c0-14.1 9.3-26.6 22.8-30.7l320-96c9.7-2.9 20.2-1.1 28.3 5z"/></svg>', count: guides.length },
    ...Object.entries(categoryInfo).filter(([id]) => catMap[id]).map(([id, info]) => {
      return { id, name: getCatName(id), icon: info.icon, count: catMap[id] };
    })
  ];
  container.innerHTML = cats.map(c =>
    `<div class="cat-card${currentCategory === c.id ? " active" : ""}" data-cat="${c.id}">
      <span class="icon">${c.icon}</span>
      <div class="name">${c.name}</div>
      <div class="count">${c.count} ${t("guides")}</div>
    </div>`
  ).join("");

  if (window.innerWidth <= 768) {
    var maxW = 100;
    Array.prototype.forEach.call(container.children, function(card) {
      if (card.offsetWidth > maxW) maxW = card.offsetWidth;
    });
    container.style.setProperty("--cat-card-w", maxW + "px");
  }
  container.addEventListener("click", function(e) {
    var card = e.target.closest(".cat-card");
    if (!card) return;
    currentCategory = card.dataset.cat;
    guideVisibleCount = guidePageSize;
    document.querySelectorAll(".cat-card").forEach(function(c) { c.classList.remove("active"); });
    card.classList.add("active");
    renderGuideGrid();
    var grid = document.getElementById("guideGrid");
    if (grid) grid.scrollIntoView({ block: "start", behavior: "smooth" });
  });

  var carousel = container.closest(".cat-carousel");
  if (carousel) {
    var leftArrow = carousel.querySelector(".cat-carousel-arrow-left");
    var rightArrow = carousel.querySelector(".cat-carousel-arrow-right");
    if (leftArrow) leftArrow.onclick = function() {
      container.scrollBy({ left: -container.clientWidth * 0.8, behavior: "smooth" });
    };
    if (rightArrow) rightArrow.onclick = function() {
      container.scrollBy({ left: container.clientWidth * 0.8, behavior: "smooth" });
    };
  }
}

// Orden de las guias en la home: primero la guia de starter, despues agrupadas
// por categoria siguiendo el orden de las sesiones (categoryInfo).
const GUIDE_PINNED_FIRST = ["starter-studio"];
const GUIDE_CATEGORY_ORDER = ["microphones", "guitars", "basses", "strings", "keyboards",
  "interfaces", "in_ear_monitors", "monitors", "headphones", "drum-machine", "plugins",
  "tres", "accessories", "amps", "pedals", "live_sound", "mixers", "daw", "streaming",
  "production"];

function guideSortRank(g) {
  const pin = GUIDE_PINNED_FIRST.indexOf(g.id);
  if (pin > -1) return -1000 + pin;
  const c = GUIDE_CATEGORY_ORDER.indexOf(g.category);
  return c > -1 ? c : 999;
}

function sortGuidesSessionOrder(list) {
  return list
    .map((g, i) => ({ g, i, r: guideSortRank(g) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map(x => x.g);
}

function getFilteredGuides() {
  let filtered = [...guides];
  if (currentCategory !== "all") {
    filtered = filtered.filter(g => g.category === currentCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(g => {
      if (g.title.toLowerCase().includes(q)) return true;
      if ((g.title_es || "").toLowerCase().includes(q)) return true;
      if (g.intro.toLowerCase().includes(q)) return true;
      if ((g.intro_es || "").toLowerCase().includes(q)) return true;
      if (g.sections.some(s => s.heading.toLowerCase().includes(q) || s.content.toLowerCase().includes(q) || (s.heading_es || "").toLowerCase().includes(q) || (s.content_es || "").toLowerCase().includes(q))) return true;
      if ((getCatName(g.category) || g.category).toLowerCase().includes(q)) return true;
      var guideProductIds = [];
      if (g.products) guideProductIds = guideProductIds.concat(g.products);
      if (g.featuredProducts) guideProductIds = guideProductIds.concat(g.featuredProducts);
      if (g.sections) g.sections.forEach(function(s) { if (s.products) guideProductIds = guideProductIds.concat(s.products); });
      var uniqueIds = [...new Set(guideProductIds)];
      return uniqueIds.some(function(pid) {
        var p = products.find(function(x) { return x.id === pid; });
        if (!p) return false;
        return p.title.toLowerCase().includes(q) || (p.title_es || "").toLowerCase().includes(q) || (p.brand || "").toLowerCase().includes(q);
      });
    });
  }
  return sortGuidesSessionOrder(filtered);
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

function wrapAndertons(url) {
  if (!url) return url;
  if (url.indexOf('pxf.io') >= 0 || url.indexOf('andertonsmusiccompany.pxf.io') >= 0) return url;
  var clean = url.replace(/([?&])(irpid|irgwc|afsrc|im_ref|sharedid)=[^&]*/g, '$1').replace(/([?&])+/g, '$1').replace(/[?&]+$/, '');
  return 'https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=' + encodeURIComponent(clean);
}

function getResolvedStores(product) {
  const allStoreKeys = ['pluginboutique','gear4music','amazon','reverb','andertons','musicstore','zzounds','official','macappstore'];
  const searchUrls = {
    pluginboutique: (t) => `https://www.pluginboutique.com/search?q=${encodeURIComponent(t)}&a_aid=6a01e859cbe1a`,
    gear4music: (t) => `https://www.gear4music.com/search?q=${encodeURIComponent(t)}`,

    amazon: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(t)}&tag=topmusicg-20`,
    reverb: (t) => `https://reverb.com/marketplace?query=${encodeURIComponent(t)}`,
    andertons: (t) => `https://www.andertons.co.uk/search.php?search_query=${encodeURIComponent(t)}`,
    musicstore: (t) => `https://www.musicstore.com/en_OE/EUR/search?SearchText=${encodeURIComponent(t)}`,
    zzounds: (t) => `https://www.zzounds.com/prodsearch?form=search&q=${encodeURIComponent(t).replace(/%20/g, '+')}`
  };
  const s = {};
  const isMacOnly = !!product.stores.macappstore;
  const excluded = product.excludeStores || [];
  allStoreKeys.forEach(key => {
    if (excluded.includes(key)) return;
    if (key === 'reverb') {
      // Reverb es un marketplace (nuevo y usado): siempre busqueda, nunca ficha /p/<slug>
      if (!isMacOnly) s[key] = searchUrls.reverb(shortTitle(product.title));
      return;
    }
    if (key === 'amazon' && product.category === 'plugins') return;
    if (key === 'pluginboutique' && product.category !== 'plugins' && product.category !== 'daw') return;
    const specificUrl = product.stores[key];
    if (specificUrl) {
      if (key === 'gear4music' && specificUrl === 'https://www.gear4music.com/search') {
        s[key] = `https://www.gear4music.com/search?q=${encodeURIComponent(shortTitle(product.title))}`;
      } else if (key === 'amazon' && (specificUrl.startsWith('https://www.amazon.com/dp/') || specificUrl.startsWith('https://www.amazon.co.uk/dp/') || specificUrl.match(/\/dp\/[A-Z0-9]+/))) {
        s[key] = (product.amazonNotag || specificUrl.includes('tag=topmusicg-20')) ? specificUrl : specificUrl + (specificUrl.includes('?') ? '&' : '?') + 'tag=topmusicg-20';
      } else {
        s[key] = specificUrl;
      }
    } else if (!isMacOnly && searchUrls[key]) {
      s[key] = searchUrls[key](shortTitle(product.title));
    }
  });
  if (s.reverb && !s.reverb.startsWith('https://www.awin1.com/cread.php?awinmid=67144')) {
    s.reverb = `https://www.awin1.com/cread.php?awinmid=67144&awinaffid=2891111&ued=${encodeURIComponent(s.reverb)}`;
  }
  if (s.musicstore && !s.musicstore.startsWith('https://www.awin1.com/cread.php?awinmid=63816')) {
    s.musicstore = `https://www.awin1.com/cread.php?awinmid=63816&awinaffid=2891111&ued=${encodeURIComponent(s.musicstore)}`;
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
  return `$${Math.round(price)}`;
}

function capitalizeUnit(u) {
  return u ? u.charAt(0).toUpperCase() + u.slice(1) : u;
}

function getBadgeClass(key) {
  const map = { bestSeller: "bestSeller", legend: "legend", premium: "premium", topQuality: "topQuality", recommended: "recommended" };
  return map[key] || "bestSeller";
}

function reviewStats(pid) {
  const rv = reviews.filter(r => r.productId === pid);
  if (!rv.length) return null;
  const avg = Math.round((rv.reduce((s, r) => s + r.rating, 0) / rv.length) * 10) / 10;
  return { ratingValue: avg, reviewCount: rv.length, reviews: rv };
}

function productRatingLine(p) {
  const st = reviewStats(p.id);
  const isEs = currentLang === 'es';
  const word = st ? (isEs ? (st.reviewCount === 1 ? 'reseña' : 'reseñas') : (st.reviewCount === 1 ? 'review' : 'reviews')) : '';
  const ratingHtml = st ? `<span class="guide-product-card-rating">${reviewStars(st.ratingValue)} <strong class="guide-product-card-rating-num">${st.ratingValue.toFixed(1)}</strong> <span class="guide-product-card-rating-count">(${st.reviewCount} ${word})</span></span>` : '<span class="guide-product-card-rating"></span>';
  return `<div class="guide-product-card-rating-row">${ratingHtml}</div>`;
}

function renderProductCard(id) {
  const p = products.find(x => x.id === id);
  if (!p) return "";
  const title = currentLang === 'es' && p.title_es ? p.title_es : p.title;
  const desc = currentLang === 'es' && p.desc_es ? p.desc_es : p.desc;
  const stores = (window.tmgStoreButtons && tmgStoreButtons(p)) || Object.entries(getResolvedStores(p)).map(([key, url]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer sponsored" class="chip-store" style="background:${storeColors[key] || '#555'}"><span class="icon">${storeIcons[key] || ''}</span> ${storeNames[key] || key}</a>`
  ).join("");
  const prodImgUrl = p.img && p.img.startsWith('http') ? p.img : 'https://topmusiciangear.com/' + (p.img || 'img/og-image.svg');
  return `
    <div class="guide-product-card">
      <div class="guide-product-card-img"><img src="${prodImgUrl}" alt="${title}" loading="lazy" class="lb-img" style="cursor:zoom-in"><button type="button" class="guide-product-card-share" aria-label="Share" title="Share" onclick="event.stopPropagation();shareProduct(this)"><svg data-fa="share-nodes" class="icon fa-solid fa-share-nodes" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor"><path d="M352 224c53 0 96-43 96-96s-43-96-96-96s-96 43-96 96c0 4 .2 8 .7 11.9l-94.1 47C145.4 170.2 121.9 160 96 160c-53 0-96 43-96 96s43 96 96 96c25.9 0 49.4-10.2 66.6-26.9l94.1 47c-.5 3.9-.7 7.8-.7 11.9c0 53 43 96 96 96s96-43 96-96s-43-96-96-96c-25.9 0-49.4 10.2-66.6 26.9l-94.1-47c.5-3.9 .7-7.8 .7-11.9s-.2-8-.7-11.9l94.1-47C302.6 213.8 326.1 224 352 224z"/></svg></button></div>
      <div class="guide-product-card-body">
        <div class="guide-product-card-title-row">
          <div class="guide-product-card-title">${title}</div>
          ${productRatingLine(p)}
        </div>
        <div class="guide-product-card-desc-wrap"><div class="guide-product-card-desc">${desc}</div></div>
        <div class="guide-product-card-stores">${stores}</div>
      </div>
    </div>
  `;
}

function findProductGuides(productId) {
  const isEs = currentLang === 'es';
  const out = [];
  const seen = {};
  function pushGuide(g) {
    if (seen[g.id]) return;
    seen[g.id] = true;
    const url = '/guides/' + g.id + (isEs ? '_es' : '') + '.html';
    const name = isEs && g.title_es ? g.title_es : (g.title || g.id);
    out.push({ id: g.id, url: url, name: name });
  }
  function normName(s) {
    return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  // Build name -> id map for product lookup
  const nameToId = {};
  (products || []).forEach(function(p) {
    const names = [];
    if (p.title) names.push(p.title);
    if (p.title_es) names.push(p.title_es);
    names.forEach(function(n) {
      const k = normName(n);
      if (k && !nameToId[k]) nameToId[k] = p.id;
    });
  });
  (guides || []).forEach(function(g) {
    const ids = new Set();
    if (g.featuredProducts) g.featuredProducts.forEach(function(id){ ids.add(id); });
    if (g.products) g.products.forEach(function(id){ ids.add(id); });
    if (g.sections) g.sections.forEach(function(s) { if (s.products) s.products.forEach(function(id){ ids.add(id); }); });
    // verdictProsCons names
    if (g.verdictProsCons) {
      g.verdictProsCons.forEach(function(v) {
        const name = isEs && v.name_es ? v.name_es : v.name;
        if (name) {
          const pid = nameToId[normName(name)];
          if (pid) ids.add(pid);
        }
      });
    }
    // productTable columns
    if (g.productTable && g.productTable.columns) {
      g.productTable.columns.forEach(function(col) {
        const name = isEs && col.title_es ? col.title_es : col.title;
        if (name) {
          const pid = nameToId[normName(name)];
          if (pid) ids.add(pid);
        }
      });
    }
    if (ids.has(productId)) {
      pushGuide(g);
    }
  });
  return out;
}

function productGuidesHtml(productId) {
  const guides = findProductGuides(productId);
  if (!guides.length) return '';
  const isEs = currentLang === 'es';
  const label = isEs ? 'Ver guía:' : 'Find in guide:';
  const chips = guides.map(function(g) {
    return '<a class="chip-search-guide" href="' + g.url + '">' + g.name + '</a>';
  }).join('');
  return '<div class="guide-product-card-guides"><span class="gp-guides-label">' + label + '</span> ' + chips + '</div>';
}

function fmtReviewDate(iso, es) {
  var d = new Date(String(iso).replace(/-/g, '/') + ' 00:00:00');
  if (isNaN(d)) return String(iso);
  var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var esmo = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var mo = es ? esmo : en;
  return es ? (d.getDate() + ' ' + mo[d.getMonth()] + ' ' + d.getFullYear()) : (mo[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear());
}

function reviewStars(n) {
  var filled = Math.round(n);
  if (filled > 5) filled = 5;
  if (filled < 0) filled = 0;
  var s = "";
  for (var i = 0; i < filled; i++) s += '<span class="guide-star">★</span>';
  for (var j = 0; j < 5 - filled; j++) s += '<span class="guide-star-empty">★</span>';
  return s;
}

function userReviewsHtml(guide) {
  var isEs = currentLang === 'es';
  var pids = [...new Set(guide.sections.flatMap(s => s.products))];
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
  var items = rv.slice(0, limit).map(function(r) {
    var txt = isEs ? (r.text_es || r.text) : (r.text_en || r.text);
    return '<div class="guide-review-item">' +
      '<div class="guide-review-item-head"><span class="guide-review-author">' + (isEs && r.author.toLowerCase() === 'anonymous' ? 'Anónimo' : r.author) + '</span><span class="guide-review-product">' + r.productName + '</span><span class="guide-review-date">' + fmtReviewDate(r.date, isEs) + '</span></div>' +
      '<div class="guide-review-stars">' + reviewStars(r.rating) + ' <span class="guide-review-stars-num">' + r.rating.toFixed(1) + '</span></div>' +
      '<p class="guide-review-text">' + txt + '</p>' +
    '</div>';
  }).join('');
  var hiddenItems = hiddenExtra.map(function(r) {
    var txt = isEs ? (r.text_es || r.text) : (r.text_en || r.text);
    return '<div class="guide-review-item" style="display:none" data-extra>' +
      '<div class="guide-review-item-head"><span class="guide-review-author">' + (isEs && r.author.toLowerCase() === 'anonymous' ? 'Anónimo' : r.author) + '</span><span class="guide-review-product">' + r.productName + '</span><span class="guide-review-date">' + fmtReviewDate(r.date, isEs) + '</span></div>' +
      '<div class="guide-review-stars">' + reviewStars(r.rating) + ' <span class="guide-review-stars-num">' + r.rating.toFixed(1) + '</span></div>' +
      '<p class="guide-review-text">' + txt + '</p>' +
    '</div>';
  }).join('');
  var moreBtn = hiddenExtra.length ? '<button type="button" class="guide-reviews-more" onclick="var l=this.parentElement.querySelectorAll(\'.guide-review-item[data-extra]\');l.forEach(function(e){e.style.display=\'block\'});this.style.display=\'none\'">' + (isEs ? ('Ver ' + hiddenExtra.length + ' más reseñas') : ('See ' + hiddenExtra.length + ' more reviews')) + '</button>' : '';
  return '<div class="guide-reviews" id="reviews">' + head +
    '<div class="guide-reviews-list">' + items + hiddenItems + moreBtn + '</div>' +
  '</div>';
}

var REVIEW_FORM_ENDPOINT = "https://formspree.io/f/mvkppzvz";
var RECAPTCHA_SITE_KEY = "6Lf083QtAAAAACTzrVpmKX5_syRkkw_U1Za8K6C2";
var rmRating = 0;
var _recaptchaPromise = null;

function loadRecaptcha() {
  if (window.grecaptcha && window.grecaptcha.execute) return Promise.resolve();
  if (_recaptchaPromise) return _recaptchaPromise;
  _recaptchaPromise = new Promise(function(resolve) {
    var s = document.createElement("script");
    s.src = "https://www.google.com/recaptcha/api.js?render=" + RECAPTCHA_SITE_KEY;
    s.async = true;
    s.onload = function() {
      var tries = 0;
      var waitExecute = function() {
        if (window.grecaptcha && window.grecaptcha.execute) return resolve();
        if (++tries > 100) return resolve();
        setTimeout(waitExecute, 50);
      };
      waitExecute();
    };
    s.onerror = function() { resolve(); };
    document.head.appendChild(s);
  });
  return _recaptchaPromise;
}

function closeReviewModal() {
  var m = document.getElementById("reviewModal");
  if (m) m.remove();
}

function openReviewModal(presetPid) {
  var existing = document.getElementById("reviewModal");
  if (existing) existing.remove();
  var isEs = currentLang === 'es';
  var guide = currentGuideId ? guides.find(function(g) { return g.id === currentGuideId; }) : null;
  var prods = guide ? [...new Set(guide.sections.flatMap(s => s.products))].map(function(pid) { return products.find(function(pr) { return pr.id === pid; }); }).filter(Boolean) : [];
  var selectOpts = prods.length ? '<select id="rmProduct" class="review-modal-select">' + prods.map(function(p) { return '<option value="' + p.id + '"' + (presetPid === p.id ? ' selected' : '') + '>' + (isEs && p.title_es ? p.title_es : p.title) + '</option>'; }).join('') + '</select>' : '';
  var html = '<div class="review-modal">' +
    '<button class="review-modal-close" aria-label="' + (isEs ? 'Cerrar' : 'Close') + '" onclick="closeReviewModal()">&times;</button>' +
    '<h3>' + (isEs ? 'Deja una reseña' : 'Leave a Review') + '</h3>' +
    '<p class="review-modal-prod">' + (isEs ? '¿A qué producto te refieres?' : 'Which product are you reviewing?') + '</p>' +
    (selectOpts ? selectOpts : '') +
    '<label>' + (isEs ? 'Tu nombre' : 'Your name') + '</label><input type="text" id="rmName" placeholder="' + (isEs ? 'p. ej. Juan' : 'e.g. John') + '">' +
    '<label>' + (isEs ? 'Calificación' : 'Rating') + '</label><div class="star-picker" id="rmStars"></div>' +
    '<label>' + (isEs ? 'Tu reseña' : 'Your review') + '</label><textarea id="rmText" placeholder="' + (isEs ? '¿Cómo fue tu experiencia con este producto?' : 'How was your experience with this product?') + '"></textarea>' +
    '<label>' + (isEs ? 'Email (opcional)' : 'Email (optional)') + '</label><input type="email" id="rmEmail" placeholder="' + (isEs ? 'Solo para moderación, nunca se comparte' : 'Only used for moderation, never shared') + '">' +
    '<div class="review-modal-actions">' +
      '<button class="review-modal-btn btn-cancel" onclick="closeReviewModal()">' + (isEs ? 'Cancelar' : 'Cancel') + '</button>' +
      '<button class="review-modal-btn btn-submit" id="rmSubmit" disabled>' + (isEs ? 'Enviar reseña' : 'Submit review') + '</button>' +
    '</div>' +
    '<p class="review-modal-note">' + (isEs ? 'Tu reseña se publicará tras moderación.' : 'Your review will be published after moderation.') + '</p>' +
  '</div>';
  var m = document.createElement("div");
  m.id = "reviewModal";
  m.className = "review-modal-overlay";
  m.style.cssText = "display:flex;position:fixed;inset:0;z-index:9999;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.8);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)";
  m.innerHTML = html;
  m.addEventListener("click", function(e) { if (e.target === e.currentTarget) closeReviewModal(); });
  document.body.appendChild(m);
  rmRating = 0;
  var picker = document.getElementById("rmStars");
  function paintStars(n) {
    Array.prototype.forEach.call(picker.children, function(c, ci) { c.classList.toggle("active", ci < n); c.classList.remove("hover"); });
  }
  for (var i = 1; i <= 5; i++) {
    (function(n) {
      var s = document.createElement("span");
      s.textContent = "★";
      s.addEventListener("mouseover", function() {
        Array.prototype.forEach.call(picker.children, function(c, ci) { c.classList.toggle("hover", ci < n); c.classList.remove("active"); });
      });
      s.addEventListener("mouseout", function() { paintStars(rmRating); });
      s.addEventListener("click", function() {
        rmRating = n;
        paintStars(n);
        document.getElementById("rmSubmit").disabled = false;
      });
      picker.appendChild(s);
    })(i);
  }
  picker.addEventListener("mouseleave", function() { paintStars(rmRating); });
  document.getElementById("rmSubmit").addEventListener("click", submitReview);
}

function submitReview() {
  var name = (document.getElementById("rmName").value || "Anonymous").trim();
  var text = document.getElementById("rmText").value.trim();
  if (!text) return;
  var rating = rmRating || 5;
  var email = (document.getElementById("rmEmail").value || "").trim();
  var prodEl = document.getElementById("rmProduct");
  var productId = prodEl ? parseInt(prodEl.value, 10) : null;
  var productName = prodEl ? prodEl.options[prodEl.selectedIndex].text : "";
  var btn = document.getElementById("rmSubmit");
  var isEs = currentLang === 'es';
  btn.disabled = true;
  btn.textContent = isEs ? "Enviando..." : "Sending...";
  var send = function(token) {
    var payload = { _gotcha: "", _subject: (isEs ? "Nueva reseña - TopMusicianGear" : "New review - TopMusicianGear"), name: name, email: email, rating: rating, text: text, productId: productId, productName: productName, guideId: currentGuideId, page: window.location.href };
    if (token) payload["g-recaptcha-response"] = token;
    console.log("[review] token:", token ? "OK (" + token.slice(0, 24) + "...)" : "MISSING");
    console.log("[review] payload keys:", Object.keys(payload).join(","));
    fetch(REVIEW_FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function(r) {
      return r.text().then(function(txt) {
        console.log("[review] response status:", r.status, "body:", txt);
        if (!r.ok) throw new Error("request failed: " + txt);
        return txt;
      });
    }).then(function() {
      var m = document.getElementById("reviewModal");
      if (m) {
        m.querySelector(".review-modal").innerHTML = '<div style="text-align:center;padding:20px 8px"><h3>' + (isEs ? '¡Gracias!' : 'Thank you!') + '</h3><p style="margin:10px 0 0;font-size:14px;color:var(--text-secondary);line-height:1.6">' + (isEs ? 'Tu reseña se revisará y se publicará pronto tras moderación.' : 'Your review will be reviewed and published soon after moderation.') + '</p></div>';
      }
      setTimeout(closeReviewModal, 2200);
    }).catch(function() {
      btn.disabled = false;
      btn.textContent = isEs ? "Enviar reseña" : "Submit review";
      var m2 = document.getElementById("reviewModal");
      if (m2) {
        var n = m2.querySelector(".review-modal-note");
        if (n) n.textContent = isEs ? "No se pudo enviar. Inténtalo de nuevo o escríbenos a hello@topmusiciangear.com." : "Could not send. Please try again or email us at hello@topmusiciangear.com.";
      }
    });
  };
  if (RECAPTCHA_SITE_KEY && RECAPTCHA_SITE_KEY.indexOf("REPLACE_WITH") !== 0) {
    loadRecaptcha().then(function() {
      var attempt = function(remaining) {
        if (typeof grecaptcha !== "undefined" && grecaptcha.execute) {
          grecaptcha.ready(function() {
            grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "submit" }).then(send).catch(function() {
              if (remaining > 0) setTimeout(function() { attempt(remaining - 1); }, 400);
              else send(null);
            });
          });
        } else {
          if (remaining > 0) setTimeout(function() { attempt(remaining - 1); }, 400);
          else send(null);
        }
      };
      attempt(2);
    });
  } else {
    send(null);
  }
}

function getCardIntro(g) {
  const raw = (currentLang === 'es' && g.intro_es ? g.intro_es : g.intro) || g.desc || g.desc_es || '';
  let text = raw.replace(/<table[\s\S]*?<\/table>/g, ' ');
  text = text.replace(/<[^>]*>/g, ' ');
  text = text.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  text = text.replace(/\s+/g, ' ').trim();
  if (text.length > 140) text = text.substring(0, 140) + '…';
  return text;
}

function renderGuideGrid(fanFrom) {
  currentGuideId = null;
  const grid = document.getElementById("guideGrid");
  if (!grid) return;
  grid.style.display = "";
  const containerEl = document.getElementById("guideContainer");
  if (containerEl) containerEl.classList.remove("guide-detail-open");
  const guidesSection = document.querySelector(".guides-section");
  if (guidesSection) guidesSection.classList.remove("guide-detail-active");
  const guideCats = document.getElementById("guideCats");
  if (guideCats) guideCats.style.display = "";
  const sortBar = document.querySelector(".sort-bar");
  if (sortBar) sortBar.style.display = "";
  const sectionHeader = document.querySelector("#guides .section-header");
  if (sectionHeader) sectionHeader.style.display = "";
  const heroSection = document.querySelector(".hero");
  if (heroSection) heroSection.style.display = "";
  const statsBar = document.querySelector(".stats-bar");
  if (statsBar) statsBar.style.display = "";
  const heroTelegram = document.querySelector(".hero-telegram-wrapper");
  if (heroTelegram) heroTelegram.style.display = "";
  const mySetup = document.querySelector(".my-setup");
  if (mySetup) mySetup.style.display = "";
  const aboutSection = document.querySelector("#about");
  if (aboutSection) aboutSection.style.display = "";
  const videoSection = document.querySelector(".stores-video");
  if (videoSection) videoSection.style.display = "";
  const videoCaption = document.querySelector(".stores-video + p");
  if (videoCaption) videoCaption.style.display = "";
  const storesSection = document.querySelector(".stores-section");
  if (storesSection) storesSection.style.display = "";
  
  const filtered = getFilteredGuides();
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="no-results"><h3><svg data-fa="music" class="icon fa-solid fa-music" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M499.1 6.3c8.1 6 12.9 15.6 12.9 25.7v72V368c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V147L192 223.8V432c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V200 128c0-14.1 9.3-26.6 22.8-30.7l320-96c9.7-2.9 20.2-1.1 28.3 5z"/></svg> ${t("noGuides")}</h3><p>${t("noGuidesDesc")}</p></div>`;
    const hideWrap = document.getElementById("guideMoreWrap");
    if (hideWrap) hideWrap.style.display = "none";
    const hideBtn = document.getElementById("backToGuidesBtn");
    if (hideBtn) hideBtn.style.display = "none";
    return;
  }
  
  const visible = filtered.slice(0, guideVisibleCount);
  let html = "";
  visible.forEach((g, i) => {
    try {
      const catName = getCatName(safeGuide(g, 'category', ''));
      const introText = getCardIntro(g);
      const title = safeGuide(g, currentLang === 'es' ? 'title_es' : 'title', safeGuide(g, 'title', 'Untitled'));
      const image = safeGuide(g, 'image', '');
      const alt = safeGuide(g, currentLang === 'es' ? 'title_es' : 'title', safeGuide(g, 'title', 'Untitled'));
      const reading = readingTime(g, currentLang);
      const id = safeGuide(g, 'id', '');
      const catNameSafe = getCatName(safeGuide(g, 'category', ''));
      
      const fanIn = typeof fanFrom === 'number' && i >= fanFrom;
      const fanStyle = fanIn ? '--fan-i:' + (i - fanFrom) : '';
      const fanClass = fanIn ? ' fan-in' : '';
      
      html += `
      <div class="guide-card-wrap${fanClass}" style="${fanStyle}">
        <a href="/guides/${id}${currentLang === 'es' ? '_es' : ''}.html" class="guide-card" data-guide="${id}" onclick="event.preventDefault(); var id=this.dataset.guide; window.location.href='/guides/' + id + (currentLang==='es'?'_es':'') + '.html';">
          <div class="guide-card-img">
            <img src="${(safeGuide(g, 'image', '') || '').replace(/w=600&h=400&fit=crop/, 'w=400&fit=crop')}" alt="${alt}" loading="lazy">
            <span class="guide-card-cat">${catNameSafe}</span>
            <button type="button" class="guide-card-share" aria-label="Share" title="Share" onclick="event.preventDefault(); event.stopPropagation(); shareProduct(this, 'https://topmusiciangear.com/guides/${id}${currentLang === 'es' ? '_es' : ''}.html')"><svg data-fa="share-nodes" class="icon fa-solid fa-share-nodes" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor"><path d="M352 224c53 0 96-43 96-96s-43-96-96-96s-96 43-96 96c0 4 .2 8 .7 11.9l-94.1 47C145.4 170.2 121.9 160 96 160c-53 0-96 43-96 96s43 96 96 96c25.9 0 49.4-10.2 66.6-26.9l94.1 47c-.5 3.9-.7 7.8-.7 11.9c0 53 43 96 96 96s96-43 96-96s-43-96-96-96c-25.9 0-49.4 10.2-66.6 26.9l-94.1-47c.5-3.9-.7-7.8-.7 11.9s-.2-8-.7-11.9l94.1-47C302.6 213.8 326.1 224 352 224z"/></svg></button>
          </div>
          <div class="guide-card-body">
            <h3 class="guide-card-title">${title}</h3>
            <p class="guide-card-intro">${introText}</p>
            <div class="guide-card-footer">
              <span class="guide-card-meta"><svg data-fa="clock" class="icon fa-regular fa-clock" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M464 256A208 208 0 1 1 48 256a208 208 0 1 1 416 0zM0 256a256 256 0 1 0 512 0A256 256 0 1 0 0 256zM232 120V256c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2V120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"/></svg> ${readingTime(g, currentLang)} ${t("minRead")}</span>
              <span class="guide-card-btn">${t("readGuide")}</span>
            </div>
          </div>
        </a>
      </div>
    `;
    } catch (e) {
      console.warn('Failed to render guide card:', safeGuide(g, 'id', 'UNKNOWN'), e);
    }
  });
  
  grid.innerHTML = html;
  
  if (filtered.length > guideVisibleCount) {
    const moreWrap = document.getElementById("guideMoreWrap");
    if (moreWrap) {
      moreWrap.style.display = "";
      moreWrap.innerHTML = `<button type="button" class="guide-more-btn" onclick="loadMoreGuides()">${t("showMore")}</button>`;
    }
  } else {
    const moreWrap = document.getElementById("guideMoreWrap");
    if (moreWrap) moreWrap.style.display = "none";
  }
  const btn = document.getElementById("backToGuidesBtn");
  if (btn) {
    btn.style.display = (currentCategory === "all" && filtered.length <= guideVisibleCount) ? "" : "none";
  }
}
function loadMoreGuides() {
  const from = guideVisibleCount;
  guideVisibleCount += guidePageSize;
  renderGuideGrid(from);
}

function getGuideFaqs(guide) {
  if (guide.faq) return guide.faq;
  if (guide.featuredSnippet && guide.featuredSnippet.faq_q1_en) {
    return [1,2,3,4,5].map(function(i) {
      return {
        q: guide.featuredSnippet['faq_q' + i + '_en'],
        q_es: guide.featuredSnippet['faq_q' + i + '_es'],
        a: guide.featuredSnippet['faq_a' + i + '_en'],
        a_es: guide.featuredSnippet['faq_a' + i + '_es']
      };
    }).filter(function(f) { return f.q; });
  }
  return faqBase[guide.category] || faqBase.interfaces;
}

function injectFaqSchema(id) {
  const guide = guides.find(g => g.id === id);
  if (!guide || !guide.featuredSnippet) return;
  const fs = guide.featuredSnippet;
  const oldScript = document.getElementById("faq-schema");
  if (oldScript) oldScript.remove();
  const isEs = currentLang === 'es';
  const q1 = isEs && fs.faq_q1_es ? fs.faq_q1_es : fs.faq_q1_en;
  const a1 = isEs && fs.faq_a1_es ? fs.faq_a1_es : fs.faq_a1_en;
  const q2 = isEs && fs.faq_q2_es ? fs.faq_q2_es : fs.faq_q2_en;
  const a2 = isEs && fs.faq_a2_es ? fs.faq_a2_es : fs.faq_a2_en;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": q1, "acceptedAnswer": { "@type": "Answer", "text": a1 } },
      { "@type": "Question", "name": q2, "acceptedAnswer": { "@type": "Answer", "text": a2 } }
    ]
  };
  const script = document.createElement("script");
  script.id = "faq-schema";
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

function boldFirstSentence(html) {
  var t = html.trim();
  if (/^(<p>\s*)?<strong/i.test(t)) return html;
  var prefix = '', suffix = '';
  var pOpen = t.match(/^(<p[^>]*>)/i);
  if (pOpen) {
    prefix = pOpen[1];
    t = t.slice(pOpen[1].length);
    var pClose = t.match(/(<\/p>)$/i);
    if (pClose) { suffix = pClose[1]; t = t.slice(0, -pClose[1].length); }
  }
  t = t.replace(/^([^\.]+\.(\s|$)?)/, '<strong>$1</strong>');
  return prefix + t + suffix;
}

function renderGuideDetail(id) {
  currentGuideId = id;
  var grid = document.getElementById("guideGrid");
  if (!grid) { translatePage(); return; }
  window.location.href = '/guides/' + id + (currentLang === 'es' ? '_es' : '') + '.html';
}

function renderVerdictGrid(guide, lang) {
  var isEs = lang === 'es';
  return '<div class="guide-verdict-grid">' + guide.verdictProsCons.map(function(p) {
    var name = isEs && p.name_es ? p.name_es : p.name;
    var pros = isEs && p.pros_es ? p.pros_es : p.pros;
    var cons = isEs && p.cons_es ? p.cons_es : p.cons;
    return '<div class="verdict-col"><div class="verdict-product-name">' + name + '</div><div class="verdict-list-group"><span class="verdict-list-label pros">' + (isEs ? 'Pros' : 'Pros') + '</span><ul class="verdict-pros-list">' + pros.map(function(i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div><div class="verdict-list-group"><span class="verdict-list-label cons">' + (isEs ? 'Contras' : 'Cons') + '</span><ul class="verdict-cons-list">' + cons.map(function(i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div></div>';
  }).join('') + '</div>';
}

function renderAudioMini() {
  const audioHtml = '<div class="audio-mini-inner"><span class="audio-mini-player"><audio controls preload="none"><source src="https://topmusiciangear.com/audio/solo-tres.mp3" type="audio/mpeg"></audio></span><span class="audio-eq"><i></i><i></i><i></i><i></i></span><span class="audio-mini-label"><span class="audio-mini-marquee"><span class="audio-mini-marquee-item">' + t("audioLabel") + '</span><span class="audio-mini-marquee-item" aria-hidden="true">' + t("audioLabel") + '</span></span></span></div>';
  ['audioMini', 'audioMiniMobile'].forEach(function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.querySelector('.audio-mini-inner')) el.innerHTML = audioHtml;
    el.querySelectorAll('audio').forEach(function(audio) {
      if (audio.dataset.tmgAudioBound) return;
      audio.dataset.tmgAudioBound = '1';
      audio.addEventListener('play', function() {
        var inner = audio.closest('.audio-mini-inner');
        if (inner) inner.classList.add('playing');
      });
      audio.addEventListener('pause', function() {
        var inner = audio.closest('.audio-mini-inner');
        if (inner) inner.classList.remove('playing');
      });
      audio.addEventListener('ended', function() {
        var inner = audio.closest('.audio-mini-inner');
        if (inner) inner.classList.remove('playing');
      });
    });
  });
}

function updateAudioLabel() {
  var txt = t("audioLabel");
  var en = (translations && translations.en && translations.en.audioLabel) || txt;
  var es = (translations && translations.es && translations.es.audioLabel) || txt;
  document.querySelectorAll('.audio-mini-label').forEach(el => {
    var items = el.querySelectorAll('.audio-mini-marquee-item');
    if (!items.length) { el.textContent = txt; return; }
    items.forEach(function(it) {
      var e1 = it.querySelector('.lang-show-en');
      var s1 = it.querySelector('.lang-show-es');
      if (e1) { e1.textContent = en; if (s1) s1.textContent = es; }
      else { it.textContent = txt; }
    });
  });
}

function getAmazonDomain() {
  try {
    var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    var uk = ['london','dublin','belfast','edinburgh','eire','bst','gmt','gb','guernsey','jersey','man'];
    for (var i = 0; i < uk.length; i++) { if (tz.indexOf(uk[i]) !== -1) return 'co.uk'; }
  } catch(e) {}
  try {
    var lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (lang === 'en-gb') return 'co.uk';
  } catch(e) {}
  try {
    var langs = navigator.languages || [];
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].toLowerCase() === 'en-gb') return 'co.uk';
    }
  } catch(e) {}
  return 'com';
}
function renderMySetup() {
  const container = document.getElementById("setupGrid");
  if (!container) return;
  var dom = getAmazonDomain();
  const gear = [
    { icon: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="5" width="22" height="14" rx="2"/><rect x="4" y="9" width="3" height="6" rx="0.8" fill="currentColor" opacity="0.6"/><circle cx="14" cy="12" r="3"/><circle cx="14" cy="12" r="1.2" fill="currentColor"/><rect x="19" y="10" width="1.5" height="4" rx="0.5" fill="currentColor" opacity="0.6"/></svg>', title: "Universal Audio Apollo Twin X", descKey: "setupItem1Desc", asin: "B07Y46QFLQ" },
    { icon: '<svg data-fa="headphones" class="icon fa-solid fa-headphones" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M256 80C149.9 80 62.4 159.4 49.6 262c9.4-3.8 19.6-6 30.4-6c26.5 0 48 21.5 48 48V432c0 26.5-21.5 48-48 48c-44.2 0-80-35.8-80-80V384 336 288C0 146.6 114.6 32 256 32s256 114.6 256 256v48 48 16c0 44.2-35.8 80-80 80c-26.5 0-48-21.5-48-48V304c0-26.5 21.5-48 48-48c10.8 0 21 2.1 30.4 6C449.6 159.4 362.1 80 256 80z"/></svg>', title: "Beyerdynamic DT 770 Pro", descKey: "setupItem2Desc", asin: "B0016MNAAI" },
    { icon: '<svg data-fa="microphone" class="icon fa-solid fa-microphone" viewBox="0 0 384 512" width="1em" height="1em" fill="currentColor"><path d="M192 0C139 0 96 43 96 96V256c0 53 43 96 96 96s96-43 96-96V96c0-53-43-96-96-96zM64 216c0-13.3-10.7-24-24-24s-24 10.7-24 24v40c0 89.1 66.2 162.7 152 174.4V464H120c-13.3 0-24 10.7-24 24s10.7 24 24 24h72 72c13.3 0 24-10.7 24-24s-10.7-24-24-24H216V430.4c85.8-11.7 152-85.3 152-174.4V216c0-13.3-10.7-24-24-24s-24 10.7-24 24v40c0 70.7-57.3 128-128 128s-128-57.3-128-128V216z"/></svg>', title: "Rode NT1 5th Gen", descKey: "setupItem3Desc", asin: "B0BQH4KNBR" },
    { icon: '<svg data-fa="keyboard" class="icon fa-solid fa-keyboard" viewBox="0 0 576 512" width="1em" height="1em" fill="currentColor"><path d="M64 64C28.7 64 0 92.7 0 128V384c0 35.3 28.7 64 64 64H512c35.3 0 64-28.7 64-64V128c0-35.3-28.7-64-64-64H64zm16 64h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V144c0-8.8 7.2-16 16-16zM64 240c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V240zm16 80h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V336c0-8.8 7.2-16 16-16zm80-176c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H176c-8.8 0-16-7.2-16-16V144zm16 80h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H176c-8.8 0-16-7.2-16-16V240c0-8.8 7.2-16 16-16zM160 336c0-8.8 7.2-16 16-16H400c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H176c-8.8 0-16-7.2-16-16V336zM272 128h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H272c-8.8 0-16-7.2-16-16V144c0-8.8 7.2-16 16-16zM256 240c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H272c-8.8 0-16-7.2-16-16V240zM368 128h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H368c-8.8 0-16-7.2-16-16V144c0-8.8 7.2-16 16-16zM352 240c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H368c-8.8 0-16-7.2-16-16V240zM464 128h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H464c-8.8 0-16-7.2-16-16V144c0-8.8 7.2-16 16-16zM448 240c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H464c-8.8 0-16-7.2-16-16V240zm16 80h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H464c-8.8 0-16-7.2-16-16V336c0-8.8 7.2-16 16-16z"/></svg>', title: "Arturia KeyLab Essential 61 MkIII", descKey: "setupItem4Desc", asin: "B0C4G6PCQ1" },
    { icon: '<svg data-fa="volume-high" class="icon fa-solid fa-volume-high" viewBox="0 0 640 512" width="1em" height="1em" fill="currentColor"><path d="M533.6 32.5C598.5 85.2 640 165.8 640 256s-41.5 170.7-106.4 223.5c-10.3 8.4-25.4 6.8-33.8-3.5s-6.8-25.4 3.5-33.8C557.5 398.2 592 331.2 592 256s-34.5-142.2-88.7-186.3c-10.3-8.4-11.8-23.5-3.5-33.8s23.5-11.8 33.8-3.5zM473.1 107c43.2 35.2 70.9 88.9 70.9 149s-27.7 113.8-70.9 149c-10.3 8.4-25.4 6.8-33.8-3.5s-6.8-25.4 3.5-33.8C475.3 341.3 496 301.1 496 256s-20.7-85.3-53.2-111.8c-10.3-8.4-11.8-23.5-3.5-33.8s23.5-11.8 33.8-3.5zm-60.5 74.5C434.1 199.1 448 225.9 448 256s-13.9 56.9-35.4 74.5c-10.3 8.4-25.4 6.8-33.8-3.5s-6.8-25.4 3.5-33.8C393.1 284.4 400 271 400 256s-6.9-28.4-17.7-37.3c-10.3-8.4-11.8-23.5-3.5-33.8s23.5-11.8 33.8-3.5zM301.1 34.8C312.6 40 320 51.4 320 64V448c0 12.6-7.4 24-18.9 29.2s-25 3.1-34.4-5.3L131.8 352H64c-35.3 0-64-28.7-64-64V224c0-35.3 28.7-64 64-64h67.8L266.7 40.1c9.4-8.4 22.9-10.4 34.4-5.3z"/></svg>', title: "Yamaha HS8", descKey: "setupItem5Desc", asin: "B00DCYMVB2" },
    { icon: '<svg data-fa="waveform" class="icon fa-solid fa-waveform" viewBox="0 0 640 512" width="1em" height="1em" fill="currentColor"><path d="M0 240c0-17.7 14.3-32 32-32s32 14.3 32 32v32c0 17.7-14.3 32-32 32s-32-14.3-32-32V240zm96-64c0-17.7 14.3-32 32-32s32 14.3 32 32V336c0 17.7-14.3 32-32 32s-32-14.3-32-32V176zm128-96c17.7 0 32 14.3 32 32V400c0 17.7-14.3 32-32 32s-32-14.3-32-32V112c0-17.7 14.3-32 32-32zm128 32c0-17.7 14.3-32 32-32s32 14.3 32 32V368c0 17.7-14.3 32-32 32s-32-14.3-32-32V112zm128 96c17.7 0 32 14.3 32 32v64c0 17.7-14.3 32-32 32s-32-14.3-32-32V240c0-17.7 14.3-32 32-32z"></path></svg>', title: "Ableton Live 12 Suite", descKey: "setupItem6Desc", asin: "B0CQXNY528", url: "https://www.amazon.com/Ableton-Live-Suite-Edition/dp/B0CQXNY528?th=1" }
  ];
  container.innerHTML = gear.map(g => `
    <a href="${g.url || 'https://www.amazon.' + dom + '/dp/' + g.asin + '?tag=topmusicg-20'}" target="_blank" rel="noopener noreferrer sponsored" class="setup-item" style="text-decoration:none;color:inherit">
      <span class="setup-item-icon">${g.icon}</span>
      <div class="setup-item-title">${g.title}</div>
      <div class="setup-item-desc">${t(g.descKey)}</div>
    </a>
  `).join("");
}

function renderAbout() {
  const container = document.getElementById("aboutContent");
  if (!container) return;
  container.innerHTML = `
    <div class="about-photo-col">
      <div class="about-photo-wrapper">
        <img src="https://topmusiciangear.com/img/me-600.webp" alt="Top Musician Gear — Founder" onerror="this.parentElement.innerHTML='<div style=\\'display:flex;align-items:center;justify-content:center;height:100%;font-size:64px;color:var(--accent);\\'>🎵</div>'">
      </div>
      <div class="about-photo-caption">${t("aboutCaption")}</div>
    </div>
    <div class="about-content">
      <h2>${t("aboutTitle")}<span>${t("aboutName")}</span></h2>
      <div class="about-subtitle">${t("aboutSub")}</div>
      <p>${t("aboutP1")}</p>
      <p>${t("aboutP2")}</p>
      <p>${t("aboutP3")}</p>
      <div class="about-credits">
        <span class="credit-badge"><svg data-fa="film" class="icon fa-solid fa-film" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M0 96C0 60.7 28.7 32 64 32H448c35.3 0 64 28.7 64 64V416c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V96zM48 368v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V368c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zm368-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V368c0-8.8-7.2-16-16-16H416zM48 240v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V240c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zm368-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V240c0-8.8-7.2-16-16-16H416zM48 112v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V112c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zM416 96c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V112c0-8.8-7.2-16-16-16H416zM160 128v64c0 17.7 14.3 32 32 32H320c17.7 0 32-14.3 32-32V128c0-17.7-14.3-32-32-32H192c-17.7 0-32 14.3-32 32zm32 160c-17.7 0-32 14.3-32 32v64c0 17.7 14.3 32 32 32H320c17.7 0 32-14.3 32-32V320c0-17.7-14.3-32-32-32H192z"/></svg> ${t("credit_jamesbond")}</span>
        <span class="credit-badge"><svg data-fa="globe" class="icon fa-solid fa-globe" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M352 256c0 22.2-1.2 43.6-3.3 64H163.3c-2.2-20.4-3.3-41.8-3.3-64s1.2-43.6 3.3-64H348.7c2.2 20.4 3.3 41.8 3.3 64zm28.8-64H503.9c5.3 20.5 8.1 41.9 8.1 64s-2.8 43.5-8.1 64H380.8c2.1-20.6 3.2-42 3.2-64s-1.1-43.4-3.2-64zm112.6-32H376.7c-10-63.9-29.8-117.4-55.3-151.6c78.3 20.7 142 77.5 171.9 151.6zm-149.1 0H167.7c6.1-36.4 15.5-68.6 27-94.7c10.5-23.6 22.2-40.7 33.5-51.5C239.4 3.2 248.7 0 256 0s16.6 3.2 27.8 13.8c11.3 10.8 23 27.9 33.5 51.5c11.6 26 20.9 58.2 27 94.7zm-209 0H18.6C48.6 85.9 112.2 29.1 190.6 8.4C165.1 42.6 145.3 96.1 135.3 160zM8.1 192H131.2c-2.1 20.6-3.2 42-3.2 64s1.1 43.4 3.2 64H8.1C2.8 299.5 0 278.1 0 256s2.8-43.5 8.1-64zM194.7 446.6c-11.6-26-20.9-58.2-27-94.6H344.3c-6.1 36.4-15.5 68.6-27 94.6c-10.5 23.6-22.2 40.7-33.5 51.5C272.6 508.8 263.3 512 256 512s-16.6-3.2-27.8-13.8c-11.3-10.8-23-27.9-33.5-51.5zM135.3 352c10 63.9 29.8 117.4 55.3 151.6C112.2 482.9 48.6 426.1 18.6 352H135.3zm358.1 0c-30 74.1-93.6 130.9-171.9 151.6c25.5-34.2 45.2-87.7 55.3-151.6H493.4z"/></svg> ${t("credit_festivals")}</span>
        <span class="credit-badge"><svg data-fa="landmark" class="icon fa-solid fa-landmark" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M240.1 4.2c9.8-5.6 21.9-5.6 31.8 0l171.8 98.1L448 104l0 .9 47.9 27.4c12.6 7.2 18.8 22 15.1 36s-16.4 23.8-30.9 23.8H32c-14.5 0-27.2-9.8-30.9-23.8s2.5-28.8 15.1-36L64 104.9V104l4.4-1.6L240.1 4.2zM64 224h64V416h40V224h64V416h48V224h64V416h40V224h64V420.3c.6 .3 1.2 .7 1.8 1.1l48 32c11.7 7.8 17 22.4 12.9 35.9S494.1 512 480 512H32c-14.1 0-26.5-9.2-30.6-22.7s1.1-28.1 12.9-35.9l48-32c.6-.4 1.2-.7 1.8-1.1V224z"/></svg> ${t("credit_abbeyroad")}</span>
        <span class="credit-badge"><svg data-fa="film" class="icon fa-solid fa-film" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M0 96C0 60.7 28.7 32 64 32H448c35.3 0 64 28.7 64 64V416c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V96zM48 368v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V368c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zm368-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V368c0-8.8-7.2-16-16-16H416zM48 240v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V240c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zm368-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V240c0-8.8-7.2-16-16-16H416zM48 112v32c0 8.8 7.2 16 16 16H96c8.8 0 16-7.2 16-16V112c0-8.8-7.2-16-16-16H64c-8.8 0-16 7.2-16 16zM416 96c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V112c0-8.8-7.2-16-16-16H416zM160 128v64c0 17.7 14.3 32 32 32H320c17.7 0 32-14.3 32-32V128c0-17.7-14.3-32-32-32H192c-17.7 0-32 14.3-32 32zm32 160c-17.7 0-32 14.3-32 32v64c0 17.7 14.3 32 32 32H320c17.7 0 32-14.3 32-32V320c0-17.7-14.3-32-32-32H192z"/></svg> ${t("credit_universal")}</span>
        <span class="credit-badge"><svg data-fa="microphone" class="icon fa-solid fa-microphone" viewBox="0 0 384 512" width="1em" height="1em" fill="currentColor"><path d="M192 0C139 0 96 43 96 96V256c0 53 43 96 96 96s96-43 96-96V96c0-53-43-96-96-96zM64 216c0-13.3-10.7-24-24-24s-24 10.7-24 24v40c0 89.1 66.2 162.7 152 174.4V464H120c-13.3 0-24 10.7-24 24s10.7 24 24 24h72 72c13.3 0 24-10.7 24-24s-10.7-24-24-24H216V430.4c85.8-11.7 152-85.3 152-174.4V216c0-13.3-10.7-24-24-24s-24 10.7-24 24v40c0 70.7-57.3 128-128 128s-128-57.3-128-128V216z"/></svg> ${t("credit_topaz")}</span>
        <span class="credit-badge"><svg data-fa="compact-disc" class="icon fa-solid fa-compact-disc" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256zm256 32a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm-96-32a96 96 0 1 0 192 0 96 96 0 1 0 -192 0zM96 240c0-35 17.5-71.1 45.2-98.8S205 96 240 96c8.8 0 16-7.2 16-16s-7.2-16-16-16c-45.4 0-89.2 22.3-121.5 54.5S64 194.6 64 240c0 8.8 7.2 16 16 16s16-7.2 16-16z"/></svg> ${t("credit_warner")}</span>
        <span class="credit-badge"><svg data-fa="star" class="icon fa-solid fa-star" viewBox="0 0 576 512" width="1em" height="1em" fill="currentColor"><path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z"/></svg> ${t("credit_columbia")}</span>
        <span class="credit-badge"><svg data-fa="flag-usa" class="icon fa-solid fa-flag-usa" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor"><path d="M32 0C49.7 0 64 14.3 64 32V48l69-17.2c38.1-9.5 78.3-5.1 113.5 12.5c46.3 23.2 100.8 23.2 147.1 0l9.6-4.8C423.8 28.1 448 43.1 448 66.1v36.1l-44.7 16.2c-42.8 15.6-90 13.9-131.6-4.6l-16.1-7.2c-20.3-9-41.8-14.7-63.6-16.9v32.2c17.4 2.1 34.4 6.7 50.6 13.9l16.1 7.2c49.2 21.9 105 23.8 155.6 5.4L448 136.3v62l-44.7 16.2c-42.8 15.6-90 13.9-131.6-4.6l-16.1-7.2c-40.2-17.9-85-22.5-128.1-13.3L64 203.1v32.7l70.2-15.1c36.4-7.8 74.3-3.9 108.4 11.3l16.1 7.2c49.2 21.9 105 23.8 155.6 5.4L448 232.3v62l-44.7 16.2c-42.8 15.6-90 13.9-131.6-4.6l-16.1-7.2c-40.2-17.9-85-22.5-128.1-13.3L64 299.1v32.7l70.2-15.1c36.4-7.8 74.3-3.9 108.4 11.3l16.1 7.2c49.2 21.9 105 23.8 155.6 5.4L448 328.3v33.5c0 13.3-8.3 25.3-20.8 30l-34.7 13c-46.2 17.3-97.6 14.6-141.7-7.4c-37.9-19-81.3-23.7-122.5-13.4L64 400v80c0 17.7-14.3 32-32 32s-32-14.3-32-32V416 345.5 312.8 249.5 216.8 153.5 120.8 64 32C0 14.3 14.3 0 32 0zm80 96A16 16 0 1 0 80 96a16 16 0 1 0 32 0zm32 0a16 16 0 1 0 0-32 16 16 0 1 0 0 32zm-32 48a16 16 0 1 0 -32 0 16 16 0 1 0 32 0zm32 0a16 16 0 1 0 0-32 16 16 0 1 0 0 32z"/></svg> ${t("credit_usatours")}</span>
      </div>
    </div>
  `;
}

function shareProduct(btn, url) {
  var card = btn.closest(".guide-product-card");
  var title = card ? card.querySelector(".guide-product-card-title").textContent.trim() : document.title;
  var shareUrl = url || window.location.href;
  var text = title + " - " + shareUrl;
  if (navigator.share) {
    navigator.share({ title: title, text: title, url: shareUrl }).catch(function() {});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      if (typeof showToast === "function") showToast(t("copied"));
    }).catch(function() {});
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.innerHTML = '<svg data-fa="circle-check" style="margin-right:6px;" class="icon fa-solid fa-circle-check" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z"/></svg> ' + msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function scrollToSection(id) {
  var el = document.getElementById(id);
  if (!el) return;
  var hdr = document.querySelector('header');
  var hh = hdr ? hdr.offsetHeight : 78;
  var targetY = el.getBoundingClientRect().top + window.pageYOffset - hh;
  var startY = window.pageYOffset;
  var dist = targetY - startY;
  if (Math.abs(dist) < 5) return;
  var dur = Math.min(150 + Math.abs(dist) * 0.2, 700);
  var t0;
  function step(ts) {
    if (!t0) t0 = ts;
    var p = Math.min((ts - t0) / dur, 1);
    var e = 1 - Math.pow(1 - p, 3);
    window.scrollTo(0, startY + dist * e);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function handleNavClick(target) {
  document.querySelectorAll(".nav-link").forEach(n => n.classList.remove("active"));
  var navBtn = document.querySelector(`.nav-link[data-nav="${target}"]`);
  if (navBtn) navBtn.classList.add("active");
  document.getElementById("mobileNav").classList.remove("open");
  currentGuideId = null;

  if (target === "guides") {
    renderGuideGrid();
    setTimeout(function() { scrollToSection("guides"); }, 200);
  } else if (target === "mysetup") {
    renderGuideGrid();
    setTimeout(function() { scrollToSection("mysetup"); }, 200);
  } else if (target === "about") {
    renderGuideGrid();
    setTimeout(function() { scrollToSection("about"); }, 200);
  }
}

function initVideoIntro() {
  const video = document.getElementById("aboutVideo");
  const overlay = document.getElementById("videoIntroOverlay");
  if (!video || !overlay) return;
  video.volume = 0;

  video.addEventListener("play", () => {
    fadeVideoAudio(video, 1, 1500);
  });

  video.addEventListener("timeupdate", () => {
    const remaining = video.duration - video.currentTime;
    if (remaining < 3 && remaining > 0 && !video.paused && video.volume > 0.05) {
      fadeVideoAudio(video, 0, 1500);
    }
    if (remaining < 3 && remaining > 0 && !video.paused) {
      overlay.classList.add("outro");
      requestAnimationFrame(() => {
        overlay.classList.add("show");
      });
    }
    if (remaining >= 3 && overlay.classList.contains("outro")) {
      overlay.classList.remove("outro", "show");
    }
  });

  video.addEventListener("ended", () => {
    overlay.classList.remove("outro", "show");
    video.volume = 0;
  });

  video.addEventListener("seeked", () => {
    if (video.currentTime < video.duration - 3) {
      video.volume = 1;
    }
  });
}

function fadeVideoAudio(video, target, duration) {
  const start = video.volume;
  const startTime = performance.now();
  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    video.volume = start + (target - start) * progress;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function injectGuideJsonLd(guide) {
  document.querySelectorAll('script[data-guide-jsonld]').forEach(el => el.remove());
  // Remove static schemas (added by add_snippets.py) to avoid duplicates
  ['schema-article', 'schema-itemlist', 'schema-breadcrumb'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.remove();
  });
  var canon = document.querySelector('link[rel="canonical"]');
  if (canon) {
    canon.href = 'https://topmusiciangear.com/guides/' + guide.id + (currentLang === 'es' ? '_es' : '') + '.html';
  }
  var hreflangs = document.querySelectorAll('link[rel="alternate"][hreflang]');
  if (hreflangs.length) {
    hreflangs.forEach(function(el) {
      if (el.getAttribute('hreflang') === 'en') el.href = 'https://topmusiciangear.com/guides/' + guide.id + '.html';
      if (el.getAttribute('hreflang') === 'es') el.href = 'https://topmusiciangear.com/guides/' + guide.id + '_es.html';
    });
  }
  const lang = currentLang;
  const title = lang === 'es' && guide.title_es ? guide.title_es : guide.title;
  const intro = lang === 'es' && guide.intro_es ? guide.intro_es : guide.intro;
  const conclusion = lang === 'es' && guide.conclusion_es ? guide.conclusion_es : guide.conclusion;
  const url = 'https://topmusiciangear.com/guides/' + guide.id + '.html';
  const image = guide.image || 'https://topmusiciangear.com/img/og-image.svg';

  var gi = guides.indexOf(guide);
  var base = new Date('2026-01-15');
  base.setDate(base.getDate() + Math.max(0, gi) * 3);
  var dPub = base.toISOString().split('T')[0];
  var dMod = guide.dateModified || dPub;

  const descText = guide.description || guide.description_es || intro.substring(0, 155);
  const article = {
    "@context": "https://schema.org", "@type": "Article",
    "headline": title,
    "description": lang === 'es' ? (guide.description_es || descText) : descText,
    "author": { "@type": "Person", "name": "Daniel Carnago", "givenName": "Daniel", "familyName": "Carnago", "alternateName": "Cuban3Beats", "jobTitle": "Professional Musician & Audio Engineer", "url": "https://topmusiciangear.com/about.html", "sameAs": ["https://www.youtube.com/@Cuban3Beats","https://open.spotify.com/artist/3HMtcts1AYCzkI4pBQKRzX","https://www.tiktok.com/@cuban3beats","https://www.facebook.com/Cuban3Beats/","https://www.instagram.com/cuban3beats","https://x.com/Cuban3Beats"], "knowsAbout": ["Audio Engineering","Music Production","Live Sound","Studio Recording","Music Gear"] },
    "publisher": { "@type": "Organization", "name": "TopMusicianGear", "url": "https://topmusiciangear.com", "logo": { "@type": "ImageObject", "url": "https://topmusiciangear.com/img/favicon.png" } },
    "image": { "@type": "ImageObject", "url": image, "width": 1200, "height": 630 },
    "thumbnailUrl": image,
    "datePublished": dPub, "dateModified": dMod,
    "mainEntityOfPage": { "@type": "WebPage", "@id": url },
    "speakable": { "@type": "SpeakableSpecification", "cssSelector": [".guide-detail-intro", ".verdict-label"] },
    "about": { "@type": "Thing", "name": guide.aboutName || "Music Gear" },
    "inLanguage": currentLang
  };

  const items = [];
  guide.featuredProducts.forEach((pid, idx) => {
    const p = products.find(pr => pr.id === pid);
    if (p) {
      items.push({
        "@type": "ListItem",
        "position": idx + 1,
        "item": (function() {
        var uAgg = (function() {
            var st = reviewStats(p.id);
            return st ? { "@type": "AggregateRating", "ratingValue": st.ratingValue, "reviewCount": st.reviewCount, "bestRating": 5, "worstRating": 1 } : null;
          })();
          var item = {
          "@type": "Product",
          "name": lang === 'es' && p.title_es ? p.title_es : p.title,
          "brand": { "@type": "Brand", "name": p.brand || "" },
          "mpn": p.mpn || "",
          "description": (lang === 'es' && p.desc_es ? p.desc_es : p.desc).substring(0, 155),
          "offers": {
            "@type": "Offer",
            "price": p.price,
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock"
          },
          "image": p.img && p.img.startsWith('http') ? p.img : 'https://topmusiciangear.com/' + (p.img || 'img/og-image.svg')
        };
          if (uAgg) item.aggregateRating = uAgg;
          return item;
        })(),
      });
    }
  });

  function addJsonLd(data) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.dataset.guideJsonld = guide.id;
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  addJsonLd(article);
  if (items.length) addJsonLd({
    "@context": "https://schema.org", "@type": "ItemList",
    "itemListElement": items
  });
  addJsonLd({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://topmusiciangear.com/" },
      { "@type": "ListItem", "position": 2, "name": title, "item": url }
    ]
  });
  var faqs = getGuideFaqs(guide);
  var faqItems = faqs.map(function(f) {
    return {
      "@type": "Question",
      "name": lang === 'es' && f.q_es ? f.q_es : f.q,
      "acceptedAnswer": { "@type": "Answer", "text": lang === 'es' && f.a_es ? f.a_es : f.a }
    };
  });
  addJsonLd({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faqItems });
  if (guide.steps && guide.steps.length) {
    addJsonLd({ "@context": "https://schema.org", "@type": "HowTo", "name": title, "description": descText, "step": guide.steps.map(function(s, i) { return { "@type": "HowToStep", "position": i + 1, "name": lang === 'es' && s.name_es ? s.name_es : s.name, "text": lang === 'es' && s.text_es ? s.text_es : s.text, "url": s.url || url }; }) });
  }
  addJsonLd({ "@context": "https://schema.org", "@type": "Person", "name": "Daniel Carnago", "givenName": "Daniel", "familyName": "Carnago", "alternateName": "Cuban3Beats", "jobTitle": "Professional Musician & Audio Engineer", "description": "Touring musician with 20+ years of experience on world stages including Glastonbury, Broadway, and Abbey Road.", "url": "https://topmusiciangear.com/about.html", "sameAs": ["https://www.youtube.com/@Cuban3Beats","https://open.spotify.com/artist/3HMtcts1AYCzkI4pBQKRzX","https://www.tiktok.com/@cuban3beats","https://www.facebook.com/Cuban3Beats/","https://www.instagram.com/cuban3beats","https://x.com/Cuban3Beats"], "knowsAbout": ["Audio Engineering","Music Production","Live Sound","Studio Recording","Music Gear"] });
}

document.addEventListener("DOMContentLoaded", () => {
  dataPromise.then(function() {
  var langParam = new URLSearchParams(window.location.search).get('lang');
  var storedLang = localStorage.getItem("lang");
  if (langParam === 'es' || langParam === 'en') {
    currentLang = langParam;
  } else {
    var pathMatch = window.location.pathname.match(/\/guides\/(.+?)\.html/);
    if (pathMatch) {
      currentLang = pathMatch[1].endsWith('_es') ? 'es' : 'en';
    } else if (/^\/es(\/|$)/.test(window.location.pathname)) {
      currentLang = "es";
    } else if (storedLang === 'es' || storedLang === 'en') {
      currentLang = storedLang;
    } else {
      currentLang = "en";
    }
  }
  localStorage.setItem("lang", currentLang);
  document.documentElement.lang = currentLang;
  document.documentElement.classList.add("lang-" + currentLang);
  initLangSwitcher();
  renderGuideCats();

  window.filterCategory = function(cat, opts) {
    currentCategory = cat;
    guideVisibleCount = guidePageSize;
    document.querySelectorAll(".cat-card").forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
    renderGuideGrid();
    if (currentGuideId) {
      history.replaceState({}, '', (/^\/es(\/|$)/.test(location.pathname) ? '/es/' : '/'));
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!(opts && opts.noScroll)) scrollToSection("guides");
        var active = document.querySelector(".cat-card.active");
        var carousel = document.getElementById("guideCats");
        if (active && carousel && window.innerWidth <= 768) {
          var left = active.offsetLeft - (carousel.clientWidth - active.offsetWidth) / 2;
          carousel.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
        }
      });
    });
  };

  function onPageLoaded() {
    const gParam = new URLSearchParams(window.location.search).get('g');
    if (gParam && guides.find(g => g.id === gParam)) {
      window.location.replace('/guides/' + gParam + '.html');
      return;
    }
    const catParam = new URLSearchParams(window.location.search).get('cat');
    const match = window.location.pathname.match(/\/guides\/(.+?)\.html/);
    const q = match ? match[1].replace('_es', '') : null;
    if (q && guides.find(g => g.id === q)) {
      renderGuideDetail(q);
      history.replaceState({}, '', '/guides/' + q + (currentLang === 'es' ? '_es' : '') + '.html');
    } else if (location.hash) {
      const h = location.hash.slice(1);
      const guide = guides.find(g => g.id === h);
      if (guide) {
        history.replaceState({}, '', '/guides/' + h + '.html');
        renderGuideDetail(h);
      } else {
        renderGuideGrid();
      }
    } else {
      renderGuideGrid();
    }
    if (catParam) {
      history.replaceState({}, '', (/^\/es(\/|$)/.test(location.pathname) ? '/es/' : '/'));
      window.filterCategory(catParam, { noScroll: true });
    } else {
      var goHome = null;
      try {
        goHome = sessionStorage.getItem('tmgGoHome');
        if (goHome) sessionStorage.removeItem('tmgGoHome');
      } catch (err) {}
      if (goHome) {
        var st = null;
        try { st = JSON.parse(sessionStorage.getItem('tmgHomeState') || 'null'); } catch (err) {}
        if (st) {
          if (st.c && st.c !== currentCategory) window.filterCategory(st.c, { noScroll: true });
          requestAnimationFrame(function() {
            requestAnimationFrame(function() { window.scrollTo(0, st.y || 0); });
          });
          setTimeout(function() { window.scrollTo(0, st.y || 0); }, 250);
        }
      }
    }
    renderAudioMini();
    renderMySetup();
    renderAbout();
    initVideoIntro();
    translatePage();
  }
  if (document.readyState === 'complete') { onPageLoaded(); }
  else { window.addEventListener("load", onPageLoaded); }

  document.getElementById("searchInput")?.addEventListener("input", e => {
    searchQuery = e.target.value;
    guideVisibleCount = guidePageSize;
    renderGuideGrid();
  });

  var productSearchTimer;
  document.getElementById("productSearchInput")?.addEventListener("input", e => {
    clearTimeout(productSearchTimer);
    productSearchTimer = setTimeout(function() {
    const q = e.target.value.toLowerCase().trim();
    const results = document.getElementById("productSearchResults");
    if (!q) {
      results.style.display = "none";
      return;
    }
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const stem = s => s.replace(/(es|s)$/i, '');
    const toWords = s => norm(s).split(/[\s\-\/]+/).filter(Boolean);
    const qn = norm(q);
    const qWords = toWords(qn);
    const scored = products.reduce((acc, p) => {
      const tWords = toWords(p.title);
      const teWords = toWords(p.title_es || "");
      const allWords = [...new Set([...tWords, ...teWords, ...toWords(p.brand || "")])];
      const b = norm(p.brand || "");
      let matched = 0, score = 0;
      for (const qw of qWords) {
        let best = 0, hit = false;
        for (const w of allWords) {
          if (w === qw) { best = Math.max(best, 10); hit = true; }
          else if (w === stem(qw)) { best = Math.max(best, 10); hit = true; }
          else if (w.indexOf(qw) === 0) { best = Math.max(best, 6); hit = true; }
          else if (stem(w) === stem(qw)) { best = Math.max(best, 6); hit = true; }
        }
        if (hit) { matched++; score += best; }
      }
      if (matched >= (qWords.length <= 4 ? qWords.length : qWords.length - 1)) {
        score += matched * 2;
        if (b.indexOf(qn) === 0) score += 1;
        acc.push({ product: p, score });
      }
      return acc;
    }, []).sort((a, b) => b.score - a.score)
      .map(x => x.product);
    if (scored.length === 0) {
      results.style.display = "block";
      results.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">No products found</p>';
      return;
    }
    results.style.display = "block";
    results.innerHTML = '<div class="product-search-grid">' + scored.map(p =>
      '<div class="product-search-item">' + renderProductCard(p.id) + productGuidesHtml(p.id) + '</div>'
    ).join("") + '</div>';
    if (window.tmgGeoSwap) tmgGeoSwap();
    results.querySelectorAll(".guide-products-title").forEach(el => el.remove());
    setTimeout(function(){results.querySelectorAll('.guide-product-card-desc').forEach(function(e){var b=e.nextElementSibling;if(b&&b.classList.contains('guide-product-card-desc-toggle')&&e.scrollHeight<=e.clientHeight)b.remove()})},100);
    }, 250);
  });

  var productSearchField = document.getElementById("productSearchInput");
  var productSearchClearBtn = document.getElementById("productSearchClear");
  function tmgSyncSearchClear() {
    if (!productSearchField || !productSearchClearBtn) return;
    var has = productSearchField.value.length > 0;
    productSearchClearBtn.style.display = has ? "block" : "none";
    productSearchClearBtn.setAttribute("aria-label", (document.documentElement.lang || "en").indexOf("es") === 0 ? "Limpiar búsqueda" : "Clear search");
  }
  function tmgClearProductSearch() {
    if (!productSearchField) return;
    productSearchField.value = "";
    var results = document.getElementById("productSearchResults");
    if (results) { results.style.display = "none"; results.innerHTML = ""; }
    tmgSyncSearchClear();
    productSearchField.focus();
  }
  productSearchField?.addEventListener("input", tmgSyncSearchClear);
  productSearchField?.addEventListener("keydown", function(e) { if (e.key === "Escape" && productSearchField.value) tmgClearProductSearch(); });
  productSearchClearBtn?.addEventListener("click", tmgClearProductSearch);
  tmgSyncSearchClear();

  document.querySelectorAll(".nav-link[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => handleNavClick(btn.dataset.nav));
  });

  bindDisclosureLink();

  window.addEventListener("popstate", () => {
    const match = window.location.pathname.match(/\/guides\/(.+?)\.html/);
    const q = match ? match[1].replace('_es', '') : null;
    if (q && guides.find(g => g.id === q) && document.getElementById("guideGrid")) {
      renderGuideDetail(q);
    } else {
      renderGuideGrid();
    }
  });

  document.addEventListener('click', function(e) {
    var a = e.target.closest ? e.target.closest('.guide-back-btn') : null;
    if (!a || !a.href) return;
    try {
      var r = document.referrer ? new URL(document.referrer) : null;
      if (r && r.origin === location.origin && r.pathname === '/' && history.length > 1) {
        e.preventDefault();
        sessionStorage.setItem('tmgGoHome', '1');
        history.back();
      }
    } catch (err) {}
  });

  window.addEventListener('pageshow', function(e) {
    if (e.persisted) {
      try { sessionStorage.removeItem('tmgGoHome'); } catch (err) {}
    }
  });

  window.addEventListener('pagehide', function() {
    if (!document.getElementById("guideGrid")) return;
    try {
      sessionStorage.setItem('tmgHomeState', JSON.stringify({ c: currentCategory || 'all', y: window.pageYOffset }));
    } catch (err) {}
  });

  document.addEventListener('play', e => {
    if (e.target.tagName === 'VIDEO') {
      document.querySelectorAll('audio').forEach(a => { a.pause(); });
    }
    if (e.target.tagName === 'AUDIO') {
      document.querySelectorAll('video').forEach(v => { v.pause(); });
    }
  }, true);

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && document.activeElement === document.body) {
      const video = document.getElementById('aboutVideo');
      if (video && (video.paused ? video.currentTime > 0 : true)) {
        e.preventDefault();
        video.paused ? video.play() : video.pause();
      }
    }
  });
  });
});

window.toggleNavDropdown = function(btn) {
  const dd = btn.closest('.nav-dd');
  if (!dd) return;
  const willOpen = !dd.classList.contains('open');
  document.querySelectorAll('.nav-dd.open').forEach(function(d) {
    if (d !== dd) d.classList.remove('open');
  });
  dd.classList.toggle('open', willOpen);
  if (btn.getAttribute('aria-haspopup')) {
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }
};

document.addEventListener('click', function(e) {
  const dd = e.target.closest('.nav-dd');
  document.querySelectorAll('.nav-dd.open').forEach(function(d) {
    if (!dd || dd !== d) d.classList.remove('open');
  });
});

/* Top-bar search */
(function() {
  var toggle = document.getElementById('topSearchToggle');
  var drop = document.getElementById('topSearchDrop');
  var input = document.getElementById('topSearchInput');
  var results = document.getElementById('topSearchResults');
  var closeBtn = document.getElementById('topSearchClose');
  var goBtn = document.getElementById('topSearchGo');
  if (!toggle || !drop || !input) return;

  function onGuide() { return !!document.querySelector('.guide-detail'); }

  function close() { drop.hidden = true; }

  var scrolling = false;
  window.addEventListener('scroll', function() {
    scrolling = true;
    // close the search dropdown on scroll, but keep the top bar visible
    if (drop && !drop.hidden) drop.hidden = true;
    clearTimeout(window._topSearchScrollTimer);
    window._topSearchScrollTimer = setTimeout(function() { scrolling = false; }, 200);
  }, { passive: true });

  toggle.addEventListener('click', function(e) {
    e.stopPropagation();
    drop.hidden = !drop.hidden;
    if (!drop.hidden) input.focus();
  });
  if (closeBtn) closeBtn.addEventListener('click', function(e) { e.stopPropagation(); close(); });
  document.addEventListener('click', function(e) {
    if (scrolling) return;
    if (!drop.contains(e.target) && e.target !== toggle) close();
  });

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function highlight(q) {
    var root = document.querySelector('.guide-detail');
    if (!root) return;
    var marks = root.querySelectorAll('mark.guide-search-hit');
    marks.forEach(function(m) { var p = m.parentNode; if (p) p.replaceChild(document.createTextNode(m.textContent), m); });
    try { root.normalize(); } catch (e) {}
    if (!q || q.length < 2) return;
    var re = new RegExp(esc(q), 'gi');
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(node) {
      var text = node.nodeValue;
      re.lastIndex = 0;
      if (!re.test(text)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = re.exec(text)) !== null) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mark = document.createElement('mark');
        mark.className = 'guide-search-hit';
        mark.textContent = m[0];
        frag.appendChild(mark);
        last = m.index + m[0].length;
        if (m[0].length === 0) { re.lastIndex++; }
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
  }

  function scrollToFirst() {
    var root = document.querySelector('.guide-detail');
    if (!root) return;
    var hits = root.querySelectorAll('mark.guide-search-hit');
    if (hits.length) {
      setTimeout(function() {
        var freshHits = root.querySelectorAll('mark.guide-search-hit');
        if (!freshHits.length) return;
        var header = document.querySelector('header');
        var headerH = header ? header.offsetHeight : 64;
        var rect = freshHits[0].getBoundingClientRect();
        var targetY = window.scrollY + rect.top - headerH - 16;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        freshHits[0].classList.add('guide-search-hit--active');
      }, 150);
    }
  }

  function searchHome(q) {
    if (!results) return;
    results.innerHTML = '';
    if (!q || q.length < 2) return;
    var list = (window.guides || []);
    var ql = q.toLowerCase();
    var matches = list.filter(function(g) {
      var t = (g.title || '') + ' ' + (g.title_es || '') + ' ' + (g.category || '');
      return t.toLowerCase().indexOf(ql) !== -1;
    }).slice(0, 10);
    matches.forEach(function(g) {
      var a = document.createElement('a');
      a.className = 'top-search-item';
      var title = (document.documentElement.lang === 'es' && g.title_es) ? g.title_es : g.title;
      a.textContent = title;
      a.href = (document.documentElement.lang === 'es' ? '/guides/' + g.id + '_es.html' : '/guides/' + g.id + '.html');
      results.appendChild(a);
    });
    if (!matches.length) {
      var span = document.createElement('span');
      span.className = 'top-search-item';
      span.textContent = 'No results';
      results.appendChild(span);
    }
  }

  input.addEventListener('input', function() {
    var q = input.value.trim();
    if (onGuide()) {
      highlight(q);
    } else {
      clearTimeout(window._tsTimer);
      window._tsTimer = setTimeout(function() { searchHome(q); }, 200);
    }
  });
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var q = input.value.trim();
      if (onGuide()) { highlight(q); scrollToFirst(); }
      else searchHome(q);
    }
  });
  if (goBtn) goBtn.addEventListener('click', function(e) {
    e.preventDefault();
    var q = input.value.trim();
    if (onGuide()) { highlight(q); scrollToFirst(); }
    else searchHome(q);
  });
})();