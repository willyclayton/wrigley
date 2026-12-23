import { lampText, liveTexture, stripWords } from './boards';
import { clothMat, flagGeo, WIND_YAW } from './cloth';
import * as THREE from 'three';
import * as T from './textures';
import { blockText, sheetTex } from './texturesExt';
import { mat, sharedMat, steelMat } from './park';
import { glowTexture, nightGlow } from './daylight';
import { lampWords, WIN, winExtra, type WinPart } from './win';
import { hash } from './geom';

/** How the street side of the board is finished in a given year. */
export function boardBackEra(_year: number): 'plain' | 'drum' { return 'drum'; }
/** Paint of the street side by period, sampled from dated photographs (research/catalog/scoreboard.md 2.3). The sign is
 *  photographed from March 2003 on; before that its presence is inferred from its 1930s-40s construction. */
function backPaint(year: number): [string, string] {
  return year >= 2015 ? ['#cfcdc2', '#203455'] : year >= 2010 ? ['#9a9a9a', '#253c6e'] : year >= 2006 ? ['#aeb7bd', '#1f5fa5'] : ['#8a9da2', '#0f6079'];
}

/** Depth of the curved cladding behind the board at its centre, feet. */
const SAG = 6, W = 75, H = 27, D = 7;

/** The pennant on the street side: navy field edged in red, white staff, CHICAGO over CUBS in white block capitals.
 *  75 x 27 ft at 27.3 px per foot. Laid out from 2012 and 2018 photographs taken at Waveland and Sheffield. */
function pennantTexture(year: number, glow = false): THREE.CanvasTexture {
  const [pale, field] = backPaint(year), old = year < 2006;
  return T.canvasTex('sbPennant' + pale + field + (glow ? 'G' : ''), 2048, 738, (c, w, h) => {
    const F = w / 75;
    if (glow) { // the neon alone, for the night: the letters' tubes burn orange with a red edge (2017 night photograph)
      c.fillStyle = '#000000'; c.fillRect(0, 0, w, h); const x0 = 15.5 * F;
      c.save(); c.translate(x0 + 18.2 * F, 7.6 * F); c.rotate(0.03); blockText(c, 'CHICAGO', 0, 0, 3.2 * F, { gap: 0.5, weight: 0.2, color: '#ff8a2a' }); c.restore();
      c.save(); c.translate(x0 + 18.4 * F, 15.4 * F); blockText(c, 'CUBS', 0, 0, 9.5 * F, { gap: 0.12, weight: 0.25, slab: true, aspect: 0.66, color: '#ffb046', outline: '#ff3a1c', outlineW: F * 0.22 }); c.restore();
      return;
    }
    c.fillStyle = pale; c.fillRect(0, 0, w, h);
    // standing-seam cladding
    for (let x = 0; x < w; x += F * 2.5) { c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x + 2, 0, 2, h); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(0.12, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,36,30,0.14)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // pennant: hoist 19 ft tall at the left, swallow-tail fly at the right, about 44 ft long
    const x0 = 15.5 * F, x1 = 61.5 * F, yT0 = 2.6 * F, yB0 = 23.6 * F, yT1 = 6.4 * F, yB1 = 20.2 * F, notch = 54.5 * F, ym = (yT1 + yB1) / 2 + 0.3 * F;
    const shape = (grow: number) => { c.beginPath(); c.moveTo(x0 - grow, yT0 - grow); c.lineTo(x1 + grow * 2, yT1 - grow); c.lineTo(notch + grow, ym); c.lineTo(x1 + grow * 2, yB1 + grow); c.lineTo(x0 - grow, yB0 + grow); c.closePath(); };
    shape(F * 0.55); c.fillStyle = '#f1efe8'; c.fill();
    shape(F * 0.3); c.fillStyle = '#c3282f'; c.fill();
    shape(0); c.fillStyle = field; c.fill();
    c.save(); shape(-F * 0.55); c.strokeStyle = '#c3282f'; c.lineWidth = F * 0.16; c.stroke(); c.restore();
    // staff with a ball finial
    c.save(); c.translate(x0 - F * 1.1, (yT0 + yB0) / 2); c.rotate(-0.045); c.fillStyle = '#f4f2ea'; c.fillRect(-F * 0.33, -12.4 * F, F * 0.66, 25.2 * F); c.beginPath(); c.arc(0, -12.6 * F, F * 0.62, 0, 6.3); c.fill(); c.restore();
    // lettering, following the slight taper
    c.save(); c.translate(x0 + 18.2 * F, 7.6 * F); c.rotate(0.03); blockText(c, 'CHICAGO', 0, 0, 3.2 * F, { gap: 0.5, weight: 0.2, color: '#f4f2ea' }); c.restore();
    c.save(); c.translate(x0 + 18.4 * F, 15.4 * F); blockText(c, 'CUBS', 0, 0, 9.5 * F, { gap: 0.12, weight: 0.25, slab: true, aspect: 0.66, color: '#f4f2ea', outline: '#c3282f', outlineW: F * 0.14 }); c.restore();
    if (old) { for (let i = 0; i < 60; i++) { const x = (i * 97.3) % w, l = h * (0.2 + ((i * 37) % 60) / 100); const g2 = c.createLinearGradient(0, 0, 0, l); g2.addColorStop(0, 'rgba(70,60,45,0.16)'); g2.addColorStop(1, 'rgba(70,60,45,0)'); c.fillStyle = g2; c.fillRect(x, 0, 6 + (i % 5) * 3, l); } }
    T.speckle(c, w, h, 9000, 0.03, 5);
  }, false);
}

