import * as THREE from 'three';
import { dollars, type Fare } from '../data/tickets';

// The ticket the visitor holds on the way in, in a hand of their own: a bent sheet with the year's ticket drawn on it (tickets.ts says what
// each look is taken from), held in front of the camera. The lettering is set here in stock fonts; no photograph is used.
// The row and seat are made up; the aisle or section is the one the walk ends in (sections.ts).

export interface Stub { fare: Fare; year: number; /** YYYYMMDD */ date: string; dow: string; /** minutes after midnight */ start: number; /** "ST. LOUIS" */ visitor: string; /** nth home game */ game: number; /** "Aisle 121" */ num: string; logo: HTMLImageElement | null; park: string }

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const SLAB = 'Rockwell, "Roboto Slab", "Bookman Old Style", Georgia, serif', WIDE = '"Copperplate Gothic Bold", "Arial Black", "Archivo Black", Arial, sans-serif', DOTS = '"OCR A Std", "Lucida Console", "DejaVu Sans Mono", Menlo, monospace', SANS = '"Arial Narrow", "Helvetica Neue", Arial, sans-serif';
const clock = (m: number) => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const SIZE: Record<Fare['look'], [w: number, h: number, dpi: number]> = { plain: [1.25, 3.25, 340], stub: [1.25, 3.25, 340], tall: [2, 5.2, 220], phone: [2.82, 5.8, 190] }; // inches; the stub's width from one of 1956, the rest are assumptions
const ROW = 6, SEAT = 4;

