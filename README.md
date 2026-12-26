# ጦማርያን

Minimal Ethiopic typing practice — calm, comprehension-first. Not a speed test.

## Keyboard

Use a system **Amharic / Ethiopic** keyboard layout. The app compares typed Unicode directly to the lesson text.

## Levels

Each level is a JSON file in [`content/levels/`](content/levels/):

```json
{
  "id": "01-sample",
  "title": "ናሙና",
  "checkpoint": "ሙከራ",
  "description": "optional",
  "audio": "/audio/levels/01-ambience.mp3",
  "items": [{ "gz": "…", "am": "…" }]
}
```

`checkpoint` groups levels under a heading on the home page.

Optional `milestones` define **in-level restart points** (each has `itemIndex` and `gz`):

```json
"milestones": [
  { "itemIndex": 0, "gz": "…" },
  { "itemIndex": 43, "gz": "…" }
]
```

Users can start from any milestone on the home card, or use **ከቁኝት ጀምር** during play after they have reached that section.

## Checkpoints (progress)

Progress is saved automatically in the browser (`localStorage`) per **level + script mode**: item index, phase (Geez/Amharic), partial input, and furthest segment reached. Leaving mid-level shows **ቀጥል** on the home card; finishing marks the level **ተጠናቋል** and clears the checkpoint.

Add files to [`content/levels/index.ts`](content/levels/index.ts) when you create new levels.

## Flow

1. **Geez first** — every item starts by typing `gz`.
2. **Amharic** (modes *Amharic* or *Both*) — with `gz` visible as reference, type `am`.
3. **Geez-only mode** — stops after each `gz` line.

## Audio

Place a loopable MP3/OGG per level under `public/audio/levels/` and set `audio` in the level JSON. Audio fades in after you press **ጀምር**; use **ድምጽ** / **ድምጽ ጠፍ** to mute (preference is saved).

## Font

[`AbbaGarima-Regular.ttf`](AbbaGarima-Regular.ttf) at the repo root, loaded via `next/font/local`.

## Develop

```bash
npm install
npm run dev
```

## Deploy

Push to GitHub and import the repo in [Vercel](https://vercel.com). No extra configuration required.