# Kit Légal Web

**Legal notice, privacy policy and cookie consent banner for French websites, in a few minutes.**
Free, open source, no sign-up. Nothing is sent anywhere: everything is generated in your browser.

👉 **Try it online:** https://nassih38.github.io/kit-legal-web/#en

[![version](https://img.shields.io/github/v/release/nassih38/kit-legal-web)](https://github.com/nassih38/kit-legal-web/releases) [![jsDelivr](https://data.jsdelivr.com/v1/package/gh/nassih38/kit-legal-web/badge)](https://www.jsdelivr.com/package/gh/nassih38/kit-legal-web) [![tests](https://github.com/nassih38/kit-legal-web/actions/workflows/tests.yml/badge.svg)](https://github.com/nassih38/kit-legal-web/actions/workflows/tests.yml) [![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

🇫🇷 *Version française : [README.md](README.md).*

---

## Why this project?

Every public website in France must display a legal notice (*mentions légales*, required by the LCEN law), and most must also explain how they process personal data (GDPR). As soon as a site uses Google Analytics, a YouTube embed or an advertising pixel, it needs a consent banner that follows the rules of the CNIL, the French data protection authority: **rejecting must be as easy as accepting**.

Existing tools are often paid, heavy, English-only for the legal side, or nudge visitors toward "Accept all". Kit Légal Web does the essentials, without dependencies or subscriptions.

## What you get

| Tool | Result |
|---|---|
| **Legal notice** (*mentions légales*) | A page adapted to your status: company, sole trader / micro-entreprise, association or private individual. Missing mandatory information is highlighted. |
| **Privacy policy** | Purposes, legal bases, retention periods, recipients, transfers outside the EU, cookies and data subject rights, based on the services you tick. |
| **Cookie banner** | A lightweight script (about 4 KB minified and gzipped, no dependencies) with "Reject all", "Customize" and "Accept all" at the same level, in French or English. |

The generator interface is available in French and English. The legal notice and privacy policy are generated **in French**, since they are meant for websites aimed at French visitors.

### The banner

- "Reject all" and "Accept all" buttons with the same size and style.
- No tracker before consent: third-party scripts and iframes stay blocked.
- Choice stored for 6 months (the duration recommended by the CNIL), then asked again.
- Per-category choices: analytics, advertising, external content.
- Floating "Cookies" button and a "Manage cookies" link to change your mind at any time.
- When consent is withdrawn, the related cookies are deleted and the page reloads.
- Blocked YouTube and Vimeo videos and Google Maps show an "Allow and show" placeholder.
- Google Consent Mode v2 support: consent signals are sent to Google Analytics and Google Ads.
- Keyboard accessible, dark mode friendly.

## Usage

### 1. Generate your texts

Open the generator (online or `index.html` on your computer), fill in the form, then copy or download each document.

### 2. Install the banner

Paste the code given by the generator just before `</body>`, on every page. It looks like this:

```html
<script>
window.KitConsentConfig = {
  langue: "en",
  nomSite: "My Bakery",
  politiqueUrl: "/privacy.html",
  couleur: "#8a3b12",
  categories: [
    { id: "mesure-audience", nom: "Analytics", description: "…", cookies: ["_ga", "_gid"] }
  ]
};
</script>
<script src="kit-consent.js"></script>
```

#### With npm (React, Vue, Svelte, Astro, Next.js…)

```bash
npm install github:nassih38/kit-legal-web#v1.3.0
```

```js
import KitConsent from 'kit-legal-web';

KitConsent.init({
  langue: 'en',
  nomSite: 'My Bakery',
  politiqueUrl: '/privacy',
  categories: [
    { id: 'mesure-audience', nom: 'Analytics', cookies: ['_ga', '_gid'] }
  ]
});
```

TypeScript types are included. During server-side rendering (Next.js, Nuxt…), the import does nothing and does not crash: the banner starts in the browser.

#### From a CDN

```html
<script src="https://cdn.jsdelivr.net/gh/nassih38/kit-legal-web@1/kit-consent.min.js"></script>
```

Put the `window.KitConsentConfig` configuration just before it, as in the example above. You can also copy `kit-consent.min.js` (4 KB gzipped) to your own server, which is best for your visitors' privacy.

### 3. Block third-party services until consent

Add `type="text/plain"` and `data-consent="<category>"` to your scripts:

```html
<script type="text/plain" data-consent="mesure-audience" async
        src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
```

For a video or a map, replace `src` with `data-src`:

```html
<iframe data-consent="contenus-tiers"
        data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"></iframe>
```

And add a link to your footer:

```html
<a href="#" data-kc-ouvrir>Manage cookies</a>
```

### JavaScript API

```js
KitConsent.init({ … });                  // starts the banner (npm install)
KitConsent.ouvrir();                     // reopens the choice panel
KitConsent.choix();                      // { "mesure-audience": true, … } or null
KitConsent.accepte('mesure-audience');   // true / false
KitConsent.reinitialiser();              // clears the choice and reloads the page

document.addEventListener('kitconsent:change', (e) => console.log(e.detail.choix));
```

### Configuration options

| Option | Default | Purpose |
|---|---|---|
| `langue` | `"fr"` | Banner language: `"fr"` or `"en"` |
| `nomSite` | `"Ce site"` / `"This website"` | Site name shown in the banner |
| `politiqueUrl` | none | "Learn more" link |
| `couleur` | `#1f3fbf` | Button color |
| `categories` | `[]` | Categories that require consent (`id`, `nom`, `description`, `cookies`, `google`) |
| `dureeJours` | `182` | How long the choice is kept, in days |
| `boutonFlottant` | `true` | Shows the floating "Cookies" button |
| `titre`, `texte`, `texteBouton` | default texts | Custom texts |
| `cleStockage` | `"kit-consent"` | `localStorage` key |

### Google Consent Mode v2

Google requires Consent Mode v2 signals to use Google Ads with visitors in Europe. Add to each category the signals it grants:

```js
categories: [
  { id: 'mesure-audience', nom: 'Analytics', cookies: ['_ga'], google: ['analytics_storage'] },
  { id: 'publicite', nom: 'Advertising', cookies: ['_gcl'], google: ['ad_storage', 'ad_user_data', 'ad_personalization'] }
]
```

The banner sends `consent default` (everything denied), then `consent update` based on the visitor's choices, **before** activating the blocked Google tags. The generator adds these signals automatically when you tick Google Analytics or Google Ads.

Google tags stay blocked until consent ("basic" mode), which matches the CNIL's position.

## Services supported by the generator

Google Analytics, Matomo, Microsoft Clarity, Hotjar, Meta Pixel (Facebook), Google Ads, LinkedIn Insight Tag, YouTube and Vimeo videos, Google Maps. For any other service, add `type="text/plain"` and `data-consent="<category>"` to its tag.

## Development

The kit has no dependencies. To work on it, you need Node.js:

```bash
npm install                       # dev tools (terser, Playwright)
npx playwright install chromium   # browser for the tests
node build.js                     # builds index.html, kit-consent.js and kit-consent.min.js
npm test                          # runs the tests
```

- `src/kit-consent.js`: the banner (ES5, works in old browsers)
- `src/app.html`: the generator
- `build.js`: inserts the banner into the generator and outputs `index.html`, `kit-consent.js` and `kit-consent.min.js` at the root
- `kit-consent.d.ts`: TypeScript types
- `test/`: automated tests, run on GitHub on every change

## Limits

Kit Légal Web is **a drafting aid, not legal advice**. It does not generate terms of sale and does not cover every specific case (regulated professions, health data, minors, etc.). Always proofread the generated texts and, if in doubt, consult a legal professional or the [CNIL](https://www.cnil.fr) documentation.

## Contributing

Legal fixes, new hosting providers, new services and translations are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) (in French; issues and pull requests in English are fine too).

## License

[MIT](LICENSE) © 2026 Nassih
