# Contact terminal follow-up

The correction preserves the scripted home terminal from master `44c83668d09d7d6f5e29a800396c1f4608e17123` and applies interactivity to contact. The archived portfolio proposal records the earlier scope. The active specification is `openspec/specs/contact-terminal/spec.md`.

## Candidate

Working tree based on HEAD `066868fa5bf082f51270c828a6a5154046624118`, committed tree `ac8feb0a5cfb7d62595a7f7dbbe67c5d4606482b`. The uncommitted terminal sources have this scoped manifest SHA-256: `29f4e5cd83e1f0345ea03c2096ace131781b1bc8c7fea0bc4b1c1b30d32d3c5f`. The manifest hashes paths in sorted order, each followed by a NUL and the binary SHA-256 digest of that file:

- `src/components/Contact/ContactForm.module.scss`
- `src/components/Contact/ContactForm.tsx`
- `src/components/Contact/TerminalOutput.tsx`
- `src/components/Home/HeroTerminal.tsx`
- `src/components/Home/index.tsx`
- `src/styles/components/_terminal.scss`
- `src/styles/sections/_home-world.scss`
- `src/styles/utilities/_responsive-foundation.scss`

The five hero and layout files listed above match master byte for byte. The independent character image optimization remains in place. Webpack build ID `4BQ2nAzVmYEpWACn_CeBd`, home HTML SHA-256 `2b0994ade089fe6ebadc77221a3b8d6f10e3b4ea9834f98a0285e33490f4982e`.

## Verification

- **PASS** `yarn test` (34/34), `yarn lint`, `yarn typecheck`, `yarn build --webpack`, `openspec validate contact-terminal --strict` and `git diff --check`. The OpenSpec CLI emitted Node's experimental proxy warning.
- **PASS** Brave Playwright desktop, 1440 × 900. The original hero showed `nurbyte. terminal` and typed `git pull`, with zero input controls. The contact label and required marker shared a line. Three invalid name submissions left one error, the value and the field focus. The error cleared on editing. Topic arrows, email and message validation, keyboard focus, multiline review and editing all worked. The intercepted contact API returned 503 and then 200. Both requests contained the intended data and the terminal completed after the successful retry.
- **PASS** Measured contrast against the live contact screen background was 17.50:1 for the name label, 13.31:1 for the required marker and 5.58:1 for the validation error. The sound button measured 26 px high on desktop.
- **PASS** Brave Playwright recorded incremental prefixes including `N`, `Na`, `Nam`, `Name`, `Name s` and `Name sa` before the complete `Name saved.` line. The sound button started off. Activating it generated five Web Audio oscillator starts during the confirmed response. Muting stopped subsequent oscillator starts. Sound generation and control were verified programmatically. Acoustic timbre was not evaluated by listening.
- **PASS** Brave Playwright touch context, 320 × 740 with reduced motion. The existing mobile hero hide rule applied. The document width remained 320 px and the terminal was 284 px wide. The required marker shared a line with its label. The tap-through contact flow completed. The response appeared in full immediately and the browser registered zero oscillator starts with reduced motion, even after enabling sound.

Playwright routed the homepage and Next static bundles from the exact local webpack build. It intercepted the contact POST, so there was no live SMTP delivery. The development server on port 3000 served the route, but the development response did not hydrate during the probe and HMR reported a WebSocket failure. Vercel Sandbox listed zero running environments for project `nurbyte`. The webpack client evidence does not establish development-server hydration.
