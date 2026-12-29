# Handoff: realism and accuracy plan

Written 18 Dec 2026 for whoever picks this up next. It lists everything known to be missing or wrong in the model, with the evidence for each item, where the code is, and what to change.

**Where the items come from:**
- **The realism audit (items 1–19).** The nine preset views, rendered in 11 years and compared with dated photos.
- **A check of every research catalog against the code.** Three passes, one per group of notes:
  - Clark, Gallagher Way, the street walls and the bars;
  - the grandstand exterior and the park before 1937;
  - the interior, outfield buildings and scoreboard.
  Each pass read the notes and the code, and rendered nothing. I spot-checked eight of its claims in the code and all eight held. Even so, render before you change anything.
- **New photo comparisons.** I rendered the model from the viewpoints of 14 dated photos in `public/photos/` (1914–2024), plus night views. This added the whole-scene items in batch 5.
- **Items carried over from earlier rounds,** and the open uniform questions.

Items 1–5 have full instructions in part 2. The rest are one row each: enough to start, but read the catalog section named in the row before building.

**21 Dec 2026:** `research/ASTRA-TASKS.md` lists every row still open that needs a photograph or a render, with what is left of each, and adds the checks of the viewer's interface. Mark a finished row in both files.

## Contents
- Part 1. How to work (rules, setup, checks, photo files)
- Overview of the batches
- Batch 0. Invented sign wording and wrong notes (fix first)
- Batch 1. Items 1–5 (full instructions in part 2)
- Batch 2. Places where the code contradicts a photo
- Batch 3. Missing details that photos already show
- Batch 4. Larger builds (items 6–14 and others)
- Batch 5. Whole-scene realism (items 15–19 and new)
- Batch 6. Research needed before building
- Part 2. Items 1–5 in full
- Finishing

---

## Part 1. How to work

Read `CLAUDE.md` and `research/LEARNINGS.md` first. The rules that matter most:
- **Every visible change is dated from a photograph or document.** Name the source in a code comment, and update the object's `note` and `source` in `src/data/features.ts`.
- **Where no photo settles a year,** hold the last state seen and say in the comment that it is an assumption.
- **Never invent sign wording.** Where a sign can't be read, leave it plain.
- **Check every change in a render from a frozen build,** never by reading the code.
- **Edit `app.html` and `src/` only.** `npm run deploy` writes `index.html` and `assets/`.
- **Branch:** work on `claude/vibrant-darwin-mx3ycz`. Push to `main` only when the user says yes, batch by batch.

