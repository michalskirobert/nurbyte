# Proposal

## Why

NurByte has a production baseline for measuring how the site loads and how search engines discover its content. The home hero terminal currently plays a scripted transcript. Give visitors a way to explore the portfolio from that terminal while preserving the existing design, navigation and product flows.

## What Changes

- Audit and fix confirmed technical SEO issues on the home and product pages. Verify the served HTML, metadata, discovery endpoints, links and 404 behavior.
- Profile the production baseline and optimize verified bottlenecks in startup, resource loading and motion. Compare the same routes and device profiles before and after the change.
- Add a keyboard- and touch-operable portfolio terminal using the existing hero styling and the terminal interaction cues of Cyberpunk 2077. Keep the primary portfolio actions available throughout the interaction.
- Verify desktop, mobile, reduced motion and keyboard behavior. Preserve the existing public routes, contact contract and product download behavior.

## Capabilities

### New Capabilities

- `public-site-discovery` — Canonical discovery and indexability for public marketing routes.
- `public-site-performance` — Measured production loading and interaction performance while preserving the presentation and flow.
- `portfolio-terminal` — Accessible, local portfolio exploration from the home hero.

### Modified Capabilities

## Impact

- The Next.js App Router metadata, sitemap, robots rules, public routes, initial media loading, client effects and home terminal styling are the audit surface.
- Stable patch target is 1.0.1. The accepted version for the baseline is 1.0.0. The deployed master commit contains package version 0.1.0 and the owner already has an uncommitted package version correction to 1.0.0.
- No database migration or API contract change is expected. Production publication and synchronization to DEV require the checked Git release plan.
