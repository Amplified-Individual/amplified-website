# Amplified homepage and Jason integration — 2026-12-02

The supplied `amplified-site.zip` is integrated into the existing owner-only Site. `dist/index.html` is the homepage and `dist/jason.html` is the case. The same Site identity and deployment workflow are retained.

## Changes and reasons

| Change | Reason |
| --- | --- |
| Replace the three handwritten homepage cards with a `cases.json` renderer, preserving their original markup/classes and wording. | Availability, destinations, names, and photos must not drift between HTML and data. Only `live` records create links; `coming-soon` records remain plain containers. |
| Add `siteCase` fields to the three existing internal records and export only approved fields with `scripts/sync-cases.mjs`. Use the existing full person IDs. | The internal register is the authoring source; `dist/cases.json` is its generated deployment projection. Internal media paths, permissions, notes, and interview records are excluded. |
| Derive Jason's catalog question from `case-content.js`. | The case headline is not maintained as a second independent copy. Alan and Lola's empty questions stay empty. |
| Stop the homepage animation frame when the photo is off screen, the document is hidden, or reduced motion is active. Listen for preference changes. | The supplied loop continued scheduling frames off screen and could continue following a retained mouse target; its media preference was captured only once. |
| Add click, Enter, and Space behavior to the collaboration groups; preserve focus highlighting inside the teacher-plan link. | The supplied groups handled only hover and focus, and reset their drawing when focus moved to the nested link. Named groups keep the link accessible. |
| Keep keyboard step selection when expanding content moves another row under a stationary pointer. Resume pointer previews on real pointer movement. | Browser QA reproduced a hover event overriding the newly focused keyboard step. |
| Retain the previous case controller, state module, silent portrait asset, feedback associations, and teacher main landmark. | The attachment contained an earlier implementation that would regress silent playback, the paused 1:46 shortcut, teacher scroll/focus/history, and accessible validation. |
| Retain the corrected Range server. | The supplied server misread suffix byte ranges; existing Range regression tests and actual HTTP responses now pass. |
| Redirect previous root case anchors such as `/#teacher` to the catalog's Jason URL. | Adding the homepage should not strand the old case/teacher links. |

## Single-source workflow

Edit `../data/case-register.json` for people and website availability; run `node scripts/sync-cases.mjs`, then `node scripts/sync-cases.mjs --check`. Use `--register /absolute/path/to/case-register.json` in another checkout. Do not edit the generated catalog independently. `live` means accessible inside this private demo and does not imply public permission.

`case-content.js` and `case-state.js` remain the only case-copy and learner-state modules. The homepage does not create another learner state.

## Automated and HTTP checks

- `node --test tests/*.test.mjs`: 23 passed, 0 failed, 0 skipped.
- `python3 -B -m unittest discover -s tests -p 'test_*.py'`: 3 passed.
- `node scripts/sync-cases.mjs --check`: passed against the internal register.
- Homepage, Jason page, and catalog return HTTP 200. Both video assets return HTTP 206 for byte requests; suffix ranges return the correct final 100 bytes.
- Local relative asset and page links resolve to files.
- Supplied homepage inline CSS, case stylesheet, case copy module, case HTML text, non-card homepage text, all 21 supplied assets, and `HOME_NOTES.md` are unchanged. Rendered card data preserves the supplied names, affiliations, photos, text, and statuses. IDs are aligned with the register.

## Browser acceptance

| Check | Result |
| --- | --- |
| Homepage live and coming-soon card labels and link semantics | Passed; Jason links to `jason.html`, Alan and Lola have no anchor. |
| Automatic lens motion, mouse following, off-screen freeze | Passed in the browser, with DOM-backed transform observations. |
| Reduced motion on initial load and live preference change; document/page-cache suspension | Passed in automated controller tests using browser API doubles. The operating-system preference was not toggled during this run. |
| Yellow steps: pointer hover, keyboard focus/Enter, click, visible focus | Passed, including the stationary-pointer regression after its fix. |
| Pink ways: pointer hover, focus, Enter/Space, click; nested plan link | Passed. |
| Homepage responsive layout | Passed at 390, 320, and 768 CSS pixels; no horizontal overflow. |
| English default; silent portrait does not freeze evidence choices | Passed; portrait source has no audio track and is muted/default-muted. |
| At most two choices, deselection, optional reason, frozen starting record | Passed in browser and state tests. |
| Skip route | Passed; initial/unsure stances remain available and the card does not invent a before/after comparison. |
| Keep and unsure positions | Passed with reasons; existing regression tests also cover revise and invalid stance changes. |
| Missing stance/reason | Passed; readable feedback, invalid associations, and focus on the missing control. |
| Reflection card live edits, literal student text, next step, and export | Passed; no script element was created. The actual downloaded file contains the current explanation/next step, not the previous version. |
| Five chapter seeks and summaries | Passed at 0, 31, 58, 94, and 106 seconds, without starting playback. |
| Playback highlighting and path shortcut | Passed; active chapter follows playback; the path shortcut seeks to 106 seconds and pauses. |
| Locale switch | Passed; choices, baseline reason, reflection reason, next step, stance, card visibility, and video time survive Chinese/English switches. |
| Teacher entry and return | Passed through the hero, header, and direct hash; hero pauses; return restores the exact captured scroll position and typed answers. |
| Four teacher walk buttons | Passed for `top`, `judge`, `watch`, and `reflect`, including destination focus and hash. |
| Teacher download language | Passed; actual English and Chinese files match their deployed source files byte for byte. |
| Browser back/forward and old root teacher URL | Passed. |
| Cross-page links | Passed: homepage → Jason; homepage plan → Jason teacher; Jason brand → homepage. |
| Case/teacher mobile layout | Case passed at 390 and 320 pixels; teacher passed at 390 pixels, with no horizontal overflow. |
| Refresh privacy behavior | Passed; answers, selection, and card clear on reload. |
| Browser console errors | None observed. |

Keyboard operation and the accessibility tree, labels, landmarks, validation associations, selected/current states, and visible focus were checked. Full spoken VoiceOver/NVDA output was not tested. iOS Safari real-device verification remains deferred at the user's earlier request.

## Evidence

Detailed browser observations, actual-download comparisons, HTTP Range responses, preservation checks, and screenshots are in `../evidence/home-integration-2026-12-02/`. Deployment metadata is recorded outside the deployable directory. These QA files and the private register are not included in the static deployment archive.
