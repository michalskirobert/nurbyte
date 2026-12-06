# Tasks

## 1. Baseline and acceptance setup

- [x] 1.1 After plan approval, record the clean baseline SHA, deployed URL, local change boundaries and exact runner identity. Confirm the remote runner can build and serve the assigned repo and the browser can open that build. Record the probe and result and apply runtime recovery if either fails.
- [x] 1.2 Review the live home hero at 320 CSS px, phone, tablet and desktop with the intended user flow, and agree the NurByte visual reference and Cyberpunk-inspired terminal states before edits. Capture the starting layout, intro behavior, keyboard focus, touch paths, and standard and reduced motion behavior.
- [x] 1.3 Audit raw and rendered responses for the three canonical routes, discovery endpoints, social images and unknown path. Record expected URLs, actual status and indexing directives, relevant content and structured-data issues. Check the nonproduction indexing policy if the runner exposes a preview.
- [x] 1.4 Run and retain the repeatable baseline for `/`, `/docflow` and `/hosts-editor` in mobile and desktop profiles as specified. Record the observed bottleneck and preselect the primary mobile home metric before source edits.

## 2. Discovery and loading improvements

- [x] 2.1 Fix confirmed discovery issues using the approved www canonical origin, route metadata and discovery endpoints. Recheck direct responses, crawlable links and content with JavaScript disabled, social asset responses, JSON-LD, production versus preview indexing, sitemap and 404 semantics. Verify the existing production redirect from the apex host.
- [x] 2.2 Implement the measured startup optimization and verify the relevant before/after request or trace change. Compare home and product asset rendering and viewport behavior to the baseline. Verify intro dismissal and session behavior before accepting any intro change.
- [x] 2.3 For changes to shared loading, motion or layout, check a representative consumer as well as the affected route. Keep the existing download contracts, public routes, contact validation, and navigation intact. Rerun applicable existing unit tests for each changed area.

## 3. Portfolio terminal

- [x] 3.1 Implement the bounded local command registry, prompt, command controls, transcript and real links within the current hero. Verify `help`, `projects`, `about`, `contact`, `clear`, case/whitespace, invalid input, oversized or multiline input, repeated submissions, reset and absence of command-triggered I/O.
- [x] 3.2 Implement keyboard, touch and reduced-motion behavior using the existing styles and controls. In the exact candidate browser, type, submit, tap, follow result links, clear, tab out, resize and scroll. Verify visible focus, contrast, status announcement, static reduced-motion output, initial CTA access, no page overflow at 320 CSS px, and the agreed desktop and mobile composition.

## 4. Integrated candidate verification

- [x] 4.1 Run `yarn lint`, `yarn typecheck`, `yarn test` and `yarn build` on the scoped stable 1.0.1 candidate. Record tool versions, exit status, material warnings and the exact verified tree.
- [x] 4.2 Repeat the matched performance runs on the finished candidate. Record raw runs, medians, traces, measurable gain and the regression budget comparison for all three routes. Resolve any failed gate before presenting the release.
- [x] 4.3 Exercise the browser regression matrix on the exact candidate. Open direct URLs and recover from 404. Dismiss or bypass intro through the same available flows. Use header links, hero CTAs, mobile menu, project carousel and details, Tech Inspector and contact form. Check focus restoration and synthetic contact validation and submission against an authorized fixture. On each product route use the primary actions and back links. Verify Hosts Editor download selectors, links and fallback with controlled data and verify the public release-link destinations read-only.
- [x] 4.4 Obtain the required independent review of the exact candidate and evidence. Resolve findings and record the passing checks, full candidate SHA or verified tree, and remaining gaps. Keep checks open when a runtime dependency blocks evidence.

## Workflow follow-up

- Archive the approved and completed OpenSpec change and verify the archive. Recheck candidate identity and any impacted gates after packaging the scoped commit.
- Present the checked hotfix publication plan for explicit approval with the exact repository, stable version, source, expected master and DEV refs, verified evidence, Vercel deployment effects and rollback path. Include separately approved DEV creation/configuration if the remote ref remains absent.
- After approved publication, verify the released master SHA and Vercel production deployment, repeat read-only smoke tests on the public routes and discovery endpoints, and verify approved DEV synchronization before scoped cleanup.
