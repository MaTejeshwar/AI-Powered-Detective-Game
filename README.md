# The Detective's Desk: Procedural AI Mystery Game

A browser-based, interactive mystery game with a tactile **Vintage Scrapbook & Murder Board** aesthetic.

Every playthrough generates a unique case file (thefts, poisonings, or sabotages) containing 3 suspect profiles. Players must examine Exhibit A, cross-examine suspects via dynamic dialog trees, trace contradictions with interactive red yarn connections, jot down notes on a virtual legal pad, and issue an arrest warrant.

## Features

- **Procedural Case Engine:** Generates fresh crimes, clues, alibis, and logical discrepancies on every launch.
- **Interactive Murder Board:** Features dynamic Polaroid photo cards and physical red string curves connecting suspects to evidence.
- **Web Audio Synth:** 100% synthesized analog soundscapes, typewriter keyboard ticks, alarm bells, and music box chimes.
- **Persistent Notes:** A yellow legal pad that saves handwritten observations between case files.

## Files

- `index.html`: Retro UI layouts and Google Font linkages.
- `style.css`: Custom wood-desk backgrounds, page clips, coffee ring details, and paper animations.
- `cases.js`: Procedural puzzle compiler and contradiction rules.
- `audio.js`: Synthesized sound effect generator.
- `game.js`: State manager, SVG accessories renderer, and yarn math.

## How to Run

Simply open `index.html` directly in any web browser, or serve it using a lightweight static server:

```bash
npx http-server -p 8000
```

## Deployment

Deploy instantly to Vercel by running `npx vercel` inside the project folder, or by importing the project's Git repository.
