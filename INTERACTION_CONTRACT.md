# Jason case: content and interaction contract

This is a single bilingual classroom case for a professor / ASLI demonstration. The design owner is the user's established Claude design conversation. The approved "workbench" direction (round 2, English first) is now implemented; see `DESIGN_NOTES.md`.

## Experience

1. Establish the person and the classroom change without revealing Jason's later conclusions.
2. Invite a judgment: three minutes to explain learning from an AI-assisted prototype, at most two types of evidence, with a reason. This is an Amplified hypothetical, not an actual student incident.
3. Enter the 2:23 interview. The first explicit entry, playback, or passage selection records the current starting point. Later changes cannot silently overwrite it. The initial exercise is optional.
4. Revisit that record. With a recorded answer, learners can keep, revise, or suspend judgment. Without one, they form an initial view or suspend judgment. No score and no required conversion to Jason's view.
5. Write a reason and specific example, optionally a next evidence-gathering step. Make a reflection card. All subsequent edits must appear in both card and download. Blank reasons prevent export.
6. Teachers can open the activity directly: learning goal, 3+3+6+5 minute sequence, facilitation prompts, observable discussion progress, and a downloadable bilingual note.

## Files and freedom to redesign

- `dist/case-content.js`: all bilingual copy, evidence labels, and timestamped editorial summaries.
- `dist/case-state.js`: pure transitions, frozen starting point, validity checks, latest-answer export.
- `dist/app.js`: DOM wiring and locale rendering. No API requests or stored student data.
- `dist/jason.html`: semantic content regions and accessible controls for the case (`dist/index.html` is the home page, see HOME_NOTES.md).
- `dist/styles.css`: the full visual system (oat wall and pegboard / graph-paper bench / night listening section / wood bench top). `flow.css` has been removed; its rules are folded in.
- `dist/assets/illustrations/`: editorial illustrations; credits in `media-credits.json`.

The designer may change CSS, typography, composition, page rhythm, markup, and interaction presentation. There is no requirement to keep the existing long-page layout. If IDs or `data-*` hooks change, update the controller with them and verify the same behavior. Avoid adding a second parallel source of case text or state.

The controller currently depends on these IDs:

`choices`, `choice-count`, `choice-message`, `choice-instruction`, `note-list`, `before-reason`, `before-locked`, `before-actions`, `watch`, `watch-note-list`, `hero-video` + `hero-toggle` (first-screen silent loop of the same excerpt; always muted, never triggers the starting record, pauses off-screen, in the teacher view, under reduced motion, and once the Listen video plays), `case-video`, `chapters`, `path-seek` (button under the desire-path illustration in Listen; seeks to the last passage, label built from `readings`), `passage-detail` (full summary of the current or selected passage; timeline buttons show the `short` titles), `video-error`, `reflect-title`, `before-summary`, `no-baseline`, `before-choices`, `before-text`, `stance-choices`, `after-reason`, `next-label`, `next-evidence`, `reflection-message`, `create-reflection`, `reflection-card`, `card-before-choices`, `card-before-reason`, `card-position`, `card-reason`, `card-next`, `download-reflection`, `educators` (now a `<section>` shown as a separate view, not a `<details>`), `lesson-plan`, `download-teacher`, plus section ids `top`, `story`, `judge`, `reflect`.

Attributes: `data-lang`, `data-i18n`, `data-i18n-placeholder`, `data-i18n-alt`, `data-i18n-aria`, `data-enter-interview`, `data-open-teacher`, `data-close-teacher`, `data-walk` (teacher class walk-through), `data-step` (header progress marker). Evidence buttons and passage buttons are generated with `data-choice` / `data-chapter`. `body[data-view]` is `case` or `teacher`; `#teacher` in the URL opens the teacher view.

## Acceptance checks

- English is the default (`lang: 'en'` in `app.js`; static HTML defaults are English). The Chinese copy is a placeholder to be rewritten natively, not translated.
- Both languages work. Changing languages preserves typed answers, choices, reflection state and video position.
- Maximum two evidence choices; deselecting allows another. Keyboard and screen-reader labels work.
- Entering the interview preserves the starting record; returning does not rewrite it.
- Skip the initial task: reflection remains usable without claiming a before/after change.
- Keeping a judgment and withholding judgment are valid responses with reasons.
- Missing answers receive focused, readable feedback. Generated card edits and downloads match the latest answers.
- Passage links seek without forcing playback. Native video controls and English VTT captions remain available.
- Teacher entry opens its own view (header link, first-screen link, or `#teacher`), and "Back to the case" returns to the same scroll position with answers intact. Walk-through buttons jump to each chapter. Downloads follow the selected language.
- During playback the current passage is highlighted.
- At 390 px there is no horizontal overflow. Keyboard focus is visible and touch controls remain usable.
- Student text is rendered as text; it is never inserted as HTML, sent to a server, or auto-saved to persistent storage.

Run `node --test tests/*.test.mjs`. For local playback/seek QA, `python3 scripts/serve.py 8000` serves `dist/` with Range support. After copy changes, run `node scripts/write-teaching-notes.mjs` and `node scripts/update-static-copy.mjs`. Serve `dist` with MP4 Range support for playback/seek QA. No build step or third-party JS dependency is required.

## Source constraints

Only the approved 2:23 excerpt belongs in this demo. Automatic English captions and bilingual editorial summaries remain unverified drafts. Summaries are not quotations; the discussion scenario and teacher activity are editorial. Do not invent a student, a product, grades, course adoption, or measured outcomes. The excerpt is one educator's experience, not a universal conclusion about learning.

Do not include the full original interview, other interviewees, account credentials, deployment identity, private project memories, or unrelated transcripts in a design upload. Preserve the current owner-only Site audience when the implementation returns to Codex for integration.
