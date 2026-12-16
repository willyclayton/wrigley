#!/usr/bin/env python3
"""Build one stitched photo composite per structural era of Wrigley Field.

    python3 scripts/build_eras.py            # all eras
    python3 scripts/build_eras.py 1937-1987  # just one (eras.json is still rewritten in full)

Reads only photographs already in the repo (public/photos, research/img) and writes
public/eras/<id>.jpg and public/data/eras.json. Needs Pillow and numpy. Output is
deterministic: fixed layouts, fixed grain seed.

Each composite is laid out like the site plan with north up: an aerial / wide interior
view in the middle, Waveland Ave photos along the top, Sheffield Ave on the right,
Addison St along the bottom and Clark St on the left (marquee corner bottom-left).
Photos are cover-cropped into overlapping cells and cross-faded with soft masks, then
given one tone grade per era.

Licence rule: only photos documented in the repo as public domain or Creative Commons
are used (see SRC below; the notes in research/*.md are the authority). Deliberately
left out: the 1951 Grogan aerial and its crops (copyright 1951, rights not evaluated by
LoC), the fair-use 1935 aerial, files whose Commons licence was never checked, and
anything under research/img/measure or research/img/sanborn.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "eras")
JSON_OUT = os.path.join(ROOT, "public", "data", "eras.json")
W, H = 2400, 1500
MAX_BYTES = 880_000
BG = np.array([14, 13, 12], np.float32) / 255.0

P = "public/photos/"
R = "research/img/"
C = "https://commons.wikimedia.org/wiki/File:"
PD = "Public domain"

# file -> (title, year, credit, licence, source URL). Licences as recorded in
# public/data/photos.json, research/exterior.md section 4, research/era-1988-2025.md
# section 6b, research/era-1937-1987.md section 6 and research/era-1923-1936.md section 5.
SRC = {
    # 1914-22
    R + "weeghman/wc_Weeghman_Park_Panorama_1914.jpg": (
        '"Chicago\'s New Federal League Park" panorama', 1914,
        "Max Rigot (publisher), photographer unknown; via Wikimedia Commons", PD,
        C + "Weeghman_Park_Panorama_1914.jpg"),
    P + "weeghman-opening-day-1914.jpg": (
        "Opening day at Weeghman Park", 1914,
        "Kaufmann, Weimer & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663728/"),
    P + "weeghman-left-field-1914.jpg": (
        "Warm-ups in left field, April 1914", 1914,
        "Chicago Daily News; via Wikimedia Commons", PD,
        C + "Weeghman_Park_left_field_April_1914.jpg"),
    R + "exterior/1914_opening_day_federal_league_postcard.jpg": (
        "Opening day, Federal League ball park (tinted postcard)", 1914,
        "Publisher unknown; via Wikimedia Commons", PD,
        "https://commons.wikimedia.org/wiki/Category:Weeghman_Park"),
    R + "weeghman/wc_Weeghman_Park_Construction.jpg": (
        "The finished grandstand, early April 1914", 1914,
        "Chicago Daily News; via Wikimedia Commons", PD,
        C + "Weeghman_Park_Construction.jpg"),
    R + "weeghman/wc_Max_Flack_Cubs_1920.jpg": (
        "Max Flack at Cubs Park, right-field wall behind", 1920,
        "Photographer unknown; via Wikimedia Commons", PD,
        C + "Max_Flack_Cubs_1920.jpg"),
    # 1923-36
    R + "exterior/1923_relocation_clark_addison.jpg": (
        "Grandstand cut apart and moved, from Clark & Addison", 1923,
        "Popular Mechanics, 1923; via Wikimedia Commons", PD,
        C + "Relocation_of_Cubs_Park_grandstand_1922-23.jpg"),
    R + "neighborhood/loc_1929_cubs_park_crowd_panorama.jpg": (
        "Crowd at Cubs Park, July 27, 1929", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663541/"),
    R + "1923-1936/1929-kaufmann-fabry-pano-crop-lf-jurybox-waveland-wall.jpg": (
        "Left-field 'jury box' and Waveland Ave (panorama detail)", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663725/"),
    R + "1923-1936/1929-kaufmann-fabry-pano-crop-rf-bleacher-sheffield-wall.jpg": (
        "Right-field bleacher and Sheffield Ave wall (panorama detail)", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663725/"),
    R + "1923-1936/1929-kaufmann-fabry-pano-crop-rf-bleachers-sheffield.jpg": (
        "Right-field bleacher and houses across Sheffield (panorama detail)", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663725/"),
    R + "1923-1936/1929-kaufmann-fabry-pano-crop-3b-upper-deck-end.jpg": (
        "Third-base end of the new upper deck (panorama detail)", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663725/"),
    R + "1923-1936/1929-kaufmann-fabry-pano-crop-1b-upper-deck-end.jpg": (
        "First-base end of the new upper deck (panorama detail)", 1929,
        "Kaufmann & Fabry Co.; Library of Congress", PD,
        "https://www.loc.gov/item/2007663725/"),
    P + "home-plate-action-1930.jpg": (
        "Frisch, Hartnett and Klem at the plate", 1930,
        "Underwood & Underwood; Library of Congress", PD,
        "https://www.loc.gov/item/89714947/"),
    # 1937-87
    R + "1988-2025/Wrigley_Field,_Chicago,_Illinois_(65902).jpg": (
        "Wrigley Field from the air, linen postcard (c. 1938-45)", 1938,
        "Tichnor Brothers; Boston Public Library, via Wikimedia Commons", PD,
        C + "Wrigley_Field,_Chicago,_Illinois_(65902).jpg"),
    R + "exterior/postcard_nby_3630_aerial.jpg": (
        "Wrigley Field aerial, Curt Teich linen postcard (1940s)", 1950,
        "Curt Teich & Co.; Newberry Library, via Wikimedia Commons", PD,
        C + "Wrigley_Field_(NBY_3630).jpg"),
    R + "exterior/postcard_nby_10175.jpg": (
        "Game in progress, postcard", 1954,
        "Newberry Library, via Wikimedia Commons", PD,
        C + "Wrigley_Field_(NBY_10175).jpg"),
    P + "marquee-snapshot-1939.jpg": (
        "Marquee and upper-deck wall, family snapshot", 1939,
        '"still just me" (Flickr); via Wikimedia Commons', "CC BY-SA 2.0",
        C + "Wrigley_Field_(52358841455).jpg"),
    R + "exterior/1950s_milwaukee_road_tracks.jpg": (
        "Milwaukee Road tracks and coal yard west of the park (c. 1953-57)", 1955,
        "Photographer unknown; via Wikimedia Commons", PD,
        C + "Milwaukee_Road_tracks_at_Wrigley_Field,_1950s.jpg"),
    R + "exterior/1977_cubs_win_flag.jpg": (
        "Back of the scoreboard and bleacher wall", 1977,
        "Baseball Bugs; via Wikimedia Commons", PD,
        C + "Cubs_Win_flag_1977.JPG"),
    R + "neighborhood/wc_Wrigley_Rooftops_780819b.jpg": (
        "Waveland Ave houses beyond the left-field wall", 1978,
        "Baseball Bugs; via Wikimedia Commons", PD,
        C + "Wrigley_Rooftops_780819b.JPG"),
    # 1988-2005
    R + "1988-2025/Wrigley_Field_(USGS).png": (
        "Orthophoto of the park block before the 2005-06 bleacher expansion", 2002,
        "U.S. Geological Survey; via Wikimedia Commons", PD,
        C + "Wrigley_Field_(USGS).png"),
    R + "1937-1987/1996-highsmith-loc-18121-ballgame.jpg": (
        "Ballgame at historic Wrigley Field", 1996,
        "Carol M. Highsmith; Library of Congress", PD,
        "https://www.loc.gov/item/2011636253/"),
    R + "1937-1987/1996-highsmith-loc-18059-ballgame.jpg": (
        "Ballgame at historic Wrigley Field", 1996,
        "Carol M. Highsmith; Library of Congress", PD,
        "https://www.loc.gov/item/2011636253/"),
    R + "1988-2025/19950904_06_Wrigley_Field_(5374185772).jpg": (
        "Hanging scoreboard under the upper deck", 1995,
        "David Wilson; via Wikimedia Commons", "CC BY 2.0",
        C + "19950904_06_Wrigley_Field_(5374185772).jpg"),
    R + "1988-2025/Bob-horsch-wrigley-field-panoramic.jpg": (
        "Panorama from the upper deck (undated, before the 2005-06 expansion)", 2000,
        "Bob Horsch; via Wikimedia Commons", "CC BY-SA 3.0",
        C + "Bob-horsch-wrigley-field-panoramic.jpg"),
    R + "exterior/1997_marquee_19970905.jpg": (
        "Marquee, 5 September 1997", 1997,
        "David Wilson; via Wikimedia Commons", "CC BY 2.0",
        "https://commons.wikimedia.org/wiki/Category:Wrigley_Field_marquee"),
    R + "1988-2025/Wrigley_Scoreboard.jpg": (
        "Scoreboard and bleacher wall from Waveland Ave (undated, before 2005)", 2000,
        "Googie man; via Wikimedia Commons", "CC BY-SA 3.0",
        C + "Wrigley_Scoreboard.jpg"),
    R + "1988-2025/Wrigley_Field_and_Wrigley_Rooftops.jpg": (
        "Bleachers and rooftop clubs beyond the outfield", 2004,
        "Kathy (kthypryn); via Wikimedia Commons", "CC BY 2.0",
        C + "Wrigley_Field_and_Wrigley_Rooftops.jpg"),
    R + "exterior/2005_harry_caray_statue.jpg": (
        "Harry Caray statue outside the park, 15 June 2005", 2005,
        "Exile on Ontario St; via Wikimedia Commons", "CC BY-SA 2.0",
        "https://commons.wikimedia.org/wiki/Category:Harry_Caray_statue"),
    # 2006-14
    R + "1988-2025/Wrigley_Field_Police.jpg": (
        "Wrigley Field from the air", 2007,
        "Towpilot; via Wikimedia Commons", "CC BY 3.0",
        C + "Wrigley_Field_Police.jpg"),
    R + "exterior/exterior_marquee_triangle_lot.jpg": (
        "West side, marquee corner and the triangle lot from the air", 2007,
        "Towpilot; via Wikimedia Commons", "CC BY 3.0",
        "https://commons.wikimedia.org/wiki/Category:Aerial_photographs_of_Wrigley_Field"),
    R + "1988-2025/Waveland_Avenue_2009.JPG": (
        "Waveland Ave behind the left-field bleachers", 2009,
        "Delaywaves; via Wikimedia Commons", "CC BY 3.0",
        C + "Waveland_Avenue_2009.JPG"),
    R + "1988-2025/Wrigley_Rooftops_beyond_left_field_at_Wrigley_Field.jpg": (
        "Rooftops beyond left field", 2008,
        "Unique View; via Wikimedia Commons", "CC BY-SA 2.0",
        C + "Wrigley_Rooftops_beyond_left_field_at_Wrigley_Field.jpg"),
    R + "1988-2025/Wrigley_Field_-_panorama_-_upper_deck_-_2009-07-29.jpg": (
        "Upper-deck panorama, 29 July 2009", 2009,
        "Jauerback; via Wikimedia Commons", "CC BY-SA 3.0",
        C + "Wrigley_Field_-_panorama_-_upper_deck_-_2009-07-29.jpg"),
    R + "exterior/2012_bleacher_entrance.jpg": (
        "Bleacher gate at Waveland & Sheffield", 2012,
        "Ron Cogswell; via Wikimedia Commons", "CC BY 2.0",
        "https://commons.wikimedia.org/wiki/Category:Wrigley_Field_bleachers"),
    R + "1988-2025/Wrigley_Sheffield_bleachers_070602.JPG": (
        "Expanded bleachers over the Sheffield Ave sidewalk", 2007,
        "Baseball Bugs; via Wikimedia Commons", PD,
        C + "Wrigley_Sheffield_bleachers_070602.JPG"),
    R + "1988-2025/Wrigley-para3.jpg": (
        "Right-field bleachers and Sheffield rooftops", 2008,
        "Bryce Edwards; via Wikimedia Commons", "CC BY 2.0",
        C + "Wrigley-para3.jpg"),
    R + "exterior/2008_addison_st_36298981171.jpg": (
        "Addison St sidewalk looking east", 2008,
        "David Wilson; via Wikimedia Commons", "CC BY 2.0",
        "https://www.flickr.com/photo.gne?id=36298981171"),
    R + "exterior/loc_2007_highsmith.jpg": (
        "Main entrance at Clark & Addison", 2007,
        "Carol M. Highsmith; Library of Congress", PD,
        "https://www.loc.gov/item/2020722070/"),
    R + "exterior/loc_2007_highsmith_crop_addison_side.jpg": (
        "Addison St side of the grandstand (detail)", 2007,
        "Carol M. Highsmith; Library of Congress", PD,
        "https://www.loc.gov/item/2020722070/"),
    R + "exterior/2009_exterior_caretaker_house_3224074739.jpg": (
        "West side from the old parking lot", 2008,
        "David Brossard; via Wikimedia Commons", "CC BY-SA 2.0",
        "https://www.flickr.com/photo.gne?id=3224074739"),
    # 2015-25
    R + "1988-2025/Wrigley_Field_NE.jpg": (
        "Wrigley Field from above Clark & Addison", 2022,
        "Sea Cow; via Wikimedia Commons", "CC BY-SA 4.0",
        C + "Wrigley_Field_NE.jpg"),
    P + "video-board-and-ivy-2024.jpg": (
        "Left-field video board, scoreboard and ivy", 2024,
        "Nairn McWilliams; via Wikimedia Commons", "CC BY-SA 2.0",
        C + "Cincinnati_Reds_at_Chicago_Cubs_(September_28,_2024),_Wrigley_Field_in_Chicago_IMG039_(54288686843).jpg"),
    P + "center-field-scoreboard-2025.jpg": (
        "Center-field scoreboard", 2025,
        "Keiteay; via Wikimedia Commons", "CC BY 4.0",
        C + "Wrigley_Field_CF_scoreboard.jpg"),
    P + "bleacher-gate-dusk-2021.jpg": (
        "Bleacher gate at Waveland & Sheffield at dusk", 2021,
        "Warren LeMay; via Wikimedia Commons", "CC BY-SA 2.0",
        C + "Wrigley_Field,_Wrigleyville,_Lakeview,_Chicago,_IL_(51814315917).jpg"),
    P + "rooftop-view-sheffield-2024.jpg": (
        "From a Sheffield Ave rooftop", 2024,
        "David Wilson; via Wikimedia Commons", "CC BY 2.0",
        C + "20240707_12_Wrigley_Field_rooftop_outing_(53922905357).jpg"),
    P + "scoreboard-from-the-l-2019.jpg": (
        "Scoreboard over the Sheffield Ave buildings, from the 'L'", 2019,
        "David Wilson; via Wikimedia Commons", "CC BY 2.0",
        C + "20190914_03_Lakeview_%26_Wrigley_Field_(50567870396).jpg"),
    R + "exterior/2021_addison_sheffield_51484052613.jpg": (
        "Addison St toward the Sheffield corner", 2021,
        "Joe Passe; via Wikimedia Commons", "CC BY-SA 2.0",
        "https://www.flickr.com/photo.gne?id=51484052613"),
    R + "exterior/2025_grandstand_exterior_nov.jpg": (
        "Restored marquee and facade, November 2025", 2025,
        "Spatms; via Wikimedia Commons", "CC BY-SA 4.0",
        "https://commons.wikimedia.org/wiki/Category:Wrigley_Field_marquee"),
    P + "west-facade-gallagher-way-2024.jpg": (
        "West facade and Gallagher Way from Clark St", 2024,
        "Nairn McWilliams; via Wikimedia Commons", "CC BY-SA 2.0",
        C + "Cincinnati_Reds_at_Chicago_Cubs_(September_28,_2024),_Wrigley_Field_in_Chicago_IMG076_(54299887611).jpg"),
    R + "1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg": (
        "Gallagher Way plaza from the air", 2022,
        "Sea Cow; via Wikimedia Commons", "CC BY-SA 4.0",
        C + "Wrigley_Field_NE_(Gallagher_Way_1).jpg"),
    R + "1988-2025/View_from_1038_W_Waveland.jpg": (
        "Into the park from a Waveland Ave rooftop (undated, after 2015)", 2021,
        "Adc95; via Wikimedia Commons", "CC BY-SA 4.0",
        C + "View_from_1038_W_Waveland.jpg"),
    R + "1988-2025/Wrigley_Field_right_field_video_board_IMG_2428.jpg": (
        "Right-field video board", 2016,
        "SecretName101; via Wikimedia Commons", "CC BY-SA 4.0",
        C + "Wrigley_Field_right_field_video_board_IMG_2428.jpg"),
}

# Sources whose exact year is not recorded; `year` is a best estimate from what they show.
APPROX = {
    R + "1988-2025/Wrigley_Field,_Chicago,_Illinois_(65902).jpg",
    R + "exterior/postcard_nby_3630_aerial.jpg",
    R + "exterior/1950s_milwaukee_road_tracks.jpg",
    P + "marquee-snapshot-1939.jpg",
    R + "1988-2025/Wrigley_Field_(USGS).png",
    R + "1988-2025/Wrigley_Scoreboard.jpg",
    R + "1988-2025/Bob-horsch-wrigley-field-panoramic.jpg",
    R + "1988-2025/View_from_1038_W_Waveland.jpg",
}


def L(file, side, rect, crop=(0, 0, 1, 1), focus=(0.5, 0.5), feather=110, prio=1.0, gain=1.0, sat=1.0):
    """One photo layer. rect = x,y,w,h on the canvas; crop = x0,y0,x1,y1 as fractions of
    the source; focus = where the cover-crop is anchored inside that crop."""
    return dict(file=file, side=side, rect=rect, crop=crop, focus=focus,
                feather=feather, prio=prio, gain=gain, sat=sat)


ERAS = [
    dict(
        id="1914-1922", frm=1914, to=1922, label="Single-deck Weeghman Park",
        note="Zachary Taylor Davis's single-deck steel grandstand of 1914, with a short "
             "left-field wall and seminary buildings still standing beyond it.",
        gaps="No street-side photo of any face of the park; everything is 1914 except one "
             "1920 frame, so the 1915-22 outfield changes are not shown.",
        grade="sepia",
        layers=[
            L(P + "weeghman-left-field-1914.jpg", "waveland", (0, 0, 900, 560),
              crop=(0.02, 0.05, 0.97, 0.80), focus=(0.6, 0.35)),
            L(P + "weeghman-opening-day-1914.jpg", "sheffield", (760, 0, 960, 540),
              crop=(0.0, 0.08, 0.52, 0.62), focus=(0.3, 0.3)),
            L(R + "weeghman/wc_Max_Flack_Cubs_1920.jpg", "sheffield", (1600, 0, 800, 540),
              crop=(0.0, 0.02, 1.0, 0.80), focus=(0.6, 0.3), feather=140),
            L(P + "weeghman-opening-day-1914.jpg", "clark", (0, 940, 1000, 560),
              crop=(0.50, 0.10, 1.0, 0.75), focus=(0.6, 0.3)),
            L(R + "weeghman/wc_Weeghman_Park_Construction.jpg", "interior", (860, 980, 760, 520),
              crop=(0.0, 0.42, 0.95, 0.98), focus=(0.5, 0.3), feather=140),
            L(R + "exterior/1914_opening_day_federal_league_postcard.jpg", "addison",
              (1480, 940, 920, 560), crop=(0.02, 0.12, 0.98, 0.97), focus=(0.6, 0.4)),
            L(R + "weeghman/wc_Weeghman_Park_Panorama_1914.jpg", "aerial", (0, 420, 2400, 640),
              crop=(0.012, 0.16, 0.99, 0.95), focus=(0.45, 0.5), feather=130, prio=4),
        ]),
    dict(
        id="1923-1936", frm=1923, to=1936, label="Moved, then double-decked",
        note="The grandstand was cut apart and moved toward Clark & Addison in 1922-23, "
             "the field lowered and bleachers added; the upper deck followed in 1927-28.",
        gaps="1923-26 (before the upper deck) is covered only by the January 1923 moving "
             "photo, so it is merged here. No street-level views of Waveland, Sheffield or "
             "Addison; those sides are seen from inside the park in the 1929 panoramas.",
        grade="sepia",
        layers=[
            L(R + "neighborhood/loc_1929_cubs_park_crowd_panorama.jpg", "waveland", (0, 0, 940, 540),
              crop=(0.012, 0.22, 0.27, 0.86), focus=(0.4, 0.3)),
            L(R + "1923-1936/1929-kaufmann-fabry-pano-crop-lf-jurybox-waveland-wall.jpg",
              "waveland", (800, 0, 900, 540), crop=(0.0, 0.0, 1.0, 0.88), focus=(0.5, 0.3)),
            L(R + "1923-1936/1929-kaufmann-fabry-pano-crop-rf-bleachers-sheffield.jpg",
              "sheffield", (1560, 0, 840, 520), crop=(0.0, 0.0, 0.86, 0.62), focus=(0.5, 0.4)),
            L(R + "1923-1936/1929-kaufmann-fabry-pano-crop-rf-bleacher-sheffield-wall.jpg",
              "sheffield", (1760, 400, 640, 680), crop=(0.0, 0.0, 1.0, 0.86), focus=(0.45, 0.4)),
            L(R + "1923-1936/1929-kaufmann-fabry-pano-crop-3b-upper-deck-end.jpg",
              "clark", (0, 400, 660, 680), crop=(0.0, 0.0, 1.0, 1.0), focus=(0.35, 0.4)),
            L(R + "exterior/1923_relocation_clark_addison.jpg", "clark", (0, 960, 1040, 540),
              crop=(0.0, 0.04, 1.0, 0.96), focus=(0.55, 0.5)),
            L(P + "home-plate-action-1930.jpg", "interior", (900, 960, 760, 540),
              crop=(0.0, 0.0, 1.0, 0.98), focus=(0.5, 0.45)),
            L(R + "1923-1936/1929-kaufmann-fabry-pano-crop-1b-upper-deck-end.jpg",
              "addison", (1540, 960, 860, 540), crop=(0.0, 0.0, 1.0, 0.95), focus=(0.5, 0.35)),
            L(R + "neighborhood/loc_1929_cubs_park_crowd_panorama.jpg", "interior",
              (420, 380, 1560, 700), crop=(0.25, 0.07, 0.75, 0.80), focus=(0.5, 0.5),
              feather=130, prio=4),
        ]),
    dict(
        id="1937-1987", frm=1937, to=1987, label="Bleachers, scoreboard, ivy",
        note="The 1937 rebuild gave the park its brick outfield wall, boomerang bleachers, "
             "center-field scoreboard and ivy; it then stayed without lights for fifty years.",
        gaps="Addison St and Sheffield Ave appear only in the aerial postcard; there is no "
             "street-level photo of either, and nothing from the 1960s. The postcard is "
             "hand-coloured, so its colours are not evidence.",
        grade="faded",
        layers=[
            L(R + "neighborhood/wc_Wrigley_Rooftops_780819b.jpg", "waveland", (0, 0, 820, 460),
              crop=(0.0, 0.0, 1.0, 0.92), focus=(0.5, 0.4), feather=140),
            L(R + "exterior/postcard_nby_10175.jpg", "waveland", (680, 0, 1000, 450),
              crop=(0.12, 0.07, 1.0, 0.56), focus=(0.4, 0.4)),
            L(R + "exterior/1977_cubs_win_flag.jpg", "waveland", (1560, 0, 840, 620),
              crop=(0.0, 0.0, 0.497, 0.97), focus=(0.4, 0.45), gain=0.88),
            L(R + "exterior/1950s_milwaukee_road_tracks.jpg", "clark", (0, 340, 780, 640),
              crop=(0.0, 0.0, 1.0, 1.0), focus=(0.5, 0.4)),
            L(P + "marquee-snapshot-1939.jpg", "clark", (0, 860, 780, 640),
              crop=(0.0, 0.0, 1.0, 0.62), focus=(0.3, 0.3)),
            L(R + "1988-2025/Wrigley_Field,_Chicago,_Illinois_(65902).jpg", "aerial",
              (520, 320, 1880, 1180), crop=(0.07, 0.11, 0.95, 0.94), focus=(0.5, 0.5),
              feather=160, prio=3),
        ]),
    dict(
        id="1988-2005", frm=1988, to=2005, label="Lights go up",
        note="Six banks of lights were set on the grandstand roof in 1988 and a press box and "
             "mezzanine suites followed in 1989; the bleachers were still the 1937 ones.",
        gaps="Addison St and Sheffield Ave appear only from above, and the Clark St side is "
             "only the marquee. The orthophoto is undated in the repo (early 2000s, before "
             "the bleacher expansion).",
        grade="color90",
        layers=[
            L(R + "1937-1987/1996-highsmith-loc-18059-ballgame.jpg", "interior", (0, 0, 900, 520),
              crop=(0.0, 0.12, 1.0, 0.78), focus=(0.3, 0.5), prio=2),
            L(R + "1988-2025/Wrigley_Field_and_Wrigley_Rooftops.jpg", "waveland", (760, 0, 900, 460),
              crop=(0.0, 0.08, 1.0, 0.95), focus=(0.5, 0.55)),
            L(R + "1988-2025/Wrigley_Scoreboard.jpg", "waveland", (1520, 0, 880, 600),
              crop=(0.0, 0.0, 1.0, 1.0), focus=(0.6, 0.4)),
            L(R + "1988-2025/19950904_06_Wrigley_Field_(5374185772).jpg", "interior",
              (1780, 500, 620, 600), crop=(0.40, 0.15, 1.0, 1.0), focus=(0.5, 0.5)),
            L(R + "1988-2025/Bob-horsch-wrigley-field-panoramic.jpg", "interior",
              (1700, 1000, 700, 500), crop=(0.0, 0.0, 1.0, 1.0), focus=(0.6, 0.4), feather=140),
            L(R + "exterior/1997_marquee_19970905.jpg", "clark", (0, 1010, 780, 490),
              crop=(0.0, 0.0, 1.0, 1.0), focus=(0.5, 0.5), prio=3),
            L(R + "1988-2025/Wrigley_Field_(USGS).png", "aerial", (0, 300, 1880, 1200),
              crop=(0.0, 0.0, 0.9, 1.0), focus=(0.5, 0.5), feather=150, prio=1.6,
              sat=1.5, gain=1.08),
        ]),
    dict(
        id="2006-2014", frm=2006, to=2014, label="Bleachers pushed outward",
        note="The 2005-06 rebuild pushed the bleachers out over the Waveland and Sheffield "
             "sidewalks, added a batter's-eye restaurant and a new bleacher gate.",
        gaps="",
        grade="color00",
        layers=[
            L(R + "1988-2025/Waveland_Avenue_2009.JPG", "waveland", (0, 0, 860, 560),
              crop=(0.0, 0.0, 1.0, 0.85), focus=(0.5, 0.3)),
            L(R + "1988-2025/Wrigley_Field_-_panorama_-_upper_deck_-_2009-07-29.jpg", "interior",
              (720, 0, 960, 440), crop=(0.14, 0.10, 0.86, 0.86), focus=(0.5, 0.4)),
            L(R + "exterior/2012_bleacher_entrance.jpg", "waveland", (1540, 0, 860, 560),
              crop=(0.0, 0.0, 1.0, 1.0), focus=(0.5, 0.4)),
            L(R + "1988-2025/Wrigley_Sheffield_bleachers_070602.JPG", "sheffield",
              (1740, 440, 660, 640), crop=(0.0, 0.0, 1.0, 1.0), focus=(0.55, 0.4)),
            L(R + "exterior/2008_addison_st_36298981171.jpg", "addison", (1620, 960, 780, 540),
              crop=(0.0, 0.0, 1.0, 0.80), focus=(0.4, 0.3)),
            L(R + "exterior/loc_2007_highsmith_crop_addison_side.jpg", "addison",
              (860, 1020, 900, 480), crop=(0.0, 0.05, 1.0, 0.95), focus=(0.5, 0.35)),
            L(R + "exterior/loc_2007_highsmith.jpg", "clark", (0, 960, 980, 540),
              crop=(0.05, 0.25, 0.80, 1.0), focus=(0.55, 0.5)),
            L(R + "exterior/2009_exterior_caretaker_house_3224074739.jpg", "clark",
              (0, 440, 680, 620), crop=(0.1, 0.05, 1.0, 0.95), focus=(0.6, 0.4)),
            L(R + "1988-2025/Wrigley_Field_Police.jpg", "aerial", (460, 320, 1480, 860),
              crop=(0.0, 0.03, 1.0, 1.0), focus=(0.5, 0.5), feather=150, prio=4),
        ]),
    dict(
        id="2015-2025", frm=2015, to=2025, label="Video boards and plaza",
        note="The 1060 Project added video boards in left and right field, rebuilt the "
             "bleachers and facade, and replaced the west parking lot with Gallagher Way, "
             "an office building and a hotel.",
        gaps="",
        grade="color20",
        layers=[
            L(P + "video-board-and-ivy-2024.jpg", "waveland", (0, 0, 980, 520),
              crop=(0.0, 0.05, 1.0, 0.72), focus=(0.4, 0.3)),
            L(R + "1988-2025/View_from_1038_W_Waveland.jpg", "waveland", (860, 0, 900, 440),
              crop=(0.0, 0.08, 1.0, 0.58), focus=(0.6, 0.5)),
            L(P + "bleacher-gate-dusk-2021.jpg", "waveland", (1660, 0, 740, 760),
              crop=(0.0, 0.12, 1.0, 0.92), focus=(0.5, 0.4)),
            L(P + "rooftop-view-sheffield-2024.jpg", "sheffield", (1740, 600, 660, 520),
              crop=(0.0, 0.1, 1.0, 1.0), focus=(0.6, 0.4)),
            L(R + "exterior/2021_addison_sheffield_51484052613.jpg", "addison",
              (1560, 1000, 840, 500), crop=(0.0, 0.1, 1.0, 1.0), focus=(0.4, 0.5)),
            L(R + "exterior/2025_grandstand_exterior_nov.jpg", "clark", (0, 960, 860, 540),
              crop=(0.0, 0.08, 1.0, 0.85), focus=(0.5, 0.4)),
            L(P + "west-facade-gallagher-way-2024.jpg", "clark", (0, 400, 680, 660),
              crop=(0.3, 0.0, 1.0, 0.55), focus=(0.6, 0.5)),
            L(R + "1988-2025/Wrigley_Field_NE.jpg", "aerial", (400, 300, 1640, 1200),
              crop=(0.02, 0.0, 1.0, 0.97), focus=(0.5, 0.6), feather=160, prio=3.5),
        ]),
]


# ---------------------------------------------------------------- image helpers

def lum(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def load_layer(layer):
    """Cover-crop the source into the layer's cell; float RGB 0..1."""
    x, y, w, h = layer["rect"]
    im = Image.open(os.path.join(ROOT, layer["file"])).convert("RGB")
    cx0, cy0, cx1, cy1 = layer["crop"]
    im = im.crop((round(cx0 * im.width), round(cy0 * im.height),
                  round(cx1 * im.width), round(cy1 * im.height)))
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    cw, ch = w / scale, h / scale
    fx, fy = layer["focus"]
    left = max(min(fx * sw - cw / 2, sw - cw), 0.0)
    top = max(min(fy * sh - ch / 2, sh - ch), 0.0)
    im = im.resize((w, h), Image.LANCZOS, box=(left, top, min(left + cw, sw), min(top + ch, sh)))
    if scale > 1.15:  # small source enlarged: soften the blockiness a touch
        im = im.filter(ImageFilter.GaussianBlur(min(1.2, (scale - 1) * 0.8)))
    return np.asarray(im, np.float32) / 255.0