/** A strip bulging toward -z: from x = -w/2 to w/2, z = z0 - sag at the centre. u runs 0..1 as seen from behind. */
function bowed(w: number, sag: number, z0: number, y0: number, y1: number, seg = 28): THREE.BufferGeometry {
  const R = (w * w / 4 + sag * sag) / (2 * sag), half = Math.asin(w / 2 / R), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = -half + 2 * half * i / seg, x = -Math.sin(a) * R, z = z0 - sag + R - Math.cos(a) * R; // i = 0 is the viewer's left (+x)
    pos.push(x, y0, z, x, y1, z); uv.push(i / seg, 0, i / seg, 1);
    if (i < seg) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Flat cap closing a bowed strip against the plane z = z0. */
function bowCap(w: number, sag: number, z0: number, y: number, up: boolean, seg = 28): THREE.BufferGeometry {
  const R = (w * w / 4 + sag * sag) / (2 * sag), half = Math.asin(w / 2 / R), sh = new THREE.Shape();
  sh.moveTo(-w / 2, -z0); for (let i = 0; i <= seg; i++) { const a = half - 2 * half * i / seg; sh.lineTo(-Math.sin(a) * R, -(z0 - sag + R - Math.cos(a) * R)); }
  sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); if (!up) g.scale(1, 1, -1); g.translate(0, y, 0); return g;
}

/**
 * The centre-field scoreboard of 1937: 27 x 75 ft of sheet steel on a frame behind the top row of the bleachers.
 * Local frame: +z faces the plate, origin on the ground under the middle of the face.
 */
