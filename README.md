# Wrigley Field through time

A walkable 3D model of Wrigley Field and its block with a year slider from 1914 to today. Pick a year to see the park as it stood, with that season's home schedule, the history up to that point, and period photographs.

## Status

- **3D model:** every year from 1914 to 2025. Five builds of the park (1914; 1915–22; 1923–26; 1927–36; 1937 on) with dated changes inside each, and surroundings that change by year (seminary buildings, railroad, coal yard, parking, later development, rooftop stands).
- **What it rests on:** `research/` holds the notes each era was built from, with sources and what could not be established. The 1914, 1929, 1951 and present-day models were compared with a dated photograph of the whole park.
- **Known gaps:** no published height exists for the upper deck or roof (scaled from photographs, about ±15%); the 1923 and 1950 Sanborn sheets of the park are not online, so pre-1937 footprints come from written dimensions; construction years for most neighboring flats are unknown beyond "1895 or later"; no street-level photograph of the exterior was found for 1924–38 and only one for 1960–96 (1987), nor any view of the back of the scoreboard before 2003, so those years borrow the nearest documented state.
- **Photo survey:** `research/catalog/` lists about 300 dated photographs by subject and era (file, year, viewpoint, what it shows, source), each with a written specification the exterior was rebuilt from: gates, ticket windows, signs, brick colour and bond. The images themselves are not in the repository; each entry carries its source link. Licence fields marked "see file page" or "verify" were not confirmed.
- **History, tenants and schedule:** every year from 1914 to 2025.
- **Viewer:** a two-minute tour of everything from one button (`#tour` in the address), a guided walk from the street to a seat in any year, a row of preset views, walk mode, split-screen compare, accuracy overlay, view from any seat, photo pins, links that open a year and viewpoint, keyboard shortcuts (press `?`).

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
| `src/scene/park.ts` | The ballpark from 1923, as a function of the year |
| `src/scene/parkEarly.ts` | Weeghman Park, 1914–22, in its own position and orientation |
| `research/` | Era-by-era research notes and traced map data the model is built from |
| `src/scene/context.ts` | Streets and everything around the park, by year |
| `src/scene/houses.ts` | The walls of the flats and houses: brick, boards, windows, bays, steps and cornices |
| `src/scene/modern.ts`, `office.ts`, `roofs.ts` | Today's buildings: glass, panels and brick; the office on Gallagher Way; flat roofs and what stands on them |
| `src/scene/plaza.ts`, `planting.ts` | Gallagher Way on a game day: tables, tents, water jets and people; the flowers in the planters |
| `src/scene/shops.ts` | The rooms seen through the shop windows |
| `src/scene/light.ts`, `skyvis.ts`, `lampvol.ts`, `sky.ts`, `post.ts` | Light: sky, sun, lamps, clouds, and what happens to the picture before it reaches the screen |
| `src/scene/players.ts` | The men on the field, placed from a real line-up: who is where, the ball, dugouts and bullpens |
| `src/scene/player*.ts` | One man: the body and his movement (`playerRig`, `playerAct`, `playerPoses`), and his uniform and gear by year (`playerFigure`, `playerCut`, `playerTextures`, `playerBodies`) |
| `src/scene/plays.ts` | The featured game, play by play: parses Retrosheet events and times every pitch, run and throw |
| `src/scene/boards.ts` | What the scoreboards show: the batter, count and score of the game on the field, and the other games of its date |
| `src/scene/win.ts`, `src/ui/win.ts`, `src/scene/shots.ts` | The W button: what the park does after a Cubs win, by year, the circle round the park, the sweep along the stands, a seat among the fans, and the crowd's noise |
| `src/data/tickets.ts`, `src/scene/ticket.ts` | The ticket in the hand on the way in: price and look by year |
| `src/scene/sections.ts` | Which section, aisle or side of the stands a spot is, in the numbers of its year |
| `src/scene/earlyOutside.ts`, `streetVendors.ts` | Outside Weeghman Park: gates, booths and forecourt; the sellers on the streets, by year |
| `src/ui/sound.ts` | The ballpark sound and its switch: what is heard, by place, year and the game on the field |
| `src/scene/cloth.ts`, `poleScreen.ts` | Flags in the wind; the “Hey Hey” screens on the foul poles |
| `src/scene/device.ts`, `canvas.ts`, `cache.ts` | What a device can hold: drawn pictures give their memory back, years gone are freed, and a device that ran out is drawn more simply |
| `src/scene/quality.ts`, `batch.ts`, `sunmap.ts`, `warm.ts` | Drawing quality that follows the device, with a phone's own steps; small still parts drawn together; the sun's shadow map with its still part kept; shaders made before they are needed |
| `src/ui/test.ts` | `?test` in the address: tries every year and place on the visitor's own device and gives the results to copy |
| `src/data/features.ts` | Every pickable object: years, accuracy tier, source |
| `src/data/history.ts` | Eras, events, tenants, capacity |
| `public/data/schedule/` | Home games by season, one file per decade, with each game's sky, temperature and first pitch where Retrosheet has them (generated: `build-schedules.mjs`, then `build-weather.mjs`) |
| `public/data/plays/` | Each year's featured game, play by play (generated: `build-plays.mjs`, then `build-boards.mjs` for the other games of the day and `build-numbers.py` for the uniform numbers) |
| `public/data/context.json` | Block geometry in field coordinates (generated) |
| `public/data/people/` | The people seen close: shapes, poses and pictures (generated: `scripts/people/build.py`), the players' body and recorded movements (`player.py`, `moves.py`), and the hand with the ticket or the telephone (`hand.py`: `hand.bin`, `hand-phone.bin`) |
| `public/data/sound/crowd.mp3` | A stadium crowd cheering, for the W button (generated: `scripts/crowd-sound.py`) |
| `public/data/sound/` (the rest) | The crowd's murmur, the talk nearby, players calling, the street, things going by, bat and glove, and the organ (generated: `scripts/ballpark-sound.py`) |
| `public/data/sound/said/` | The announcer: a sentence for each batter of each year's game (generated: `scripts/announcer.py`; how names are read: `scripts/announcer-names.txt`) |
| `src/scene/vendors.ts` | The vendors in the aisles, dressed for the year |
| `scripts/` | Generators for the data sets above |

