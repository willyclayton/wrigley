# Bars and storefronts facing Wrigley Field, 1914-2025

Dated inventory of the bars, restaurants and shops in the buildings that face the ballpark: Clark (Grace to Cornelia), Addison (Seminary to past Sheffield), Sheffield (Grace to Cornelia) and Waveland (Clark to Kenmore). Machine-readable copy: `bars.json` (same entries, same order).

Rules used here:
- `id` is the building id in `public/data/context.json` that contains the business; `null` when the building is gone or not in the file.
- Sign text is copied from the photo named in the same row. `?` marks a letter that cannot be read; `[...]` is a letter hidden by an object. A sign with no photo is never written down.
- Anything no photo or document shows is UNKNOWN.
- `candidatePhotos` in the JSON are Wikimedia Commons files found by title and metadata only. They were **not** viewed (upload.wikimedia.org refused this client with a robot-policy 429), so nothing in this file is read from them.
- Business dates from web text are marked with their source. Where a single listing is the only source the entry is `inferred`.
- Ids came from OSM (`api.openstreetmap.org` map call, 2026-12) mapped into model (u,v) with a similarity transform fitted on six OSM building ways (residual 0.3-1.0 ft).

Also see `clark.md` (Clark frontage by s-position and era), `outfield.md` (Waveland/Sheffield buildings), `gallagher.md` and `facade-new.md` (ballpark-owned bars).

## Photos viewed for this file

