# Amplified Jason classroom case

A buildless bilingual teaching preview based on the supplied Jason Woodard interview. Serve `dist/` through a static HTTP server with MP4 Range support, e.g. `python3 scripts/serve.py 8000` then open http://localhost:8000. `index.html` is the Amplified home page (inline styles, `home.js` and `home-motion.js`; see HOME_NOTES.md, card data in `cases.json`); the Jason case lives at `jason.html` (`#teacher` opens its educator view). ES modules require HTTP rather than opening the files directly. No account system, backend, analytics, or form submission is used. Reflection writing stays in memory until refresh; learners can download a text copy.

The case offers a constrained evidence choice, an immutable starting record, a real interview excerpt, editorial summaries with seek links, a reasoned keep/revise/undecided response, and a live reflection card. Learners can skip the initial choice. Nothing is scored, and playback is not used as proof of learning. Student-facing summaries and questions are editorial writing, not verbatim quotations. English captions remain an unverified automatic draft.

`dist/case-content.js` holds bilingual editorial content. `dist/case-state.js` contains state transitions and the reflection export. `dist/app.js` connects them to the DOM. `styles.css` holds the visual system agreed in the design conversation (paper for thinking, night for listening). Design decisions and open questions are in `DESIGN_NOTES.md`; image sources and licences in `media-credits.json`.

With Node available, run `node --test tests/*.test.mjs`. After copy changes, run `node scripts/write-teaching-notes.mjs` and `node scripts/update-static-copy.mjs` to refresh the downloads and default (English) HTML text. The page can still present its context and video if JavaScript is unavailable.

`media-provenance.json` records the local excerpt boundaries. Source media, consent records, the full automatic transcript, and internal project notes are kept outside the deployable `dist` directory.

## Case catalog and deployment

The existing internal `../data/case-register.json` is the authoring source for people and case availability. Its `siteCase` fields contain the approved homepage metadata; the person ID and name are taken from the same record. Jason's case question is derived from `case-content.js`, not retyped. `dist/cases.json` is a generated, explicitly allowlisted projection fetched by the homepage. Do not edit it independently.

Run `node scripts/sync-cases.mjs` after registry changes, then `node scripts/sync-cases.mjs --check` and `node --test tests/*.test.mjs` before packaging. Use `--register /absolute/path/to/case-register.json` when the internal register is elsewhere. It is deliberately excluded from Site source and deploy archives. `live` means available within this owner-only demo; it does not change public-release permissions in the internal register.

Reuse the project in `.openai/hosting.json` and package its `dist/` through the existing Sites source workflow. Keep the Site owner-only. The silent portrait asset and existing case controller/state regression fixes are retained from the previous deployment.
