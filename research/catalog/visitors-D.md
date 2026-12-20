# Visiting clubs, part D: road uniforms

Clubs: San Diego (SDN), Colorado (COL), Chicago White Sox (CHA), Florida (FLO), Arizona (ARI), Texas (TEX), Milwaukee (MIL), Boston (BOS).

These are the road sets for the featured game of each listed year. The game dates come from `public/data/plays/<year>.json` and `public/data/schedule/*.json`.

Method and limits:
- Written sources: the Wikipedia API, plain-text extracts. Only Boston has a "Logos and uniforms of the ..." page. For the other clubs, the uniform section of the club article was used.
- Photos: Wikimedia Commons, found through categories. Commons full-text search was often "too busy" (HTTP 429 or cirrussearch-too-busy). Openverse was throttled for the whole session, so it was not used.
- Every photo listed below was downloaded and viewed. The files are in `research/img/visitors/D/` (gitignored).
- Commons dates were checked against the file description and the content (ballpark, opponent, uniform).
- Confidence:
  - **photo:** a dated photo of the set from that season, or from the same unchanged set.
  - **document:** a written source says it.
  - **assumption:** held from the nearest documented set.
  - **UNKNOWN:** no source.

Hex values for named colours (approximate club standards, stated once here):
- **Boston:** red #bd3039, navy #0c2340.
- **Texas:** royal blue #003278, red #c0111f.
- **Milwaukee:**
  - navy #12284b;
  - metallic gold (1994-2019) #b6922e;
  - "mustard" gold/yellow (2016 navy alternate; 2020-) #ffc52f.
- **White Sox:** black #000000, white #ffffff, silver #c4ced4.
- **Colorado:** purple #33006f (PMS 2685, the official purple from 2017; the 1990s shade was not uniform, per Wikipedia), silver #c4ced4, black #000000.
- **Arizona 1998-2006:** purple #4f2683, copper #b87333, teal #00a3ad. These hexes are approximations: no source gives them.
- **Arizona 2024:** Sedona red #a71930, teal/turquoise #30ced8, black #000000.
- **Florida 1993-2002:** teal #00a3ad (approximate), black #000000.
- **San Diego 1980-84:**
  - brown #3b2a1e (the repo's existing SDN colour);
  - gold #ffc425;
  - orange #f47920 (approximate).
- **Road grey:** given as "grey". No source gives a hex.

---

## SDN San Diego Padres: 1982

Featured game: Sat 21 Aug 1982, day (Lollar, Gwynn, Templeton, Kennedy).

| Years | Base | Chest | Cap | Trim | Socks | Numbers | Confidence |
|---|---|---|---|---|---|---|---|
| 1982 | UNKNOWN | UNKNOWN. Probably the city name (see W1), but the wording, case and font are not seen. | **Crown:** brown sides, gold (yellow) front panel. **Bill:** brown. **Mark:** "SD" in brown, outlined orange. | UNKNOWN for the road. W1 says the road set had orange "trim and striping". | UNKNOWN | UNKNOWN | cap: photo (home) + document; rest UNKNOWN |

Sources:
- **W1** https://en.wikipedia.org/wiki/San_Diego_Padres, "1980–1984: Brown, gold, & orange":
  - "In 1980, the Padres added orange to the palette. The team's next uniform set removed the contrasting colored sleeves and chest numbers, and orange was added to the letters and striping of the home uniforms and trim and striping of the road uniforms."
  - "The caps were also updated to feature orange trim on the "SD" and within the gold panel."
  - On 1979: "returning to the team name/city name dynamic for home and road games respectively."
