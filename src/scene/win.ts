import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SONG_UP, holdsFlag, humansReady, palmIn } from './humans';
import { crowdSong, crowdWave, personNumber, walkClock, type CrowdInfo, type Near } from './seating';
import * as T from './textures';

// A win at Wrigley, as it went in the year on show (the W button). What each year has, and how we know:
//  - about 1938: a W flag goes up over the centre-field scoreboard after a win. "Before the 1938 season" is the team
//    historian's account (baseballhall.org, "Fly the W"); the day is not known. A white W on blue (1977 photograph,
//    research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg) until the early 1980s, a blue W on white since
//    (en.wikipedia.org/wiki/Cubs_Win_Flag; 2016_back_from_redline_W.jpg). Drawn reversed from 1983, an assumption.
//  - 1978: a blue light on the scoreboard for a win (the same article). Where on the top edge it stands is an assumption.
//  - 1982: the message boards say so: "CUBS WIN!!!" under the scoreboard and "CUBS WIN!!" on the marquee on 5 September 1997
//    (research/img/p2/interior/1997_message-board-cubs-win_19970905-11.jpg, p2/facade-old/1997_marquee_close_6027355407.jpg),
//    "CUBS WIN!" on the marquee in 2024 (p2/facade-new/2024_marquee-cubs-win_54300316640.jpg). Other years take the nearest.
//    The video boards of 2015 are given the marquee's words and the flag, an assumption: no photograph shows them after a win.
//  - 2007: the crowd stays to sing Steve Goodman's 1984 song after every home win (mlb.com "The rich history behind the iconic
//    'Go, Cubs, Go'"; en.wikipedia.org/wiki/Go,_Cubs,_Go).
//  - 2023: the new LED floodlights flash along with it, and make a W: first seen after the walk-off win of 10 April 2023
//    (bleachernation.com, same day). The order of the patterns is made up. Drawn slower than three flashes a second.
//  - W flags held up in the crowd are drawn from 2015, about one to forty-five people: the year and the share are assumptions.

/** Beats a minute of the recording (Spotify's catalogue: 99.7), which the crowd and the lights keep. */
export const BPM = 99.7;
export const WIN = { flag: 1938, white: 1983, blue: 1978, words: 1982, sing: 2007, lights: 2023, hands: 2015 };

/** One moment of the celebration. `t` seconds since it began, `beat` of the song, `w` how far the racks show a W. */
export interface WinFrame { t: number; beat: number; w: number }
/** Attached to an object as userData.win: draws its part of the celebration; null puts everything back. */
export type WinPart = (f: WinFrame | null) => void;
export function winParts(root: THREE.Object3D): WinPart[] { const l: WinPart[] = []; root.traverse(o => { if (o.userData.win) l.push(o.userData.win as WinPart); }); return l; }
/** An object made the first time it is wanted, and shown only during the celebration. */
export function winExtra(parent: THREE.Object3D, make: () => THREE.Object3D, move?: (o: THREE.Object3D, f: WinFrame) => void): WinPart {
  let o: THREE.Object3D | null = null;
  return f => { if (!f) { if (o) o.visible = false; return; } if (!o) { o = make(); o.traverse(x => { x.userData.feature ??= parent.userData.feature; x.raycast = () => {}; }); parent.add(o); } o.visible = true; move?.(o, f); };
}
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const PUNCH = (k: number) => k * 1.35; // a flash is set a little over the steady light, or the eye reads only the dark between
/** The light show: how bright each of the six banks burns (0-2 down the third-base side from home, 3-5 the first-base side), and
 *  the W. `calm`, for people who ask for less motion: a slow swell and no flashing. */
