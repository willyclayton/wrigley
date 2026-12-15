# Wrigley Field through time

A walkable 3D model of Wrigley Field and its block with a year slider from 1914 to today. Pick a year to see the park as it stood, with that season's home schedule, the history up to that point, and period photographs.

## Status: Milestone 1

- **3D model:** 1938 and 2025 are the two checked eras. Years in between are assembled from the dated-features table (lights in 1988, basket in 1970, and so on). Years before 1938 show the 1938 park with a notice; the earlier parks are Milestone 2.
- **History, tenants and schedule:** every year from 1914 to 2025.
- **Viewer:** preset views, walk mode, split-screen compare, accuracy overlay, view from any seat, photo pins.

The model is built in code from map outlines and published dimensions. It is not a scan, and it is not photoreal. Every object carries an accuracy tier (measured, documented, derived, inferred) and a source, visible by clicking it.

## Run

```
npm install
npm run dev      # local server, open /app.html
npm run deploy   # build, then copy the page to index.html and assets/ at the repo root
```

GitHub Pages serves the root of `main`, so the built `index.html` and `assets/` are committed. Edit `app.html` and `src/`, never `index.html`.

## Layout

| Path | What |
| --- | --- |
| `src/scene/park.ts` | The ballpark, as a function of the year |
| `src/scene/context.ts` | Streets, neighboring buildings, the "L", the 1938 coal yard |
| `src/scene/players.ts` | Posed figures in era uniforms, placed from a real line-up |
| `src/data/features.ts` | Every pickable object: years, accuracy tier, source |
| `src/data/history.ts` | Eras, events, tenants, capacity |
| `public/data/schedule/` | Home games by season, one file per decade (generated) |
| `public/data/context.json` | Block geometry in field coordinates (generated) |
| `scripts/` | Generators for the two data sets above |

Coordinates are in feet with home plate at the origin, `+u` along the right-field line and `+v` along the left-field line.

## Data and credits

- Map outlines: © OpenStreetMap contributors, ODbL.
- Schedules, results and line-ups: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at www.retrosheet.org.
- Photographs: public domain or Creative Commons, credited individually in `public/data/photos.json`.

An independent personal project, not affiliated with the Chicago Cubs or Major League Baseball.
