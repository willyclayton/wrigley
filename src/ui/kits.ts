// Flat front-view drawings of a uniform (cap, jersey, trousers, stockings), built from the data in
// src/data/uniforms.ts. These are our own simple drawings: no photograph or published illustration is
// traced or embedded. Chest marks that are a club logo use the public-domain logo files in public/logos;
// lettering is set in stock fonts, so its shape is an approximation of the real typeface.
import type { Kit, Mark } from '../data/uniforms';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const OUT = 'rgba(0,0,0,0.45)';
let seq = 0;

/** Front view, 120 x 172 units. The player's left is the viewer's right. */
export function kitSvg(k: Kit, base: string, opts: { cls?: string; title?: string; num?: number | null } = {}): string {
  const id = `k${++seq}`;
  const j = k.jersey, p = k.pants, s = k.socks, cap = k.cap;
  const parts: string[] = [];
  const add = (x: string) => parts.push(x);
  const sideX = (side: Mark['side']) => (side === 'left' ? 72 : side === 'right' ? 48 : 60);

  // ---- cap: a round crown over a short bill, or a flat-topped pillbox with bands
  const capY = 2;
  if (cap.shape === 'pillbox') {
    add(`<path d="M45 ${capY + 3} L75 ${capY + 3} L77 ${capY + 21} L43 ${capY + 21} Z" fill="${cap.crown}" stroke="${OUT}" stroke-width="0.6"/>`);
    for (const [i, c] of (cap.bands ?? []).entries()) add(`<rect x="44" y="${capY + 6 + i * 4}" width="32" height="1.8" fill="${c}"/>`);
  } else {
    add(`<path d="M43 ${capY + 21} Q43 ${capY + 1} 60 ${capY + 1} Q77 ${capY + 1} 77 ${capY + 21} Z" fill="${cap.crown}" stroke="${OUT}" stroke-width="0.6"/>`);
    if (cap.panel) add(`<path d="M52 ${capY + 21} Q52 ${capY + 3} 60 ${capY + 1.2} Q68 ${capY + 3} 68 ${capY + 21} Z" fill="${cap.panel}"/>`);
    if (cap.pin) add(`<clipPath id="${id}cc"><path d="M43 ${capY + 21} Q43 ${capY + 1} 60 ${capY + 1} Q77 ${capY + 1} 77 ${capY + 21} Z"/></clipPath><g clip-path="url(#${id}cc)"><path d="${[46, 49.5, 53, 56.5, 60, 63.5, 67, 70.5, 74].map(x => `M${x} ${capY} L${x} ${capY + 22}`).join(' ')}" stroke="${cap.pin}" stroke-width="0.5"/></g>`);
    if (cap.seams) add(`<path d="M60 ${capY + 1} L60 ${capY + 21} M60 ${capY + 1} Q50 ${capY + 6} 48 ${capY + 21} M60 ${capY + 1} Q70 ${capY + 6} 72 ${capY + 21}" fill="none" stroke="${cap.seams}" stroke-width="0.7"/>`);
    add(`<circle cx="60" cy="${capY + 1.6}" r="1.4" fill="${cap.button ?? cap.crown}" stroke="${OUT}" stroke-width="0.4"/>`);
  }
  add(`<path d="M40 ${capY + 21} Q60 ${capY + 18} 80 ${capY + 21} Q60 ${capY + 29} 40 ${capY + 21} Z" fill="${cap.bill}" stroke="${OUT}" stroke-width="0.6"/>`);
  if (cap.mark) add(markSvg(cap.mark, 60, capY + 13.5, 15, 12, base, id + 'c'));

  // ---- arms: the undershirt (or the jersey itself when the sleeves are long) from shoulder to wrist
  const armL = 'M36 34 L25 38 L13 86 L21 89 L31 53 Z', armR = 'M84 34 L95 38 L107 86 L99 89 L89 53 Z';
  const longSleeve = j.sleeve === 'long';
  for (const a of [armL, armR]) add(`<path d="${a}" fill="${longSleeve ? j.base : j.under}" stroke="${OUT}" stroke-width="0.6"/>`);
  (j.underStripes ?? []).forEach((c, i) => { const o = 4 + i * 2.6; add(`<path d="M${13.7 + o * 0.25} ${86 - o} L${21.7 + o * 0.25} ${89 - o} M${106.3 - o * 0.25} ${86 - o} L${98.3 - o * 0.25} ${89 - o}" stroke="${c}" stroke-width="1.3"/>`); });
  // jersey sleeves (not on a vest)
  const sl = j.sleeve === 'long' ? 1 : j.sleeve === 'elbow' ? 0.55 : j.sleeve === 'short' ? 0.3 : 0;
  const sleevePath = (r: boolean) => {
    const m = (x: number) => (r ? 120 - x : x);
    const yb = 38 + 48 * sl, xo = 25 - 12 * sl, xi = 31 - 10 * sl + (sl > 0.9 ? 2 : 0);
    return `M${m(36)} 34 L${m(25)} 38 L${m(xo)} ${yb} L${m(xo + 8)} ${yb + 3} L${m(xi)} ${Math.min(53, 44 + 9 * sl)} Z`;
  };
  // ---- body
  const neckY = j.neck === 'v' ? 44 : j.neck === 'crew' ? 36 : 38;
  const body = `M36 34 L52 31 Q60 ${neckY} 68 31 L84 34 L85 40 L83 98 L37 98 L35 40 Z`;
  const clip = `<clipPath id="${id}j"><path d="${body}"/>${sl ? `<path d="${sleevePath(false)}"/><path d="${sleevePath(true)}"/>` : ''}${longSleeve ? `<path d="${armL}"/><path d="${armR}"/>` : ''}</clipPath>`;
  if (sl) for (const r of [false, true]) add(`<path d="${sleevePath(r)}" fill="${j.base}" stroke="${OUT}" stroke-width="0.6"/>`);
  if (j.sleeve === 'vest') {
    // a vest's arm holes are cut deep, so the undershirt shows at the shoulder
    add(`<path d="${body}" fill="${j.base}" stroke="${OUT}" stroke-width="0.6"/>`);
    add(`<path d="M36 34 Q41 44 37 56 L35 40 Z M84 34 Q79 44 83 56 L85 40 Z" fill="${j.under}"/>`);
  } else add(`<path d="${body}" fill="${j.base}" stroke="${OUT}" stroke-width="0.6"/>`);
  if (j.pin) {
    const lines: string[] = [];
    for (let x = 5; x < 120; x += 3.2) lines.push(`M${x.toFixed(1)} 30 L${x.toFixed(1)} 100`);
    add(`<g clip-path="url(#${id}j)"><path d="${lines.join(' ')}" stroke="${j.pin}" stroke-width="0.55" opacity="0.9"/></g>`);
  }
  // sleeve ends: stripes or a piped edge
  const cuffs = (cols: string[], w: number) => {
    for (const r of [false, true]) {
      const m = (x: number) => (r ? 120 - x : x);
      const yb = 38 + 48 * sl, xo = 25 - 12 * sl;
      cols.forEach((c, i) => {
        const o = (i + 1) * (w + 0.9);
        add(`<path d="M${m(xo + 1.2 * o / 4)} ${yb - o} L${m(xo + 8 + 1.2 * o / 4)} ${yb + 3 - o}" stroke="${c}" stroke-width="${w}"/>`);
      });
    }
  };
  if (sl && j.sleeveStripes?.length) cuffs(j.sleeveStripes, 1.3);
  const pip = j.piping;
  if (pip) {
    const w = 1.1;
    if (pip.where.includes('sleeves') && sl) cuffs([pip.color], w);
    if (pip.where.includes('collar')) add(`<path d="M52 31 Q60 ${neckY} 68 31" fill="none" stroke="${pip.color}" stroke-width="${w}"/>`);
    if (pip.where.includes('armholes') && j.sleeve === 'vest') add(`<path d="M36 34 Q41 44 37 56 M84 34 Q79 44 83 56" fill="none" stroke="${pip.color}" stroke-width="${w}"/>`);
    if (pip.where.includes('placket') && j.front !== 'pullover') add(`<path d="M${j.front === 'zip' ? 60 : 61.6} ${neckY} L${j.front === 'zip' ? 60 : 61.6} 98" stroke="${pip.color}" stroke-width="${w}"/>`);
    if (pip.where.includes('shoulders')) add(`<path d="M52 31 L36 34 L25 38 M68 31 L84 34 L95 38" fill="none" stroke="${pip.color}" stroke-width="${w}"/>`);
  }
  // collar flaps on the early shirts
  if (j.neck === 'band') add(`<path d="M52 31 Q60 ${neckY - 1} 68 31 L68 29 Q60 ${neckY - 3} 52 29 Z" fill="${j.collarColor ?? j.under}" stroke="${OUT}" stroke-width="0.4"/>`);
  if (j.neck === 'collar') add(`<path d="M52 31 L50 36 L58 39 L60 ${neckY} Z M68 31 L70 36 L62 39 L60 ${neckY} Z" fill="${j.collarColor ?? j.base}" stroke="${OUT}" stroke-width="0.5"/>`);
  if (j.neck === 'crew' || j.neck === 'v') {
    const t = j.neckTrim ?? [];
    t.forEach((c, i) => add(`<path d="M${52 + i} ${31 + i * 0.8} Q60 ${neckY + i * 1.6} ${68 - i} ${31 + i * 0.8}" fill="none" stroke="${c}" stroke-width="1.1"/>`));
  }
  // front: buttons down a placket, a zipper, or a pullover with none
  if (j.front === 'button') {
    add(`<path d="M60 ${neckY} L60 98" stroke="${OUT}" stroke-width="0.4"/>`);
    for (let y = neckY + 4; y < 96; y += 9) add(`<circle cx="58.6" cy="${y}" r="0.95" fill="#f4f2ea" stroke="${OUT}" stroke-width="0.4"/>`);
  } else if (j.front === 'zip') {
    add(`<path d="M60 ${neckY} L60 98" stroke="#6b6e76" stroke-width="1.1"/><rect x="58.8" y="${neckY}" width="2.4" height="3.2" rx="0.6" fill="#c9cbd0" stroke="${OUT}" stroke-width="0.3"/>`);
  } else if (j.placket) {
    add(`<path d="M60 ${neckY} L60 ${neckY + 10}" stroke="${OUT}" stroke-width="0.4"/>`);
    for (const y of [neckY + 3, neckY + 8]) add(`<circle cx="58.6" cy="${y}" r="0.9" fill="#f4f2ea" stroke="${OUT}" stroke-width="0.4"/>`);
  }
  // chest mark, front number, sleeve patch
  if (j.chest) {
    const m = j.chest, wide = m.side === 'center' || !m.side;
    add(markSvg(m, wide ? 60 : sideX(m.side), m.y ?? 56, m.w ?? (wide ? 40 : 18), m.h ?? (wide ? 15 : 18), base, id + 'm'));
  }
  const ux = j.chestUnknown === 'right' ? 48 : 72;
  if (j.chestUnknown && !j.chest) add(`<circle cx="${ux}" cy="56" r="7" fill="none" stroke="${OUT}" stroke-width="0.7" stroke-dasharray="1.6 1.4"/><text x="${ux}" y="59.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="10" fill="${OUT}">?</text>`);
  if (j.chest2) add(markSvg(j.chest2, sideX(j.chest2.side), j.chest2.y ?? 56, j.chest2.w ?? 16, j.chest2.h ?? 16, base, id + 'n'));
  if (j.number) add(markSvg({ kind: 'text', text: String(opts.num ?? 8), font: j.number.font ?? 'block', color: j.number.color, edge: j.number.edge }, sideX(j.number.side), j.number.y ?? 76, 8, 10, base, id + 'u'));
  for (const [i, pt] of (j.patches ?? []).entries()) {
    const x = pt.sleeve === 'left' ? 96 : 24, y = 46 + i * 0;
    add(pt.logo
      ? `<circle cx="${x}" cy="${y}" r="5.2" fill="#f4f2ea" stroke="${OUT}" stroke-width="0.4"/><image href="${base + pt.logo}" x="${x - 4.6}" y="${y - 4.6}" width="9.2" height="9.2" preserveAspectRatio="xMidYMid meet"/>`
      : `<circle cx="${x}" cy="${y}" r="4.6" fill="${pt.color ?? '#0e3386'}" stroke="${pt.edge ?? OUT}" stroke-width="0.7"/>`);
  }

  // ---- trousers, belt and stockings
  const long = p.length === 'full', calf = p.length === 'calf';
  const hemY = long ? 160 : calf ? 146 : 136;
  const legs = `M37 101 L83 101 L84 ${hemY} L63 ${hemY} L60 116 L57 ${hemY} L36 ${hemY} Z`;
  // stockings first, so the trouser cuff sits over them
  if (!long) {
    for (const x0 of [37, 63]) {
      const x1 = x0 + 20, y0 = hemY - 2, y1 = 164;
      if (s.stirrup) {
        add(`<rect x="${x0 + 1}" y="${y0}" width="18" height="${y1 - y0}" fill="${s.sanitary ?? '#f2f1ec'}" stroke="${OUT}" stroke-width="0.5"/>`);
        const cut = s.cut ?? 0.4, top = y1 - (y1 - y0) * cut;
        add(`<path d="M${x0 + 1} ${y0} L${x1 - 1} ${y0} L${x1 - 1} ${y1} L${x1 - 4} ${y1} Q${x0 + 10} ${top} ${x0 + 4} ${y1} L${x0 + 1} ${y1} Z" fill="${s.color}" stroke="${OUT}" stroke-width="0.5"/>`);
      } else add(`<rect x="${x0 + 1}" y="${y0}" width="18" height="${y1 - y0}" fill="${s.color}" stroke="${OUT}" stroke-width="0.5"/>`);
      if (s.lower) add(`<rect x="${x0 + 1}" y="${(y0 + y1) / 2 + 2}" width="18" height="${(y1 - y0) / 2 - 2}" fill="${s.lower}" stroke="${OUT}" stroke-width="0.5"/>`);
      if (s.band) add(`<rect x="${x0 + 1}" y="${y0 + 6}" width="18" height="5" fill="${s.band}"/>`);
      (s.stripes ?? []).forEach((c, i) => add(`<rect x="${x0 + 1}" y="${y0 + 5 + i * 3}" width="18" height="1.8" fill="${c}"/>`));
    }
  }
  add(`<path d="${legs}" fill="${p.color}" stroke="${OUT}" stroke-width="0.6"/>`);
  if (p.pin) {
    const lines: string[] = [];
    for (let x = 38.5; x < 84; x += 3.2) lines.push(`M${x.toFixed(1)} 101 L${x.toFixed(1)} ${hemY}`);
    add(`<clipPath id="${id}p"><path d="${legs}"/></clipPath><g clip-path="url(#${id}p)"><path d="${lines.join(' ')}" stroke="${p.pin}" stroke-width="0.55" opacity="0.9"/></g>`);
  }
  for (const [i, c] of (p.stripe ?? []).entries()) add(`<path d="M${37.6 + i * 1.6} 102 L${36.8 + i * 1.6} ${hemY - 0.5} M${82.4 - i * 1.6} 102 L${83.2 - i * 1.6} ${hemY - 0.5}" stroke="${c}" stroke-width="1.3"/>`);
  add(`<rect x="37" y="98" width="46" height="4" fill="${k.belt ?? '#1d1d1f'}" stroke="${OUT}" stroke-width="0.4"/>`);
  if (k.beltless) add(`<rect x="37" y="98" width="46" height="4" fill="${p.color}"/><path d="M37 100 L83 100" stroke="${k.belt ?? OUT}" stroke-width="1.6"/>`);
  else add(`<rect x="58" y="98.4" width="4" height="3.2" fill="none" stroke="#b9b39c" stroke-width="0.6"/>`);
  // shoes
  for (const x0 of [36, 63]) add(`<path d="M${x0} 164 L${x0 + 21} 164 L${x0 + 22} 170 L${x0 - 1} 170 Z" fill="${k.shoes ?? '#121214'}"/>`);

  const t = opts.title ? `<title>${esc(opts.title)}</title>` : '';
  return `<svg class="${opts.cls ?? 'kit'}" viewBox="0 0 120 172" role="img" aria-label="${esc(opts.title ?? k.label)}">${t}<defs>${clip}</defs>${parts.join('')}</svg>`;
}