export const SHOW = 75, W_AT = 59; // beats in one round of the show, and the one in the middle of the W
export function lightShow(t: number, beat: number, calm: boolean): { bank: number[]; w: number } {
  const all = (k: number) => Array(6).fill(k) as number[]; if (t < 5) return { bank: all(1), w: 0 };
  if (calm) { const w = ss(9, 12, t) * (1 - ss(20, 23, t)); return { bank: all((0.86 + 0.14 * Math.sin(t * 0.8)) * (1 - 0.85 * w)), w }; }
  const b = (beat % SHOW + SHOW) % SHOW, n = Math.floor(b), f = b - n, round = (i: number) => (i < 3 ? 2 - i : i), edge = ss(0, 0.12, f);
  if (b < 18) { const k = (i: number, m: number) => ((i < 3 ? 0 : 1) === m % 2 ? 1 : 0.04); return { bank: [0, 1, 2, 3, 4, 5].map(i => k(i, n - 1) + (k(i, n) - k(i, n - 1)) * edge).map(PUNCH), w: 0 }; }       // one side, then the other
  if (b < 38) return { bank: [0, 1, 2, 3, 4, 5].map(i => { const a = ((b - 18) * 1.5 - round(i)) % 6, d = a < 0 ? a + 6 : a; return 0.03 + 0.97 * (d < 1 ? ss(0, 0.2, d) : Math.exp(-(d - 1) * 1.1)); }).map(PUNCH), w: 0 };        // round the roof
  if (b < 50) return { bank: all(0.06 + 0.94 * (f < 0.1 ? f / 0.1 : Math.exp(-(f - 0.1) * 3.2))).map(PUNCH), w: 0 };                                                                                                    // all, on the beat
  if (b < 68) { const w = ss(50, 50.6, b) * (1 - ss(67.4, 68, b)); return { bank: all(1 - 0.95 * w), w }; }                                                                                                   // the W
  return { bank: all(1), w: 0 };
}

/** A W in the lamps of a rack, three rows of round lamps: nine columns of them. `pitch`: feet from lamp to lamp. */
/** xs: where the nine columns of lamps it is written on stand. */
export function rackW(xs: number[], pitch: number, h: number): THREE.Mesh {
  const tex = T.canvasTex('rackW', 576, 192, (c, w, hh) => {
    c.clearRect(0, 0, w, hh); const s = w / 9;
    ['X...X...X', '.X.X.X.X.', '..X...X..'].forEach((r, j) => r.split('').forEach((ch, i) => { if (ch !== 'X') return; const x = (i + 0.5) * s, y = (j + 0.5) * s, g = c.createRadialGradient(x, y, 2, x, y, s * 0.7); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.42, 'rgba(255,250,235,1)'); g.addColorStop(0.6, 'rgba(255,240,210,0.35)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 0.7, 0, 7); c.fill(); }));
  }, false);
  const m = new THREE.Mesh(mergeGeometries(xs.map((x, i) => { const p = new THREE.PlaneGeometry(pitch, h), uv = p.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i) / 9); p.translate(x, 0, 0); return p; }))!, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); m.renderOrder = 7; return m;
}

/** Words on a board of amber lamps, as under the scoreboard in 1997. */
export function lampWords(words: string, w: number, h: number): THREE.CanvasTexture {
  return T.canvasTex('lampWords' + words + w, Math.round(w * 32), Math.round(h * 32), (c, W, H) => {
    c.fillStyle = '#0d0c0b'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff9a26'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(H * 0.8)}px "Arial Narrow", Arial, sans-serif`; c.fillText(words, W / 2, H * 0.54, W * 0.9);
    c.fillStyle = 'rgba(13,12,11,0.82)'; for (let x = 0; x < W; x += 8) c.fillRect(x, 0, 2, H); for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 2);
  }, false);
}
/** The video boards after a win: the marquee's words of 2024 beside the W flag. */
export function winBoardTexture(): THREE.CanvasTexture {
  return T.canvasTex('winBoard', 1024, 448, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#123a92'); g.addColorStop(1, '#071a45'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.drawImage(T.winFlagTexture(true).image as HTMLCanvasElement, 46, h / 2 - 124, 372, 248);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 168px "Arial Narrow", Arial, sans-serif'; c.fillText('CUBS', 716, h / 2 - 78, 520); c.fillText('WIN!', 716, h / 2 + 92, 520);
  }, false);
}

