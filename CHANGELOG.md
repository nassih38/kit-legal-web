# Journal des versions

## 1.3.0 — 2026-12-15

- Google Consent Mode v2 : nouvelle option `google` par catégorie. Le bandeau envoie `consent default` puis `consent update` avant d'activer les balises Google. Le générateur l'ajoute tout seul pour Google Analytics et Google Ads.
- Nouveaux services dans le générateur : Microsoft Clarity, Hotjar, LinkedIn Insight Tag et vidéos Vimeo, avec leurs balises bloquées et leur mention dans la politique de confidentialité.
- Tests automatiques (bandeau, générateur, installation npm) lancés sur GitHub à chaque modification.

## 1.2.0 — 2026-12-14

- Installable avec npm directement depuis GitHub : `npm install github:nassih38/kit-legal-web#v1.2.0`, puis `import KitConsent from 'kit-legal-web'`.
- Nouvelle fonction `KitConsent.init(config)` pour démarrer le bandeau depuis un import, sans variable globale. Un second appel remplace la configuration.
- Types TypeScript inclus (`kit-consent.d.ts`).
- Version minifiée `kit-consent.min.js` (environ 4 Ko compressé), aussi servie par le CDN jsDelivr.
- Compatible avec le rendu côté serveur (Next.js, Nuxt…) : l'import ne plante plus hors du navigateur.
- Aucun changement pour les sites qui utilisent déjà `window.KitConsentConfig` et une balise script.

## 1.1.0 — 2026-12-14

- Interface du générateur disponible en anglais : bouton FR / EN, langue du navigateur détectée automatiquement, `#en` ou `#fr` dans l'adresse pour forcer une langue.
- Bandeau cookies disponible en anglais : nouvelle option `langue: 'en'` dans `KitConsentConfig`, et choix « Langue du bandeau » dans le générateur.
- Les mentions légales et la politique de confidentialité restent générées en français.
- README en anglais (`README.en.md`).
- Correction : la ligne de séparation ne traverse plus les titres de section.

## 1.0.0 — 2026-12-14

Première version.

- Générateur de mentions légales : société, entreprise individuelle, association, particulier.
- Générateur de politique de confidentialité selon les données collectées et les services utilisés.
- Bandeau de consentement `kit-consent.js` : refus aussi simple que l'acceptation, choix par catégorie, conservation 6 mois, retrait à tout moment, suppression des cookies refusés, blocage des scripts et iframes tiers.
- Hébergeurs pré-remplis : OVHcloud, o2switch, Hostinger, Vercel.
- Services pris en charge : Google Analytics, Matomo, Pixel Meta, Google Ads, YouTube, Google Maps.
