import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildPark, VIEWS } from './park';
import { EARLY_FRAME, placeEarly } from './parkEarly';
import { buildContext, ContextData, modelEdge } from './context';
import { buildPlayers, Lineup } from './players';
import { V } from './geom';
import { FEATURES, TIERS, Tier, tierOf } from '../data/features';

export interface World { year: number; root: THREE.Group; pins: THREE.Group }
export interface Pick { feature: string; year: number; point: THREE.Vector3; player?: { who: string; role: string; team: string }; photoId?: string }
export interface PinSpec { id: string; pos: [number, number, number] }

export class Engine {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; controls: OrbitControls;
  private worlds = new Map<number, World>();
  yearA = 2025; yearB: number | null = null; split = 0.5;
  overlay = false; walking = false; pinsVisible = true;
  onPick: (p: Pick | null) => void = () => {};
  onCamera: () => void = () => {};
  /** Called when the camera starts or stops standing at a viewpoint. */
  onMode: (standing: boolean) => void = () => {};
  /** Press or release a movement key from an on-screen control. */
  hold(key: string, on: boolean) { if (on) this.keys.add(key); else this.keys.delete(key); }
  /** Called when a tap on the model sends the camera somewhere. */
  onGo: () => void = () => {};
  /** Photo-match tooling: when set, nothing drives the camera but the caller. */ free = false;
  private zoomK = 1; private touches = new Map<number, { x: number; y: number }>(); private pinch = 0;
  private tierMats = new Map<Tier, THREE.Material>();
  private tween: { t: number; dur: number; p0: THREE.Vector3; p1: THREE.Vector3; q0: THREE.Vector3; q1: THREE.Vector3; stand: boolean } | null = null;
  private keys = new Set<string>(); private yaw = 0; private pitch = 0;
  private last = performance.now(); private prev = performance.now(); private ray = new THREE.Raycaster();
  private dirty = true; private coarse = false;
  pad = { right: 0, bottom: 0 };
  setPad(right: number, bottom: number) { this.pad = { right, bottom }; this.resize(); }

