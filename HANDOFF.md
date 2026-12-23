# HANDOFF — Christmas greeting card

## Repository

- Workspace: `E:\PersonalProjects\Mai`
- Remote: `https://github.com/Frost1412/Hi_Mai.git`
- Branch: `main`
- Latest commit: run `git log -1 --oneline`
- Live site: `https://frost1412.github.io/Hi_Mai/`

## Completed experience

The page is a static GitHub Pages Christmas greeting site built with `index.html`, `styles.css`, and `script.js`.

### Atmosphere and layout

- Added a generated snowy Christmas village hero background.
- Added animated garland lights, full-page snowfall, stars, moonlight, and a snow layer near the bottom of the viewport.
- Desktop layout places the title on the left, the card in the center, and the scene note on the right.
- Mobile layout keeps the title above the card and gives the card priority.
- Added responsive sizing and reduced-motion support.

### Card cover

- The initial card is a tall pink cover with a luxury stationery style.
- Replaced the old flat CSS gift box with the generated asset `assets/pink-gift-box.webp`.
- The gift box uses pink velvet, champagne-gold ribbon, pearls, crystals, and a layered bow.
- The cover includes pink paper gradients, a luxury ornament overlay, gold inner border, and decorative corners.

### Card opening

- Clicking the initial card darkens and blurs the surrounding scene.
- The same visible cover moves to the center first, then rotates away to reveal the inside spread.
- The timeline is about 1.2 seconds total.
  - 480 ms for the fly-in stage.
  - 720 ms for the opening stage.
- The inside card is revealed behind the rotating cover to prevent a blank transition.
- Escape, backdrop click, and the close button close the card.
- Focus is returned to the open button after closing.

### Inside spread

- The inside card is a wide pink landscape spread.
- A center fold line is placed in an empty gutter between the two columns.
- The left side now contains the supplied vertical photo at `assets/xuan-mai-memory.jpg`.
- The photo frame is enlarged, keeps its portrait ratio, and has a champagne border.
- The supplied photo receives a warm pink soft-light filter, gentle saturation adjustment, and slight brightness lift.
- The right side contains the Vietnamese Christmas greeting and sign-off.

### Music

- Desktop loads the YouTube IFrame API and attempts playback at the 24-second chorus.
- Mobile plays the original instrumental at `assets/mobile-christmas.mp3` through the page’s native audio element.
- If audible autoplay is blocked, a touch anywhere on the page calls `play()` directly during the tap. The music button also starts playback directly.
- The music button reflects the player’s actual state. An explicit pause stays in effect until the visitor presses the button again.
- If a gesture is blocked or the YouTube player fails, a direct link appears.
- Closing the card does not stop or reload the music.

## Assets

- `assets/christmas-village.webp` — generated snowy village hero background.
- `assets/pink-card-ornament.webp` — generated transparent luxury pink Christmas ornament frame.
- `assets/pink-gift-box.webp` — generated transparent dimensional pink gift box.
- `assets/xuan-mai-memory.jpg` — supplied portrait memory photo used in the left card panel.

## Main files

- `index.html` — page structure, metadata, card content, photo reference, and accessibility attributes.
- `styles.css` — layout, pink card design, gift box presentation, fold gutter, filters, animation, and responsive rules.
- `script.js` — music lifecycle, opening and closing sequence, focus behavior, garland generation, and snowfall canvas.
- `HANDOFF.md` — current state and continuation notes.

## Validation completed

- `node --check script.js` passed.
- `git diff --check` passed.
- Local static server returned HTTP 200 for the HTML, CSS, JavaScript, and all assets.
- Desktop and mobile screenshots were checked locally.
- The card opening state was checked with a real headless Chromium interaction.
- Live GitHub Pages files were compared against local files with cache-busting URLs.

## GitHub Pages constraints

- Keep the implementation static. Do not add a backend, database, build requirement, or API key.
- Keep asset paths relative so project-page hosting continues to work.
- YouTube autoplay can still be blocked by browser policy. The music control is the fallback.
- Preserve the supplied photo unless the user asks for a replacement.

## Safe continuation steps

1. Run `git status --short` and `git log -1 --oneline`.
2. Start a local server with `python -m http.server 8765` when visual checking is needed.
3. Keep the card fold in the empty gutter. Do not place right-column text across the fold.
4. Keep playback tied to player readiness and user interaction so opening the card never restarts the track.
5. Run Prettier, `node --check script.js`, and `git diff --check` before pushing.
6. Push to `main` and verify the live files with cache-busting requests.
