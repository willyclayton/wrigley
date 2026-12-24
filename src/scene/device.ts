// What this device can take. A browser does not say how much memory a page may use; it ends the page when it has used too
// much, and on a phone it then loads the page again. So: a phone gets a firm, small budget from the start, and any device on
// which the page died, or lost its graphics card, gets a lighter one from then on.

const media = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
const LIGHT = 'wrigley.light', LIVE = 'wrigley.live', DAYS = 14 * 864e5;
const read = (s: () => Storage, k: string) => { try { return s().getItem(k); } catch { return null; } }; // storage can be switched off
const write = (s: () => Storage, k: string, v: string | null) => { try { v === null ? s().removeItem(k) : s().setItem(k, v); } catch { /* nothing kept, then */ } };
const session = () => sessionStorage, local = () => localStorage;

/** `phone`: a touch screen, with a phone's or a tablet's memory. `light`: this device has run out before, so it holds one year
 *  at a time and draws smaller pictures (`?light=1` and `?light=0` in the address force it). `died`: the page ended by itself
 *  the last time it was open in this tab. */
export const device = { phone: media('(pointer: coarse)'), light: false, died: false };

if (typeof window !== 'undefined') {
  const forced = /[?&]light=([01])/.exec(location.search)?.[1];
  // While the page is in sight it says so every few seconds. A page that is closed, left or reloaded takes that back; one
  // that dies cannot, and the next one to load in the tab finds it, fresh.
  if (!navigator.webdriver) {
    const last = +(read(session, LIVE) ?? 0); device.died = last > 0 && Date.now() - last < 120e3;
    const beat = () => write(session, LIVE, document.visibilityState === 'visible' ? String(Date.now()) : null);
    beat(); setInterval(beat, 5000); document.addEventListener('visibilitychange', beat); addEventListener('pagehide', () => write(session, LIVE, null)); addEventListener('pageshow', beat);
    if (device.died) write(local, LIGHT, String(Date.now()));
    device.light = Date.now() - +(read(local, LIGHT) ?? 0) < DAYS;
  }
  if (forced) device.light = forced === '1';
}
/** The page ran short while in sight (the graphics card was taken away): light from now on, and for the next two weeks. */
export function goLight() { device.light = true; if (!navigator.webdriver) write(local, LIGHT, String(Date.now())); }
