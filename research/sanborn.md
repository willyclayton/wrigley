# Sanborn fire-insurance maps of the Wrigley Field block — what could be obtained, and traced geometry

Machine-readable twin of this file: `research/sanborn.json`. Images: `research/img/sanborn/`.
Research session date 2026-12-15. Nothing here is estimated from memory: every number was measured on the scans named below, and anything not read is marked as such.

## 1. Which sheets exist, and which could be reached

The ballpark block is on **sheet/plate 116 of Chicago Volume 9** in every edition.

| Edition | LoC catalogue item | Shows | Status in this session |
|---|---|---|---|
| Vol. 9, **1894** (Sanborn-Perris Map Co., copyright stamp 5 Jul 1894), sheet 116 | https://www.loc.gov/item/sanborn01790_001/ (resource g4104cm.g01790189409, image `01790_09_1894-0116`) | Block before the park: Chicago Lutheran Theological Seminary grounds | **Downloaded at full resolution and traced** (plus sheets 117 and 100) |
| Vol. 9, **1923**, plate 116 ("Cubs Park"; the sheet reproduced in the LoC blog post "Baseball stadiums and maps: Chicago", 2018) | https://www.loc.gov/item/sanborn01790_026/ | Cubs Park after the 1922-23 enlargement | **NOT obtained.** LoC JSON says `digitized: false`, `resources: []`. Not on Wikimedia Commons (the file "…Volume 9, 1923, Plate 0116.jpg" does not exist; Commons has only the 1894 Vol. 9). Not on archive.org. |
| Vol. 9, **1923 corrected to June 1950**, plate 116 (Wrigley Field) | https://www.loc.gov/item/sanborn01790_095/ | Wrigley Field c. 1950 | **NOT obtained.** `digitized: false`. |
| LoC "new, additional sheets" 1916–1924, 1941 (items sanborn01790_191 … _212) | — | unknown whether any covers this block | none digitised |

There is no intermediate LoC volume for this area (no c. 1905 Vol. 9; the list of all 178 Chicago items was checked).

