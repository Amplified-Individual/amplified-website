# Amplified home page (dist/index.html)

Approved direction, English first. Static HTML with one inline script; it shares fonts and the favicon with the Jason case but has its own inline styles. The case lives at `dist/jason.html`; its "Amplified" brand links back here.

## Sections, top to bottom
1. **Hero**: the question "What does AI amplify in a person, and what should remain *our own?*", one short line, one button. Below, a full-width 1917 photograph (Gamble, *Water Carriers*). A circular lens drifts between six people (2.6 s move, 2.4 s rest). Inside the lens is the hand-coloured lantern slide of the same moment, aligned pixel-for-pixel and enlarged 1.35x. A mouse pointer steers the lens. It pauses off-screen and stays still under reduced motion.
2. **The cases** ("One person *at a time.*"): portraits in circles, which grow slightly on hover. Jason links to `jason.html`; Alan and Lola show "Coming soon". The data contract for these cards is `dist/cases.json`, the intended single source when the cards become data-driven.
3. **How a case works** (yellow band): three step buttons. Hover, focus or click lights the matching shape in the ink drawing (`data-g` = hear / note / back).
4. **The idea**: "A.I. = Amplified *Individual*", one line, and one water carrier cropped from the hero photo in an arched frame.
5. **Work with us** (pink band): two ways. Hovering either one lights its side of the bridge drawing (`class` / `make`, with `bridge` as the default).
6. **Where we are**: three honest lines (Now / In progress / Next).
7. **Closing line** and **footer** with photo credits.

## Rules
- Keep text short: one line per idea; no extra paragraphs.
- Red `#C9432F` is only for action and emphasis. Yellow `#F2D46A` and pink `#F2AAC5` appear only as full bands.
- Lora is used for display, DM Sans for everything else.
- Photographs show real people and moments. Drawings show ideas and processes.

## Still open (do not invent)
- **Contact email**: `amplified.team@example.com` is a placeholder in the "Get in touch" button.
- **Alan and Lola**: one-line case questions; they should confirm their photos and titles.
- **Full-resolution Gamble images**: the current images are 1200 px downloads. Replace them with the Full-Res JPGs and re-run the alignment (scale and offset noted in `media-credits.json`).
- **"Who we are" line and adviser name**: pending the owner's decision.
- **Chinese version**: to be written natively, not translated, after the case copy.
