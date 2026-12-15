"""Builds research/dimensions.json. Every value is tagged; nothing is interpolated silently.
basis: 'documented' = a cited source gives the value for that season/era;
       'carried'    = no source for that exact season, value carried from the nearest documented season of the same configuration."""
import json
S={ 'WP':'en.wikipedia.org/wiki/Wrigley_Field (infobox, Dimensions, Seating capacity table; read Dec 2026)',
    'WPH':'en.wikipedia.org/wiki/History_of_Wrigley_Field (read Dec 2026)',
    'SELTER':'Ron Selter, "Early Wrigley Field: Weeghman Park, 1914-23", SABR Baseball Research Journal 2007, sabr.org/journal/article/early-wrigley-field-weeghman-park-1914-23/ (via WebSearch excerpts only)',
    'GC':'Philip Lowry, Green Cathedrals, as quoted by Selter/SABR and by academickids.com mirror of old Wikipedia (via WebSearch excerpts only)',
    'SEAM':'Seamheads Ballparks Database, seamheads.com/ballparks/ballpark.php?parkID=CHI11 and year.php pages (via WebSearch excerpts: 1930, 1960-2025 rows)',
    'CLEM':"Clem's Baseball, andrewclem.com/Baseball/WrigleyField.html and Dimensions.html (via WebSearch excerpts only)",
    'LANDMARK':'City of Chicago Landmark Designation Report, Wrigley Field (via WebSearch excerpt)',
    'SABRGAME21':'SABR Games Project, Aug 9 1921 recap (via WebSearch excerpt)',
    'MLB':'mlb.com/cubs/ballpark/information/history (cited by Wikipedia infobox)',
    'PHOTO':'research/heights.md photo measurement (c27, Sept 28 2024)'}
