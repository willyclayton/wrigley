"""Fetch construction years for the far city's high-rises from the City of Chicago's Building Footprints dataset
(data.cityofchicago.org, syp8-uezg), by the chicago:building_id OpenStreetMap carries on most outlines.

Usage: python3 -I scripts/towers-dates.py      writes research/osm/chicago-footprints.json

Kept fields: name, year_built, stories, units. year_built 0 means the city has no year. Towers the dataset cannot date
get their year in research/catalog/towers.json, with its source (permits, an address lookup, a photograph).
"""
import json, time, urllib.parse, urllib.request

T = json.load(open('research/osm/towers-osm.json'))['towers']
ids = sorted({t['tags'].get('chicago:building_id') or t.get('ptags', {}).get('chicago:building_id') for t in T} - {None})
out = {}
for i in range(0, len(ids), 60):
    chunk = ids[i:i + 60]
    q = {'$select': 'bldg_id,bldg_name1,year_built,stories,no_of_unit', '$where': 'bldg_id in(' + ','.join("'%s'" % c for c in chunk) + ')', '$limit': '1000'}
    req = urllib.request.Request('https://data.cityofchicago.org/resource/syp8-uezg.json?' + urllib.parse.urlencode(q), headers={'User-Agent': 'wrigley-model-research/1.0'})
    for r in json.load(urllib.request.urlopen(req, timeout=60)):
        out[r['bldg_id']] = dict(name=r.get('bldg_name1', '').strip(), year_built=int(r.get('year_built') or 0), stories=int(r.get('stories') or 0), units=int(r.get('no_of_unit') or 0))
    time.sleep(1.5)
json.dump(dict(note='City of Chicago, Building Footprints (syp8-uezg), fetched by scripts/towers-dates.py. Keys are bldg_id.', buildings=out),
          open('research/osm/chicago-footprints.json', 'w'), indent=0, sort_keys=True)
print(len(ids), 'ids,', len(out), 'found,', sum(1 for r in out.values() if r['year_built']), 'with a year')
