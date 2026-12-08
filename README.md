# CardBal website

The public CardBal landing page for **cardb.al**. Repository: [iebb/cardbal-website](https://github.com/iebb/cardbal-website). Production and default branch: `master`. The native Git deployment target is the static **Cloudflare Pages** project `cardbal-website` in **Kitta Labs**.

## Build and preview

```sh
npm run build
npm run dev
```

Open `http://127.0.0.1:4173`. Node.js 22 or later is required; `.node-version` selects Node 22 for Pages builds. The build has no npm dependencies. All website assets are included in this repository: card artwork in `src/assets/` and the app icon in `src/icon.png`.

## Automatic deployment

Connect Cloudflare Pages directly to this GitHub repository to build pushes to `master`. Use these Pages build settings:

- Production branch: `master`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root
- Preview deployments: enabled for other branches

After the connection is active, push website changes to `master` to publish them. Cloudflare's native Git integration handles builds and deployment; there are no GitHub Actions workflows or deploy-hook secrets. The output is static `dist/` files, with no `functions/` directory or `_worker.js`. The report API remains at `cardbal.ieb.app`.

Setup status on 2026-10-02: the public repository is pushed and builds successfully. Creating the Git-connected Pages project returned Cloudflare error `8000011` about the Git installation. Dashboard security-key verification and GitHub installation access verification are pending; Git deployment has not yet been activated or verified.

## Design

The site is designed as a transit wayfinding system for a pro card reader: signage black, platform yellow (`--signal`), and one line colour per region (JP, KR, CN, HK, MN, FR). Sections are numbered like station stops (`CB 00`–`CB 07`). The page runs hero → split-flap "Now reading" board → scroll story (one sticky phone, three real screenshots with readouts) → Pro tools (ride history, Ride Map, Transit Atlas, card details) → feature tiles → network map of supported cards → two ways to read (physical card, Apple Wallet Service Mode) → FAQ → closing download sign with App Store and Google Play buttons.

All tokens live at the top of `src/site.css`. Motion respects `prefers-reduced-motion`, and every section reads in full without JavaScript; `src/site.js` only adds the board animation, scroll story, reveals, menus, and section highlighting.

## Languages and content

Each language has a complete, indexable static page, including its demo, FAQ, metadata and alternate links:

- `/en/` — English
- `/zh/` — Simplified Chinese
- `/ja/` — Japanese
- `/ko/` — Korean
- `/mn/` — Mongolian (Cyrillic)

Each language also has a support page at `/{lang}/support/`: the support email (`support@ieb.app`), what to include in a report, links to station reports, the Telegram group (`t.me/cardbal`), GitHub issues and the privacy policy, and quick fixes for common reading problems. The App Store listing uses it as the support URL in every listing language, and every footer and the FAQ link to it.

Each language also has the app's privacy policy at `/{lang}/privacy/`: twelve numbered sections covering on-device reading, online checks with card operators (Octopus Online, Lignes d’Azur), Help Improve Korean Cards, station reports, Firebase Analytics, card artwork, maps, backups, the debug log, platform processing, changes, and the privacy contact (`privacy@ieb.app`). The English text in `src/locales.mjs` is the authoritative version; the other languages are translations that use the app's own setting and button names where the app is localized, and the English names in Mongolian. Every footer and the support page link to the privacy page in the same language.

The Open source tile and the support page's GitHub tile show the repository's star count. `scripts/build.mjs` fetches it from the GitHub API at build time and falls back to the last committed count when the API is unreachable, so the number refreshes with each deployment.

The root includes the complete English page, `/support/` the English support page, and `/privacy/` the English privacy policy. A small inline script in `<head>` (allowed by its SHA-256 hash in the generated CSP) sends all three to a previously selected or supported browser language before first paint. Explicit language URLs always take priority. Language selection remains available without JavaScript, as do the main content, App Store and Google Play links, and expandable FAQs.

Edit `src/locales.mjs`, `src/site.css`, `src/site.js`, and `scripts/build.mjs`. The build rejects any locale whose keys or list lengths differ from English.

Screenshots come from two sources, both recorded in `src/assets/screenshots/manifest.json`:

- `edy`, `climate`, `octopus`: real, unaltered iPhone screenshots from the app's public App Store listing (`6760978958`), used in the scroll story.
- `pro-*`: CardBal 2.4.0 captured on the iPhone 17 Pro Simulator in dark appearance, with the developer's own iCloud-synced cards and the app's masked serial-number setting. They power the hero, the Pro tools section, and the share images. The wallet and card-detail shots show cards with the optional Frosted Header style turned on.

`-640` and `-900` copies are plain downscales for responsive `srcset`. The images show the English interface in every website locale; captions and alternate text are translated. Readout values on the page are transcribed from the matching screenshots. The website does not perform an NFC scan.

Supported cards and standards follow the live App Store and Google Play listings (FeliCa, KS X 6924, T-Union with 300+ city cards, Calypso) and the app's public source ([iebb/TransitICReader](https://github.com/iebb/TransitICReader)) for FeliCa system codes, U-Money, raw data, and read-only Developer Mode probing.

Share images (`src/assets/og/{locale}.png`, 1200×630) are rendered from `scripts/og.mjs` with local Google Chrome. Run `npm run og` after changing hero copy and commit the PNGs; the Pages build only copies them.

`npm run images` (`scripts/images.mjs`, needing ImageMagick, pngquant, cwebp and avifenc) writes AVIF and WebP copies of every screenshot JPEG, 640px AVIF/WebP card artwork, the recompressed icon sizes (32, 96, 180, 192px) and `src/favicon.ico`. Run it after changing a screenshot, card artwork or `src/icon.png`, and commit the results. Pages serve them through `<picture>` with the JPEG or PNG as fallback.

CardBal can read supported Apple Wallet transit cards on another iPhone or Apple Watch when Service Mode is enabled there. The website explains the two-device flow and links to Apple's localized setup guides. Availability and readable information depend on the card and issuer. Japanese Wallet calls the setting Help Mode (`ヘルプモード`).

The website's Mongolian localization does not claim the native app is localized in Mongolian.

The site uses local assets and system fonts (SF Pro and SF Mono on Apple devices), without third-party scripts or cookies. Its privacy links point to the site's own `/{lang}/privacy/` pages, which describe the app's data handling, including Firebase Analytics and optional contributions.

Search and caching: every page carries schema.org JSON-LD (Organization, WebSite and WebPage; the home pages add a MobileApplication with both store links, the support and privacy pages a breadcrumb). The build copies each `/assets/` file a page references to a content-hashed name under `/static/`, served with a one-year immutable cache, and rewrites the page links to them; `/assets/` keeps the unhashed files for older links with a one-hour cache. The sitemap's `<lastmod>` is the last commit touching `src/` or `scripts/`. `_headers` adds HSTS, and `/site.webmanifest` points installs at the store apps. Keep meta descriptions under about 155 characters so search results don't cut them off.

## Custom domain

Attach `cardb.al` under the Pages project's **Custom domains**, with the zone in Kitta Labs. Point the registrar to the zone's assigned Cloudflare nameservers and create the apex CNAME to the project's actual `.pages.dev` hostname. Do not replace email, TXT, or unrelated DNS records. Check both domain validation and public HTTPS after activation.

The original direct-upload project is `cardbal.pages.dev`; the native Git deployment target is `cardbal-website.pages.dev` because Cloudflare does not allow converting a direct-upload project into a Git-connected project. The intended custom domain is `cardb.al`. During the initial 2026-10-02 deployment its registrar delegated to `park1.uwsdns.com` and `park2.uwsdns.com`, with Pages validation pending (`CNAME record not set`). Recheck DNS and domain validation before claiming the custom domain is live.
