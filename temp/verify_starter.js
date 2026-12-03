const fs = require('fs');
for (const f of ['guides/starter-studio.html', 'guides/starter-studio_es.html']) {
  const t = fs.readFileSync(f, 'utf8');
  console.log('=== ' + f);
  const re = /<h3 class="guide-product-card-title">([^<]+)<\/h3>/g;
  const titles = []; let m;
  while ((m = re.exec(t))) titles.push(m[1]);
  console.log('  M20x in cards:', titles.filter(x => /M20x/.test(x)).length, '| DT700 in cards:', titles.filter(x => /DT 700/.test(x)).length);
  console.log('  M20x anywhere:', (t.match(/M20x/g) || []).length);
  console.log('  DT700 mentions:', (t.match(/DT 700 Pro X/g) || []).length, '| img 866bb782aa:', t.includes('866bb782aa'));
  // verdict order
  const names = [...t.matchAll(/class="product-name">([^<]+)</g)].map(x => x[1]);
  console.log('  verdict order:', [...new Set(names)].join(' > '));
  // table row
  const hrow = t.match(/Headphones[\s\S]{0,1400}?Tier 1: Essential<\/td>/);
  console.log('  T1 clinical loupe:', t.includes('the clinical loupe for catching errors') || t.includes('la lupa para cazar errores'));
  console.log('  T3 DT700 cell:', t.includes('48-ohm tracking on any source') || t.includes('48 ohmios para grabar desde cualquier fuente'));
  console.log('  costs:', t.includes('~$831'), t.includes('~$2,839') || t.includes('~$2.839'));
}
