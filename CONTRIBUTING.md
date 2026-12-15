# Contribuer à Kit Légal Web

Merci de votre intérêt ! Toute aide est bienvenue, même petite.

## Idées de contributions

- **Corrections juridiques** : une mention manquante, une formulation imprécise, une règle qui a changé. Merci d'indiquer la source (Légifrance, CNIL, service-public.fr…).
- **Hébergeurs** : ajouter les coordonnées d'un hébergeur courant (dans `HEBERGEURS`, fichier `src/app.html`), avec le lien vers ses mentions légales officielles.
- **Services tiers** : ajouter un service (TikTok Pixel, Calendly, Spotify…) dans `SERVICES`, avec sa catégorie, ses cookies et sa balise bloquée.
- **Accessibilité, design, compatibilité navigateurs.**

## Signaler un problème

Ouvrez une *issue* en décrivant ce que vous avez fait, ce que vous attendiez et ce qui s'est passé. Une capture d'écran aide beaucoup.

## Proposer une modification

1. Forkez le dépôt et créez une branche.
2. Modifiez les fichiers dans `src/` (jamais `index.html`, `kit-consent.js` ou `kit-consent.min.js` à la racine, qui sont générés).
3. Installez les outils (`npm install`, puis `npx playwright install chromium`), lancez `node build.js` puis `npm test`.
4. Testez aussi `index.html` et `exemples/site-exemple.html` dans un navigateur.
5. Ouvrez une *pull request* qui explique le pourquoi du changement. Les tests se lancent tout seuls sur GitHub.

## Règles du code

- Pas de dépendance externe pour le bandeau et le générateur (terser et Playwright ne servent qu'au développement).
- `src/kit-consent.js` reste en ES5 pour fonctionner partout, et ne doit contenir ni `</script` ni `<!--` (il est intégré dans une balise `<script>`).
- Textes de l'interface en français, clairs et sans jargon.
