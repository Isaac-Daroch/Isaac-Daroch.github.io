// Motor: lienzo con zoom, navegación, idiomas y accesibilidad
import { T, NOTAS, AUTOR, TUTOR } from './i18n.js';
import { PIEZAS } from './piezas.js';
import { C, leerColores, S, H, curva, ui } from './comun.js';
import { GUION, PREGUNTAS, CARDS } from './guion.js';

const ORDEN = ['portada', 'sismo', 'robot', 'go2', 'campo', 'pregunta', 'metodo', 'prisma', 'territorio', 'sintesis',
  'reporte', 'cuerpoequipo', 'teoria', 'brecha', 'hipotesis', 'objetivos', 'ciudad', 'ruta', 'cierre'];
// x, y, escala de cada estación en el mundo
const POS = {
  portada: [0, 0, 1], sismo: [1950, -160, 1], robot: [3900, 60, 1], go2: [3900 + 1290, 60 + 690, 0.16],
  campo: [5850, -100, 1], pregunta: [7800, 80, 1],
  metodo: [7800, 1450, 1], prisma: [5850, 1300, 1], territorio: [3900, 1480, 1], sintesis: [1950, 1320, 1], reporte: [0, 1500, 1],
  cuerpoequipo: [0, 2950, 1], teoria: [1950, 2800, 1], brecha: [3900, 2980, 1], hipotesis: [5850, 2820, 1], objetivos: [7800, 3000, 1],
  ciudad: [7800, 4500, 1], ruta: [5850, 4380, 1], cierre: [0, 4380, 3.3]
};
const W = 1600, HH = 900, BAR = 58;
const WIDE = new Set(['hipotesis', 'objetivos', 'cierre', 'portada']);
const PALS = { std: ['#0E6E6E', '#D9821A', '#6A4C93'], hcl: ['#000000', '#00429D', '#A34700'], hcd: ['#FFFFFF', '#5CD6FF', '#FFD23F'],
  deu: ['#0072B2', '#E69F00', '#CC79A7'], tri: ['#00838F', '#C2185B', '#4A4A4A'], mono: ['#222222', '#777777', '#BBBBBB'] };
const VOZ = { es: 'es', en: 'en', de: 'de', nl: 'nl' };
const BACKUP = [
  ['../ASE201_carta_Gantt.png', 'Carta Gantt 2027–2029'],
  ['../graficos/G1_crecimiento_campo.png', 'G1 · Crecimiento del campo (OpenAlex)'],
  ['../graficos/G2_embudo_PRISMA.png', 'G2 · Embudo PRISMA'],
  ['../graficos/G3_mapa_calor_3S.png', 'G3 · Mapa 3S (Split × Sync)'],
  ['../graficos/G4_sintesis_IC95.png', 'G4 · Síntesis con IC95 de Wilson'],
  ['../graficos/G5_waffle_reporte.png', 'G5 · Calidad del reporte'],
  ['../graficos/G6_bosque_OR_perfiles.png', 'G6 · Razones de odds, equipos frente a un cuerpo'],
  ['../graficos/G7_teorema2_curvas_nivel.png', 'G7 · Teorema 2'],
  ['../graficos/G8_informacion_rol.png', 'G8 · Información de rol'],
  ['../graficos/G9a_H1_degradacion_ilustrativo.png', 'G9a · H1 (ilustrativo)'],
  ['../graficos/G9b_H5_busqueda_ilustrativo.png', 'G9b · H5 (ilustrativo)']
];