Coordinates are in feet with home plate at the origin, `+u` along the right-field line and `+v` along the left-field line.

## Data and credits

- Map outlines: © OpenStreetMap contributors, ODbL.
- Building footprints, build years and street center lines round the ballpark: City of Chicago Data Portal (`syp8-uezg`, `pr57-gg9e`), under the city's terms of use. `scripts/build-city.py` makes `public/data/city.json` from them, with OpenStreetMap's alleys, parks and trees.
- Schedules, results, line-ups, play by play, first pitches and the weather at each game: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at www.retrosheet.org.
- Photographs: public domain or Creative Commons, credited individually in `public/data/photos.json`.
- People: made from MakeHuman's body, clothes and hair data, released under CC0 by the MakeHuman team (Data Collection AB, Joel Palmius, Jonas Hauquier) and by its community (Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront, wdg). The baseball cap, the straw boater and the cup are our own. `scripts/people/build.py` shapes, dresses and poses them, and meshoptimizer (MIT) thins them. No face is meant to be a real person's.
- “Go Cubs Go” (Steve Goodman, 1984) is not included here. Spotify's own player plays it, from Spotify and under Spotify's terms. The page loads that player while a visitor explores 2007 or later, so that the W button starts the song at once.
- The crowd's noise after a win is cut from two public-domain field recordings in the Radio Aporee collection at the Internet Archive, of goals at the Estádio da Luz in Lisbon ([aporee_22905_26605](https://archive.org/details/aporee_22905_26605)) and at the stadium in Naples ([aporee_67254_77805](https://archive.org/details/aporee_67254_77805)). It is not Wrigley's own crowd, and nobody in it sings the song.
- The ballpark sound is made from field recordings in the same collection, none of them of Wrigley Field. The players calling to each other are from “Baseball Game”, Nickajack Park, Mableton, Georgia ([51739](https://archive.org/details/aporee_51739_59094), SoundHunter), used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/): cut into single calls, filtered, and an echo added. The rest are in the public domain: people waiting for a concert in Malvern, England ([64498](https://archive.org/details/aporee_64498_74440), David Pitt), a crowd in a hall in Lisbon ([64542](https://archive.org/details/aporee_64542_74486), Piotrek Zyla), a crossing in Pasadena ([21417](https://archive.org/details/aporee_21417_24865), o.metz), cars and a vintage car in Poznań ([40410](https://archive.org/details/aporee_40410_46149), maciej janasik), a tram in Brussels ([67819](https://archive.org/details/aporee_67819_78504), Flavien Gillié), horses in Seville ([69071](https://archive.org/details/aporee_69071_80144), Tiago CarvE), a subway train in New York ([62756](https://archive.org/details/aporee_62756_72197), Peter Stets), a ball game in New Taipei City ([19106](https://archive.org/details/aporee_19106_22158), Wu Tsan-Cheng) and a batting range in Fukuoka ([56474](https://archive.org/details/aporee_56474_64598), thomasmartinnutt).
- The announcer is a computer voice, made with Kokoro-82M (Apache 2.0, hexgrad). It is no real announcer's voice, and imitates none. Names are read with the help of misaki's word lists (Apache 2.0, hexgrad) and the CMU Pronouncing Dictionary (BSD, Carnegie Mellon University). The organ is synthetic and plays “Take Me Out to the Ball Game” (Albert Von Tilzer, 1908), “Daisy Bell” (Harry Dacre, 1892), “Camptown Races” (Stephen Foster, 1850), “For He’s a Jolly Good Fellow” (traditional), “The Entertainer” (Scott Joplin, 1902) and the tag “Shave and a Haircut” (1899), all out of copyright, and short figures of our own.
- Players' movement: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. The recordings were read from Bruce Hahne's BVH conversion of it (cgspeed.com). `scripts/people/moves.py` fits them to the figures.

An independent personal project, not affiliated with the Chicago Cubs or Major League Baseball.
