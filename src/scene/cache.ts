/**
 * The module caches of geometries, materials and textures (textures.ts, park.ts sharedMat, players.ts and the rest) are
 * shared by every year-world built. When the engine drops a world (engine.ts dropWorld), whatever only that world used is
 * disposed and taken out of these caches here, so a long visit through the years does not keep every year's textures on
 * the graphics card and every year's canvases in memory, which made phones reload the page.
 */
const caches: Map<unknown, unknown>[] = [];

/** Register a module cache; returns it. */
export function registerCache<K, V>(m: Map<K, V>): Map<K, V> { caches.push(m as Map<unknown, unknown>); return m; }

/** Take disposed things out of every registered cache, so the next world to need one builds it afresh. */
export function forget(dead: Set<unknown>) {
  for (const m of caches) for (const [k, v] of m) if (dead.has(v)) m.delete(k);
}