const $ = id => document.getElementById(id);
const html = document.documentElement;
const vp = $('viewport'), world = $('world');
const store = { get: k => { try { return localStorage.getItem('ase201.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('ase201.' + k, v); } catch { } } };

const qs = new URLSearchParams(location.search);
const st = {
  lang: qs.get('lang') || store.get('lang') || 'es',
  pal: store.get('pal') || 'std', fs: +(store.get('fs') || 1),
  reduce: store.get('reduce') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches,
  paused: false, idx: 0, step: 0, overview: false, listening: false, reading: false
};
if (!T[st.lang]) st.lang = 'es';
const still = () => st.reduce || st.paused;
let piezas = {}, secs = {}, routeSegs = [];
let cam = { x: W / 2, y: HH / 2, z: 1 }, anim = null;

// ---------- construcción ----------
function construir() {
  for (const k in piezas) piezas[k]?.destroy?.();
  world.innerHTML = ''; piezas = {}; secs = {};
  const L = T[st.lang];
  html.lang = st.lang;
  // ruta entre estaciones
  const b = bounds();
  const svg = S('svg', { id: 'route', width: b.w + 400, height: b.h + 400, viewBox: `${b.x - 200} ${b.y - 200} ${b.w + 400} ${b.h + 400}`,
    style: `left:${b.x - 200}px;top:${b.y - 200}px`, 'aria-hidden': 'true' }, world);
  const centros = ORDEN.filter(k => k !== 'go2' && k !== 'cierre').map(k => centro(k));
  routeSegs = [];
  for (let i = 0; i < centros.length - 1; i++) {
    const p0 = centros[i], p1 = centros[i + 1];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2 + (i % 2 ? 120 : -120);
    routeSegs.push(S('path', { d: curva([p0, [mx, my], p1]), fill: 'none', stroke: 'var(--line)', 'stroke-width': 6, 'stroke-dasharray': '2 18', 'stroke-linecap': 'round' }, svg));
  }
  ORDEN.forEach((k, i) => {
    const [x, y, s] = POS[k], t = L.s[k];
    const sec = H('section', { class: 'st', id: 'st-' + k, 'aria-labelledby': 'h-' + k, 'data-i': i,
      style: `left:${x}px;top:${y}px;transform:scale(${s})` }, world);
    H('div', { class: 'frame' }, sec);
    const vis = H('div', { class: 'vis', role: 'img', 'aria-label': t.d || '' }, sec);
    const txt = H('div', { class: 'txt' + (WIDE.has(k) ? ' wide' : '') }, sec);
    H('p', { class: 'k' }, txt, t.k);
    H('h2', { id: 'h-' + k }, txt, t.t);
    (t.b || []).forEach(p => H('p', {}, txt, p));
    if (k === 'portada') H('p', { class: 'byline' }, txt, AUTOR + (TUTOR ? ' · ' + TUTOR : '') + ' · 11-12-2026');
    if (t.src) H('p', { class: 'src' }, sec, t.src);
    if (k !== 'portada' && k !== 'cierre') H('p', { class: 'hintst', 'aria-hidden': 'true' }, sec, { es: '● Haz clic en los elementos para ver más · clic en el título: guion', en: '● Click elements for more · click the title: script', de: '● Elemente anklicken für mehr · Titel: Skript', nl: '● Klik op elementen voor meer · titel: script' }[st.lang]);
    secs[k] = sec;
    const f = PIEZAS[k];
    if (f) {
      try { piezas[k] = f(vis, { L, lang: st.lang, key: k, sec, txt, still, ir: idx => ir(idx) }) || {}; }
      catch (e) { console.error('pieza', k, e); piezas[k] = {}; }
    }
  });
  textosUI();
}

function centro(k) { const [x, y, s] = POS[k]; return [x + W * s / 2, y + HH * s / 2]; }
function rect(k) { const [x, y, s] = POS[k]; return { x, y, w: W * s, h: HH * s }; }
function bounds() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const k of ORDEN) { const r = rect(k); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// ---------- cámara ----------
function vpSize() { return { w: innerWidth, h: innerHeight - BAR }; }
function encuadre(r, m = 0.96) {
  const v = vpSize();
  return { x: r.x + r.w / 2, y: r.y + r.h / 2, z: Math.min(v.w / r.w, v.h / r.h) * m };
}
function aplicar() {
  const v = vpSize();
  world.style.transform = `translate(${v.w / 2 - cam.x * cam.z}px, ${BAR + v.h / 2 - cam.y * cam.z}px) scale(${cam.z})`;
}
function volar(dest, dur = 1500) {
  if (anim) cancelAnimationFrame(anim.raf);
  if (still()) {
    world.style.transition = 'opacity .18s'; world.style.opacity = 0;
    setTimeout(() => { cam = { ...dest }; aplicar(); world.style.opacity = 1; }, 180);
    return;
  }
  const a = { ...cam }, v = vpSize();
  const dist = Math.hypot(dest.x - a.x, dest.y - a.y);
  const zMid = Math.min(a.z, dest.z, Math.min(v.w, v.h) / (dist + 1700) * 0.9);
  const la = Math.log(a.z), lb = Math.log(dest.z), lm = 2 * Math.log(zMid) - (la + lb) / 2;
  const t0 = performance.now();
  const paso = now => {
    let t = Math.min(1, (now - t0) / dur);
    const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const lz = (1 - e) * (1 - e) * la + 2 * e * (1 - e) * lm + e * e * lb;
    cam.z = Math.exp(lz);
    // el centro se mueve en proporción al cambio de escala para que el trayecto se vea natural
    cam.x = a.x + (dest.x - a.x) * e; cam.y = a.y + (dest.y - a.y) * e;
    aplicar();
    if (t < 1) anim.raf = requestAnimationFrame(paso); else anim = null;
  };
  anim = { raf: requestAnimationFrame(paso) };
}

// ---------- navegación ----------
function ir(i, step = 0, inst = false) {
  i = Math.max(0, Math.min(ORDEN.length - 1, i));
  const prev = ORDEN[st.idx];
  if (prev !== ORDEN[i]) piezas[prev]?.leave?.();
  st.idx = i; st.step = step; st.overview = false; $('tip').hidden = true; cerrarPop();
  const k = ORDEN[i];
  const dest = k === 'cierre' ? encuadre(bounds(), 0.97) : encuadre(rect(k));
  if (inst) { cam = dest; aplicar(); } else volar(dest);
  piezas[k]?.enter?.();
  piezas[k]?.setStep?.(step);
  if (k === 'robot') piezas.go2?.preload?.();
  actualizarEstado();
  if (st.listening) leer();
  if (location.hash !== '#' + k) history.replaceState(null, '', '#' + k);
}
function siguiente() {
  if (st.overview) return ir(st.idx);
  const p = piezas[ORDEN[st.idx]];
  if (p?.steps && st.step < p.steps - 1) { st.step++; p.setStep(st.step); actualizarEstado(); if (st.listening) leer(); return; }
  if (st.idx < ORDEN.length - 1) ir(st.idx + 1);
}
function anterior() {
  if (st.overview) return ir(st.idx);
  const p = piezas[ORDEN[st.idx]];
  if (p?.steps && st.step > 0) { st.step--; p.setStep(st.step); actualizarEstado(); return; }
  if (st.idx > 0) { const pp = piezas[ORDEN[st.idx - 1]]; ir(st.idx - 1, pp?.steps ? pp.steps - 1 : 0); }
}
function vistaGeneral() {
  piezas[ORDEN[st.idx]]?.leave?.();
  st.overview = true; volar(encuadre(bounds(), 0.97)); actualizarEstado();
}
function actualizarEstado() {
  const L = T[st.lang], k = ORDEN[st.idx];
  $('counter').textContent = st.overview ? '—' : `${st.idx + 1} / ${ORDEN.length}`;
  routeSegs.forEach((p, j) => p.setAttribute('stroke', !st.overview && j < st.idx - (st.idx > 3 ? 1 : 0) ? 'var(--a2)' : 'var(--line)'));
  const p = piezas[k];
  const extra = p?.steps ? ` (${st.step + 1}/${p.steps})` : '';
  $('live').textContent = st.overview ? L.ui.overview : `${L.ui.station} ${st.idx + 1} ${L.ui.of} ${ORDEN.length}: ${L.s[k].t}${extra}`;
  if (!$('guion').hidden) pintarGuion();
}

// ---------- bucle de animación ----------
let tAnim = 0, last = performance.now();
function bucle(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!still() && !st.overview && !st.reading) {
    tAnim += dt;
    const k = ORDEN[st.idx];
    try { piezas[k]?.tick?.(tAnim, dt); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(bucle);
}

// ---------- interacción con puntero ----------
const INTER = 'button, input, select, label, a, canvas.drag, [data-drag], .card, .ctl';
let drag = null;
vp.addEventListener('pointerdown', e => {
  if (e.target.closest(INTER)) return;
  drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
  vp.setPointerCapture(e.pointerId); vp.classList.add('drag');
});
vp.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  if (drag.moved) { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; aplicar(); }
});
vp.addEventListener('pointerup', e => {
  if (!drag) return;
  vp.classList.remove('drag');
  const moved = drag.moved; drag = null;
  if (moved) return;
  const tgt = document.elementFromPoint(e.clientX, e.clientY) || e.target;
  const sec = tgt.closest('.st');
  if (!sec) return;
  const i = +sec.dataset.i;
  if (i !== st.idx || st.overview) return ir(i);
  if (tgt.closest('.txt')) return guion(true);
  const p = piezas[ORDEN[i]];
  const dc = tgt.closest('[data-card]');
  if (dc) abrirPop(dc.getAttribute('data-card'), e.clientX, e.clientY);
  if (p?.click) { const r = sec.getBoundingClientRect(), k = r.width / 1600; const res = p.click((e.clientX - r.left) / k, (e.clientY - r.top) / k); if (res && (typeof res === 'string' || typeof res === 'object') && !dc) abrirPop(res, e.clientX, e.clientY); }
});
// clics en controles (botones, tarjetas) que también llevan data-card
vp.addEventListener('click', e => {
  const dc = e.target.closest('[data-card]');
  if (!dc || !dc.closest(INTER)) return;
  const sec = dc.closest('.st'); if (!sec || +sec.dataset.i !== st.idx) return;
  abrirPop(dc.getAttribute('data-card'), e.clientX, e.clientY);
});
// ---------- tarjetas emergentes ----------
const popEl = H('div', { id: 'pop', role: 'dialog', 'aria-modal': 'false', hidden: '' }, document.body);
let popT = 0;
function abrirPop(key, x, y) {
  const c = typeof key === 'object' ? key : (CARDS[ORDEN[st.idx]] || {})[key];
  if (!c) return;
  popT = performance.now();
  popEl.innerHTML = `<button class="px" type="button" aria-label="Cerrar">✕</button><p class="pk">${T.es.s[ORDEN[st.idx]].k}</p><h3>${c.t}</h3>`
    + (c.cif ? '<div class="cif">' + c.cif.map(z => '<span class="chip"><b>' + z[0] + '</b>' + z[1] + '</span>').join('') + '</div>' : '')
    + (c.b || []).map(p => '<p>' + p + '</p>').join('')
    + (c.di ? '<p class="di"><span>Decir</span>' + c.di + '</p>' : '');
  popEl.hidden = false; popEl.classList.remove('in'); void popEl.offsetWidth; popEl.classList.add('in');
  const w = popEl.offsetWidth, h = popEl.offsetHeight;
  let lx = x + 24, ly = y - h / 2;
  if (lx + w > innerWidth - 12) lx = x - w - 24;
  if (lx < 12) lx = Math.max(12, (innerWidth - w) / 2);
  ly = Math.max(70, Math.min(innerHeight - h - 12, ly));
  popEl.style.left = lx + 'px'; popEl.style.top = ly + 'px';
  popEl.querySelector('.px').onclick = cerrarPop;
  ocultarTip();
  $('live').textContent = c.t;
}
function cerrarPop() { popEl.hidden = true; }
ui.pop = abrirPop;
document.addEventListener('pointerdown', e => { if (!popEl.hidden && !popEl.contains(e.target) && performance.now() - popT > 250) cerrarPop(); }, true);
// ---------- tooltips ----------
const tipEl = $('tip');
function mostrarTip(h, x, y) {
  if (tipEl.innerHTML !== h) tipEl.innerHTML = h;
  tipEl.hidden = false;
  const w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
  tipEl.style.left = Math.min(x + 18, innerWidth - w - 10) + 'px';
  tipEl.style.top = (y + 22 + hh > innerHeight ? y - hh - 14 : y + 22) + 'px';
}
function ocultarTip() { tipEl.hidden = true; }
vp.addEventListener('pointermove', e => {
  if (drag && drag.moved) return ocultarTip();
  const el = e.target.closest('[data-tip]');
  if (el && el.closest('.st') && +el.closest('.st').dataset.i === st.idx) return mostrarTip(el.getAttribute('data-tip'), e.clientX, e.clientY);
  const sec = e.target.closest('.st');
  const p = sec && +sec.dataset.i === st.idx && !st.overview ? piezas[ORDEN[st.idx]] : null;
  if (p?.tip) {
    const r = sec.getBoundingClientRect(), k = r.width / 1600;
    const h = p.tip((e.clientX - r.left) / k, (e.clientY - r.top) / k);
    if (h) return mostrarTip(h, e.clientX, e.clientY);
  }
  ocultarTip();
});
vp.addEventListener('pointerleave', () => { ocultarTip(); for (const k in piezas) piezas[k]?.tip?.(-1, -1); });
vp.addEventListener('wheel', e => {
  if (e.target.closest('canvas.drag')) return;
  e.preventDefault();
  if (anim) { cancelAnimationFrame(anim.raf); anim = null; }
  const v = vpSize(), mx = e.clientX - v.w / 2, my = e.clientY - BAR - v.h / 2;
  const wx = cam.x + mx / cam.z, wy = cam.y + my / cam.z;
  const z = Math.max(0.04, Math.min(12, cam.z * Math.exp(-e.deltaY * 0.0015)));
  cam = { x: wx - mx / z, y: wy - my / z, z }; aplicar();
}, { passive: false });
vp.addEventListener('scroll', () => { vp.scrollLeft = 0; vp.scrollTop = 0; });
world.addEventListener('focusin', e => {
  const sec = e.target.closest('.st');
  if (sec && (+sec.dataset.i !== st.idx || st.overview)) ir(+sec.dataset.i);
});

// ---------- teclado ----------
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName;
  if (tag === 'SELECT' || (tag === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio')) return;
  if (!$('backup').hidden) {
    if (e.key === 'Escape' || e.key === 'r' || e.key === 'R') return respaldo(false);
    if (e.key === 'ArrowRight') return bk(1);
    if (e.key === 'ArrowLeft') return bk(-1);
    return;
  }
  const k = e.key;
  if (st.reading && !['l', 'L', 'Escape'].includes(k)) return;
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) {
    if ((k === ' ' || k === 'Enter') && e.target.closest('button, a, .card')) return;
    e.preventDefault(); siguiente();
  } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); anterior(); }
  else if (k === 'Home') ir(0); else if (k === 'End') ir(ORDEN.length - 1);
  else if (k === 'o' || k === 'O') st.overview ? ir(st.idx) : vistaGeneral();
  else if (k === 'r' || k === 'R') respaldo(true);
  else if (k === 'n' || k === 'N' || k === 'g' || k === 'G') notas();
  else if (k === 'l' || k === 'L') lectura(!st.reading);
  else if (k === 'p' || k === 'P') pausa(!st.paused);
  else if (k === 'Escape') { if (!popEl.hidden) cerrarPop(); else if (!$('guion').hidden) guion(false); else if (!$('a11yPanel').hidden) panel(false); else if (st.reading) lectura(false); else if (st.overview) ir(st.idx); }
});