| key | file | date | author, licence | source |
|---|---|---|---|---|
| murphy07 | `research/img/p2/outfield/ov_957989232.jpg` | 2007 (Flickr upload year; taken on or before; game board shows a Padres 1:20 game) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/957989232 |
| murphy10 | `research/img/p2/flickr/4515904168.jpg` | 2010 (Flickr upload; opening-week 2010 set) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/4515904168 |
| murphy18 | `research/img/p2/clark/42488111515.jpg` | 2018-07-13 | Ken Lund, CC BY-SA 2.0 | https://www.flickr.com/photos/75683070@N00/42488111515 |
| louie10 | `research/img/p2/flickr/4515947878.jpg` | 2010 (Flickr upload, April set) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/4515947878 |
| sw10 | `research/img/p2/clark/4515963344.jpg` | 2010 (Flickr upload, April set) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/4515963344 |
| sw07 | `research/img/p2/flickr/957941254.jpg` | 2007 (Flickr upload; taken on or before) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/957941254 |
| box08 | `research/img/p2/flickr/36298981171.jpg` | 2008-07-13 (date in title) | David Wilson, CC BY 2.0 | https://www.flickr.com/photos/32693718@N07/36298981171 |
| sw18 | `research/img/p2/clark/42488204465.jpg` | 2018-07-13 | Ken Lund, CC BY-SA 2.0 | https://www.flickr.com/photos/75683070@N00/42488204465 |
| sc21 | `research/img/p2/streetwalls/2021_addison_sheffield_street.jpg` | 2021-06-12 | Joe Passe, CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Wrigley_Field_-_Addison_and_Sheffield_(51484052613).jpg |
| sc16 | `research/img/p2/flickr/23967798635.jpg` | 2016 (Flickr upload; bare trees, so winter 2015-16 or earlier) | artistmac, CC BY-SA 2.0 | https://www.flickr.com/photos/26329029@N06/23967798635 |
| clarkN07 | `research/img/p2/flickr/957966722.jpg` | 2007 (Flickr upload; taken on or before) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/957966722 |
| os07 | `research/img/p2/flickr/957981178.jpg` | 2007 (Flickr upload; taken on or before) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/957981178 |
| cane22 | `research/img/p2/flickr/51816013980.jpg` | 2022 (Flickr upload; trees in leaf; taken on or before) | Warren LeMay (w_lemay), CC BY-SA 2.0 | https://www.flickr.com/photos/59081381@N03/51816013980 |
| cane22b | `research/img/p2/gallagher/51815296556.jpg` | 2022 (Flickr upload) | Warren LeMay (w_lemay), CC BY-SA 2.0 | https://www.flickr.com/photos/59081381@N03/51815296556 |
| cubby10 | `research/img/p2/gallagher/4515957620.jpg` | 2010 (Flickr upload, April set) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/4515957620 |
| cubby16 | `research/img/p2/clark/29521809218.jpg` | 2016 | Ken Lund, CC BY-SA 2.0 | https://www.flickr.com/photos/75683070@N00/29521809218 |
| rockit18 | `research/img/p2/clark/42488124325.jpg` | 2018-07-13 | Ken Lund, CC BY-SA 2.0 | https://www.flickr.com/photos/75683070@N00/42488124325 |
| zach18 | `research/img/p2/clark/42675599654.jpg` | 2018 | Ken Lund, CC BY-SA 2.0 | https://www.flickr.com/photos/75683070@N00/42675599654 |
| mcd09 | `research/img/p2/gallagher/3703236272.jpg` | 2009 | ttarasiuk, CC BY 2.0 | https://www.flickr.com/photos/20026607@N07/3703236272 |
| mcd06 | `research/img/p2/clark/169916610.jpg` | 2006 | wallyg, CC BY-NC-ND 2.0 | https://www.flickr.com/photos/70323761@N00/169916610 |
| bb07 | `research/img/p2/clark/957976020.jpg` | 2007 (Flickr upload) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/957976020 |
| sbux09 | `research/img/p2/gallagher/3163896166.jpg` | c. 2008-12-31 to 2009-01-01 (snow; 2009 Winter Classic banner for New Year's Day) | bourgeoisbee, CC BY-NC 2.0 | https://www.flickr.com/photos/19627189@N06/3163896166 |
| sc10 | `research/img/p2/flickr/5023378415.jpg` | 2010 (Flickr upload; Eagles/Dixie Chicks/Keith Urban concert ad on the platform) | The West End, CC BY-NC-ND 2.0 | https://www.flickr.com/photos/69754957@N00/5023378415 |
| sc12 | `research/img/p2/flickr/7096630231.jpg` | 2012-04 (title: April 2012; image is edge-filtered, colours unreliable) | Ron Cogswell, CC BY 2.0 | https://www.flickr.com/photos/22711505@N05/7096630231 |
| gf10 | `research/img/p2/clark/4515284823.jpg` | 2010 (Flickr upload, April set) | Chicago Man, CC BY-NC 2.0 | https://www.flickr.com/photos/74373690@N00/4515284823 |
| cot15 | `research/img/p2/gallagher/16746931027.jpg` | 2015 (Flickr upload) | rchdj10, CC BY-ND 2.0 | https://www.flickr.com/photos/7173677@N05/16746931027 |

## Sheffield Ave, east side, Waveland to Addison (bleacher side)

### 3653 N Sheffield Ave (3655 in Yelp and the Ron Cogswell 2012 photo title) - context id 31136054, OSM way/31136054
Position: SE corner of Sheffield and Waveland; Waveland face ~119 ft (u 466-585, v 318-329), Sheffield face ~57 ft.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1930s to UNKNOWN | Ernie's Bleachers (documented) | storeys: 1 (1951 aerial: 1-storey building with a dark sloped roof, outfield.md B17) | UNKNOWN | from: Murphy's Bleachers own history page (murphysbleachers.com/history, via web search): 'Ernie's Bleachers' sold hot dogs and beer by the pail after Prohibition; to: Renamed Ray's Bleachers in 1965 (same source) |
| 1965 to 1980 | Ray's Bleachers (documented) | UNKNOWN | UNKNOWN | from: murphysbleachers.com/history (via web search): Ray Meyers renamed it Ray's Bleachers in 1965; Bleacher Bums era 1969; to: Bought by Jim Murphy in 1980 (same source) |
| 1980 to 2025 | Murphy's Bleachers (documented) | storeys: 2007: red-brick 2-storey corner block with a buff-brick 2nd/3rd storey along Waveland; 2018: 3 storeys of buff brick with a corner bay on the 3rd floor over the red-brick corner block; wall: Corner block red brick with a chamfered corner; Waveland wing buff brick; awning: 2007: solid green awning wrapping the corner; blue awnings along Waveland ground floor and 2nd floor; blue awning over the roof deck. 2010: pale green scalloped valance on the corner. 2018: green scalloped awning on the corner, green awning at the 3rd floor W end, green fascia over the Waveland door; windows: 2nd-floor iron balcony on Waveland (2007); red projecting entrance surround with green neon script (2007); wooden picket fence patio with planters along Waveland (2007, 2018) | "MURPHY'S / BLEACHERS (raised letters on a bronze-green relief panel with ballplayers and a baseball medallion)" (wall, bronze-green relief on red brick; 2007)<br>"...ieve (medallion lettering, read as part of 'Believe' only by inference; visible letters 'ieve')" (wall, bronze-green; 2010)<br>"WELCOME CUBS FANS (banner with Cubs logo)" (wall, UNKNOWN beyond white field with Cubs roundel; 2007)<br>"WHO S YOUR PADRE / 1 20 PM / PARTY ROOMS AVAILABLE (changeable-letter marquee with Budweiser and Bud Light logos)" (wall, white board, black letters; 2007)<br>"MURPHY'S / BLEACHERS / Lunch Specials Daily / Party & Event Spaces / [facebook logo] / murphysbleachers.com / 773 281 5356 (vinyl banner, 3rd floor Waveland face)" (wall, white field, blue and green lettering; 2018-07-13)<br>"OPEN / FOR / LUNCH / BAR / TRIVIA / @8 (marquee, Budweiser and Bud Light logos)" (wall, white board, black letters; 2018-07-13)<br>"MURPHY'S BLEACHERS (fascia over the Waveland door)" (fascia, green field, white letters; 2018-07-13)<br>"Blackhawks logo sign on the Sheffield face (no lettering read)" (wall, UNKNOWN; 2010) | from: murphysbleachers.com/history: bought 1980 by ex-CPD officer Jim Murphy (d. 2003); Beth Murphy d. 2023; to: OSM way 31136054 'Murphy's Bleachers' (pub), current; Ken Lund photo 2018-07-13; photos: `ov_957989232.jpg` (2007), `4515904168.jpg` (2010), `42488111515.jpg` (2018-07-13); unviewed Commons: 2008-07-12, 2009-01-01, 2009-01-01, 2009-05-01, 2010-12-04, 2012-04-13, 2016-10-30, 2016-10-31, 2016-10-29, UNKNOWN |
- No photo of the Ernie's frontage found. Sign wording UNKNOWN. research/neighborhood.md: tavern building put up during WWII (assumption carried from neighborhood.md).
- No photo viewed. Storeys, facade and sign wording UNKNOWN (the model's 1-storey-before-1985 rule in outfield.md B17 is an assumption, not evidence).
- Best-documented bar in the area. The year the buff upper storeys and corner bay were added is UNKNOWN; the 1951 aerial shows 1 storey and the 2007 photo already shows the buff upper floors over the red corner block. Grey Lakeview / wrigleyvillechicago.org lamp banners and black lamp posts in 2018. Hot Doug's 'Wrigley Field' (OSM node/6297198431, 1049 W Waveland) maps 90 ft away inside the ballpark, not in Murphy's.

### 3609-11 N Sheffield Ave - context id 210329826, OSM node/9657684102

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Wrigley Rooftops (3609) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/9657684102 'Wrigley Rooftops' (bar); unviewed Commons: 2008-07-12 |
- Rooftop club, not a street bar. Wikipedia 'Wrigley Rooftops' lists 3609 N Sheffield as 'formerly Sports Corner'; this is ambiguous (the Sports Corner bar is at 956 W Addison) and is not used for dating. Street-level storefront UNKNOWN.

### 3617 N Sheffield Ave - context id 210329839, OSM node/9657690140

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Wrigley Rooftops (3617) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/9657690140 |
- Rooftop club; storefront UNKNOWN.

### 3619 N Sheffield Ave - context id 210329869, OSM node/9657626208

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Wrigley Rooftops (3619) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/9657626208 |
- Rooftop club; storefront UNKNOWN.

## Sheffield Ave, south of Addison

### 3551 N Sheffield Ave - context id 210329803
Position: east side of Sheffield, first building south of the SE corner block; u 400-523.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2008 | Hi-Tops (derived) | storeys: 2; wall: red brick former warehouse (chibarproject text, not a photo) | UNKNOWN | from: chibarproject / DNAinfo 2016-03-22 ('new Wrigleyville Starbucks open old Hi-Tops / Harry Caray's location'); to: Replaced by Harry Caray's Tavern about June 2008 |
| 2008-06 to 2010-11 | Harry Caray's Tavern (derived) | UNKNOWN | UNKNOWN | from: web search summaries (chibarproject, DNAinfo); to: same; unviewed Commons: 2010-11-20 |
| 2010-11 to 2014 | Club 162 / Benchwarmers / O'Malley's Liquor Kitchen (inferred) | UNKNOWN | UNKNOWN | from: web search summaries: sequence after Harry Caray's; O'Malley's Liquor Kitchen 2012-14; to: same |
| 2016-03 to UNKNOWN | Starbucks (ground floor) (documented) | UNKNOWN | UNKNOWN | from: DNAinfo 2016-03-22: new Starbucks open in the old Hi-Tops / Harry Caray's location; to: OSM 2025 has no Starbucks here (it lists one at 1027 W Addison) |
- Opening year UNKNOWN. No photo viewed.
- Commons 'Check out the Harry Caray signs...' (2010-11-20) is the candidate photo; not viewed. Sign wording UNKNOWN.
- Exact years for Club 162 and Benchwarmers UNKNOWN.
- Whether this Starbucks is the one now listed at 1027 W Addison (i.e. it moved) is UNKNOWN.

### 3554 N Sheffield Ave (SW corner of Addison and Sheffield) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1980 to 2016-03-31 | 7-Eleven (old) (documented) | UNKNOWN | UNKNOWN | from: Bleed Cubbie Blue 2017: corner building built in 1980; to: closed 31 Mar 2016 for the Addison & Clark development (news via web search) |
- Building demolished 2016; the site is now part of / beside Addison & Clark [445947686] (which polygon is UNKNOWN). 1951 aerial (neighborhood.md): a filling station on this corner. No storefront photo viewed.

### 3514 N Sheffield Ave - context id 210329648, OSM way/210329648

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Wrigley Hostel (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM way/210329648 |
- Not a bar; listed for completeness.

## Addison St, north side, Sheffield to the L

### 956 W Addison St (NE corner of Addison and Sheffield) - context id 210331426, OSM node/14026986239
Position: NE corner of Addison and Sheffield.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1976 to 2025 | Sports Corner (documented) | storeys: 3 + roof deck (Enjoy Illinois listing: three floors, outdoor roof deck); photos 2016 and 2021 show 3 storeys; wall: buff/cream banded brick (cream cast-stone look), rounded corner; awning: navy awnings with white 'SPORTS CORNER' lettering on the ground floor; windows: recessed balconies with black rails on 2nd and 3rd floors; Blackhawks and Cubs banners hung on the 2nd-floor rails (2016) | "SPOR[TS CORNER] (vertical blade; lower letters hidden by a lamp post; cap lettering illegible)" (blade, UNKNOWN (photo is colour-filtered); 2012-04)<br>"SPORTS CORNER (tall vertical blade at the corner, letters stacked, on both faces)" (blade, navy field, cream/gold letters, bronze edge; 2016)<br>"?? WRIGLEYVILLE? (cream cap on top of the blade sign; first word illegible)" (blade, cream field, dark letters; 2021-06-12)<br>"SPORTS CORNER (awning)" (awning, navy, white letters; 2021-06-12) | from: OpenTable listing 'since 1976'; to: OSM node/14026986239; photo 2021-06-12; photos: `5023378415.jpg` (2010), `7096630231.jpg` (2012-04), `23967798635.jpg` (2016), `2021_addison_sheffield_street.jpg` (2021-06-12); unviewed Commons: 2016-10-30, 2016-10-30, 2017-06-08, 2024-09-28 |
- Chicago Magazine (undated, via search): reopened after a 'ground-up overhaul', the new space triple the old. The 2010 platform photo (5023378415) already shows the same cream banded building, so the rebuild is before mid-2010; exact year UNKNOWN. Model (Dec 2026, batch 2E): the older corner box ends in 2009. The pre-rebuild building is UNKNOWN. A Fifth Third Bank 'ATM' pylon stood in front on Addison in 2016 (sc16).

### 950 W Addison St - context id 210331425, OSM node/6322972542
- Model (Dec 2026, batch 2E): 3 storeys, steep gable toward Addison; the face is the atlas 'brown' (no sandstone texture), held for all years.
Position: east of Sports Corner.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | The Dugout Bar (derived) | storeys: 3; wall: brown sandstone, front gable with steep roof (2016 photo) | "...CCI / ...RIA (red channel letters on the ground floor, two lines, left part hidden; a prior tenant, probably a pizzeria, name UNKNOWN)" (fascia, red letters; 2016) | from: UNKNOWN; to: OSM node/6322972542; photos: `23967798635.jpg` (2016) |
- The 2016 photo predates or omits the Dugout; its opening year is UNKNOWN.

## Addison St, south side, Sheffield to the L

### 959 W Addison St - context id 210331420, OSM node/9969724833
Position: SE corner of Addison and Sheffield, west end of the 1-storey row.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1990 to 2025 | Wrigleyville Sports (derived) | storeys: 1; awning: dark barrel awning (2012) | "Wrigleyville Spo[rts] (awning; rest out of frame)" (awning, UNKNOWN (photo is colour-filtered); white letters on dark; 2012-04) | from: web search: founded 1990 by the Carlstrom family; to: OSM node/9969724833; photos: `7096630231.jpg` (2012-04); unviewed Commons: 2016-10-22 |
- Commons 2016-10-22 photo of a Tony Passero Cubs mural outside the store is a candidate; not viewed. A 'Wrigleyville Sports' sign was also on 3700 N Clark in 2018 (clark.md).

### 951 W Addison St - context id 210331420, OSM node/9969724832

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Subway (derived) | storeys: 1 | UNKNOWN | from: UNKNOWN; to: OSM |

### 947 W Addison St - context id 210331420, OSM node/9969724831

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Dunkin' / Uncle John's BBQ (derived) | storeys: 1 | UNKNOWN | from: UNKNOWN; to: OSM node/9969724831, node/14465669124 (same address) |

## Addison St, south side, Clark to Sheffield (Addison & Clark block)

### 1023 W Addison St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| c.1995 to 2016-01 | Starbucks (old) (documented) | storeys: 3 (building behind the sign); wall: dark brown brick with an angled bay window and stone trim; windows: Chicago Bulls neon logo in a 2nd-floor window (2009) | "STARBUCKS / COFFEE (round logo with the siren, on a curved black bracket on a pole)" (blade, green ring, white letters, black-and-white siren; c. 2008-12-31 to 2009-01-01)<br>"2009 Winter Classic / WRIGLEY FIELD / RED WINGS / -VS- / BLACKHAWKS / NEW YEAR'S DAY / 12PM CT (NBC peacock; banner on the side wall)" (wall, grey photo field, blue letters; c. 2008-12-31 to 2009-01-01)<br>"Parking (arrow pointing left)" (wall, white board, black letters; c. 2008-12-31 to 2009-01-01) | from: news via search: 21 years at 1023 W Addison; to: closed Dec 2015 or end of Jan 2016 for Addison & Clark; photos: `3163896166.jpg` (c. 2008-12-31 to 2009-01-01); unviewed Commons: 2012-04-13 |
- Building demolished 2016. The 2009 photo shows the Starbucks sign in front of this building; that it is the 1023 W Addison store is probable (no address visible). Candidate 'The Starbucks Across from Wrigley Field' 2012-04-13 (Ron Cogswell) not viewed.

### S side of Addison east of 1031-35 (address UNKNOWN) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2008 to <=2016 | Box Office tickets (ticket broker) (derived) | storeys: 2; wall: dark red brick, glass-block ground floor | "BOX OFFICE / TICKETS / BUY / SELL / 773 404 9999 (lightbox)" (wall, red, white and blue; 2008-07-13)<br>"BOX OFFICE / tickets ... (773) 40.. (blue panel, partly hidden)" (wall, blue field, white letters; 2008-07-13)<br>"FIRST PLACE FEVER ... EFFEN IS A FIVE-... (rooftop billboard, CBS plate)" (roof, white board; 2008-07-13)<br>"Jim Beam bottle (vertical rooftop board, no other words read)" (roof, UNKNOWN; 2008-07-13)<br>"BUBBA burger / Official Burger of the ... [Cubs logo] (banner on chain-link of a 2-storey building beyond)" (wall, UNKNOWN; 2008-07-13) | from: photo 2008-07-13; to: row demolished 2016; photos: `36298981171.jpg` (2008-07-13) |
- Same phone number as the 2018 'BOX OFFICE' ticket building on Clark (see Clark east side); whether the business moved is UNKNOWN.

### 1027 W Addison St - context id 445947686, OSM node/9969716316

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2016-04 or later to 2025 | 7-Eleven (Addison & Clark) (derived) | UNKNOWN | UNKNOWN | from: moved here when 3554 N Sheffield closed 31 Mar 2016 (news); building opened 2018-19; to: OSM node/9969716316 |
| UNKNOWN to 2025 | Starbucks (Addison & Clark) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/9969724822 |
| UNKNOWN to 2025 | Chipotle (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/9969724817 |
| UNKNOWN to 2025 | Do-Rite Donuts & Chicken (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/6284585245 |
| UNKNOWN to 2025 | Baseballism (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/5834753193 |
- Frozen Confines (Jan 2025) Commons set shows it; not fetched. Storefront UNKNOWN.
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.

### W Addison St (no number in OSM) - context id 445947686, OSM node/14026986237

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Panda Express (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/14026986237 |
| UNKNOWN to 2025 | Rally House (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/14026986238 |
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.
- Ground-floor tenant of Addison & Clark; storefront UNKNOWN.

### 1025 W Addison St (2nd floor) - context id 445947686

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2019 to UNKNOWN | Lucky Strike (derived) | UNKNOWN | UNKNOWN | from: liquor licence 2019 (web search); to: CBS: permanently closed (date UNKNOWN) |
- Whole 2nd floor. No photo.

### 1031-35 W Addison St - context id 210328599, OSM node/9652747537

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | 1031-35 W Addison (tenant UNKNOWN) (derived) | wall: buff brick, arched upper windows; rooftop billboard frame (2018) | UNKNOWN | from: UNKNOWN; to: OSM lists an office (Drupe Designs); photos: `42488204465.jpg` (2018-07-13) |
- Survived the 2016 demolition. Ground-floor business UNKNOWN.

## Addison St, south side, west of Clark

### 1059 W Addison St (SW corner of Clark and Addison) - context id 210328542, OSM way/210328542
Position: SW corner; 63 ft on Clark (s -31..-94) plus the Addison front.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1953 to 2025 | Cubs Tap / Cubs Pub / Cubs Grill / Cubby Bear Lounge / The Cubby Bear (documented) | storeys: 2 (~30 ft to coping); wall: buff brick (#c4a069 in clark.md), green sheet-metal coping, chamfered corner entrance; awning: UNKNOWN on the corner building; a green awning on the 3-storey building to the south (2010, 2016); windows: dark sign band between floors; 2nd-floor windows in groups; neon in shop windows | "THE / CUBBY BEAR / CHICAGO / EST. 19?? (diamond logo, one on each face)" (wall, green diamond with white border and yellow base corners; blue ribbon with red edges, white letters; 2016)<br>"PRIVATE PARTY ROOMS / 773-327-1662 (small white panel under each diamond; digits low-resolution)" (wall, white panel, black and red letters; 2010)<br>"...ME IN THE MORNING... ...WELCOME TO THE WORLD [F]AMOUS CUBBY BEAR !!!... (LED scroller in the sign band; text scrolls)" (fascia, orange LED on black band; 2010)<br>"GUS G LOUKAS (stone tablet, Clark face)" (wall, pale stone, dark letters; 2010)<br>"SOPHIA LOUKAS (stone tablet, Addison face)" (wall, pale stone, dark letters; 2010)<br>"WE HAVE REFRESHMENT DOWN COLD. (Coors Light billboard with can and mountains)" (roof, white/blue sky photo, black letters; silver can; 2010)<br>"M?MOUTDOOR (operator plate under the billboard, faint)" (roof, black plate, white letters; 2010)<br>"Behind the Mac (black-and-white Apple billboard)" (roof, black and white; 2016)<br>"M[...]OUTDOOR (operator plate, middle hidden by a lamp)" (roof, black plate, white letters; 2016) | from: Wikipedia 'The Cubby Bear' (established 1953, name sequence); to: OSM way/210328542; Commons photo 2022 (unviewed); photos: `4515957620.jpg` (2010), `29521809218.jpg` (2016); unviewed Commons: 2004-01-31, 2011-08-07, 2022-06-17, 2009-09-29, 2009-08-16, 2016-10-29 |
- Both photos re-read for this file (crops). Two different stone tablets: 'GUS G LOUKAS' on the Clark face and 'SOPHIA LOUKAS' on the Addison face (clark.md gives only 'GUS G. LOUKAS' on both; chibarproject text mentions 'Sophia Loukas'). Ground floor: dark storefront frames, beer neon in the windows, gooseneck lamps along the sign band, maroon door near the corner (2016). The roof carries a steel billboard frame in 2010 and 2016. Signs before 2010 UNKNOWN.

### 1111 W Addison St (old building) - context id 32934855, OSM node/9969724824

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2018-11 | Taco Bell (old) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: closure announced Aug 2017; closed around Halloween 2018; demolition Dec 2018 (Patch) |
| 2019 or later to 2025 | Culver's (derived) | storeys: 4 (building) | UNKNOWN | from: building replaced the old Taco Bell after Dec 2018; to: OSM node/11661789177 |
- Old 1-storey restaurant; storefront UNKNOWN. Replaced by the 4-storey building [32934855].
- Storefront UNKNOWN.

### 1109 W Addison St - context id 32934855, OSM node/9969724824

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2019 or later to 2025 | Taco Bell Cantina (derived) | storeys: 4 (building) | UNKNOWN | from: building replaced the old Taco Bell after Dec 2018; to: OSM node/9969724824 |
- Storefront UNKNOWN.

### 1103 W Addison St - context id 32934855, OSM node/9969724825

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2019 or later to 2025 | Chase (derived) | storeys: 4 (building) | UNKNOWN | from: building replaced the old Taco Bell after Dec 2018; to: OSM node/9969724825 |
- Storefront UNKNOWN.

### 1115 W Addison St - context id 32934855, OSM node/11966801784

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2019 or later to 2025 | Movement Wrigleyville (derived) | storeys: 4 (building) | UNKNOWN | from: building replaced the old Taco Bell after Dec 2018; to: OSM node/11966801784 |
- Storefront UNKNOWN.

### UNKNOWN number W Addison St - context id 32934855, OSM node/12288520202

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2019 or later to 2025 | Crumbl Cookies (derived) | storeys: 4 (building) | UNKNOWN | from: building replaced the old Taco Bell after Dec 2018; to: OSM node/12288520202 |
- Storefront UNKNOWN.

### 1065 W Addison St - context id 210328663

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2010 to 2016+ | Cubby Bear annex (3-storey building west of the corner) (derived) | storeys: 3 in both photos (context.json/OSM says 2); wall: dark brown brick, stepped/rounded parapet, row of round medallions in the top band; awning: dark green awning over the door | "CUBBY BEAR / ??? ???? (diamond logo on a projecting box sign, white changeable-letter board below, blank in 2010)" (blade, yellow diamond, red ribbon; green frame; 2010)<br>"CUBBY BEAR diamond / ?OOK YOUR / ????? ? PARTY / 773 327???? (same projecting sign, board filled in)" (blade, white board, black letters; green frame; 2016) | from: photo 2010; to: photo 2016; photos: `4515957620.jpg` (2010), `29521809218.jpg` (2016) |
- Correction to clark.md W9: in both photos (taken from the NE corner looking SW) this building is to the RIGHT of the Cubby Bear corner, i.e. on Addison west of it, matching context building 210328663, not on Clark south of it. The buildings directly south of the Cubby Bear on Clark are 'Vines on Clark' and the Old Style building (see Clark west side).

## Addison St, north side (ballpark)

### Addison/Sheffield corner of the ballpark - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2009 | Friendly Confines Cafe (derived) | UNKNOWN | UNKNOWN | from: era-1988-2025.md; to: renamed 2009 |
| 2009 to c.2017 | Captain Morgan Club (derived) | awning: green scalloped awnings with a white emblem (2016) | UNKNOWN | from: era-1988-2025.md; to: became DraftKings Sports Zone, demolished 2018; photos: `23967798635.jpg` (2016) |
- Part of the ballpark; see research/catalog/facade-new.md.
- Emblem not legible at this resolution. See facade-new.md.

### Addison/Sheffield corner of the ballpark - context id 1265638381, OSM way/1265638381

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2023-06-27 to 2025 | DraftKings Sportsbook at Wrigley Field (documented) | UNKNOWN | UNKNOWN | from: opening reported 27 Jun 2023; to: OSM way/1265638381 |
- Covered in facade-new.md.

## Clark St, west side, Addison to Waveland

### 3620 N Clark St (old McDonald's) - context id None
Position: NW corner of Clark and Addison, set back behind its lot; site now inside Hotel Zachary [424621447].

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1980 to 2016-03-01 | McDonald's (old, freestanding) (documented) | storeys: 1; wall: white piers with red bands, white/yellow trim; awning: red-and-white striped awnings; red mansard roof; windows: drive-thru and parking lot | "McDonald's golden arches pole sign" (roof, red and yellow; 2006)<br>"DRIVE-THRU" (wall, UNKNOWN; 2007)<br>"TRY NEW SNACK WRAP" (window, UNKNOWN; 2007) | from: Bleed Cubbie Blue 2017: built 1980; to: closed 1 Mar 2016; razed from 21 Mar 2016 (news); photos: `169916610.jpg` (2006), `957966722.jpg` (2007), `3703236272.jpg` (2009) |
- Fabric per clark.md #12 (3703236272, 2009). A McDonald's coffee billboard and a red Bank of America sign are also in the 2007 view. The model has no own footprint for this building in context.json.

### 3600 block N Clark St (beside the old McDonald's) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2016-02 | Cubs Store (old) and cottage former gas station (souvenirs) (derived) | UNKNOWN | UNKNOWN | from: clark.md W7; to: Cubs Store razed Feb 2016 (news via clark.md); photos: `16746931027.jpg` (2015) |
- English-cottage former gas station used as a souvenir shop (16746931027, 2015). Sign wording not recorded here; see gallagher.md.

### 3610 N Clark St (Hotel Zachary) - context id 424621447, OSM node/5834769443
Position: Addison corner of Hotel Zachary.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2018 to 2025 | McDonald's (Hotel Zachary) (documented) | storeys: 2-storey base of a 6-storey hotel; wall: red-orange brick base, black storefronts | "McDonald's (fascia at the Addison corner)" (fascia, white on black; 2018) | from: Hotel Zachary opened 28 Mar 2018; sign in 2018 photo; to: OSM node/5834769443; photos: `42675599654.jpg` (2018) |

### 3620 N Clark St - context id 424621447, OSM node/9969724830

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2018 to 2025 | Wintrust Bank (documented) | UNKNOWN | "WINTRUST BANK" (fascia, white on black; 2018) | from: 2018 photo; to: OSM; photos: `42675599654.jpg` (2018) |

### 3600 N Clark St - context id 424621447, OSM node/6221650880

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Swift Tavern (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/6221650880 |
- No photo or date found.

### 3630 N Clark St - context id 424621447, OSM node/6305246040

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2018 to 2025 | The Bar at Hotel Zachary (derived) | UNKNOWN | UNKNOWN | from: hotel opening Apr 2018 (Marriott release); to: OSM |

### 3632 N Clark St - context id 424621447, OSM node/5834769442

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2018 to 2025 | Mordecai (documented) | UNKNOWN | UNKNOWN | from: Marriott Apr 2018 release: bi-level bar off the lobby; to: OSM |

### 3636 N Clark St - context id 424621447, OSM node/5834769444

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2018 to 2025 | Smoke Daddy BBQ (derived) | UNKNOWN | UNKNOWN | from: Marriott Apr 2018 release names it 'just outside the hotel doors'; to: OSM |

### 3640 N Clark St - context id 424621447, OSM node/5834769445

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2018 to 2025 | Big Star (derived) | UNKNOWN | UNKNOWN | from: Bisnow 2018 (One Off Hospitality in the hotel); to: OSM |

### 3650 N Clark St - context id 1019650755, OSM node/10926445002
Position: set back 48 ft.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Clark Street Sports (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2020 per the model); to: OSM |

### 3658 N Clark St - context id 158622318, OSM node/6301035834
- Model (Dec 2026, batch 2E): LOOK shop, face buff (2007), held for all years. The Clark front is only the 23-ft face at n≈277-297.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Rizzo's Bar & Inn (derived) | storeys: 4; wall: buff brick (2007); windows: large painted/billboard north side wall in 2007 | "Woo isn't you. (side-wall billboard on the north wall, white field, yellow sports car; second line illegible)" (wall, white, grey letters, yellow car; 2007) | from: owners claim the family business dates from 1946 (not this site necessarily); to: OSM node/6301035834; photos: `957966722.jpg` (2007) |
- Earlier tenants of 3658 UNKNOWN.

### 3660 N Clark St - context id 158622308

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Campeche Cantina (inferred) | UNKNOWN | UNKNOWN | from: clark.md / chibarproject; to: before Brother Joey's |
| UNKNOWN to 2004 | Brother Joey's (derived) | UNKNOWN | UNKNOWN | from: clark.md / chibarproject; to: Casey Moran's opened June 2004 |
| 2004-06 to 2022 | Casey Moran's (documented) | UNKNOWN | UNKNOWN | from: chibarproject: opened June 2004; to: Lost Never Found opened in the space 27 Oct 2022; unviewed Commons: 2015-09-28 |
| 2022-10-27 to UNKNOWN | Lost Never Found (derived) | UNKNOWN | UNKNOWN | from: grand opening 27 Oct 2022 (web search); to: replaced by Kincade's Wrigley by 2025 |
| UNKNOWN to 2025 | Kincade's Wrigley (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/14465669165 |
- Storefront UNKNOWN; no photo viewed.
- Storefront UNKNOWN; no photo viewed.
- Commons 'Morans bar where Cardinal fans go...' (2015-09-28) is the candidate photo; not viewed. Storefront UNKNOWN; no photo viewed.
- Storefront UNKNOWN; no photo viewed.
- Storefront UNKNOWN; no photo viewed.

### 3662 N Clark St (probable) - context id 158622322

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2007 to UNKNOWN | Quizno's (inferred) | storeys: 3 | "Quizno's / SUBS (projecting sign)" (blade, Quizno's white on blue; SUBS white on red; 2007) | from: photo 2007; to: UNKNOWN; photos: `957966722.jpg` (2007) |
- The blade hangs on a building just north of the 4-storey 3658; 3660 was Casey Moran's from 2004, so 3662 is the likely address. Later tenants of 3662 UNKNOWN.

### 3664 N Clark St (SW corner of Clark and Waveland) - context id 158622286, OSM way/158622286
Position: SW corner of Clark and Waveland, 20 ft on Clark.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1954 to 2025 | Bernie's Tavern / Bernie's Tap & Grill (derived) | storeys: 2 (OSM/context); windows: sidewalk patio and beer garden (listing text) | UNKNOWN | from: listings: 'family owned since 1954'; to: OSM way/158622286; unviewed Commons: 2016-10-29 |
- Renamed from Bernie's Tavern to Bernie's Tap & Grill with a remodelled facade; date UNKNOWN. No photo viewed; candidate Commons 'Cubs_004' (2016-10-29).

## Clark St, west side, Waveland to Grace

### 3700 N Clark St (NW corner of Clark and Waveland) - context id 210329969

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2009 to <=2021 | rockit (Rockit Wrigley / Rockit Burger Bar) (documented) | storeys: 2 + corner tower; wall: cream/buff brick, square corner tower with pyramid roof, arched upper windows, corbelled cornice; awning: red awning | "rockit BURGER BAR" (fascia, UNKNOWN; 2018-07-13)<br>"3700 N. CLARK (awning valance)" (awning, red, white letters; 2018-07-13)<br>"Wrigleyville Sports" (wall, UNKNOWN; 2018-07-13) | from: web search: established 2009 as Rockit Wrigley; to: licence suspended Apr 2015 (rodents); Raising Cane's due 9 Mar 2021 (Block Club); photos: `42488124325.jpg` (2018-07-13) |
| 2021-03 to 2025 | Raising Cane's (documented) | storeys: 2 + corner tower with pyramid roof; wall: cream/buff brick, corbelled cornice, arched windows; awning: red awnings on both faces | "Cane's / ONE LOVE (awnings, Clark and Waveland faces)" (awning, red, white letters; 2022)<br>"3700 N. Clark St. (awning valance)" (awning, red, white letters; 2022)<br>"Cane's (oval projecting sign; small second line illegible)" (blade, red oval, white script; 2022) | from: Block Club: due to open 9 Mar 2021; to: OSM node/1720016522; photos: `51816013980.jpg` (2022), `51815296556.jpg` (2022); unviewed Commons: 2021-11-05, 2021-11-05 |
- Sign text from clark.md W1. Pre-2009 tenants UNKNOWN.

### 3710 N Clark St - context id 210330011, OSM node/4726187690

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1990 to 2025 | Yak-Zies (derived) | awning: dark navy canopy with a round logo on its face | "YA???IE? (cream letters on the awning; middle hidden by a pole)" (awning, navy, cream letters; 2022) | from: chibarproject via search: since 1990; to: OSM node/4726187690; photo 2022; photos: `51816013980.jpg` (2022) |
- Read in the far distance at low resolution. A yellow board above reads '...PE...' (illegible).

### 3714 N Clark St - context id 210330026

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Trace (inferred) | storeys: 3 (photo, probable match); wall: dark red brick (2022, probable); awning: navy awnings with lavender oval logos (illegible) (2022, probable) | UNKNOWN | from: Time Out listing gives 3714; to: UNKNOWN; photos: `51816013980.jpg` (2022) |
- Which of 3714/3718 carries the oval-logo awnings in 2022 is not certain.

### 3716-20 N Clark St - context id 210330038, OSM node/9760024285

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Raw Bar (inferred) | UNKNOWN | "R?? (script on a navy awning; read as the start of a word only)" (awning, navy, white script; 2022) | from: 1920s bar room; revamp reopened Feb 2016 (web search); to: Time Out lists it CLOSED (date UNKNOWN); OSM still lists; photos: `51816013980.jpg` (2022) |

### 3728-30 N Clark St - context id 150640081, OSM way/150640081

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1979 to 2025 | Metro / Smart Bar (Stages Music Hall 1979-82; Cabaret Metro 1982-92) (documented) | UNKNOWN | UNKNOWN | from: Wikipedia 'Metro Chicago': building 1927 (Swedish lodge, Northside Auditorium); Stages 1979-82; Cabaret Metro 1982; to: OSM way/150640081, node/368069209, node/6298884587 |
- Smart Bar opened July 1982 on the 4th floor, later moved to the basement. Marquee wording not photographed in this pass.

### 3740 N Clark St - context id None, OSM node/370884874

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1977 to 2025 | Grand Slam Tavern / Gingerman Tavern / GMan (derived) | UNKNOWN | UNKNOWN | from: chibarproject/clark.md: Gingerman since 1977 (formerly Grand Slam Tavern); to: OSM node/370884874 'The Ginger Man Tavern' |
- Bought by Joe Shanahan Sept 2012, renamed GMan. Building OSM way 210330168 is not in context.json.

## Clark St, east side, Waveland to Grace

### 3737 N Clark St - context id 210330144, OSM way/210330144

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1992 to 2025 | Wrigleyville Dogs (inferred) | UNKNOWN | UNKNOWN | from: single web source: since 1992; to: OSM way/210330144 |

### 3707-11 N Clark St - context id 210329998, OSM node/14141280901

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Marquee Sports Network studio (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM |
- Not a bar.

### 3721 N Clark St - context id 210330063

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | 3721 (tenant UNKNOWN) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |

### 3727 N Clark St - context id 210330095

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | 3727 (tenant UNKNOWN) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |

### 3729-33 N Clark St - context id 210330113

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | 3729-33 (tenant UNKNOWN) (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |

## Clark St, east side, Addison to Waveland (Gallagher Way)

### 3647 N Clark St - context id 445947684, OSM node/5834769449

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2017-06-27 to 2025 | Brickhouse Tavern / Budweiser Brickhouse Tavern (documented) | UNKNOWN | UNKNOWN | from: opening reported 27 Jun 2017; to: OSM node/5834769449 |
- No photo viewed in this pass.

### 3637 N Clark St - context id 445947684, OSM node/6421453605

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Cubs Team Store (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2017); to: OSM node/6421453605 |
- Storefront UNKNOWN.

### 3657 N Clark St - context id 445947684, OSM node/5834769448

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Jeni's Splendid Ice Creams (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2017); to: OSM node/5834769448 |
- Storefront UNKNOWN.

### UNKNOWN number - context id 445947684, OSM node/13905388538

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Hattie B's Hot Chicken (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2017); to: OSM node/13905388538 |
- Storefront UNKNOWN.

### 1101 W Waveland Ave - context id 445947684, OSM node/5834769447

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Lucky Dorr (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2017); to: OSM node/5834769447 |
- Storefront UNKNOWN.

### 1119 W Waveland Ave - context id 445947684, OSM node/12140809310

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Small Cheval (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building 2017); to: OSM node/12140809310 |
- Storefront UNKNOWN.

## Clark St, west side, Addison to Cornelia

### 3554 N Clark St (listed address; first building south of the Cubby Bear) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2010 to UNKNOWN | Vines on Clark (derived) | storeys: 2; wall: cream cast-stone front with a dentil cornice; grey upper storey | "V???s on Clark (dark script with a vine tendril; small 'on Clark'; middle letters low-resolution)" (fascia, dark letters on cream stone; 2010) | from: photo 2010; to: UNKNOWN; photos: `4515957620.jpg` (2010) |
- Not in context.json (2025 aerial shows lawn here per clark.md). Closing year UNKNOWN.

### about 3550 N Clark St (s -140..-194) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2010 to UNKNOWN | Old Style building (business UNKNOWN) (inferred) | storeys: 2; wall: dark-painted brick with a red-brick sign band; windows: fenced patio with flowering pear trees; beer-bottle mural panel | "Old Style [cans] / Authentically WRIGLEY / [Old Style roundel] (painted band)" (fascia, red band, white script; 2010) | from: photo 2010; to: UNKNOWN; photos: `4515963344.jpg` (2010), `4515957620.jpg` (2010) |
- South of Vines on Clark in 4515957620. Whether the patio belongs to Vines is UNKNOWN. Not in context.json.

### 3540 N Clark St - context id 210329767, OSM way/210329767
- Model (Dec 2026, batch 2E): LOOK shop, face buff (tan brick 2010), held for all years.
Position: s -194..-267, 74 ft.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1984 to 2025 | Sluggers World Class Sports Bar (derived) | storeys: 2; wall: tan brick; awning: green awnings; windows: red-white-blue pennant bunting along the parapet (2010) | "green vertical blade sign (letters not legible); red vertical banners" (blade, green; red; 2010) | from: web search: since 1984-85; to: OSM way/210329767; photos: `4515963344.jpg` (2010) |
- Batting cages upstairs. Earlier tenants UNKNOWN.

### 3524 N Clark St - context id 210329700

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2000 to UNKNOWN | John Barleycorn Wrigleyville (derived) | UNKNOWN | UNKNOWN | from: clark.md W12; to: closing year UNKNOWN |

### 3518 N Clark St - context id 210329669, OSM way/210329669

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Moe's Cantina Wrigleyville (derived) | storeys: 1 | UNKNOWN | from: UNKNOWN; to: OSM; Commons photos 2021 and 2023 (unviewed); unviewed Commons: 2021-04-22, 2021-04-22, 2023-05-26 |

### 3516 N Clark St - context id 210329663

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 2004 to 2025 | Merkle's Bar & Grill (inferred) | storeys: 3 (building) | UNKNOWN | from: one promotional listing: opened 2004; to: Time Out / OpenTable listings |
- Named for Fred Merkle. No photo.

### 3506 N Clark St - context id 310616049, OSM node/5252276977

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Old Crow Smokehouse (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM node/5252276977 |
- Opening year UNKNOWN; no photo.

### 3500 N Clark St (NW corner of Cornelia) - context id 1002191522, OSM way/1002191522

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Chick-fil-A (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: OSM |

## Clark St, east side, Addison to Cornelia

### 3555 N Clark St (SE corner of Clark and Addison) - context id 210329811, OSM way/210329811
Position: s -61..-111, 50 ft on Clark.

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| c.1978 to 2025 | Sports World (Cub World) (documented) | storeys: 2 (~24 ft); wall: brown split-face concrete block, windowless upper wall; awning: 2007/2010: blue awnings on Clark and Addison; 2018: navy awning; windows: rooftop billboard on a pipe frame (top ~60 ft) | "www.CUBWORLD.com" (awning, blue, white letters; 2007)<br>"SPORT[S WORLD] (letters after SPORT hidden)" (awning, blue, white letters; 2007)<br>"SOUVENIRS & GIFT SHOP" (awning, white strip, blue letters; 2010)<br>"[SHIR]TS ... JERSEYS" (awning, white strip, blue letters; 2007)<br>"OLD No 7 BRAND / DRINKING RESPONSIBLY IS A BLACK AND WHITE ISSUE. (Jack Daniel's board, CBS plate)" (roof, black board, white letters; 2007)<br>"GO! CUBS GO!" (window, UNKNOWN; 2007)<br>"FAN APPAREL / SOUVENIRS / SPORTS WORLD (logo) / SHIRTS HATS / JERSEYS" (awning, navy; white letters, red swoosh in logo; 2018-07-13)<br>"3555 N Clark (valance)" (awning, navy, white; 2018-07-13)<br>"Go Cubs (xfinity board, hand with remote)" (roof, black board on rust pipe frame; 2018-07-13)<br>"SHOP / 24/7 / @ / SPORTS / WORLD / CHICAGO.COM / WRIGLEY / FIELD / APPAREL / & / GIFTS / [W logo] / FLAGS / & / GEAR (vertical banner)" (wall, navy, white letters; 2016) | from: Medill 2018: about 40 years (another account says 30); to: OSM way/210329811; photo 2018; photos: `957941254.jpg` (2007), `4515963344.jpg` (2010), `29521809218.jpg` (2016), `42488204465.jpg` (2018-07-13); unviewed Commons: 2007-04, 2011-08-07, 2024-09-28, 2024-09-28 |
- Co-owner Steve Shaevitz. 1914-c.1951 the corner held a 2-storey brick store with a 'Coca-Cola' blade (clark.md E1).

### about 3549 N Clark St (s -111..-135) - context id 445947685

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Tickets trailer / mural building (derived) | storeys: 1-1.5; wall: 2010 tan brick; 2018 brown brick | "CUB[S] TICK[ETS] (yellow trailer in front)" (wall, yellow, blue letters; 2010)<br>"FREEDOM (vinyl mural with a Cubs player, xfinity)" (wall, UNKNOWN; 2018-07-13) | from: UNKNOWN; to: UNKNOWN; photos: `4515947878.jpg` (2010), `42488204465.jpg` (2018-07-13) |

### about 3545 N Clark St (south of the ticket building; address UNKNOWN) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to <=2016 | Bar Louie (documented) | storeys: 2; wall: black square-tile grid front; awning: dark awning under a dark sign band | "Bar Louie (round projecting disc)" (blade, black, white script; 2010)<br>"Bar Louie / WE DELIVER / 773-296-2500" (wall, white panel; 2010)<br>"Bar Louie (sign band)" (fascia, dark, light letters; 2010)<br>"MAY 7 (rooftop billboard, rest dark)" (roof, dark board; 2010)<br>"CUBS / TICKETS / HERE (with down arrows)" (wall, blue, white letters; 2010) | from: photo 2010; to: row demolished Jun-Aug 2016; already closed before the 2016 closures (news); photos: `4515947878.jpg` (2010) |
- Opening year UNKNOWN.

### Clark St, first 2-storey building south of Sports World (address UNKNOWN) - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| <=2010 to 2018+ | Box Office tickets (ticket broker, Clark) (documented) | storeys: 2; wall: dark red brick with a rounded/stepped parapet and white-framed upper windows (2010); glass-block ground floor (2018) | "TICKETS HERE! (panel on the parapet)" (wall, white panel; TICKETS blue, HERE! red; 2010)<br>"BOX OFFICE TICKETS / (773) 404-9999 (banner) and a second BOX OFFICE TICKETS lightbox" (wall, blue banner, white letters; red/white/blue lightbox; 2010)<br>"THROW THE MAYO BACK! ARE YOU [Miracle Whip jar]? (rooftop billboard)" (roof, black board, white letters; 2010)<br>"R.U. BOT?NOT (second rooftop billboard, pink letters; robot image)" (roof, black board, pink letters; 2010)<br>"TICKETS HERE (TICKETS blue with red down-arrow, HERE red with blue arrow)" (wall, white panel; 2018-07-13)<br>"BOX OFFICE TICKETS BUY/SELL 773 404 9999 (lightbox)" (wall, red, white, blue; 2018-07-13)<br>"BOX OFFICE TICKETS / ticketsAlways.com / (773) 404-9999 (banner)" (wall, blue; 2018-07-13) | from: photo 2010; to: photo 2018; photos: `4515284823.jpg` (2010), `42488204465.jpg` (2018-07-13) |
- Correction to clark.md E3: the ticket broker already occupied this red-brick building in 2010, the same year Bar Louie (black tile front) was open further south, so the 2018 ticket building is not Bar Louie re-fronted. Which roof carries the 2010 billboards is UNKNOWN.

### 3541 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1995 to 2014-07 | iO Theater (derived) | storeys: 3-4; wall: red brick | "red vertical blade sign (only an 'E' legible)" (blade, red, white letters; 2010) | from: clark.md E4; to: moved Jul 2014; photos: `4515947878.jpg` (2010) |
- Identification of the red blade with iO is probable, not confirmed.

### 3537 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1996 to 2016-05 | Salt & Pepper Diner (derived) | UNKNOWN | UNKNOWN | from: clark.md E4; to: closed May 2016 for demolition; unviewed Commons: 2008-12-31 |

### 3535 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| 1999 to 2015-12 | Goose Island Wrigleyville (documented) | UNKNOWN | "GOOSE (white vertical sign, blue letters, round emblem on top)" (blade, white, blue letters; 2010) | from: Wikipedia 'Goose Island Brewery': 1999-2015; to: DNAinfo 2015-12-08: closed for good; brewing kit removed 17 Nov 2015; photos: `4515947878.jpg` (2010) |
- Facade otherwise UNKNOWN. Building demolished 2016.

### 3527 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to <=2016 | Mullen's on Clark (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: Time Out: CLOSED; block demolished 2016 |

### 3525 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| c.2006 to 2016-04-17 | Red Ivy (documented) | UNKNOWN | UNKNOWN | from: DNAinfo 2016-04-15: closing after 10 years; to: DNAinfo 2016-03-30: closes after 17 Apr 2016 for Addison & Clark |

### 3519 N Clark St (Addison & Clark) - context id 445947686, OSM node/8863371294

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to 2025 | Shake Shack (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/8863371294 |
| UNKNOWN to 2025 | Alamo Drafthouse Cinema (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/12078727760 |
| UNKNOWN to 2025 | UFC Gym (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/11294382443 |
| UNKNOWN to 2025 | Insomnia Cookies (derived) | UNKNOWN | UNKNOWN | from: UNKNOWN (building opened 2018-19); to: OSM node/11294382442 |

### 3511 N Clark St - context id 210329640

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | The Irish Oak (derived) | storeys: 2 | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- No date or photo found.

### 3505 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| Aug 1, year UNKNOWN (2015 per one aggregator) to UNKNOWN | Deuces & the Diamond Club (inferred) | UNKNOWN | UNKNOWN | from: built new on a former parking lot (web search); to: UNKNOWN |
- Context id UNKNOWN; nearest lots are 310616048 and the E7 row. OSM 2025 has 'Stolen Saddle' (node/14026986240) 13 ft from 310616048; whether it took the Deuces space is UNKNOWN.

## Outside the area (south of Cornelia or elsewhere)

### 3443 N Sheffield Ave - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | The Dark Horse Tap & Grille (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- South of Cornelia. OSM 2025 has The Graystone Tavern at 3441 (node/5364425025); relation UNKNOWN.

### 3438 N Clark St - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Houndstooth Saloon (earlier Fuel?) (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- South of Cornelia; NBC/Fox 32 report its closure (date not checked). 'Fuel' not found.

### 3472 N Clark St - context id None, OSM node/5364425029

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Lucky's Sandwich Co. (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- South of Cornelia; nearest context building 210329594 is 99 ft away.

### 3485 N Clark St - context id None, OSM node/5908462022

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Stretch Bar & Grill (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- South of Cornelia (OSM maps it into 210329601).

### 3216 N Sheffield Ave - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Trader Todd's (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- Far south of the area.

### UNKNOWN - context id None

| years | business | storefront | sign text (verbatim) | evidence |
|---|---|---|---|---|
| UNKNOWN to UNKNOWN | Lion Head / Sheffield Pub / Fuel (inferred) | UNKNOWN | UNKNOWN | from: UNKNOWN; to: UNKNOWN |
- No location in the area found.

## Unviewed Commons candidates (fetch these first when upload.wikimedia.org allows it)

| date | file | author, licence |
|---|---|---|
| 1969-01-26 | 19690126_09_CTA_600_Addison_St._@_Sheffield_Ave._(6894185521).jpg | David Wilson, CC BY 2.0 |
| 2004-01-31 | 20040131_07_Wrigley_Field_from_the_Cubby_Bear_(6842245096).jpg | David Wilson, CC BY 2.0 |
| 2007-04 (upload 2007-04-24) | CubWorld.jpg | en.wikipedia user Cubworld, Public domain |
| 2008-07-12 | Murphy's_Bleachers_in_July_2008.jpg | bryce_edwards, CC BY 2.0 |
| 2008-07-12 | 3609_North_Sheffield_July_2008.jpg | bryce_edwards, CC BY 2.0 |
| 2008-12-31 | Lakeview's_Salt_and_Pepper_Diner.jpg | Ingrid (ingorrr), CC BY 2.0 |
| 2008-12-31 | Looking_north_on_Clark_(3157207925).jpg | Jay Clark, CC BY 2.0 |
| 2009-01-01 (EXIF) | Murphys'_Bleachers_(3158048084).jpg | Jay Clark, CC BY 2.0 |
| 2009-01-01 (EXIF; likely New Year's Eve 2008) | Murphys'_Bleachers_(3157219469).jpg | Jay Clark, CC BY 2.0 |
| 2009-05-01 | Stands_at_Wrigley_Field_(3519269873).jpg | Alex Ford, CC BY 2.0 |
| 2009-08-16 | 20090816_30_Wrigley_Field_(42028219071).jpg | David Wilson, CC BY 2.0 |
| 2009-08-16 | 20090816_14_Clark_St._@_Addison_St._(41127998755).jpg | David Wilson, CC BY 2.0 |
| 2009-09-29 | Clark_&_Addison,_game_day_(3968026704).jpg | Payton Chung, CC BY 2.0 |
| 2010-11-18 | Illinois-Northwestern_(5196837294).jpg | subbu arumugam, CC BY-SA 2.0 |
| 2010-11-20 | Check_out_the_Harry_Caray_signs..._(5196845926).jpg | subbu arumugam, CC BY-SA 2.0 |
| 2010-12-04 | Wrigley_Field_on_a_snowy_December_day_(5515201428).jpg | Bethany Chambers, CC BY-SA 2.0 |
| 2011-05-27 | Wrigleyville,_Chicago.jpg | Niklas Hellerstedt, CC BY 2.0 |
| 2011-08-07 | 20110807_02_Cubby_Bear_(6518864065).jpg | David Wilson, CC BY 2.0 |
| 2011-08-07 | 20110807_03_Wrigley_Field_(6518864275).jpg | David Wilson, CC BY 2.0 |
| 2012-04-13 | 'believe'_--_Murphy's_3655_North_Sheffield_Avenue_Chicago_(IL)_2012_(7150603371).jpg | Ron Cogswell, CC BY 2.0 |
| 2012-04-13 | The_Starbucks_Across_from_Wrigley_Field_--_Chicago_(IL)_April_2012_(7228645450).jpg | Ron Cogswell, CC BY 2.0 |
| 2015-09-28 | Morans_bar_where_Cardinal_fans_go..._(22014522971).jpg | Jon Gudorf Photography, CC BY-SA 2.0 |
| 2016-10-22 | A_Cubs_mural_-_by_artist_Tony_Passero_-_outside_Wrigleyville_Sports,_across_from_Wrigley_Field._(30406885831).jpg | Arturo Pardavila III, CC BY 2.0 |
| 2016-10-29 | 2016-WS-G4_IMG_6059_Fox_World_Series_post-show_broadcast_set_adjacent_Murphy's_Bleachers.jpg | SecretName101, CC BY-SA 4.0 |
| 2016-10-29 | Cubs_004_(30717889155).jpg | GabboT, CC BY-SA 2.0 |
| 2016-10-29 | Crowd_at_Clark_and_Addison_before_2016_World_Series_Game_4_IMG_4453.jpg | SecretName101, CC BY-SA 4.0 |
| 2016-10-30 | Cubs_058_(30629755311).jpg | GabboT, CC BY-SA 2.0 |
| 2016-10-30 | Sports_Corner_032_(30681269756).jpg | GabboT, CC BY-SA 2.0 |
| 2016-10-30 | Cubs_051_(30601373002).jpg | GabboT, CC BY-SA 2.0 |
| 2016-10-31 | Cubs_060_(30601356772).jpg | GabboT, CC BY-SA 2.0 |
| 2017-06-08 | Sports_Corner_20170608_215630.jpg | SecretName101, CC BY-SA 4.0 |
| 2018-07-13 | Approaching_Wrigley_Field,_Chicago,_Illinois_(42488212895).jpg | Ken Lund, CC BY-SA 2.0 |
| 2018-07-19 | Wrigleyville.jpg | Chris6d, CC BY-SA 4.0 |
| 2019-09-14 | 20190914_03_Lakeview_&_Wrigley_Field_(50567870396).jpg | David Wilson, CC BY 2.0 |
| 2021-04-22 | Moe's_Cantina_Wrigleyville_(53104757742).jpg | Kurman Communications LLC, CC BY 2.0 |
| 2021-04-22 | Moe's_Cantina_Wrigleyville_(53105737480).jpg | Kurman Communications LLC, CC BY 2.0 |
| 2021-11-05 | North_Clark_Street_and_Waveland_Avenue,_Wrigleyville,_Lakeview,_Chicago,_IL_-_Raising_Canes,_November_2021_-_1.jpg | Warren LeMay, CC BY-SA 2.0 |
| 2021-11-05 | North_Clark_Street_and_Waveland_Avenue,_Wrigleyville,_Lakeview,_Chicago,_IL_-_Raising_Canes,_November_2021_-_2.jpg | Warren LeMay, CC BY-SA 2.0 |
| 2022-06-17 | Cubby_Bear_Wrigleyville.jpg | Sea Cow, CC BY-SA 4.0 |
| 2022-06-17 | Hotel_Zachary_Chicago.jpg | Sea Cow, CC BY-SA 4.0 |
| 2023-05-26 | Moe's_Cantina_Wrigleyville_(53105529614).jpg | Kurman Communications LLC, CC BY 2.0 |
| 2024-09-28 | Cincinnati_Reds_at_Chicago_Cubs_(September_28,_2024),_Wrigley_Field_in_Chicago_IMG073_(54300316405).jpg | Nairn McWilliams, CC BY-SA 2.0 |
| 2024-09-28 | Cincinnati_Reds_at_Chicago_Cubs_(September_28,_2024),_Wrigley_Field_in_Chicago_IMG074_(54299014912).jpg | Nairn McWilliams, CC BY-SA 2.0 |
| 2024-09-28 | Cincinnati_Reds_at_Chicago_Cubs_(September_28,_2024),_Wrigley_Field_in_Chicago_IMG077_(54300316680).jpg | Nairn McWilliams, CC BY-SA 2.0 |
| UNKNOWN | Murphy's_Bleachers.jpg | UNKNOWN, CC BY 2.0 |

Other Commons categories seen but not listed file by file: 'Construction of Hotel Zachary', 'Former McDonald's restaurant across Clark Street from Wrigley Field', 'Wrigley Rooftops LLC', the 'Frozen Confines' IMG_49xx set (Jan 2025: Addison & Clark, Hotel Zachary, Sports Corner, 7-Eleven) and the Phillies 4 Jul 2024 IMG_84xx set (Hotel Zachary).

## What is still UNKNOWN

- Every storefront before 2006 except Sports World's corner (1935, 1951 in clark.md) and Murphy's 1951 roof. No 1930s-1990s photo of a bar front was found; the LoC search returned nothing in the area.
- Opening years: Hi-Tops, Swift Tavern, Old Crow, Moe's, Irish Oak, Mullen's, Bar Louie, Trace, Raw Bar (closing), Deuces (year), Clark Street Sports, Kincade's.
- Sign wording for Bernie's, Casey Moran's, Rizzo's, Merkle's, Moe's, Irish Oak, Old Crow, Wrigleyville Dogs, Metro, GMan, Brickhouse Tavern, Harry Caray's Tavern, Starbucks (both), both 7-Elevens, Taco Bell and every Addison & Clark tenant: no viewed photo.
- Murphy's: the year the buff 2nd/3rd storey and corner bay were added.
- Sports Corner: the rebuild year (before mid-2010) and the pre-rebuild building.
