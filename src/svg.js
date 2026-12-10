// Draws a flat badge. Widths are Verdana's at 11px, and textLength holds them in other fonts.

const WIDTHS = {
  ' ': 3.9, ',': 4, '.': 4, ':': 5, '/': 5, '+': 9, '-': 5, '·': 4, '0': 7, '1': 7, '2': 7, '3': 7, '4': 7, '5': 7, '6': 7,
  '7': 7, '8': 7, '9': 7, a: 6.6, b: 6.9, c: 5.7, d: 6.9, e: 6.6, f: 3.9, g: 6.9, h: 7, i: 3, j: 3.8, k: 6.5, l: 3,
  m: 10.7, n: 7, o: 6.7, p: 6.9, q: 6.9, r: 4.7, s: 5.7, t: 4.3, u: 7, v: 6.5, w: 9, x: 6.5, y: 6.5, z: 5.8,
  I: 4.6, J: 5, M: 9.3, W: 10.9,
};
const COLORS = {
  open: '#1a7f37', 'lunch break': '#9a6700', 'pre-market': '#0969da', 'after hours': '#0969da', overnight: '#0969da',
  holiday: '#59636e', closed: '#59636e', unknown: '#59636e',
};

const width = (text) => Math.round([...text].reduce((sum, c) => sum + (WIDTHS[c] ?? 7.7), 0));
const escape = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function svg(label, { state, detail }, showTimes = true) {
  const message = showTimes && detail ? `${state} · ${detail}` : state;
  const [l, m] = [width(label), width(message)];
  const [left, total] = [l + 12, l + m + 24];
  const title = escape(`${label}: ${state}${detail ? `, ${detail}` : ''}`);
  const text = (value, x, w) =>
    `<text x="${x}" y="14" textLength="${w}" lengthAdjust="spacingAndGlyphs">${escape(value)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="20" role="img" aria-label="${title}">`
    + `<title>${title}</title><clipPath id="r"><rect width="${total}" height="20" rx="3"/></clipPath>`
    + `<g clip-path="url(#r)"><rect width="${left}" height="20" fill="#30363d"/>`
    + `<rect x="${left}" width="${total - left}" height="20" fill="${COLORS[state] ?? COLORS.unknown}"/></g>`
    + `<g fill="#fff" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">`
    + `${text(label, 6, l)}${text(message, left + 6, m)}</g></svg>\n`;
}