// ---------- accesibilidad ----------
function panel(open) { $('a11yPanel').hidden = !open; $('bA11y').setAttribute('aria-expanded', open); }
function setPal(p) { st.pal = p; html.dataset.pal = p; store.set('pal', p); leerColores(); for (const k in piezas) piezas[k]?.repaint?.(); }
function setFs(v) { st.fs = Math.max(0.8, Math.min(1.8, Math.round(v * 10) / 10)); html.style.setProperty('--fs', st.fs); store.set('fs', st.fs); }
function setReduce(b) { st.reduce = b; store.set('reduce', b ? '1' : '0'); html.classList.toggle('still', still()); $('chkMotion').checked = b; for (const k in piezas) piezas[k]?.repaint?.(); }
function pausa(b) {
  st.paused = b; html.classList.toggle('still', still());
  const L = T[st.lang].ui; $('bMotion').textContent = b ? L.play : L.pause; $('bMotion').setAttribute('aria-pressed', b);
}
function notas() { guion($('guion').hidden); }
function guion(open) {
  const g = $('guion'); g.hidden = !open; $('bGuion').setAttribute('aria-expanded', open);
  if (open) pintarGuion();
}
function pintarGuion() {
  const k = ORDEN[st.idx], G = GUION[k] || {}, s = T.es.s[k], g = $('guion');
  const esc = x => String(x);
  g.innerHTML = `<div class="gh"><span class="gk">Estación ${st.idx + 1} · ${ORDEN.length}</span><button class="gx" type="button">Cerrar ✕</button></div>
    <p class="gt">${s.k} · ${s.t}</p>
    <p class="idea">${esc(G.idea || s.t)}</p>
    ${G.puntos?.length ? '<ol>' + G.puntos.map(p => '<li>' + p + '</li>').join('') + '</ol>' : ''}
    ${G.cifras?.length ? '<div class="cif">' + G.cifras.map(c => '<span class="chip"><b>' + c[0] + '</b>' + c[1] + '</span>').join('') + '</div>' : ''}
    ${G.paso ? '<p class="paso">→ ' + G.paso + '</p>' : ''}
    ${s.q ? '<p class="paso" style="color:var(--ink)">' + s.q + '</p>' : ''}
    <details${k === 'cierre' ? ' open' : ''}><summary>Preguntas probables</summary><dl>${PREGUNTAS.map(q => '<dt>' + q[0] + '</dt><dd>' + q[1] + '</dd>').join('')}</dl></details>`;
  g.querySelector('.gx').onclick = () => guion(false);
}
function textoEstacion(k) {
  const s = T[st.lang].s[k];
  return [s.t, ...(s.b || []), s.q || '', s.og || '', s.d || ''].filter(Boolean).join('. ').replace(/\.\./g, '.');
}
function leer() {
  if (!('speechSynthesis' in window)) { $('live').textContent = T[st.lang].ui.noVoice; return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(textoEstacion(ORDEN[st.idx]));
  const voces = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(VOZ[st.lang]));
  if (voces.length) u.voice = voces.find(v => /natural|online|neural/i.test(v.name)) || voces[0];
  else $('live').textContent = T[st.lang].ui.noVoice;
  u.lang = { es: 'es-CL', en: 'en-GB', de: 'de-DE', nl: 'nl-NL' }[st.lang]; u.rate = 0.95;
  u.onend = () => { };
  speechSynthesis.speak(u);
}
function escuchar(b) {
  st.listening = b; const L = T[st.lang].ui;
  $('bListen').textContent = b ? L.stop : L.listen; $('bListen').setAttribute('aria-pressed', b);
  if (b) leer(); else if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function lectura(b) {
  st.reading = b; const m = $('lectura');
  document.body.classList.toggle('reading', b); m.hidden = !b; $('chkRead').checked = b;
  if (b) { construirLectura(); m.focus(); }
}
function construirLectura() {
  const L = T[st.lang], P = L.p, m = $('lectura'); m.innerHTML = '';
  H('h1', {}, m, L.s.portada.t);
  const lista = (arr, f) => { const ul = H('ul', {}, m); arr.forEach(x => H('li', {}, ul, f(x))); };
  ORDEN.forEach(k => {
    const s = L.s[k];
    H('p', { class: 'k' }, m, s.k); H('h2', {}, m, s.t);
    (s.b || []).forEach(p => H('p', {}, m, p));
    if (s.q) H('blockquote', {}, m, s.q);
    if (s.og) H('p', {}, m, s.og);
    if (k === 'sismo') lista(P.stats, x => `<strong>${x[0]}</strong>: ${x[1]}`);
    if (k === 'robot') lista(P.capStates, x => x);
    if (k === 'campo') lista(P.series, x => x);
    if (k === 'pregunta') lista(P.steps, x => `<strong>${x[0]} · ${x[1]}</strong>: ${x[2]}`);
    if (k === 'metodo') lista(P.tools, x => `<strong>${x[0]}</strong>: ${x[1]}`);
    if (k === 'prisma') lista(['23.620', '12.071', '1.534', '231'].map((n, i) => [n, P.stages[i]]), x => `${x[0]} ${x[1]}`);
    if (k === 'territorio') {
      const M = [[84, 18, 1, 26], [2, 0, 63, 0], [9, 8, 5, 0], [0, 0, 8, 1]];
      const tb = H('table', {}, m); const tr = H('tr', {}, tb); H('th', {}, tr, P.splitL + ' / ' + P.syncL);
      P.cols.forEach(c => H('th', { scope: 'col' }, tr, c));
      M.forEach((r, i) => { const row = H('tr', {}, tb); H('th', { scope: 'row' }, row, P.rows[i]); r.forEach(v => H('td', {}, row, String(v))); });
    }
    if (k === 'sintesis') lista([[85, 95], [18, 21], [28, 31], [13, 19]].map((v, i) => [P.groups[i], v]), x => `${x[0]}: ${x[1][0]}/${x[1][1]} ${P.contrasts}`);
    if (k === 'cuerpoequipo') { lista(P.practices.map((p, i) => [p, ['12,64 [6,19; 25,82]', '6,41 [3,21; 12,82]', '3,1 [1,7; 5,5]', '0,27 [0,15; 0,49]'][i]]), x => `${x[0]}: OR ${x[1]}`); lista(P.jars, x => `${x[0]}: ${x[1]}`); }
    if (k === 'teoria') lista(P.bodies, x => `${x[0]}: ${String(x[1]).replace('.', st.lang === 'en' ? '.' : ',')} bits`);
    if (k === 'brecha') lista(P.gaps, x => `<strong>${x[0]}</strong>: ${x[1]}`);
    if (k === 'hipotesis') lista(P.hyps, x => `<strong>${x[0]}</strong>: ${x[1]} ${x[2]}`);
    if (k === 'objetivos') lista(P.oe, x => `<strong>${x[0]}</strong>: ${x[2]} (${P.anid}: ${x[1]}) · ${x[3]}`);
    if (k === 'ruta') { lista(P.route, x => `<strong>${x[0]}</strong> · ${x[1]}${x[2] ? ': ' + x[2] : ''}`); lista(P.pubs, x => `${x[0]} (${x[1]})`); H('p', {}, m, P.lab); lista(P.ods, x => `${x[0]}: ${x[1]}`); }
    if (s.src) H('p', { class: 'desc' }, m, s.src);
  });
}

// ---------- respaldo ----------
let bki = 0;
function respaldo(open) {
  $('backup').hidden = !open;
  if (open) { bk(0); $('bkClose').focus(); }
}
function bk(d) {
  bki = (bki + d + BACKUP.length) % BACKUP.length;
  $('bkImg').src = BACKUP[bki][0]; $('bkImg').alt = BACKUP[bki][1]; $('bkCap').textContent = `${BACKUP[bki][1]} · ${bki + 1}/${BACKUP.length}`;
}

// ---------- textos de la interfaz ----------
function textosUI() {
  const L = T[st.lang].ui;
  $('bPrev').setAttribute('aria-label', L.prev); $('bNext').setAttribute('aria-label', L.next);
  $('bOver').textContent = L.overview; $('bGuion').textContent = { es: 'Guion', en: 'Script', de: 'Skript', nl: 'Script' }[st.lang]; $('bA11y').textContent = L.a11y;
  $('bListen').textContent = st.listening ? L.stop : L.listen;
  $('bMotion').textContent = st.paused ? L.play : L.pause;
  $('selLang').setAttribute('aria-label', L.lang); $('selLang').value = st.lang;
  $('lPal').textContent = L.palette; $('lText').textContent = L.text; $('lMotion').textContent = L.motion; $('lRead').textContent = L.reading;
  $('bNotes').textContent = L.notes; $('bBackup').textContent = L.backup; $('bkClose').textContent = L.close;
  $('helpTxt').textContent = L.help; $('skipLink').textContent = L.skip;
  $('a11yPanel').setAttribute('aria-label', L.a11y);
  const po = $('palOpts'); po.innerHTML = '';
  for (const p in PALS) {
    const lab = H('label', {}, po);
    const r = H('input', { type: 'radio', name: 'pal', value: p }, lab); r.checked = st.pal === p;
    r.addEventListener('change', () => setPal(p));
    H('span', {}, lab, L.pal[p]);
    const sw = H('span', { class: 'sw', 'aria-hidden': 'true' }, lab);
    PALS[p].forEach(c => H('i', { style: { background: c } }, sw));
  }
  document.title = `${T[st.lang].s.portada.t} · ${AUTOR} · ASE201`;
}

// ---------- arranque ----------
$('bPrev').onclick = anterior; $('bNext').onclick = siguiente;
$('bOver').onclick = () => st.overview ? ir(st.idx) : vistaGeneral();
$('bListen').onclick = () => escuchar(!st.listening);
$('bMotion').onclick = () => pausa(!st.paused);
$('bA11y').onclick = () => panel($('a11yPanel').hidden);
$('selLang').onchange = e => { st.lang = e.target.value; store.set('lang', st.lang); const i = st.idx, s = st.step; construir(); ir(i, s, true); if (st.reading) construirLectura(); };
$('fsMinus').onclick = () => setFs(st.fs - 0.1); $('fsPlus').onclick = () => setFs(st.fs + 0.1);
$('chkMotion').onchange = e => setReduce(e.target.checked);
$('chkRead').onchange = e => lectura(e.target.checked);
$('bNotes').onclick = notas; $('bGuion').onclick = notas; $('bBackup').onclick = () => respaldo(true);
$('bkClose').onclick = () => respaldo(false); $('bkPrev').onclick = () => bk(-1); $('bkNext').onclick = () => bk(1);
$('skipLink').onclick = e => { e.preventDefault(); lectura(true); };
addEventListener('resize', () => { if (!anim) { if (st.overview) cam = encuadre(bounds(), 0.97); else ir(st.idx, st.step, true); aplicar(); } });

html.dataset.pal = st.pal; html.style.setProperty('--fs', st.fs);
$('chkMotion').checked = st.reduce; html.classList.toggle('still', still());
leerColores();
construir();
const h0 = ORDEN.indexOf(location.hash.slice(1));
ir(h0 >= 0 ? h0 : 0, 0, true);
requestAnimationFrame(bucle);
addEventListener('hashchange', () => { const i = ORDEN.indexOf(location.hash.slice(1)); if (i >= 0 && i !== st.idx) ir(i); });
if ('speechSynthesis' in window) speechSynthesis.getVoices();
