// Utilidades compartidas
export const C = {};
export const ui = { pop: () => {} };
export function leerColores() {
  const s = getComputedStyle(document.documentElement);
  for (const k of ['paper', 'ink', 'muted', 'line', 'soft', 'a1', 'a2', 'a3', 'a4']) C[k] = s.getPropertyValue('--' + k).trim();
}
export const NS = 'http://www.w3.org/2000/svg';
export function S(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
export function H(tag, attrs = {}, parent, html) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'style' && typeof attrs[k] === 'object') Object.assign(e.style, attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  if (html !== undefined) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
export function abs(parent, x, y, w, html, cls = '', extra = {}) {
  return H('div', { class: cls, style: Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : 'auto' }, extra) }, parent, html);
}
export function rnd(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function lienzo(el, x, y, w, h, k = 2) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  c.setAttribute('aria-hidden', 'true');
  el.appendChild(c);
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  return { c, g, w, h };
}
export function rgba(col, a) {
  if (!col) return `rgba(0,0,0,${a})`;
  if (col.startsWith('#')) {
    let h = col.slice(1);
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  return col;
}
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export function nf(v, lang, d = 0) {
  return new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: v >= 1000 || v <= -1000 ? 'always' : false }).format(v);
}
export function wilson(k, n, z = 1.96) {
  const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d;
  const h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [c - h, c + h];
}
// Curva suave (Catmull-Rom → Bézier) por una lista de puntos
export function curva(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}
// Agente-glifo simple (cuerpo con patas) en canvas
export function agente(g, x, y, r, col, t = 0, ph = 0, legs = 4) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(1, r * 0.22); g.lineCap = 'round';
  for (let i = 0; i < legs; i++) {
    const a = Math.PI * (0.2 + 0.6 * i / Math.max(1, legs - 1)) + Math.sin(t * 5 + ph + i * Math.PI / 2) * 0.18;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); g.stroke();
  }
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
