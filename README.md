# Pranjal’s portfolio

Edit [dist/content.js](dist/content.js) to change profile details, project links and case studies, room descriptions, credentials, experience and contact destinations. Add approved images to `dist/assets/` and set their paths in the content file. Update the home metadata in `dist/index.html` when changing the name or positioning.

## Preview and deploy

Run `node build.mjs` from this directory to regenerate the static case-study and World routes. Start a local preview with `python3 -m http.server 4173 --directory dist`, then open http://127.0.0.1:4173. Publish `dist/` to a static host that supports directory index files. Sites configuration is in `.openai/hosting.json`. Deployments are private by default.

## Inputs still needed

Role and location, approved portrait, personal bio and story, project screenshots and missing case-study details or outcomes, employment and education, testimonials, credentials, personal collections, résumé, email, LinkedIn, and mentoring and call-booking destinations.

GitHub supplies the documented project facts. Repository entries with sparse documentation use visible placeholders. The hero is original voxel artwork, and the World is a full-screen guided voxel tour with 24 stops, camera controls, a room map, and direct room links. The contact layout uses configured booking and résumé destinations when provided.