Where the 1923 sheet can be had (hosts refused by this session's network proxy, so not fetched):
- University of Illinois Digital Library, "Insurance maps of Chicago, Illinois. Volume 9" (1923), public domain, IIIF: `https://digital.library.illinois.edu/items/340136c0-8a1f-0137-6d99-02d0d7bfd6e4-6` (volume); a web-search hit labelled `1923_Page_116` points at `https://digital.library.illinois.edu/items/92954540-8a23-0137-6d99-02d0d7bfd6e4-4` (not verified that this is plate 116). **Allow-listing `digital.library.illinois.edu` would unlock it.**
- `blogs.loc.gov/maps/2018/07/baseball-stadiums-and-maps-chicago/` (reduced image only).
- The 1950 correction is only in ProQuest "Digital Sanborn Maps" / FIMo (library login, b/w microfilm) or on paper at LoC.

Also tried and blocked: `web.archive.org`, HathiTrust full-text search (403 "Blocked"), LoC exhibition page (403). Other Commons images checked (`Relocation of Cubs Park grandstand 1922-23.jpg`, `Cubs Park Rendering 1922.jpg`, `Bomb Cubs Park.png`) are photographs/perspectives, not scaled plans.

**Consequence: no grandstand, bleacher, scoreboard, fence or playing-field geometry could be traced. No Sanborn dimension of the ballpark itself is reported in this file.** What follows is the surveyed 1894 base: the property lines of the block (which did not move) and everything standing on and around it in 1894.

## 2. Coordinate frame ("street frame")

- Units: feet.
- **x = feet east of the WEST property line of Sheffield Ave** (the east boundary of the park block). Everything in the park block has negative x.
- **y = feet north of the NORTH property line of Addison St** (the south boundary of the park block).
- Origin = SE corner of the block. These are lot/property lines as drawn by Sanborn, not curbs.
- Sanborn north is up; grid streets are axis-aligned in this frame. To go to the model's field frame you need your own home-plate position and the ~6° rotation; this file does not supply them.

## 3. Calibration and error

Full-resolution LoC JP2s, 5520 × 8325 px each. Stated scale on every sheet: "50 Feet to one inch".

| Sheet | px/ft | How | Check | Origin pixel ↔ frame | Rotation used |
|---|---|---|---|---|---|
| 116 | 5.885 | printed scale bar, −50 to 150 ft ticks = 1177 px | Waveland Ave printed 80' measures 469 px = 79.7 ft; RR strip printed 80' measures 81 ft; Clark printed 66' measures 68 ft | block SE corner (5146.5, 8145) ↔ (0, 0) | 0.31° |
| 117 | 5.885 | scale bar 1177 px / 200 ft | Waveland 80' → 80.2 ft; Wilton 66' → 65.9 ft | Sheffield E line × Addison N line (393, 8103) ↔ (80, 0) | 0.20° |
| 100 | 5.925 | scale bar 1185 px / 200 ft | Newport 66' → 67.5 ft | Sheffield W line × Addison S line (4510.5, 330.5) ↔ (0, −66) | 0° |

Lines were located by dark-pixel profiles (±0.5 px). The four block edges disagree on sheet tilt by up to 0.3° (the block is drawn 585.4 ft wide at the north end and 588.0 ft at the south), so:

- **Sheet 116: ±2 ft** anywhere in the park block; ±3 ft at the far north/west of the sheet.
- **Sheets 117 and 100: ±3 ft**, plus two assumptions: Sheffield is 80 ft wide north of Addison and Addison is 66 ft wide (both as printed), and the street lines continue straight across the sheet joins.
- Building outlines were extracted automatically from the colour tints (yellow = frame, pink = brick, blue = stone front), simplified to ~1 ft, and follow the *inside* of the ink line, so footprints read about 0.5–1 ft small per side. Lettering touching an edge can notch an outline by 1–3 ft. Railway centrelines south of y ≈ 300 ft and the Clark west line were read by eye from gridded crops: ±5–8 ft.
- Sanborn's own drafting tolerance is on top of this (their street widths check to ~1–2 ft).

Labels: storeys as printed ("1½", "2B" = 2 storeys + basement → written `2+B`); D = dwelling, F = flats, S = store, crossed box = stable. Polygons with storeys "—" are small porches/rear wings or buildings whose figures were not transcribed (85 of 191 polygons, mostly porches and buildings more than ~330 ft from the block). Street numbers are the pre-1909 Lake View numbers printed on the sheet.

## 4. The block in 1894 (sheet 116) — key measurements

- Block (Sanborn blocks 4 and 5, one undivided parcel, no lot lines): north edge 585.4 ft, south edge 588 ft E–W along the full width lines; **592.5–593 ft N–S** (Addison N line to Waveland S line).
- Outline polygon: `[[-589.1,593.3],[-4.8,592.8],[0,0],[-547.1,1.1],[-590.1,77.0]]`. The NE corner reads −4.8 rather than 0 because the east line as drawn leans 0.5° relative to the other three edges; treat as 0 ± 3.
- **SW corner is cut off by the east line of Clark St**: the cut runs from (−547, 1) on Addison to (−590, 77) on the west line, i.e. 43 ft along Addison and 76 ft up the west side. Clark bears 29.3° west of north.
- West boundary of the block = east line of an 80-ft strip labelled "STELLA" carrying the "Chicago & Evanston R.R." (later Seminary Ave / Milwaukee Road). Strip x = −670 … −590. Two main tracks, centrelines at x ≈ −647 and −634.5 (12.5 ft apart) north of y ≈ 300; they curve south-west from y ≈ 240, cross Clark, and reach the Addison line at x ≈ −711 and −699. A third track/siding serves the coal yard at x ≈ −662.
- Streets as printed: Sheffield 80', Waveland 80', Addison 66', Clark 66', Stella strip 80'; water pipes 6" in Waveland/Sheffield/Clark, 8" in Addison.
- Only four buildings stood on the block:

| Structure | Storeys / material | x range | y range | Notes |
|---|---|---|---|---|
| Eliza Hall, 1329 Waveland | 3½, brick, 12" walls | −329 … −264 | 533 … 573 | 65.4 × 40.3 ft inside the line (≈66 × 41 outer); north wall 20 ft south of the Waveland line |
| frame annex on its south side | 1, frame | −319 … −277 | 522 … 531 | |
| Seminary dwelling, 1311 Sheffield | 2, brick (8"/12" walls), frame porches | −147 … −82 | 558 … 590 | irregular plan, 1,606 sq ft; 3 ft from the Waveland line, east end 82 ft from the Sheffield line |
| Ev. Luth. Missions, 1330 Addison | 1, frame | −320 … −287 | 37 … 97 (porch to 30) | 33 × 59.5 ft, set back 37 ft from the Addison line |
| Office, 1304 Addison | 1, frame | −546 … −539 | 1 … 11.5 | 7 × 10 ft, at the Clark/Addison cut corner |

The rest of the block is blank (no fences, paths or trees are drawn).

Around the block in 1894:
- West, between Clark and the railway: Peter Connors Coal Yard, 2010–2024 N Clark, a triangle tinted as 1-storey frame (9,480 sq ft). West of Clark: Wm. E. Dee Sewer Pipe Yard with two 1-storey frame sheds and an office at 2001 N Clark.
- North side of Waveland (house fronts 23–25 ft back from the Waveland north line at y = 673): 1308, 1310, 1312 Waveland (frame, 2 / 1 / 1½ storeys) at x −532 … −462; 111 Clarence; 102 Clarence (frame, 2 st.) at x −244 … −199. The Sheffield corner lots north of Waveland are vacant up to 1323 Sheffield.
- East side of Sheffield between Addison and Waveland: almost empty. Only 1262 Sheffield (brick 2-storey dwelling with stone front, x 101 … 146, y 187 … 211) and, on the Addison frontage, 1408 Addison (brick flats, printed "4B", x 138 … 162, y 22 … 88). North of Waveland: 1324 Sheffield (brick 3-storey flats), a "FOUNDATION" at 1322, frame dwellings at 1330 and 1334.
- South side of Addison: vacant lots along the whole frontage opposite the block; nearest buildings are 1970 N Clark (frame 2-storey store, x −488 … −416, y −132 … −88) and dwellings 90–250 ft south of the Addison south line. Sheffield is printed 66 ft wide south of Addison.

### Features, sheet 116 (1894) — error ±2.0 ft

Source: https://www.loc.gov/resource/g4104cm.g01790189409/?sp=118 · full image https://tile.loc.gov/storage-services/service/gmd/gmd410m/g4104m/g4104cm/g01790189409/01790_09_1894-0116.jp2

| id | name / address | kind | storeys | material | area sq ft | x range (ft) | y range (ft) |
|---|---|---|---|---|---|---|---|
| 116-0 | untranscribed structure/porch | building | — | frame (yellow tint) | 755 | -436 … -416 | 1302 … 1340 |
| 116-1 | untranscribed structure/porch | building | — | frame (yellow tint) | 1026 | -411 … -391 | 1295 … 1347 |
| 116-2 | untranscribed structure/porch | building | — | frame (yellow tint) | 1252 | -386 … -362 | 1284 … 1347 |
| 116-3 | untranscribed structure/porch | building | — | brick (pink tint) | 942 | -247 … -198 | 1316 … 1336 |
| 116-4 | untranscribed structure/porch | building | — | frame (yellow tint) | 126 | -197 … -190 | 1316 … 1336 |
| 116-5 | untranscribed structure/porch | building | — | frame (yellow tint) | 138 | -155 … -147 | 1319 … 1336 |
| 116-6 | untranscribed structure/porch | building | — | frame (yellow tint) | 205 | -130 … -122 | 1338 … 1362 |
| 116-7 | untranscribed structure/porch | building | — | frame (yellow tint) | 1423 | -91 … -26 | 1340 … 1363 |
| 116-8 | untranscribed structure/porch | building | — | frame (yellow tint) | 982 | -776 … -727 | 1260 … 1284 |
| 116-9 | untranscribed structure/porch | building | — | frame (yellow tint) | 340 | -746 … -723 | 1297 … 1311 |
| 116-10 | untranscribed structure/porch | building | — | frame (yellow tint) | 86 | -680 … -672 | 1286 … 1297 |
| 116-11 | untranscribed structure/porch | building | — | frame (yellow tint) | 64 | -374 … -364 | 1284 … 1290 |
| 116-12 | untranscribed structure/porch | building | — | frame (yellow tint) | 897 | -246 … -197 | 1267 … 1286 |
| 116-13 | untranscribed structure/porch | building | — | frame (yellow tint) | 100 | -196 … -191 | 1268 … 1286 |
| 116-14 | untranscribed structure/porch | building | — | frame (yellow tint) | 136 | -155 … -147 | 1268 … 1287 |
| 116-15 | untranscribed structure/porch | building | — | frame (yellow tint) | 794 | -771 … -733 | 1213 … 1234 |
| 116-16 | untranscribed structure/porch | building | — | frame (yellow tint) | 569 | -768 … -738 | 1240 … 1259 |
| 116-17 | untranscribed structure/porch | building | — | frame (yellow tint) | 207 | -685 … -672 | 1243 … 1260 |
| 116-18 | untranscribed structure/porch | building | — | frame (yellow tint) | 144 | -683 … -672 | 1260 … 1276 |
| 116-19 | untranscribed structure/porch | building | — | frame (yellow tint) | 557 | -486 … -462 | 1226 … 1250 |
| 116-20 | untranscribed structure/porch | building | — | frame (yellow tint) | 533 | -486 … -462 | 1250 … 1273 |
| 116-21 | untranscribed structure/porch | building | — | frame (yellow tint) | 497 | -456 … -436 | 1234 … 1260 |
| 116-22 | untranscribed structure/porch | building | — | frame (yellow tint) | 69 | -421 … -411 | 1227 … 1234 |
| 116-23 | untranscribed structure/porch | building | — | frame (yellow tint) | 701 | -382 … -345 | 1227 … 1248 |
| 116-24 | untranscribed structure/porch | building | — | frame (yellow tint) | 883 | -250 … -203 | 1216 … 1235 |
| 116-25 | untranscribed structure/porch | building | — | frame (yellow tint) | 76 | -202 … -198 | 1216 … 1235 |
| 116-26 | untranscribed structure/porch | building | — | frame (yellow tint) | 632 | -715 … -689 | 1184 … 1208 |
| 116-27 | untranscribed structure/porch | building | — | frame (yellow tint) | 945 | -399 … -349 | 1190 … 1210 |
| 116-28 | untranscribed structure/porch | building | — | frame (yellow tint) | 41 | -250 … -246 | 1174 … 1185 |
| 116-29 | untranscribed structure/porch | building | — | frame (yellow tint) | 920 | -245 … -196 | 1165 … 1184 |
| 116-30 | untranscribed structure/porch | building | — | frame (yellow tint) | 843 | -778 … -732 | 1138 … 1157 |
| 116-31 | untranscribed structure/porch | building | — | frame (yellow tint) | 626 | -246 … -213 | 1114 … 1133 |
| 116-32 | untranscribed structure/porch | building | — | frame (yellow tint) | 77 | -212 … -208 | 1113 … 1133 |
| 116-33 | untranscribed structure/porch | building | — | frame (yellow tint) | 274 | -129 … -114 | 1140 … 1159 |
| 116-34 | untranscribed structure/porch | building | — | frame (yellow tint) | 907 | -64 … -24 | 1123 … 1153 |
| 116-35 | untranscribed structure/porch | building | — | frame (yellow tint) | 51 | -776 … -772 | 1094 … 1106 |
| 116-36 | untranscribed structure/porch | building | — | frame (yellow tint) | 647 | -771 … -739 | 1086 … 1106 |
| 116-37 | untranscribed structure/porch | building | — | frame (yellow tint) | 258 | -453 … -440 | 1060 … 1080 |
| 116-38 | untranscribed structure/porch | building | — | frame (yellow tint) | 208 | -453 … -440 | 1088 … 1105 |
| 116-39 | untranscribed structure/porch | building | — | frame (yellow tint) | 1160 | -405 … -349 | 1084 … 1106 |
| 116-40 | untranscribed structure/porch | building | — | frame (yellow tint) | 144 | -405 … -398 | 1058 … 1080 |
| 116-41 | untranscribed structure/porch | building | — | frame (yellow tint) | 967 | -398 … -353 | 1058 … 1080 |
| 116-42 | untranscribed structure/porch | building | — | frame (yellow tint) | 56 | -352 … -348 | 1066 … 1080 |
| 116-43 | untranscribed structure/porch | building | — | frame (yellow tint) | 1176 | -250 … -190 | 1085 … 1109 |
| 116-44 | untranscribed structure/porch | building | — | frame (yellow tint) | 811 | -245 … -200 | 1063 … 1083 |
| 116-45 | untranscribed structure/porch | building | — | frame (yellow tint) | 815 | -772 … -732 | 1036 … 1056 |
| 116-46 | untranscribed structure/porch | building | — | frame (yellow tint) | 536 | -380 … -353 | 1010 … 1029 |
| 116-47 | dwelling 32 Olga St | dwelling | 1 | frame (yellow tint) | 844 | -776 … -732 | 983 … 1004 |
| 116-48 | untranscribed structure/porch | stable | 1 | frame (yellow tint) | 323 | -452 … -440 | 953 … 978 |
| 116-49 | untranscribed structure/porch | building | — | frame (yellow tint) | 142 | -452 … -442 | 989 … 1003 |
| 116-50 | untranscribed structure/porch | building | — | frame (yellow tint) | 124 | -452 … -442 | 1004 … 1016 |
| 116-51 | dwelling 127 Clarence Ave | dwelling | 1.5+B | frame (yellow tint) | 894 | -398 … -352 | 958 … 978 |
| 116-52 | dwelling 131 Clarence Ave | dwelling | 1.5+B | frame (yellow tint) | 782 | -392 … -353 | 984 … 1004 |
| 116-53 | dwelling 132 Clarence Ave | dwelling | 1.5+B | frame (yellow tint) | 1016 | -246 … -196 | 987 … 1007 |
| 116-54 | dwelling 24 Olga St | dwelling | 1.5 | frame (yellow tint) | 891 | -778 … -733 | 907 … 928 |
| 116-55 | untranscribed structure/porch | stable | 1.5 | frame (yellow tint) | 421 | -687 … -669 | 902 … 929 |
| 116-56 | dwelling 123 Clarence Ave | dwelling | 1+B | frame (yellow tint) | 916 | -398 … -354 | 907 … 929 |
| 116-57 | dwelling 125 Clarence Ave | dwelling | 1.5+B | frame (yellow tint) | 941 | -398 … -353 | 932 … 954 |
| 116-58 | untranscribed structure/porch | building | — | frame (yellow tint) | 99 | -250 … -245 | 920 … 944 |
| 116-59 | dwelling 126 Clarence Ave — same tinted polygon also contains: rear wing 126 Clarence Ave (1 st.) | dwelling | 1.5+B | frame (yellow tint) | 946 | -245 … -197 | 921 … 944 |
| 116-60 | dwelling 20 Olga St | dwelling | 2 | frame (yellow tint) | 580 | -773 … -744 | 857 … 877 |
| 116-61 | untranscribed structure/porch | stable | 2 | frame (yellow tint) | 299 | -452 … -437 | 877 … 898 |
| 116-62 | untranscribed structure/porch | building | — | frame (yellow tint) | 50 | -436 … -427 | 877 … 883 |
| 116-63 | untranscribed structure/porch | building | — | frame (yellow tint) | 79 | -403 … -399 | 881 … 902 |
| 116-64 | dwelling 121 Clarence Ave | dwelling | 2+B | frame (yellow tint) | 961 | -398 … -354 | 881 … 903 |
| 116-65 | dwelling 119 Clarence Ave | dwelling | 1.5 | frame (yellow tint) | 959 | -398 … -349 | 857 … 878 |
| 116-66 | untranscribed structure/porch | building | — | frame (yellow tint) | 89 | -250 … -245 | 884 … 906 |
| 116-67 | dwelling 122 Clarence Ave | dwelling | 1.5+B | frame (yellow tint) | 878 | -244 … -203 | 882 … 906 |
| 116-68 | untranscribed structure/porch | shed | 1 | frame (yellow tint) | 449 | -167 … -146 | 885 … 906 |
| 116-69 | dwelling rear of 120 Clarence Ave | dwelling | 1 | frame (yellow tint) | 459 | -164 … -145 | 855 … 880 |
| 116-70 | untranscribed structure/porch | stable | 1 | frame (yellow tint) | 261 | -162 … -146 | 907 … 923 |
| 116-71 | untranscribed structure/porch | stable | 2 | frame (yellow tint) | 205 | -127 … -112 | 866 … 879 |
| 116-72 | dwelling 1327 Sheffield Ave — same tinted polygon also contains: dwelling 1325 Sheffield Ave (2 st.) | dwelling | 2 | frame (yellow tint) | 1960 | -97 … -24 | 851 … 882 |
| 116-73 | untranscribed structure/porch | building | — | frame (yellow tint) | 47 | -778 … -774 | 839 … 852 |
| 116-74 | untranscribed structure/porch | building | — | frame (yellow tint) | 48 | -778 … -774 | 814 … 827 |
| 116-75 | dwelling 18 Olga St | dwelling | 1 | frame (yellow tint) | 694 | -774 … -736 | 832 … 852 |
| 116-76 | dwelling 16 Olga St | dwelling | 1 | frame (yellow tint) | 718 | -774 … -738 | 807 … 827 |
| 116-77 | untranscribed structure/porch | stable | 1 | frame (yellow tint) | 416 | -689 … -669 | 805 … 827 |
| 116-78 | dwelling 115 Clarence Ave | dwelling | 2 | frame (yellow tint) | 1235 | -402 … -350 | 827 … 856 |
| 116-79 | untranscribed structure/porch | building | — | frame (yellow tint) | 71 | -248 … -244 | 808 … 829 |
| 116-80 | dwelling 118 Clarence Ave | dwelling | 2 | frame (yellow tint) | 1074 | -247 … -194 | 834 … 854 |
| 116-81 | dwelling 114 Clarence Ave — same tinted polygon also contains: rear wing 114 Clarence Ave (1 st.) | dwelling | 1.5+B | frame (yellow tint) | 895 | -243 … -193 | 808 … 829 |
| 116-82 | untranscribed structure/porch | building | — | frame (yellow tint) | 86 | -194 … -190 | 833 … 854 |
| 116-83 | dwelling 1323 Sheffield Ave | dwelling | 2 | frame (yellow tint) | 968 | -66 … -24 | 818 … 844 |
| 116-84 | dwelling 12 Olga St | dwelling | 1 | frame (yellow tint) | 909 | -778 … -732 | 781 … 801 |
| 116-85 | dwelling 10 Olga St — same tinted polygon also contains: dwelling 8 Olga St (2+B st.) | dwelling | 1 | frame (yellow tint) | 1127 | -773 … -739 | 732 … 772 |
| 116-86 | dwelling rear of 10 Olga St | dwelling | 2 | frame (yellow tint) | 555 | -694 … -670 | 753 … 776 |
| 116-87 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 206 | -683 … -670 | 784 … 801 |
| 116-88 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 219 | -406 … -393 | 783 … 799 |
| 116-89 | dwelling 111 Clarence Ave | dwelling | 1.5 | frame (yellow tint) | 1060 | -380 … -340 | 776 … 807 |
| 116-90 | dwelling 112 Clarence Ave | dwelling | 2+B | frame (yellow tint) | 1117 | -244 … -194 | 778 … 804 |
| 116-91 | untranscribed structure/porch | building | — | frame (yellow tint) | 110 | -194 … -189 | 782 … 804 |
| 116-92 | dwelling 1308 Waveland Ave | dwelling | 2 | frame (yellow tint) | 974 | -532 … -512 | 698 … 749 |
| 116-93 | dwelling 1310 Waveland Ave | dwelling | 1 | frame (yellow tint) | 779 | -507 … -488 | 697 … 739 |
| 116-94 | dwelling 1312 Waveland Ave | dwelling | 1.5 | frame (yellow tint) | 772 | -482 … -462 | 696 … 736 |
| 116-95 | dwelling 102 Clarence Ave | dwelling | 2 | frame (yellow tint) | 911 | -244 … -199 | 678 … 701 |
| 116-96 | untranscribed structure/porch | building | — | frame (yellow tint) | 111 | -199 … -193 | 681 … 701 |
| 116-97 | untranscribed structure/porch | stable | 1 | frame (yellow tint) | 308 | -160 … -145 | 680 … 701 |
| 116-98 | Eliza Hall (Chicago Lutheran Theological Seminary) — brick; 12" walls printed | seminary hall | 3.5 | brick (pink tint) | 2661 | -329 … -264 | 533 … 573 |
| 116-99 | Seminary brick dwelling (NE corner of block) — brick, 8"/12" walls printed; small frame porches | dwelling | 2 | brick (pink tint) | 1606 | -147 … -82 | 558 … 590 |
| 116-100 | untranscribed structure/porch | building | — | frame (yellow tint) | 124 | -84 … -78 | 562 … 589 |
| 116-101 | Eliza Hall 1-storey frame annex (south side) | annex | 1 | frame (yellow tint) | 321 | -319 … -277 | 522 … 531 |
| 116-102 | untranscribed structure/porch | building | — | frame (yellow tint) | 71 | -147 … -131 | 562 … 566 |
| 116-103 | Peter Connors Coal Yard (whole triangle tinted frame, 1 storey) | coal yard | 1 | frame (yellow tint) | 9481 | -760 … -668 | 231 … 428 |
| 116-104 | Wm. E. Dee Sewer Pipe Yard shed (west) | yard shed | 1 | frame (yellow tint) | 1754 | -822 … -739 | 75 … 132 |
| 116-105 | Wm. E. Dee Sewer Pipe Yard shed (east, along tracks) | yard shed | 1 | frame (yellow tint) | 1843 | -750 … -704 | 4 … 119 |
| 116-106 | Sewer pipe yard office | office | 1 | frame (yellow tint) | 301 | -725 … -702 | 131 … 153 |
| 116-107 | Ev. Luth. Missions (frame) — outline re-traced by hand from gridded full-res crop (auto-trace was notched by lettering); 1-storey porch/vestibule projects 7 ft on south (Addison) side | mission hall | 1 | frame (yellow tint) | 1964 | -320 … -287 | 30 … 97 |
| 116-108 | Office (frame) at SW corner of block | office | 1 | frame (yellow tint) | 75 | -546 … -539 | 1 … 12 |

Line / outline features (full coordinates, [x,y] ft):

```json
{"name": "Park block property outline 1894 (Sanborn blocks 4 and 5; seminary grounds)", "kind": "property_line", "note": "closed polygon; SW corner cut by east line of Clark St", "poly": [[-589.1, 593.3], [-4.8, 592.8], [0.0, 0.0], [-547.1, 1.1], [-590.1, 77.0]]}
{"name": "Waveland Ave north property line", "kind": "street_line", "note": "printed width 80 ft", "poly": [[-589.3, 672.7], [-4.7, 673.1]]}
{"name": "Clark St east property line", "kind": "street_line", "note": "printed width 66 ft", "poly": [[-759.3, 379.1], [-670.1, 219.8], [-590.1, 77.0], [-547.1, 1.1]]}
{"name": "Clark St west property line", "kind": "street_line", "note": "read from 0.5x crop, +/-5 ft", "poly": [[-822.1, 351.5], [-695.1, 126.2]]}
{"name": "West line of 80-ft Stella St / Chicago & Evanston RR strip", "kind": "street_line", "note": "east line of strip = west line of park block", "poly": [[-671.5, 1261.5], [-670.1, 581.8], [-669.4, 241.9]]}
{"name": "C&E RR main track A centreline (west)", "kind": "rail", "note": "drawn as two rails 4.6 ft apart; south of y~300 ft read from crop, +/-8 ft", "poly": [[-648.3, 1329.6], [-647.1, 581.9], [-647.9, 310.0], [-649.2, 242.0], [-662.1, 191.0], [-683.9, 122.9], [-711.2, -13.2]]}
{"name": "C&E RR main track B centreline (east)", "kind": "rail", "note": "south of y~300 ft +/-8 ft", "poly": [[-636.0, 1329.6], [-634.5, 582.0], [-634.9, 310.1], [-636.4, 242.1], [-649.9, 191.0], [-671.8, 123.0], [-698.9, -13.1]]}
{"name": "Coal-yard siding / third track centreline", "kind": "rail", "note": "+/-8 ft", "poly": [[-662.2, 445.9], [-661.4, 309.9], [-667.3, 241.9], [-674.4, 190.9], [-696.9, 122.8], [-725.9, -13.3]]}
{"name": "Vacant triangular lot between tracks and Clark at Addison", "kind": "lot", "note": "outline only, no building", "poly": [[-668.5, 79.6], [-624.7, 2.6], [-688.5, 3.1]]}
```

On-block structures, full polygons:

```json
{"name": "Eliza Hall (Chicago Lutheran Theological Seminary)", "storeys": "3.5", "material": "brick (pink tint)", "address": "1329 Waveland Ave", "poly": [[-329.4, 573.1], [-329.4, 532.8], [-264.0, 532.8], [-264.2, 573.1]]}
{"name": "Seminary brick dwelling (NE corner of block)", "storeys": "2", "material": "brick (pink tint)", "address": "1311 Sheffield Ave", "poly": [[-146.7, 587.0], [-146.6, 567.3], [-130.6, 567.4], [-130.2, 561.4], [-117.5, 561.3], [-116.6, 558.3], [-104.7, 558.3], [-104.1, 561.6], [-84.5, 561.8], [-84.8, 573.7], [-81.7, 578.2], [-81.7, 582.4], [-84.5, 584.8], [-85.2, 587.5], [-115.6, 587.3], [-115.8, 590.4], [-128.9, 590.1], [-129.3, 587.2]]}
{"name": "Eliza Hall 1-storey frame annex (south side)", "storeys": "1", "material": "frame (yellow tint)", "address": null, "poly": [[-319.2, 530.1], [-319.2, 524.0], [-317.8, 523.0], [-297.4, 523.0], [-297.1, 521.9], [-281.1, 522.9], [-280.1, 521.9], [-277.4, 525.9], [-278.1, 530.4], [-313.4, 531.2]]}
{"name": "Peter Connors Coal Yard (whole triangle tinted frame, 1 storey)", "storeys": "1", "material": "frame (yellow tint)", "address": "2010-2024 N Clark St", "poly": [[-672.2, 427.5], [-685.8, 421.6], [-688.0, 418.9], [-705.6, 409.1], [-710.2, 408.6], [-710.7, 406.2], [-760.0, 378.2], [-753.7, 366.9], [-753.6, 364.7], [-752.1, 364.3], [-675.8, 231.4], [-670.5, 231.5], [-669.8, 232.6], [-669.7, 268.3], [-667.9, 276.8], [-668.2, 299.7], [-669.5, 293.9], [-670.0, 414.2]]}
{"name": "Wm. E. Dee Sewer Pipe Yard shed (west)", "storeys": "1", "material": "frame (yellow tint)", "address": null, "poly": [[-747.1, 131.4], [-749.5, 131.9], [-822.5, 92.9], [-822.3, 90.5], [-813.8, 75.6], [-809.8, 75.1], [-806.8, 78.0], [-801.4, 79.9], [-795.8, 84.2], [-790.5, 86.0], [-753.4, 107.2], [-749.9, 107.9], [-747.7, 110.7], [-742.9, 112.0], [-738.9, 115.1]]}
{"name": "Wm. E. Dee Sewer Pipe Yard shed (east, along tracks)", "storeys": "1", "material": "frame (yellow tint)", "address": "1999 N Clark St", "poly": [[-704.2, 119.4], [-715.4, 116.9], [-719.3, 117.8], [-721.7, 113.0], [-734.2, 66.2], [-734.7, 60.6], [-737.2, 55.7], [-737.3, 51.1], [-749.5, 3.8], [-733.0, 4.4]]}
{"name": "Sewer pipe yard office", "storeys": "1", "material": "frame (yellow tint)", "address": "2001 N Clark St", "poly": [[-709.7, 153.0], [-725.4, 144.6], [-717.2, 130.7], [-701.6, 138.6]]}
{"name": "Ev. Luth. Missions (frame)", "storeys": "1", "material": "frame (yellow tint)", "address": "1330 Addison St", "poly": [[-320.2, 96.5], [-287.4, 96.7], [-287.1, 37.2], [-299.0, 37.1], [-299.0, 30.2], [-308.3, 30.1], [-308.4, 37.1], [-319.9, 37.0]]}
{"name": "Office (frame) at SW corner of block", "storeys": "1", "material": "frame (yellow tint)", "address": "1304 Addison St", "poly": [[-546.1, 11.5], [-546.2, 1.6], [-539.1, 1.3], [-539.0, 11.4]]}
```

### Features, sheet 117 (1894) — error ±3.0 ft

Source: https://www.loc.gov/resource/g4104cm.g01790189409/?sp=119 · full image https://tile.loc.gov/storage-services/service/gmd/gmd410m/g4104m/g4104cm/g01790189409/01790_09_1894-0117.jp2

| id | name / address | kind | storeys | material | area sq ft | x range (ft) | y range (ft) |
|---|---|---|---|---|---|---|---|
| 117-4 | untranscribed structure/porch | building | — | frame (yellow tint) | 957 | 423 … 468 | 980 … 1002 |
| 117-5 | dwelling 1334 Sheffield Ave | dwelling | 2 | frame (yellow tint) | 1238 | 97 … 145 | 914 … 949 |
| 117-6 | untranscribed structure/porch | stable | 1.5 | frame (yellow tint) | 200 | 189 … 203 | 939 … 954 |
| 117-7 | dwelling 1339 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1323 | 260 … 328 | 932 … 952 |
| 117-11 | dwelling 1330 Sheffield Ave | dwelling | 2 | frame (yellow tint) | 865 | 96 … 142 | 875 … 899 |
| 117-12 | untranscribed structure/porch | stable | 2 | frame (yellow tint) | 266 | 186 … 203 | 854 … 870 |
| 117-13 | dwelling 1331 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1329 | 262 … 328 | 861 … 889 |
| 117-14 | untranscribed structure/porch | building | — | frame (yellow tint) | 43 | 425 … 427 | 882 … 899 |
| 117-15 | dwelling 1334 Wilton Ave | dwelling | 2 | brick (pink tint) | 1109 | 429 … 476 | 876 … 902 |
| 117-16 | untranscribed structure/porch | building | — | frame (yellow tint) | 97 | 429 … 458 | 875 … 879 |
| 117-18 | stone front | facade | — | stone front (blue tint) | 103 | 99 … 106 | 833 … 854 |
| 117-19 | flats 1324 Sheffield Ave | flats | 3 | brick (pink tint) | 1181 | 106 … 161 | 830 … 854 |
| 117-20 | untranscribed structure/porch | building | — | frame (yellow tint) | 82 | 163 … 167 | 832 … 854 |
| 117-21 | untranscribed structure/porch | building | — | frame (yellow tint) | 147 | 261 … 267 | 828 … 850 |
| 117-22 | double dwelling 1327-1329 Wilton Ave | double dwelling | 2 | brick (pink tint) | 1259 | 268 … 323 | 828 … 854 |
| 117-23 | dwelling 1330 Wilton Ave | dwelling | 2 | brick (pink tint) | 1204 | 427 … 479 | 842 … 868 |
| 117-24 | untranscribed structure/porch | building | — | frame (yellow tint) | 135 | 480 … 485 | 841 … 868 |
| 117-27 | untranscribed structure/porch | stable | 1.5 | frame (yellow tint) | 386 | 220 … 238 | 775 … 797 |
| 117-28 | dwelling 1323 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1308 | 270 … 330 | 769 … 797 |
| 117-32 | dwelling 1301 Wilton Ave | dwelling | 2 | brick (pink tint) | 974 | 267 … 320 | 542 … 565 |
| 117-33 | untranscribed structure/porch | building | — | frame (yellow tint) | 90 | 261 … 266 | 542 … 561 |
| 117-34 | dwelling 1297 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1367 | 280 … 328 | 502 … 539 |
| 117-35 | stone front | facade | — | stone front (blue tint) | 69 | 321 … 328 | 543 … 562 |
| 117-36 | stone front | facade | — | stone front (blue tint) | 113 | 420 … 427 | 521 … 542 |
| 117-37 | flats 1298 Wilton Ave | flats | 3+B | brick (pink tint) | 1109 | 428 … 482 | 521 … 542 |
| 117-38 | untranscribed structure/porch | building | — | frame (yellow tint) | 153 | 483 … 490 | 521 … 542 |
| 117-39 | untranscribed structure/porch | stable | 2 | frame (yellow tint) | 328 | 220 … 237 | 472 … 491 |
| 117-40 | dwelling 1293 Wilton Ave | dwelling | 2 | brick (pink tint) | 939 | 272 … 318 | 468 … 491 |
| 117-41 | dwelling 1289 Wilton Ave | dwelling | 2 | brick (pink tint) | 867 | 274 … 318 | 438 … 460 |
| 117-42 | stone front | facade | — | stone front (blue tint) | 80 | 320 … 326 | 471 … 491 |
| 117-43 | untranscribed structure/porch | building | — | frame (yellow tint) | 83 | 268 … 273 | 440 … 459 |
| 117-44 | stone front | facade | — | stone front (blue tint) | 79 | 320 … 326 | 440 … 460 |
| 117-45 | flats 1288 Wilton Ave | flats | 3 | brick (pink tint) | 1066 | 422 … 475 | 416 … 440 |
| 117-46 | untranscribed structure/porch | building | — | frame (yellow tint) | 113 | 475 … 481 | 419 … 440 |
| 117-49 | dwelling 1275 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1334 | 271 … 322 | 293 … 324 |
| 117-50 | dwelling 1276 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1338 | 418 … 478 | 289 … 314 |
| 117-53 | stone front | facade | — | stone front (blue tint) | 97 | 95 … 102 | 189 … 211 |
| 117-54 | dwelling 1262 Sheffield Ave | dwelling | 2 | brick (pink tint) | 968 | 101 … 146 | 187 … 211 |
| 117-55 | untranscribed structure/porch | building | — | frame (yellow tint) | 96 | 147 … 152 | 190 … 212 |
| 117-56 | dwelling 1267 Wilton Ave | dwelling | 2 | frame (yellow tint) | 1064 | 280 … 325 | 203 … 230 |
| 117-57 | untranscribed structure/porch | stable | 2 | frame (yellow tint) | 800 | 221 … 240 | 145 … 185 |
| 117-58 | untranscribed structure/porch | building | — | frame (yellow tint) | 143 | 252 … 258 | 154 … 181 |
| 117-59 | flats 1261 Wilton Ave | flats | 3+B | brick (pink tint) | 1651 | 259 … 322 | 153 … 182 |
| 117-60 | flats 1408 Addison St | flats | 4+B (printed "4B", reading uncertain) | brick (pink tint) | 1312 | 138 … 162 | 22 … 88 |
| 117-61 | rear wing 1408 Addison St | rear wing | 1 | frame (yellow tint) | 167 | 139 … 160 | 89 … 98 |
| 117-67 | stone front | facade | — | stone front (blue tint) | 91 | 139 … 159 | 15 … 22 |

Line / outline features (full coordinates, [x,y] ft):

```json
{"name": "\"FOUNDATION\" (building under construction) at 1322 Sheffield Ave", "kind": "foundation", "note": "dashed outline", "poly": [[101.4, 827.6], [162.4, 827.8], [162.5, 806.6], [101.5, 806.4]]}
{"name": "Sheffield Ave east property line", "kind": "street_line", "note": "x=80 by construction at Addison", "poly": [[81.1, 557.0], [80.5, 344.6], [80.0, 0.0]]}
{"name": "Wilton Ave west / east property lines at y~190 ft", "kind": "street_line", "note": "two points: west line, east line; printed 66 ft", "poly": [[340.2, 175.6], [407.0, 175.8]]}
{"name": "Waveland Ave south / north property lines east of Sheffield (at x~125 ft)", "kind": "street_line", "note": "two points; printed 80 ft", "poly": [[123.3, 592.3], [123.0, 672.5]]}
```

### Features, sheet 100 (1894) — error ±3.0 ft

Source: https://www.loc.gov/resource/g4104cm.g01790189409/?sp=102 · full image https://tile.loc.gov/storage-services/service/gmd/gmd410m/g4104m/g4104cm/g01790189409/01790_09_1894-0100.jp2

| id | name / address | kind | storeys | material | area sq ft | x range (ft) | y range (ft) |
|---|---|---|---|---|---|---|---|
| 100-0 | store 1970 N Clark St — same tinted polygon also contains: dwelling 1968 N Clark St (1+B st.) | store | 2 | frame (yellow tint) | 1632 | -488 … -416 | -132 … -88 |
| 100-1 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 246 | -390 … -377 | -106 … -88 |
| 100-2 | dwelling 1960 N Clark St | dwelling | 1+B (dwelling) with attached 1- and 2-storey stables at rear | frame (yellow tint) | 2912 | -431 … -311 | -187 … -155 |
| 100-3 | untranscribed structure/porch | stable | 1 | frame (yellow tint) | 215 | -324 … -311 | -153 … -137 |
| 100-4 | dwelling 1958 N Clark St | dwelling | 1+B | frame (yellow tint) | 743 | -399 … -364 | -211 … -190 |
| 100-5 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 158 | -324 … -311 | -202 … -191 |
| 100-6 | dwelling rear of lots fronting Addison (1329 Addison printed on frontage) | dwelling | 2 | frame (yellow tint) | 427 | -268 … -243 | -197 … -180 |
| 100-7 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 92 | -233 … -220 | -197 … -190 |
| 100-8 | dwelling rear of lot, 1337 Addison St printed on frontage | dwelling | 2+B | frame (yellow tint) | 650 | -190 … -168 | -193 … -164 |
| 100-9 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 147 | -161 … -151 | -229 … -214 |
| 100-10 | dwelling 1219 Sheffield Ave | dwelling | 1.5+B (printed "1½BB") | frame (yellow tint) | 838 | -68 … -28 | -235 … -214 |
| 100-11 | dwelling 1945 N Clark St | dwelling | 2+B | frame (yellow tint) | 1386 | -488 … -427 | -408 … -359 |
| 100-12 | dwelling 1938 N Clark St (reading of number uncertain) | dwelling | 2+B | frame (yellow tint) | 919 | -314 … -268 | -375 … -352 |
| 100-13 | untranscribed structure/porch | outbuilding | 1 | frame (yellow tint) | 192 | -213 … -201 | -368 … -351 |
| 100-14 | dwelling 1205 Sheffield Ave — same tinted polygon also contains: stable  (1 st.) | dwelling | 2+B, "stable in B." | frame (yellow tint) | 1678 | -162 … -70 | -385 … -361 |
| 100-15 | dwelling 1207 Sheffield Ave | dwelling | 2+B | frame (yellow tint) | 1132 | -77 … -20 | -358 … -338 |
| 100-16 | untranscribed structure/porch | building | — | frame (yellow tint) | 236 | -532 … -513 | -426 … -402 |
| 100-17 | untranscribed structure/porch | building | — | frame (yellow tint) | 2697 | -493 … -377 | -496 … -414 |
| 100-18 | untranscribed structure/porch | building | — | frame (yellow tint) | 786 | -291 … -248 | -434 … -401 |
| 100-19 | untranscribed structure/porch | building | — | frame (yellow tint) | 238 | -241 … -222 | -406 … -382 |
| 100-20 | untranscribed structure/porch | building | — | frame (yellow tint) | 1101 | -590 … -542 | -452 … -424 |

Line / outline features (full coordinates, [x,y] ft):

```json
{"name": "Addison St south property line", "kind": "street_line", "note": "y=-66 by construction (printed width 66 ft)", "poly": [[-465.9, -65.0], [-18.6, -65.9]]}
{"name": "Sheffield Ave west property line south of Addison", "kind": "street_line", "note": "Sheffield is printed 66 ft wide south of Addison (80 ft north of it)", "poly": [[0.1, -90.4], [1.4, -638.9]]}
```
## 6. Images saved (`research/img/sanborn/`)

- `1894_sheet116_overview.jpg`, `1894_sheet117_overview.jpg`, `1894_sheet100_overview.jpg` — whole sheets, 1600 px wide.
- `1894_sheet116_block_north_fullres.jpg`, `1894_sheet116_block_south_fullres.jpg` — the park block at full scan resolution (5.885 px/ft); pixel (0,0) of these crops = sheet pixel (1100,4050) and (1100,6150).
- `1894_sheet116_clark_rr_fullres.jpg` — Clark St, railway, coal yard, sewer-pipe yard; crop origin sheet pixel (0,5200).
- `1894_sheet116_seminary_buildings_fullres.jpg` — Eliza Hall and the dwelling; crop origin (3100,4550).
- `1894_sheet{116,117,100}_traced_ids.jpg` — whole sheets at 2200 px with every traced polygon outlined and numbered (the number is the part after the dash in the `id` column, e.g. `116-93`).

To convert a sheet pixel (px,py) to feet: dx = px − ox, dy = py − oy, t = rotation; x = (dx·cos t + dy·sin t)/s + fx; y = (dx·sin t − dy·cos t)/s + fy, with o, f, t, s from the table in section 3 (also in `sanborn.json` → `georef`).

## 7. What the maps settle, and what stays unknown

Settled (1894 sheet, ±2 ft):
1. The parcel the park was built on: 585–588 ft east–west by 592.5 ft north–south between property lines, with the SW corner clipped by Clark St (43 ft along Addison, 76 ft up the west side).
2. Its west boundary was not a street frontage but the east line of an 80-ft railway strip ("Stella"/C&E RR, later Seminary Ave), with two main tracks 46–57 ft west of the block line and a curve to the south-west starting ~240 ft north of Addison.
3. Street widths as surveyed in 1894: Sheffield 80 ft and Waveland 80 ft beside the block, Addison 66 ft, Clark 66 ft.
4. Positions, footprints, storeys and materials of the four seminary-era buildings and of every building on the facing frontages in 1894; the Sheffield and Addison frontages opposite the block were essentially vacant, so the present flats there are all later than 1894.
5. Clark Street's bearing relative to the grid: 29.3° west of north (slope 0.56 ft east per ft south), measured over 430 ft.

Not settled (needs the 1923 and 1950 plate 116):
- Distance from the Addison property line to the back of the grandstand; grandstand depth, inner and outer outlines; ramps, ticket offices, clubhouse.
- Where the 1923 bleachers, scoreboard and outfield fences stood; any printed construction notes ("steel frame", heights) and the playing-field outline.
- The 1914–1922 Weeghman Park / Cubs Park layout: no Sanborn sheet between 1894 and 1923 is catalogued for this block.
- Whether the 1894 street widths and the Seminary Ave strip were unchanged in 1923/1950, and the 1923/1950 buildings on the facing blocks (firehouse, coal yards, flats).
- Storeys for the 85 untranscribed polygons (mostly porches and distant buildings).
