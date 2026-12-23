// A bare page with nothing but the people, for judging them without loading the park:
//   npx vite build --config scripts/people/preview.config.ts --outDir <dir>, serve <dir> with public/ linked beside it, open
//   preview.html?year=1945&set=seat   (set: seat | walk | stand | heads | bodies | cheer)
import * as THREE from 'three';
import { Humans, loadHumans, person, posesFor, Person } from '../../src/scene/humans';
import { Crowd } from '../../src/scene/seating';
const q = new URLSearchParams(location.search), year = +(q.get('year') ?? 2025), set = q.get('set') ?? 'seat', lod = +(q.get('lod') ?? 0), W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.append(r.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9fb4c6'); scene.add(new THREE.HemisphereLight('#cfe0f5', '#8a7c68', 1.5));
const sun = new THREE.DirectionalLight('#fff1dc', 3.2); sun.position.set(18, 30, 22); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; scene.add(sun);
const cam = new THREE.PerspectiveCamera(+(q.get('fov') ?? 32), W / H, 0.1, 200);
const v3 = (k: string, d: number[]) => { const a = q.get(k)?.split(',').map(Number) ?? d; return new THREE.Vector3(a[0], a[1], a[2]); };
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8d877b', roughness: 1 })); floor.receiveShadow = true; scene.add(floor);
const clocks = { t: { value: +(q.get('t') ?? 2) }, pitch: { value: +(q.get('p') ?? 0) }, cheer: { value: +(q.get('cheer') ?? 0) }, walk: { value: +(q.get('t') ?? 2) } };
(async () => {
  document.title = (await loadHumans()) ? 'ready' : 'failed';
  const mode = set === 'walk' ? 'walk' : 'seat', hu = new Humans(scene, 'x', 'x', mode, clocks, true), crowd = new Crowd(year), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0);
  const put = (w: Person, x: number, y: number, z: number, rot: number, s: number, sy: number, a: string, b = a, g?: number[]) => { M.compose(P.set(x, y, z), Q.setFromAxisAngle(U, rot), S.set(s, sy, s)); hu.add(w, M.elements, 0, lod, a, b, g); };
  hu.begin(); const n = +(q.get('n') ?? 24), poses = ['lap', 'lap', 'drink', 'crossed', 'lean'], seed = +(q.get('seed') ?? 1);
  if (set === 'heads' || set === 'bodies') {
    const d = crowd.dress(3), all = set === 'heads' ? ['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6'] : ['mTee', 'mShorts', 'mBig', 'mShirt', 'mSuit', 'fTee', 'fShorts', 'fBig', 'fSkirt', 'fDress', 'fDay'], hats = [null, 'cap', 'fedora', 'boater'];
    const lin = (h: string) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, dark = ['m3', 'm4', 'f2', 'f6'], hairs = ['#3c2c1c', '#5a4630', '#8a6a3e', '#2a2018', '#9a9a98', '#70401e', '#b9a98a'];
    all.forEach((k, i) => { const f = k[0] === 'f', body = set === 'heads' ? (f ? 'fTee' : i % 2 ? 'mTee' : 'mShirt') : k, head = set === 'heads' ? k : f ? 'f' + i % 7 : 'm' + i; for (let j = 0; j < (set === 'heads' ? 2 : 1); j++) put({ sex: f ? 'f' : 'm', body, head, hat: j ? hats[1 + i % 3] : null, early: year < 1966, cloth: lin(k === 'mSuit' ? '#26272b' : ['#e8e4d8', '#0e3386', '#cc3433', '#9aa3ad'][i % 4]), skin: lin(dark.includes(head) ? '#7a5238' : ['#e6b99a', '#dca887', '#f0c8ac'][i % 3]), hatC: lin(['#1d3f8f', '#56524a', '#d8c79a'][i % 3]), pants: lin(['#2f4a6e', '#8f8064', '#24262b'][i % 3]), hair: lin(hairs[i % 7]), h: i * 1.618 + 0.2, kit: false }, (i % 7 - 3) * (set === 'heads' ? 1.5 : 2.4), 2.95, -Math.floor(i / 7) * 2.6 - j * 5.2, +(q.get('rot') ?? 0) + (i % 3 - 1) * .35, 1, 1, 'stand'); });
  } else for (let i = 0; i < n; i++) {
    const h = seed * 7.31 + i * 1.618, d = crowd.dress(h), w = person({ year, ...d, h }), col = i % 8, rw = Math.floor(i / 8);
    if (set === 'walk') put(w, (col - 3.5) * 2.4, 2.93 * d.sy, -rw * 5, +(q.get('rot') ?? 0.5), d.s, d.sy, 'stand', 'stand', [i * 0.8, 5.97, 0.42]);
    else if (set === 'stand') { const [a, b] = posesFor(i % 4 ? 'stand' : 'standDrink', h); put(w, (col - 3.5) * 2.4, 2.95 * d.sy, -rw * 5, +(q.get('rot') ?? 0) + (i * 0.7 % 1 - .5), d.s, d.sy, a, b); }
    else { const [a, b] = posesFor(poses[i % 5], h); put(w, (col - 3.5) * 1.75, 1.3 + rw * 1.3, -rw * 2.75, 0, d.s, d.sy, a, b); if (!col) { const s = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 1.3), new THREE.MeshStandardMaterial({ color: '#2f5a45' })); s.position.set(0, 1.24 + rw * 1.3, -rw * 2.75); s.castShadow = s.receiveShadow = true; scene.add(s); const f = new THREE.Mesh(new THREE.BoxGeometry(16, 1.3, 2.75), new THREE.MeshStandardMaterial({ color: '#9a958a' })); f.position.set(0, rw * 1.3 - 0.65, -rw * 2.75 + .3); f.receiveShadow = true; scene.add(f); } }
  }
  hu.end(); console.log('triangles', hu.triangles, 'people', hu.people);
  const shots = (q.get('shots') ?? '').split(';').filter(Boolean); (window as never as Record<string, unknown>).shoot = (i: number) => { const a = shots[i].split(',').map(Number); cam.position.set(a[0], a[1], a[2]); cam.lookAt(a[3], a[4], a[5]); cam.fov = a[6] ?? 32; cam.updateProjectionMatrix(); r.render(scene, cam); return true; };
  cam.position.copy(v3('pos', [0, 6, 18])); cam.lookAt(v3('look', [0, 3, 0])); r.render(scene, cam); document.title = 'drawn';
})();
