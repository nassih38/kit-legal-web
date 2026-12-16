// Tests de Kit Légal Web : node --test test/
// Il faut Chromium pour Playwright (npx playwright install chromium),
// ou la variable CHROMIUM_PATH vers un Chromium déjà installé.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const RACINE = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
let serveur, base, navigateur;

before(async () => {
  serveur = http.createServer((req, res) => {
    const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const fichier = path.join(RACINE, chemin === '/' ? 'index.html' : chemin);
    if (!fichier.startsWith(RACINE) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fichier)] || 'application/octet-stream' });
    fs.createReadStream(fichier).pipe(res);
  });
  await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + serveur.address().port;
  navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});

after(async () => {
  if (navigateur) await navigateur.close();
  if (serveur) serveur.close();
});

async function nouvellePage() {
  const contexte = await navigateur.newContext();
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  return { contexte, page, erreurs };
}

const etat = (page) => page.evaluate(() => ({
  bandeau: !!document.querySelector('.kc-banniere'),
  stats: !!window.statsChargees,
  cookie: document.cookie,
  masques: document.querySelectorAll('.kc-masque').length,
  consent: (window.dataLayer || []).filter((e) => e && e[0] === 'consent').map((e) => [e[1], e[2].analytics_storage]),
  ordre: (window.dataLayer || []).map((e) => (e && e[0] === 'consent' ? 'consent-' + e[1] : e && e.evenement))
}));

test('import hors navigateur (rendu côté serveur) : aucune erreur', () => {
  const kit = require(path.join(RACINE, 'kit-consent.js'));
  assert.equal(kit.dansNavigateur, false);
  assert.equal(kit.choix(), null);
  assert.equal(kit.accepte('x'), false);
  assert.doesNotThrow(() => kit.init({ categories: [] }));
});

test('version identique dans package.json et dans le bandeau', () => {
  const pkg = require(path.join(RACINE, 'package.json'));
  const kit = require(path.join(RACINE, 'kit-consent.js'));
  assert.equal(kit.version, pkg.version);
});

test('bandeau : rien avant le choix, acceptation, persistance et retrait', async () => {
  const { contexte, page, erreurs } = await nouvellePage();
  await page.goto(base + '/test/pages/site.html');

  let e = await etat(page);
  assert.equal(e.bandeau, true, 'le bandeau doit s\'afficher');
  assert.equal(e.stats, false, 'aucune balise avant le consentement');
  assert.equal(e.masques, 1, 'le contenu externe est masqué');
  assert.deepEqual(e.consent[0], ['default', 'denied'], 'Consent Mode : refus par défaut');

  const tailles = await page.$$eval('.kc-banniere button', (b) => b.map((x) => x.offsetWidth + 'x' + x.offsetHeight));
  assert.equal(tailles.length, 3);
  assert.equal(new Set(tailles.map((t) => t.split('x')[1])).size, 1, 'boutons de même hauteur');

  await page.click('button[data-kc=accepter]');
  e = await etat(page);
  assert.equal(e.bandeau, false);
  assert.equal(e.stats, true, 'la balise est activée après acceptation');
  assert.match(e.cookie, /_stat=1/);
  assert.equal(e.masques, 0);
  assert.deepEqual(e.consent.at(-1), ['update', 'granted']);
  assert.ok(e.ordre.lastIndexOf('consent-update') < e.ordre.indexOf('balise-activee'),
    'le signal Google est envoyé avant l\'activation de la balise');

  await page.reload();
  e = await etat(page);
  assert.equal(e.bandeau, false, 'le choix est mémorisé');
  assert.equal(e.stats, true);

  await page.click('#gerer');
  await Promise.all([page.waitForNavigation(), page.click('button[data-kc=refuser]')]);
  e = await etat(page);
  assert.equal(e.stats, false, 'retrait : la balise n\'est plus chargée');
  assert.doesNotMatch(e.cookie, /_stat=1/, 'retrait : le cookie est supprimé');
  assert.deepEqual(e.consent.at(-1), ['update', 'denied']);

  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('choix redemandé après 6 mois', async () => {
  const { contexte, page } = await nouvellePage();
  await page.goto(base + '/test/pages/site.html');
  await page.click('button[data-kc=refuser]');
  await page.evaluate(() => {
    const v = JSON.parse(localStorage.getItem('kit-consent'));
    v.date = Date.now() - 200 * 864e5;
    localStorage.setItem('kit-consent', JSON.stringify(v));
  });
  await page.reload();
  assert.equal((await etat(page)).bandeau, true);
  await contexte.close();
});

test('installation npm : KitConsent.init() et textes anglais', async () => {
  const { contexte, page, erreurs } = await nouvellePage();
  await page.goto(base + '/test/pages/init.html');
  const boutons = await page.$$eval('.kc-banniere button', (b) => b.map((x) => x.textContent));
  assert.deepEqual(boutons, ['Reject all', 'Customize', 'Accept all']);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('générateur : Consent Mode et nouveaux services', async () => {
  const { contexte, page, erreurs } = await nouvellePage();
  await page.goto(base + '/index.html#fr');
  for (const nom of ['s_ga', 's_gads', 's_clarity', 's_hotjar', 's_linkedin', 's_vimeo']) {
    await page.check('input[name=' + nom + ']');
  }
  await page.click('[data-onglet=bandeau]');
  const code = await page.inputValue('#code-bandeau');
  assert.match(code, /"analytics_storage"/);
  assert.match(code, /"ad_user_data"/);
  const balises = await page.inputValue('#code-services');
  for (const attendu of ['clarity.ms', 'static.hotjar.com', 'snap.licdn.com', 'player.vimeo.com']) {
    assert.ok(balises.includes(attendu), 'balise manquante : ' + attendu);
  }
  assert.equal((balises.match(/type="text\/plain"/g) || []).length >= 4, true, 'les scripts sont bloqués');
  await page.click('[data-onglet=confid]');
  const politique = await page.textContent('#ap-confid');
  for (const service of ['Microsoft Clarity', 'Hotjar', 'LinkedIn Insight Tag', 'Vimeo']) {
    assert.ok(politique.includes(service), 'politique : ' + service + ' absent');
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});
