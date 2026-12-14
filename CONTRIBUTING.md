# Contribuer à Kit Légal Web

Merci de votre intérêt ! Toute aide est bienvenue, même petite.

## Idées de contributions

- **Corrections juridiques** : une mention manquante, une formulation imprécise, une règle qui a changé. Merci d'indiquer la source (Légifrance, CNIL, service-public.fr…).
- **Hébergeurs** : ajouter les coordonnées d'un hébergeur courant (dans `HEBERGEURS`, fichier `src/app.html`), avec le lien vers ses mentions légales officielles.
- **Services tiers** : ajouter un service (Hotjar, TikTok Pixel, Calendly…) dans `SERVICES`, avec sa catégorie, ses cookies et sa balise bloquée.
- **Accessibilité, design, compatibilité navigateurs.**

## Signaler un problème

Ouvrez une *issue* en décrivant ce que vous avez fait, ce que vous attendiez et ce qui s'est passé. Une capture d'écran aide beaucoup.

## Proposer une modification

1. Forkez le dépôt et créez une branche.
2. Modifiez les fichiers dans `src/` (jamais `index.html` ou `kit-consent.js` à la racine, qui sont générés).
3. Lancez `node build.js`, puis testez `index.html` et `exemples/site-exemple.html` dans un navigateur.
4. Ouvrez une *pull request* qui explique le pourquoi du changement.

## Règles du code

- Pas de dépendance externe.
- `src/kit-consent.js` reste en ES5 pour fonctionner partout, et ne doit contenir ni `</script` ni `<!--` (il est intégré dans une balise `<script>`).
- Textes de l'interface en français, clairs et sans jargon.
