# wakemint.app

The website for [Wakemint](https://wakemint.app/), the app that shows Paddle sellers their sales
and revenue in the Mac menu bar, in widgets and on iPhone and iPad. Built like mailkin-site.

Eleventy 3. Source in `src/`, output in `_site/`. Every push to `main` is built, checked and
deployed to GitHub Pages by `.github/workflows/pages.yml` (Settings › Pages › Source: GitHub Actions).

```bash
npm ci
npm run serve    # http://localhost:8767
npm run build && npm run check
```

- `src/_data/site.js`: facts (versions, minimum OS, App Store). Version and date come from `appcast.xml`.
- `src/_data/faq.js`: questions for /faq/ and the home page.
- `appcast.xml`: the Sparkle update feed for the direct-download Mac build, served unchanged at
  `wakemint.app/appcast.xml` (the app's `SUFeedURL`). `wakemint/scripts/build-direct.sh` prints the
  item to add for each release.
- `assets/`: CSS, analytics (cookieless, first-party through `/_e`, the edge-analytics Worker), icons.
- `static/`: copied to the site root.

App Store Connect URLs: support `https://wakemint.app/support/`, privacy
`https://wakemint.app/privacy/`, marketing `https://wakemint.app/`. Paddle's domain review uses
/terms/, /privacy/ and /refunds/.

## Downloads

DMGs live in the R2 bucket `wakemint-downloads`, served at `downloads.wakemint.app` (custom
domain). `Wakemint-<version>.dmg` is immutable and linked from the appcast; `Wakemint.dmg` is the
latest, for the website. `wakemint.app/download` is answered by the edge-analytics Worker, which
counts the download and redirects to `Wakemint.dmg`; `src/download.njk` is a static fallback.