function paper(s: Stub): HTMLCanvasElement {
  const [w, h, dpi] = SIZE[s.fare.look], c = document.createElement('canvas'); c.width = Math.round(w * dpi); c.height = Math.round(h * dpi);
  const x = c.getContext('2d')!, W = c.width, H = c.height;
  /** Text fitted to a width: `cx` its middle, `y` its baseline. */
  const put = (t: string | number, cx: number, y: number, px: number, font: string, width: number, fill: string, stretch = false) => {
    x.font = `${font.startsWith('!') ? '700 ' : ''}${px}px ${font.replace('!', '')}`; x.fillStyle = fill; x.textAlign = 'center'; t = String(t); const m = x.measureText(t).width, k = stretch ? width / m : Math.min(1, width / m);
    x.save(); x.translate(cx, y); x.scale(k, 1); x.fillText(t, 0, 0); x.restore();
  };
  const rule = (y: number, t: number, fill: string, a = 0.03, b = 0.97) => { x.fillStyle = fill; x.fillRect(W * a, y, W * (b - a), t); };
  const fibres = (n: number, dark: string, light: string) => { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { x.fillStyle = rnd() < 0.5 ? dark : light; x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 4, 1 + rnd() * 2); } };
  const day = +s.date.slice(6, 8), mon = MON[+s.date.slice(4, 6) - 1];
  if (s.fare.look === 'plain') {
    // no ticket of these years was found: nothing here is given as its wording
    x.fillStyle = '#e7c8b3'; x.fillRect(0, 0, W, H); fibres(1500, '#cfae9630', '#fff3'); const ink = '#483c3c';
    put(String(s.year), W / 2, H * 0.17, 190, '!' + SLAB, W * 0.86, ink); rule(H * 0.205, 5, ink);
    put('BOX SEAT', W / 2, H * 0.285, 78, '!' + SLAB, W * 0.88, ink); rule(H * 0.32, 5, ink);
    put(dollars(s.fare.price).includes('.') ? dollars(s.fare.price) : dollars(s.fare.price) + '.00', W / 2, H * 0.45, 150, '!' + SLAB, W * 0.86, '#b4584b'); rule(H * 0.5, 5, ink);
  } else if (s.fare.look === 'stub') {
    x.fillStyle = '#e7c8b3'; x.fillRect(0, 0, W, H); fibres(1500, '#cfae9630', '#fff3'); const ink = '#40363a', red = '#a8372f', total = '$' + s.fare.price.toFixed(2);
    ([['11', 0.17, 'Box'], ['3', 0.53, 'Tier'], [String(SEAT), 0.88, 'Seat']] as [string, number, string][]).forEach(([n, at, t], i) => { put(n, W * at, H * 0.108, i === 1 ? 160 : 136, '!' + SANS, W * 0.26, ink); put(t, W * at, H * 0.138, 36, '!' + SLAB, W * 0.24, ink); });
    rule(H * 0.146, 5, ink); put('THE CUBS', W / 2, H * 0.192, 58, '!' + WIDE, W * 0.92, ink, true); put("Chicago Nat'l League Ball Club", W / 2, H * 0.222, 32, '!' + SLAB, W * 0.92, ink, true); rule(H * 0.234, 5, ink);
    put('B O X', W / 2, H * 0.272, 48, '!' + SLAB, W * 0.5, ink);
    if (s.year === 1927) { put('Established Price  $1.36', W * 0.345, H * 0.302, 30, '!' + SLAB, W * 0.63, ink, true); put('Tax Paid     -      .14', W * 0.345, H * 0.328, 30, '!' + SLAB, W * 0.63, ink, true); put(total, W * 0.84, H * 0.322, 58, '!' + SLAB, W * 0.27, ink); }
    else { put('Established Price', W * 0.31, H * 0.316, 34, '!' + SLAB, W * 0.55, ink); put(total, W * 0.79, H * 0.322, 66, '!' + SLAB, W * 0.36, ink); } // how the tax was shared out is known for 1927 only
    rule(H * 0.342, 5, ink);
    x.save(); x.translate(W * 0.6, H * 0.43); x.rotate(-Math.PI / 2); put(String(day), 0, 88, 300, '!' + SANS, W * 0.42, red); x.restore();
    x.save(); x.translate(W * 0.19, H * 0.43); x.rotate(-Math.PI / 2); put(mon + '.', 0, 18, 58, '!' + SANS, W * 0.4, red); x.restore();
    x.save(); x.translate(W * 0.93, H * 0.43); x.rotate(-Math.PI / 2); put(String(s.year), 0, 10, 44, '!' + SANS, W * 0.4, red); x.restore();
    x.fillStyle = ink; x.fillRect(W * 0.03, H * 0.515, W * 0.94, H * 0.125); put('RAIN', W / 2, H * 0.587, 100, '!' + WIDE, W * 0.84, '#ecd3bf', true); put('CHECK', W * 0.53, H * 0.628, 46, '!' + WIDE, W * 0.5, '#ecd3bf');
    ['In the event that 4 1-2 innings of', 'this game are not played, this', 'coupon will be good for any sub-', 'sequent regular championship', 'game this season, and may be', 'exchanged at box office for this', 'priced ticket.'].forEach((t, i) => { x.font = `600 24px ${SLAB}`; x.textAlign = 'left'; x.fillStyle = ink; x.fillText(t, W * 0.03, H * (0.668 + i * 0.0225), W * 0.94); });
    put('NO MONEY REFUNDED', W / 2, H * 0.832, 27, '!' + SLAB, W * 0.86, ink); put('This Ticket is Not Transferable', W / 2, H * 0.86, 30, '!' + SLAB, W * 0.93, ink);
  } else if (s.fare.look === 'tall') {
    // field box blue, read on the ticket of September 30, 1995
    const ground = '#0f76bb', ink = '#26262a', print = '#2f3e78'; x.fillStyle = ground; x.fillRect(0, 0, W, H); const L = W * 0.06, R = W * 0.94, m = [0.2, 0.5, 0.8], aisle = s.num.replace(/\D/g, '');
    const panel = (y0: number, y1: number) => { x.fillStyle = '#f4f1ea'; x.fillRect(L, y0, R - L, y1 - y0); };
    panel(H * 0.022, H * 0.29); ['AISLE', 'ROW', 'SEAT'].forEach((t, i) => put(t, W * m[i], H * 0.052, 27, SANS, 100, print));
    [aisle, String(ROW), String(SEAT)].forEach((t, i) => put(t, W * m[i], H * 0.094, 52, '!' + SANS, 110, ink));
    put('FIELD BOX', W / 2, H * 0.138, 44, DOTS, W * 0.7, ink); const total = s.fare.basis === 'seat' ? '$' + s.fare.price.toFixed(2) : ''; // 2016-18: only the park's average is known, which is not this seat's price, so none is printed
    put(total, W / 2, H * 0.205, 50, '!' + DOTS, W * 0.6, ink); put('GAME', W * 0.24, H * 0.262, 30, SANS, 100, print); put(String(s.game), W * 0.52, H * 0.262, 46, DOTS, 120, ink);
    put(s.park.toUpperCase(), W / 2, H * 0.336, 62, '!' + SANS, W * 0.8, '#16243f', true); put(String(s.year), W / 2, H * 0.377, 52, '!' + SANS, W * 0.5, '#16243f');
    if (s.logo) { const d = W * 0.58; x.beginPath(); x.arc(W / 2, H * 0.505, d / 2 + 5, 0, 7); x.fillStyle = '#f4f1ea'; x.fill(); const k = Math.min(d / s.logo.naturalWidth, d / s.logo.naturalHeight), w1 = s.logo.naturalWidth * k, h1 = s.logo.naturalHeight * k; x.drawImage(s.logo, W / 2 - w1 / 2, H * 0.505 - h1 / 2, w1, h1); }
    put('— VS —', W / 2, H * 0.652, 38, '!' + SANS, W * 0.5, '#16243f');
    panel(H * 0.668, H * 0.978); put(s.visitor, W / 2, H * 0.71, 46, DOTS, W * 0.78, ink); put(`${mon}.${day},${s.year}`, W / 2, H * 0.75, 42, DOTS, W * 0.78, ink);
    put('— ADMIT ONE —', W / 2, H * 0.782, 26, '!' + SANS, W * 0.6, print); put('Subject to the conditions set forth on the back hereof', W / 2, H * 0.798, 14, SANS, W * 0.8, print);
    put(`${s.dow.toUpperCase()} ${clock(s.start)}`, W / 2, H * 0.836, 42, DOTS, W * 0.78, ink); put(total, W / 2, H * 0.874, 38, DOTS, W * 0.6, ink);
    [aisle, String(ROW), String(SEAT)].forEach((t, i) => put(t, W * m[i], H * 0.938, 46, '!' + SANS, 110, ink)); ['AISLE', 'ROW', 'SEAT'].forEach((t, i) => put(t, W * m[i], H * 0.962, 22, SANS, 100, print));
    // the perforated sides
    x.globalCompositeOperation = 'destination-out'; for (let y = 6; y < H; y += 12) for (const u of [0, W]) { x.beginPath(); x.arc(u, y, 3.4, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over';
  } else {
    // the club's phone ticket shows the section, row and seat with a barcode; how the screen is laid out and colored is an assumption
    const B = '#0e3386'; x.fillStyle = '#f5f6f9'; x.fillRect(0, 0, W, H); x.fillStyle = B; x.fillRect(0, 0, W, H * 0.36);
    put(clock(s.start - 25).replace(/ .M/, ''), W * 0.16, H * 0.036, 21, '!' + SANS, 80, '#fff'); x.fillStyle = '#fff'; x.fillRect(W * 0.82, H * 0.022, 34, 15); x.fillStyle = '#04060c'; x.beginPath(); x.roundRect(W * 0.36, H * 0.014, W * 0.28, H * 0.027, 15); x.fill();
    if (s.logo) { const k = W * 0.24 / Math.max(s.logo.naturalWidth, s.logo.naturalHeight), w1 = s.logo.naturalWidth * k, h1 = s.logo.naturalHeight * k; x.beginPath(); x.arc(W / 2, H * 0.135, W * 0.135, 0, 7); x.fillStyle = '#fff'; x.fill(); x.drawImage(s.logo, W / 2 - w1 / 2, H * 0.135 - h1 / 2, w1, h1); }
    put(`${s.visitor.replace(/\w+/g, t => t[0] + t.slice(1).toLowerCase())} at Chicago`, W / 2, H * 0.255, 36, '!' + SANS, W * 0.86, '#fff'); put(`${s.dow}, ${mon[0] + mon.slice(1).toLowerCase()} ${day}, ${s.year} · ${clock(s.start)}`, W / 2, H * 0.293, 26, SANS, W * 0.86, '#dce5ff'); put(s.park, W / 2, H * 0.326, 26, SANS, W * 0.86, '#dce5ff');
    [['Section', s.num.replace(/\D*/, '')], ['Row', String(ROW)], ['Seat', String(SEAT)]].forEach(([t, n], i) => { put(t, W * [0.2, 0.52, 0.8][i], H * 0.405, 25, SANS, 130, '#5b6270'); put(n, W * [0.2, 0.52, 0.8][i], H * 0.462, 58, '!' + SANS, 150, '#141a28'); });
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W * 0.08, H * 0.5, W * 0.84, H * 0.2, 16); x.fill(); x.fillStyle = '#10131a'; // stripes that stand for a barcode: they hold no code
    let r = 5; for (let u = W * 0.13; u < W * 0.86;) { r = (r * 16807) % 2147483647; const w1 = 2 + r % 6; x.fillRect(u, H * 0.52, w1, H * 0.16); u += w1 + 2 + (r >> 4) % 6; }
    put(s.fare.kind, W / 2, H * 0.745, 28, '!' + SANS, W * 0.8, '#141a28');
  }
  return c;
}