cap=[(1914,1914,14000),(1915,1922,15000),(1923,1926,20000),(1927,1927,38396),(1928,1937,40000),(1938,1938,38396),(1939,1940,38000),(1941,1948,38396),(1949,1950,38690),(1951,1964,36755),(1965,1971,36644),(1972,1972,37702),(1973,1981,37741),(1982,1985,37272),(1986,1986,38040),(1987,1988,38143),(1989,1989,39600),(1990,1993,38711),(1994,1997,38765),(1998,2000,38884),(2001,2001,39059),(2002,2003,39111),(2004,2004,39345),(2005,2005,39538),(2006,2006,41118),(2007,2008,41160),(2009,2010,41210),(2011,2011,41159),(2012,2012,41009),(2013,2013,41019),(2014,2014,41072),(2015,2015,40929),(2016,2016,41268),(2017,2025,41649)]
def capacity(y): return next(c for a,b,c in cap if a<=y<=b)
seasons={}
for y in range(1914,2026):
    s=dict(lf=None,lcf=None,cf=None,rcf=None,rf=None,backstop=None,capacity=capacity(y),walls=[],sources=['WP capacity table'],basis={},alternates={},notes=[],confidence='')
    if y==1914:
        s.update(lf=327,cf=None,rf=298,backstop=62)
        s['basis']=dict(lf='documented (Selter estimate; from ~Apr 28 1914, after fence moved back ~25 ft)',rf='documented (Selter: 298/299 throughout 1914-22)',backstop='documented (Selter estimate)')
        s['alternates']=dict(lf={'opening day Apr 23 1914 (Selter est.)':302,'Green Cathedrals':[345,310,327],'Landmark report':310,'Wikipedia History':'"quite short"; fence moved back "some 25 feet" after first home series'},
                             cf={'Selter est. dead CF opening day':376,'Selter left of dead CF':406,'Green Cathedrals':440,'Landmark report':440,'Wikipedia History (CF corner)':'nearly 450'},
                             rf={'Green Cathedrals Apr 1914':356,'Green Cathedrals Jun 1914':345,'Landmark report':316,'Wikipedia History':'around 300'})
        s['mid_season_changes']=[{'date':'1914-04-23','event':'park opens; LF ~302 (Selter) / 310 (Landmark, GC)'},{'date':'by 1914-04-28','event':'LF fence moved back ~25 ft to ~327 after home-run barrage in first series (Selter; Wikipedia History)'},{'date':'1914-06','event':'Green Cathedrals lists RF 356 -> 345; Selter disputes any RF change (298/299 all along)'}]
        s['walls']=[{'segment':'lf','height':None,'note':'wooden fence with scoreboard; height not found'},{'segment':'rf','height':10,'note':'brick wall on Sheffield, "about 10 feet" per SABR 1921 game recap; value carried back to 1914'}]
        s['sources']+=['SELTER','GC','LANDMARK','WPH']; s['confidence']='low: sources conflict by up to 50 ft; CF undocumented by a reliable survey'
    elif 1915<=y<=1922:
        s.update(lf=327,cf=None,rf=298,backstop=None)
        s['basis']=dict(lf='carried (Selter 327 from 1914; no per-season source retrieved)',rf='documented (Selter: 298/299 through 1922; GC 298 for 1921)',backstop='not documented for these seasons (62 in 1914 per Selter)')
        s['alternates']=dict(lf={'SABR Games Project 1921 recap':343},cf={'Green Cathedrals / 1921 recap':440},rf={'Green Cathedrals 1915':321,'Green Cathedrals 1921':298},capacity={'Wikipedia History (after 1915 LF bleachers)':18000,'Wikipedia capacity table':15000})
        rfh=22 if y>=1917 else 10
        s['walls']=[{'segment':'lf','height':None,'note':'wooden bleachers from LF corner to CF built before 1915 season (Wikipedia History; Clem)'},{'segment':'rf','height':rfh,'note':'brick wall ~10 ft; a 10-ft screen added on top in mid-season 1916 -> ~22 ft (Selter estimate). SABR 1921 recap still says "about 10 feet": conflict'}]
        if y==1915: s['mid_season_changes']=[{'date':'before 1915 season','event':'RC jury-box bleachers removed, seminary buildings razed, wooden LF-to-CF bleachers built, scoreboard moved to CF (Wikipedia History)'}]
        if y==1916: s['mid_season_changes']=[{'date':'mid-season 1916','event':'10-ft screen added atop RF wall (Selter)'}]; s['walls'][1]['height']=None; s['walls'][1]['note']+=' (10 ft before, ~22 ft after the mid-1916 change)'
        s['sources']+=['SELTER','GC','WPH','SABRGAME21','CLEM']; s['confidence']='low'
    elif 1923<=y<=1925:
        s.update(lf=325,cf=447,rf=318,backstop=None)
        s['basis']=dict(lf='documented (Selter)',cf='documented (Selter)',rf='documented (Selter; GC 318 for 1923)',backstop='not documented (62 in 1914 and in Seamheads 1930)')
        s['alternates']=dict(lf={'Wikipedia History (plan)':320},cf={'Wikipedia History (plan)':446},rf={'RF to outer wall before inner fence (WebSearch excerpt of SABR/landmark)':360,'another excerpt':321},capacity={'Wikipedia History':31000,'Landmark report / Wikipedia table':20000})
        s['walls']=[{'segment':'lf','height':None,'note':'steel-framed wooden bleachers LF corner to CF'},{'segment':'rf','height':None,'note':'new RF bleachers / inner fence'}]
        if y==1923: s['mid_season_changes']=[{'date':'Dec 1922 - Apr 1923','event':'grandstand cut in three, plate section rolled ~60 ft west, LF section ~100 ft NW; field lowered ~3 ft (Clem; one excerpt says 4 ft); diamond rotated 3 deg (Wikipedia) / ~4 deg (Selter excerpt) counter-clockwise; new LF and RF bleachers'}]
        if y==1925:
            s['mid_season_changes']=[{'date':'1925-08-05 to 1925-09-03','event':'LF half of the left-field bleachers demolished; ground-rule doubles into the work zone; LF line becomes 364 ft to the outer wall from Sept 3 (Wikipedia History)'}]
            s['alternates']['lf']['from 1925-09-03']=364
        s['sources']+=['SELTER','GC','WPH','LANDMARK']; s['confidence']='medium-low: only LF/CF/RF documented, capacity disputed (20,000 vs 31,000)'
    elif 1926<=y<=1937:
        s.update(lf=364,lcf=364,cf=440,rcf=354,rf=321,backstop=62 if y==1930 else None)
        s['basis']=dict(lf='documented (Wikipedia History: 364 from Sept 1925; Seamheads 1930)',lcf='documented only as early-1930s posted markers: 364 at corner of bleachers, 372 against outer wall',cf='documented as early-1930s marker "deep center field corner, 440"',rcf='documented as early-1930s marker 354',rf='documented 321 (GC from 1928; Seamheads 1930; early-1930s marker). For 1926-27 GC implies 318',backstop='62 documented for 1930 only (Seamheads)')
        s['alternates']=dict(lcf={'outer wall marker':372,'Seamheads 1930 LCF':361},cf={'Seamheads 1930 CF':436,'Seamheads 1930 deepest RCC':447},rcf={'Seamheads 1930 RCF':383},rf={'GC 1923-27':318})
        if y in (1926,1927): s['rf']=318; s['basis']['rf']='documented (GC: 318 until 1928) - Seamheads/markers give 321 from 1928'
        s['walls']=[{'segment':'lf','height':16,'note':'Seamheads 1930; outer brick wall after bleacher removal'},{'segment':'lcf','height':11,'note':'Seamheads 1930'},{'segment':'cf','height':11,'note':'Seamheads 1930'},{'segment':'rcf','height':11,'note':'Seamheads 1930'},{'segment':'rf','height':16,'note':'Seamheads 1930'}]
        if y!=1930: s['notes'].append('wall heights and marker distances are carried from the 1930 / early-1930s documentation; not confirmed season by season')
        if y==1927: s['mid_season_changes']=[{'date':'1927 season','event':'upper deck open on third-base side only; park renamed Wrigley Field'}]
        if y==1928: s['mid_season_changes']=[{'date':'1928 season','event':'upper deck completed on first-base side (capacity 40,000)'}]
        if y==1937:
            s['mid_season_changes']=[{'date':'summer 1937','event':'bleachers rebuilt in concrete/brick behind a temporary fence'},{'date':'1937-09-04','event':'new bleachers and scoreboard unveiled: 355 / 368 / 400 / 368 / 353 (Wikipedia History). Ivy planted afterwards'}]
            s['alternates']['from 1937-09-04']=dict(lf=355,lcf=368,cf=400,rcf=368,rf=353)
        s['sources']+=['WPH','SEAM','GC']; s['confidence']='medium for LF/RF, low for LCF/CF/RCF and wall heights'
    else:
        s.update(lf=355,lcf=368,cf=400,rcf=368,rf=353)
        s['basis']=dict(lf='documented',lcf='documented (marked)',cf='documented (marked; deepest point, right of true CF)',rcf='documented (marked)',rf='documented')
        s['alternates']=dict(unmarked={'LF well (Turkin & Thompson 1951; Seamheads SLF)':357,'RF well (Seamheads SRF)':363,'true straightaway CF (Wikipedia estimate)':390,'closest point, front of LF well (Wikipedia)':360,'Seamheads LCF':363,'Seamheads RCF':381,'Seamheads RCC (deepest)':407},lf={'excerpt: 355 ft 7 in':355.58},cf={"Clem Dimensions table (parenthesised, non-standard marker position)":395},lcf={'Clem (parenthesised)':352})
        corner=15 if y<2015 else 11
        s['walls']=[{'segment':'lf_corner','height':corner},{'segment':'bleachers_lf_to_rf','height':11.5},{'segment':'rf_corner','height':corner}]
        s['alternates']['walls']={'Seamheads (all years 1930-2025)':'16 / 11 / 11 / 11 / 16','Clem Dimensions table':'11 / 11 / 11','Wikipedia infobox (2025)':'bleachers 11 ft 6 in, corners 15 ft','Wikipedia text':'corner walls reduced from 15 to 11 ft before 2015; signage above is not in play'}
        if y>=2015: s['notes'].append('corner height 11 ft follows the Wikipedia text (citing Clem) and is supported by our 2024 photo measurement (LF corner masonry 11 +/- 0.7 ft, with a ~7 ft sign panel above); Wikipedia infobox, MLB.com and Seamheads still list 15-16 ft')
        if y>=1970: s['notes'].append('wire basket along the top of the bleacher wall since 1970')
        if y>=2008: s['notes'].append('infield lowered 14 in. in the 2007-08 drainage rebuild (Wikipedia History)')
        if y>=2004: s['backstop']=55; s['basis']['backstop']='documented ("as of 2004", Wikipedia citing Seamheads; Seamheads 2019/2025 rows; Clem)'
        else: s['basis']['backstop']='not documented per season: 60 ft (Wikipedia infobox, 2008 revision) and 60.5 ft (older media guides via fan wikis) appear without dates; 62 in 1930'
        if y==1938: s['mid_season_changes']=[{'date':'1938','event':'no dimension change; ivy takes hold (sources disagree whether planted Sept 1937 or April 1938)'}]
        s['sources']+=['WP','WPH','SEAM','CLEM','MLB']+(['PHOTO'] if y>=2015 else [])
        s['confidence']='high for the five posted distances; medium for corner wall height; backstop '+('medium' if y>=2004 else 'undocumented')
    seasons[str(y)]=s