export function buildScoreboard(year: number, o: { home: string; vis: string }, steel: THREE.Material, chalk: THREE.Material, yaw = 0): THREE.Group {
  const sb = new THREE.Group();
  // face colour by era: olive before the 2010 repaint, darker blue-green after (research/catalog/scoreboard.md 3.2)
  const Y0 = 60.5, bodyCol = year >= 2010 ? 0x2f4a3f : year >= 1944 ? 0x4a5a45 : 0x6a3b2b, TOP = Y0 + H, back = boardBackEra(year);
  const plate = sharedMat('sbBody' + bodyCol, () => mat({ color: bodyCol, roughness: 0.6, metalness: 0.25, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.2, 0.2) }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), plate); body.position.set(0, Y0 + H / 2, -D / 2);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat({ map: T.scoreboardTexture(year, o.home, o.vis), roughness: 0.65, metalness: 0.15 })); face.position.set(0, Y0 + H / 2, 0.06);
  sb.add(body, face);
  // Each end of the box is a panel of stacked louvres, seven of about 3 x 2.5 ft down from the top (1977 photograph,
  // research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg): light grey then, dark green by about 2000
  // (2000c_front_oblique_waveland_wall.jpg). The change is put at the 1988 works, an assumption; the 1977 state is held back.
  {
    const grey = year < 1988, endT = T.canvasTex('sbEnd' + grey, 64, 256, (c, w, h) => {
      const ft = h / H; c.fillStyle = grey ? '#b7b8b1' : '#2c4a3d'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { const y = (1.2 + i * 3.1) * ft, x0 = (D - 3) / 2 * w / D;
        c.fillStyle = grey ? (i % 2 ? '#3b3d3a' : '#8e908a') : '#1a2a22'; c.fillRect(x0, y, 3 * w / D, 2.5 * ft);
        c.fillStyle = grey ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)'; for (let k = 1; k < 6; k++) c.fillRect(x0, y + k * 2.5 * ft / 6, 3 * w / D, 1); }
    }, false);
    const endM = sharedMat('sbEndM' + grey, () => mat({ map: endT, roughness: 0.7, metalness: 0.2 }));
    for (const sg of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(D, H), endM); e.position.set(sg * (W / 2 + 0.05), Y0 + H / 2, -D / 2); e.rotation.y = sg * Math.PI / 2; sb.add(e); }
  }

  if (back === 'drum') {
    // The street side is a shallow bowed wall of standing-seam sheet steel carrying the pennant sign.
    // The letters are outlined in neon tubes (seen in daylight from 2003) that burn orange-red after dark (2017 night photograph,
    // research/img/p2/scoreboard/2017_back_night_neon.jpg); lit at night from 2003, an assumption before 2017.
    const neon = year >= 2003;
    const skin = sharedMat('sbDrum' + backPaint(year).join('') + neon, () => { const m = mat({ map: pennantTexture(year), roughness: 0.55, metalness: 0.25 });
      if (!neon) return m; m.emissive = new THREE.Color(0xffffff); m.emissiveMap = pennantTexture(year, true); return nightGlow(m, 0, 1.6, 'emissiveIntensity', 'street'); });
    const capM = sharedMat('sbDrumCap', () => new THREE.MeshStandardMaterial({ color: 0x8f918b, roughness: 0.8, side: THREE.DoubleSide }));
    sb.add(new THREE.Mesh(bowed(W, SAG, -D, Y0 - 1.5, TOP + 0.6), skin));
    sb.add(new THREE.Mesh(bowCap(W, SAG, -D, TOP + 0.5, true), capM), new THREE.Mesh(bowCap(W, SAG, -D, Y0 - 1.4, false), capM));
    // the clock is one-sided: from the street only its dark red housing shows above the parapet
    if (year >= 1941) { const drum = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 3, 24), sharedMat('sbBeacon', () => mat({ color: 0x6e2a22, roughness: 0.7 }))); drum.rotation.x = Math.PI / 2; drum.position.set(0, TOP + 4.4, -2.6); sb.add(drum); }
  } else {
    // Before 2006: the bare back of the steel box, painted with the rest of the board; doors and a ladder up the middle
    const sheet = sharedMat('sbBackSheet' + bodyCol, () => mat({ color: year >= 1944 ? 0x2f6a4e : 0x7a4a38, map: sheetTex('#e4e6e0', 5), roughness: 0.65, metalness: 0.3 }));
    const b = new THREE.Mesh(new THREE.PlaneGeometry(W, H), sheet); b.position.set(0, Y0 + H / 2, -D - 0.06); b.rotation.y = Math.PI;
    const uv = b.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 8, uv.getY(i) * H / 8);
    sb.add(b);
  }

  // steel frame under the board: four bents of two legs, braced
  const legH = Y0 - 44, yL = Y0 - legH / 2;
  for (const x of [-32, -11, 11, 32]) for (const z of [-1, -6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1.2, legH, 1.2), steel); leg.position.set(x, yL, z); sb.add(leg); }
  for (const x of [-21.5, 0, 21.5]) for (const sg of [-1, 1]) { const br = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(21, legH), 0.5, 0.5), steel); br.position.set(x, yL, -1); br.rotation.z = sg * Math.atan2(legH, 21); sb.add(br); }

  // mast and yardarm: the flag at the masthead, three halyards of pennants below the yard (the standings, from 1938)
  const mz = -D / 2;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 40, 8), chalk); mast.position.set(0, TOP + 20, mz); // about 40 ft (2024, 2025)
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 26, 6), chalk); yard.rotation.z = Math.PI / 2; yard.position.set(0, TOP + 27, mz);
  sb.add(mast, yard);
  for (const sg of [-1, 1]) { const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 14.3, 4), chalk); stay.position.set(sg * 6.5, TOP + 30, mz); stay.rotation.z = sg * 1.137; sb.add(stay); }
  const cloth = (col: number) => sharedMat('flag' + col, () => clothMat({ color: col })), lie = WIND_YAW - yaw; // laid along the wind, whichever way the board faces
  { const us = new THREE.Mesh(flagGeo(7.5, 4.4, 1, 0, 2), sharedMat('usflagCloth' + (year < 1960), () => clothMat({ map: T.usFlagTexture(year < 1960 ? 48 : 50) }))); us.position.set(0.25, TOP + 37.6, mz); us.rotation.y = lie; sb.add(us); }
  if (year >= 1938) {
    // One pennant per National League club, a string per division, hung from the yardarm ends and (with three divisions) the
    // mast. Photographed: two strings of six, none on the mast, c.1983 (two six-club divisions, 1969-93); three strings in 1997
    // (5-5-4, 1994-97); 5-6-5 in 2006 and 2009 (1998-2012); 5-5-5 in 2013 and 2025. Before 1969 no photograph resolves them:
    // two strings of half the league each is an assumption (8 clubs to 1961, 10 to 1968).
    const strings = new THREE.Group(); strings.name = 'standings'; sb.add(strings);
    const per = year >= 2013 ? [5, 5, 5] : year >= 1998 ? [5, 6, 5] : year >= 1994 ? [5, 5, 4] : year >= 1969 ? [6, 0, 6] : year >= 1962 ? [5, 0, 5] : [4, 0, 4];
    const pal = [0x1d4f9f, 0x3a2a22, 0x1a1a1a, 0xc4422f, 0x3b2f7a, 0x2c6e4a, 0xd7a82a, 0x2f6fd0, 0xc8202f, 0xf2efe4, 0x1a1a1a, 0xe0562a, 0x6a1f2f, 0x17233f, 0x1b3f8f, 0xf2efe4];
    let n = 0;
    per.forEach((count, k) => { if (!count) return; const x = (k - 1) * 12.6, gap = count > 5 ? 2.9 : 3.3, low = TOP + 25 - (count - 1) * gap - 1.2; // six to a string hang closer, clear of the clock (2009)
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, TOP + 27 - low, 4), chalk); line.position.set(x, (TOP + 27 + low) / 2, mz); if (k !== 1) strings.add(line);
      for (let i = 0; i < count; i++) { const f = new THREE.Mesh(flagGeo(4.4, 1.8, 3 + n, 1), cloth(pal[n++ % pal.length])); f.position.set(x + 0.05, TOP + 25 - i * gap, mz); f.rotation.y = lie; strings.add(f); } });
  }
  // after a win (win.ts): the pennants come down, the W flag goes up at the yard's left end as seen from the seats (November 2016
  // photograph: no pennants, the flag at that end; 1977 the same), and from 1978 the blue light burns
  if (year >= WIN.flag) {
    const strings = sb.getObjectByName('standings'), white = year >= WIN.white, hoist = (t: number) => { const k = Math.min(1, Math.max(0, (t - 3) / 7)); return k * k * (3 - 2 * k); };
    const flag = winExtra(sb, () => { const f = new THREE.Mesh(flagGeo(8, 5.3, 6, 0, 2), sharedMat('winFlag' + white, () => clothMat({ map: T.winFlagTexture(white) }, true))); f.rotation.y = lie; f.position.set(-12.55, 0, mz); return f; }, (o, f) => { o.position.y = TOP + 3 + 21.2 * hoist(f.t); });
    const blue = year >= WIN.blue ? winExtra(sb, () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.16, 2.2) })), h = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]), new THREE.PointsMaterial({ map: glowTexture(), color: 0x1f5cff, size: 26, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 1 })); g.add(b, h); g.position.set(-15, TOP + 1.3, 0.4); return g; }) : null;
    const part: WinPart = f => { if (strings) { strings.position.y = f ? -26 * Math.min(1, f.t / 3) : 0; strings.visible = !f || f.t < 3; } flag(f); blue?.(f); };
    sb.userData.win = part;
  }
  // floodlights along the top edge, for night games
  if (year >= 2015) for (let i = 0; i < 14; i++) { const x = -35 + i * 70 / 13, l = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), mat({ color: 0xe9ebe8, roughness: 0.5 })); l.position.set(x, TOP + 1.6, 1.0); l.rotation.x = 0.35; sb.add(l); } // small LED floods and cameras on a light frame
  if (year >= 2015) { const fr = new THREE.Mesh(new THREE.BoxGeometry(72, 0.35, 0.35), mat({ color: 0xd8dbd8 })); fr.position.set(0, TOP + 1.0, 1.0); sb.add(fr); }
  if (year >= 1988 && year < 2015) for (let i = 0; i < 8; i++) { const x = (i < 4 ? -34 + i * 7.5 : 11.5 + (i - 4) * 7.5); const l = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.6), steelMat(0x9aa0a0)); l.position.set(x, TOP + 0.9, 1.2); l.rotation.x = 0.5; sb.add(l); }
  if (year >= 1988) { // a gallery along the foot of the face with a pipe rail (2024 photograph)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(W + 2, 0.4, 4.5), steel); deck.position.set(0, Y0 - 0.6, 1.6); sb.add(deck);
    const railM = sharedMat('sbRail', () => mat({ color: 0x2c4a3a, roughness: 0.6, metalness: 0.3 }));
    for (const y of [Y0 + 1.6, Y0 + 3.0]) { const r = new THREE.Mesh(new THREE.BoxGeometry(W + 2, 0.2, 0.2), railM); r.position.set(0, y, 3.8); sb.add(r); }
    for (let x = -W / 2 - 1; x <= W / 2 + 1.01; x += (W + 2) / 12) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), railM); p.position.set(x, Y0 + 1.3, 3.8); sb.add(p); }
  }
  if (year >= 1982 && year <= 2014) {
    // the message board hung under the face (research/catalog/scoreboard.md 172-174). 1982-87: an amber lamp matrix between two
    // lit ad panels, red with white "Budweiser" script and white with "BUD LIGHT" in a dark frame; scaled off the 75 ft face in
    // research/img/p2/scoreboard/1983_front_buckner_msgboard.jpg the three fill its width, about 22 + 28.5 + 22 ft by 5.8 ft
    // (the catalog's 14 ft panels are too small). 1988-2005: the matrix alone, about 30 x 5 ft (1995, 1997 photographs). From
    // 2006 a colour LED strip about 62 x 6 ft (2006 and 2009 photographs: 2006_batters-eye-lounge_169955527.jpg,
    // 2009_front_underarmour.jpg), a Cubs roundel at each end in 2009, held 2009-14. It gives the batter, as photographed in 1983 and 1988 (boards.ts stripWords).
    const era = year <= 1987 ? 'bud' : year <= 2005 ? 'amber' : year >= 2009 ? 'led9' : 'led';
    const [mw, mh] = era === 'bud' ? [73, 5.8] : era === 'amber' ? [30, 5] : [62, 6];
    const TW = era === 'amber' ? 1024 : 2048, tex = liveTexture(TW, Math.round(TW * mh / mw / 2) * 2, (c, w, h, now) => {
      const say = now ? stripWords(now) : null, words = (x: number, max: number) => { if (!say) return; if (say[1]) { lampText(c, say[0], x, h * 0.29, h * 0.46, max, '#ffa632', era === 'bud' ? 5 : 6); lampText(c, say[1], x, h * 0.74, h * 0.46, max, '#ffa632', era === 'bud' ? 5 : 6); } else lampText(c, say[0], x, h * 0.52, h * 0.6, max, '#ffa632', era === 'bud' ? 5 : 6); };
      const ft = w / mw; c.fillStyle = '#0d0c0b'; c.fillRect(0, 0, w, h);
      const dots = (x0: number, x1: number, col: string) => { c.fillStyle = col; for (let x = x0 + 3; x < x1 - 2; x += 4) for (let y = 3; y < h - 2; y += 4) if (hash(x * 7.3 + y * 13.1) < 0.06) c.fillRect(x, y, 2, 2); };
      if (era === 'bud') {
        const a = 22 * ft, b = (22 + 28.5) * ft;
        c.fillStyle = '#c8202e'; c.fillRect(2, 2, a - 6, h - 4); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `italic 700 ${Math.round(h * 0.6)}px Georgia, serif`; c.fillText('Budweiser', a / 2, h / 2 + 2, a * 0.86);
        c.fillStyle = '#f6f5f0'; c.fillRect(b + 4, 2, w - b - 6, h - 4); c.strokeStyle = '#1b1b1f'; c.lineWidth = h * 0.08; c.strokeRect(b + 4 + h * 0.12, h * 0.12, w - b - 6 - h * 0.24, h * 0.76);
        c.fillStyle = '#1b1b1f'; c.font = `800 ${Math.round(h * 0.52)}px Arial, sans-serif`; c.fillText('BUD LIGHT', (b + w) / 2 + 2, h / 2 + 2, (w - b) * 0.8);
        dots(a, b, 'rgba(255,170,40,0.25)'); words((a + b) / 2, b - a - 16);
      } else if (era === 'amber') { dots(0, w, 'rgba(255,170,40,0.2)'); words(w / 2, w - 30); }
      else {
        c.fillStyle = '#121a33'; c.fillRect(2, 2, w - 4, h - 4);
        if (era === 'led9') for (const x of [h * 0.7, w - h * 0.7]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, h / 2, h * 0.34, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#c8202e'; c.lineWidth = h * 0.08; c.beginPath(); c.arc(x, h / 2, h * 0.26, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#0e3386'; c.font = `800 ${Math.round(h * 0.2)}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CUBS', x, h / 2 + 1); }
        if (say) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#dfe4ff'; c.font = `800 ${Math.round(h * (say[1] ? 0.44 : 0.5))}px Arial, sans-serif`; c.fillText(say[0], w / 2, h * (say[1] ? 0.34 : 0.54), w * 0.7); c.font = `500 ${Math.round(h * 0.28)}px Arial, sans-serif`; if (say[1]) c.fillText(say[1], w / 2, h * 0.76, w * 0.7); }
      }
    });
    const glowM = sharedMat('sbMsgM' + tex.uuid, () => nightGlow(mat({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.4, roughness: 0.5 }), 0.4, 1.0, 'emissiveIntensity', 'street'));
    const msg = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 1.5), [mat({ color: 0x14110d }), mat({ color: 0x14110d }), mat({ color: 0x14110d }), mat({ color: 0x14110d }), glowM, mat({ color: 0x14110d })]);
    msg.position.set(0, Y0 - 0.4 - mh / 2, -0.8); sb.add(msg);
    const ww = era === 'bud' ? 28.5 : era === 'amber' ? 30 : 44; msg.userData.win = winExtra(msg, () => { const t = lampWords('CUBS WIN!!!', ww, mh); return new THREE.Mesh(new THREE.PlaneGeometry(ww, mh), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 2.2, roughness: 0.6 })); }, o => { o.position.set(era === 'bud' ? -0.25 : 0, 0, 0.78); });
  }
  sb.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'scoreboard'; m.castShadow = true; } });

  if (year >= 1941) {
    // the clock: ten feet across, on a low rounded housing; white face until the board went green
    const faceCol = year >= 1944 ? bodyCol : 0xf2efe4, markCol = year >= 1944 ? 0xf4f2ea : 0x1f4a36, CY = TOP + 4.4;
    const hump = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 5, 28, 1, false, -0.62, 1.24), plate); hump.rotation.set(Math.PI / 2, 0, 0); hump.position.set(0, TOP - 6.6, -2.6);
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.4, 40), mat({ color: faceCol, roughness: 0.6 })); clock.rotation.x = Math.PI / 2; clock.position.set(0, CY, -1.0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5, 0.22, 8, 40), mat({ color: bodyCol })); rim.position.set(0, CY, -0.3);
    const mk = mat({ color: markCol, roughness: 0.5 }); const parts: THREE.Mesh[] = [hump, clock, rim];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = new THREE.Mesh(new THREE.CircleGeometry(i % 3 === 0 ? 0.34 : 0.26, 12), mk); d.position.set(Math.sin(a) * 4.1, CY + Math.cos(a) * 4.1, -0.27); parts.push(d); }
    const hand = (len: number, wid: number, ang: number) => { const h = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.1), mk); h.position.set(Math.sin(ang) * len / 2, CY + Math.cos(ang) * len / 2, -0.26); h.rotation.z = -ang; parts.push(h); };
    hand(3.7, 0.3, 0.78); hand(2.5, 0.42, 1.05);
    for (const m of parts) { m.userData.feature = 'clock'; m.castShadow = true; sb.add(m); }
  }
  return sb;
}
