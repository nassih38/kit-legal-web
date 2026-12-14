# Kit Légal Web

**Mentions légales, politique de confidentialité et bandeau cookies pour votre site, en quelques minutes.**
Gratuit, open source, sans inscription. Rien n'est envoyé : tout est généré dans votre navigateur.

👉 **Essayer en ligne :** https://nassih38.github.io/kit-legal-web/

[![version](https://img.shields.io/github/v/release/nassih38/kit-legal-web?label=version)](https://github.com/nassih38/kit-legal-web/releases) [![jsDelivr](https://data.jsdelivr.com/v1/package/gh/nassih38/kit-legal-web/badge)](https://www.jsdelivr.com/package/gh/nassih38/kit-legal-web) [![licence MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

🇬🇧 *English version of this README: [README.en.md](README.en.md). The generator interface and the cookie banner are available in English.*

---

## Pourquoi ce projet ?

Tout site accessible au public en France doit afficher des mentions légales (loi LCEN), et la plupart doivent aussi expliquer comment ils traitent les données personnelles (RGPD). Dès qu'un site utilise Google Analytics, une vidéo YouTube ou un pixel publicitaire, il lui faut un bandeau de consentement qui respecte les règles de la CNIL : **refuser doit être aussi simple qu'accepter**.

Les solutions existantes sont souvent payantes, lourdes, en anglais, ou affichent un bandeau qui pousse à tout accepter. Kit Légal Web fait l'essentiel, en français, sans dépendance et sans abonnement.

## Ce que fait le kit

| Outil | Ce que vous obtenez |
|---|---|
| **Mentions légales** | Page adaptée à votre statut : société, entreprise individuelle / micro-entreprise, association ou particulier. Les informations manquantes sont surlignées. |
| **Politique de confidentialité** | Finalités, bases légales, durées de conservation, destinataires, transferts hors UE, cookies et droits des personnes, selon les services que vous cochez. |
| **Bandeau cookies** | Un script léger (environ 4 Ko minifié et compressé, aucune dépendance) avec « Tout refuser », « Personnaliser » et « Tout accepter » au même niveau. |

### Le bandeau en détail

- Boutons « Tout refuser » et « Tout accepter » de même taille et même style.
- Aucun traceur avant le consentement : les scripts et vidéos tiers restent bloqués.
- Choix conservé 6 mois (durée recommandée par la CNIL), puis redemandé.
- Choix par catégorie : mesure d'audience, publicité, contenus externes.
- Bouton « Cookies » flottant et lien « Gérer les cookies » pour changer d'avis à tout moment.
- En cas de retrait du consentement, les cookies concernés sont supprimés et la page est rechargée.
- Les vidéos YouTube et cartes Google Maps bloquées affichent un encart « Autoriser et afficher ».
- Accessible au clavier, compatible mode sombre.
- Disponible en français et en anglais.

## Utilisation

### 1. Générer vos textes

Ouvrez le générateur (en ligne ou `index.html` sur votre ordinateur), remplissez le formulaire, puis copiez ou téléchargez chaque document.

### 2. Installer le bandeau

Collez le code fourni par le générateur juste avant `</body>`, sur toutes les pages. Il ressemble à ceci :

```html
<script>
window.KitConsentConfig = {
  nomSite: "Boulangerie Martin",
  politiqueUrl: "/politique-de-confidentialite.html",
  couleur: "#8a3b12",
  categories: [
    { id: "mesure-audience", nom: "Mesure d'audience", description: "…", cookies: ["_ga", "_gid"] }
  ]
};
</script>
<script src="kit-consent.js"></script>
```

#### Avec npm (React, Vue, Svelte, Astro, Next.js…)

```bash
npm install github:nassih38/kit-legal-web#v1.2.0
```

```js
import KitConsent from 'kit-legal-web';

KitConsent.init({
  nomSite: 'Boulangerie Martin',
  politiqueUrl: '/politique-de-confidentialite',
  categories: [
    { id: 'mesure-audience', nom: "Mesure d'audience", cookies: ['_ga', '_gid'] }
  ]
});
```

Les types TypeScript sont inclus. Pendant un rendu côté serveur (Next.js, Nuxt…), l'import ne fait rien et ne plante pas : le bandeau démarre dans le navigateur.

#### Depuis un CDN

```html
<script src="https://cdn.jsdelivr.net/gh/nassih38/kit-legal-web@1/kit-consent.min.js"></script>
```

La configuration `window.KitConsentConfig` se place juste avant, comme dans l'exemple ci-dessus. Vous pouvez aussi copier `kit-consent.min.js` (4 Ko compressé) sur votre propre serveur : c'est le plus sûr pour la vie privée de vos visiteurs.

### 3. Bloquer les services tiers jusqu'au consentement

Ajoutez `type="text/plain"` et `data-consent="<catégorie>"` à vos scripts :

```html
<script type="text/plain" data-consent="mesure-audience" async
        src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
```

Pour une vidéo ou une carte, remplacez `src` par `data-src` :

```html
<iframe data-consent="contenus-tiers"
        data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"></iframe>
```

Et ajoutez un lien dans votre pied de page :

```html
<a href="#" data-kc-ouvrir>Gérer les cookies</a>
```

### API JavaScript

```js
KitConsent.init({ … });                  // démarre le bandeau (installation npm)
KitConsent.ouvrir();                     // rouvre le panneau de choix
KitConsent.choix();                      // { "mesure-audience": true, … } ou null
KitConsent.accepte('mesure-audience');   // true / false
KitConsent.reinitialiser();              // efface le choix et recharge la page

document.addEventListener('kitconsent:change', (e) => console.log(e.detail.choix));
```

### Options de configuration

| Option | Par défaut | Rôle |
|---|---|---|
| `nomSite` | `"Ce site"` | Nom affiché dans le bandeau |
| `politiqueUrl` | aucun | Lien « En savoir plus » |
| `couleur` | `#1f3fbf` | Couleur des boutons |
| `langue` | `"fr"` | Langue des textes du bandeau : `"fr"` ou `"en"` |
| `categories` | `[]` | Catégories soumises au consentement (`id`, `nom`, `description`, `cookies`) |
| `dureeJours` | `182` | Durée de conservation du choix |
| `boutonFlottant` | `true` | Affiche le bouton « Cookies » |
| `titre`, `texte`, `texteBouton` | textes par défaut | Personnalisation des textes |
| `cleStockage` | `"kit-consent"` | Clé utilisée dans le `localStorage` |

## Développement

Le kit n'a aucune dépendance. Pour le développer, il faut Node.js :

```bash
npm install     # installe terser, pour la version minifiée
node build.js
```

- `src/kit-consent.js` : le bandeau (ES5, compatible avec les vieux navigateurs)
- `src/app.html` : le générateur
- `build.js` : insère le bandeau dans le générateur et produit `index.html`, `kit-consent.js` et `kit-consent.min.js` à la racine
- `kit-consent.d.ts` : les types TypeScript

Ouvrez ensuite `index.html` dans un navigateur. La page `exemples/site-exemple.html` montre une intégration complète.

## Limites

Kit Légal Web est **une aide à la rédaction, pas un conseil juridique**. Il ne génère pas de conditions générales de vente et ne couvre pas tous les cas particuliers (professions réglementées, données de santé, mineurs, etc.). Relisez toujours les textes générés et, en cas de doute, consultez un professionnel du droit ou la documentation de la [CNIL](https://www.cnil.fr).

## Contribuer

Les corrections juridiques, les nouveaux hébergeurs, les nouveaux services et les traductions sont les bienvenus. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE) © 2026 Nassih