def normalise(a, strength, lo=0.03, hi=0.97):
    """Pull each photo's luminance range toward a common black and white point."""
    l = lum(a)
    p1, p99 = np.percentile(l, [1.5, 98.5])
    if p99 - p1 < 1e-3:
        return a
    s = (hi - lo) / (p99 - p1)
    b = (a - p1) * s + lo
    return np.clip(a * (1 - strength) + b * strength, 0, 1)


def saturate(a, s):
    l = lum(a)[..., None]
    return np.clip(l + (a - l) * s, 0, 1)


def tone(a, shadows, highs):
    """Split-tone: multiply toward `shadows` in the darks and `highs` in the lights."""
    l = lum(a)[..., None]
    tint = np.asarray(shadows, np.float32) * (1 - l) + np.asarray(highs, np.float32) * l
    return np.clip(a * tint, 0, 1)


def prep(a, grade):
    """Per-photo treatment, before blending."""
    if grade == "sepia":
        a = normalise(a, 0.8)
        l = lum(a)
        l = l ** 1.05
        return np.repeat(l[..., None], 3, axis=2)
    if grade == "faded":
        a = normalise(a, 0.6, 0.05, 0.95)
        return saturate(a, 0.62)
    a = normalise(a, 0.5)
    return saturate(a, {"color90": 0.80, "color00": 0.88, "color20": 0.92}[grade])