**Photo files are not in git.**
- `research/img/` is gitignored, about 370 MB. A new session will not have the evidence photos named below.
- Each `research/catalog/*.json` row has a `file` and a `sourceUrl`, so the photos can be fetched again. Mostly they come from Commons, Flickr through `live.staticflickr.com`, and the Library of Congress, which this environment allows.
- Item T1 below is a script to rebuild the folder. Do it first if the folder is empty.
- `public/photos/` (the app's own 36 photos) is in git.

**Short path prefixes used in the tables:**

| Prefix | Folder |
| --- | --- |
| `int/` | `research/img/p2/interior/` |
| `sb/` | `research/img/p2/scoreboard/` |
| `ov/` | `research/img/p2/outfield/ov_` |
| `sw/` | `research/img/p2/streetwalls/` |
| `FO/` | `research/img/p2/facade-old/` |
| `FN/` | `research/img/p2/facade-new/` |
| `EA/` | `research/img/p2/early/` |
| `EX/` | `research/img/exterior/` |
| `cl/` | `research/img/p2/clark/` |
| `ga/` | `research/img/p2/gallagher/` |
| `fl/` | `research/img/p2/flickr/` |
| `m/` | `research/img/measure/` |
| `pk/` | `research/img/p2/park25/` |
| `ph/` | `public/photos/` |

Code paths are under `src/scene/` unless they start with `src/`. Line numbers are as of commit e97c408.

### Setup and checks (every item)

```sh
# a frozen build: renders break if Vite hot-reloads mid-shot
scripts/snapshot.sh /tmp/snap 5210
(cd /tmp/snap && python3 -I -m http.server 5210 --bind 127.0.0.1 &)
export BASE=http://127.0.0.1:5210/app.html G=5

# raw cameras: year[@minute]:name:u,v,h,lookU,lookV,lookH[,vfov]   (field feet, plate at origin, +u along RF line, +v along LF line)
W=1100 H=620 node scripts/shot.cjs /tmp/out "1951:aerial:-620,-560,620,170,170,0,38"
# the presets as the buttons show them (applies the pre-1923 shift and any era overrides)
node scripts/views.cjs /tmp/out 1914 plate upper bleachers waveland
# page errors only
node scripts/errors.cjs 1914
npx tsc --noEmit
```

- **Before you change anything,** render "before" images from a snapshot of `main`. After each change, take a new snapshot; the old one does not update.
- **Compare side by side with the photo.** Photos are references only and are never overlaid on the model.
- **Match the photo's viewpoint.** Most catalog rows name the photo's viewpoint in the catalog JSON (`viewpoint`). For the app's own photos, these cameras are a fair start:

| Photo (`ph/`) | Camera for `shot.cjs` |
| --- | --- |
| `cubs-reds-1970.jpg` | `1970:x:-40,110,26,260,170,10,50` (under the upper deck, 3B side; move until the skyline sits right) |
| `outfield-from-home-1995.jpg`, `sandberg-at-bat-1988.jpg` | `Y:x:-100,-100,58,320,320,40,20` |
| `outfield-postcard-1954.jpg` | `1954:x:60,-90,48,40,300,5,62` |
| `left-field-rooftops-1978.jpg` | `1978:x:-70,110,14,40,372,32,28` |
| `night-from-rooftop-2004.jpg` | `2004@1290:x:150,478,64,120,130,0,55` |
| `aerial-from-center-field-2022.jpg` | `2022:x:560,560,330,60,60,0,40` |
| Loc 1951 aerial (`research/img/neighborhood/loc_1951_aerial_grogan_full.jpg`) | `1951:x:-620,-560,620,170,170,0,38` |
| Waveland 2006–08 (`ov/169955121.jpg`) | `2007:x:-70,392,5.5,130,470,28,52` |

**Tooling items:**
- **T1. Photo fetch script (S–M).** Write `research/tools/fetch_photos.py`. It reads every `research/catalog/*.json` and `research/matches/*.json` and downloads each missing `file` from its `sourceUrl`. Many `sourceUrl`s are pages, not image files: resolve Commons pages through the API, LoC items through their JSON (`?fo=json`), and Flickr through the Openverse record. Use a generic User-Agent and no personal details. Report what could not be fetched. **Status, 22 Dec 2026: written, partly proven; Commons files now come by name from `thumb.wikimedia.org` when the API will not answer (see `research/ASTRA-TASKS.md`, A1).** `python3 -I research/tools/fetch_photos.py --dry-run` lists what is present and missing with no network request; `--resolve` asks the sources without downloading; with neither it downloads. It never overwrites a file. Proven against the live services: a Commons original (SHA-1 checked), Library of Congress items, Flickr photos through a saved Openverse answer. Not proven: Commons scaled copies, the script's own Openverse search, a full rebuild. It cannot rebuild the folder from this environment today: 481 Flickr files need Openverse searches and an anonymous client gets 10 a day; Commons (366 files) refuses the script's User-Agent under its robot policy, which asks for a contact address, and `thumb.wikimedia.org` is not an allowed host here; 794 of the 1,560 files on disk are in no JSON catalog (their sources are in the `.md` catalogs). So keep a copy of `research/img` somewhere durable. The user decides whether a contact address may go in the User-Agent.
- **T2. `scripts/views.cjs`.** Done (commit e97c408). It renders presets through the real view buttons.

---

## Overview of the batches

| Batch | What | Items | Rough size |
| --- | --- | --- | --- |
| 0 | Invented sign wording and notes that contradict the model. These break the project's rules, so fix them first. | 12 | 1 day |
| 1 | Realism items 1–5: camera presets, street paint, Kenmore turret, bleacher back, video-board backs | 5 | 3 days |
| 2 | The code contradicts a dated photo (wrong colour, size, year, count) | about 50 | 1–1½ weeks |
| 3 | Details the photos show but the model lacks | about 60 | 3–4 weeks |
| 4 | Larger builds: street fronts, rooftop stands, grandstand roof, coal yard, neighbourhood roofs, the 2017+ office and hotel | 12 | 4–5 weeks plus research |
| 5 | Whole-scene realism: skyline, crowd and time from the featured game, night lighting, haze, turf, visiting uniforms, vehicles, people, season, sound, motion | 15 | 3–4 weeks |
| 6 | Research before building: open questions and blocked data sources | 23 questions, 3 blocked sources | ongoing |

**Suggested order:** 0, then 1, then 2 by area (each area in one commit), then the most visible parts of 5 (S1 skyline, S2 crowd and S3 time of day from the game, S4 night), then 3 and 4 area by area.

Ask the user before batch 5's sound item and before any batch-4 item that depends on research the network can't reach.

---

## Batch 0. Invented sign wording and wrong notes (fix first)

The project never invents sign text. These signs show words no photo gives, or words that contradict a photo.

| # | Where, years | Evidence | Code | Fix |
| --- | --- | --- | --- | --- |
| 0.1 | Marquee board 1934–81: every year reads "BUY YOUR TICKETS EARLY / PLAYING HERE TODAY". The second line is in no photo. | 1939: "PLAYING HERE / CINCINNATI SEPT. 9-10" (`ph/marquee-snapshot-1939.jpg`, `FO/1939_marquee_corner_52358841455.jpg`). 1951: "BUY YOUR TICKETS EARLY / PITTSBURGH APRIL 22-24" (`FO/1951_marquee_corner_booths_crop_grogan.jpg`; check the dates at full size) | `textures.ts:414-416` | The photographed text in 1939 and 1951. Other years: rows of lamps with no words. |
| 0.2 | Gallagher Way plaza video board, 2017+: "GALLAGHER WAY / CUBS · WRIGLEY FIELD" | 2017: Toyota on the board; the plaza was "The Park at Wrigley" (`FN/2017_plaza-office-videoboard_185029.jpg`). 2018: Wintrust "CUBS CHECKING" (`FN/2018_plaza-office-banks-statue_42488187655.jpg`) | `context.ts:1180-1183` | 2018 face as photographed. Other years: a plain lit board. |
| 0.3 | Coal-yard fence on Clark: "COAL · COKE · WOOD" | 1951 aerial: "SAHARA COAL" | `context.ts:997` | "SAHARA COAL" from 1951 to the yard's end. Plain boards before 1951. |
| 0.4 | Roof billboards, 1995–2018: "Coors Light" on the Cubby Bear, "Old Style" on Sports World | Cubby Bear: Coors Light photo board, 2010 (`ga/4515957620.jpg`); Apple, 2016 (`cl/29521809218.jpg`). Sports World: Jack Daniel's, 2007 (`fl/957941254.jpg`; clark.md records US Cellular over Comcast instead, so settle that); xfinity "Go Cubs" on a rust frame, 2018 (`cl/42488204465.jpg`) | `context.ts:518` | Each face only in its photographed years. Blank before the first photo. The 2018 face can be held to 2025 as an assumption. |
| 0.5 | Rooftop club names on banners, all shown from 2006 | First seen: 3627 in 2008, W7 in 2010, W3/W4/W6 in 2016, W8 in 2017. Missing: "3639wrigleyrooftop.com" on S5 (2009–10), "WRIGLEYROOFTOPS.COM" on 3617–21 (2010–12). Sources: outfield.md | `context.ts:885` (`ROOF_NAMES`) | Start each name at its first sighting. Add the two missing names. |
| 0.6 | Clark ticket bays, 1960–2015: a cream "TICKETS" board on every bay; the beam lettered in block capitals | No photo shows the board. The beam is gold script "Advance Tickets" (`FO/2007_clark_ticketwindows10-21_highsm64239.jpg`) | `facade.ts:162-166, 258` | Remove the board. Use script lettering on the beam. |
| 0.7 | 1987 beam "CUBS TICKETS" | The photo reads "...BS TICKETS" (Flickr 30124670243) | `facade.ts:65` | Read the photo at full size. If the first letters stay unreadable, show only "TICKETS". |
| 0.8 | 1923 roof sign: "BASEBALL", taken from a Wikipedia caption | Only "NATIONAL LEAGUE" is confirmed (`FO/1923_relocation_clark_addison_popmech.jpg`) | `park.ts:1122` | The confirmed words only, or letter blanks. |
| 0.9 | 1915 scoreboard: out-of-town list of National League clubs | The 1915 Chi-Feds played in the Federal League, and no photo reads the list | `texturesEarly.ts:59` | Blank rows. |
| 0.10 | features.ts `lights` note: towers "lean forward", 33 ft | The code and the photos have upright 40 ft frames (LEARNINGS §3) | `src/data/features.ts:36` | Fix the note. |
| 0.11 | features.ts facade note: steel "gray", "no photo 1960–96" | West side cream 1938–59 (2C.1). A 1987 photo exists (Flickr 30124670243) | `src/data/features.ts:34-35` | Fix after the batch-2 colour change. |
| 0.12 | features.ts parking notes | They put the car wash "on Clark" (it was on Waveland), and give lotShops an end year of 2004 while the corner shop draws to 2013 | `src/data/features.ts:53-54`, `context.ts:103-104` | Fix the notes. The corner shop is photographed in 2007 and drawn to 2013 (3F.12), so the 2004 end year is wrong. |
| 0.13 | Marquee electric board 1982–2025: "WELCOME TO / WRIGLEY FIELD" in every year, with no source cited | The wording is photographed in 2007 (`EX/loc_2007_highsmith_crop_marquee.jpg`) and Nov 2025 (`FN/2025_marquee-corner-front_nov25.jpg`). Other years have their own photographed messages (1987, 1997, 2003, 2005, 2008, 2010, 2012, 2014, 2016, 2024) | `textures.ts` (`BOARD_MSG`) | Each year's photographed message in that year. Other years keep "WELCOME TO / WRIGLEY FIELD" as an assumption. |

**Status, 18 Dec 2026.** Done, and on `main` since 4b25712:
- 0.1 and 0.6–0.10 in commit 3865d5e (ballpark signs and the lights note).
- 0.2–0.5 and 0.12 in commit 8317998 (neighbourhood signs and the parking notes).
- Fixes found in the render check:
  - 08f35bc, 4d024fa, 783e1b5: coal fence (z-fighting yard planks; SAHARA laid out as in the aerial);
  - 3a4d983, 783e1b5: W7's name carved on the building front;
  - b5ddba3: the 1990–2015 ticket beam;
  - 16ec23e: the 2010 face on 3631.
  - Notes in 3b6443a, build in 5eef53a.
- 0.13 (the 1982+ marquee board by year) in its own commit, found after the batch.
- 0.11 is half done: the 1987 photo is in the facade note; the colour sentence waits for 2C.1.

What the work found, beyond the rows above:
- **0.1:** the 1951 board reads "PITTSBURGH APRIL 2?-24". The LoC master TIFF is no sharper than the JPEG. Retrosheet has the Pirates at Wrigley on the 23rd and 24th only, so the model shows 23-24. Years with no photo show an empty board with faint letter rails.
- **0.2:** the 2017 face is Toyota ("OFFICIAL VEHICLE OF THE" and a Cubs roundel). The 2022 aerial shows the board lit but unreadable, so 2019+ is a plain lit board.
- **0.3:** the 1951 fence is a long light board whose own lettering is too faint to read, with a dark "SAHARA / COAL" panel at the south end by the tracks. Held to 1961 as an assumption.
- **0.4 (Q.15 settled):** Sports World's frame had two faces. The north face showed Comcast in 2007, with the US Cellular board on a taller frame behind it (`957963902`). The west face toward Clark showed Jack Daniel's in 2007 (`957941254`, the same day) and xfinity "Go Cubs" in 2018. The Cubby Bear board is blank before 2010, Coors Light 2010–15 and Apple from 2016. Each face is held to the next photographed face, or to 2018, where the model still ends both frames (clark.md says the Sports World frame stood after 2018; not changed here).
- **0.5:** W4's "773-248-ROOF" (2016) is a green "WRIGLEYROOFTOPS.COM" by 28 Sep 2024 (`m/c27_3b_stand_lf_corner_3840.jpg`). The 3617–21 banner is charcoal "www.WRIGLEYROOFTOPS.com" (2010); it is drawn on 3619 only (3617 has no mapped roof) and held after 2012 as an assumption.
- **0.6, found in the render:** 1990–2015 had no beam behind "Advance Tickets", so the gold script sat on light stucco. Both 2007 Highsmith photos show a dark green beam over the ticket windows and the roundel bay, with the script about 10 ft long. The beam is now drawn on those bays; its 1990 start is assumed. The windows themselves are still 2C.2.
- **0.5, found in the render:** "BEYOND the IVY" on W7 (1048 W Waveland) is carved in the stone under the roofline in 2010 (`ov_4515317493`), not a banner. A roof outline is set back from the front wall, so a plate placed at its edge below the deck is hidden by the parapet; the carved plate now uses the host building's front.
- **3631, found in the render:** the 2010 photo `ov_4515300643` shows a white Miller Lite face (gold glass, "Lite" oval), where the model held the 2009 "GREAT TASTE / NOW PLAYING" face to 2024. Built for 2010 with its unreadable slogan left plain, and held to 2024 as an assumption.
- **0.13, found after the batch:** "WELCOME TO / WRIGLEY FIELD" on the 1982+ board is not invented (2007 Highsmith; Nov 2025), but the model showed it in every year, against photos of other messages. Now each photographed year shows its own: "JUVENILE DIABETES" 1987; "CUBS WIN!!" 1997 (Retrosheet: Cubs 8, Mets 3, 5 Sept); "MARLINS 0 / 5TH INNING / CUBS 1" 2003 (a night game; no regular-season game fits, so probably the playoffs); "MARLINS 15 / BOTTOM 8TH / CUBS 5" 2005 (Retrosheet: 15 June, the Cubs' 5 in the 7th); the AAA advertisement 2008; "CUBS WIN" 2010; tours 2012; Twitter 2014; "ANGELS VS. CUBS / 7:05 P.M." 2016 (Retrosheet: 9–10 Aug, night); "PHILLIES VS. CUBS / 1:20 P.M." 2024 (Retrosheet: 4 July, day). Left out: "SAVE FERRIS" (1986, a film still), 2006 (a flag covers half the words), 2019 (too small to read), a third 2014 message (half unreadable). Second messages in a year are in facade-old.md §7.8 and facade-new.md §7. The 2014 "CELEBRATING 100 YEARS" panel and the finer 2010–14 board are still 3C.8.
- **Q.8 settled in part:** the 2024 "Coca-Cola" neon stands on a frame above W5 (1040–42 W Waveland), and "NÜTRL" is on posts on the left-field bleachers, in front of W3. Neither is on the Kenmore roof. Both are built (28 Dec 2026). The Kenmore roof now has no words from 2013 (the 2022 aerial's plain colour); Horseshoe Casino 2009–12 still rests on text only.

Also blocked on wording, so leave these plain until a photo is read:
- the 1914 roof pennants and the 1915 scoreboard advertisement;
- the 1919–22 Wilson sign;
- gate letters J/K positions and GATE 1/2 for 2016–21. The 2009 street-wall photo does show J and K at the Waveland corner (2B.5);
- the 2014 fascia banner, door advertisements, the 2024 brick-wall sponsor marks;
- the 1951 roof boards on the Kenmore house;
- the 3631 billboard faces 1915–53 and 2011–24 (2010 is now built from its photo, the slogan plain);
- the Kenmore roof 2009–25. "United" (2013+, text only) is gone; Horseshoe Casino (2009–12) is still drawn from text only.

---

## Batch 1. Items 1–5

See part 2 for full instructions. In brief:
1. **Camera presets that work in every era.** **Done** (see part 2).
   - Upper deck in 1914–26 sits under or on the roof.
   - 1914 Bleachers floats over the grass.
   - Rooftop is blocked by the Kenmore turret.
   - Changing the year doesn't move the camera.
2. **Street paint.** The 1951 aerial shows a solid white line on Addison, two crosswalk bars at Clark and Addison, and nothing on Sheffield or Waveland. **Done** (see part 2).
3. **The 3701 N Kenmore turret:** engaged with the house, with windows, its cone rising from the eaves. **Done** (see part 2).
4. **The 1937–2005 bleacher back:** open steel under a concrete rim, chain-link about 8 ft, and the tall Waveland screen of c.2000–05. This also covers the open pale frame under the centre-field tier (`sb/2003_back_from_L_train_crop.jpg`) and the roughly 25 ft Waveland net (`sb/2000c_front_oblique_waveland_wall.jpg`). **Done** (see part 2); the screen dates from 1978.
5. **Video-board backs (optional):** light grey panels already; only small fixes.

**Status, 18 Dec 2026.** Items 1–4 are done on `claude/vibrant-darwin-mx3ycz`, one commit each (a960ffc turret, 49be97e cameras, 85f0f6f paint, 2948c1b bleacher back), with the build after them (edba8eb). On `main` since edba8eb. Item 5 waits for the user to keep it or drop it.

---

## Batch 2. Places where the code contradicts a photo

Most are small (S, under an hour). M is a few hours. Each row needs its dating comment and the features.ts `note`/`source` update.

### 2A. Field, wall and grandstand interior (interior.md, park25.md, details-2026.md)

| # | Subject, years | Evidence | Code | Fix | Size |
| --- | --- | --- | --- | --- | --- |
| 2A.1 | Distance numerals | Stacked vertically beside each pole (355, 353). 368 has 1.3 ft digits on a 2.5×1.5 ft patch, centred 5 ft up. White on a small dark board to 1981. `int/1970_rf-line-crop_bolinger6.jpg`, `int/1978_lf-corner-door-fence_780819b.jpg`, `int/2012_lf-corner-355_lf2012.jpg`, `int/2009_368-crop_3520075376n.jpg`, `int/1981_wall-red-door-368_810611a.jpg` | `park.ts:212-216`, `textures.ts:738` (5.6×2.6 ft, about 2.3 ft digits, no board) | Vertical stacks by the poles, 1.3 ft digits, a dark board to 1981 | S |
| 2A.2 | Top of the ivy, 1970+ | A bare brick band of 1–1.5 ft shows between the ivy and the basket. `int/1988_cf-wall-door-basket_reagan1.jpg`, `int/1995_outfield-from-home_19950904-05.jpg`, `int/2005_bare-vines-door_apr05.jpg` | `park.ts:1160` (ivy runs over the cap every year) | From 1970, stop the ivy about 1.25 ft below the wall top | S |
| 2A.3 | Grandstand seat colour, 2012+ | Grey-green, #3c5450 (2012) and #46555e (2024). Bleacher benches #343f39 (2016). `int/2012_seats_seats.jpg`, `m/c33_stand_behind_plate_1280.jpg` | `park.ts:174, 308` (#235c40, #2f6a4c) | About #3f5652 from 2012. Earlier years unknown | S |
| 2A.4 | Box-seat rail, c.1954 | White pipe rail (`int/1954_outfield-colour-postcard_nby10175.jpg`) | `park.ts:593` (green) | White until the change year, which is unknown (Q.2) | S |
| 2A.5 | Upper-deck LED ribbon | Present in August 2012; none in 1997 or 2005. `int/2012_1b-grandstand_7812063764.jpg`, `int/2012_lf-fascia-ribbon_ribbon2012.jpg` | `park.ts:873` (from 2015); LEARNINGS §3 also says 2015 | Start in 2012 with the 2012 content, which is readable in the photo. Fix LEARNINGS | S |
| 2A.6 | Retired-number flags | Two per pole in 2018 (`pk/ov_42634015735.jpg`); none on the LF pole on 28 Sep 2024 (`m/c27_3b_stand_lf_corner_3840.jpg`) | `park.ts:547-551` (three per pole 2009–25) | As photographed; other years held, marked as assumptions | S |
| 2A.7 | Batter's-eye box, 2015+ | Sits left of dead centre (carried over from the last round) | `park.ts:304` (u 262–322, about 10 ft right of centre) | Measure the offset on `m/c26_scoreboard_bleachers_1280.jpg` and `sb/2025_front_sharp.jpg`, then move it | S |
| 2A.8 | Corner fences, 1937–2014 | LF 1978: green board about 5 ft, a paler band about 4 ft, then tall chain-link. RF c.1954 and 1970: no board, a cream pipe rail and fence (`int/1970_rf-bleachers-buildings_bolinger2.jpg`) | `park.ts:236` (green board in both corners every year) | LF: chain-link over the board, at least from 1978. RF to 1984: cream (#f2efe4) rail and fence | S |
| 2A.9 | Side walls near the poles | RF 1970: brick about 11 ft at the corner, falling to about 4 ft. Pads by April 1996 (`research/img/1937-1987/1996-highsmith-loc-18121-ballgame.jpg`). 2024: 8–10 ft near the LF pole, padded (`m/c27…`) | `park.ts:592` (3.6 ft everywhere) | Ramp up over the last 40–60 ft before each pole; pads from 1996 | M |
| 2A.10 | RF corner gate | The widest opening: a solid door in 1954 and 1970; a chain-link double gate about 13.5×10.4 ft in 2012 (`research/img/1988-2025/Wrigley_field_right_field_wall_and_ribbon_screen.jpg`) | `park.ts:209` (a standard 4.3×7.5 door) | About 13×10 ft: solid leaves to 2011, chain-link 2012–14, green panel 2015+ | S |
| 2A.11 | RF corner, 2015+ | No GRAINGER panel or WRIGLEYROOFTOPS.COM fence described there (`int/2023_rf-pole_52812489182.jpg`) | `park.ts:651-673` (copied from LF) | Check the photo; blank them if absent | S |
| 2A.12 | Grass mowing, 1970–89 | The 1970 photo (`ph/cubs-reds-1970.jpg`) and the c.1954 postcard show near-plain turf. The model's 1970–89 era has visible straight bands | `textures.ts:36` (era 2 from 1970) | Check 1970s–80s photos. Move the band start or soften it | S |

### 2B. Scoreboard, bleachers and street walls (scoreboard.md, streetwalls.md)

| # | Subject, years | Evidence | Code | Fix | Size |
| --- | --- | --- | --- | --- | --- |
| 2B.1 | Scoreboard face colour | Olive #4a5a45 before the 2010 repaint, #2f4a3f after | `textures.ts:340` (#1d4a37 all years) | The two colours | S |
| 2B.2 | VIS / HITS / CUBS line | Present in 1997 (`sb/1997_front_cubswin.jpg`) | `textures.ts:379` (from 2010) | From 1997 at least; find its first year | S |
| 2B.3 | Pennant strings | 4-4-4 around 1983 | `scoreboard.ts:104` (5-5-5 from 1938) | Follow the photos by era: the count tracks the league's size | S |
| 2B.4 | Bleacher walls, 2006–14 | The wall stays within about 2 ft of the old line, 13–14 ft high on a 1 ft base. Deck juts 8–10 ft. Pilasters 12–14 ft apart; brackets every about 25 ft; fascia about 3.5 ft; stairs at the ends. `sw/2006_waveland_wall_cantilever_bus_aebc5a46.jpg`, `sw/2007_sheffield_wall_cantilever.jpg` | `park.ts:74, 414-421`; `bleacherStreet.ts:222-230` | Rework to the photos | M |
| 2B.5 | Waveland end by the grandstand, 2006–14 | An 11 ft grey concrete panel wall, Gate J (12×12 ft) and Gate K, both lettered "GATE / J" and "GATE / K", and a buff pylon about 45 ft. `sw/2009_waveland_gate_K_J_crop.jpg`, `sw/2007_waveland_lf_corner_gate.jpg` | `park.ts:623-631` (14 ft brick, no gates); `facade.ts:59` places "GATE J/K" at bays 0–1 | Concrete wall, both gates as photographed, the pylon. Reconcile with the facade's J/K | M |
| 2B.6 | Sheffield end by the grandstand | 2006–14: a brick pier with a green gate and a stair (`sw/2011_sheffield_addison_santo_statue_beeb5f12.jpg`). 2015+: an 8 ft picket fence, an open yard, a stair, a 12 ft pavilion (`sw/2018_sheffield_rf_gate_stair_3625630f.jpg`) | `bleacherStreet.ts:268`; `park.ts:651-677` (solid brick and a green block) | Build both eras | M |
| 2B.7 | Bleacher service door, 2006–14 | One 7×9 ft door with dark green leaves on Sheffield (2007 photo above) | `bleacherStreet.ts:231` (a red-brown 5×7.5 door at every 5th pilaster) | One green door | S |
| 2B.8 | Bleacher gate sweep, 2006–14 | Arc about 110–120 ft | `bleacherStreet.ts:14` (half 42) | Half about 57 | S |
| 2B.9 | Bleacher gate lettering by era | 2006–11: BUD LIGHT in brushed metal or white, about 22 ft, over BLEACHERS in serif, 16 ft. 2012–14: condensed BLEACHERS, 9 ft. 2015+: green band 38–40×3 ft, lit, with a neon bow-tie. `sb/2006_gate_new_budlight.jpg`, `sb/2024_back_drone_night.jpg`, `ph/bleacher-gate-2007.jpg`, `ph/bleacher-gate-2012.jpg`, `ph/bleacher-gate-dusk-2021.jpg` | `bleacherStreet.ts:46, 205` (one 44 ft BLEACHERS for every era; BUD LIGHT in blue; no glow) | Letter each era as photographed | S |
| 2B.10 | GATE 10 pylons, 2015+ | At the quarter points of the fence, not on the end piers | `bleacherStreet.ts:190` | Move them | S |
| 2B.11 | Corner gate before 2006 | A dark green fascia with two globes per streetwalls.md. The code reads the same photo as grey with four globes | `bleacherStreet.ts:166-175` | Re-read `sw/2003_bleacher_corner_sheffield_from_L_crop.jpg` and follow it | S |

### 2C. Grandstand exterior (facade-old.md, facade-new.md)

| # | Subject, years | Evidence | Code | Fix | Size |
| --- | --- | --- | --- | --- | --- |
| 2C.1 | West side colours, 1938–59 | Frame and rails cream; a red-orange band at the first-floor lintel (about 10 ft); red-brown base. `FO/1950s_west_side_colour_tracks.jpg` (c.1953–57) | `facade.ts:102` (dark steel 0x3a4a44); `facade.ts:136` (band only in corner bays, at about 25 ft) | Steel #E6DDC4 on the west side; band #B8442E at about 10 ft | S |
| 2C.2 | Clark ticket windows, 1960–2015 | 18 windows numbered 10–27 in about 4.5 bays, each group in one shallow recess about 17 ft wide with a segmental head. `FO/2007_clark_ticketwindows10-21_highsm64239.jpg`, `FO/2007_clark_groundstorey_cubslogo_tickets22-27_highsm64239.jpg` | `facade.ts:162-166` (16 windows, one arch each) | One recess per group, numerals 10–27 (see also 0.6) | S |
| 2C.3 | Gate F grilles, 1990–2015 | Open coiling grilles that read near-black: one about 16.5 ft per bay for 3 bays, then three about 9 ft; a solid slatted shutter only at the last opening on Addison. `FO/2007_gateG_gateF_rollgrilles_highsm64239.jpg`, `FO/2010_rollgrille_close_4437328948.jpg` | `facade.ts:67, 271` (solid slatted doors) | An open-grille alpha texture | S |
| 2C.4 | Ramp dormers to 2015 | 1951: seven (four west, one east of the marquee, two on Addison). 2007: 20×16 ft with a bell-curved parapet and green coping, a 12×9 ft opening of chain-link (open in 1951). `FO/1951_aerial_grandstand_grogan.jpg`, `FO/2007_addison_chainlink_fascia_dormer_highsm64239.jpg` | `park.ts:899-913`, `textures.ts:835` (9, evenly spaced, segmental, louvred) | Count, positions, parapet, infill by year | S |
| 2C.5 | Rebuild phasing, 2016 | In August 2016 only the west side and the west half of the curve are rebuilt. Addison and the main gate follow Nov 2016–Apr 2017. Gate numbers first seen in 2019. `EX/2017_marquee_grandstand_IMG_2339.jpg`, `EX/2017_grandstand_exterior_2326.jpg` (both Aug 2016), `FN/2019_marquee…` | `facade.ts:16, 39, 335` | 2016: east curve and Addison in the 1960–2015 state. Plaques and boards from 2019 (2017–18 an assumption) | M |
| 2C.6 | Ticket bays, 2016+ | Four ticket bays, the fourth at the start of the curve. k25 is a ticket bay in Aug 2016 and storefront by 2019. `FN/2024_west-elevation-tickets-grilles_8506.jpg` | `facade.ts:28, 40, 47-49` (k22–23 get the Addison slits; k25 storefront from 2016) | Ticket bays at k21–24; k25 storefront from 2019 | S |
| 2C.7 | TICKETS signs, 2016+ | Dark letters about 14 in high standing on a green canopy 12×1.5 ft at 9 ft; gooseneck lamps at 8.5 ft. `FN/2017_west-tickets-grilles_185032.jpg` | `facade.ts:165` (cream text on a green band) | Canopy, letters, lamps | S |
| 2C.8 | Sunburst grilles, 2016+ | A 16×9 ft field: star-and-ring friezes top and bottom, bars at 5 in, a 6 ft arch to 12 ft with about 30 radials and 13 studded rays. `FN/2017_sunburst-grille-close_184827b.jpg` | `texturesExt.ts:140-152` (diagonal lattice) | Redraw | M |
| 2C.9 | Gate 3, 2016+ | Four leaves 3.6×8.5 ft with star-and-ring panels, pickets at 4 in and a roundel; three separate hipped canopies stepping forward. `FN/2025_gate3-leaves-crop_nov25.jpg`, `FN/2025_marquee-corner-front_nov25.jpg` | `texturesExt.ts:120-130`; `facade.ts:39, 289-296` (lattice leaves, one canopy) | Redraw the leaves; three canopies | S |
| 2C.10 | Addison straight, 2016+ | Stucco to about 16 ft with slit windows; a red band with pier caps at 16–19 ft; grille above. `FN/2022_aerial-crop-addison.jpg`, `EX/2021_addison_sheffield_51484052613.jpg` | `facade.ts:48, 277-298` (stucco to 9.6 ft) | Raise the bands | S |
| 2C.11 | West fascia, 2016–18 | Exposed cream lattice truss at 40–44 ft; panels by 2024. `FN/2018_west-from-plaza-lawn_43344192702.jpg` | `facade.ts:314-317` | Lattice to 2018, then panels (change year an assumption) | S |
| 2C.12 | Upper rear wall, 2016+ | Green steel and glazing. My 2024 render from Clark shows cream arches where `ph/west-facade-gallagher-way-2024.jpg` shows green | `park.ts:890` | Green glazed wall from the rebuild (with batch 4, L.3) | M |

### 2D. The park before 1937 (early.md)

| # | Subject, years | Evidence | Code | Fix | Size |
| --- | --- | --- | --- | --- | --- |
| 2D.1 | Roof ends, 1914–22 | 1B end a battened gable, 3B end hipped. The roof stops about 2 bays (about 66 ft) short of the 1B seat end. `EA/1914_panorama-rigot_wppan14.jpg`, `EA/1914_kwf-pano_crop-1b-end-detail.jpg` | `parkEarly.ts:115, 141-147` | Hip the 3B end; shorten the roof | S |
| 2D.2 | LF corner, 1915–22 | A low light-coloured curved wall, cars parked inside. `EA/1915_panorama_wppan15.jpg` (halftone, low confidence) | `parkEarly.ts:221` (a 12 ft dark board fence) | Low cream wall about 4–5 ft, marked low confidence | S |
| 2D.3 | Office block, 1914–26 | Two storeys; 8 small windows in the upper storey over 4 bays, on the Addison side of the corner. `FO/1923_relocation_clark_addison_popmech.jpg` | `parkEarly.ts:101-103`; `facade.ts:88, 189-191` | 4 bays, about 25 ft, upper windows only | S |
| 2D.4 | 1914 scoreboard after 1 May | About 100×25 ft. `EA/1914_leftfield-may_wplfm.jpg` | `parkEarly.ts:229` (60 ft) | Widen; keep the blank middle | S |
| 2D.5 | Marquee colour, 1934–37 | Pathy: "originally light green" | `textures.ts:390`, `park.ts:1298` (#44724f) | About #8fb79a, marked as an estimate | S |

### 2E. Neighbourhood (outfield.md, clark.md, bars.md, gallagher.md)

| # | Subject, years | Evidence | Code | Fix | Size |
| --- | --- | --- | --- | --- | --- |
| 2E.1 | W4, W6, W7, W8 on Waveland | Four storeys; W6 is cream precast. `ov/169955121.jpg`, `ov/169954834.jpg` (2006), `ov/34097114982.jpg` (2017) | `context.ts:53, 488` (OSM's 3 storeys, red) | STOREYS 4; W6 cream | S |
| 2E.2 | S5, 3639 Sheffield | Buff brick by 1988 and in 2009–10 | `context.ts:63` ('stone') | 'buff' | S |
| 2E.3 | Firehouse, Engine 78 | Tan-brown brick, #9b8362 in sun (`ov/34097114982.jpg`, 2017) | `context.ts:490`, `contextTextures.ts:361` (red) | A tan-brown variant | S |
| 2E.4 | The Dugout, 950 W Addison (210331425) | 3 storeys, brown sandstone, steep front gable (`fl/23967798635.jpg`, 2016) | 4 storeys of red brick | STOREYS 3, stone face, gable | S |
| 2E.5 | Sluggers (210329767); 3658 N Clark (158622318) | Tan or buff brick (`fl/4515963344.jpg` 2010; `fl/957966722.jpg` 2007) | Red from the hash, no LOOK entry | LOOK face buff | S |
| 2E.6 | Sports Corner, 2010–13 | The cream building already stands in June 2010 (`fl/5023378415.jpg`) | `context.ts:44, 79` (the old box also draws 2010–13) | End the old box in 2009 | S |
| 2E.7 | Building at Addison and Clark, 2018 | Still under construction on 13 Jul 2018 (`cl/42488204465.jpg`) | `context.ts:47` (finished in 2018) | Construction site 2016–18 (sheathing, crane); finished from 2019 | S |
| 2E.8 | Cubs Park Storage warehouse | 1951 and 1958 aerials: 5 storeys, about 58 ft, north face about 20 ft south of 1031–35 W Addison. A light-on-dark sign "CUBS PARK STORAGE CO." / "MOVING" / "STORAGE". `research/img/neighborhood/loc_1951_aerial_crop_addison_south.jpg`, `FO/1958_aerial_clark_addison_14892326362.jpg` | `context.ts:96, 541-545` (about 90 ft too far south, "STORAGE" only, dark on cream); `context.ts:88` overlaps the site | Move to G(-20,-415,80,-355) ±30; trim the overlapping box; the photographed lines only. Years 1923–80 are placeholders (Q.13) | S |
| 2E.9 | Clark roadway, 1914–57 | Brick outer lanes, a light granite-sett track strip about 18 ft, span wires kerb to kerb at about 21 ft every about 100 ft (`fl/33922350116.jpg`, 1935) | `context.ts:325` (asphalt from 1930), `props.ts:340`, `context.ts:957` | Brick and setts on Clark to 1957; span wires | M |
| 2E.10 | Street lamps on Clark and Addison, 2000–25 | 2007–10: green davit poles with cobra heads, a white acorn lantern lower on the same pole, banners (`cl/957976020.jpg`, `cl/957978570.jpg`, `fl/4515963344.jpg`). 2018: black scroll-arm acorn poles, paired banners (`cl/42675599654.jpg`, `cl/42488124325.jpg`) | `context.ts:1145-1147`, `props.ts:327-334` | Those two types; banners with photographed text only | M |
| 2E.11 | Gallagher Way lawn | The lawn's rounded corner is on the south-east (2022) | `context.ts:1042` (cut on the north-east) | Move the corner | S |
| 2E.12 | Players' and fans' lot, 1990–2014 | A yellow pipe rail at e≈-300 from n≈167 to Waveland; stalls only east of it (`fl/957116069.jpg`, 2007) | `context.ts:1011` (stalls everywhere) | The rail; open ground west of it | S |

**Status, 18 Dec 2026.** Batch 2 is done on `claude/vibrant-darwin-mx3ycz`, one commit per area: 8a32f7f (2A), 009a6d6 (2B), 7e74ded (2C), 267bed8 (2D), b5ae70e (2E). The build follows them (51a801e). On `main` since 51a801e. Where the photos disagreed with this plan:
- **2B.** Pennants in c.1983 are two strings of six. BUD LIGHT and BLEACHERS sit side by side in 2006. The pre-2006 corner gate has two globes. `2018_sheffield_rf_gate_stair_3625630f.jpg` is the Waveland left-field corner, so Sheffield from 2015 is held as an assumption.
- **2C.1.** The 1950s band is on the floor beam at about 24 ft, not at 10 ft.
- **2C.4.** The 1951 aerial shows **eight** dormers, not seven.
- **2C.5.** The premise was wrong: by August 2016 the **whole** corner is rebuilt, the west side and the full marquee curve (B16, the 2016 marquee photos). Only the Addison straight waits for 2016-17 (`bayYear`).
- **2C.9.** 2019 has three GATE 3 plaques.
- **L.3, dormer part.** The dormers survive the rebuild: four from 2016, at t = 0.27, 0.38, 0.62 and 0.76. That part of L.3 is done; the elevator tower, club boxes and stair tower are not.
- **2E.1.** The old cream override was on W7, which is red. W6 is the cream one.
- **2E.4.** The Dugout's sandstone is drawn as the atlas brown; there is no stone texture.
- **2E.8.** The sign's lower panel is light with dark letters (MOVING / STORAGE); a third line is not legible. The footprint sits 26 ft east of the spec, inside its ±30 ft, to clear the gabled building.
- **2E.10.** The 2018 scroll-arm posts are tall, with the lantern at about 22 ft, and alternate with bare black davits. The 2016 photo on Addison shows black davits with red banners.


---

## Batch 3. Missing details that photos already show

All are "not drawn yet". Sizes as in batch 2. Wording only where the photo reads it.

### 3A. Field and grandstand interior

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3A.1 | Dugout fronts: chain-link infill 1981–2017, padded green top rail 2008–25. Code: `park.ts:1103` | `int/1981_1b-dugout-low-wall_810611b.jpg`, `pk/ov_36454601265.jpg`, `research/img/p3/dugout/20140919_Scott_Van_Slyke.JPG`, `int/2021_fascia-nuveen_51331256578.jpg` | S |
| 3A.2 | Dugout roof edge 2008–14: green band with a red stripe, white "State Farm" / "cubs.com", white fascia with red State Farm marks. 2018+: the last 10 ft at the outfield end plain. Code: `park.ts:1081`, `textures.ts:925` | details-2026.md rows for 2008, 2012, 2014; `m/fb_topdown_2024_1280.jpg` | S |
| 3A.3 | Camera wells at the home end of each dugout, 2010–25: sunk 8–10 ft long, low rail, stone-capped end | `int/2010_visitors-dugout_jun10d.jpg`, `ph/visitors-dugout-2010.jpg` | S |
| 3A.4 | Bullpens 1937–2016: bench against the wall, an 8 ft pipe-frame screen, a blue tarp roll about 3 ft across. Code: `park.ts:1214-1231` | `int/2010_visitors-bullpen_jun10b.jpg`, `int/2005_tarp-roll_tarp05.jpg`, `int/1997_grandstand-from-rf_19970628-03.jpg` | S |
| 3A.5 | Bullpens 2017–25: grass berm, dark green ribbed canopy, glazed box in the left-centre well (RF pen unknown) | `int/2017_lf-board-well-bullpen_20170915-39.jpg` | M |
| 3A.6 | Hanging auxiliary scoreboards under the upper deck, 2011+ ("AT BAT / GUEST / CUBS / INNING", 2016) | `int/2011_aux-scoreboard_20110807-08.jpg`, `int/2016_grandstand_img2419.jpg` | M |
| 3A.7 | Press-box signs: "WGN SPORTS" and "WGN 720 AM" (1997); "Comcast SportsNet" and "WGN RADIO 720" (2011). Code: `park.ts:980` | `int/1997_upper-pressbox_19970905-09.jpg`, `int/2011_pressbox_20110807-11.jpg` | S |
| 3A.8 | Roof guardrail from 1988 (now from 2016, `park.ts:956`); roof soffit speakers every about 30 ft, a camera dome, the 2024 "Chicago CUBS" banner | 1997 and 2024 photos; `m/c36_3b_stand_side_1280.jpg` | S |
| 3A.9 | Bleachers 2006–14: red "Bud Light Bleachers" awning over the back rows (LF, CF); RF patio with red tables | `int/2006_batters-eye-lounge_169955527.jpg`, `int/2006_pano-rf_169877822.jpg`, `int/2012_outfield-from-upper_7812031760.jpg` | M |
| 3A.10 | CF ribbon text for 2025 ("YETI · tastytrade · 0:14 · GRAINGER"); keep 2015–22 neutral. Code: `park.ts:337` | `sb/2025_front_sharp.jpg`, `ph/center-field-scoreboard-2025.jpg` | S |
| 3A.11 | LF bleacher top: "NUVEEN" 2016, lower-case "nuveen" on a tan frame 2017–21; "JIM BEAM" on the fascia 2016 and 2024. LF board east end chamfered (`park.ts:486`) | `int/2016_lf-board-wintrust_img2431.jpg`, `pk/ov_32795428898.jpg`, `m/south_drone_1280.jpg` | S |

### 3B. Scoreboard and bleacher corner

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3B.1 | Message board under the scoreboard: 1982–87 a 30×5 board with "Budweiser" and "BUD LIGHT" side panels about 14 ft each; 1988–2005 an amber dot matrix; 2009–14 a strip about 58×5 ft. Code: `scoreboard.ts:118` | `sb/1983_front_buckner_msgboard.jpg`, `sb/2009_front_underarmour.jpg`, `ph/outfield-from-home-1995.jpg` | S |
| 3B.2 | Top edge 1988–2014: about 10 floods and a horn cluster at each corner. Code: `scoreboard.ts:111` (8, no horns) | `sb/1997_front_cubswin.jpg` | S |
| 3B.3 | Board ends: stacks of 5–7 louvres, each about 3×2.5 ft; light grey 1977, dark green by c.2000. Code: `scoreboard.ts:69` | `sb/1977_end_sheffield_wall_winflag.jpg` | S |
| 3B.4 | Back sign glows red-orange at night (2017+). Code: `scoreboard.ts:75` | `sb/2017_back_night_neon.jpg` | S |
| 3B.5 | CF corner 2006–14: glazed booth with a Cubs roundel, glass lift tower | `sb/2012_gate_crop.jpg` | S |
| 3B.6 | CF corner 2015+: four white flagpoles, blue blade signs, glass-railed club level. Code: `park.ts:438` (green rails) | `sb/2018_back_gate_axial_day.jpg` | S |
| 3B.7 | VIP ENTRANCE gate on Sheffield (seen 2011) | `sb/2011_vip_gate_R_sheffield.jpg` | S |
| 3B.8 | Sheffield overhang 2015+: grey condenser units under it; on Waveland 2016 two fascia levels with diamond-mesh rails. Code: `park.ts:403-413` | `sw/2018_sheffield_cantilever_rf_board_back.jpg`, `sw/2016_waveland_wall_lf_videoboard_IMG2281.jpg` | S |
| 3B.9 | Williams and Santo statues at Gate D, 2010/11–14: black plinths lettered "SWEET SWINGING / BILLY WILLIAMS" and "RON SANTO" | `sw/2010s_gate_d_billy_williams_221e86e0.jpg`, `sw/2011_sheffield_addison_santo_statue_beeb5f12.jpg` | M |
| 3B.10 | The Left Field Gate's grandstand end, 2015+: an open steel frame where the model draws a solid block (carried over) | `sw/2018_waveland_left_field_gate_1da8ec74.jpg`, `sw/2018_waveland_east_from_lf_gate_c663d0f7.jpg` | M |

### 3C. Grandstand exterior and marquee

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3C.1 | Upper-deck rear wall 1937–2014 by era: 1951 open arches where ramps land, blind arches with paired windows elsewhere; 2007 blind arches with a green hood and a strip of sliding windows above. Code: `textures.ts:233-240` | `FO/1951_marquee_corner_booths_crop_grogan.jpg`, `FO/2007_upperdeck_rearwall_terrace_highsm64239.jpg` | M |
| 3C.2 | Players' lot 1937–59: a strip for about 25 cars inside a low white kerb wall with a rounded south end | `FO/1951_west_side_crop_grogan.jpg`, `FO/1958_aerial…` | S |
| 3C.3 | Corner terrace about 1988–2014: white X-frieze railing 4.5 ft, a white 12 ft flagpole per bay, a green boarded shed. Code: `park.ts:898` | `FO/2007_upperdeck_rearwall_terrace_highsm64239.jpg` | M |
| 3C.4 | Roof-edge flagpoles on the street side, all eras: one about 10 ft per bay (1951, 1958); about 18 ft per bay 2016+, red and white flags 2019, blue swallow-tails 2024–25 | `FO/1951_*`, `FN/2019_marquee-corner-from-clark_47996783347.jpg`, `FN/2022_aerial-crop-addison.jpg`, `ph/west-facade-gallagher-way-2024.jpg` | M |
| 3C.5 | 2006–14 street furniture: Gate F pylon (two cream posts, a green arched panel, a map board); silver pennant poles at 45° from the mezzanine columns | `FO/2006_marquee_gateF_pylon_169879460.jpg`, `FO/2009_addison_chainlink_flags_wisley.jpg` | S |
| 3C.6 | Red brick pavers (#91766E) on the Clark plaza and at Gate D 2008+; on the park-side sidewalks of Waveland and Sheffield from 2006 and of Clark and Addison from 2015. Code: `context.ts:328, 354-365, 1011` | `FO/2008_addison_sidewalk_36298981171.jpg`, `FO/2010_gateD_addison_sheffield_4515305005.jpg`, the 2006–07 street-wall photos | M |
| 3C.7 | Friendly Confines Cafe (seen 2003–10): one storey, cream, five segmental arches, pale green fascia, roof terrace by 2010; end year unknown | `FO/2003_gateD_rf_corner_2519935821.jpg`, `FO/2010_gateD_rollgrilles_cafe_4436545753.jpg` | M |
| 3C.8 | Marquee 1982–2015 variants: red-orange neon at night; a finer amber LED board 2010–14; 2014 "CELEBRATING 100 YEARS" and blue "1914"/"2014" wraps. Code: `textures.ts:410-413`, `park.ts:1303` | `FO/2010_marquee_night_neon_4784636571.jpg`, `FO/2012_marquee_6949200756.jpg`, `FO/2014_marquee_100years_14667520656.jpg`, `FO/2014_marquee_wraps_wide_14503890848.jpg` | S |
| 3C.9 | Marquee 2016–25: LED board about 26×6.5 ft; Toyota panel (oval on red Aug 2016; white square with emblem and "TOYOTA" from 2019); face faded to about #e8605c 2024–25; four poles about 25 ft at 60° with gold balls | `FN/2025_marquee-corner-front_nov25.jpg`, `EX/2017_marquee_grandstand_IMG_2339.jpg`, `ph/marquee-cubs-win-2024.jpg` | M |
| 3C.10 | Sportsbook and Right Field Gate: a bare 2-storey frame in June 2022; then green steel, grey glass, curved glass corner, about 32 ft, "DRAFTKINGS / SPORTSBOOK"; the "WINTRUST / RIGHT FIELD GATE" pavilion north of it. Code: `context.ts:47, 486` | `FN/2025_addison-sheffield-corner-sportsbook_4921.jpg`, `FN/2025_sportsbook-rightfield-gate_4923.jpg`, `FN/2025_sportsbook-sign_4929.jpg` | M |
| 3C.11 | Statues 2008–25: Banks on the Clark plaza 2008–15 (granite cube, brick planter, wood fence), on the west curve Aug 2016, from 2018 a taller black plinth lettered "ERNIE BANKS 'MR. CUB'"; Sandberg from 2024 at the north-east of the lawn. Code: `context.ts:1037`, `bleacherStreet.ts:151` | `FO/2008_banks_statue_clark_2597917956.jpg`, `ga/42488184315.jpg`, `FN/2024_west-north-end-sandberg_54288845405.jpg` | M |

**Status, 19 Dec 2026.** 3A–3C are done on `claude/vibrant-darwin-mx3ycz`, one commit per area: 46bc9f4 (3A), daade28 (3B), 90742fc (3C); the notes, catalogs and this status follow (90cb40f), then the build (ef5d41a). On `main` since ef5d41a. Done: 3A.1–3A.4, 3A.6–3A.10; 3B.1, 3B.3, 3B.4, 3B.7, 3B.9, part of 3B.8; 3C.1 (not the 1951 open arches), 3C.3, 3C.6, 3C.8, 3C.9 (not the poles), 3C.11. Left for later: 3A.5, 3A.11 (moved to 3E with the 2016 Kenmore turret and the nuveen/NUTRL letters), 3B.2, 3B.5, 3B.6, 3B.10, 3C.2, 3C.4, 3C.5, 3C.7, 3C.10, and the marquee poles of 3C.9 (where they stand is not settled). Where the photos disagreed with this plan:
- The catalog's "Bud Light Bleachers" is not borne out: where the 2006–14 bleacher dressing can be read it says Budweiser, a band on the upper tier from 2012 only (green in 2006).
- Banks's 2008 plinth reads "LETS PLAY TWO", without the apostrophe the catalog gives; copied as photographed.
- Williams and Santo stand at Gate D to 2021, not 2014: their plinths are still at the corner in a September 2021 photograph (facade-new.md).
- The 1997 tarp roll is 40–50 ft, not 28; before 2017 it stops short of the pen bench at 156 ft.
- Press box 2011: "comcast SPORTSNET / CSNCHICAGO.COM" and "WGN RADIO 720". 2015–16 the radio panel is drawn blank (no photograph), plain from 2017.
- 3B.8: no condenser units show in the 2018 Sheffield photograph. Drawn: the mesh-filled rail and the downlights. The second, glazed fascia level on Waveland near the LF board (2016) is not.
- Two bugs found on the way: the 2006–14 Sheffield service door was buried inside the brick (the bleacher stations run obliquely to the street, so `-set` along the path's normal is behind the face); and from 2008 a 9 ft grey strip ran along the edge of the brick apron (the sidewalk's run-off band, now brick on the park side).

### 3D. The park before 1937

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3D.1 | Sheffield end 1914–22: 2-over-2 windows, an 8 ft arched gate with X-braced doors, a plank fence. Code: `parkEarly.ts:105, 199-202` | `EA/1914_panorama-rigot_crop-east-end-stair.jpg`, `EA/1914_panorama-rigot_crop-sheffield-wall.jpg` | S |
| 3D.2 | 1923–26 cladding: stucco ground storey (#e8e0cc) and a lattice band on every bay (Pathy, an assumption); a picket gate at the Sheffield entrance. Code: `facade.ts:88-90, 272` | `EA/1923_sheffield-ticket-booths-bomb_wpbomb.png` | M |
| 3D.3 | 1923–33 roof sign as free-standing letters about 115 ft long between two small gabled dormers (see 0.8 for wording) | `FO/1923_relocation_clark_addison_popmech.jpg` | S |
| 3D.4 | 1915–22 LF bleacher front: a 4 ft board fence, posts at 8 ft carrying mesh to about 8 ft. Code: `parkEarly.ts:242` | `EA/1915_park_wp1915.jpg` | S |
| 3D.5 | Exterior painted "bright green" (Pathy; year uncertain, 1919?–22). Code: `parkEarly.ts:60` | Pathy, low confidence | S |
| 3D.6 | Sheffield wall 1929–36: a clay-tile coping; posts about 8 ft high at 8 ft centres, 2–3 ft in front, with wire. Code: `park.ts:1258-1262` | `EA/1929_kf-pano_crop-rf-corner-sheffield-wall.jpg` | S |
| 3D.7 | Flagpoles at each outfield end of the grandstand, 1927–36, about 1.3× the stand height | `EA/1929_kf-pano_crowd-july27_loc2007663541.jpg` | S |
| 3D.8 | World Series temporary bleachers, 1929, 1932, 1935 only: about 350 ft on Sheffield rising to 35–40 ft; about 300 ft on Waveland in two sections; timber and scaffold outside the walls | `EA/1935_ws-aerial-temp-bleachers_trib1005.jpg`, `EA/1929_ws-dugout_wpdug.jpg` | M |
| 3D.9 | 1914 seminary buildings: Eliza Hall's dormers, chimney and porch; the president's house's cross-gables and chimneys. The 1914 photo also shows Eliza Hall pale, where the model draws red brick. Code: `context.ts:72-73` | `EA/1914_outfield-april_wpout.jpg`, `ph/weeghman-left-field-1914.jpg` | M |

### 3E. Waveland and Sheffield buildings

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3E.1 | W5: two full-height bays with pediments | `research/img/1937-1987/1978_lf-bleachers-rooftops_780819a.jpg` | M |
| 3E.2 | S4, 3643–45: two bay towers with hipped caps | `ov/3614953812.jpg` | M |
| 3E.3 | S7, 3633: shaped gable from 1914 to about 1970, gone by 1988 (end year an assumption) | outfield.md | S |
| 3E.4 | W1: recessed porch stacks with black rails | `fl/51816012305.jpg` | M |

### 3F. Clark and Addison

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3F.1 | Traffic signals at Clark and Addison (none anywhere in the model): green mast arms 2000–14, dark 2015–25; "22 Clark" bus-stop sign | `fl/4515963344.jpg` (2010), `cl/42675599654.jpg` (2018) | M |
| 3F.2 | Kiosk with a polygonal roof at the NW corner of Clark and Addison, 1951 and 1958 | 1951 and 1958 aerials | S |
| 3F.3 | Cubby Bear green sheet-metal coping (#7c989b); its windows and those of Sports World are still plain glass (carried over) | `ga/4515957620.jpg` (2010), `cl/29521809218.jpg` (2016) | S |
| 3F.4 | The Sports World corner before about 1978: a 2-storey brick store with a stepped corner gable, glazed upper bay, awnings, a projecting "Coca-Cola" sign | `fl/33922350116.jpg` (1935), the 1951 aerial | M |
| 3F.5 | E2 (445947685): one storey with three stepped curved stucco gables (1935); tan brick 2010; brown 2018 | `fl/33922350116.jpg`, `fl/4515947878.jpg` | S |
| 3F.6 | Ticket building on Clark, 2010–18: 2-storey dark red brick, stepped parapet, glass-block ground floor, "TICKETS HERE!", "BOX OFFICE TICKETS / (773) 404-9999", a lightbox | `cl/4515284823.jpg`, `cl/42488204465.jpg` | M |
| 3F.7 | Row south of Sports World, 2010: Bar Louie (black square-tile front, round black sign, "Bar Louie / WE DELIVER / 773-296-2500" panel) and Goose Island (white vertical "GOOSE" sign), held to their closures | `fl/4515947878.jpg` | M |
| 3F.8 | West side of Clark, about s -94 to -194, ≤2010–2016: "Vines on Clark" (2-storey cream cast stone, dentil cornice; name partly legible, so leave the fascia plain) and a 2-storey dark brick building with a red "Old Style / Authentically WRIGLEY" band and a fenced patio | `ga/4515957620.jpg`, `fl/4515963344.jpg` | M |
| 3F.9 | 3662 N Clark: a "Quizno's / SUBS" blade (2007); 3700 N Clark: square corner tower with a pyramid roof about 40 ft, arched upper windows, "Wrigleyville Sports" (2018) | `fl/957966722.jpg`, `cl/42488124325.jpg`, `ga/51815296556.jpg` | S |
| 3F.10 | McDonald's 1980–2015: red mansard with yellow stripes, white piers with red bands, striped patio awning, red rail; golden-arches pylon "McDonald's / BILLIONS AND BILLIONS SERVED" at the kerb. Code: `context.ts:537-539` | `ga/3703236272.jpg` (2009), `fl/957966722.jpg` (2007), `cl/169916610.jpg` (2006) | M |
| 3F.11 | Pole billboard on Clark's west side, 2007: "BUD LIGHT" with Cubs "Always Worth It"; truss billboard frame on 1031–35 W Addison, 2018 (blank face) | `cl/957976020.jpg`, `cl/42488204465.jpg` | S |
| 3F.12 | Corner shop in the lot to 2014: cream walls, grey-green shingle mansard, kerb sign "CHICAGO CUBS PARKING / RED LOT ENTRANCE" | `fl/957966722.jpg` | S |

### 3G. Gallagher Way, 2015+

| # | Subject, years | Evidence | Size |
| --- | --- | --- | --- |
| 3G.1 | 2015–16 works: jersey barriers, the frame's curved south face, cranes, pale gravel (#d6cdb8). Check in a render whether the ground reads pale | `cl/16953356151.jpg`, `ga/28696202281.jpg`, `Triangle_Plaza_Bldg_Under_Construction.JPG` | S |
| 3G.2 | Pylon on Clark: frosted top panel, bronze fins, vertical "Gallagher Way" (2018); LED panel and vertical "Advocate" (2024). Code: `context.ts:1041` | `FN/2018_gallagher-way-pylon-zachary_43344242442.jpg`, `FN/2024_west-from-clark_54299887611.jpg` | S |
| 3G.3 | Plaza ground: pavers #ac8c72 with buff bands curving with the park wall; grey setts at e -253 to -226, n 250–360. Code: `contextTextures.ts:212-220` | `Wrigley_Field_NE_(Gallagher_Way_1).jpg` (2022) | M |
| 3G.4 | Plaza edge and furniture: picket gates 3.5–4 ft between planters; terracotta kerb planters 6×2.5×2.5 ft (#bc7a59) every about 25 ft; 5–6 black masts 30–40 ft; a faux-ivy kiosk "TOYOTA OFFICIAL VEHICLE" (2018); "Gallagher Way" on the terrace fascia and a vertical panel on the office corner (2018) | `ga/45819183211.jpg`, `Wrigley_Field_NE.jpg`, `FN/2018_plaza-office-banks-statue_42488187655.jpg` | M |

**Status, 19 Dec 2026.** 3D–3G are done on `claude/vibrant-darwin-mx3ycz`, one commit per area: de972d1 (3D), bdbe65a (3E), 05ae6aa (3F), 5b6832d (3G); this status follows (34acbe0), then the build (016ee0c). On `main` since 016ee0c. Done: 3D.1, 3D.3, 3D.4, 3D.6, 3D.7, 3D.9 and part of 3D.2 (the picket gate and the lattice band); 3D.5 is a note only. 3E.1–3E.4, with the 2016 Kenmore turret and the nuveen/NUTRL letters carried over from 3A.11. 3F.1, 3F.2, 3F.3, 3F.5, 3F.9–3F.12. 3G.1–3G.4. Left for later: 3D.8, 3F.4, 3F.6, 3F.7, 3F.8. Where the photos disagreed with this plan, or a choice was made:
- 3D.8 is not drawn: the World Series bleachers stood only in October, and every featured game in the schedule data is a regular-season game.
- 3D.7: the 1927–36 "flagpoles" are the foul poles, about 100 ft with a plain flag; drawn in place of the 40 ft poles.
- 3D.9: Eliza Hall's porch was gone by May 1914; the May photograph shows a one-storey block on the field side instead.
- 3D.3: only "NATIONAL LEAGUE" of the 1923 roof letters is legible, so only that is drawn.
- 3E: the 2016 left-field letters read "nuveen", lowercase. The 3701 N Kenmore turret still stands in 2016 (drawn to 2021). W1's porches are held to every year and S7's gable ends in 1979 (the midpoint), both assumptions.
- 3F: the 2007 Bud Light pole billboard stands on the east side of Clark beyond the corner shop, not the west, and faces south-south-west; its end year, 2014, is assumed. Signals before 2000 are not drawn (no photograph). The Quizno's blade is held to 2025, an assumption. `cl/13719418594.jpg`, catalogued as Clark & Addison, shows a "Sheffield" street sign.
- 3G: the "vertical panel on the office corner" is the pylon seen from the south (42488187655); no panel is drawn on the office. The pylon's south end is a screen from 2018 (a Wintrust advertisement then, CUBS WIN in 2024), and the pylon stands in the planter line with a gate between it and the planter south of it, so it moved there. The office's south face curves (its OpenStreetMap footprint and the October 2015 photograph), so the 2015–16 frame follows the footprint. The 2016 fence screen is navy, not green. The masts and the Toyota kiosk are already there in June 2017. Assumptions: the band layout (a polar grid about home plate, spacing read from the 2022 aerial), the crane places, the kiosk's place (±20 ft), the year its look changed (2022, first seen), the kerb planters' spacing, the barriers in 2016, and the pylon's screen blank in 2019–23.

---

## Batch 4. Larger builds

| # | Item | Evidence and notes | Size |
| --- | --- | --- | --- |
| L.1 (6) | **Waveland and Sheffield fronts.** About 40 buildings are flat boxes with generic windows. The photos show bay windows, front gables, pediments, cornices, stone bases and front steps. My 1978 comparison (`ph/left-field-rooftops-1978.jpg`) shows a front-gabled brick three-flat and a gabled frame house where the model has flat boxes. | outfield.md has per-building evidence. Build one building at a time, each from its photos. Includes 3E.1–3E.4. | L |
| L.2 (7) | **Rooftop stands by year.** Two-level stands 2008–25; glass boxes on 3617–21 from 2006 (`ov/4515300643.jpg`); a WRIGLEYVIEW box on W8 in 2017. Code: `context.ts:869` (one tier only). | Row counts unknown (Q.5) | L |
| L.3 (8) | **Grandstand roof.** 1951: about a dozen boxy ramp houses along the back of the upper deck (`FO/1951_aerial_grandstand_grogan.jpg`). 2016+: arched stucco dormers (two on the west, Addison middle and east end, east end of the curve, one on Sheffield), a cream elevator tower about 12×12 ft rising about 20 ft, cream club boxes, a green stair tower, the green glazed rear wall (2C.12). Code: `park.ts:899` removes the dormers from 2016 on a misread. **The dormer part is done (batch 2C): four dormers from 2016.** | `FN/2022_aerial-crop-west-roof.jpg`, `FN/2022_aerial-crop-addison.jpg`, `FN/2024_west-grilles-stairtower_8503.jpg`, `ph/aerial-clark-addison-2022.jpg`. Re-read the 2022 crops first (Q.4) | L |
| L.4 (9) | **Coal yard on Clark.** In 1951, three tall white silos and a timber loading tower; the model has a grey slab. features.ts says the silos came down in 1961. | 1951 aerial (`research/img/neighborhood/loc_1951_aerial_crop_clark_coalyard.jpg`) | M |
| L.5 (10) | **Pitched roofs in the neighbourhood.** The 1951 aerial shows many gabled frame houses; the model makes nearly everything a flat box. | 1951 aerial; Sanborn 1894 sheets for building types (`research/sanborn.md`) | L |
| L.6 (11) | **Front entrance 1961 to the late 1970s:** the written record says dark blue but not which parts; the model paints columns light blue. | Needs a photo (Q.1) | M |
| L.7 (12–14) | **Dating every building; demolished buildings.** Year built and storeys from the City of Chicago building data and Cook County Assessor; historic aerials 1938–90s. Draw demolished buildings from photos: Bar Louie, Goose Island, Vines, the old Starbucks (`ga/3163896166.jpg`, 2009), the Captain Morgan Club (2009–c.2017, `fl/23967798635.jpg`), the Clark row torn down in 2016. | Blocked until the user opens those hosts (batch 6) | L |
| L.8 | **Gallagher office, 2017+.** Shop podium with terrace; 3 glass floors (#5f6a6d) with dark mullions about 15 ft apart; set-back 5th floor; dark penthouse band (#27282d) with white "Gallagher"; grooved terracotta (#94583f) street faces with ribbon windows over two floors of red brick. Code: `context.ts:426, 485, 1034`. | `FN/2018_plaza-office-banks-statue_42488187655.jpg`, `research/img/1988-2025/Chicago_Cubs_Administrative_Building.jpg`, `Wrigley_Field_NE_(Gallagher_Way_1).jpg` | L |
| L.9 | **Hotel Zachary, 2018+.** Brick podium (#a96844) with black shopfronts; glass bands between orange brick bays (#c48c6c); a glass drum at Addison with a light-blue roof (#a8d5eb); "HOTEL ZACHARY / AT GALLAGHER WAY" on top; fascia signs McDonald's, WINTRUST BANK, WESTTOWN BAKERY + TAP, BIG STAR. Code: `context.ts:484`. Storey count 6 or 7 (Q.14). | `FN/2018_gallagher-way-pylon-zachary_43344242442.jpg`, `cl/42675599654.jpg`, `Wrigley_Field_NE.jpg` | L |
| L.10 | **Caray statue sculpt** (carried over): the figure is still a simple form. | The photos used last round (bars.md and features.ts `caray` sources) | M |
| L.11 | **Bars with no photo yet:** Bernie's, Casey Moran's, Merkle's, Wrigleyville Dogs, Old Crow, Deuces. 45 Commons candidates are listed in `research/catalog/bars.json`. | Fetch, then draw like the others | M each |
| L.12 | **Uniforms:** road set 1914–17; the Hall of Fame "Dressed to the Nines" check of the open questions at the end of each part of `research/catalog/uniforms.md`. | Needs `exhibits.baseballhalloffame.org` allowed | M |

---

## Batch 5. Whole-scene realism

These change how the whole scene reads, not one object. S1–S5 are the most visible.

| # | Item | What the photos show / what the model does | Change | Size |
| --- | --- | --- | --- | --- |
| S1 (15) | **Lakefront skyline.** | Behind centre and right field, dated photos show specific white and pale high-rises: `ph/cubs-reds-1970.jpg`, `ph/sandberg-at-bat-1988.jpg`, `ph/outfield-from-home-1995.jpg`, `ph/scoreboard-2003.jpg`, `ph/junipers-2005.jpg`, and both 2022 aerials. The model has 46 randomly placed boxes, mostly dark, and the 1995 render puts dark towers where the photo shows two big white slabs. | Real towers from OpenStreetMap (footprint and height via `overpass-api.de`), each with its completion year and facade colour from Wikipedia. Draw one by one, checking each against these photos. | L |
| S2 | **Crowd from the featured game.** | Every year shows near-full stands (`fill` 0.86–0.9 in `park.ts`). The schedule data already has each game's paid attendance (`att` in `public/data/schedule/*.json`), and `research/dimensions.json` has capacity by season. 2020 was played without fans, but the model fills the stands; 2021 opened at reduced capacity (documented: Wikipedia "2020/2021 Chicago Cubs season"). | Fill = attendance ÷ capacity, spread by a stated rule (an assumption: the cheapest seats fill first). 2020: empty stands, plus the cardboard cut-outs if a photo shows where they sat. | M |
| S3 | **Time of day and sun from the game.** | The sun is placed for a late-August afternoon in every year (`daylight.ts:3-7`, declination fixed at 11.8°). The schedule gives the date and day or night (`dn`). | Default the clock to the featured game's day or night. Start times are not in the data: use 1:20 pm and 7:05 pm, marked as assumptions until a source gives the time. Compute the sun's declination from the game date. | M |
| S4 | **Night lighting (1988+).** | `ph/night-from-rooftop-2004.jpg` against a 2004 render at 9:30 pm: in the photo the lamp banks glare, the lower stands and roof underside are lit, and the field is bright and even. In the model the banks are dim boxes, the stands and soffits nearly black, the field dim. | Emissive lamp faces with bloom; fill light on the stands and roof soffits; brighter, even field; city sky glow. Compare at the photo's camera. | M |
| S5 | **Haze and overcast.** | `ph/sandberg-at-bat-1988.jpg`, `ph/outfield-from-home-1995.jpg`, `ph/scoreboard-2003.jpg`, `ph/video-board-and-ivy-2024.jpg`: hazy, pale distance and often a white overcast sky. The model is always clear blue with crisp distant buildings. | Stronger distance haze calibrated to those photos; a weather choice (clear, hazy, overcast) next to the time control. Retrosheet's event files carry sky and temperature per game; the app's schedule data does not yet (Q.20). | M |
| S6 | **Turf colour.** | Film photos are less saturated, but the model's grass reads greener and more uniform than any photo, from 1914 to 2024. Mowing patterns by era exist (`textures.ts:33-60`); see 2A.12 for the 1970s bands. | Calibrate grass and dirt colours against colour photos of each era (1954 postcard, 1970, 1988, 1995, 2012, 2018). | S |
| S7 | **Crowd clothing.** | Era palettes exist (`seating.ts:168-185`). The 1966–89 palette reads brighter than `ph/left-field-rooftops-1978.jpg` and `ph/cubs-reds-1970.jpg`. | Sample shirt colours from those photos and re-weight. | S |
| S8 | **Visiting team uniforms.** | The visitors wear one generic grey road set (the 1930 render shows red trim). | Road uniforms for the featured opponent by year: start with cap and trim colour and the chest lettering style per club and era, from Wikipedia club uniform pages and the Hall of Fame database. | L |
| S9 | **Umpires by era.** | `ph/home-plate-action-1930.jpg`: dark suit jacket, cap, mask, outside "balloon" chest protector. | Era outfits for umpires; balloon protector before the inside protector (find the switch years for the NL, Q.21). | S |
| S10 | **Vehicles.** | The 1951 aerial shows both kerbs of Waveland and Sheffield parked solid; `ph/west-facade-gallagher-way-2024.jpg` shows police SUVs and tents. The model's cars are simple rounded shapes, thinly parked. | Better era car shapes (1930s, 1950s, 1970s, 1990s, 2010s), game-day parking density, buses and taxis by era, police cars. | M |
| S11 (16) | **People on the streets.** | Every street photo shows crowds walking to the gates, vendors, police, and ballhawks on Waveland. The model's sidewalks are empty. | Pedestrian groups by era, denser before the first pitch; Waveland ballhawks from the years photographed. | L |
| S12 (17) | **Season.** | Every year looks like midsummer. April games have bare trees and brown ivy (`int/2005_bare-vines-door_apr05.jpg`); the ivy reddens in late September. | Tie to the featured game's date (S3). | M |
| | *S12 status, 22 Dec 2026:* the late-September ivy is done (see LEARNINGS §3, "The ivy turns"). April's bare vines and bare trees are not: no featured game is that early. | | | |
| S13 (18) | **Sound.** | None: no crowd, PA announcer or organ (the organ arrived in 1941). | Ask the user first: it needs recordings with a licence or synthesis. | M |
| S14 (19) | **Motion.** | Pose changes jump; outfielders don't walk. | Ease between poses; a walk cycle for fielders. | M |
| S15 | **Banners and street dressing, 2016+.** | `ph/west-facade-gallagher-way-2024.jpg`: blue Cubs banners on lamp poles, game-day tents and planters along Clark. | With 2E.10 lamps; banner text only where read. | S |

**Status, 18 Dec 2026.** S1–S4 are done on `claude/vibrant-darwin-mx3ycz`, one commit each: a4a46f2 (S1), f50c7b9 (S2), 1c292f2 (S3), fd37103 (S4). The build follows them (7872e00). On `main` since 7872e00. The featured game now drives the scene: its attendance sets the crowd, and its date and day or night set the sun and the clock. The user can move the clock; the time box's "Game" button goes back to the game's time. Where the work differs from this plan:
- **S1.** Years come from the City of Chicago's Building Footprints (`year_built`, joined on OSM's `chicago:building_id`) and building permits, not Wikipedia; Wikipedia and Commons were rate-limited all session, so only Park Place Tower (1971) comes from them. Seven outlines with no year stand from 1965, an assumption. Colours were read by eye from the 1970, 1995 and 2022 photographs and OSM tags; the rest follow their decade. The 1970 photograph shows two towers on each of the 3550 and 3600 N Lake Shore Drive lots; their footprints are estimates. The c.1954 postcard shows more mid-rises behind right-centre than the model has (towers.md, Open). `scoreboard-2003` and `junipers-2005` were not fitted.
- **S2.** Paid attendance is not the same as the people present, and no-shows are not known, so everyone who paid is seated. Which seats fill first is an assumption. In 2020 the stands are empty. The cardboard cut-outs are not drawn: no photo found shows where they sat.
- **S3.** The first pitches (1:20 pm day, 7:05 pm night) are assumptions until a source gives each game's time. Daylight saving follows the tz database rules for Chicago.
- **S4.** The bloom is glow and halo sprites, not a post-process pass. The city sky glow is not done. It should stay undone: in `ph/night-from-rooftop-2004.jpg` the sky is black, because the lamp racks set the exposure (LEARNINGS §3, "At night"). A glow would be invented (decided 22 Dec 2026).

**Status, 19 Dec 2026.** S5 is done on `claude/vibrant-darwin-mx3ycz` (e748e36). The build follows it (feb1d4a). On `main` since feb1d4a.
- **The sky comes from the game.** Retrosheet's event files give each game's sky (sunny, cloudy or overcast), rain, temperature and first pitch; `scripts/build-weather.mjs` adds them to the schedule files (Q.20). Coverage: 6% of games before 1960, 63% in 1960–79, 46% in 1980–91, 87% from 1992. Of the home openers then shown, 24 were sunny, 18 cloudy and 16 overcast; 2009's had rain and no sky, drawn overcast; the other 53 have no record and are drawn in fair weather (an assumption). Since the peak-season default (below) the counts are 40 sunny, 16 cloudy, 2 overcast, 54 not recorded.
- **Three skies,** next to the time control: Sunny (fair-weather cumulus, as before), Cloudy (more and greyer cumulus, a paler sky, four fifths of the sun) and Overcast (a grey deck, almost no direct sun, the skylight grey). "Game" goes back to the game's sky. Overcast is matched to `video-board-and-ivy-2024.jpg` (sky about #c4c8d2; the grass's brightness within 2%).
- **Haze** is thicker than before in every sky: about 10 miles' visibility on a fair day (16 before), 7.5 under cloud, under 5 under overcast. The 1988, 1995, 2003 and 2024 featured games were all overcast, which is why those photographs are pale.
- **S3 follow-up:** the clock now opens at the game's real first pitch where Retrosheet has it (most games 1967–75 and from 1988, except 1991, 1992 and 2002; few otherwise); 1:20 pm and 7:05 pm remain the assumption elsewhere.
- Not done: rain itself (falling rain, wet surfaces), wind, and the grass's colour (S6), which the 2024 comparison shows is too blue-green.

**Peak season by default, 19 Dec 2026** (the user's request: "show peak season game condition"; 6389389, build c61fb6a, on `main` since c61fb6a). A year with no hand-picked game (every year but 1938) now shows its best-attended July or August day game instead of its home opener: the second game of a doubleheader is left out, and where at least half of those games have a recorded sky (most seasons from 1962) only those count. Crowd, sun, sky, first pitch and line-ups all follow that game. The season panel says which game it is and why. S12 (bare April trees, brown ivy) matters less now: the default is midsummer, when the model's green ivy and full trees are right; it still applies to 1938's late-September game and to any game picked later.

**Status, 19 Dec 2026 (later).** S6, S7, S10 and S11 are done on `claude/vibrant-darwin-mx3ycz`: a1ca341 (S6), 996ee7e (S7), aa692b1 (S10/S11). The build follows them (71dd5e4). On `main` since 90b8602.
- **S6.** The grass is drawn yellow-green, as in every colour photograph (hue 80–95°, red 0.75–0.90 of green), not blue-green. Before 1937 no colour photograph exists: drawn like 1937–69, a little drier (an assumption). The dirt is unchanged.
- **S7.** Crowd colours toned down to the photographs: about 1% strongly coloured clothing in 1970 and 1988, 0–2% in 2012–25 (the model had 6–11%). The 1966–89 palette is now mostly whites, pale blues, tans and greys.
- **S11.** People on the streets come and go with the featured game's clock: a thin scatter all day; the walk-in crowd builds over the two hours before the first pitch, is down to a fifth at the first pitch (the default view), and returns after the last out. Densities come from the 2007 and 2009 Waveland and 2008 Addison photographs and are held for every year (an assumption before 2007); game lengths are era averages. Not done: ballhawks (no dated photograph), vendors, police, and the crowd on Gallagher Way.
- **S10, parking only.** From 1946 every kerb within about 300 ft of the park is parked (1951 aerial, held to 2007). From 2008 the park-side kerbs of Addison and Waveland are clear (2008 tow-zone photograph, 2009 Waveland), and the crowd fills that half of Waveland. Not done: better car shapes by era, taxis, police cars.

**Status, 19 Dec 2026 (evening): a moving scene.** The user asked for the scene to move: people walking around the park, players playing the real plays, cars and people arriving for the game, trains for the early years, everyone keeping the rules. Done on `claude/vibrant-darwin-mx3ycz`: dd4077f (D1), 5be526d (D2), afbcac9 (D3), b2e1059 (street crowd follows the real game length), c2083a6 (the game caption sits under the buttons between 821 and 1100 px wide), 5d6ecc8 (the ball is drawn at least two pixels across, so a fly ball can be followed), fee98f4 (the backstop's wire screens before 1988 drawn faint, at the user's request, so the game can be watched through them). The build follows them (ffcd6f2). On `main` since 90b8602.
- **D1, trains.** A city clock drives everything outside the park. 'L' trains run on the two tracks beside the Addison platforms, every three minutes each way on a game day, half a minute at the station, in the era cars already drawn (the headway is an assumption). Riders get off and walk to the gates.
- **D2, traffic and people on foot.** Cars, streetcars and buses drive on the right at a safe gap, stop at lights, stop signs and for anyone on a crosswalk, and never enter a crossing they cannot leave. People walk the sidewalks from the streets' ends, the L and the streetcar stops to the gates and back, crossing only at corners. `scripts/simcheck.cjs` counts broken rules and runs clean in 1914, 1925, 1935, 1951, 2016 and 2024. Lights are drawn only where photographed (Clark and Addison from 2000, Clark and Waveland from 2018); main-street crossings keep unseen lights from 1930 (an assumption).
- **D3, the game.** Each year's featured game is played from Retrosheet's play by play, all 112 years: every turn at bat, the result, the fielders who handled the ball, the runners and outs, substitutions, the breaks between half innings, warm-ups before and both sides leaving after. It takes as long as the game did. A caption gives inning, count, bases, score and the play, and the 2015+ video board shows the line as it builds. The crowd leans in on each pitch and stands for Cubs hits. Assumptions: before about 1988 the pitches are made up to fit each result (the caption says so); the ball's path and speeds are worked out from the scorer's line. 1938 opens at dusk on Hartnett's last turn at bat. This covers most of S14: fielders and runners walk and run with a stride; poses still switch without easing.
- **The streets follow the game:** the walk-in crowd builds before the first pitch and leaves at the real end (Retrosheet's time of game).
- **Not done:** cars turning into the parking lots and garages (cars only drive through and park at the kerb); ballhawks, vendors and police; sound (S13: ask the user first).

**Status, 19 Dec 2026 (night): highlights and the year-switch crash.** The user asked for only the game's biggest plays, and reported the page crashing or reloading after switching years. Done on `claude/vibrant-darwin-mx3ycz`:
- **7923228, memory.** Five year-worlds were kept and only their geometry freed, so textures and heap grew with each switch until phones reloaded the page. The engine now keeps the years on screen plus one (phones) or two recent ones, disposes everything a dropped year used alone, and clears it from the module caches (`cache.ts`). It also rebuilds the lighting after a lost WebGL context. Sixteen switches hold at about 290 MB and 350-610 textures on a desktop, 180-210 MB on a phone.
- **ae96737, highlights.** The game opens on a loop of its biggest plays (up to eight, by swing in the chance of winning, plus home runs and the last play) with "Highlight i/n" in the caption; the menu's "Highlights only" or `hl=0` plays the whole game. Retrosheet's unrecorded outs (`99`) are drawn as a common out and captioned as unrecorded.
- The build follows them (733c8c7). On `main` since 733c8c7.

**Status, 20 Dec 2026: the remaining high-priority items.** The user asked to carry on with the high-priority items. Done on `claude/vibrant-darwin-mx3ycz`:
- **157888a, S9 umpires.** Umpires dress as the National League's did, by era (Wikipedia, "Umpire (baseball)", Uniforms): navy suits, white shirts and ties to 1969; then a navy blazer, or a short-sleeved light blue shirt on a hot day; grey trousers and an NL cap from 1980; a navy polo with a red N from 1996; black from 2001. This plan's "balloon protector in 1930" was a misread: the 1930 photograph behind the plate shows a dark suit coat and no outside protector, so the balloon is kept only before 1921.
- **df2c963, S14 pose easing.** A player moves from one pose to the next over 0.12 s of game time, and turns over 0.15 s, instead of jumping. The in-between shapes slide one pose's vertices into the other's. Clock jumps (the highlight reel's cuts) still switch at once. The fielders' walk cycle came with D3.
- **L.4 coal yard: no change.** It was already built in 5b9d5d0. This plan's "the model has a grey slab" was out of date. The 1951 aerial shows at least four silos; the model has five.
- **b270908, L.9 Hotel Zachary.** Rebuilt from the 2022 drone photograph and the 2018 street photographs as volumes, not a single block: a two-storey brick podium with black shopfronts, the McDonald's under the drum included; five glass floors set back above it, low and railed at the south end, with a band of grooved brick on the north part; a plain brick block behind; the glass drum at Addison with its light-blue "Gallagher" roof; the rooftop terraces and the entrance tower on Clark. Q.14 is settled: seven levels.
- **53af400, S8 visiting road uniforms.** The visitors wear the road set of the year for the club the featured game was played against, from dated photographs and written sources: `src/data/visitors.ts`, with the evidence in `research/catalog/visitors-A.md` to `visitors-D.md`. Every featured opponent from 1914 to 2025 has a set, except the 1932–33 Phillies (no source at all), who keep the plain grey. Logos with no free file are left off (the Expos' chest is blank). Lettering is a stock font of the right kind, not the club's typeface. Piping and sleeve bands are not drawn. The 2019 Brewers wear the navy alternate, because every 2019 road photograph found shows it.
- **1b3e022, a second catcher.** The ten-second loop's catcher was never hidden once Retrosheet's plays took over. When the game's catcher stood up between pitches, or when the Cubs batted, there were two catchers behind the plate. Present since D3 (afbcac9), so on `main` now.
- The build follows this note (9c36a09). On `main` since 9c36a09.

---

## Batch 6. Research needed before building

**Data sources that are blocked here.** The user can allow these in the environment's network settings:
- the Cook County Assessor: year built and storeys (L.7). The City of Chicago data portal (`data.cityofchicago.org`) was allowed during batch 5 and gives both for the towers (S1);
- the Illinois State Geological Survey 1938 aerials and the USGS 1950s–90s aerials: which buildings stood when (L.7);
- `exhibits.baseballhalloffame.org`: uniforms (L.12, S8).

An earlier request to add the Hall of Fame site from this session was rejected, so it must be added in the settings.

**Open questions, with the source most likely to settle each:**

| # | Question | Likely source |
| --- | --- | --- |
| Q.1 | The corner and entrance 1960–86: which parts were dark blue; the marquee red from 1960 or 1965; when the ticket recesses date from | Tribune and Chicago History Museum archives; Pathy's full text |
| Q.2 | Years for: doors red to green (1981–88), numerals white to yellow (1981–95), first side-wall pads (1970–96), basket rail colour before 2005, box-rail colour | 1980s–90s game photos on Openverse and Commons |
| Q.3 | First year of the upper-deck ribbon (2006–11) and of the auxiliary scoreboards | Flickr 2006–11 |
| Q.4 | Grandstand roof after 2016 (dormers, tower, boxes) | `FN/2022_aerial-crop-*` |
| Q.5 | Row counts and first years of the two-level rooftop stands; depth of W5's bays | the `ov_` series, `m/south_drone_1280.jpg` |
| Q.6 | When the S5 turret and the S7 gable came off | the 1970 Bolinger photo at full resolution |
| Q.7 | Whether 3627–3633 Sheffield stood through 2025 | `ph/grandstand-after-game-2025.jpg`, 2025 press |
| Q.8 | The Kenmore roof 2009–25: any wording after Budweiser. (The 2024 Coca-Cola sign is on W5, settled in batch 0.) | 2009–24 photos from the third-base stand or Kenmore |
| Q.9 | How far left of centre the batter's-eye box sits | `m/c26_scoreboard_bleachers_1280.jpg`, `sb/2025_front_sharp.jpg` |
| Q.10 | The 2017+ RF bullpen and doors; the RF corner 2015–22; the LF corner 1988–2014 | 2017–24 outfield photos |
| Q.11 | Dugout home-end distances and camera-well size | `m/fb_topdown_2024_1280.jpg` |
| Q.12 | The scoreboard back before 2003; its 1923–36 face; the Doublemint figures; the temporary bleachers' size | Tribune and Chicago History Museum photos; LoC 1929 panorama master 2007663541 |
| Q.13 | Storage warehouse footprint, years and full sign | 1923 and 1950 Sanborn sheets (not online); 1938–72 aerials |
| Q.14 | Settled in L.9: seven levels, the podium's two and five of glass, with a band of grooved brick about 15 ft high on the north part and on the block behind | `research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg` (2022), `cl/42675599654.jpg` (2018) |
| Q.15 | Settled in batch 0: two faces, Comcast north and Jack Daniel's west in 2007 | — |
| Q.16 | Years of the Vines and Old Style buildings; lot frontages of the row south of Sports World | Commons 2016 "Crowd at Clark and Addison", 2008 "Salt and Pepper Diner", Jan 2025 "Frozen Confines" |
| Q.17 | Lamp and signal types 1960–99; when Clark's track strip and brick were paved over | 1969 Commons photo at Addison and Sheffield; the 1958 aerial |
| Q.18 | The street facade 1924–38; when the exterior was painted bright green | Commons 1920s–30s; LoC 2007663725; Pathy |
| Q.19 | Gate numbers (1/2, 4/5, the Gallagher Way gate) and Gate K's position on the facade | the Cubs gate map; 2005–13 Commons photos |
| Q.20 | Weather per featured game (sky, temperature, wind). Done for sky, rain, temperature and first pitch (S5); wind is not used | Retrosheet event files (`info,sky`, `info,temp`, `info,winddir`) |
| Q.21 | When NL umpires switched from the outside to the inside chest protector | written sources (SABR) |
| Q.22 | Bay counts of the grandstand facade (code 22/13/21; 1951 counts 22/13/17 ±2) and the building at the north end of the west wall | `path.len` in `facade.ts`; 2007 and 2024 aerials |
| Q.23 | The old Starbucks at 1023 W Addison: which footprint | an address-to-lot map; `ga/3163896166.jpg` |

---

## Part 2. Items 1–5 in full

Copied from the first handoff (commit e97c408), which covered only these five items. Setup is as in part 1. Run `scripts/errors.cjs` for these years:
- item 1: 1914, 1923, 1927 and 2025;
- item 2: 1935, 1951, 1971 and 1990;
- item 3: 1951, 2007 and 2013;
- item 4: 1937, 1977 and 2005;
- item 5: 2015 and 2025.

### What changed since the audit

Before writing this plan I re-checked each finding. Two of the audit's claims were wrong.

**Item 1 (camera presets).** The audit sweep placed the camera with raw coordinates (`shot.cjs`). The view buttons go through `engine.setView`, which already moves several views for years before 1923. Rendered through the real buttons (`scripts/views.cjs`, added with this plan):

| View | Year(s) | What you see | Status |
| --- | --- | --- | --- |
| Home plate | 1914 | Behind the catcher, clear view | Fine. The audit was wrong. |
| Upper deck | 1914–1922 | Under the single-deck roof, with a dark column filling the middle of the frame | Broken |
| Upper deck | 1923–1926 | Standing on top of the grandstand roof: black roof fills the lower two-thirds | Broken. The upper deck was built in 1927 (third-base side) and 1928. |
| Bleachers | 1914 | Floating 22 ft over the outfield grass, no stand underneath | Broken |
| Bleachers | 1923–1936 | Hovering above the outfield bleacher crowd | Check it. It may be acceptable. |
| Rooftop | every year | The cone of the 3701 N Kenmore turret sits in the lower middle of the frame | Broken. Item 3 is the cause. |

**Item 5 (video-board backs).** The audit said the 2022 aerial shows the backs clad in black. It does not. In `public/photos/aerial-from-center-field-2022.jpg` both backs are light grey panels with dark seams, which the model already draws. Only small differences remain (see item 5), so item 5 can be dropped or kept as a quick touch-up.

**Item 2 (street paint).** The "parking-space lines" the audit saw in 1937 and 1950 are crosswalk bars meeting at the Clark and Addison corner. The model draws no parking stalls before 1960, and the 1951 aerial shows none: cars stand in loose rows on cinder lots. The real problems are on the centre lines and residential corners (see item 2).

### Suggested order

1. **Item 3, the Kenmore turret.** The Rooftop camera in item 1 depends on its shape. About half a day.
2. **Item 1, camera presets.** About half a day, including the render sweep.
3. **Item 4, the 1937–2005 bleacher back.** The largest of the five, about a day.
4. **Item 2, street paint.** About half a day. Most of the time goes on reading photos.
5. **Item 5, video-board backs.** One or two hours, or drop it.

Commit each item on its own, so any one can be reverted.

### Item 1: camera presets that work in every era

**Status, 18 Dec 2026: done** on `claude/vibrant-darwin-mx3ycz`.
- **Code.** The stations are data now. `VIEWS` entries take `to` and `eras` (`park.ts`), and `viewAt(id, year)` returns the station for a year, or null. `engine.setView(id, instant, year)` returns false when the view has no station; the three hard-coded early overrides are gone. `main.ts` hides buttons with `viewAt`, and `followView` moves a standing view when the year crosses into another era (or the pre-1923 frame), falling back to the overview where the view has no station. `goView` uses the year being shown, so an event jump goes straight to the new era. The crowd keeps clear of every station (`viewSpots`, also in the early park).
- **Upper deck:** from 1927. In 1927 the deck ends behind the plate, so that year the camera stands on the third-base side (`[-148,-55,70]`). The "Grandstand" view for earlier years was not built (question for the user).
- **Bleachers:** 1914 the right-field jury box `[295.5,182,19]` (early frame); 1915–22 the wooden left-field stand `[120,361.5,21]`; 1923–36 the steel stand inside the 1925 jury box `[196,345,21]`; 1937 on unchanged. Checked in 2006 and 2015: the 1937 station still sits on the seats.
- **Rooftop:** moved off the Kenmore house (it floated over it, and from 2015 the left-field video board filled half the frame) onto 1032 W Waveland, the WRIGLEYROOFTOPS.COM roof (W3). Three candidate roofs were rendered in 2025; W3 is the only one with a clear line to the field. The flat roof is used to 1995 `[50,447,43.4]`, the top of the five-row stand 1996–2009 `[50,470.2,54.4]`, and the top of the later stand from 2010 `[50,478.5,58.7]`. Heights were measured by ray in each era.
- **Checks:** `views.cjs` in 1914, 1915, 1922, 1923, 1926, 1927, 1928, 1937, 1990, 2006, 2015 and 2025; hidden buttons are reported as hidden. The click test (`clicktest.cjs` in the scratchpad) covers Upper deck 1930 → 1925 (falls back to the overview), Bleachers 1914 → 1916 → 1937, and Rooftop 1990 → 2007 → 2012.

#### Problem
See the table above. Also, when a user is on a view and moves the year slider, the camera stays put (`main.ts:341`, `goView` is only called on click). Example: someone on Upper deck in 1930 who slides to 1925 ends up standing on the roof.

#### Code
- `src/scene/park.ts:1334` `VIEWS`: `{ label, pos, look, orbit?, street?, from? }`.
- `src/scene/engine.ts:181` `setView`. It rejects a view if `viewYear < v.from`. Before 1923 it moves field-relative views into the early diamond frame (`EARLY_FRAME`). It also hard-codes three early overrides: `upper` → `[-88,-88,44]`, `bleachers` → `[150,300,22]`, and `marquee` before 1923.
- `src/main.ts:337-341`: builds the buttons with `data-from`. `renderViews()` hides them by year. `goView()` handles clicks.
- **Early stands, for picking camera spots** (early-frame grid coordinates):
  - 1914 "jury box" bleachers against the Sheffield wall: `parkEarly.ts:226`;
  - 1915 left-field wooden bleachers: `parkEarly.ts:240`;
  - 1923 steel bleachers: `research/catalog/early.md` §3.2 and §4.2;
  - the 1923 single-deck roof posts are 64 ft in front of the rear columns: `park.ts:859`.

#### Change
1. **Move the hard-coded overrides out of `setView` into the data.** Give each view an optional list of era overrides:
   ```ts
   eras?: { to: number; pos?: [number, number, number]; look?: [number, number, number]; label?: string }[]
   ```
   The first entry whose `to` is at least the year wins. Keep positions in the frame the view already uses, so pre-1923 field views still go through `EARLY_FRAME`. Add `to?: number` alongside `from` if a view must disappear in a period.
2. **Upper deck.**
   - **Minimum:** `from: 1927`. Check that 1927 actually has deck behind the plate, because only the third-base side existed that year (`park.ts:565-569`). If 1927 is wrong, use 1928.
   - **Option, if the user wants a button in early years:** an era entry labelled "Grandstand" that places the camera in the back row of the single-deck stand, between two roof posts, with a clear line to the plate. For 1914–1922 use the early grandstand; for 1923–1926 use the 1923 stand. `renderViews()` must then also set the label.
3. **Bleachers.** One spot per era, a top-row seat plus about 4 ft of eye height, each taken from the stand geometry:
   - **1914:** the jury-box bleachers in right-centre against Sheffield (`early.md` §1.5, removed before 1915).
   - **1915–1922:** the wooden left-field bleachers.
   - **1923–1936:** the steel bleachers. From August 1925 most of the left-field stand was gone, leaving the "jury box" (`early.md`, "August 1925"). Pick a spot that exists in every year of the era, or split the era.
   - **1937 onward:** keep `[150,352,30]`, but check 2006 and 2015, because the stands moved outward both times.
4. **Rooftop.** Do item 3 first, then render the view in 1914, 1937, 1990, 2007 and 2025.
   - If the turret is still in frame, move the station. Stand on a real rooftop: one of the roofs in `STAND_FROM` (`context.ts:116`), at the roof height plus about 5 ft, or plus the stand rows in years that have stands.
   - Before 1988 the model shows fans on flat roofs without stands (`context.ts:819`). That makes "Rooftop" truthful in early years too.
5. **Year changes.** After `setYear` in `main.ts`, if `state.view` is a standing view:
   - re-apply it with `engine.setView(id, true)` when the current year falls under a different era entry;
   - fall back to `aerial` when the view does not exist that year.
   Do not re-apply orbit views or walking mode.

#### Dating
Comment each era entry with its source:
- the upper deck 1927/1928: already in `park.ts:565`;
- the 1914 jury box: `early.md` §1.5 and `1914_kwf-pano_crop-rf-bleachers-sheffield.jpg`;
- the 1915 bleachers and the 1925 removal: `early.md`.

These are camera positions, not model content, so `features.ts` needs no change.

#### Acceptance
```sh
for y in 1914 1915 1922 1923 1925 1926 1927 1928 1937 1990 2006 2015 2025; do
  node scripts/views.cjs /tmp/out/views $y aerial plate infield upper concourse bleachers marquee wavelandSt sheffieldSt waveland wrigleyville
done
```
- Every visible button shows a clear, plausible view: no roof, column or wall filling the frame, and no camera inside geometry or floating where no stand existed.
- Hidden buttons are hidden in `renderViews()`.
- A click test (DOM `.click()` via `evaluate`; `p.click` hangs under swiftshader) covers two cases:
  - Upper deck in 1930, then slide to 1925: the camera moves or falls back.
  - Bleachers in 1914, then 1916, then 1937: the camera follows each era.

---

### Item 2: street paint by era

**Status, 18 Dec 2026: done** on `claude/vibrant-darwin-mx3ycz` (`context.ts`, the paint block).
- Before 1971: one solid white line on Addison, drawn the full length of each street piece; no line on Sheffield or Racine; Clark after the streetcars keeps its dashed white line (no photograph either way). Held 1935–70 from the 1951 aerial.
- Before 1990: crosswalk bars only where two main streets cross (`nodes[].main`). Waveland and Kenmore, and every other residential corner, get none.
- Kept, and marked as assumptions in the comments and in features.ts: the 1935 start, double yellow from 1971, stop bars from 1960, lane lines from 1985, zebras from 1990, and bike lanes from 2012. No photograph read so far dates any of them. The 2000s aerial of Sheffield and Addison (`2000s_aerial_sheffield_addison_corner.jpg`) is too soft to read paint.

#### Problem
Before 1971 the model paints a centre line on every main street (Clark without tracks, Addison, Sheffield, Racine) from 1935, drawn as short strips per street piece. It also paints two-bar crosswalks at every corner near the park from 1935, residential corners included. The 1951 aerial shows something different.

#### Evidence (all in the repo; the full aerial is high-resolution enough to read paint)
- **`research/img/neighborhood/loc_1951_aerial_grogan_full.jpg`** (3369×2205, Grogan Photo Co., 1951, Library of Congress):
  - **Addison:** one continuous solid white centre line along the whole frontage. Crop: x 1900–3369, y 1350–1950. It is also visible west of the marquee (x 700–1950, y 1650–2150).
  - **Clark and Addison:** two parallel white crosswalk bars across Addison at Clark. Same crop.
  - **Clark:** streetcar tracks and no centre line, which matches the model.
  - **Sheffield along the bleachers:** dark asphalt, parked cars, and no visible centre line (x 2350–3300, y 550–1250). Addison's line shows at a smaller scale, so a line here would show too.
  - **Waveland, including the Kenmore corner:** no centre line and no crosswalk bars visible (x 750–1700, y 550–1000).
  - **Lots west of Clark, south of Addison and at Sheffield and Addison:** cars in loose rows, no stall lines.
- `research/img/p2/streetwalls/1951_aerial_waveland.jpg` and `1951_aerial_sheffield.jpg`: the same aerial, cropped.
- **Later years.** No photo has been read for paint yet. The places to look:
  - Clark: `research/catalog/clark.md`, which notes a double yellow centre line in 2025 (photo 42675599654).
  - Sheffield and Addison: the street photos in `research/img/p2/streetwalls/` for 2003–2021.
  - `public/photos/left-field-rooftops-1978.jpg`.
  - The 1935 Clark photo 33922350116 (`clark.md` row 1) may show the 1935 state.

#### Code
- `src/scene/context.ts:368-389`:
  - centre lines from 1935: white before 1971 as `line(pc, 0, 0.45, white, 0.1, f1)`, double yellow from 1971;
  - parking-lane lines from 1985 and bike lanes from 2012;
  - crosswalks: two bars before 1990 at every node, zebra on main roads from 1990; stop bars from 1960.
- Main roads are set at `context.ts:217`: Clark, Addison, Sheffield and Racine.
- None of the years 1935, 1960, 1971, 1985, 1990 or 2012 has a cited source.
- Parking stalls: `LOTS` (`context.ts:107`, all from 1963 on), `context.ts:507` and `context.ts:1046` (from 1960). These already match 1951. Leave them.

#### Change
1. **Centre lines:**
   - **Addison, before 1971:** one continuous solid white line. Draw it from 0 to 1 on each piece, or stop it a fixed number of feet short of each crossing, rather than at 10–90 % of each piece. That 10–90 % rule is what makes the dashes.
   - **Sheffield and Racine:** no centre line in 1951. Hold "no line" back to 1935 as an assumption. Start the line in the first year a dated photo shows one.
   - **Year boundaries:** keep 1935 for Addison and 1971 for the change to double yellow, each labelled an assumption, unless a photo moves them.
2. **Crosswalks before 1990:** two bars only where two main roads cross (Clark and Addison, Sheffield and Addison). No paint at residential corners such as Waveland and Kenmore.
   - The zebra start in 1990 and the 1960 stop bars need a photo each. If none is found, keep them and mark them as assumptions in the comment.
3. **Lane lines and bike lanes (1985, 2012):** check them against one photo each from the 2000s and the 2010s. Change only what a photo contradicts.
4. **features.ts `streets`:** add the 1951 aerial to `source`. Add a sentence to `note` on what paint is shown by era and which dates are assumptions.

#### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/paint \
  "1951:aerial:-620,-560,620,170,170,0,38" \
  "1951:addison:-330,-330,140,-120,-280,0,40" \
  "1951:sheffield:520,60,90,380,330,0,45" \
  "1951:wavKenmore:-40,470,60,120,390,0,45" \
  "1937:marquee:-262,-262,6,-161,-161,27,60" \
  "1937:sheffieldSt:406,40,6,392,330,16,60" \
  "1975:sheffieldSt:406,40,6,392,330,16,60" \
  "1995:marquee:-262,-262,6,-161,-161,27,60" \
  "2025:marquee:-262,-262,6,-161,-161,27,60"
```
(The middle three cameras are starting points. Adjust them until the crossing fills the frame.)

What to check:
- **The 1951 aerial render beside the photo:**
  - a solid white line on Addison;
  - two bars at Clark and Addison;
  - nothing on Sheffield or Waveland;
  - no bars at Waveland and Kenmore.
- **1975 and 1995:** double yellow, unchanged from now.

---

### Item 3: the 3701 N Kenmore turret

**Status, 18 Dec 2026: done** on `claude/vibrant-darwin-mx3ycz` (`context.ts`, the 3701 N Kenmore block). What the photos settled, where this plan guessed:
- **An octagon, not a cylinder.** ov_957133331 shows eight flat faces with corner boards. The faces are square to the walls, with one window on each floor of the face that looks out from the corner and none on the faces either side.
- **The spire is about 17.5 ft**, starting at the eaves. It is about 1.4 times as wide as its base, measured in ov_957133331 and ov_2393743488. The model's hip roof is lower than the real steep gable, so the spire is not sized from the ridge.
- **The house is greige from 2006, not white:** about 85% of the white trim's brightness, and warmer (ov_957133331, overcast). **It is brick before 2006:** the 1951 aerial reads the house and turret walls (108–133) the same tone as the brick building next door (123–139), well below the white houses (177). The "light-toned in 1951" note above was wrong.
- **The spire before 1994 is light grey,** because the 1951 aerial reads it lighter than every roof around it (155 against 109–128). It is red from 1994. After the last photo (2008) red is held to 2012, as an assumption.
- **The 2022 aerial shows the house without a turret.** The turret is left off from 2013. The year it came down is an assumption.
- Renders: `2007-tur`/`-wav`/`-blch`, `1951-*` and `2013-*` from the cameras below, plus a close camera `60,400,5.5,158,440,22,45` (matches ov_957133331). There are no page errors in 1951, 2007 or 2013.

#### Problem
From Waveland the turret reads as a free-standing silo. In 2006–08 it is a white cylinder as tall as the house, plain and without windows, with a red cone on top. The photo shows a corner turret engaged with the house, with windows, its cone rising from the eaves. Its cone also blocks the Rooftop view in every year (item 1).

#### Evidence
- **`research/img/p2/outfield/ov_169955121.jpg` (Waveland, 2006–08):**
  - The house is white-sided, with a steep front gable and pink-red trim.
  - The turret is at the corner, part of the front wall, with windows.
  - The red cone starts at the eaves and its tip rises above the ridge.
  - The matching camera is `2007:wav:-70,392,5.5,130,470,28,52`; the model render from it is `cmp/2007-wav.png` in the audit scratchpad.
- **`research/img/p2/streetwalls/1951_aerial_waveland.jpg` and the full 1951 aerial (x 750–1700, y 550–1000):**
  - A pointed turret at the corner of a light-toned house.
  - The turret is engaged, and the cone starts at roof level.
  - Note: the house reads light-toned in 1951, but the model makes it brick brown before 2006 with no cited source. Check this, and if it holds, make the house light before 2006 as well, as an assumption back from 1951.
- **`research/LEARNINGS.md`, "3701 N Kenmore":** the Budweiser roof painting (1994–2008, start year assumed), Horseshoe Casino from 2009, and white siding from 2006.

#### Code
- `src/scene/context.ts:766-798`:
  - `W2_ID` (the building id), `STOREYS`, `BUILT`;
  - the painted roof slope;
  - the turret: `CylinderGeometry(6.5, 6.5, h + 3.7, 8)`, centred 4.5 ft in from both faces, from the ground to `h + 3`;
  - `ConeGeometry(7.4, 17, 8)` at `h + 3 + 8.5`;
  - colours `twhite`/`tbrick`, `tred` (1994–2008)/`tslate`.
- `context.ts:60` gives the building's style (`flat`, `brown`, `hip: true`).
- Hip roof numbers (`rise = hs*0.62`, eaves `ov = 1.2`) are in `emit()` (LEARNINGS "Hip roofs").

#### Change
1. **Engage the turret.** Put its centre on the corner diagonal with at least half the cylinder inside the house, an inset of about 0.6 × radius. Keep the 13 ft diameter.
2. **Give it the house's storeys.** Use a texture with one window per storey on the street faces, matching the house's window rows and sill heights, plus a trim band at each floor and at the eaves.
3. **Start the cone at the eaves line.** Use the house's `h`, not `h + 3`. Size the cone so its tip clears the ridge (`h + rise`) by about what the 2006–08 photo shows; measure it against the storey height in the photo. Use 12–16 sides unless the photo shows an octagon.
4. **Colours.**
   - Cone: red 1994–2008, which is already the rule. Before 1994 and from 2009, slate grey, held as an assumption.
   - Body and house: white from 2006 (photo). Before 2006, follow the 1951 check above.
5. **Re-render the Rooftop view** (item 1, step 4).
6. **features.ts:** under `blockOld`, add the 2006–08 photo and the 1951 aerial to `source`. Note in `note` that the turret is drawn from them.

#### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/turret \
  "2007:wav:-70,392,5.5,130,470,28,52" "1951:wav:-70,392,5.5,130,470,28,52" "2013:wav:-70,392,5.5,130,470,28,52" \
  "1951:aerial:-620,-560,620,170,170,0,38"
node scripts/views.cjs /tmp/out/turret 1950 waveland
node scripts/views.cjs /tmp/out/turret 2007 waveland
```
- In a side-by-side with `ov_169955121.jpg`, the turret reads as part of the house, with windows and a cone rising from the eaves.
- The cone is red in 2007 and grey in 1951 and 2013.

---

### Item 4: the back of the bleachers on Sheffield and Waveland, 1937–2005

**Status, 18 Dec 2026: done** on `claude/vibrant-darwin-mx3ycz` (`park.ts`, the `else` branch of the street-side wall).
- The solid `backSteel` sheet is gone. In its place are a concrete rim (1.5 ft face) along the top row; pale posts every 9 ft with knee braces and girts every 8 ft (an alpha texture, drawn upside down because the ribbon runs downward); and the grey underside of the seats seen between them. The inner face under the stands now stops at the wall top before 2006, so the underside shows.
- Chain-link on posts along the rim, 7 ft on both streets: about 8 ft in 1977 and 6 ft c.2000, both on Waveland near the board. Sheffield has no street-level photo before 2006 and is assumed to match.
- **The tall Waveland screen dates from 1978, not c.2000:** `public/photos/left-field-rooftops-1978.jpg` already shows it, behind the left-field corner. It is 20 ft high on the wall top, from the left-field end to 150 ft short of the corner gate. The east end is an assumption: the c.2000 photo shows it standing on brick.
- The cream ramp wall, 10 ft, sits inside the frame within 45 ft of the corner gate: the gable in the 2003 photo. West of the board the 1977 photo shows only a dark gap there.
- **Three catalog corrections** (streetwalls.md 1a):
  - `2003_bleacher_corner_sheffield_from_L_crop.jpg` shows Waveland, not Sheffield. The full photo shows the back of the scoreboard, so it was taken from the north-east.
  - `1977_end_sheffield_wall_winflag.jpg` shows Waveland just west of the board, not Sheffield: the NATIONAL end of the board is nearest, as in the c.2000 Waveland photo, and the wall runs away toward the board.
  - The handoff's cameras for these photos sat inside buildings. Better ones are `2003:fromL3:560,500,45,378,332,26,40`, `1977:wav77:280,352,5.5,338,328,50,55` and `2003:wav3:195,364,5.5,345,318,40,50`.
- **Open:** in the c.2000 photo the 6 ft fence near the board stands on the wall top with the seats at about its height, and in the 1977 photo the rim is only a few feet over the wall. The model's top row is about 12 ft over the wall (`mainTop` 24), and more near the board. This is left for a later batch, because it changes the bleacher views from inside.

#### Problem
Above the street wall the model shows a smooth, solid, sloping sheet (`backSteel`) from the wall top up to the back of the top row, with a 6 ft band of chain-link above. From the street in 1937–2005 it reads as a plain blue-grey slope. The photos show something different:
- the rim of the raked concrete seating, carried on open steel brackets and columns, with the seating underside visible between them;
- a tall chain-link fence on posts along the rim;
- on Waveland, near the scoreboard, a much taller chain-link screen.

#### Evidence
- **`research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg` (1977; Waveland just west of the scoreboard, despite the name, see status above):**
  - the brick wall;
  - over it the concrete rim of the seating on pale steel brackets;
  - a tall chain-link fence on posts, about 8 ft, climbing with the rake to the scoreboard.
- **`research/img/p2/streetwalls/pre2005_waveland_wall_scoreboard.jpg` (c.2000–2004, Waveland looking east to the board):**
  - the brick wall, about 11.5 ft, with pilasters at about 9 ft centres and a small vent slot high in each bay;
  - on top, a galvanised chain-link fence about 6 ft near the scoreboard;
  - further west, a chain-link screen on steel posts with horizontal rails, about 20 ft above the wall top;
  - the green bleacher steel visible through the mesh.
- **`research/img/p2/scoreboard/2003_back_from_L_train_crop.jpg` (2003, the centre-field corner):**
  - the upper tier carried on an open pale-grey steel frame, about 7 column lines, with Y-shaped knee braces under raking concrete beams;
  - the grey-brown underside of the seating slab;
  - inside, a curved cream ramp wall about 10 ft high;
  - chain-link along the raking rim.
- **`research/img/p2/streetwalls/2003_bleacher_corner_sheffield_from_L_crop.jpg` (2003):** Sheffield, with the brick half and the concrete half and a chain-link screen above.
- **`research/img/p2/streetwalls/2005_bleachers_from_upper_deck_12490960514.jpg` (2005):** a tall dark screen along the back of the right-field bleachers on Sheffield.
- **1951 aerial (`1951_aerial_waveland.jpg`, `1951_aerial_sheffield.jpg`):** the main-tier rows run right up to the wall top. Nothing tall stands above the wall on Waveland, so the tall Waveland screen came later, date unknown.
- **The write-ups of these photos:** `research/catalog/streetwalls.md` §1a, and `research/catalog/scoreboard.md` §4.1 and §6.1.
- **1937–1976:** there is no street-level photo. Hold the 1977 state back to 1937 as an assumption, except the tall Waveland screen, which the 1951 aerial rules out for that year.

#### Code
- `src/scene/park.ts:446-455`, the `else` branch for years without the 2006 deck:
  - the wall ribbons (`outerMat` brick and `oldConcM` concrete, split by `isBrick`, to `BRK = 12`);
  - for runs where the seating rises above the wall (`tall`), the solid slope `backSteel` and a 6 ft chain-link band (`T.chainLinkTexture`).
- Materials and helpers in the same block:
  - `backSteel` (`park.ts:384`), `greenRail`, `soffitM`, `steelMat`;
  - the `blUnderFrame` texture used for 2006–14 (`park.ts:443`), a good model for the open-frame look;
  - `ribbon(run, profileFn, uvScale, flip?)`, where profiles are `[D, height]` pairs across the stand.
- **The centre-field tier from behind (1937–2005).** The branch at `park.ts:426` that draws the back of the tier (`seated(s) && seatTop > topH + 1`) runs only inside `if (deckW)`, that is 2006 on. Before 2006, `topH` returns the upper-tier height where the tier is two-tiered, so the corner gable is covered by the same `tall` slope and changes with steps 1–2.
- **features.ts `bleachers`:** the `note` already describes the walls by era.

#### Change
1. **Replace the solid `backSteel` slope** with:
   - a concrete rim band, about 1.5 ft deep, along the back edge of the top row (`topH`), following the rake;
   - pale steel brackets or columns every 8–10 ft, from the wall top up under the rim;
   - the dark, open underside of the seating between them (an open ribbon with an alpha frame texture, or the `blUnderFrame` approach).
   From the street you should see through to dark structure, not a sheet.
2. **Chain-link along the rim:** about 8 ft (1977 photo), on posts at about 10 ft centres with a top rail. Reuse `T.chainLinkTexture` and `alphaMat`; replace the current 6 ft band.
3. **The tall Waveland screen:** about 20 ft above the wall top, on steel posts with two or three horizontal rails, along the western part of the Waveland wall (pre-2005 photo).
   - **Years:** from the first photo that shows it to 2005.
   - Look for the start year first: `public/photos/left-field-rooftops-1978.jpg` covers the left-field end, and `research/catalog/outfield.md` may list more.
   - If nothing earlier turns up, start it at the first photo (c.2000), say so in the comment, and note in the summary that it is probably older.
4. **The centre-field corner gable:** it comes from the same `tall` runs, so steps 1–2 reach it. Give it the 7-column pale frame, the knee braces and the curved cream ramp wall from the 2003 L-train photo.
5. **Leave the wall itself alone:** brick and concrete halves, height and colour are already dated.
6. **features.ts `bleachers`:** add the 1977 and 2003 photos to `source`. Add to `note`: what stands above the wall 1937–2005, which parts are seen (1977 and later), and which are held back as an assumption.

#### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/wall \
  "2003:wavEast:170,374,5.5,330,330,40,50" \
  "1977:sheffNorth:376,170,5.5,340,330,40,50" \
  "2003:fromL:520,120,28,370,370,30,45" \
  "1951:aerial:-620,-560,620,170,170,0,38" \
  "1937:wavelandSt:40,406,6,330,392,16,60" "1990:sheffieldSt:406,40,6,392,330,16,60" "2005:sheffieldSt:406,40,6,392,330,16,60"
node scripts/views.cjs /tmp/out/wall 1990 bleachers   # from inside: the new fence must not block the seats' view
```
(The first three cameras are starting points for matching the three photos. Adjust until the scoreboard sits where it does in each photo.)

What to check:
- **Side by side with the 1977, c.2000 and 2003 photos:** open steel under a concrete rim, chain-link along the rim, and the tall screen on Waveland near the board.
- **1951 aerial:** no tall screen.
- **2006:** unchanged, since that branch is not touched.

---

### Item 5: video-board backs, 2015 on (optional)

#### Problem
Smaller than the audit said. The 2022 aerial from centre field shows both backs as light grey panels with dark seams, which the model already has. Remaining differences on the left-field board:
- the model's grey is darker and cooler;
- it has 5 panel rows where the photo shows about 6;
- there is no darker band along the bottom;
- the roof is not a separate darker slab;
- the speaker stack at the centre-field end is a louvred box, where the photo shows four stacked rounded modules.

The right-field board has about 4 panel rows, and its south end face is a darker grey than its back.

#### Evidence
- `public/photos/aerial-from-center-field-2022.jpg` (2022). The left-field back is at about x 0.6–0.8 and y 0.5–0.75 of the frame; the right-field back at about x 0.13–0.24 and y 0.45–0.66.
- The speaker stack is already dated from a 2024 photo (`park.ts` comment).
- `public/photos/aerial-clark-addison-2022.jpg` shows the board fronts, not the backs. That is probably where "black" came from.

#### Code
- `src/scene/park.ts:478-523`:
  - `vb()`: the back is a `BoxGeometry(w, h, 6)` with the `vbBackTex2` canvas texture (`#9aa0a2`, seams at x = 0, 0.12, 0.5, 0.62, 1 and 5 rows);
  - the bezel, the screen, the channel-letter sign on top, legs, braces and the speaker stack;
  - `vb('videoLF', …)` and `vb('videoRF', …)` at the bottom.

#### Change
1. **Give each board its own back texture.** Use the panel grid counted from the 2022 aerial, a lighter warm grey sampled from the photo in sunlight (expect about `#b0aea6`, but measure), and a darker band along the bottom of the left-field board.
2. **Roof:** a separate thin box on top, in darker grey.
3. **Optional:** the speaker stack as four rounded light-grey modules.
4. **features.ts:** add the 2022 aerial to `source` for `videoLF` and `videoRF`.

#### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/vb "2022:vbcf:560,560,330,60,60,0,40" "2022:vbclose:330,560,140,200,380,60,30" "2025:vbclose:330,560,140,200,380,60,30"
```
Compare side by side with the crops of the 2022 aerial.

---

---

## Finishing (every batch)

1. Run `npx tsc --noEmit`, and `scripts/errors.cjs` for each year the change touches. Check every change in a render against its photo, side by side.
2. Update `research/LEARNINGS.md` with anything that will matter next time, and the catalog `.md` for any photo newly read.
3. `npm run deploy`, then commit `src/`, `research/`, `index.html` and `assets/` on `claude/vibrant-darwin-mx3ycz`. One commit per item or per area, so any one can be reverted. Push that branch.
4. Send the user a before/after sheet and a short summary that says which dates are seen in photos and which are held as assumptions.
5. **Ask before pushing to `main`.** Approval is per batch.
6. Keep this file current: mark each item done with its commit, and move anything a render disproves into "What changed".

## Questions for the user

These need a decision rather than research:
- **Upper deck before 1927:** hide the button, or offer a "Grandstand" view in its place? (item 1)
- **The tall Waveland screen:** start it at c.2000, the first photo, unless an earlier one turns up? (item 4)
- **Item 5** is cosmetic: do it or drop it?
- **The featured game drives the scene (S2, S3, S12):** should picking a game set the crowd, the time of day and the season, with the user's clock still able to override?
- **2020:** empty stands, or the cardboard cut-outs where a photo shows them?
- **Weather (S5):** answered: a sunny / cloudy / overcast choice, opening on the featured game's recorded sky.
- **Sound (S13):** wanted at all? It needs licensed recordings or synthesis.
- **Blocked sources (batch 6):** allow the City of Chicago data portal, the Cook County Assessor, the ISGS and USGS aerials and the Hall of Fame site in the environment's network settings?
