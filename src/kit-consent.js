/*!
 * Kit Légal Web — bandeau de consentement aux cookies
 * Léger, sans dépendance, pensé pour les recommandations de la CNIL.
 * Licence MIT — https://github.com/nassih38/kit-legal-web
 */
(function (racineGlobale, fabrique) {
  // Fonctionne avec une balise script, require() (CommonJS) et import (bundlers).
  var api = fabrique(typeof window !== 'undefined' ? window : null);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (racineGlobale && api.dansNavigateur) racineGlobale.KitConsent = api;
})(typeof window !== 'undefined' ? window : this, function (w) {
  'use strict';

  var VERSION_LIB = '1.3.0';

  // Rendu côté serveur (Next.js, Nuxt…) : pas de navigateur, on renvoie une API inerte.
  if (!w || !w.document) {
    var rien = function () {};
    return {
      init: rien, ouvrir: rien, reinitialiser: rien,
      choix: function () { return null; },
      accepte: function () { return false; },
      version: VERSION_LIB,
      dansNavigateur: false
    };
  }
  var d = w.document;

  var VERSION = 1;
  var cfg, KEY, DUREE_MS, CATS, COULEUR, POLITIQUE, T, SITE;

  function configurer(c) {
    cfg = c || {};
    KEY = cfg.cleStockage || 'kit-consent';
    DUREE_MS = (cfg.dureeJours || 182) * 864e5; // ~6 mois, durée recommandée par la CNIL
    CATS = (cfg.categories || []).filter(function (x) { return x && x.id; });
    COULEUR = cfg.couleur || '#1f3fbf';
    POLITIQUE = cfg.politiqueUrl || '';
    T = TEXTES[cfg.langue] || TEXTES.fr;
    SITE = cfg.nomSite || T.site;
  }

  // Textes par défaut, en français ou en anglais (option « langue »)
  var TEXTES = {
    fr: {
      site: 'Ce site',
      titre: 'Vos choix sur les cookies',
      texte: ' utilise des cookies et traceurs pour les finalités ci-dessous. Vous pouvez tout accepter, tout refuser ou choisir au cas par cas, et changer d’avis à tout moment.',
      plus: 'En savoir plus',
      refuser: 'Tout refuser',
      accepter: 'Tout accepter',
      personnaliser: 'Personnaliser',
      titreDetail: 'Personnaliser mes choix',
      necessaires: 'Fonctionnement du site',
      necessairesDesc: 'Indispensables (mémorisation de vos choix, sécurité). Ils ne nécessitent pas votre consentement.',
      enregistrer: 'Enregistrer mes choix',
      masque: 'Ce contenu est fourni par un service tiers ({nom}) qui peut déposer des cookies.',
      autoriser: 'Autoriser et afficher',
      bouton: 'Cookies',
      boutonAria: 'Gérer mes choix sur les cookies'
    },
    en: {
      site: 'This website',
      titre: 'Your cookie choices',
      texte: ' uses cookies and trackers for the purposes below. You can accept all, reject all or choose case by case, and change your mind at any time.',
      plus: 'Learn more',
      refuser: 'Reject all',
      accepter: 'Accept all',
      personnaliser: 'Customize',
      titreDetail: 'Customize my choices',
      necessaires: 'Essential',
      necessairesDesc: 'Required for the site to work (remembering your choices, security). They do not need your consent.',
      enregistrer: 'Save my choices',
      masque: 'This content is provided by a third-party service ({nom}) that may set cookies.',
      autoriser: 'Allow and show',
      bouton: 'Cookies',
      boutonAria: 'Manage my cookie choices'
    }
  };

  var etat = null;      // { date, v, choix: { id: bool } }
  var racine = null;    // élément du bandeau
  var bouton = null;    // bouton flottant « Cookies »

  /* ---------- utilitaires ---------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function lire() {
    try {
      var v = JSON.parse(w.localStorage.getItem(KEY));
      if (!v || v.v !== VERSION || !v.date || Date.now() - v.date > DUREE_MS) return null;
      return v;
    } catch (e) { return null; }
  }

  function ecrire(v) {
    try { w.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* navigation privée, iframe… */ }
  }

  function supprimerCookies(prefixes) {
    if (!prefixes || !prefixes.length) return;
    var brut;
    try { brut = d.cookie; } catch (e) { return; } // document isolé (iframe sandbox) : aucun cookie à supprimer
    var noms = brut.split(';').map(function (c) { return c.split('=')[0].trim(); });
    var hote = w.location.hostname;
    var parties = hote.split('.');
    var domaines = [''];
    for (var i = 0; i < parties.length - 1; i++) domaines.push('.' + parties.slice(i).join('.'));
    noms.forEach(function (nom) {
      var vise = prefixes.some(function (p) { return nom.indexOf(p) === 0; });
      if (!vise) return;
      domaines.forEach(function (dom) {
        d.cookie = nom + '=; Max-Age=0; path=/' + (dom ? '; domain=' + dom : '');
      });
    });
  }

  /* ---------- activation des scripts et contenus ---------- */

  // Scripts bloqués : balise script avec type="text/plain" et data-consent="mesure-audience"
  // Contenus bloqués : iframe avec data-consent="contenus-tiers" et data-src="…" (au lieu de src)
  /* ---------- Google Consent Mode v2 ---------- */

  // Une catégorie peut déclarer les signaux Google qu'elle autorise, par exemple
  // { id: 'mesure-audience', google: ['analytics_storage'] }. Le bandeau envoie alors
  // « default » (tout refusé) puis « update » selon les choix, avant d'activer les balises.
  var defautGoogleEnvoye = false;

  function typesGoogle() {
    var types = [];
    CATS.forEach(function (c) {
      (c.google || []).forEach(function (t) { if (types.indexOf(t) < 0) types.push(t); });
    });
    return types;
  }

  function gtagConsent(action, choix) {
    var types = typesGoogle();
    if (!types.length) return;
    var signaux = {};
    types.forEach(function (t) {
      var accorde = !!choix && CATS.some(function (c) {
        return choix[c.id] && (c.google || []).indexOf(t) >= 0;
      });
      signaux[t] = accorde ? 'granted' : 'denied';
    });
    w.dataLayer = w.dataLayer || [];
    // gtag.js attend un objet « arguments », pas un tableau.
    (function () { w.dataLayer.push(arguments); })('consent', action, signaux);
  }

  function appliquer(choix) {
    if (!defautGoogleEnvoye) { defautGoogleEnvoye = true; gtagConsent('default', null); }
    gtagConsent('update', choix);
    var scripts = d.querySelectorAll('script[type="text/plain"][data-consent]');
    Array.prototype.forEach.call(scripts, function (s) {
      if (!choix[s.getAttribute('data-consent')] || s.getAttribute('data-kc-actif')) return;
      var n = d.createElement('script');
      Array.prototype.forEach.call(s.attributes, function (a) {
        if (a.name !== 'type' && a.name !== 'data-consent') n.setAttribute(a.name, a.value);
      });
      if (!s.src) n.text = s.text;
      s.setAttribute('data-kc-actif', '1');
      s.parentNode.insertBefore(n, s.nextSibling);
    });

    var cadres = d.querySelectorAll('[data-consent][data-src]');
    Array.prototype.forEach.call(cadres, function (f) {
      var cat = f.getAttribute('data-consent');
      var masque = f.previousElementSibling && f.previousElementSibling.getAttribute('data-kc-masque') === cat
        ? f.previousElementSibling : null;
      if (choix[cat]) {
        if (!f.getAttribute('src')) f.setAttribute('src', f.getAttribute('data-src'));
        f.style.display = '';
        if (masque) masque.parentNode.removeChild(masque);
      } else if (!masque) {
        afficherMasque(f, cat);
      }
    });
  }

  function afficherMasque(f, cat) {
    var c = trouverCat(cat);
    var m = d.createElement('div');
    m.setAttribute('data-kc-masque', cat);
    m.className = 'kc-masque';
    m.innerHTML = '<p>' + esc(T.masque).replace('{nom}', esc(c ? c.nom : cat)) +
      '</p><button type="button" class="kc-btn">' + esc(T.autoriser) + '</button>';
    m.querySelector('button').addEventListener('click', function () {
      var choix = copieChoix();
      choix[cat] = true;
      enregistrer(choix);
    });
    f.style.display = 'none';
    f.parentNode.insertBefore(m, f);
  }

  function trouverCat(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return null;
  }

  function copieChoix() {
    var c = {};
    CATS.forEach(function (cat) { c[cat.id] = !!(etat && etat.choix[cat.id]); });
    return c;
  }

  /* ---------- enregistrement ---------- */

  function enregistrer(choix) {
    var avant = etat ? etat.choix : {};
    var retrait = CATS.some(function (c) { return avant[c.id] && !choix[c.id]; });
    etat = { v: VERSION, date: Date.now(), choix: choix };
    ecrire(etat);
    CATS.forEach(function (c) { if (!choix[c.id]) supprimerCookies(c.cookies); });
    fermer();
    afficherBouton();
    try {
      d.dispatchEvent(new CustomEvent('kitconsent:change', { detail: { choix: choix } }));
    } catch (e) { /* vieux navigateurs */ }
    // Un script déjà chargé ne peut pas être « déchargé » : on recharge la page après un retrait.
    if (retrait) { w.location.reload(); return; }
    appliquer(choix);
  }

  function toutes(val) {
    var c = {};
    CATS.forEach(function (cat) { c[cat.id] = val; });
    return c;
  }

  /* ---------- interface ---------- */

  function styles() {
    if (d.getElementById('kc-styles')) return;
    var st = d.createElement('style');
    st.id = 'kc-styles';
    st.textContent =
      '.kc-banniere{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:640px;margin:0 auto;' +
      'background:#fff;color:#1b1b1f;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.25);padding:20px 22px;' +
      'font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-height:calc(100vh - 32px);overflow:auto}' +
      '.kc-banniere h2{font-size:17px;margin:0 0 8px}' +
      '.kc-banniere p{margin:0 0 12px}' +
      '.kc-banniere a{color:' + COULEUR + '}' +
      '.kc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}' +
      '.kc-btn{flex:1 1 140px;font:inherit;font-weight:600;padding:10px 14px;border-radius:8px;cursor:pointer;' +
      'border:2px solid ' + COULEUR + ';background:' + COULEUR + ';color:#fff}' +
      '.kc-btn.kc-sec{background:#fff;color:' + COULEUR + '}' +
      '.kc-btn:focus-visible,.kc-flottant:focus-visible{outline:3px solid #ffbf47;outline-offset:2px}' +
      '.kc-cat{border-top:1px solid #e3e3e8;padding:12px 0;display:flex;gap:12px;align-items:flex-start}' +
      '.kc-cat input{width:20px;height:20px;margin-top:2px;flex:none;accent-color:' + COULEUR + '}' +
      '.kc-cat strong{display:block}.kc-cat small{color:#55555f}' +
      '.kc-flottant{position:fixed;z-index:2147482999;left:16px;bottom:16px;border:0;border-radius:999px;' +
      'padding:8px 14px;background:#1b1b1f;color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer;opacity:.85}' +
      '.kc-masque{background:#f2f2f5;border:1px dashed #b8b8c2;border-radius:10px;padding:18px;text-align:center;' +
      'font:15px/1.5 system-ui,sans-serif;color:#1b1b1f}.kc-masque .kc-btn{flex:none;margin-top:6px}' +
      '@media (prefers-color-scheme:dark){.kc-banniere{background:#1f1f24;color:#f2f2f5}.kc-cat{border-color:#3a3a44}' +
      '.kc-cat small{color:#b4b4c0}.kc-btn.kc-sec{background:#1f1f24}}';
    d.head.appendChild(st);
  }

  function lienPolitique() {
    return POLITIQUE ? ' <a href="' + esc(POLITIQUE) + '">' + esc(T.plus) + '</a>' : '';
  }

  function ouvrir(detail) {
    if (!CATS.length) return;
    styles();
    fermer();
    racine = d.createElement('div');
    racine.className = 'kc-banniere';
    racine.setAttribute('role', 'dialog');
    racine.setAttribute('aria-modal', 'false');
    racine.setAttribute('aria-labelledby', 'kc-titre');

    if (!detail) {
      racine.innerHTML =
        '<h2 id="kc-titre">' + esc(cfg.titre || T.titre) + '</h2>' +
        '<p>' + esc(cfg.texte || (SITE + T.texte)) +
        lienPolitique() + '</p>' +
        '<p><small>' + CATS.map(function (c) { return esc(c.nom); }).join(' · ') + '</small></p>' +
        '<div class="kc-actions">' +
        '<button type="button" class="kc-btn" data-kc="refuser">' + esc(T.refuser) + '</button>' +
        '<button type="button" class="kc-btn kc-sec" data-kc="detail">' + esc(T.personnaliser) + '</button>' +
        '<button type="button" class="kc-btn" data-kc="accepter">' + esc(T.accepter) + '</button>' +
        '</div>';
    } else {
      var choix = copieChoix();
      racine.innerHTML =
        '<h2 id="kc-titre">' + esc(T.titreDetail) + '</h2>' +
        '<div class="kc-cat"><input type="checkbox" checked disabled id="kc-c-necessaires">' +
        '<label for="kc-c-necessaires"><strong>' + esc(T.necessaires) + '</strong>' +
        '<small>' + esc(T.necessairesDesc) + '</small></label></div>' +
        CATS.map(function (c) {
          return '<div class="kc-cat"><input type="checkbox" id="kc-c-' + esc(c.id) + '" data-cat="' + esc(c.id) + '"' +
            (choix[c.id] ? ' checked' : '') + '><label for="kc-c-' + esc(c.id) + '"><strong>' + esc(c.nom) + '</strong>' +
            '<small>' + esc(c.description || '') + '</small></label></div>';
        }).join('') +
        '<div class="kc-actions">' +
        '<button type="button" class="kc-btn" data-kc="refuser">' + esc(T.refuser) + '</button>' +
        '<button type="button" class="kc-btn kc-sec" data-kc="enregistrer">' + esc(T.enregistrer) + '</button>' +
        '<button type="button" class="kc-btn" data-kc="accepter">' + esc(T.accepter) + '</button>' +
        '</div>';
    }

    racine.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-kc');
      if (a === 'refuser') enregistrer(toutes(false));
      else if (a === 'accepter') enregistrer(toutes(true));
      else if (a === 'detail') ouvrir(true);
      else if (a === 'enregistrer') {
        var c = {};
        Array.prototype.forEach.call(racine.querySelectorAll('input[data-cat]'), function (i) {
          c[i.getAttribute('data-cat')] = i.checked;
        });
        enregistrer(c);
      }
    });
    racine.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && etat) fermer();
    });

    if (bouton) bouton.style.display = 'none';
    d.body.appendChild(racine);
    var premier = racine.querySelector('button, input:not([disabled])');
    if (premier) { try { premier.focus({ preventScroll: true }); } catch (e) { /* focus refusé */ } }
  }

  function fermer() {
    if (racine && racine.parentNode) racine.parentNode.removeChild(racine);
    racine = null;
    if (bouton && etat) bouton.style.display = '';
  }

  function afficherBouton() {
    if (cfg.boutonFlottant === false || !CATS.length) return;
    styles();
    if (!bouton) {
      bouton = d.createElement('button');
      bouton.type = 'button';
      bouton.className = 'kc-flottant';
      bouton.textContent = cfg.texteBouton || T.bouton;
      bouton.setAttribute('aria-label', T.boutonAria);
      bouton.addEventListener('click', function () { ouvrir(true); });
      d.body.appendChild(bouton);
    }
    bouton.style.display = '';
  }

  /* ---------- démarrage ---------- */

  var ecouteLiens = false;
  var demarre = false;

  function demarrer() {
    etat = lire();
    // Liens « Gérer les cookies » placés n'importe où : <a href="#" data-kc-ouvrir>
    if (!ecouteLiens) {
      ecouteLiens = true;
      d.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[data-kc-ouvrir]');
        if (t) { e.preventDefault(); ouvrir(true); }
      });
    }
    if (etat) {
      appliquer(etat.choix);
      afficherBouton();
    } else {
      appliquer(toutes(false)); // affiche les masques des contenus tiers
      ouvrir(false);
    }
  }

  function quandPret(f) {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', f);
    else f();
  }

  // Lance le bandeau avec une configuration. Un second appel remplace la configuration.
  function init(c) {
    configurer(c);
    if (demarre) {
      fermer();
      if (bouton && bouton.parentNode) bouton.parentNode.removeChild(bouton);
      bouton = null;
      quandPret(demarrer);
      return;
    }
    demarre = true;
    quandPret(demarrer);
  }

  configurer(w.KitConsentConfig);

  if (w.KitConsentConfig) {
    // Balise script précédée de window.KitConsentConfig : démarrage immédiat.
    init(w.KitConsentConfig);
  } else {
    // Sans configuration globale, on laisse le temps d'appeler KitConsent.init() (import npm).
    setTimeout(function () { if (!demarre) init({}); }, 0);
  }

  return {
    init: init,
    ouvrir: function () { ouvrir(true); },
    choix: function () { return etat ? copieChoix() : null; },
    accepte: function (id) { return !!(etat && etat.choix[id]); },
    reinitialiser: function () {
      try { w.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      etat = null;
      w.location.reload();
    },
    version: VERSION_LIB,
    dansNavigateur: true
  };
});