def finish(a, grade):
    """Whole-canvas treatment, after blending."""
    if grade == "sepia":
        l = a[..., :1]
        dark = np.array([0.105, 0.085, 0.07], np.float32)
        light = np.array([0.965, 0.925, 0.845], np.float32)
        a = dark + (light - dark) * l
    elif grade == "faded":
        a = tone(a, (1.04, 1.0, 0.93), (1.03, 1.0, 0.90))
        a = a * 0.93 + 0.035
    elif grade == "color90":
        a = tone(a, (0.97, 1.0, 1.04), (1.04, 1.01, 0.94))
    elif grade == "color00":
        a = tone(a, (0.98, 1.0, 1.03), (1.03, 1.01, 0.96))
    else:
        a = tone(a, (0.97, 1.0, 1.04), (1.02, 1.01, 0.98))
    return a


def ramp(n, feather, at_start, at_end):
    """1-D weight: 1 in the middle, linear to 0 over `feather` px at each end that is not
    on the canvas border."""
    t = np.ones(n, np.float32)
    f = min(feather, n // 2)
    r = (np.arange(f, dtype=np.float32) + 0.5) / f
    if at_start:
        t[:f] = r
    if at_end:
        t[n - f:] = r[::-1]
    return t


def fresize(a, size, how=Image.BICUBIC):
    """Resize a float32 array (h,w) or (h,w,c) to size=(w,h)."""
    if a.ndim == 2:
        return np.asarray(Image.fromarray(np.ascontiguousarray(a, np.float32)).resize(size, how))
    return np.dstack([fresize(a[..., i], size, how) for i in range(a.shape[2])])


def down(a):
    k = np.array([1, 4, 6, 4, 1], np.float32) / 16
    pad = [(2, 2), (0, 0)] + [(0, 0)] * (a.ndim - 2)
    p = np.pad(a, pad, mode="edge")
    a = sum(k[i] * p[i:i + a.shape[0]] for i in range(5))
    pad = [(0, 0), (2, 2)] + [(0, 0)] * (a.ndim - 2)
    p = np.pad(a, pad, mode="edge")
    a = sum(k[i] * p[:, i:i + a.shape[1]] for i in range(5))
    return a[::2, ::2]


def up(a, shape):
    return fresize(a, (shape[1], shape[0]), Image.BILINEAR)


LEVELS = 6


def seam_noise(rng):
    """Smooth random field, about +-1, used to make the seams wander instead of running
    in straight lines."""
    n = rng.normal(0, 1, (7, 11)).astype(np.float32)
    return fresize(n, (W, H), Image.BICUBIC)


def build(era):
    """Multi-band (Laplacian pyramid) blend: every pixel is owned by the layer with the
    highest weight, fine detail switches at that seam, tone and colour melt across it."""
    rng = np.random.default_rng(1914)
    layers = era["layers"]
    weights = [np.full((H, W), 0.02, np.float32)]  # background owns what no photo covers
    canvases = [np.broadcast_to(BG, (H, W, 3)).astype(np.float32)]
    for layer in layers:
        x, y, w, h = layer["rect"]
        assert x >= 0 and y >= 0 and x + w <= W and y + h <= H, layer["rect"]
        img = prep(saturate(load_layer(layer) * layer["gain"], layer["sat"]), era["grade"])
        f = layer["feather"]
        m = np.minimum.outer(ramp(h, f, y > 0, y + h < H), ramp(w, f, x > 0, x + w < W))
        wt = np.zeros((H, W), np.float32)
        wt[y:y + h, x:x + w] = m * layer["prio"]
        wt *= np.exp(era.get("wander", 0.45) * seam_noise(rng))
        weights.append(wt)
        # extend the photo to the whole canvas by repeating its edges, so the coarse
        # pyramid levels have something sensible to read outside the cell
        canvases.append(np.pad(img, ((y, H - y - h), (x, W - x - w), (0, 0)), mode="edge"))
    owner = np.argmax(np.stack(weights), axis=0)
    del weights

    shapes = [(H, W)]
    for _ in range(LEVELS - 1):
        shapes.append(((shapes[-1][0] + 1) // 2, (shapes[-1][1] + 1) // 2))
    acc = [np.zeros(s + (3,), np.float32) for s in shapes]
    norm = [np.zeros(s, np.float32) for s in shapes]
    for i, img in enumerate(canvases):
        mask = (owner == i).astype(np.float32)
        if not mask.any():
            continue
        soft = Image.fromarray((mask * 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(era.get("soft", 7)))
        mask = np.asarray(soft, np.float32) / 255.0
        g = img
        for lv in range(LEVELS):
            if lv < LEVELS - 1:
                nxt = down(g)
                band = g - up(nxt, shapes[lv])
            else:
                band = g
            acc[lv] += band * mask[..., None]
            norm[lv] += mask
            if lv < LEVELS - 1:
                g = nxt
                mask = down(mask)
    out = acc[-1] / np.maximum(norm[-1], 1e-4)[..., None]
    for lv in range(LEVELS - 2, -1, -1):
        out = up(out, shapes[lv]) + acc[lv] / np.maximum(norm[lv], 1e-4)[..., None]
    out = finish(np.clip(out, 0, 1), era["grade"])

    # one soft vignette and one grain field over everything
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
    vig = 1 - 0.36 * np.clip((d - 0.45) / 0.55, 0, 1) ** 1.6
    out = out * vig[..., None]
    small = np.random.default_rng(1914).normal(0, 1, (H // 2, W // 2)).astype(np.float32)
    grain = fresize(small, (W, H), Image.BILINEAR)
    amt = {"sepia": 0.022, "faded": 0.012}.get(era["grade"], 0.010)
    out = out + grain[..., None] * amt
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))


def save_jpeg(im, path):
    for q in (85, 82, 79, 76, 73, 70, 66, 62):
        im.save(path, "JPEG", quality=q, optimize=True, progressive=True, subsampling="4:2:0")
        if os.path.getsize(path) <= MAX_BYTES:
            return q
    return q


def composite_license(licenses):
    sa = sorted({l for l in licenses if "SA" in l})
    if sa:
        newest = max(sa, key=lambda s: float(s.split()[-1]))
        return "CC BY-SA %s" % newest.split()[-1]
    by = sorted({l for l in licenses if l.startswith("CC BY")})
    if by:
        return "CC BY %s" % max(float(s.split()[-1]) for s in by)
    return PD


def main():
    only = set(sys.argv[1:])
    os.makedirs(OUT_DIR, exist_ok=True)
    meta = []
    for era in ERAS:
        path = os.path.join(OUT_DIR, era["id"] + ".jpg")
        if not only or era["id"] in only:
            q = save_jpeg(build(era), path)
            print("%s  %d layers  q%d  %d KB" % (era["id"], len(era["layers"]), q,
                                                  os.path.getsize(path) // 1024))
        sources = []
        for layer in era["layers"]:
            title, year, credit, lic, url = SRC[layer["file"]]
            sources.append(dict(file=layer["file"], title=title, year=year,
                                yearApprox=layer["file"] in APPROX, credit=credit,
                                license=lic, sourceUrl=url, side=layer["side"],
                                rect=list(layer["rect"])))
        meta.append(dict(
            id=era["id"], **{"from": era["frm"]}, to=era["to"], label=era["label"],
            image="eras/%s.jpg" % era["id"], width=W, height=H, note=era["note"],
            gaps=era["gaps"], license=composite_license([s["license"] for s in sources]),
            sources=sources))
    with open(JSON_OUT, "w") as fh:
        json.dump(meta, fh, indent=1, ensure_ascii=False)
        fh.write("\n")


if __name__ == "__main__":
    main()
