# Pranjal Srivastav — Portfolio 2
Original editorial design inspired by creative coding and cinematic case-study storytelling. Built with semantic HTML, modular CSS, vanilla JavaScript and an original WebGL signed-distance-field shader. No production dependencies.

## Run
- `npm run dev` (port 4173)
- `npm run build` creates deployable dist.
- `npm run preview` serves the built files.
- `node standalone.mjs` produces dist/portfolio.html for direct offline viewing.
- `npm test` runs source and static build smoke checks.
- Vercel: import this branch, root directory repository root, use configured build and output. Set SITE_URL to your actual deployment URL to emit canonical URL and sitemap. No fake deployment domain is supplied.

## Update
- Edit index.html for bio, contact destinations, projects, and homepage content.
- Edit src/projects.js for case-study details and source links.
- Edit public/profile.txt, replacing it with an approved résumé when available.
- Edit src/style.css for design; src/field.js contains the original shader; src/main.js manages UI interactions.
- Project art is an original architectural illustration, not a screenshot of the applications.
- No private email, personal contact details, formal education, credentials, or live deployment URLs were invented.
- Project summaries are based on documented GitHub readmes and merged PRs, checked 21 Dec 2026. Team project credit is explicit.

## QA
See TEST-REPORT.md. Local sandbox blocked HTTP port binding and Chromium process startup. Full visual device tests and Lighthouse require running the app on a normal development machine. 

## Reference recreation update
The second version uses full-viewport, edge-to-edge case studies and a grainy procedural motion field, minimal navigation, large type and original project-specific visuals.
Run `node replay.mjs` to create a standalone source viewer at dist/code-replay.html. It plays actual source at 30, 35 or 40 WPM, with pause and show-full-file controls. The playback is not a recording of live authoring.
