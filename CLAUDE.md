# Wrigley Field model: notes for Claude

Read `research/LEARNINGS.md` before changing the model. It has:
- the photo-backed findings
- the sources ranked by trust
- the coordinate system
- the bugs that keep coming back (mirrored text, floating objects)
- the render and deploy workflow

The README covers the layout.

- Edit `app.html` and `src/`, never `index.html` or `assets/`. `npm run deploy` writes those, and they are committed because GitHub Pages serves the root of `main`.
- Every visible change is dated from a photograph or document. Say which one in a code comment, and update the object's `note` and `source` in `src/data/features.ts`. When no photo settles a year, hold the last state seen and say it is an assumption. Never invent sign wording.
- Check changes in a render, not by reading the code:
  - Render from a frozen build (`scripts/snapshot.sh`) with `scripts/shot.cjs`. Vite's hot reload breaks renders mid-shot.
  - Check page errors with `scripts/errors.cjs`.
  - Run `npx tsc --noEmit`.
- Photos are references only: they are never overlaid on the model. Downloaded images go in `research/img/` (gitignored); per-photo evidence goes in `research/catalog/<subject>.md`.
- Push to `main` only when the user approves.
