import * as THREE from 'three';
import { crowdSong, walkClock } from './seating';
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
export function lightShow(t: number, beat: number, calm: boolean): { bank: number[]; w: number } {
  const all = (k: number) => Array(6).fill(k) as number[]; if (t < 5) return { bank: all(1), w: 0 };
  if (calm) { const w = ss(9, 12, t) * (1 - ss(20, 23, t)); return { bank: all((0.86 + 0.14 * Math.sin(t * 0.8)) * (1 - 0.85 * w)), w }; }
  const b = ((beat - 9) % 56 + 56) % 56, n = Math.floor(b), f = b - n, round = (i: number) => (i < 3 ? 2 - i : i), edge = ss(0, 0.12, f);
  if (b < 14) { const k = (i: number, m: number) => ((i < 3 ? 0 : 1) === m % 2 ? 1 : 0.04); return { bank: [0, 1, 2, 3, 4, 5].map(i => k(i, n - 1) + (k(i, n) - k(i, n - 1)) * edge).map(PUNCH), w: 0 }; }       // one side, then the other
  if (b < 28) return { bank: [0, 1, 2, 3, 4, 5].map(i => { const a = ((b - 14) * 1.5 - round(i)) % 6, d = a < 0 ? a + 6 : a; return 0.03 + 0.97 * (d < 1 ? ss(0, 0.2, d) : Math.exp(-(d - 1) * 1.1)); }).map(PUNCH), w: 0 };        // round the roof
  if (b < 38) return { bank: all(0.06 + 0.94 * (f < 0.1 ? f / 0.1 : Math.exp(-(f - 0.1) * 3.2))).map(PUNCH), w: 0 };                                                                                                    // all, on the beat
  if (b < 50) { const w = ss(38, 38.6, b) * (1 - ss(49.4, 50, b)); return { bank: all(1 - 0.95 * w), w }; }                                                                                                   // the W
  return { bank: all(1), w: 0 };
}

/** A W in the lamps of a rack, three rows of round lamps: nine columns of them. `pitch`: feet from lamp to lamp. */
export function rackW(pitch: number, h: number): THREE.Mesh {
  const tex = T.canvasTex('rackW', 576, 192, (c, w, hh) => {
    c.clearRect(0, 0, w, hh); const s = w / 9;
    ['X...X...X', '.X.X.X.X.', '..X...X..'].forEach((r, j) => r.split('').forEach((ch, i) => { if (ch !== 'X') return; const x = (i + 0.5) * s, y = (j + 0.5) * s, g = c.createRadialGradient(x, y, 2, x, y, s * 0.7); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.42, 'rgba(255,250,235,1)'); g.addColorStop(0.6, 'rgba(255,240,210,0.35)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 0.7, 0, 7); c.fill(); }));
  }, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(pitch * 9, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); m.renderOrder = 7; return m;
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

/** Small W flags held up among the crowd: one mesh, each waved from side to side on the beat by the person under it. */
export function handFlags(root: THREE.Object3D, share: number, most: number): THREE.InstancedMesh | null {
  const at: THREE.Matrix4[] = [], M = new THREE.Matrix4(), near = root.userData.near as { far: THREE.InstancedMesh[]; taken: Map<number, Float32Array> } | undefined, far: THREE.InstancedMesh[] = near?.far ?? [];
  if (!far.length) root.traverse(o => { if (o.userData.crowd) far.push(o as THREE.InstancedMesh); });
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  far.forEach((m, k) => { m.updateWorldMatrix(true, false); for (let i = 0; i < m.count; i++) {
    const h = Math.abs(Math.sin(i * 78.233 + k * 37.719) * 43758.5453) % 1; if (h > share) continue; m.getMatrixAt(i, M);
    const t = near?.taken.get(k * 65536 + i); if (t) { const e = M.elements; [0, 1, 2, 4, 5, 6, 8, 9, 10].forEach((q, j) => { e[q] = t[j]; }); } // drawn in detail just now: its own matrix is kept there
    if (Math.abs(M.determinant()) > 1e-4) at.push(M.clone().premultiply(m.matrixWorld).premultiply(inv)); } });
  if (!at.length) return null; const step = Math.max(1, at.length / most), n = Math.min(most, at.length);
  const g = new THREE.PlaneGeometry(3, 2, 7, 2); g.translate(1.55, 3.0, 0); const stick = new THREE.BoxGeometry(0.07, 4, 0.07); stick.translate(0, 2, 0);
  // the stick is the same mesh, taking its colour from the flag's plain edge
  const pos: number[] = [], nor: number[] = [], uv: number[] = []; for (const [q, isFlag] of [[g.toNonIndexed(), true], [stick.toNonIndexed(), false]] as [THREE.BufferGeometry, boolean][]) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.uv.count; i++) uv.push(isFlag ? q.attributes.uv.getX(i) : 0.004, isFlag ? q.attributes.uv.getY(i) : 0.5); }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); all.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mt = new THREE.MeshStandardMaterial({ map: T.winFlagTexture(true), side: THREE.DoubleSide, roughness: 0.85 });
  mt.onBeforeCompile = sh => {
    sh.uniforms.uSong = crowdSong; sh.uniforms.uWind = walkClock;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uSong; uniform float uWind;')
      .replace('#include <beginnormal_vertex>', `float fh = fract(sin(float(gl_InstanceID) * 12.9898 + 4.1) * 43758.5453), fa = 0.62 * sin(3.14159265 * uSong.y + 0.7 * (fh - 0.5)) - 0.1, fc = cos(fa), fs = sin(fa);
        float fw = position.x * 2.3 - uWind * 9.0 - 1.2 * cos(3.14159265 * uSong.y) + fh * 6.28, slope = 0.55 * cos(fw) * smoothstep(0.0, 1.0, position.x);
        vec3 objectNormal = normalize(vec3(-slope, 0.0, 1.0)) * (normal.z < 0.0 ? -1.0 : 1.0); objectNormal.xy = vec2(fc * objectNormal.x - fs * objectNormal.y, fs * objectNormal.x + fc * objectNormal.y);`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; transformed.z += 0.24 * sin(fw) * smoothstep(0.0, 1.2, position.x); transformed.y -= 0.10 * position.x * position.x * 0.3;
        transformed.xy = vec2(fc * transformed.x - fs * transformed.y, fs * transformed.x + fc * transformed.y); transformed = transformed * smoothstep(0.35 * fh + 0.4, 0.35 * fh + 0.65, uSong.x) + vec3(0.75, 2.75, 0.5);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec2 wUv = vMapUv; if (!gl_FrontFacing) wUv.x = 1.0 - wUv.x; diffuseColor *= texture2D(map, wUv);');
  };
  mt.customProgramCacheKey = () => 'handFlags';
  const mesh = new THREE.InstancedMesh(all, mt, n); for (let i = 0; i < n; i++) mesh.setMatrixAt(i, at[Math.floor(i * step)]);
  mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.name = 'handFlags'; mesh.userData.feature = 'seats'; return mesh;
}
