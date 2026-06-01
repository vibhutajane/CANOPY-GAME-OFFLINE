# Canopy Runner

Canopy Runner is a responsive browser arcade runner built with plain HTML, CSS, and JavaScript. The game presents a polished forest-themed playfield, simple jump controls, scoring, best-score persistence, and a stakeholder-ready landing/product surface around the playable experience.

## Features

- Responsive game layout for desktop, tablet, and mobile screens.
- Mouse, touch, keyboard, and focused game-area controls.
- Smooth `requestAnimationFrame` game loop.
- Score, best score, and speed multiplier display.
- Gradual difficulty ramp with varied obstacle spacing.
- In-page game state feedback instead of blocking alert popups.
- Polished navigation, product section, quality section, and footer.
- PWA manifest metadata and favicon support.

## Controls

- `Play` or `Start`: begin the game.
- `Jump`: jump over obstacles.
- `Space`, `ArrowUp`, or `W`: jump from the keyboard.
- `R`: reset the game.
- Tap or click the game area to jump.

## Project Structure

```text
CROME GAME/
+-- FAVICON/
|   +-- android-chrome-192x192.png
|   +-- android-chrome-512x512.png
|   +-- apple-touch-icon.png
|   +-- favicon-16x16.png
|   +-- favicon-32x32.png
|   +-- favicon.ico
|   +-- site.webmanifest
+-- IMAGES/
|   +-- 1.jpg
+-- index.html
+-- script.js
+-- style.css
+-- README.md
```

## Run Locally

This project does not require a build step or package installation.

Open `index.html` directly in a browser:

```text
D:\VS CODE\PROJECTS\CROME GAME\index.html
```

You can also serve the folder with any static file server if preferred.

## Development Notes

- `index.html` contains the semantic page structure and game markup.
- `style.css` contains the visual system, responsive layout, runner artwork, obstacle styling, and animations.
- `script.js` contains the game loop, controls, score handling, collision detection, and local best-score storage.
- `IMAGES/1.jpg` is used as the primary forest playfield image.

## Verification

The JavaScript can be syntax-checked with:

```bash
node --check script.js
```

Recommended manual QA before presentation:

- Open the page on desktop and mobile viewport sizes.
- Confirm nav links scroll to the correct sections.
- Start the game and test keyboard, mouse, and touch controls.
- Confirm score increases, speed ramps, and best score persists after refresh.
- Check that product cards, game controls, and footer text remain aligned on narrow screens.