/** W flags held up in the crowd (from 2015, holdsFlag): each hangs by its top corners from two raised hands and sways with whoever
 *  holds it; nobody waves one on a stick. For the people drawn in detail the hands are their own (humans.ts, pose `hold`); for the rest
 *  the flag brings a pair of arms. `most`: how many are drawn. The mesh's userData.follow keeps up with who is near. */
export function handFlags(root: THREE.Object3D, most: number): THREE.InstancedMesh | null {
  const near = root.userData.near as Near | undefined, far: THREE.InstancedMesh[] = near?.far ?? []; if (!far.length) root.traverse(o => { if (o.userData.crowd) far.push(o as THREE.InstancedMesh); });
  const M = new THREE.Matrix4(), inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), who: { id: number; m: THREE.Matrix4; skin: [number, number, number] }[] = [];
  far.forEach((f, k) => { const info = f.userData.crowd as CrowdInfo, a = f.instanceMatrix.array, skin = f.geometry.getAttribute('iSkin')?.array; if (info.close) return; f.updateWorldMatrix(true, false);
    for (let i = 0; i < f.count; i++) {
      if (!holdsFlag(personNumber(a, i * 16), info.pose, info.year)) continue; f.getMatrixAt(i, M); const id = k * 65536 + i;
      const t = near?.taken.get(id); if (t) [0, 1, 2, 4, 5, 6, 8, 9, 10].forEach((q, j) => { M.elements[q] = t[j]; }); // drawn in detail just now: its own matrix is kept there
      if (Math.abs(M.determinant()) > 1e-4) who.push({ id, m: M.clone().premultiply(f.matrixWorld).premultiply(inv), skin: skin ? [skin[i * 3], skin[i * 3 + 1], skin[i * 3 + 2]] : [0.45, 0.27, 0.18] });
    } });
  if (!who.length) return null; const step = Math.max(1, who.length / most), pick = Array.from({ length: Math.min(most, who.length) }, (_, i) => who[Math.floor(i * step)]), n = pick.length;
  // the cloth: across from -1 to 1, down from 0 to 1; then the arms: along from the shoulder, which side (aArm.x), and that they are arms (aArm.y)
  const g = new THREE.PlaneGeometry(2, 1, 14, 5); g.translate(0, -0.5, 0); const pos = [...g.attributes.position.array], uv = [...g.attributes.uv.array], idx = [...g.index!.array], arm: number[] = Array(pos.length / 3 * 2).fill(0);
  for (const s of [-1, 1]) for (let q = 0; q < 4; q++) { const b = pos.length / 3; for (const [e, l] of [[q, 0], [q + 1, 0], [q + 1, 1], [q, 1]]) { const t = e * Math.PI / 2 + 0.785; pos.push(Math.cos(t), l, Math.sin(t)); uv.push(0, 0); arm.push(s, 1); } idx.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); all.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); all.setAttribute('aArm', new THREE.Float32BufferAttribute(arm, 2)); all.setIndex(idx);
  const H0 = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), H1 = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), K = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); all.setAttribute('iH0', H0); all.setAttribute('iH1', H1); all.setAttribute('iSkin', K); pick.forEach((p, i) => K.setXYZ(i, ...p.skin));
  const mt = new THREE.MeshStandardMaterial({ map: T.winFlagTexture(true), side: THREE.DoubleSide, roughness: 0.85 });
  mt.onBeforeCompile = sh => {
    sh.uniforms.uSong = crowdSong; sh.uniforms.uWave = crowdWave; sh.uniforms.uWind = walkClock;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${SONG_UP}
uniform float uWind; attribute vec2 aArm; attribute vec4 iH0, iH1; attribute vec3 iSkin; varying vec4 vArm;
/** The cloth, u across and d down, hung from hands h: it sags a little between them, and its folds deepen toward the free edge. */
vec3 heldCloth(float u, float d, vec3 h, float ph) {
  float f = 0.55 * sin(u * 6.1 + ph) + 0.32 * sin(u * 11.7 - ph * 1.7 + 0.5 * sin(uWind * 1.1 + ph)), sw = sin(uWind * 1.6 + ph + u * 1.1);
  return vec3(u * (h.x + 0.16) * (1.0 - 0.05 * d) + 0.05 * d * sin(uWind * 1.2 + ph), h.y + 0.12 - 0.15 * (1.0 - u * u) * (1.0 - 0.4 * d) - 1.95 * d * (h.x / 1.5), h.z + 0.10 + (0.03 + 0.12 * d) * f + d * (0.10 * sw + 0.06));
}`)
      .replace('#include <beginnormal_vertex>', `float isNear = step(1.5, iH0.w), hs2 = fract(iH0.w), hk = smoothstep(iH1.w, iH1.w + 0.3, songUp()), hbt = 3.14159265 * uSong.y + 0.9 * (hs2 - 0.5), ph = hs2 * 6.2831853;
        vec3 hh = mix(iH0.xyz, iH1.xyz, 0.5 + 0.5 * sin(hbt)); hh = mix(vec3(0.5, 0.9, 0.9), hh, hk);
        vec3 hp = heldCloth(position.x, -position.y, hh, ph), hu = heldCloth(position.x + 0.05, -position.y, hh, ph) - hp, hd = heldCloth(position.x, 0.04 - position.y, hh, ph) - hp;
        vec3 objectNormal = normalize(cross(hd, hu));
        if (aArm.y > 0.5) { vec3 s0 = vec3(aArm.x * 0.60, 3.30, 0.05), s1 = vec3(aArm.x * hh.x, hh.y, hh.z); hp = mix(s0, s1, position.y) + vec3(position.x, 0.0, position.z) * mix(0.17, 0.10, position.y); objectNormal = normalize(vec3(position.x, 0.2, position.z)); hp *= 1.0 - isNear; }
        vArm = vec4(iSkin, aArm.y);`)
      .replace('#include <begin_vertex>', `vec3 transformed = hp; transformed.x += hk * mix(0.50, 0.34 * smoothstep(-1.4, 4.4, hh.y), isNear) * sin(hbt); transformed.y += hk * mix(0.13, 0.09, isNear) * abs(sin(hbt)); transformed *= step(0.02, hk);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vArm;')
      .replace('#include <map_fragment>', 'vec2 wUv = vMapUv; if (!gl_FrontFacing) wUv.x = 1.0 - wUv.x; diffuseColor *= vArm.a > 0.5 ? vec4(vArm.rgb, 1.0) : texture2D(map, wUv);');
  };
  mt.customProgramCacheKey = () => 'handFlags3';
  const mesh = new THREE.InstancedMesh(all, mt, n); pick.forEach((p, i) => mesh.setMatrixAt(i, p.m));
  let rev = -1, hands: [number, number, number][][] | null = null; // the detailed figures may arrive after the flags do
  mesh.userData.follow = () => {
    const st = root.userData.near as Near | undefined; if ((st?.rev ?? 0) === rev) return; rev = st?.rev ?? 0; if (humansReady()) hands ??= (['m', 'f'] as const).map(s => [palmIn(s, 'hold'), palmIn(s, 'hold1')]);
    pick.forEach((p, i) => {
      const o = st?.hold.get(p.id), r = Math.abs(Math.sin(p.id * 12.9898 + 4.1) * 43758.5453) % 1;
      if (o && hands) { const [a, b] = hands[o.sex === 'm' ? 0 : 1], s2 = (o.seed * 7.31 + 0.27) % 1; H0.setXYZW(i, a[0], a[1] + 1.645, a[2] + 0.62, 2 + s2); H1.setXYZW(i, b[0], b[1] + 1.645, b[2] + 0.62, o.seed * 0.7); }
      else { H0.setXYZW(i, 1.42, 4.78, 0.55, r); H1.setXYZW(i, 1.50, 4.50, 0.68, r * 0.7); }
    });
    H0.needsUpdate = H1.needsUpdate = true;
  };
  mesh.userData.follow();
  mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.name = 'handFlags'; mesh.userData.feature = 'seats'; return mesh;
}
