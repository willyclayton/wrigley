# Photo survey brief (shared by all survey agents)

Project: a year-by-year 3D model of Wrigley Field (Chicago), 1914-2025, built in code (three.js, procedural
canvas textures). The owner finds the model inaccurate in its details. Your job is to gather as many dated
photographs as you can for ONE subject area, look at every one of them yourself, and write down exactly what the
structure looks like in each era so that a modeller who never sees the photos can rebuild it correctly:
down to brick colour and bond, sign wording and lettering, gate positions, paint colours.

## Network: only these hosts work
- commons.wikimedia.org (API) and upload.wikimedia.org (files). Best source. Examples:
  - search: https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=50&srsearch=Wrigley+Field+scoreboard
  - category: https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtitle=Category:Wrigley_Field&cmlimit=500&cmtype=file|subcat  (walk the sub-categories: there are many, e.g. exterior, scoreboard, bleachers, marquee, by year)
  - file info + scaled URL: ...&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1600&titles=File:NAME
  - Always download a scaled thumbnail (1600 px wide, 2400 for panoramas/aerials), never multi-megapixel originals.
  - Send a generic User-Agent such as "photo-survey/1.0" and pause ~1 s between requests; on HTTP 429 wait and retry.
- api.openverse.org (search of Flickr etc: https://api.openverse.org/v1/images/?q=wrigley+field+scoreboard+back&page_size=20 ; anonymous use is rate-limited, go slowly) with files on live.staticflickr.com.
- www.loc.gov and tile.loc.gov (https://www.loc.gov/search/?q=wrigley+field&fo=json&c=100 , also "weeghman park", "cubs park chicago"; HABS/HAER, Highsmith, Bain, panoramas).
- archive.org and iiif.archive.org (scanned books: Pathy "Wrigley Field Year by Year" id wrigleyfieldyear0000path, Shea "Wrigley Field: the unauthorized biography" id wrigleyfieldunau0000shea; full-text search inside a book: https://archive.org/advancedsearch.php and the fulltext search API https://ia800000.us.archive.org/fulltext/inside.php?item_id=ID&doc=ID&q=QUERY may or may not work; page images via iiif).
- en.wikipedia.org.
Everything else is blocked by a proxy; do not waste time on it. Use curl through Bash. Never disable TLS checks.
Never put any personal or project details in requests.

## Already on disk (look at these too, do not re-download)
/home/user/wrigley/research/img/{exterior,1937-1987,1988-2025,1923-1936,weeghman,measure,neighborhood}/ and
/home/user/wrigley/public/photos/. Earlier written notes: /home/user/wrigley/research/*.md (useful background; they
contain mistakes and gaps, which is why this survey exists. Trust photographs over them).

## Site vocabulary
The park fills the block: Addison St (south), Clark St (west, runs diagonally NW), Waveland Ave (north, behind
left field), Sheffield Ave (east, behind right field). Home plate is near the Clark & Addison corner (marquee
there). Left-field line runs north toward Waveland, right-field line runs east toward Sheffield. Centre-field
scoreboard stands above the bleachers at the Waveland & Sheffield corner; its back faces that street corner.

## What to deliver (write files; your final message is only a short summary)
1. Images in /home/user/wrigley/research/img/p2/<KEY>/ (your KEY is given in your task), named
   `<year or decade>_<subject>_<short-id>.jpg`. Aim for 40+ useful photographs if they exist; quality and
   coverage of every era and every side matter more than count. Make crops/enlargements (python3 PIL is
   installed) when you need to read detail, and LOOK at them with the Read tool: do not describe a photo you
   have not viewed.
2. /home/user/wrigley/research/catalog/<KEY>.json : array of
   {file, year, yearExact (bool), era, subject, viewpoint (where the camera stood, which way it looks),
    shows (one sentence), sourceUrl, credit, license}. Date each photo from its metadata AND from what it shows
   (say when the two disagree). Eras to use: "1914-1922", "1923-1936", "1937-1959", "1960-1987", "1988-2005",
   "2006-2014", "2015-2025" (refine in notes when you can).
3. /home/user/wrigley/research/catalog/<KEY>.md : the model specification. For EACH element of your subject and
   EACH era in which it differs: shape and size in feet (derive scale from people ~5.8 ft, doors ~6.8 ft,
   brick courses ~2.67 in each i.e. 4.5 courses per foot, known sizes such as the 27 x 75 ft scoreboard, 11.3 ft
   outfield wall, ~19 ft facade bays; state the basis and the uncertainty), position (which street, how far
   from which corner, counted in bays or feet), materials, colours as sampled hex values (sample pixels with PIL
   from sunlit and shaded areas and say which), brick colour range, mortar colour, bond pattern, course
   count, coping/cap details, every sign with its exact wording, letter colour, background colour, letter style
   and size, lighting fixtures, doors, gates (type: roll-up, iron swing, turnstile; colour; number), fences,
   awnings, flags. Cite the photo file(s) for each statement. Mark anything you could not see as UNKNOWN
   rather than guessing. End with a section "What changed when" (a dated list) and a section "Open questions".
Be concrete and quantitative. "Red brick wall with gates" is useless; "common-bond face brick, variegated
#7a3b2e-#9a5a45, light grey mortar, 11 ft high = 50 courses, limestone cap 8 in, three 12-ft-wide dark green
(#1f3d2b) steel roll-up gates at 60, 180 and 300 ft east of the Clark corner, each under a steel lintel with
white painted 'GATE K' in 14-in block capitals" is what is needed.
