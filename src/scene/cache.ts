/**
 * The module caches of geometries, materials and textures (textures.ts, park.ts sharedMat, players.ts and the rest) are
 * shared by every year-world built. When the engine drops a world (engine.ts dropWorld), whatever only that world used is
 * disposed and taken out of these caches here, so a long visit through the years does not keep every year's textures on
 * the graphics card and every year's canvases in memory, which made phones reload the page.
 */
import { drop, empty } from './canvas';
import type * as THREE from 'three';

const caches: Map<unknown, unknown>[] = [];

/** Register a module cache; returns it. */
export function registerCache<K, V>(m: Map<K, V>): Map<K, V> { caches.push(m as Map<unknown, unknown>); return m; }

/** Take what has been disposed out of every registered cache, so the next world to need it builds it afresh; and what no world
 *  in `live` draws (a picture made for something that was then not built, say), which nothing would ever have taken out. */
export function forget(dead: Set<unknown>, live: Set<unknown>) {
  const ours = (v: unknown) => { const o = v as { isTexture?: boolean; isMaterial?: boolean; isBufferGeometry?: boolean } | null; return !!o && (o.isTexture || o.isMaterial || o.isBufferGeometry); };
  for (const m of caches) for (const [k, v] of m) if (dead.has(v) || (ours(v) && !live.has(v))) { m.delete(k); if ((v as THREE.Texture)?.isTexture) drop(v as THREE.Texture); }
  // a canvas the card was never sent keeps its memory until it is collected, which can be long after (canvas.ts)
  for (const v of dead) { const t = v as THREE.Texture; if (!t.isTexture) continue; drop(t); if (t.userData.paint) empty(t.source.data as HTMLCanvasElement); }
}
