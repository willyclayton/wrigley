// Last step of `npm run deploy`: put a mark of the bundle's content on its address in index.html, so that a browser never
// runs a cached script with a newer page (GitHub Pages lets both be cached for ten minutes).
import { createHash } from 'node:crypto'; import { readFileSync, writeFileSync } from 'node:fs';
let page = readFileSync('index.html', 'utf8');
for (const f of ['assets/app.js', 'assets/app.css']) {
  const v = createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10);
  if (!page.includes(`"./${f}"`)) throw new Error(`${f} is not in index.html`);
  page = page.replace(`"./${f}"`, `"./${f}?v=${v}"`);
}
writeFileSync('index.html', page);