out={'units':'feet','generated':'2026-12-15','source_key':S,
 'caveats':['Only wikipedia/wikimedia were directly readable; SABR, Seamheads, Clem, Green Cathedrals and the Landmark report were read through web-search excerpts, not full pages. Treat their figures as leads to verify.',
            'null = no source found for that season. "carried" in basis = same configuration assumed, flagged explicitly.'],
 'seasons':seasons,
 'home_plate_shifts':[
  {'year':1923,'feet':60,'direction':'west (toward Clark St., away from right field / Sheffield Ave.): the pre-1923 plate was about 60 ft east of today\'s, "in the vicinity of the first base coaches box" - roughly (+60, 0) in the model\'s field coordinates','source':'WPH; SELTER (excerpt: "about 60 feet to the west")','confidence':'medium (round number, no survey)'},
  {'year':1923,'feet':None,'direction':'field lowered 3 ft (Clem) or 4 ft (WebSearch excerpt attributed to SABR)','source':'CLEM; SELTER','confidence':'low - conflict'},
  {'year':1937,'feet':None,'direction':'no home-plate move documented in any source reached; LF 364->355 and RF 321->353 came from rebuilding the bleachers and removing the RF inner bleachers (+32 ft at the RF line, -6 ft at the LF line per a search excerpt)','source':'WPH; search excerpts','confidence':'low - absence of evidence only'},
  {'year':1938,'feet':None,'direction':'none documented. Backstop figures fall from 62 (1930) to 60/60.5 (undated) to 55 (2004+), which would be consistent with added box-seat rows rather than a plate move, but no source says so','source':'SEAM; WP','confidence':'low'}],
 'foul_line_bearing':{'changes':[{'year':1923,'rotation_deg':3,'sense':'counter-clockwise (seen from above)','alternate':'about 4 degrees "to the left" (Selter excerpt)','source':'WPH; SELTER'}],'note':'No source reports any rotation in 1914-22 or after 1923 (including 1937-38). So 1914-22 lines were ~3-4 deg clockwise of today\'s; 1923-2025 bearing constant.'}}
json.dump(out,open('/home/user/wrigley/research/dimensions.json','w'),indent=1)
print(len(seasons))