  constructor(private canvas: HTMLCanvasElement, private ctxData: ContextData,
    private lineupFor: (y: number) => Lineup | null, private namesFor: (y: number) => { home: string; vis: string }, private pinsFor: (y: number) => PinSpec[]) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const coarse = matchMedia('(pointer: coarse)').matches; this.coarse = coarse;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.62;
    this.camera = new THREE.PerspectiveCamera(48, 1, 1, 9000);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, maxPolarAngle: Math.PI * 0.455, minDistance: 6, maxDistance: 2600, maxTargetRadius: 700, screenSpacePanning: false, zoomSpeed: 1.4, rotateSpeed: 0.55 });
    this.controls.addEventListener('change', () => { this.dirty = true; this.onCamera(); });
    this.light();
    for (const [t, d] of Object.entries(TIERS)) this.tierMats.set(t as Tier, new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.85, side: THREE.DoubleSide }));
    this.setView('aerial', true);
    this.bind();
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  private light() {
    const sun = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(44), THREE.MathUtils.degToRad(-38));
    const sky = new THREE.Mesh(new THREE.SphereGeometry(7000, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { sun: { value: sun } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 d; uniform vec3 sun;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
        void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0);
          vec3 c = mix(vec3(0.70, 0.82, 0.93), vec3(0.17, 0.40, 0.76), pow(h, 0.5));
          float sd = max(dot(n, sun), 0.0);
          c += vec3(1.0, 0.86, 0.62) * (pow(sd, 6.0) * 0.12 + pow(sd, 320.0) * 1.2);
          // fair-weather cumulus on a flat layer overhead
          vec2 q = n.xz / (n.y + 0.12) * 1.4;
          float cl = smoothstep(0.52, 0.78, fbm(q + 3.0)) * smoothstep(0.02, 0.22, n.y);
          float lit = 0.78 + 0.22 * fbm(q * 2.3 + sun.xz * 4.0);
          c = mix(c, vec3(1.0, 0.99, 0.96) * lit, cl * 0.82);
          c = mix(c, vec3(0.80, 0.87, 0.93), smoothstep(0.07, 0.0, n.y));
          c = mix(c, vec3(0.50, 0.58, 0.67), smoothstep(0.0, -0.45, n.y));
          gl_FragColor = vec4(c, 1.0); }`,
    }));
    sky.frustumCulled = false; this.scene.add(sky);
    { // the same sky, blurred, lights every surface from all directions and gives glass and steel something to reflect
      const pm = new THREE.PMREMGenerator(this.renderer), env = new THREE.Scene(); env.add(sky);
      this.scene.environment = pm.fromScene(env, 0.04, 10, 8000).texture; this.scene.environmentIntensity = 0.55; pm.dispose(); this.scene.add(sky);
    }
    this.renderer.clippingPlanes = modelEdge();
    { // land beyond the modelled blocks, so the edge of the map is not a cliff: flat ground fading into the haze at the horizon.
      // A ShaderMaterial is not clipped by the model edge.
      const g = new THREE.CircleGeometry(6800, 96); g.rotateX(-Math.PI / 2);
      const land = new THREE.Mesh(g, new THREE.ShaderMaterial({
        depthWrite: true,
        vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `varying vec3 w;
          float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          void main(){ vec2 q = w.xz - vec2(150.0, -150.0); float r = length(q);
            float n = h2(floor(w.xz / 23.0)) * 0.03;
            vec3 c = mix(vec3(0.43, 0.45, 0.41), vec3(0.46, 0.50, 0.43), 0.3 * h2(floor(w.xz / 260.0))) * (0.97 + n);
            c = mix(c, vec3(0.80, 0.87, 0.93), smoothstep(1400.0, 6200.0, r));
            gl_FragColor = vec4(c, 1.0); }`,
      }));
      land.position.set(150, -1.5, -150); land.renderOrder = -1; this.scene.add(land);
    }
    this.scene.add(new THREE.HemisphereLight(0xd6e6ff, 0x7a7466, 1.2));
    const d = new THREE.DirectionalLight(0xfff1dc, 2.7); d.position.copy(sun).multiplyScalar(1400).add(new THREE.Vector3(150, 0, -150)); d.target.position.set(150, 0, -150);
    d.castShadow = true; d.shadow.mapSize.set(this.coarse ? 2048 : 4096, this.coarse ? 2048 : 4096);
    const c = d.shadow.camera; c.left = -720; c.right = 720; c.top = 720; c.bottom = -720; c.near = 100; c.far = 3200; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.6;
    this.scene.add(d, d.target);
  }

  private world(year: number): World {
    let w = this.worlds.get(year);
    if (!w) {
      const root = new THREE.Group();
      const names = this.namesFor(year);
      const players = buildPlayers(year, this.lineupFor(year)); if (year < 1923) placeEarly(players);
      root.add(buildPark(year, names), buildContext(this.ctxData, year), players);
      const pins = new THREE.Group(); pins.name = 'pins';
      for (const p of this.pinsFor(year)) { const s = makePin(); s.position.copy(V(p.pos[0], p.pos[1], p.pos[2])); s.userData.photoId = p.id; pins.add(s); }
      root.add(pins);
      w = { year, root, pins }; this.worlds.set(year, w); this.scene.add(root);
      if (this.worlds.size > 5) { // drop the oldest world that is not on screen
        for (const [y, old] of this.worlds) if (y !== this.yearA && y !== this.yearB && y !== year) { this.scene.remove(old.root); disposeTree(old.root); this.worlds.delete(y); break; }
      }
      this.applyOverlay(w);
    }
    return w;
  }
  /** Rebuild a year (used when its line-up data arrives after first paint). */
  invalidate(year: number) { const w = this.worlds.get(year); if (w) { this.scene.remove(w.root); disposeTree(w.root); this.worlds.delete(year); this.dirty = true; } }

  setYear(y: number) { this.yearA = y; this.world(y); this.dirty = true; }
  setCompare(y: number | null) { this.yearB = y; if (y !== null) this.world(y); this.dirty = true; }
  setOverlay(on: boolean) { this.overlay = on; for (const w of this.worlds.values()) this.applyOverlay(w); this.dirty = true; }
  setPins(on: boolean) { this.pinsVisible = on; this.dirty = true; }

  private applyOverlay(w: World) {
    w.root.traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh || !m.userData.feature) return;
      if (!m.userData.orig) m.userData.orig = m.material;
      m.material = this.overlay ? this.tierMats.get(tierOf(m.userData.feature, w.year))! : m.userData.orig;
    });
  }

  setView(id: string, instant = false) {
    const v = VIEWS[id]; if (!v) return;
    // field-relative views follow the diamond, which sat about 60 ft east and square to the streets before 1923
    const early = this.viewYear < 1923 && !v.street && !v.orbit;
    const tf = (p: [number, number, number]) => { const q = V(...p); if (early) { q.applyAxisAngle(new THREE.Vector3(0, 1, 0), EARLY_FRAME.rot); q.x += EARLY_FRAME.o[0]; q.z -= EARLY_FRAME.o[1]; } return q; };
    let pos = v.pos, look = v.look;
    if (early && id === 'upper') pos = [-88, -88, 44];
    if (early && id === 'bleachers') { pos = [150, 300, 22]; }
    if (this.viewYear < 1923 && id === 'marquee') { pos = [-200, -230, 6]; look = [-80, -120, 20]; }
    const P = tf(pos), Lk = tf(look);
    if (v.orbit && this.camera.aspect < 1) P.sub(Lk).multiplyScalar(1.3).add(Lk); // step back on a tall screen
    this.flyTo(P, Lk, instant, !v.orbit);
  }
  get viewYear() { return this.yearA; }
  /** Move the camera. With `stand` it ends as a fixed viewpoint that looks around; otherwise it orbits `look`. */
  flyTo(pos: THREE.Vector3, look: THREE.Vector3, instant = false, stand = false) {
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    const q0 = this.walking ? this.camera.position.clone().addScaledVector(dir, 80) : this.controls.target.clone();
    this.controls.enabled = false; this.walking = false; this.zoomK = 1; this.resize();
    this.onMode(stand);
    this.tween = { t: instant ? 1 : 0, dur: 1.2, p0: this.camera.position.clone(), p1: pos.clone(), q0, q1: look.clone(), stand };
    this.dirty = true;
  }
  private endTween(stand: boolean, look: THREE.Vector3) {
    if (stand) {
      const d = look.clone().sub(this.camera.position).normalize();
      this.yaw = Math.atan2(-d.x, -d.z); this.pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)); this.walking = true; this.controls.enabled = false;
    } else { this.walking = false; this.controls.enabled = true; this.controls.target.copy(look); this.controls.update(); }
  }
  /** Eye position for standing on (or just in front of) whatever was tapped. */
  private standPos(h: THREE.Intersection, toward: THREE.Vector3): THREE.Vector3 | null {
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    const p = h.point.clone();
    if (n.y < 0.45) { n.y = 0; if (n.lengthSq() < 1e-6) return null; n.normalize(); if (n.dot(toward) > 0) n.negate(); p.addScaledVector(n, 7); p.y = this.groundAt(p.x, p.z, h.point.y + 1); }
    p.y += 5.6; return p;
  }
  private goTo(hits: THREE.Intersection[]) {
    const w = this.worlds.get(this.yearA)!, solid = w.root.children.filter(c => c.name !== 'pins'), centre = V(150, 150, 4);
    const toward = this.ray.ray.direction.clone(); void solid; void centre;
    const up = (h: THREE.Intersection) => !h.face || h.face.normal.clone().transformDirection(h.object.matrixWorld).y >= 0.45;
    const feat = (h: THREE.Intersection) => { let o: THREE.Object3D | null = h.object; while (o) { if (o.userData.feature) return o.userData.feature as string; o = o.parent; } return ''; };
    // a tap that lands on a deck, terrace or walkway above seats means the seats: stand among them
    let pick = hits[0];
    const seat = (h: THREE.Intersection) => !!FEATURES[feat(h)]?.seating;
    if (up(pick) ? !seat(pick) && feat(pick) !== 'field' && feat(pick) !== 'streets' : seat(pick)) pick = hits.slice(1, 10).find(h => FEATURES[feat(h)]?.seating && up(h)) ?? pick;
    const best = this.standPos(pick, toward);
    if (!best) return; const p = best;
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); dir.y = 0;
    const far = Math.hypot(p.x - 150, p.z + 150) > 170;
    const look = !this.walking && far ? V(150, 150, 8) : p.clone().addScaledVector(dir.lengthSq() > 1e-4 ? dir.normalize() : new THREE.Vector3(0.7, 0, -0.7), 80).setY(p.y - (this.walking ? 0 : 4));
    this.flyTo(p, look, false, true); this.onGo();
  }
  /** Back to the orbiting overview from a standing viewpoint, without jumping. */
  setWalk(on: boolean) { if (!on && this.walking) this.setView('aerial'); }
  private groundAt(x: number, z: number, from = this.camera.position.y + 3): number { return this.groundHit(x, z, from) ?? 0; }
  /** Height of whatever lies under (x, z), or null past the edge of the modelled ground. */
  private groundHit(x: number, z: number, from = this.camera.position.y + 3): number | null {
    const w = this.worlds.get(this.yearA); if (!w) return null;
    this.ray.set(new THREE.Vector3(x, from, z), new THREE.Vector3(0, -1, 0)); this.ray.far = 400;
    const hits = this.ray.intersectObjects([w.root.children[0], w.root.children[1]], true).filter(h => h.object.userData.feature !== 'roof' && h.object.userData.feature !== 'basket');
    this.ray.far = Infinity;
    return hits.length ? hits[0].point.y : null;
  }

  private bind() {
    const cv = this.canvas; let down: { x: number; y: number; t: number; id: number } | null = null; let drag = false, lx = 0, ly = 0;
    const span = () => { const t = [...this.touches.values()]; return t.length === 2 ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) : 0; };
    const zoom = (k: number) => { this.zoomK = THREE.MathUtils.clamp(this.zoomK * k, 0.6, 3.2); this.resize(); };
    cv.addEventListener('wheel', e => { if (this.walking) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015)); } }, { passive: false });
    cv.addEventListener('pointerdown', e => { if (e.isPrimary || e.pointerType !== 'touch') this.touches.clear(); // a lost pointerup must never leave a phantom finger behind
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.pinch = span(); if (this.touches.size > 1) drag = true; });
    for (const n of ['blur', 'visibilitychange']) addEventListener(n, () => { this.touches.clear(); this.pinch = 0; });
    cv.addEventListener('lostpointercapture', e => { this.touches.delete(e.pointerId); this.pinch = 0; });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(n, e => { this.touches.delete((e as PointerEvent).pointerId); this.pinch = 0; });
    cv.addEventListener('pointerdown', e => { if (this.touches.size > 1) return; down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; lx = e.clientX; ly = e.clientY; drag = false; });
    cv.addEventListener('pointermove', e => {
      if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size >= 2 && !this.touches.has(e.pointerId)) this.touches.clear();
      if (this.touches.size === 2) { const d = span(); if (this.walking && this.pinch > 0 && d > 0) zoom(d / this.pinch); this.pinch = d; return; }
      if (!down || e.pointerId !== down.id) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 10 : 5)) drag = true;
      // touch pointers report no movementX in some browsers, so difference the positions
      if (this.walking && (e.buttons || e.pointerType === 'touch')) { const k = (e.pointerType === 'touch' ? 0.0075 : 0.0045) / this.zoomK; this.yaw += (e.clientX - lx) * k; this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - ly) * k, -1.3, 1.3); this.dirty = true; }
      lx = e.clientX; ly = e.clientY;
    });
    cv.addEventListener('pointerup', e => { if (down && e.pointerId === down.id && !drag && performance.now() - down.t < 600) this.pick(e.clientX, e.clientY); if (down && e.pointerId === down.id) down = null; });
    cv.addEventListener('pointercancel', () => { down = null; });
    window.addEventListener('keydown', e => { if ((e.target as HTMLElement).tagName === 'INPUT') return; this.keys.add(e.key.toLowerCase()); });
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
  }

  private pick(cx: number, cy: number) {
    const r = this.canvas.getBoundingClientRect(); const x = (cx - r.left) / r.width, y = (cy - r.top) / r.height;
    const year = this.yearB !== null && x > this.split ? this.yearB : this.yearA;
    const w = this.worlds.get(year); if (!w) return;
    this.ray.setFromCamera(new THREE.Vector2(x * 2 - 1, -(y * 2 - 1)), this.camera);
    if (this.pinsVisible) { const ph = this.ray.intersectObjects(w.pins.children, false); if (ph.length) { this.onPick({ feature: 'photo', year, point: ph[0].point, photoId: ph[0].object.userData.photoId }); return; } }
    const hits = this.ray.intersectObjects(w.root.children.filter(c => c.name !== 'pins'), true).filter(h => { const m = (h.object as THREE.Mesh).material as THREE.Material; return !(m && (m.transparent || m.alphaTest > 0)); });
    if (!this.overlay) { // tap to stand there; roofs and light towers are looked through to the seats or street below
      const hs = hits.filter(h => !/^(roof|lights|scoreboard|videoBoard|flag)/.test(h.object.userData.feature ?? ''));
      if (hs.length && !this.tween) this.goTo(hs); return;
    }
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object, feature: string | undefined, player: Pick['player'];
      while (o) { feature = feature ?? o.userData.feature; player = player ?? o.userData.player; o = o.parent; }
      if (feature) { this.onPick({ feature, year, point: h.point, player }); return; }
    }
    this.onPick(null);
  }

  private matched: { pos: number[]; look: number[]; hfov: number; roll: number; frameW: () => number } | null = null;
  /** Lock the camera to a photograph's calibrated camera. frameW gives the on-screen width of the photo frame, which spans hfov. */
  setMatch(m: { pos: number[]; look: number[]; hfov: number; roll?: number } | null, frameW: () => number = () => this.canvas.clientWidth) {
    if (!m) { if (this.matched) { this.matched = null; this.free = false; this.camera.up.set(0, 1, 0); this.resize(); } return; }
    this.tween = null; this.walking = false; this.controls.enabled = false; this.free = true; this.onMode(false);
    this.matched = { pos: m.pos, look: m.look, hfov: m.hfov, roll: m.roll || 0, frameW }; this.resize();
  }
  private applyMatch() {
    const m = this.matched!, c = this.camera, h = this.canvas.clientHeight;
    c.clearViewOffset(); c.up.set(0, 1, 0); c.position.set(m.pos[0], m.pos[2], -m.pos[1]); c.lookAt(m.look[0], m.look[2], -m.look[1]); c.rotateZ(THREE.MathUtils.degToRad(m.roll));
    c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(m.hfov) / 2) * h / Math.max(1, m.frameW())));
    c.updateProjectionMatrix(); this.dirty = true;
  }

  resize() {
    const p = this.canvas.parentElement!; const w = p.clientWidth, h = p.clientHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    if (this.matched) { this.applyMatch(); return; }
    // a tall phone screen needs a wider lens to keep the whole park in the frame
    const base = w / h >= 1.2 ? (this.walking || this.tween?.stand ? 58 : 48) : Math.min(68, THREE.MathUtils.radToDeg(2 * Math.atan(0.5 / (w / h))));
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / this.zoomK));
    // keep the park centred in the part of the window the panels leave free
    if (this.pad.right || this.pad.bottom) this.camera.setViewOffset(w, h, this.pad.right / 2, -this.pad.bottom / 2, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix(); this.dirty = true;
  }

  private frame() {
    const now = performance.now(); const dt = Math.min(0.05, (now - this.last) / 1000); this.prev = this.last; this.last = now;
    if (this.tween) {
      const tw = this.tween; tw.t = Math.min(1, tw.t + Math.min(0.25, (now - this.prev) / 1000) / tw.dur); const k = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2;
      this.camera.position.lerpVectors(tw.p0, tw.p1, k); this.camera.lookAt(new THREE.Vector3().lerpVectors(tw.q0, tw.q1, k));
      if (tw.t >= 1) { this.tween = null; this.endTween(tw.stand, tw.q1); this.resize(); } this.dirty = true;
    } else if (this.walking) {
      const f = (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0) - (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0);
      const s = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0);
      if (f || s) {
        const sp = (this.keys.has('shift') ? 60 : 26) * dt;
        const p = this.camera.position, mx = (-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * sp, mz = (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) * sp;
        // walls stop you: nothing solid may lie within a few feet in the direction of travel, at chest height
        const w = this.worlds.get(this.yearA), ml = Math.hypot(mx, mz);
        if (w && ml > 0) {
          this.ray.set(new THREE.Vector3(p.x, p.y - 2.2, p.z), new THREE.Vector3(mx / ml, 0, mz / ml)); this.ray.far = ml + 3.5;
          const hit = this.ray.intersectObjects([w.root.children[0], w.root.children[1]], true).some(h => { const m = (h.object as THREE.Mesh).material as THREE.Material; return !(m && (m.transparent || m.alphaTest > 0)); });
          this.ray.far = Infinity; if (!hit && (this.groundHit(p.x + mx * 12, p.z + mz * 12) !== null || this.groundHit(p.x, p.z) === null)) { p.x += mx; p.z += mz; } // and the edge of the map stops you
        }
        const gy = this.groundAt(p.x, p.z) + 5.6; p.y += (gy - p.y) * Math.min(1, dt * 10); this.dirty = true; this.onCamera();
      }
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    } else if (this.free) { this.dirty = true; } else { this.controls.update(); const t = this.controls.target; if (t.y !== 0) { this.camera.position.y -= t.y; t.y = 0; } if (this.camera.position.y < 12) this.camera.position.y = 12; }
    if (!this.dirty) return; this.dirty = false;

    const size = this.renderer.getSize(new THREE.Vector2());
    for (const w of this.worlds.values()) { w.root.visible = false; w.pins.visible = this.pinsVisible && !this.overlay; }
    const a = this.worlds.get(this.yearA), b = this.yearB !== null ? this.worlds.get(this.yearB) : null;
    if (a && b) {
      this.renderer.setScissorTest(true);
      const sx = Math.round(size.x * this.split);
      a.root.visible = true; this.renderer.setScissor(0, 0, sx, size.y); this.renderer.render(this.scene, this.camera); a.root.visible = false;
      b.root.visible = true; this.renderer.setScissor(sx, 0, size.x - sx, size.y); this.renderer.render(this.scene, this.camera);
      this.renderer.setScissorTest(false);
    } else if (a) { a.root.visible = true; this.renderer.render(this.scene, this.camera); }
  }
  requestRender() { this.dirty = true; }
}

let pinTex: THREE.Texture | null = null;
function makePin(): THREE.Sprite {
  if (!pinTex) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d')!;
    c.fillStyle = 'rgba(12,18,24,0.82)'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 7; c.stroke();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.roundRect(32, 46, 64, 42, 8); c.fill(); c.fillRect(50, 38, 28, 12);
    c.fillStyle = 'rgba(12,18,24,0.95)'; c.beginPath(); c.arc(64, 67, 13, 0, 7); c.fill();
    pinTex = new THREE.CanvasTexture(cv); pinTex.colorSpace = THREE.SRGBColorSpace;
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pinTex, sizeAttenuation: false, depthTest: false, transparent: true }));
  s.scale.setScalar(matchMedia('(max-width: 820px)').matches ? 0.034 : 0.04); s.renderOrder = 20; return s;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });
}