const HAND = 'public/data/people/hand';
/** Where the thumb comes down on each kind of ticket: how far right of its middle (in), and how far up from its foot (a share of its height).
 *  The ticket lies on the first two fingers with its foot in the palm. `SCALE`: how large the hand is drawn beside each: life size with the telephone, smaller with paper, which would be lost in it
 *  (and at the size the ticket is shown, to be read, a hand of full size filled the corner of the picture). */
const ASIDE: Record<Fare['look'], number> = { plain: 0.25, stub: 0.25, tall: 0.45, phone: 0.55 }, BELOW: Record<Fare['look'], number> = { plain: 0.2, stub: 0.2, tall: 0.2, phone: 0.3 }, SCALE: Record<Fare['look'], number> = { plain: 0.7, stub: 0.7, tall: 0.85, phone: 1 };
const rest = new THREE.Vector3(), low = new THREE.Vector3();
export class TicketHand {
  readonly group = new THREE.Group(); /** Held up, or on its way down out of the picture. */ up = false;
  private k = 0; private sheet: THREE.Mesh | null = null; private phone: THREE.Mesh | null = null; private look: Fare['look'] = 'stub'; private size: [number, number] = [1.25, 3.25]; private t = 0; private hand: THREE.Mesh | null = null; private grips: Partial<Record<'paper' | 'phone', THREE.BufferGeometry>> = {}; private paperMat: THREE.MeshStandardMaterial;
  constructor() {
    this.paperMat = new THREE.MeshStandardMaterial({ roughness: 0.82, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.2, fog: false }); this.group.visible = false; this.group.name = 'ticket';
    void this.load();
  }
  /** Two hands of the same build (scripts/people/hand.py): one with the thumb down on paper, one with it a telephone's thickness higher. */
  private async load() {
    try {
      const shape = async (file: string) => {
        const bytes = await fetch(file).then(r => { if (!r.ok) throw new Error(String(r.status)); return new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); });
        const [n, m] = new Uint32Array(bytes, 0, 2); let o = 8; const part = (len: number) => bytes.slice(o, o += len), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(part(n * 6)), v => v / 2000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(part(n * 3)), 3, true));
        g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(part(n * 4)), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(part(m * 2)), 1)); return g;
      };
      const [paper, phone, map] = await Promise.all([shape(HAND + '.bin'), shape(HAND + '-phone.bin'), new THREE.TextureLoader().loadAsync(HAND + '.webp')]);
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; this.grips = { paper, phone };
      const h = new THREE.Mesh(this.look === 'phone' ? phone : paper, new THREE.MeshStandardMaterial({ map, color: 0xe9d3c2, roughness: 0.62, side: THREE.DoubleSide, fog: false })); h.frustumCulled = false; this.hand = h; this.group.add(h);
    } catch { /* without the hand the ticket alone comes up */ }
  }
  set(s: Stub) {
    const c = paper(s), [w, h] = SIZE[s.fare.look]; this.look = s.fare.look; this.size = [w, h];
    this.paperMat.map?.dispose(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.paperMat.map = this.paperMat.emissiveMap = t; this.paperMat.needsUpdate = true;
    const lit = this.look === 'phone'; this.paperMat.roughness = lit ? 0.25 : 0.82; this.paperMat.emissiveIntensity = lit ? 0.9 : 0.2; this.paperMat.alphaTest = this.look === 'tall' ? 0.5 : 0;
    if (this.sheet) { this.sheet.geometry.dispose(); this.sheet.removeFromParent(); } if (this.phone) { this.phone.geometry.dispose(); this.phone.removeFromParent(); this.phone = null; }
    const grip = lit ? this.grips.phone : this.grips.paper; if (this.hand && grip) this.hand.geometry = grip;
    const g = new THREE.PlaneGeometry(w, h, 6, 28), p = g.attributes.position, below = h * BELOW[this.look], reach = 2.9 * SCALE[this.look]; // how far below the thumb it reaches; where the fingers under it end
    // paper lies on the fingers, so it cups toward the eye at its edges (behind, the fingers would show through it) and leans away only past the fingertips
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + h / 2 - below, u = p.getX(i); p.setY(i, y); p.setZ(i, lit ? 0.012 : 0.02 + 0.035 * u * u - 0.035 * Math.max(0, y - reach) ** 2); }
    g.computeVertexNormals(); this.sheet = new THREE.Mesh(g, this.paperMat); this.sheet.position.x = -ASIDE[this.look]; this.sheet.frustumCulled = false; this.group.add(this.sheet);
    if (lit) {
      const r = 0.42, a = w / 2 + 0.09, b = h / 2 + 0.09, sh = new THREE.Shape(); sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b); sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
      const e = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 6 }); e.translate(-ASIDE.phone, h / 2 - below, -0.3);
      this.phone = new THREE.Mesh(e, new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.4, metalness: 0.3, fog: false })); this.phone.frustumCulled = false; this.group.add(this.phone);
    }
  }
  get ready() { return !!this.sheet; }
  /** Moves it for this frame; true while it is moving. `eye`: feet walked, for the step. */
  tick(dt: number, camera: THREE.PerspectiveCamera, walked: number, still: boolean): boolean {
    if (!this.sheet) return false; const goal = this.up ? 1 : 0, was = this.k;
    this.k = still ? goal : this.up ? Math.min(1, this.k + dt / 0.95) : Math.max(0, this.k - dt / 0.7); this.group.visible = this.k > 0; if (!this.group.visible) return was !== this.k;
    this.t += dt; const e = this.k * this.k * (3 - 2 * this.k), D = 2.15, P = camera.projectionMatrix.elements, tall = 2 * D / P[5], wide = 2 * D / P[0], portrait = wide < tall;
    const [w, h] = this.size, share = this.look === 'phone' ? 0.6 : this.look === 'tall' ? 0.6 : 0.52, s = Math.min(share * tall * (portrait ? 0.78 : 1) / h, (portrait ? 0.62 : 0.3) * wide / w);
    // where the middle of the ticket stands in the picture, then where the thumb must be for that; the lens may be off centre (engine.ts setPad)
    const at = (x: number, y: number, into: THREE.Vector3) => into.set((x + P[8]) / P[0] * D, (y + P[9]) / P[5] * D, -D);
    at(portrait ? 0.02 : 0.42, portrait ? 0.12 : 0.1, rest); rest.x += s * ASIDE[this.look]; rest.y -= s * h * (0.5 - BELOW[this.look]); low.copy(rest); low.y -= tall * 1.25; low.x += 0.5; low.z += 0.25;
    const step = walked * Math.PI / 2.7, sway = Math.sin(this.t * 1.1) * 0.006;
    this.group.position.lerpVectors(low, rest, e); this.group.position.y += (Math.abs(Math.sin(step)) * 0.012 + sway) * tall * 0.5; this.group.position.x += Math.sin(step) * 0.006 * wide * 0.5;
    this.group.rotation.set(-0.16 - (1 - e) * 0.9, -0.1 + (1 - e) * 0.35 + sway, -0.035 + (1 - e) * -0.3 + Math.sin(step) * 0.008, 'YXZ'); this.group.scale.setScalar(s); this.hand?.scale.setScalar(SCALE[this.look]);
    return was !== this.k || this.up;
  }
  /** After dark the paper is lit by the lamps at the gate. */
  light(night: number) { if (this.look !== 'phone') this.paperMat.emissiveIntensity = 0.16 + 0.3 * night; }
}
