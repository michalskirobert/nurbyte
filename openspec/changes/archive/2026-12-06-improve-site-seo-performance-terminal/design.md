# Design

## Context

The assigned checkout is `hotfix/1.0.1/seo-performance-terminal` from deployed master `44c83668d09d7d6f5e29a800396c1f4608e17123`. The user accepted 1.0.0 as the version baseline for this work. That commit has package version 0.1.0, and the user's uncommitted package change already records 1.0.0. Use the clean commit for before measurements and identify the runtime by SHA or verified tree.

`src/app/page.tsx` composes the intro, navigation and five home sections. `src/components/Home/HeroTerminal.tsx` currently renders a timed per-character transcript and smooth-scrolls the terminal on each update. The home loads responsive scene backgrounds and hero sprites, and `src/app/layout.tsx` includes shared font preloads, JSON-LD, display initialization and Vercel instrumentation. The two product pages already override route metadata, and Hosts Editor renders release-backed downloads with a 30-minute revalidation interval. These are inspection points for evidence, not findings about the deployed runtime.

## Goals / Non-Goals

- Keep the crawlable content and navigation server-rendered, and isolate the new client behavior to the existing terminal.
- Choose changes from a verified baseline, preserve art direction and preserve the existing `src/` and SCSS structure.
- Scope the release to the marketing site. Search marketing campaigns, product/application redesign, dependency upgrades, API/schema changes and a general styling migration are outside this patch.

## Decisions

### Terminal interaction

- Use the matching viewports of the deployed NurByte home as the visual reference for composition, colors, typography, terminal footprint and existing content. Use Cyberpunk 2077 terminal conventions as a reference for a compact status line, visible command choices and immediate output in the existing panel. The UI reference review before implementation should agree the resting, focused, success and invalid-command states on desktop and mobile. Use original NurByte copy and assets.
- Reuse the existing terminal frame and tokens. Use one client-side registry and native form, buttons and result links. `help` lists and explains actions, `projects` shows project links, `about` and `contact` surface the existing sections, and `clear` resets the transcript. No navigation on submit. Use the portfolio's existing anchors and product destinations as the source for links.
- Trim input and normalize case before exact command matching. Accept at most 64 characters and retain at most 12 command/result entries. Reject multiline and oversized input without executing a truncated command. Render text with normal escaping and generate navigation links only from the fixed registry. Keep state in memory and make no terminal requests or analytics events containing input.
- Keep the prompt available on first render. If retaining a boot effect, use bounded nonessential presentation that stops when interaction begins and honors reduced motion throughout. Use one polite status update per action and keep the transcript readable without announcing decorative effects. Manage scroll only inside the terminal and do not steal focus or override visitor scrolling. Keep original hero actions outside the terminal.

### Discovery and performance

- Audit rendered and raw production responses before changing source. Start with `src/app/layout.tsx`, product page metadata, `src/utils/constants/site`, `src/app/sitemap.ts`, `public/robots.txt`, and the 404 and social image responses. Centralize URL decisions through existing site constants while retaining route-specific metadata. Check document language, headings, crawlable links, social images and JSON-LD accuracy as part of the same audit.
- Use `https://www.nurbyte.dev` as the production canonical origin for route metadata, public discovery files and site-owned structured data. The production deployment already redirects the apex host permanently to the corresponding www path.
- Measure base and candidate as production builds in matching conditions. Prefer a single remote runner with identical build tooling and fixtures. Separately smoke-check the live baseline and, after approved publication, the deployed SHA. Pin browser, Lighthouse/trace version, viewport, CPU/network preset and cache policy. Use five or more cold runs per route, build and profile with fresh browser contexts. Fix the fixture response and cache state for Hosts Editor, and record a separate live download-link check. Keep traces, request waterfalls, LCP element, LCP/CLS/TBT medians, total and initial JS transfer bytes, and per-run spread. For timing existing interactions, repeat a named action under the same conditions and compare input-to-paint or equivalent comparable browser trace markers. Report field LCP, INP and CLS only when an attributable field sample exists. Use TBT and scripted interactions as lab measurements.
- Check startup overlap across the intro overlay, hero images, scene backgrounds, fonts and animation. Then inspect hydrated work, scroll effects, JS/CSS transfer and product media when the traces justify it. Prioritize visible LCP assets with correct responsive candidates and reserve their space. Defer offscreen work and redundant preloads only after proving dependencies. Preserve image crops, visual detail, intended motion and existing analytics and download contracts. Select the primary mobile home metric from the baseline trace before optimizing. Confirm that gains exceed measurement noise and all regression budgets pass.
- Exercise keyboard and touch flows on the exact candidate. Keep browser acceptance on an authorized isolated remote runner, with Codex Cloud first. Check actual app reachability and build identity independently of browser availability. A Vercel Sandbox or other equivalent remote route requires candidate access and suitable browser controls. Follow runtime recovery for blocked checks and obtain explicit approval before any local Mac runtime fallback.

## Risks / Trade-offs

- A global preload or style change can regress either product page or a mobile scene. Compare matching viewports, readiness, correct mobile assets and layout shift on all public routes.
- Adding controls to the constrained hero may push CTAs off screen or trap focus and scroll. Verify 320 CSS px, tablet, desktop, touch, keyboard and reduced motion while preserving the original flow.
- Intro changes can regress explicit dismissal, session/reload behavior or motion preferences. Record baseline behavior and rerun the existing intro tests and browser scenarios.
- The contact and release-download paths rely on external services. Use synthetic fixtures or authorized stubs for state-changing contact acceptance and deterministic performance. Check the live public release links with read-only requests. Keep existing CAPTCHA, mail and release-fetch semantics.
- Preview protection or global robots changes can accidentally suppress production discovery. Verify the response and effective policy for both contexts. A preview or runner result alone cannot confirm the production host's behavior.
- A new client feature can offset savings and a variable runner can overstate them. Use the fixed budgets and same-runner repeated evidence, and resolve failures before publication.

## Migration Plan

No schema, data migration or API contract update is expected. After plan approval, prepare stable 1.0.1 only inside the approved hotfix candidate. Preserve the user's version correction and unrelated local changes while preparing the scoped candidate. The coordinator obtains explicit approval for the checked publication and deployment plan, including full SHAs, verification and synchronization effects.

Refresh actual remote refs before proposing the release. The assignment has no remote `dev`; verify that condition again before publication. If still absent, present explicit approval for creating and configuring DEV from released master, with expected absent ref, preview/environment implications and verification steps. If `dev` exists, prepare the released-master sync against its exact head. Verify master, the Vercel production deployment and the approved DEV result before cleanup. If production smoke checks fail, record the failing route and candidate and propose the authorized restoration of the known-good Vercel deployment or an approved revert. Handle already published refs separately from deployment rollback.

## Open Questions

- Which measured resource or task dominates mobile home startup, and which of LCP, TBT or attributable compressed load bytes will serve as the primary metric? Decide from the baseline before edits.
- Is the exact candidate runnable in Codex Cloud, and is an equivalent authorized remote environment needed? Decide from runner, browser and app probes at implementation intake.
- Is remote `dev` still absent at release time, and what DEV deployment configuration will the owner approve if creation is needed?
