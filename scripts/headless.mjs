// The model's modules loaded without a browser: a page with nothing in it, whose canvases take every call and draw nothing, so
// shapes and places can be measured but pictures cannot. Used by holes.mjs and probe.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), nm = ROOT + '/node_modules/';
// ---- a page with nothing in it: canvases that take every call and draw nothing
const ctxOf = cv => new Proxy({ canvas: cv, font: '10px x' }, {
  get(t, k) {
    if (k in t) return t[k];
    if (k === 'measureText') return s => { const px = +(/([\d.]+)px/.exec(t.font)?.[1] ?? 10), w = String(s).length * px * 0.5; return { width: w, actualBoundingBoxAscent: px * 0.7, actualBoundingBoxDescent: 0, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w, fontBoundingBoxAscent: px * 0.8, fontBoundingBoxDescent: px * 0.2 }; };
    if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => { const W = Math.max(1, Math.round(w ?? a)), H = Math.max(1, Math.round(h ?? b)); return { width: W, height: H, data: new Uint8ClampedArray(W * H * 4) }; };
    if (/^create.*Gradient$|^createPattern$/.test(String(k))) return () => ({ addColorStop() {}, setTransform() {} });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return () => undefined;
  }, set(t, k, v) { t[k] = v; return true; } });
const el = () => { const e = { width: 1, height: 1, style: {}, addEventListener() {}, removeEventListener() {}, getContext: k => (k === '2d' ? ctxOf(e) : null) }; return e; };
const g = globalThis, def = (k, v) => Object.defineProperty(g, k, { value: v, configurable: true, writable: true });
def('document', { createElement: el, createElementNS: el, addEventListener() {}, visibilityState: 'visible', documentElement: {}, body: {}, fonts: { ready: Promise.resolve(), check: () => true, load: async () => [] }, querySelector: () => null });
def('window', g); def('self', g); def('navigator', { webdriver: true, userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4 }); def('location', { hash: '', href: 'http://x/', search: '', pathname: '/' });
def('screen', { width: 1280, height: 800 }); def('matchMedia', () => ({ matches: false, addEventListener() {} })); def('localStorage', { getItem: () => null, setItem() {}, removeItem() {} }); def('sessionStorage', g.localStorage);
def('Image', class { set src(_) {} addEventListener() {} }); def('Path2D', class { constructor() { return new Proxy(this, { get: () => () => undefined }); } }); g.addEventListener ??= () => {}; g.innerWidth = 1280; g.innerHeight = 800; g.devicePixelRatio = 1; g.requestAnimationFrame = () => 0;
g.fetch = async f => { const p = ROOT + '/' + String(f).replace(/^\.?\//, ''); return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('', { status: 404 }); };

export const THREE = await import(nm + 'three/build/three.module.js');
const { createServer } = await import(nm + 'vite/dist/node/index.js');
export const server = await createServer({ root: ROOT, configFile: false, server: { middlewareMode: true, watch: null, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error', cacheDir: '/tmp/holes-cache' });
export const load = f => server.ssrLoadModule('/src/scene/' + f + '.ts');
export const P = await load('park'), C = await load('context'), geom = await load('geom');
