# Dev server follow-up

- The reported Turbopack panic log says resolving `../.codex` leaves the filesystem root. The user also reported a CSS module purity error involving `video`; the module source contains no unscoped `video` selector.
- Changed `yarn dev` to use Next.js webpack, avoiding the affected Turbopack development pipeline. Production build settings are unchanged.
- `yarn build --webpack` completed, including CSS compilation, type checking and static page generation.
- `yarn dev` could not be verified in this execution environment: binding port 3000 failed with `listen EPERM`. Browser verification of the development server remains outstanding on a machine that permits listening on a port.
