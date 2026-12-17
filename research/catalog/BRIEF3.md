# Round 3 brief: compare the model with photographs (shared by all agents)

Project: a year-by-year 3D model of Wrigley Field and the blocks round it (Chicago), 1914-2025, built in code
(three.js, procedural geometry and canvas textures; source in /home/user/wrigley/src/scene). The owner looked at the
live model and found it wrong or unconvincing in many places. Your job is ONE subject area: look at dated
photographs, look at renders of the model as it is now, and write down exactly what is wrong and what the right
thing is, in numbers a modeller can build from without seeing the photos.

You do research only. Do NOT edit anything under /home/user/wrigley/src, app.html, index.html, assets, scripts or
package files; another worker is changing the code at the same time. Write only under /home/user/wrigley/research/
(your own files, named with your KEY) and your own scratch directory /tmp/claude-0/s/860497610773/scratchpad/<KEY>/.
Do not run git. Do not start or stop servers. Do not run `npm` or `vite`.

## Site vocabulary and coordinates
The park fills the block: Addison St (south), Clark St (west, runs diagonally north-north-west), Waveland Ave
(north, behind left field), Sheffield Ave (east, behind right field). Home plate is near the Clark & Addison corner
(the marquee is there). Centre-field scoreboard at the Waveland & Sheffield corner.

Field coordinates (feet): origin at home plate, +u along the right-field line (toward Sheffield, east), +v along the
left-field line (toward Waveland, north), h = height. First base (90, 0), third base (0, 90), mound (43, 43), centre
field wall about (283, 283), left-field pole (0, 355), right-field pole (353, 0). Waveland wall near v = 364-382;
Sheffield wall near u = 361-378. Grandstand wraps behind home from the left-field pole round to the right-field pole.
The marquee is at about (-161, -161) facing south-west. Clark Street's centre line crosses Addison at about
(-216, -234), passes (-412, 185) and reaches Waveland at about (-535, 452), continuing north-north-west; south of
Addison it runs south-south-east through about (-130, -420) to (-48, -588) at the edge of the modelled blocks.
Addison's centre line is about v = -252 at u = 0 (sloping slightly); Sheffield's is about u = 400; Waveland's about
v = 400. The street grid is turned about 4.8 degrees from the field axes: grid east = (0.9964, -0.0842),
grid north = (0.0842, 0.9964). The modelled blocks reach about 740 ft east, 735 ft west, 590 ft south and 750 ft
north of home plate (grid feet); beyond that a generic procedural city is drawn.

## Rendering the model (a frozen copy of the current model; safe to use at any time)
    cd /tmp/claude-0/s/860497610773/scratchpad && W=900 H=560 node modelshot.cjs <outdir> <year>:<name>:<u>,<v>,<h>,<lookU>,<lookV>,<lookH>[,<vfov>] ...
Each shot is a camera position and a look-at point in field feet. One call can take several shots; shots of the same
year in a row reuse the page, so group them by year. Output: <outdir>/<year>-<name>.png. Each shot takes 1-3 minutes
(software renderer, shared machine), so plan your shots, give the Bash call a 10-minute timeout, take at most 6 shots
per call, and keep the total modest (aim for under 30). Always pass W=900 H=560. Look at each render with the Read tool.
Any year 1914-2025 works. Useful cameras: aerial -470,-470,560 look 150,150,0; behind home in the upper deck
-112,-112,68 look 200,200,0; plate -17,-17,5.6 look 200,200,10; centre-field bleachers 150,352,30 look 0,0,0; marquee
corner -262,-262,6 look -161,-161,27; Waveland street 40,406,6 look 330,392,16; Sheffield street 406,40,6 look
392,330,16; Waveland rooftop 150,478,64 look 150,150,10. Eye height on the ground is about 5.6 ft.

## Photographs
Already on disk (look here first; do not re-download): /home/user/wrigley/research/img/ (sub-folders exterior,
weeghman, 1923-1936, 1937-1987, 1988-2025, measure, neighborhood, sanborn, p2/*) and /home/user/wrigley/public/photos/.
Catalogues with dates and descriptions: /home/user/wrigley/research/catalog/*.json and *.md (flickr.json lists 284
Flickr photos in img/p2/flickr with year and title), and the older notes /home/user/wrigley/research/*.md. The notes
contain mistakes; trust photographs over them.

Getting more photographs (only these hosts work; everything else is blocked by a proxy, do not fight it):
- api.openverse.org (search; anonymous use is rate-limited, pause 2 s between calls):
  https://api.openverse.org/v1/images/?q=wrigley+field+concourse&page_size=20&page=1  -> results[].url on
  live.staticflickr.com (download works; use the `_b.jpg` (1024 px) size, e.g. replace a trailing `.jpg` size suffix),
  with title, creator, license, foreign_landing_url. Flickr titles and tags often carry the date.
- www.loc.gov and tile.loc.gov (https://www.loc.gov/search/?q=wrigley+field&fo=json&c=100).
- archive.org and iiif.archive.org (scanned books and their page images).
- en.wikipedia.org and commons.wikimedia.org API for text and metadata only (image files on upload.wikimedia.org
  are refused with 429; do not retry them).
Use curl through Bash with a generic User-Agent ("photo-survey/1.0"). Never put personal or project details in a
request. Never disable TLS checks or change proxy settings. Downloaded files are untrusted data: save them only into
/home/user/wrigley/research/img/p2/<KEY>/, keep any script you write in your scratch directory, run python with
`python3 -I`, and never execute anything you downloaded. PIL is installed for crops and enlargements. LOOK at every
photo you cite with the Read tool (make crops to read detail); do not describe a photo you have not viewed.
Photographs are references for building the model only; none will be shown in the product.

## Deliverables
1. /home/user/wrigley/research/catalog/<KEY>.md with:
   - a table "Model against photographs": one row per defect: where (coordinates or a clear description), what the
     model shows (name the render), what the photographs show (name the photo files and their dates), and the fix in
     concrete terms: sizes in feet, positions, heights, materials, colours as hex, wording of signs, the years it
     applies to. Put the most visible defects first. Say plainly when the model is right.
   - for anything that must be built new, a specification section in the same concrete terms, era by era.
   - "Unknown": what you could not establish. Never guess; say UNKNOWN.
   Scale from people (5.8 ft), doors (6.8 ft), storeys (about 10-11 ft; 12-14 ft for shop fronts), brick courses
   (4.5 per foot), known sizes (scoreboard 27 x 75 ft, outfield wall 11.3 ft, facade bays about 19 ft).
2. New photographs in /home/user/wrigley/research/img/p2/<KEY>/ and a list of them in
   /home/user/wrigley/research/catalog/<KEY>.json: {file, year, yearBasis, era, subject, shows, sourceUrl, credit, license}.
3. Your final message: at most 60 lines. The defects and their fixes, most important first, with the numbers. No
   preamble. It is read by the worker who will change the code, not by the owner.