const FONTS: Record<NonNullable<Mark['font']>, string> = {
  block: `font-family="'Arial Black','Helvetica Neue',Arial,sans-serif" font-weight="900"`,
  serif: `font-family="Georgia,'Times New Roman',serif" font-weight="700"`,
  script: `font-family="'Brush Script MT','Segoe Script','URW Chancery L',cursive" font-weight="700" font-style="italic"`,
  slab: `font-family="Rockwell,'Roboto Slab','Courier New',serif" font-weight="700"`,
};

/** A chest or cap mark centred on (x, y) inside a w x h box: a logo file, or lettering. */
function markSvg(m: Mark, x: number, y: number, w: number, h: number, base: string, id: string): string {
  if (m.kind === 'badge') { const r = Math.min(w, h) / 2; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${m.color ?? '#f4f3ee'}" stroke="${m.edge ?? OUT}" stroke-width="${(r * 0.22).toFixed(2)}"/>`; }
  if (m.kind === 'logo') return `<image href="${base + m.logo}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  const font = FONTS[m.font ?? 'block'], text = esc(m.text ?? '');
  const paint = `fill="${m.color}"${m.edge ? ` stroke="${m.edge}" stroke-width="${(h * 0.09).toFixed(2)}" paint-order="stroke" stroke-linejoin="round"` : ''}`;
  const size = h * (m.font === 'script' ? 1.05 : 0.86);
  if (m.shape === 'arch') {
    const r = w * 0.95;
    const ul = m.underline ? `<path d="M${x - w / 2} ${y + h * 0.42 + h * 0.3} A${r} ${r} 0 0 1 ${x + w / 2} ${y + h * 0.42 + h * 0.3}" fill="none" stroke="${m.underline}" stroke-width="${(h * 0.1).toFixed(2)}"/>` : '';
    return ul + `<path id="${id}" d="M${x - w / 2} ${y + h * 0.42} A${r} ${r} 0 0 1 ${x + w / 2} ${y + h * 0.42}" fill="none"/>` +
      `<text ${font} font-size="${size}" ${paint}><textPath href="#${id}" startOffset="50%" text-anchor="middle" textLength="${w * 0.98}" lengthAdjust="spacingAndGlyphs">${text}</textPath></text>`;
  }
  const rot = m.shape === 'diagonal' ? ` transform="rotate(-14 ${x} ${y})"` : '';
  const fit = text.length > 1 ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : '';
  const ul = m.underline ? `<path d="M${x - w / 2} ${y + size * 0.6} L${x + w / 2} ${y + size * 0.6}" stroke="${m.underline}" stroke-width="${(h * 0.1).toFixed(2)}"${rot}/>` : '';
  return ul + `<text x="${x}" y="${y + size * 0.36}" text-anchor="middle" ${font} font-size="${size}"${fit} ${paint}${rot}>${text}</text>`;
}
