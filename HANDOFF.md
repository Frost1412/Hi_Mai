# Handoff — Christmas card redesign

## Repository

- Path: `E:\PersonalProjects\Mai`
- Remote: `https://github.com/Frost1412/Hi_Mai.git`
- Branch: `main`
- Latest pushed commit: run `git log -1 --oneline`
- Live URL: `https://frost1412.github.io/Hi_Mai/`

## User's latest request

- Move the large title to the sides on desktop so the card becomes the focal point.
- Keep the title above the card on mobile, but make the card much more prominent.
- Make the visible initial card pink and lavish.
- On click, the same initial vertical card should fly to the center, darken the surrounding page, and rotate open before revealing the inside.
- Music must continue from its current position when the card opens. It must not reload or seek again on card open.
- Music currently attempts to start at chorus timestamp 24 seconds on page load. If seeking is unavailable it falls back to playing from the beginning.

## Current work in the workspace

The latest pink-card opening fix is committed and pushed.

- `styles.css` now contains a pink style override for the visible `gate-card`.
- `assets/pink-card-ornament.webp` is the generated transparent luxury pink Christmas ornament overlay integrated into the cover and inside card.
- The inside spread now has a center fold and a vertical photo placeholder on the left for a future Xuân Mai photo.
- `assets/pink-gift-box.webp` is the generated dimensional pink velvet gift box used on the visible cover and modal cover.
- The opening timeline now uses a 480 ms fly-in followed by a 720 ms opening sequence, about 1.2 seconds total.
- The visible cover uses a CSS pink gift box and the opening timeline reveals the inside card behind the flying cover to avoid a blank transition.
- The gate card has `.is-opening` and `.is-flying` states that move it to the viewport center and rotate it away.
- `script.js` now shows the dark backdrop immediately, animates the gate card, then reveals the inside card.
- Music is not stopped or restarted when the card opens. `resumeMusic()` only helps when autoplay was blocked.
- The existing `christmas-card` modal contains the horizontal inside layout and pink decoration.

## Validation already done

- `node --check script.js` passed.
- `git diff --check` passed.
- Local static server returned HTTP 200 for `/`, `/styles.css`, `/script.js`, and `/assets/christmas-village.webp`.
- A Playwright screenshot attempt was made, but the Chromium browser binary was missing.
- `npx playwright install chromium` is currently downloading a browser in the background session. Finish or stop it before continuing.

## Next steps

1. Open the live page and check the card opening on a real device.
2. If a visual adjustment is needed, start from the latest commit listed above.
3. Keep the music rule intact. Opening the card must not call `startMusic()` because that seeks and can restart the track.

## Important behavior details

Do not call `startMusic()` from `openCard()`. That function seeks to the chorus timestamp and would restart the track. Use `resumeMusic()` only if the player is not already playing.