- **Photos of the home set** (all viewed):
  - `sdn1983-gwynn.jpg`: Commons File:Tony Gwynn 83.jpg, 1983 Padres postcard.
  - `sdn1983-wiggins.jpg`: en.wikipedia File:Alan Wiggins with San Diego Padres in 1983.jpg.
  - `sdn-lollar.jpg`, `sdn1983-kennedy.jpg`, `sdn-garvey.png`, `sdn-nettles.png` (1984 Mother's Cookies card).
  - `sdn-cmartinez.jpg` (1984 card).
  - What they show:
    - white pullover, "Padres" in orange outlined brown;
    - V-neck and sleeve-end bands of brown/orange/gold;
    - brown undershirt;
    - cap with a brown crown, a gold front panel, a brown "SD" outlined orange and a brown bill;
    - gold stirrups (Martinez card).
- `sdn-lezcano.jpg` (1983 postcard, Sixto Lezcano): the jersey looks slightly grey, with "LEZCANO" on the back. Its chest shows the end of a word in orange outlined brown. That fits the home "Padres". It is not taken as road evidence.
- `sdn1984-team.png` (84Padres.png): black-and-white 1984 headshots. The cap's front panel is light and the sides dark. That confirms the two-tone cap.

Unknown: the 1982 road jersey colour, its chest wording and font, the stripe order and the socks. No road photo from 1980-84 was found on Commons or en.wikipedia, and no Commons game category for the Padres away from home exists before 1992. Do not draw a chest word. Hold the documented cap only.

---

## COL Colorado Rockies: 1998, 1999

Featured games: Fri 31 Jul 1998 and Sat 21 Aug 1999, both day.

| Years | Base | Chest | Cap | Trim | Numbers | Confidence |
|---|---|---|---|---|---|---|
| 1994-1999 (covers 1998-99) | grey, with purple piping; no pinstripes | **Text:** team name, purple with white trim. The case is taken as "ROCKIES": the 1996 photo shows capitals with a taller first R and last S. **Font:** serif. **Shape:** not settled. **Chest numbers:** none (added in 2000). | All black. "CR" in purple, outlined silver. | purple piping (sleeves/placket; exact placement not seen) | purple with white trim; names on back | document; cap: photo (1996) |

Sources:
- **W2** https://en.wikipedia.org/wiki/Colorado_Rockies, "Uniforms":
  - "The Rockies' road uniform is grey with purple piping. The front of the uniform originally featured the team name in silver trimmed in purple but was changed the next season to purple with white trim. Letters and numerals are in purple with white trim. In 2000, piping was replaced with pinstripes, "Colorado" was emblazoned in front, chest numerals were placed, and black trim was added to the letters."
  - "The Rockies currently wear an all-black cap with "CR" in purple trimmed in silver ..."
- **Photo `col1996-galarraga.png`:** Commons File:Gato96.png, 1996 (Andrés Galarraga, Roger H. Rangel).
  - It shows a black mesh batting-practice jersey, not the game jersey. The wordmark is purple capitals with a larger R and S.
  - The cap is all black, with "CR" in purple outlined in silver/white.

Conflicts and unknowns:
- No 1998 or 1999 game photo was found.
- The letter case comes from a practice jersey, so it is an assumption. Wikipedia writes "Rockies" in normal prose case.
- Unknown: the arch of the word, the pants piping and the sock colour.

---

## CHA Chicago White Sox: 2001, 2015, 2021

Featured games: Sat 14 Jul 2001, Sun 12 Jul 2015 and Sat 7 Aug 2021, all day games at Wrigley.

| Years | Base | Chest | Cap | Sleeve trim | Numbers | Sleeve patch | Confidence |
|---|---|---|---|---|---|---|---|
| 2001 | grey | "Chicago" in script, black outlined white, straight, no underline. Held from 2015 (**assumption**). | black crown and bill, white "SOX" Gothic logo | black / white / black band at the sleeve end | **Back:** black block, white outline. **Name:** black. | sock-in-diamond logo, left sleeve | back/sleeves/cap: photo (2000-01); chest: assumption |
| 2015-2021 | grey | "Chicago" in script, black with a thin white outline; straight, no underline | black crown and bill, white "SOX" logo | black / white / black | **Back:** black, white outline. **Chest number:** black, white outline, below the script on the player's left. | "SOX" logo, sleeve | photo |

Sources:
- **W3** https://en.wikipedia.org/wiki/Chicago_White_Sox, "Logos and uniforms":
  - "They also introduced a uniform with black pinstripes ... The team's primary color changed back to black, this time with silver trim ... With minor modifications (i.e., occasionally wearing vests, black game jerseys), the White Sox have used this style ever since."
  - "a new sock logo—a white silhouette of a sock centered inside a white outline of a baseball diamond—which appeared as a sleeve patch on the away uniform until 2010 (switched to the "SOX" logo in 2011)".
- **Photos:**
  - `cha-kenhill.jpg` (Commons File:Ken Hill uniform.jpg). A White Sox away jersey, game-issued in 2000, back view. It shows:
    - a grey body, with "HILL" in black;
    - "44" in black block with a white outline;
    - a black-white-black sleeve band;
    - the sock-in-diamond patch on the left sleeve.
  - `cha2001-baines.jpg` (Commons File:Harold baines2001.jpg, 2001): batting-practice top only. The cap is black with a white "SOX".
  - `cha2015-garcia-hou.jpg` and `cha2015-ramirez-hou.jpg` (Commons, Minute Maid Park, 31 May 2015, road). They show:
    - grey, with "Chicago" script in black outlined white;
    - the chest number;
    - the black/white/black sleeve band;
    - the "SOX" sleeve patch;
    - a black undershirt and a black helmet with a white SOX.
  - `cha2023-robert.jpg` and `cha2023-burger.jpg` (Commons, White Sox at Citi Field, 19 July 2023). They show the Nike-era set, the same as 2021:
    - the same "Chicago" script and black/white numbers;
    - the black/white/black sleeve band;
    - the "SOX" patch;
    - the Nike swoosh.
  - `cha2012-uniforms.jpg` (Commons File:White Sox 2012 Uniforms.jpg): a drawn chart, not a photo. It shows "Chicago" script on the away jersey, black socks and a black cap.

Conflicts and unknowns:
- The 2001 front was not seen. No 1991-2010 road photo with the chest visible was found.
- W3 says the 1991 style has been used "ever since", and the 2000 back matches 2015. So "Chicago" script is held for 2001 as an assumption.
- The 2001 chest number, pants stripe and socks are unknown.
- For 2021, no photo of that very game was found. The 2023 set is used, because no change is recorded between 2020 and 2023.

---

## FLO Florida Marlins: 2002

Featured game: Sat 13 Jul 2002, day.

| Years | Base | Chest | Cap | Numbers | Confidence |
|---|---|---|---|---|---|
| 1993-2002 (covers 2002) | grey (**assumption**: Wikipedia does not name the road colour); pinstripes not mentioned | "Florida" in teal, black trim. A leaping marlin wraps round the "F", which is a logo element. Font and arch not settled. | black (late 1990s on), with the "F" over a leaping marlin (logo) | black with teal trim | document |

Source **W4** https://en.wikipedia.org/wiki/Miami_Marlins, "1993–2002":
- "The road uniforms featured "Florida" (with the marlin wrapped around the letter "F") in teal with black trim and letters were rendered in black with teal trim. The primary logo patch was placed on the left sleeve."
- "By the late 1990s, teal was gradually de-emphasized and the Marlins wore black caps and undershirts for the remainder of the uniform's run."
- 2003 brought a new set: "Road uniforms again featured "Florida" but shared the same script look and color scheme as the home uniform (with an underline after the letter "A")". That is after 2002 and is not used here.

Unknowns:
- No 1993-2002 Marlins road photo was found. The only Commons road category is "Florida Marlins at Chicago Cubs (June 15, 2005)", which shows the 2003 set.
- Unknown: the font class, the arch, the sleeve trim, the socks and the pants.
- The marlin around the F is a logo. Do not draw it without a free file. Draw "Florida" plain, or the logo only if a free file is found.

---

## ARI Arizona Diamondbacks: 2003, 2024

Featured games: Sat 2 Aug 2003 and Fri 19 Jul 2024, both day.

| Years | Base | Chest | Cap | Trim | Numbers | Confidence |
|---|---|---|---|---|---|---|
| 2001-2006 (covers 2003) | grey with purple pinstripes. Sleeveless (vest) over black undershirts. | "ARIZONA" in purple, with white, copper and black accents (white outline, copper outer outline, black drop shadow). Serif capitals, slight arch, as seen on the 2001 black jersey with the same lettering. Chest numbers on the 1998 version. | all black, copper "D-snake" logo | none (vest); grey pants with purple pinstripes | purple (assumption from the 2001 scheme) | document; cap: photo (2001) |
| 2024-2025 (covers 2024) | grey, black piping (placket, sleeve ends, pants) | "ARIZONA" in Sedona red, teal outline (plus black per W5), serif capitals, straight | black crown, Sedona red bill, "D-snake" logo (red/teal) | black piping; sponsor patch (Avnet) on the left sleeve | not seen | photo |

Sources:
- **W5** https://en.wikipedia.org/wiki/Arizona_Diamondbacks, "Logos and uniforms":
  - 1998-2006: "The Diamondbacks' primary road gray uniform also had purple pinstripes. The first version featured "Arizona" in purple with white and teal trim along with black drop shadows, with chest numbers added. ... In 2001, the uniform became sleeveless with black undershirts, and the lettering scheme was changed to purple with white, copper, and black accents."
  - "In 1999, the road cap became all-black and contained the alternate "D-snake" logo rendered in copper."
  - 2024: "The road grey uniform with black piping featured "Arizona" in Sedona red with teal and black outlines." Also: "The road cap is black with Sedona red trim and featured the return of the "D-snake" logo".
- **Photos:**
  - `ari2001-brenly.jpg` (Commons File:P9154-30 Bob Brenly.jpg, 30 Oct 2001, Yankee Stadium). The black road alternate: "ARIZONA" in purple capitals with serifs, outlined white then copper, in a slight arch. Black cap with the copper D-snake.
  - `ari2002-fetters.jpg` (Commons, 8 Sep 2002, Pacific Bell Park): the black jersey with grey pants with purple pinstripes on the road.
  - `ari2005-lockerroom.jpg` and `ari2005-nats0073.jpg` (April 2005 at RFK): black jerseys and pinstriped pants again.
  - `ari2024-0618-1073.jpg`, `-big.jpg` and `ari2024-0618-cecconi.jpg` (Commons, Nationals Park, 18 Jun 2024). They show:
    - grey, with "ARIZONA" in Sedona red outlined teal;
    - black piping;
    - a black cap with a Sedona red bill and the D-snake;
    - black undershirts.

Conflicts and unknowns:
- No photo of the 2001-06 grey vest was found. Every road photo found from 2001-05 shows the black alternate, which the club wore often on the road. Its pants are still grey with purple pinstripes.
- The 2003 game itself is not documented.
- For 2024: the game was a Friday. W5 names a Sedona red alternate, paired with the road cap. No photo of that game was found, so the grey is used.
- The 2024 back numbers were not seen.

---

## TEX Texas Rangers: 2016

Featured game: Fri 15 Jul 2016, day, at Wrigley.

| Years | Base | Chest | Cap | Trim | Pants | Confidence |
|---|---|---|---|---|---|---|
| 2014-2019 (covers 2016) | grey | "TEXAS" in royal blue with a white inner outline and a red outer outline; no black shadow (removed 2014). Serif capitals with pointed accents; slight arch; the final S has a tail. | royal blue crown and bill, white "T" outlined red | blue and red piping at the sleeve ends; Texas-flag patch on the left sleeve; blue undershirt | grey with blue and red piping | photo (16 Jul 2016, the next day, same series) |

Sources:
- **W6** https://en.wikipedia.org/wiki/Texas_Rangers_(baseball), "2009–2019":
  - "In 2009 ... "TEXAS" in blue letters with red and white trim along with black drop shadows. ... Starting in 2014, the black drop shadows and silver accents were removed. While blue remained a primary color used on all road games ..."
  - W6 puts this sentence under "home uniform". The photos show "TEXAS" on the road grey.
- **Photos:**
  - `tex2016-0716-mazara.jpg` and `tex2016-0716-darvish.jpg` (Commons, Julie Fennell, "Taken on July 16, 2016", at Wrigley). They show:
    - the grey road set, with "TEXAS" blue/white/red;
    - the blue cap with the T;
    - sleeve piping and the flag patch.
  - `tex2016-0802-group.jpg` and `tex2016-0804-beltran.jpg` (Commons, Keith Allison, Camden Yards, Aug 2016): the same grey set, with blue and red pants piping and the blue cap with the white T.
  - `tex2016-cubsrangers9.jpg`, `-10.jpg` and `tex2016-heyward-dp.jpg` (Commons, Dave Herholz, 17 Jul 2016, at Wrigley). On the Sunday the Rangers wore the **royal blue alternate**:
    - "TEXAS" in white with red trim;
    - white numbers with red trim;
    - grey pants, blue caps and blue socks.

Conflicts and unknowns:
- The featured Friday game (15 Jul) has no photo.
- On 16 Jul they wore grey. On 17 Jul they wore blue.
- The grey is the standard set and is used.
- The grey back numbers were not seen. Blue to match the chest is an assumption.
- The socks are hidden by long pants.

---

## MIL Milwaukee Brewers: 2019, 2020

Featured games: Fri 2 Aug 2019 (day) and Sat 25 Jul 2020 (day; 2020 had no crowd).

| Years | Base | Chest | Cap | Trim | Pants | Numbers | Confidence |
|---|---|---|---|---|---|---|---|
| 2000-2019 (covers 2019) | grey | "Brewers" in script, navy with gold trim, rising to the right. A possible tail under "rewers" is not settled. | navy. The 2000 cap logo is a script "M" over barley (logo). Which cap went with the grey in 2019 is not settled. | "Milwaukee" script patch on the left sleeve | grey | navy, gold trim (low-res, 2014) | document + photo (2014); 2019 detail: assumption |
| 2020-2025 (covers 2020) | grey | "MILWAUKEE" in stylized block capitals, navy outlined gold | all navy, with the ball-in-glove logo (the gold-panelled cap went only with the navy alternate until 2022) | sleeve end gold / navy / gold; Wisconsin-map patch on the left sleeve | grey, stripe navy / gold / navy | not seen | photo (2021, same set) |

Sources:
- **W7** https://en.wikipedia.org/wiki/Milwaukee_Brewers, "Uniforms":
  - 2000-2019: "The road uniforms were grey and featured the same script "Brewers" on the front, with a simple patch on the left sleeve bearing a script "Milwaukee"."
  - "In 2016, the Brewers replaced their road navy and home gold alternates with a new navy alternate jersey ... with yellow replacing gold as the trim color, and is paired with a navy cap featuring the "ball-and-glove" logo. From 2017 to 2019, both alternate navy uniforms were used for both home and away games, and each were worn more often than the traditional white and gray tops."
  - 2020: "a grey road uniform with "Milwaukee" and numbers in stylized block letters ... Initially, the gold-paneled navy cap was only used with the navy alternate uniform whereas the other uniforms were paired with the all-navy cap."
- **Photos:**
  - `mil2014-segura.jpg` (Commons, at Atlanta, 22 May 2014) and `mil2014-parra.jpg` (1 Sep 2014). They show the grey "Brewers" script set:
    - navy letters;
    - navy back numbers and name;
    - a chest number.
  - `mil2018-yelich.jpg` (Washington, 31 Aug 2018): grey from the back, "YELICH 22" in navy.
  - `mil2021-0530-adames.jpg` (Commons, Nationals Park, 30 May 2021). It shows:
    - grey, with "MILWAUKEE" in navy block outlined gold;
    - a gold/navy/gold sleeve band;
    - a navy/gold/navy pants stripe;
    - a navy cap with the ball-in-glove.
- **Navy alternate photos, 2017-2019:**
  - `mil2019-0831-game.jpg` and `mil2019-0831-42.jpg`: **at Wrigley, 31 Aug 2019**.
  - `mil2019-0513-cain.jpg`, `mil2019-0513-arcia.jpg`, `mil2019-0514-yelich.jpg` and `mil2019-0514-braun.jpg`: at Philadelphia, May 2019.
  - `mil2018-braun.jpg`: Philadelphia, Jun 2018.
  - `mil2017-santana.jpg`: Pittsburgh, Jul 2017.
  - Every 2019 road photo found shows the navy alternate:
    - "Milwaukee" in white script outlined yellow, with a tail;
    - white numbers outlined yellow on the chest and back;
    - yellow sleeve piping;
    - the ball-in-glove sleeve patch;
    - a navy cap with the ball-in-glove;
    - grey pants.

Conflicts and unknowns:
- For 2019, the standard grey is given below as asked. W7 and three 2019 road games (one at Wrigley that August) say the navy "Milwaukee" alternate was the usual road top. **The navy set is more likely for 2 Aug 2019, but no photo of that game was found.**
- The 2019 grey's cap and exact trim are not seen.
- The 2020 featured game has no photo. The 2021 set is the same design per W7.

---

## BOS Boston Red Sox: 2022, 2025

Featured games: Sun 3 Jul 2022 and Fri 18 Jul 2025, both day.

| Years | Base | Chest | Cap | Trim | Pants | Socks | Numbers | Confidence |
|---|---|---|---|---|---|---|---|---|
| 2014-2025 (covers 2022, 2025) | grey, no piping on the jersey | "BOSTON" in red, navy outline, in the home "RED SOX" ornamental serif; arched; no underline | navy crown and bill, red "B" outlined white | none on the sleeves. Sleeve patches: "hanging Sox" on the left to 2022; the MassMutual patch from 2023; the 2024 "49" heart. Red undershirt. | grey, one red stripe | red | red, navy outline, with the name on the back | photo (2024, 2025) + document |

Sources:
- **W8** https://en.wikipedia.org/wiki/Logos_and_uniforms_of_the_Boston_Red_Sox:
  - "In 2014, the road uniforms again switched to red in the home uniform font."
  - Home: "'RED SOX' in red letters, outlined in blue, arched across the chest."
  - "Since 2003, the team has worn all-red stockings with both their home and away uniform sets".
  - "The "hanging Sox" patch that was placed on the left sleeve of the road uniform since 2014 was relocated ... to make way for the sponsor patch." This is from 2023.
- **Alternates (W8):**
  - "From 2018 to 2023, the Red Sox wore both their red and blue alternates more often". The blue road alternate is "BOSTON" in red outlined white.
  - From 2025: "the red alternates became the team's Friday road uniform (again depending on the opposing home team's choice of uniform color)".
- **Photos:**
  - `bos2024-devers-nym.jpg` (Commons, Citi Field, 4 Sep 2024): the clearest front view. It shows:
    - "BOSTON" red with a navy outline, arched;
    - no jersey piping;
    - one red pants stripe;
    - a navy belt;
    - a navy cap with a red B outlined white.
  - `bos2024-devers-atl.jpg`, `bos2024-rafaela-duran-atl.jpg`, `bos2024-pivetta-atl.jpg` and `bos2024-abreu-atl.jpg` (Atlanta, 8 May 2024). They show:
    - a red name and number, outlined navy, on the back;
    - the MassMutual patch on the left sleeve;
    - a red undershirt and a red pants stripe.
  - `bos2025-anthony.jpg` (Commons, 26 Aug 2025): the same grey set in 2025.

Conflicts and unknowns:
- No 2022 road photo was found. W8 records no change to the grey from 2014 to 2025, so 2022 is held from 2024. Only the sleeve patches differ.
- The 18 Jul 2025 game was a Friday. W8 says the red "RED SOX" alternate was then the Friday road top, depending on the home club. No photo of that game was found, so the grey is used.
- The socks are hidden by long pants in the photos. Red comes from W8.
