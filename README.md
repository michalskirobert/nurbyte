# NurByte Software Lab

Existing NurByte website: Next.js 16.3.6 App Router, React 19.1.1, TypeScript and Yarn 4.12.0. The established dark/gold arcade design, artwork, Lady interactions and homepage intro are retained.

## Local development

Use Node.js 22+ and Corepack (validation used Node.js 24.22.1):

```bash
corepack enable
yarn install --immutable
cp .env.example .env.local
yarn dev
```

Set SMTP and CAPTCHA values privately; do not commit credentials. Product pages and the homepage can build without SMTP configuration. Contact and feedback delivery require configuration at runtime.

## Validation

```bash
yarn test
yarn lint
yarn typecheck
yarn build
yarn start
```

Tests use Node's test runner and the existing TypeScript dependency. Network and SMTP behavior are mocked where necessary; tests send no real email and do not edit system hosts.

## Release downloads

`src/server/github/downloads.ts` fetches the official latest stable GitHub release server-side with a four-second timeout and 30-minute Next.js revalidation. `release.ts` validates response shape, stable tags, repository URLs, same-release asset URLs, explicit architectures and supported package formats. Unknown packages are omitted rather than guessed. All displayed download URLs come directly from the GitHub response.

Release metadata is streamed inside a Suspense boundary; unavailable metadata produces an explicit official-releases fallback. SoftwareApplication data is built from that same result. The version inside the old 2.2.0 screenshot is identified as a screenshot version, not the current release.

Run on a Next.js server or compatible managed hosting with persistent Next.js caching/ISR support. Static export is not suitable for runtime release refresh. ISR is request-driven and may serve the previous cached response while revalidation runs; it is not an exact background publication timer. Do not add a deployment-only fixed version or a second browser-side release fetch.

## Documentation and product identity

- `/hosts-editor#installation`: macOS, Windows, Linux and troubleshooting.
- `/hosts-editor#macos-security`: direct, refresh-safe macOS approval guidance, outside collapsed details.
- `/docflow`: document workspace overview; the application remains at `https://docflow.nurbyte.dev`.
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`: public crawlable indexes.

The current site is English-only. This revision preserves that architecture and does not add a localization framework.

## Deployment

No deployment is performed by this package. Preserve existing production environment values. Review `AUDIT-REPORT.md` before deployment, especially the production www redirect, Lighthouse/native-device limitations and desktop-app boundary. See `docs/HOSTS-EDITOR-UPDATE-MANAGER.md` for the separate desktop implementation specification.

## Typography and recovery

The three existing arcade families are served locally from `public/assets/fonts` with their OFL licenses. `src/styles/base/_fonts.scss` owns the font faces; `src/styles/abstracts/_variables.scss` owns typography aliases. Use Pixelify Sans for headings, Press Start 2P for short HUD labels, the system family for body text, and a system monospace stack for terminal content. Do not redefine these root aliases in section styles.

The homepage imports its scene stylesheet. The custom 404 page owns scoped page and mascot modules, so it never relies on loading the homepage first. Shared branding and the recovered project cards and technology panel use scoped modules.

After a production build, run `node scripts/check-build.mjs` to check generated HTML, metadata, anchors, asset paths, intro isolation, documentation, and the 404 stylesheet/mascot regression. `docs/recovery-responsive-checks.json` records Chromium viewport checks; these are not native Safari/iOS tests or Lighthouse scores.

## Final UX polish

`UX-POLISH-REPORT.md` describes the scoped background, contrast and intro changes and their validation. `HomeBackground` blends the existing scene assets in one viewport layer. It enables only after image decode; the original section backgrounds remain the fallback. Scroll updates use opacity and integer-pixel transforms, with cached section offsets, mobile limits and reduced-motion support.

Display mode remains `light` (the original normal artwork mode) or `contrast`, persisted under `nurbyte-display-mode` in localStorage and applied to the root element before paint. Shared tokens also load on direct product and 404 visits. Component defaults are retained as CSS variable fallbacks.

The branded homepage intro records `nurbyte:intro:seen=1` in sessionStorage only after a successful animation and exit. Returning in the same tab skips it before paint. The existing hero-ready synchronization and timeout remain; the timeout does not mark an unsuccessful intro complete. Storage denial falls back to bounded playback.

The latest behavior is documented in `SCROLL-DRIVEN-BACKGROUNDS.md`: section-edge gradients remain removed, shading stays shared, and background progress is linked directly to scrolling. Stopping holds the exact blend; reversing retraces it.
