# Team Anaira: the office

A playful, explorable office for everyone at Anaira. Walk the Bengaluru, Mumbai and Pune floors, click anyone to see their profile, and let Polly show you around.

Design source of truth: [Figma: Team Anaira](https://www.figma.com/design/QIOU4CaOarA4vEBVG46qZc/Team-Anaira)

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Stack

- Next.js (App Router) + React + TypeScript
- Room is DOM on top of a pointillist room image (1680×1200 stage, scaled to the window width). The back wall is the navbar: brand, city lift panel, sound, who's who board, story poster
- Motion for city transitions, panels, walkers and Polly
- Howler.js for sound effects (off by default)
- Fonts via Fontsource: Instrument Serif, Poppins, JetBrains Mono

## Where things live

| Path | What |
| --- | --- |
| `data/office.ts` | Cities, teams per bay, people (placeholders), Polly's lines. Swap for real data or a CMS later. |
| `components/Room.tsx` | One city floor: art, wall screen, menu board, doors, people, Polly |
| `components/ProfilePanel.tsx` | Person profile and the open-desk panel |
| `components/Directory.tsx` | Searchable people list with city filter |
| `components/Story.tsx` | "Know more" story told by Polly |
| `public/art/` | Room art, story scenes and sprites (WebP) |
| `tools/art/` | Python (Pillow + NumPy) art generators: `room2.py` (rooms), `story.py` (Know more scenes), `render_all.py` (sprites) |

## Keyboard

`←` / `→` walk to the next city, `Esc` closes any panel.
