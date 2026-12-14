// Assemble le générateur : insère le bandeau (src/kit-consent.js) dans la page (src/app.html).
// Usage : node build.js  →  produit index.html, kit-consent.js et kit-consent.min.js à la racine.
// La version minifiée demande terser (npm install, il est dans devDependencies).
'use strict';
const fs = require('fs');
const path = require('path');

const racine = __dirname;
const lib = fs.readFileSync(path.join(racine, 'src', 'kit-consent.js'), 'utf8');
const page = fs.readFileSync(path.join(racine, 'src', 'app.html'), 'utf8');

if (/<\/script|<!--/i.test(lib)) {
  console.error('Erreur : kit-consent.js ne doit contenir ni "</script" ni "<!--" (il est intégré dans une balise <script>).');
  process.exit(1);
}
if (!page.includes('/*__KIT_CONSENT__*/')) {
  console.error('Erreur : marqueur /*__KIT_CONSENT__*/ introuvable dans src/app.html.');
  process.exit(1);
}

fs.writeFileSync(path.join(racine, 'index.html'), page.replace('/*__KIT_CONSENT__*/', () => lib.trim()));
fs.writeFileSync(path.join(racine, 'kit-consent.js'), lib);
console.log('OK : index.html et kit-consent.js générés.');

let terser;
try { terser = require('terser'); } catch (e) {
  console.warn('terser absent : kit-consent.min.js non régénéré (lancez npm install).');
}
if (terser) {
  terser.minify(lib, { compress: true, mangle: true, format: { comments: /^!/ } }).then((r) => {
    fs.writeFileSync(path.join(racine, 'kit-consent.min.js'), r.code + '\n');
    console.log('OK : kit-consent.min.js généré (' + Buffer.byteLength(r.code) + ' octets).');
  }).catch((e) => { console.error(e); process.exit(1); });
}
