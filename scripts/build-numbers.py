"""Uniform numbers for the men in each year's featured game: adds `nums` ({Retrosheet id: number}) to public/data/plays/<year>.json, for the
scoreboards (src/scene/boards.ts) and the backs of the jerseys (src/scene/players.ts). From 1932, when the Cubs first wore numbers.

  python3 -I scripts/build-numbers.py <cache folder> [first year] [last year]         (after build-plays.mjs, which writes the files afresh)

For the Cubs to 1997, first research/catalog/uniform-numbers.json, read from the club's own media guides (how: scoreboard.md there; null: the
documents disagree). Then MLB's public stats service (statsapi.mlb.com), in this order: the box score of that very game; the man's roster
entry with that club on that date; the club's roster for that season. A number he wore for another club or in another year is never used,
and a man without a record gets none: the board then stays dark. Prints how many were found, and where two records differ."""
import sys, os, json, re, unicodedata, urllib.request, time
from concurrent.futures import ThreadPoolExecutor
cache = sys.argv[1]; first, last = (int(sys.argv[i]) if len(sys.argv) > i else d for i, d in ((2, 1932), (3, 2025))); os.makedirs(cache, exist_ok=True)
guides = json.load(open('research/catalog/uniform-numbers.json'))
def get(path):
    f = os.path.join(cache, re.sub(r'\W+', '_', path)[:180] + '.json')
    if not os.path.exists(f):
        for k in range(4):
            try: b = urllib.request.urlopen(urllib.request.Request('https://statsapi.mlb.com' + path, headers={'User-Agent': 'model-research/1.0'}), timeout=30).read(); break
            except OSError:
                if k == 3: raise
                time.sleep(2 ** k)
        json.loads(b); open(f, 'wb').write(b)
    return json.load(open(f))
bare = lambda s: re.sub(r'[^a-z ]', '', ''.join(c for c in unicodedata.normalize('NFD', re.sub(r'\b(Jr|Sr|II|III|IV)\b\.?', '', s)) if not unicodedata.combining(c)).lower().replace('-', ' ')).split()
n_ = lambda x: int(x) if x and re.fullmatch(r'\d{1,2}', str(x)) else None
def year(y):
    path = f'public/data/plays/{y}.json'
    if not os.path.exists(path): return None
    d = json.load(open(path)); i = d['id']; day = f'{i[3:7]}-{i[7:9]}-{i[9:11]}'
    G = [g for x in get(f'/api/v1/schedule?sportId=1&teamId=112&date={day}')['dates'] for g in x['games'] if g['teams']['home']['team']['id'] == 112 and g['officialDate'] == day]
    G = [g for g in G if len(G) == 1 or g.get('gameNumber') == max(1, int(i[11]))]
    if len(G) != 1: return y, 0, 0, [f'{y}: {len(G)} games found on {day}'], []
    box = get(f"/api/v1/game/{G[0]['gamePk']}/boxscore")['teams']; out, miss, odd = {}, [], []; men = {r[1]: (r[2], int(r[3])) for r in d['rec'] if r[0] in 'su'}
    for side, t in ((0, 'away'), (1, 'home')):
        P = list(box[t]['players'].values()); club = box[t]['team']['id']; R = {p['person']['id']: p.get('jerseyNumber') for p in get(f'/api/v1/teams/{club}/roster?season={y}&rosterType=fullSeason').get('roster', [])}
        E = {p['id']: p.get('rosterEntries', []) for p in get('/api/v1/people?personIds=' + ','.join(str(p['person']['id']) for p in sorted(P, key=lambda p: p['person']['id'])) + '&hydrate=rosterEntries')['people']}
        for rid, (name, s) in men.items():
            if s != side: continue
            told = guides.get(str(y), {}) if side else {}
            if rid in told:
                if told[rid] is None: miss.append(name)
                else: out[rid] = told[rid]
                continue
            w = bare(name); c = [p for p in P if ''.join(bare(p['person']['fullName'])) == ''.join(w)] or [p for p in P if bare(p['person']['fullName'])[-1:] == w[-1:]]
            if len(c) > 1: c = [p for p in c if bare(p['person']['fullName'])[0][:1] == w[0][:1]]
            if len(c) != 1: miss.append(f'{name} (not matched)'); continue
            k = c[0]['person']['id']; entry = {n_(e.get('jerseyNumber')) for e in E.get(k, []) if e['team'].get('id') == club and (e.get('startDate') or '0') <= day <= (e.get('endDate') or '9')} - {None}
            a = [n_(c[0].get('jerseyNumber')), entry.pop() if len(entry) == 1 else None, n_(R.get(k))]; known = [x for x in a if x is not None]
            if not known: miss.append(name); continue
            if len(set(known)) > 1: odd.append(f'{y} {name}: box {a[0]}, entry {a[1]}, season {a[2]}')
            out[rid] = known[0]
        twice = [n for n in set(out[r] for r in out if men[r][1] == side) if sum(out[r] == n and men[r][1] == side for r in out) > 1]
        for n in twice:  # two men of one side cannot wear the same: neither is trusted
            for r in [r for r in out if out[r] == n and men[r][1] == side]: odd.append(f'{y} {men[r][0]}: {n} twice in one side, left out'); miss.append(men[r][0]); del out[r]
    d['nums'] = out; json.dump(d, open(path, 'w'), separators=(',', ':'), ensure_ascii=False); return y, len(out), len(men), odd, miss
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(year, range(first, last + 1)):
        if r: print(r[0], f'{r[1]} of {r[2]}', *r[3], '| none for: ' + ', '.join(r[4]) if r[4] else '', sep='  ')
