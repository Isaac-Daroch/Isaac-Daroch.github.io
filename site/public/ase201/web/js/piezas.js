// Piezas visuales animadas, una por estación.
// Cada pieza recibe su contenedor (1600 × 900) y devuelve { steps, setStep, enter, leave, tick, repaint }.
import { C, S, H, abs, rnd, lienzo, rgba, ease, clamp, lerp, nf, wilson, curva, agente, ui } from './comun.js';

const TAU = Math.PI * 2;
const svgFull = el => S('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900, style: 'position:absolute;left:0;top:0;overflow:visible' }, el);
const dec = lang => (lang === 'en' ? '.' : ',');
const fx = (v, lang, d) => nf(v, lang, d);

// ---------------------------------------------------------------- PORTADA
function portada(el, { still }) {
  const { g } = lienzo(el, 0, 0, 1600, 900, 1.5);
  const R = rnd(11);
  const A = Array.from({ length: 64 }, (_, i) => ({
    x: 700 + R() * 860, y: 60 + R() * 790, a: R() * TAU, v: 18 + R() * 22, ph: R() * TAU, tipo: i % 7 === 0 ? 1 : i % 5 === 0 ? 2 : 0
  }));
  function draw(t) {
    g.clearRect(0, 0, 1600, 900);
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const d = Math.hypot(A[i].x - A[j].x, A[i].y - A[j].y);
      if (d < 130) { g.strokeStyle = rgba(C.a1, 0.45 * (1 - d / 130)); g.lineWidth = 1.2; g.beginPath(); g.moveTo(A[i].x, A[i].y); g.lineTo(A[j].x, A[j].y); g.stroke(); }
    }
    for (const a of A) {
      const dm = Math.hypot(M[0] - a.x, M[1] - a.y);
      if (dm < 200) { g.strokeStyle = rgba(C.a2, 0.7 * (1 - dm / 200)); g.lineWidth = 1.5; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(M[0], M[1]); g.stroke(); }
      if (a.tipo === 0) agente(g, a.x, a.y, 4.5, rgba(C.a1, .85), t, a.ph);
      else if (a.tipo === 1) { // dron
        g.strokeStyle = C.a3; g.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + Math.cos(q) * 8, a.y + Math.sin(q) * 8); g.stroke(); g.beginPath(); g.arc(a.x + Math.cos(q) * 9, a.y + Math.sin(q) * 9, 3.2, 0, TAU); g.stroke(); }
      } else { g.fillStyle = C.a2; g.beginPath(); g.roundRect(a.x - 7, a.y - 5, 14, 10, 3); g.fill(); }
    }
  }
  let M = [-1, -1];
  draw(0);
  return {
    tip(x, y) { M = [x, y]; return null; },
    click(x, y) { for (const a of A) { const d = Math.hypot(a.x - x, a.y - y); if (d < 260) { a.a = Math.atan2(a.y - y, a.x - x); a.v = 140; } } },
    tick(t, dt) {
      for (const a of A) {
        a.v += (20 + (a.ph % 1) * 22 - a.v) * dt * 0.8;
        const dm = Math.hypot(M[0] - a.x, M[1] - a.y);
        if (dm < 200 && dm > 30) { const ang = Math.atan2(M[1] - a.y, M[0] - a.x); a.a += Math.sin(ang - a.a) * 2.2 * dt; }
        a.a += Math.sin(t * 0.7 + a.ph) * 0.9 * dt;
        a.x += Math.cos(a.a) * a.v * dt; a.y += Math.sin(a.a) * a.v * dt;
        if (a.x < 680 || a.x > 1570) a.a = Math.PI - a.a;
        if (a.y < 40 || a.y > 860) a.a = -a.a;
        a.x = clamp(a.x, 680, 1570); a.y = clamp(a.y, 40, 860);
      }
      draw(t);
    }, repaint() { draw(0); }
  };
}

// ---------------------------------------------------------------- SISMO
function sismo(el, { L, lang, still }) {
  const svg = svgFull(el);
  const R = rnd(27);
  const pts = [];
  for (let x = 80; x <= 1520; x += 3) {
    const u = (x - 560) / 960;
    const env = x < 560 ? 4 + R() * 3 : 175 * Math.exp(-u * 3.2) * (0.55 + 0.45 * Math.sin(u * 9)) + 6;
    pts.push([x, 705 + (R() - 0.5) * 2 * Math.min(env, 150)]);
  }
  for (let y = 575; y <= 835; y += 52) S('line', { x1: 80, x2: 1520, y1: y, y2: y, stroke: 'var(--soft)', 'stroke-width': 1 }, svg);
  const p = S('path', { d: 'M' + pts.map(q => q.join(',')).join(' L'), fill: 'none', stroke: 'var(--a1)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, svg);
  const len = p.getTotalLength() + 10;
  S('text', { x: 560, y: 560, class: 'anno', 'font-size': 18, 'text-anchor': 'middle' }, svg).textContent = '27-02-2010 · 03:34';
  S('line', { x1: 560, x2: 560, y1: 568, y2: 850, stroke: 'var(--a2)', 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }, svg);
  const stats = L.p.stats.map((s, i) => {
    const d = abs(el, 720 + i * 280, 150, 260, '', ''); d.setAttribute('data-card', 's' + i);
    d.setAttribute('data-tip', `<span class='tt'>${s[0]}</span>${s[1]}<br><i>${L.s.sismo.src}</i>`);
    const n = H('div', { style: { fontFamily: 'Amiri, Georgia, serif', fontWeight: 700, fontSize: 'calc(60px * var(--fs))', color: 'var(--a2)', lineHeight: 1.05 } }, d, s[0]);
    H('div', { style: { fontSize: 'calc(18px * var(--fs))', color: 'var(--muted)' } }, d, s[1]);
    const tok = s[0].match(/[\d.,]+/)[0];
    const dsep = dec(lang);
    const clean = lang === 'en' ? tok.replace(/,/g, '') : tok.replace(/\./g, '').replace(',', '.');
    const grouped = lang === 'en' ? /,\d{3}/.test(tok) : /\.\d{3}/.test(tok);
    const dd = grouped ? 0 : (tok.split(dsep)[1] || '').length;
    return { n, s: s[0], tok, val: parseFloat(clean), dd };
  });
  let t0 = null;
  function set(f) {
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len * (1 - clamp(f * 1.3, 0, 1));
    stats.forEach((o, i) => { const k = ease(clamp(f * 1.6 - i * 0.18, 0, 1)); o.n.textContent = o.s.replace(o.tok, nf(o.val * k, lang, o.dd)); });
  }
  set(1);
  p.setAttribute('data-tip', `<span class='tt'>27-02-2010 · 03:34</span>Mw 8,8 · ↻ ${L.ui.replay}`); p.style.pointerEvents = 'stroke'; p.setAttribute('stroke-width', 2.2); p.setAttribute('data-card', 'onda');
  const api = {
    enter() { t0 = null; set(still() ? 1 : 0); },
    click() { api.enter(); },
    tick(t) { if (t0 === null) t0 = t; set(clamp((t - t0) / 3.2, 0, 1)); }
  };
  return api;
}

// ---------------------------------------------------------------- ROBOT (despiece)
function robot(el, { L, lang, still }) {
  const svg = svgFull(el);
  const P = L.p;
  const bx = 1080, by = 270;
  const legs = [
    { hx: bx - 120, hy: by + 38, far: true, ex: -150, ey: -60, n: 'RL' }, { hx: bx + 120, hy: by + 38, far: true, ex: 170, ey: -60, n: 'FL' },
    { hx: bx - 95, hy: by + 52, far: false, ex: -120, ey: 120, n: 'RR' }, { hx: bx + 145, hy: by + 52, far: false, ex: 130, ey: 120, n: 'FR' }];
  const gBody = S('g', {}, svg);
  const gLegs = legs.map(l => S('g', {}, svg));
  // cuerpo
  const body = S('g', {}, gBody);
  S('rect', { x: bx - 160, y: by - 40, width: 320, height: 92, rx: 30, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 3 }, body);
  S('rect', { x: bx + 150, y: by - 30, width: 56, height: 50, rx: 16, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 3 }, body);
  S('circle', { cx: bx + 190, cy: by - 6, r: 7, fill: 'var(--a2)' }, body);
  // patas con su red
  const legEls = legs.map((l, i) => {
    const g = gLegs[i];
    const op = l.far ? 0.55 : 1;
    const th = S('line', { stroke: 'var(--ink)', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: op }, g);
    const ca = S('line', { stroke: 'var(--ink)', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: op }, g);
    const kn = S('circle', { r: 7, fill: 'var(--a1)', opacity: op }, g);
    const ft = S('circle', { r: 8, fill: 'var(--ink)', opacity: op }, g);
    const hip = S('circle', { r: 10, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 3, opacity: op }, g);
    // red neuronal de la pata
    const net = S('g', { opacity: 0 }, g);
    const cols = [3, 4, 2], nodes = [];
    cols.forEach((n, c) => { nodes.push([]); for (let r = 0; r < n; r++) nodes[c].push([c * 30 - 30, (r - (n - 1) / 2) * 14]); });
    for (let c = 0; c < 2; c++) for (const a of nodes[c]) for (const b of nodes[c + 1]) S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--a1)', 'stroke-width': 0.9, opacity: .6 }, net);
    nodes.flat().forEach(([x, y]) => S('circle', { cx: x, cy: y, r: 4, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 1.6 }, net));
    S('text', { x: 0, y: -32, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--a1)' }, net).textContent = `${P.net} ${i + 1}`;
    return { th, ca, kn, ft, hip, net };
  });
  gLegs.forEach((g, i) => g.setAttribute('data-tip', `<span class='tt'>π${'₁₂₃₄'[i]} · ${legs[i].n}</span>${P.capStates[1]}`));
  gBody.setAttribute('data-tip', `<span class='tt'>${P.states[0]}</span>${P.capStates[0]}`);
  // capa de agentes
  const gAg = S('g', { opacity: 0 }, svg);
  gAg.setAttribute('data-tip', `<span class='tt'>${P.states[2]}</span>${P.capStates[2]}`);
  const agPos = legs.map(l => [l.hx + l.ex, l.hy + l.ey + 60]);
  const center = [bx, by + 5];
  agPos.forEach(p => S('line', { x1: center[0], y1: center[1], x2: p[0], y2: p[1], stroke: 'var(--a1)', 'stroke-width': 7, opacity: .35, 'stroke-linecap': 'round' }, gAg));
  const arcs = [[0, 1], [2, 3], [0, 2], [1, 3]].map(([a, b]) => {
    const pa = agPos[a], pb = agPos[b], mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2;
    const off = a === 0 && b === 1 ? -70 : a === 2 && b === 3 ? 70 : (a === 0 ? -60 : 60);
    const d = `M${pa[0]},${pa[1]} Q${mx + (a === 0 && b === 2 ? off : a === 1 && b === 3 ? off : 0)},${my + (b - a === 1 ? off : 0)} ${pb[0]},${pb[1]}`;
    const path = S('path', { d, fill: 'none', stroke: 'var(--a2)', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, gAg);
    const dot = S('circle', { r: 6, fill: 'var(--a2)' }, gAg);
    return { path, dot };
  });
  S('rect', { x: center[0] - 44, y: center[1] - 20, width: 88, height: 40, rx: 10, fill: 'var(--ink)' }, gAg);
  S('text', { x: center[0], y: center[1] + 6, 'text-anchor': 'middle', 'font-size': 16, fill: 'var(--paper)' }, gAg).textContent = '⟨ ' + { es: 'física', en: 'physics', de: 'Physik', nl: 'fysica' }[lang] + ' ⟩';
  agPos.forEach((p, i) => {
    S('circle', { cx: p[0], cy: p[1], r: 34, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 4 }, gAg);
    S('text', { x: p[0], y: p[1] + 9, 'text-anchor': 'middle', 'font-size': 26, class: 'serif', fill: 'var(--a1)' }, gAg).textContent = `π${'₁₂₃₄'[i]}`;
  });
  // controles y leyenda
  const ctl = abs(el, 80, 560, 560, '', 'ctl');
  const pills = P.states.map((s, i) => { const b = H('button', { class: 'pill', 'aria-pressed': i === 0, 'data-card': 'e' + i }, ctl, s); b.onclick = () => setStep(i); return b; });
  const cap = abs(el, 80, 620, 560, P.capStates[0], '', { fontSize: 'calc(20px * var(--fs))', color: 'var(--muted)', fontStyle: 'italic', fontFamily: 'Amiri, Georgia, serif' });
  // lupa hacia el Go2 anidado
  const gl = S('g', {}, svg);
  S('rect', { x: 1278, y: 678, width: 280, height: 168, rx: 18, fill: 'none', stroke: 'var(--a2)', 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, gl);
  S('text', { x: 1418, y: 666, 'text-anchor': 'middle', 'font-size': 17, fill: 'var(--a2)' }, gl).textContent = '⌕ ' + P.lupa;
  let target = 0, s = 0, tl = 0;
  function setStep(i) {
    target = i; pills.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); cap.textContent = P.capStates[i];
    if (still()) { s = i; draw(tl); }
  }
  function draw(t) {
    const e = ease(clamp(s, 0, 1)), a = ease(clamp(s - 1, 0, 1));
    legs.forEach((l, i) => {
      const ph = (i === 0 || i === 3) ? 0 : Math.PI;
      const w = Math.sin(t * 4.2 + ph);
      const th = 0.35 + 0.28 * w, kn = -0.75 - 0.35 * Math.max(0, Math.cos(t * 4.2 + ph));
      const hx = l.hx + l.ex * e, hy = l.hy + l.ey * e;
      const kx = hx + Math.sin(th) * 95, ky = hy + Math.cos(th) * 95;
      const fx_ = kx + Math.sin(th + kn) * 95, fy = ky + Math.cos(th + kn) * 95;
      const E = legEls[i];
      E.th.setAttribute('x1', hx); E.th.setAttribute('y1', hy); E.th.setAttribute('x2', kx); E.th.setAttribute('y2', ky);
      E.ca.setAttribute('x1', kx); E.ca.setAttribute('y1', ky); E.ca.setAttribute('x2', fx_); E.ca.setAttribute('y2', fy);
      E.kn.setAttribute('cx', kx); E.kn.setAttribute('cy', ky); E.ft.setAttribute('cx', fx_); E.ft.setAttribute('cy', fy);
      E.hip.setAttribute('cx', hx); E.hip.setAttribute('cy', hy);
      E.net.setAttribute('transform', `translate(${hx + (l.ex < 0 ? -70 : 70)},${hy - 20})`);
      E.net.setAttribute('opacity', e * (1 - a));
      gLegs[i].setAttribute('opacity', 1 - 0.85 * a);
    });
    gBody.setAttribute('opacity', 1 - 0.85 * a);
    gBody.setAttribute('transform', `translate(0,${Math.sin(t * 8.4) * 2 * (1 - e)})`);
    gAg.setAttribute('opacity', a);
    arcs.forEach((r, i) => {
      const L_ = r.path.getTotalLength(), q = r.path.getPointAtLength(((t * 0.45 + i * 0.27) % 1) * L_);
      r.dot.setAttribute('cx', q.x); r.dot.setAttribute('cy', q.y);
      r.path.setAttribute('stroke-dashoffset', -t * 30);
    });
  }
  draw(0);
  return {
    steps: 3, setStep,
    click(x, y) { if (x > 640 && y < 680) { setStep((target + 1) % 3); return 'e' + target; } },
    enter() { if (still()) { s = target; draw(0); } },
    tick(t, dt) { tl = t; s += clamp(target - s, -dt * 1.4, dt * 1.4); draw(t); }
  };
}

// ---------------------------------------------------------------- GO2 3D
function go2(el, { L, lang, still }) {
  const P = L.p;
  const BX = 560, BY = 40, BW = 1000, BH = 820;
  const box = abs(el, BX, BY, BW, '', '', { height: BH + 'px' });
  const msg = abs(el, 900, 420, 400, L.ui.loading, 'anno', { textAlign: 'center', fontSize: '22px' });
  const T_ = {
    es: ['Una red central', 'Cuatro redes', 'Separar patas', 'decisores', 'articulaciones por decisor', 'física', 'Coordinación: una sola red lo decide todo.', 'Coordinación: por el cuerpo (física) y con mensajes aprendidos.', 'Cada pata es un agente π con su propia red.'],
    en: ['One central network', 'Four networks', 'Separate legs', 'decision-makers', 'joints per decision-maker', 'physics', 'Coordination: one network decides everything.', 'Coordination: through the body (physics) and learned messages.', 'Each leg is an agent π with its own network.'],
    de: ['Ein zentrales Netz', 'Vier Netze', 'Beine trennen', 'Entscheider', 'Gelenke pro Entscheider', 'Physik', 'Koordination: ein Netz entscheidet alles.', 'Koordination: über den Körper (Physik) und gelernte Nachrichten.', 'Jedes Bein ist ein Agent π mit eigenem Netz.'],
    nl: ['Eén centraal netwerk', 'Vier netwerken', 'Poten scheiden', 'beslissers', 'gewrichten per beslisser', 'fysica', 'Coördinatie: één netwerk beslist alles.', 'Coördinatie: via het lichaam (fysica) en geleerde berichten.', 'Elke poot is een agent π met een eigen netwerk.']
  }[lang] || [];
  const ctl = abs(el, 80, 450, 560, '', 'ctl');
  const pills = [0, 1, 2].map(i => { const b = H('button', { class: 'pill', 'aria-pressed': i === 0, 'data-card': ['central', 'cuatro', 'separar'][i] }, ctl, T_[i]); b.onclick = () => setMode(i); return b; });
  // contadores
  const cnt = abs(el, 80, 540, 560, '', '');
  const mk = (lab) => { const d = H('div', { style: { display: 'inline-block', width: '250px', verticalAlign: 'top' } }, cnt); const n = H('div', { style: { fontFamily: 'Amiri, Georgia, serif', fontWeight: 700, fontSize: 'calc(72px * var(--fs))', color: 'var(--a2)', lineHeight: 1 } }, d, '1'); H('div', { style: { fontSize: 'calc(17px * var(--fs))', color: 'var(--muted)' } }, d, lab); return n; };
  const nDec = mk(T_[3]), nArt = mk(T_[4]);
  const cap = abs(el, 80, 680, 560, T_[6], '', { fontFamily: 'Amiri, Georgia, serif', fontStyle: 'italic', fontSize: 'calc(22px * var(--fs))', color: 'var(--a1)', lineHeight: 1.3 });
  // capa SVG sobre el 3D
  const ov = S('svg', { viewBox: `0 0 ${BW} ${BH}`, width: BW, height: BH, style: `position:absolute;left:${BX}px;top:${BY}px;overflow:visible;pointer-events:none;z-index:3` }, el);
  const colV = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--a4)'];
  // red central
  const gC = S('g', { opacity: 1, style: 'pointer-events:auto', 'data-card': 'central' }, ov);
  const capas = [4, 6, 6, 4], nodosC = capas.map((n, c) => Array.from({ length: n }, (_, r) => [(c - 1.5) * 52, (r - (n - 1) / 2) * 20]));
  S('rect', { x: -110, y: -82, width: 220, height: 164, rx: 22, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 2 }, gC);
  for (let c = 0; c < 3; c++) for (const a of nodosC[c]) for (const b of nodosC[c + 1]) S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--a1)', 'stroke-width': .8, opacity: .45 }, gC);
  const nodC = nodosC.flat().map(([x, y]) => S('circle', { cx: x, cy: y, r: 5, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 2 }, gC));
  S('text', { x: 0, y: -94, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: 'var(--ink)' }, gC).textContent = T_[0];
  const cablesC = [0, 1, 2, 3].map(i => S('path', { fill: 'none', stroke: colV[i], 'stroke-width': 2.5, 'stroke-dasharray': '5 6', opacity: .8 }, ov));
  const pulsosC = [0, 1, 2, 3].flatMap(i => [0, 0.5].map(u => ({ i, u, c: S('circle', { r: 6, fill: colV[i] }, ov) })));
  // cuatro redes
  const gF = S('g', { opacity: 0 }, ov);
  const fis = S('g', {}, gF);
  const lineasF = [0, 1, 2, 3].map(() => S('line', { stroke: 'var(--ink)', 'stroke-width': 2, opacity: .35 }, fis));
  const fisR = S('rect', { width: 96, height: 34, rx: 10, fill: 'var(--ink)' }, fis);
  const fisT = S('text', { 'text-anchor': 'middle', 'font-size': 16, fill: 'var(--paper)' }, fis); fisT.textContent = '⟨ ' + T_[5] + ' ⟩';
  const msgs = [[0, 1], [2, 3], [0, 2], [1, 3]].map(([a, b]) => ({ a, b, p: S('path', { fill: 'none', stroke: 'var(--a2)', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, gF), d: S('circle', { r: 6, fill: 'var(--a2)' }, gF) }));
  const minis = [0, 1, 2, 3].map(i => {
    const g = S('g', { style: 'pointer-events:auto', 'data-card': 'p' + i }, gF);
    const ln = S('line', { stroke: colV[i], 'stroke-width': 2.5 }, gF);
    S('rect', { x: -52, y: -40, width: 104, height: 80, rx: 16, fill: 'var(--paper)', stroke: colV[i], 'stroke-width': 3 }, g);
    const cs = [3, 4, 3].map((n, c) => Array.from({ length: n }, (_, r) => [(c - 1) * 26, (r - (n - 1) / 2) * 14 + 8]));
    for (let c = 0; c < 2; c++) for (const a of cs[c]) for (const b of cs[c + 1]) S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: colV[i], 'stroke-width': .8, opacity: .5 }, g);
    const nd = cs.flat().map(([x, y]) => S('circle', { cx: x, cy: y, r: 3.6, fill: 'var(--paper)', stroke: colV[i], 'stroke-width': 1.6 }, g));
    S('text', { x: 0, y: -16, 'text-anchor': 'middle', 'font-size': 20, class: 'serif', fill: colV[i], 'font-weight': 700 }, g).textContent = 'π' + '₁₂₃₄'[i];
    return { g, ln, nd, x: 0, y: 0 };
  });
  let m = null, cargando = false, ultimo = 0, modo = 0, mix = 0, mixT = 0, cols = null;
  async function cargar() {
    if (m || cargando) return; cargando = true;
    try {
      const mod = await import('./go2.js');
      m = await mod.montar(box, { w: BW, h: BH });
      msg.remove(); cols = [C.a1, C.a2, C.a3, C.a4]; m.setTint(modo > 0, cols); m.render(0, true);
    } catch (e) { console.error(e); msg.textContent = 'No se pudo cargar el modelo 3D (¿servidor local activo?).'; }
  }
  function setMode(i) {
    modo = i; mixT = i > 0 ? 1 : 0;
    pills.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    m?.setExplode(i === 2); m?.setTint(i > 0, [C.a1, C.a2, C.a3, C.a4]);
    cap.textContent = i === 0 ? T_[6] : i === 1 ? T_[7] : T_[8];
    if (still()) { mix = mixT; frame(ultimo); }
  }
  let nd = 1, na = 12;
  function frame(t, dt = 0) {
    mix += clamp(mixT - mix, -dt * 2.5, dt * 2.5); if (still()) mix = mixT;
    nd += clamp((modo ? 4 : 1) - nd, -dt * 6, dt * 6); na += clamp((modo ? 3 : 12) - na, -dt * 18, dt * 18); if (still()) { nd = modo ? 4 : 1; na = modo ? 3 : 12; }
    nDec.textContent = Math.round(nd); nArt.textContent = Math.round(na);
    if (!m) return;
    m.render(t, still());
    const hp = m.hips(), ce = m.centro();
    // red central
    const cx = BW / 2, cy = 110;
    gC.setAttribute('transform', `translate(${cx},${cy}) scale(${1 - 0.3 * mix})`); gC.setAttribute('opacity', 1 - mix);
    gC.style.pointerEvents = mix < .5 ? 'auto' : 'none';
    nodC.forEach((n, j) => n.setAttribute('fill', Math.sin(t * 5 - j * 0.6) > 0.6 ? 'var(--a2)' : 'var(--paper)'));
    cablesC.forEach((p, i) => { const [hx, hy] = hp[i]; p.setAttribute('d', `M${cx + 80},${cy + 40} C${cx + 80},${(cy + hy) / 2} ${hx},${(cy + hy) / 2 - 60} ${hx},${hy}`); p.setAttribute('opacity', .8 * (1 - mix)); p.setAttribute('stroke-dashoffset', -t * 30); });
    pulsosC.forEach(o => { const p = cablesC[o.i], Lp = p.getTotalLength(); if (!Lp) return; const q = p.getPointAtLength(((o.u + t * 0.5) % 1) * Lp); o.c.setAttribute('cx', q.x); o.c.setAttribute('cy', q.y); o.c.setAttribute('opacity', 1 - mix); });
    // cuatro redes
    gF.setAttribute('opacity', mix);
    minis.forEach((o, i) => {
      const [hx, hy] = hp[i];
      const dx = hx < ce[0] ? -1 : 1;
      o.x = clamp(hx + dx * 70, 60, BW - 60); o.y = clamp(hy - 190 + (i >= 2 ? 30 : 0), 60, BH - 60);
      o.g.setAttribute('transform', `translate(${o.x},${o.y})`);
      o.g.style.pointerEvents = mix > .5 ? 'auto' : 'none';
      o.ln.setAttribute('x1', o.x); o.ln.setAttribute('y1', o.y + 40); o.ln.setAttribute('x2', hx); o.ln.setAttribute('y2', hy);
      o.nd.forEach((n, j) => n.setAttribute('fill', Math.sin(t * 6 - j * 0.9 + i * 1.7) > 0.5 ? 'var(--a2)' : 'var(--paper)'));
      lineasF[i].setAttribute('x1', ce[0]); lineasF[i].setAttribute('y1', ce[1]); lineasF[i].setAttribute('x2', hx); lineasF[i].setAttribute('y2', hy);
    });
    fisR.setAttribute('x', ce[0] - 48); fisR.setAttribute('y', ce[1] - 17); fisT.setAttribute('x', ce[0]); fisT.setAttribute('y', ce[1] + 6);
    msgs.forEach((g, k) => {
      const a = minis[g.a], b = minis[g.b];
      const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 70;
      g.p.setAttribute('d', `M${a.x},${a.y - 40} Q${mx},${my} ${b.x},${b.y - 40}`);
      const Lp = g.p.getTotalLength(); if (Lp) { const q = g.p.getPointAtLength(((t * 0.4 + k * 0.25) % 1) * Lp); g.d.setAttribute('cx', q.x); g.d.setAttribute('cy', q.y); }
    });
  }
  let lt = 0;
  return {
    steps: 3, setStep(i) { setMode(i); },
    preload: cargar,
    enter() { cargar().then(() => { m?.setTint(modo > 0, [C.a1, C.a2, C.a3, C.a4]); frame(ultimo); }); },
    tick(t) { const dt = clamp(t - lt, 0, 0.1); lt = t; ultimo = t; frame(t, dt); },
    repaint() { m?.setTint(modo > 0, [C.a1, C.a2, C.a3, C.a4]); frame(ultimo); }
  };
}

// ---------------------------------------------------------------- CAMPO (OpenAlex)
function campo(el, { L, lang, still }) {
  const svg = svgFull(el);
  const yrs = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  const D = [[31, 55, 68, 96, 117, 195, 471, 1789, 6985], [239, 467, 696, 1009, 1307, 1873, 2396, 3986, 6120],
    [70, 87, 106, 141, 188, 245, 349, 710, 1197], [21, 24, 23, 42, 46, 46, 63, 127, 130]];
  const col = ['var(--a2)', 'var(--a1)', 'var(--muted)', 'var(--line)'], wid = [4.5, 4.5, 2.4, 2.4];
  const X = y => 720 + (y - 2018) * 72, Y = v => 760 - (Math.log10(v) - Math.log10(15)) / (Math.log10(12000) - Math.log10(15)) * 610;
  S('rect', { x: X(2023), y: 140, width: X(2026) - X(2023), height: 620, fill: 'var(--soft)', opacity: .55 }, svg);
  [20, 100, 1000, 5000, 10000].forEach(v => {
    S('line', { x1: 710, x2: 1300, y1: Y(v), y2: Y(v), stroke: 'var(--soft)', 'stroke-width': 1.2 }, svg);
    S('text', { x: 700, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 15, fill: 'var(--muted)' }, svg).textContent = nf(v, lang);
  });
  yrs.forEach(y => S('text', { x: X(y), y: 790, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--muted)' }, svg).textContent = y);
  S('text', { x: X(2023) + 8, y: 160, 'font-size': 20, fill: 'var(--a2)', 'font-weight': 700 }, svg).textContent = '×36';
  const paths = D.map((v, i) => S('path', { d: curva(v.map((n, j) => [X(yrs[j]), Y(n)])), fill: 'none', stroke: col[i], 'stroke-width': wid[i], 'stroke-linecap': 'round' }, svg));
  const ring = S('circle', { cx: X(2026), cy: Y(6985), r: 18, fill: 'none', stroke: 'var(--a2)', 'stroke-width': 2.5 }, svg);
  const yl = [Y(6985) - 36, Y(6120) + 10, Y(1197), Y(130)];
  D.forEach((v, i) => {
    const d = abs(el, 1316, yl[i] - 14, 260, `<strong>${nf(v[8], lang)}</strong> ${L.p.works}<br>${L.p.series[i]}`, '', { fontSize: 'calc(14px * var(--fs))', lineHeight: 1.25, color: i < 2 ? col[i] : 'var(--muted)' }); d.setAttribute('data-card', 'c' + i);
  });
  // agentes que fluyen por los trazos
  const flujo = [];
  D.forEach((v, i) => { const n = [9, 9, 4, 3][i]; for (let k = 0; k < n; k++) flujo.push({ i, u: k / n, c: S('circle', { r: i < 2 ? 4.5 : 3.2, fill: col[i] }, svg) }); });
  const lens = paths.map(p => p.getTotalLength());
  const guia = S('line', { y1: 140, y2: 760, stroke: 'var(--ink)', 'stroke-width': 1.2, 'stroke-dasharray': '3 4', opacity: 0 }, svg);
  const puntos = D.map((_, i) => S('circle', { r: 7, fill: 'var(--paper)', stroke: col[i], 'stroke-width': 3, opacity: 0 }, svg));
  let t0 = null;
  function set(f, t) {
    paths.forEach((p, i) => { p.style.strokeDasharray = lens[i]; p.style.strokeDashoffset = lens[i] * (1 - clamp(f, 0, 1)); });
    ring.setAttribute('opacity', f >= 1 ? 1 : 0);
    flujo.forEach(o => {
      const u = (o.u + t * 0.06) % 1; const vis = u <= f;
      const q = paths[o.i].getPointAtLength(u * lens[o.i]); o.c.setAttribute('cx', q.x); o.c.setAttribute('cy', q.y); o.c.setAttribute('opacity', vis ? 0.9 : 0);
    });
  }
  set(1, 0);
  return {
    enter() { t0 = null; set(still() ? 1 : 0, 0); },
    click() { this.enter(); },
    tick(t) { if (t0 === null) t0 = t; set(clamp((t - t0) / 2.6, 0, 1), t); },
    tip(x, y) {
      const on = x > 700 && x < 1310 && y > 130 && y < 800;
      guia.setAttribute('opacity', on ? 1 : 0); puntos.forEach(p => p.setAttribute('opacity', on ? 1 : 0));
      if (!on) return null;
      const j = clamp(Math.round((x - 720) / 72), 0, 8), X0 = X(yrs[j]);
      guia.setAttribute('x1', X0); guia.setAttribute('x2', X0);
      puntos.forEach((p, i) => { p.setAttribute('cx', X0); p.setAttribute('cy', Y(D[i][j])); });
      return `<span class='tt'>${yrs[j]}</span>` + D.map((v, i) => `<span style='color:${i < 2 ? col[i] : 'inherit'}'>●</span> <b>${nf(v[j], lang)}</b> ${L.p.series[i]}`).join('<br>');
    }
  };
}

// ---------------------------------------------------------------- PREGUNTA (iteraciones)
function pregunta(el, { L, still }) {
  const svg = svgFull(el);
  const P = L.p.steps, N = P.length;
  const pts = P.map((_, i) => [150 + i * 215, i % 2 ? 710 : 580]);
  const path = S('path', { d: curva(pts), fill: 'none', stroke: 'var(--line)', 'stroke-width': 2.5, 'stroke-dasharray': '3 8', 'stroke-linecap': 'round' }, svg);
  const hecho = S('path', { d: curva(pts), fill: 'none', stroke: 'var(--a1)', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  const L_ = path.getTotalLength();
  // posición de cada parada sobre el trazo
  const us = pts.map(p => { let b = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const q = path.getPointAtLength(k / 400 * L_); const d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < bd) { bd = d; b = k / 400; } } return b; });
  const dots = pts.map((p, i) => {
    const g = S('g', { 'data-card': 'q' + i, style: 'cursor:pointer' }, svg);
    S('circle', { cx: p[0], cy: p[1], r: 30, fill: 'transparent', 'data-tip': `<span class='tt'>${P[i][1]}</span><b>${P[i][0]}</b> · ${P[i][2]}` }, g);
    const halo = S('circle', { cx: p[0], cy: p[1], r: 22, fill: 'none', stroke: 'var(--a2)', 'stroke-width': 3, opacity: 0, 'pointer-events': 'none' }, g);
    const c = S('circle', { 'pointer-events': 'none', cx: p[0], cy: p[1], r: i === N - 1 ? 16 : 12, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 3.5 }, g);
    S('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--a1)', 'pointer-events': 'none' }, g).textContent = i + 1;
    const up = i % 2 === 0;
    const lab = abs(el, p[0] - 100, up ? p[1] - 190 : p[1] + 30, 205,
      `<div style="color:var(--a2);font-weight:700;font-size:calc(15px*var(--fs))">${P[i][0]}</div><div style="font-family:Amiri,Georgia,serif;font-weight:700;font-size:calc(23px*var(--fs));line-height:1.1">${P[i][1]}</div><div style="color:var(--muted);font-size:calc(15px*var(--fs));line-height:1.3">${P[i][2]}</div>`,
      '', { textAlign: 'center', transition: 'transform .3s', ...(up ? { height: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' } : {}) });
    lab.setAttribute('data-card', 'q' + i);
    return { c, halo, lab };
  });
  const ag = S('g', { 'data-card': 'walker', style: 'cursor:pointer' }, svg);
  S('circle', { r: 24, fill: 'transparent' }, ag);
  S('circle', { r: 13, fill: 'var(--a1)' }, ag);
  const patas = [-0.9, -0.3, 0.3, 0.9].map(a => S('line', { x1: 0, y1: 0, x2: Math.sin(a) * 22, y2: Math.cos(a) * 22, stroke: 'var(--a1)', 'stroke-width': 4, 'stroke-linecap': 'round' }, ag));
  let u = 0, meta = -1, t0 = null, lt = 0;
  function set(uu, t) {
    const q = path.getPointAtLength(uu * L_); ag.setAttribute('transform', `translate(${q.x},${q.y - 20})`);
    hecho.style.strokeDasharray = L_; hecho.style.strokeDashoffset = L_ * (1 - uu);
    patas.forEach((l, k) => { const a = [-0.9, -0.3, 0.3, 0.9][k] + Math.sin(t * 9 + k * 1.6) * 0.18; l.setAttribute('x2', Math.sin(a) * 22); l.setAttribute('y2', Math.cos(a) * 22); });
    dots.forEach((d, i) => {
      const pasado = uu >= us[i] - 0.005, aqui = Math.abs(uu - us[i]) < 0.02;
      d.c.setAttribute('fill', pasado ? 'var(--a1)' : 'var(--paper)');
      d.halo.setAttribute('opacity', aqui ? 1 : 0); d.halo.setAttribute('r', 22 + (aqui ? 4 * Math.sin(t * 5) : 0));
      d.lab.style.transform = aqui ? 'scale(1.08)' : 'none';
    });
  }
  set(1, 0);
  return {
    enter() { meta = -1; t0 = null; u = still() ? 1 : 0; set(u, 0); },
    click(x, y) {
      let b = -1, bd = 90; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = i; } });
      if (b >= 0) { meta = us[b]; if (still()) { u = meta; set(u, 0); } }
      else if (meta >= 0) meta = -1;
    },
    tick(t) {
      const dt = clamp(t - lt, 0, 0.1); lt = t;
      if (meta >= 0) { u += clamp(meta - u, -dt * 0.35, dt * 0.35); set(u, t); return; }
      if (t0 === null) t0 = t;
      // recorre parada por parada: avanza 1,4 s y se detiene 1,6 s en cada una
      const c = ((t - t0) % (N * 3)) / 3, k = Math.floor(c), f = c - k;
      const from = k === 0 ? 0 : us[k - 1], to = us[Math.min(k, N - 1)];
      u = k === 0 ? us[0] * ease(clamp(f / 0.45, 0, 1)) : from + (to - from) * ease(clamp(f / 0.45, 0, 1));
      set(u, t);
    }
  };
}

// ---------------------------------------------------------------- METODO (el recorrido del método)
function metodo(el, { L }) {
  const svg = svgFull(el);
  const P = L.p.tools, cx = 1110, cy = 470, rx = 340, ry = 290;
  const ORD = [0, 1, 2, 4, 5, 6, 3, 7]; // orden en que se aplicó
  const n = ORD.length, ang = j => -Math.PI / 2 + j * TAU / n;
  const pos = j => [cx + Math.cos(ang(j)) * rx, cy + Math.sin(ang(j)) * ry];
  S('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.5, 'stroke-dasharray': '2 7' }, svg);
  const arco = S('path', { fill: 'none', stroke: 'var(--a2)', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  const lines = ORD.map(() => S('line', { stroke: 'var(--a1)', 'stroke-width': 1.2, opacity: .35 }, svg));
  const halo = S('circle', { cx, cy, r: 104, fill: 'none', stroke: 'var(--a2)', 'stroke-width': 2 }, svg);
  const core = S('g', { 'data-card': 'core', style: 'cursor:pointer' }, svg);
  S('circle', { cx, cy, r: 98, fill: 'var(--ink)', 'data-tip': `<span class='tt'>PICOC v1.0</span>${L.s.brecha.q}` }, core);
  S('text', { x: cx, y: cy - 8, 'text-anchor': 'middle', 'font-size': 32, class: 'serif', fill: 'var(--paper)', 'pointer-events': 'none' }, core).textContent = L.p.core;
  const paso = S('text', { x: cx, y: cy + 26, 'text-anchor': 'middle', 'font-size': 17, fill: 'var(--a2)', 'font-weight': 700, 'pointer-events': 'none' }, core);
  const rol = S('text', { x: cx, y: cy + 50, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--paper)', 'pointer-events': 'none' }, core);
  const nodes = ORD.map((ti, j) => {
    const [x, y] = pos(j), p = P[ti];
    const g = S('g', { 'data-card': 't' + ti, 'data-tip': `<span class='tt'>${j + 1}. ${p[0]}</span>${p[1]}`, transform: `translate(${x},${y})`, style: 'cursor:pointer' }, svg);
    S('circle', { r: 34, fill: 'transparent' }, g);
    const c = S('circle', { r: 12, fill: 'var(--a1)' }, g);
    S('text', { y: 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--paper)' }, g).textContent = j + 1;
    S('text', { y: 38, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700 }, g).textContent = p[0];
    S('text', { y: 60, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--muted)' }, g).textContent = p[1];
    lines[j].setAttribute('x1', cx); lines[j].setAttribute('y1', cy); lines[j].setAttribute('x2', x); lines[j].setAttribute('y2', y);
    return { g, c };
  });
  const token = S('circle', { r: 9, fill: 'var(--a2)', stroke: 'var(--paper)', 'stroke-width': 3 }, svg);
  const arcPath = (a0, a1) => { const k = 40, pts = []; for (let i = 0; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return 'M' + pts.map(p => p.join(',')).join(' L'); };
  let fijo = -1, t0 = null;
  function set(pos_, t) {
    // pos_: posición continua 0..n en el recorrido
    const j = Math.min(n - 1, Math.floor(pos_ + 0.0001)), a = ang(0) + pos_ * TAU / n;
    token.setAttribute('cx', cx + Math.cos(a) * rx); token.setAttribute('cy', cy + Math.sin(a) * ry);
    arco.setAttribute('d', pos_ > 0.01 ? arcPath(ang(0), a) : '');
    const act = Math.abs(pos_ - Math.round(pos_)) < 0.08 ? Math.round(pos_) % n : -1;
    nodes.forEach((o, k) => { const on = k === act; o.c.setAttribute('r', on ? 18 + Math.sin(t * 5) * 2 : 12); o.c.setAttribute('fill', k <= j ? (on ? 'var(--a2)' : 'var(--a1)') : 'var(--line)'); lines[k].setAttribute('opacity', on ? .9 : .25); lines[k].setAttribute('stroke-width', on ? 3 : 1.2); });
    const s = act >= 0 ? act : j;
    paso.textContent = `${s + 1} / ${n} · ${P[ORD[s]][0]}`; rol.textContent = P[ORD[s]][1];
  }
  set(0, 0);
  return {
    enter() { fijo = -1; t0 = null; },
    click(x, y) {
      let b = -1, bd = 70; ORD.forEach((_, j) => { const [px, py] = pos(j); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; b = j; } });
      if (b >= 0) { fijo = b; set(b, 0); } else if (Math.hypot(x - cx, y - cy) < 100) { fijo = -1; t0 = null; }
    },
    tick(t) {
      halo.setAttribute('r', 104 + 8 * Math.sin(t * 2)); halo.setAttribute('opacity', 0.5 + 0.4 * Math.sin(t * 2));
      if (fijo >= 0) return set(fijo, t);
      if (t0 === null) t0 = t;
      // avanza 1 s entre herramientas y se queda 2,2 s en cada una
      const c = ((t - t0) % (n * 3.2)) / 3.2, k = Math.floor(c), f = c - k;
      set(k + ease(clamp((f - 0.69) / 0.31, 0, 1)) * (k < n - 1 ? 1 : 0), t);
    }
  };
}

// ---------------------------------------------------------------- PRISMA (tamices)
function prisma(el, { L, lang, still }) {
  const { g } = lienzo(el, 640, 60, 920, 800, 1.5);
  const P = L.p;
  const N = [23620, 12071, 1534, 231];
  const ys = [40, 230, 420, 610]; // en coordenadas del lienzo
  P.stages.forEach((s, i) => abs(el, 650, 60 + ys[i] - 8, 210, `<div style="font-family:Amiri,Georgia,serif;font-weight:700;font-size:calc(34px*var(--fs));line-height:1;color:${i === 3 ? 'var(--a2)' : 'var(--a1)'}">${nf(N[i], lang)}</div><div style="font-size:calc(15px*var(--fs));color:var(--muted)">${s}</div>`));
  abs(el, 1330, 60 + 560, 220, `<div style="font-size:calc(15px*var(--fs));color:var(--a4);font-weight:600">28 ${P.ethic}</div>`);
  const R = rnd(5);
  const parts = [];
  const pr = [1 - N[1] / N[0], 1 - N[2] / N[1], 1 - N[3] / N[2]];
  for (let i = 0; i < 1181; i++) {
    let fail = 3;
    for (let k = 0; k < 3; k++) if (R() < pr[k]) { fail = k; break; }
    parts.push({ x: 300 + R() * 380, y: -R() * 900, vy: 260 + R() * 80, fail, st: 0, vx: 0, a: 1, d: 0 });
  }
  // 231 agentes finales
  const ag = Array.from({ length: 231 }, (_, i) => ({ x: 270 + (i % 33) * 13.5, y: 640 + Math.floor(i / 33) * 18, ph: R() * TAU }));
  const eth = Array.from({ length: 28 }, (_, i) => ({ x: 700 + (i % 7) * 12, y: 575 + Math.floor(i / 7) * 12 }));
  let t0 = null, fin = 0;
  function sieve(y) { g.strokeStyle = C.ink; g.lineWidth = 2; g.setLineDash([22, 9]); g.beginPath(); g.moveTo(240, y); g.lineTo(720, y); g.stroke(); g.setLineDash([]); }
  function draw(t, done) {
    g.clearRect(0, 0, 920, 800);
    [230, 420, 610].forEach(sieve);
    g.fillStyle = rgba(C.muted, .5); g.font = 'italic 15px Amiri, Georgia, serif';
    g.fillText(P.rejected + ' →', 740, 236); g.fillText(P.rejected + ' →', 740, 426); g.fillText(P.rejected + ' →', 740, 616);
    if (!done) for (const p of parts) {
      if (p.a <= 0 || p.y < -10) continue;
      g.fillStyle = rgba(p.st ? C.muted : C.a1, p.a * (p.st ? .5 : .85));
      g.beginPath(); g.arc(p.x, p.y, 3, 0, TAU); g.fill();
    }
    eth.forEach(e => { g.fillStyle = rgba(C.a4, done ? 1 : clamp(fin * 2, 0, 1)); g.fillRect(e.x, e.y, 8, 8); });
    const k = done ? 1 : fin;
    ag.forEach((a, i) => { if (i / 231 < k) agente(g, a.x, a.y, 3.2, C.a2, t, a.ph); });
  }
  function step(t, dt) {
    let vivos = 0;
    for (const p of parts) {
      if (p.a <= 0) continue;
      if (p.st) { p.x += p.vx * dt; p.y += 40 * dt; p.a -= dt * 0.9; continue; }
      p.y += p.vy * dt; vivos++;
      for (let k = 0; k < 3; k++) {
        const y = [230, 420, 610][k];
        if (p.fail === k && p.y >= y - 4) { p.st = 1; p.y = y - 4; p.vx = 160 + Math.random() * 120; }
      }
      if (p.fail === 3 && p.y >= 640) { p.a = 0; }
    }
    if (vivos === 0 || t - t0 > 6.5) fin = clamp(fin + dt * 0.5, 0, 1);
  }
  draw(0, true);
  const pct = [null, N[1] / N[0], N[2] / N[1], N[3] / N[2]];
  return {
    click(x, y) { if (x < 640 || x > 1560) { this.enter(); return; } const yy = y - 60; return 'e' + (yy < 140 ? 0 : yy < 330 ? 1 : yy < 520 ? 2 : 3); },
    tip(x, y) {
      if (x < 640 || x > 1560) return null;
      const yy = y - 60, i = yy < 140 ? 0 : yy < 330 ? 1 : yy < 520 ? 2 : 3;
      return `<span class='tt'>${nf(N[i], lang)}</span>${P.stages[i]}` + (pct[i] ? `<br><b>${nf(pct[i] * 100, lang, 1)} %</b> ← ${nf(N[i - 1], lang)}` : '') + (i === 3 ? `<br><b>28</b> ${P.ethic}` : '') + `<br><i>↻ ${L.ui.replay}</i>`;
    },
    enter() {
      t0 = null; fin = 0;
      parts.forEach(p => { p.y = -Math.random() * 900; p.st = 0; p.a = 1; });
      draw(0, still());
    },
    tick(t, dt) { if (t0 === null) t0 = t; step(t, dt); draw(t, false); },
    repaint() { draw(0, true); }
  };
}

// ---------------------------------------------------------------- TERRITORIO 3S
function glifo(g, x, y, r, split, sync, t, ph) {
  const col = [C.a1, C.a3, C.a4, C.a2][sync];
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
  const thick = sync === 0 ? r * 0.3 : r * 0.15;
  if (split === 0 || split === 3) {
    const n = split === 0 ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const wv = sync === 0 ? i * 0.9 : i * Math.PI / 2;
      const a = Math.PI * (0.25 + 0.5 * i / Math.max(1, n - 1)) + Math.sin(t * 5 + ph + wv) * 0.3;
      g.lineWidth = thick; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95); g.stroke();
    }
  }
  if (split === 1 || split === 3) {
    g.lineWidth = Math.max(1, r * 0.12);
    const a0 = t * 4 + ph; g.beginPath(); g.arc(x, y, r * 0.68, a0, a0 + 4); g.stroke();
    const a1 = t * 0.7 + ph; g.globalAlpha = .55; g.beginPath(); g.arc(x, y, r * 0.95, a1, a1 + 4.6); g.stroke(); g.globalAlpha = 1;
  }
  if (split === 2) {
    const act = Math.floor(t * 1.4 + ph) % 3;
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + k * TAU / 3, px = x + Math.cos(a) * r * 0.68, py = y + Math.sin(a) * r * 0.68;
      g.lineWidth = Math.max(1, r * 0.1); g.beginPath(); g.arc(px, py, r * 0.24, 0, TAU);
      k === act ? g.fill() : g.stroke();
    }
  }
  g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.fill();
  if (sync === 1) { g.lineWidth = Math.max(1, r * 0.08); g.globalAlpha = .35 + .25 * Math.sin(t * 3 + ph); g.beginPath(); g.arc(x, y, r * (1.1 + .12 * Math.sin(t * 3 + ph)), 0, TAU); g.stroke(); g.globalAlpha = 1; }
  if (sync === 2) {
    g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.moveTo(x, y - r * 1.25); g.lineTo(x, y - r * 0.4); g.stroke();
    g.beginPath(); g.arc(x, y - r * 1.3, r * 0.2, 0, TAU); g.fill();
    const u = (t * 0.9 + ph) % 1; g.beginPath(); g.arc(x, y - r * 1.25 + u * r * 0.85, r * 0.13, 0, TAU); g.fill();
  }
  if (sync === 3) {
    g.lineWidth = Math.max(1, r * 0.08); g.setLineDash([r * 0.2, r * 0.2]);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.9, y - r * 1.3, x + r * 1.6, y - r * 0.2); g.stroke(); g.setLineDash([]);
    const u = (t * 0.8 + ph) % 1, qx = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * (x + r * 0.9) + u * u * (x + r * 1.6), qy = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - r * 1.3) + u * u * (y - r * 0.2);
    g.beginPath(); g.arc(qx, qy, r * 0.16, 0, TAU); g.fill();
  }
}
function territorio(el, { L }) {
  const P = L.p;
  const M = [[84, 18, 1, 26], [2, 0, 63, 0], [9, 8, 5, 0], [0, 0, 8, 1]];
  const gx = 770, gy = 150, cw = 192, ch = 165;
  const { g } = lienzo(el, 0, 0, 1600, 900, 1.5);
  P.cols.forEach((c, j) => abs(el, gx + j * cw, gy - 52, cw, c, '', { textAlign: 'center', fontSize: 'calc(16px * var(--fs))', fontWeight: 600, lineHeight: 1.15 }));
  P.rows.forEach((r, i) => abs(el, gx - 128, gy + i * ch + ch / 2 - 12, 118, r, '', { textAlign: 'right', fontSize: 'calc(17px * var(--fs))', fontWeight: 600 }));
  abs(el, gx, gy - 90, cw * 4, P.syncL, '', { textAlign: 'center', fontSize: 'calc(15px * var(--fs))', color: 'var(--muted)', letterSpacing: '.06em', textTransform: 'uppercase' });
  // leyenda bajo el texto
  abs(el, 80, 500, 560, P.splitL, '', { fontSize: 'calc(15px * var(--fs))', color: 'var(--muted)', letterSpacing: '.06em', textTransform: 'uppercase' });
  P.rows.forEach((r, i) => abs(el, 80 + i * 140, 598, 130, r, '', { textAlign: 'center', fontSize: 'calc(15px * var(--fs))' }));
  abs(el, 80, 648, 560, P.syncL, '', { fontSize: 'calc(15px * var(--fs))', color: 'var(--muted)', letterSpacing: '.06em', textTransform: 'uppercase' });
  P.cols.forEach((c, i) => abs(el, 80 + i * 140, 755, 130, c, '', { textAlign: 'center', fontSize: 'calc(15px * var(--fs))', lineHeight: 1.15 }));
  const R = rnd(3);
  const items = [];
  M.forEach((row, i) => row.forEach((n, j) => {
    const area = (cw - 24) * (ch - 30), s = Math.min(15, Math.sqrt(area / Math.max(n, 1)) * 0.42);
    const cols = Math.ceil(Math.sqrt(n * (cw - 24) / (ch - 30))), rows = Math.ceil(n / Math.max(cols, 1));
    for (let k = 0; k < n; k++) {
      const c = k % cols, r = Math.floor(k / cols);
      items.push({ x: gx + j * cw + 12 + (c + 0.5) * (cw - 24) / cols + (R() - .5) * 4, y: gy + i * ch + 22 + (r + 0.5) * (ch - 34) / rows + (R() - .5) * 4, s, i, j, ph: R() * TAU });
    }
  }));
  function draw(t) {
    g.clearRect(0, 0, 1600, 900);
    g.strokeStyle = C.soft; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(gx, gy + i * ch); g.lineTo(gx + 4 * cw, gy + i * ch); g.stroke(); g.beginPath(); g.moveTo(gx + i * cw, gy); g.lineTo(gx + i * cw, gy + 4 * ch); g.stroke(); }
    M.forEach((row, i) => row.forEach((n, j) => {
      g.fillStyle = C.muted; g.font = '600 13px Segoe UI, system-ui, sans-serif'; g.textAlign = 'right';
      g.fillText(String(n), gx + (j + 1) * cw - 8, gy + i * ch + 18);
      if (n === 0 && j === 3) {
        g.strokeStyle = C.a2; g.lineWidth = 2.5; g.setLineDash([7, 6]);
        g.strokeRect(gx + j * cw + 8, gy + i * ch + 8, cw - 16, ch - 16); g.setLineDash([]);
        g.fillStyle = C.a2; g.font = 'italic 19px Amiri, Georgia, serif'; g.textAlign = 'center';
        const w = P.empty.split(' '), h = Math.ceil(w.length / 2);
        g.fillText(w.slice(0, h).join(' '), gx + j * cw + cw / 2, gy + i * ch + ch / 2 - 4);
        g.fillText(w.slice(h).join(' '), gx + j * cw + cw / 2, gy + i * ch + ch / 2 + 18);
      }
    }));
    g.textAlign = 'left';
    for (const it of items) glifo(g, it.x + Math.sin(t * .6 + it.ph) * 1.5, it.y, it.s, it.i, it.j, t, it.ph);
    for (let i = 0; i < 4; i++) glifo(g, 80 + i * 140 + 65, 560, 22, i, 0, t, i);
    for (let j = 0; j < 4; j++) glifo(g, 80 + j * 140 + 65, 715, 22, 0, j, t, j);
  }
  let hov = null, foco = -1;
  const oldDraw = draw;
  draw = t => {
    oldDraw(t);
    if (hov) { g.strokeStyle = C.ink; g.lineWidth = 2.5; g.strokeRect(gx + hov[1] * cw + 2, gy + hov[0] * ch + 2, cw - 4, ch - 4); }
  };
  draw(0.3);
  return {
    tick(t) { draw(t); }, repaint() { draw(0.3); },
    click(x, y) {
      const j = Math.floor((x - gx) / cw), i = Math.floor((y - gy) / ch);
      if (i < 0 || i > 3 || j < 0 || j > 3) return;
      const n = M[i][j], fila = M[i].reduce((a, b) => a + b, 0), col = M.reduce((a, r) => a + r[j], 0);
      const defR = ['El control se divide por partes del cuerpo: una red por pata, brazo o articulación.', 'El control se divide por escalas de tiempo: un planificador lento y un controlador rápido.', 'El control se divide por funciones: percibir, equilibrar, manipular.', 'Combina dos o más de las anteriores.'][i];
      const defC = ['Los decisores no se hablan: se coordinan porque comparten el cuerpo y su física.', 'Todos ven la misma observación (o parte de ella).', 'Un nivel superior envía una señal u objetivo al inferior.', 'Los decisores aprenden qué mensajes enviarse.'][j];
      return { t: ` × ${P.cols[j]}`, cif: [[n, 'estudios en esta celda'], [fila, 'en la fila'], [col, 'en la columna']], b: [`<b>Split · ${P.rows[i]}:</b> ${defR}`, `<b>Sync · ${P.cols[j]}:</b> ${defC}`, n === 0 ? (j === 3 ? 'Celda vacía: nadie ha combinado esta división con comunicación aprendida. Es agenda abierta para la tesis.' : 'Celda vacía en el corpus.') : `Cada glifo es un estudio de los 225 clasificados.`], di: n === 0 && j === 3 ? 'Aquí no ha llegado nadie: es una oportunidad.' : n >= 60 ? 'Es una de las zonas dominantes del campo.' : '' };
    },
    tip(x, y) {
      const j = Math.floor((x - gx) / cw), i = Math.floor((y - gy) / ch);
      if (i >= 0 && i < 4 && j >= 0 && j < 4) { hov = [i, j]; const n = M[i][j]; return `<span class='tt'>${n}</span><b>${P.rows[i]}</b> × <b>${P.cols[j]}</b>` + (n === 0 && j === 3 ? `<br><i>${P.empty}</i>` : ''); }
      hov = null;
      if (y > 520 && y < 600 && x > 80 && x < 640) { const k = Math.floor((x - 80) / 140); return `<span class='tt'>${P.rows[k]}</span>${P.splitL} · ${M[k].reduce((a, b) => a + b, 0)}`; }
      if (y > 670 && y < 790 && x > 80 && x < 640) { const k = Math.floor((x - 80) / 140); return `<span class='tt'>${P.cols[k]}</span>${P.syncL} · ${M.reduce((a, r) => a + r[k], 0)}`; }
      return null;
    }
  };
}

// ---------------------------------------------------------------- SINTESIS (contrastes inclinados)
function sintesis(el, { L, lang, still }) {
  const P = L.p;
  const G = [[85, 95], [18, 21], [28, 31], [13, 19]];
  const { g } = lienzo(el, 0, 0, 1600, 900, 1.5);
  const X = p => 1230 + (p - 0.3) / 0.7 * 300;
  const y0 = 230, rh = 150;
  G.forEach(([k, n], i) => {
    const [lo, hi] = wilson(k, n);
    abs(el, 700, y0 + i * rh - 52, 520, `<strong>${P.groups[i]}</strong> · ${n} ${P.contrasts}`, '', { fontSize: 'calc(17px * var(--fs))', color: i === 3 ? 'var(--a2)' : 'var(--ink)' });
    abs(el, 1230, y0 + i * rh + 34, 320, `${nf(Math.round(k / n * 100), lang)} %  [${nf(Math.round(lo * 100), lang)}–${nf(Math.round(hi * 100), lang)}]`, '', { fontSize: 'calc(16px * var(--fs))', fontWeight: 700, color: i === 3 ? 'var(--a2)' : 'var(--a1)', textAlign: 'center' });
  });
  abs(el, X(0.5) - 60, 128, 120, '50 %', '', { textAlign: 'center', fontSize: '15px', color: 'var(--muted)' });
  abs(el, 1230, 840, 320, `← ${P.worse} · ${P.better} →`, '', { textAlign: 'center', fontSize: 'calc(15px * var(--fs))', color: 'var(--muted)' });
  const R = rnd(9);
  const ag = G.map(([k, n], i) => Array.from({ length: n }, (_, j) => ({
    x: 710 + (j % 24) * 20 + (Math.floor(j / 24) % 2) * 10, y: y0 + i * rh + Math.floor(j / 24) * 22 - 6, fav: j < k, ph: R() * TAU })));
  let f = 1, t0 = null;
  function draw(t) {
    g.clearRect(0, 0, 1600, 900);
    g.strokeStyle = C.muted; g.setLineDash([4, 5]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(0.5), 150); g.lineTo(X(0.5), 820); g.stroke(); g.setLineDash([]);
    G.forEach(([k, n], i) => {
      const [lo, hi] = wilson(k, n), cy = y0 + i * rh + 15, col = i === 3 ? C.a2 : C.a1;
      // niebla del IC95
      const gr = g.createLinearGradient(X(lo), 0, X(hi), 0);
      gr.addColorStop(0, rgba(col, 0)); gr.addColorStop((k / n - lo) / (hi - lo), rgba(col, 0.55)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.beginPath(); g.ellipse((X(lo) + X(hi)) / 2, cy, (X(hi) - X(lo)) / 2, 16 + 3 * Math.sin(t * 1.3 + i), 0, 0, TAU); g.fill();
      // figura que se inclina según la proporción
      const lean = (k / n - 0.5) * 1.6 * f;
      g.save(); g.translate(X(lo + (k / n - lo) * f + (1 - f) * (0.5 - lo)), cy + 14); g.rotate(lean);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -30); g.stroke(); g.beginPath(); g.arc(0, -38, 7, 0, TAU); g.fill(); g.restore();
      ag[i].forEach((a, j) => {
        const ang = (a.fav ? 0.42 : -0.42) * clamp(f * 1.4 - j / ag[i].length * 0.4, 0, 1) + Math.sin(t * 2 + a.ph) * 0.06;
        g.save(); g.translate(a.x, a.y + 12); g.rotate(ang);
        g.strokeStyle = a.fav ? C.a1 : C.muted; g.fillStyle = g.strokeStyle; g.lineWidth = 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -12); g.stroke(); g.beginPath(); g.arc(0, -15, 3, 0, TAU); g.fill(); g.restore();
      });
    });
  }
  draw(0);
  return {
    enter() { t0 = null; f = still() ? 1 : 0; draw(0); },
    click(x, y) { if (x < 700) return; const i = Math.round((y - y0 - 15) / rh); if (i >= 0 && i < 4) return 'g' + i; },
    tick(t) { if (t0 === null) t0 = t; f = ease(clamp((t - t0) / 2, 0, 1)); draw(t); }, repaint() { draw(0); },
    tip(x, y) {
      if (x < 700) return null;
      const i = Math.round((y - y0 - 15) / rh); if (i < 0 || i > 3 || Math.abs(y - (y0 + i * rh + 15)) > 75) return null;
      const [k, n] = G[i], [lo, hi] = wilson(k, n);
      return `<span class='tt'>${P.groups[i]}</span><b>${k}/${n}</b> = ${nf(k / n * 100, lang)} % · IC95 [${nf(lo * 100, lang)}–${nf(hi * 100, lang)}]<br><span style='color:var(--a2)'>●</span> ${k} ${P.better} · ${n - k} ${P.worse}`;
    }
  };
}

// ---------------------------------------------------------------- REPORTE (cabezas y baterías)
function reporte(el, { L, lang, still }) {
  const P = L.p;
  const { g } = lienzo(el, 0, 0, 1600, 900, 1.5);
  abs(el, 700, 78, 840, `<strong>${P.heads}</strong> · <span style="color:var(--muted)">○ ? ${P.noParams} (381) · <span style="color:var(--a1)">●</span> ${P.withParams} (20)</span>`, '', { fontSize: 'calc(17px * var(--fs))' });
  abs(el, 700, 588, 840, `<strong>${P.batteries}</strong> · <span style="color:var(--muted)">▭ ${P.partial} (208) · <span style="color:var(--a1)">▮</span> ${P.full} (23) — ${P.segs}</span>`, '', { fontSize: 'calc(17px * var(--fs))' });
  const R = rnd(4);
  const heads = Array.from({ length: 401 }, (_, i) => ({ x: 716 + (i % 27) * 31, y: 132 + Math.floor(i / 27) * 30, full: i >= 381, ph: R() * TAU }));
  const bats = Array.from({ length: 231 }, (_, i) => ({ x: 708 + (i % 33) * 25.5, y: 640 + Math.floor(i / 33) * 30, full: i >= 208 }));
  let f = 1, t0 = null;
  function draw(t) {
    g.clearRect(0, 0, 1600, 900);
    heads.forEach((h, i) => {
      if (i / 401 > f) return;
      if (h.full) { g.fillStyle = C.a1; g.beginPath(); g.arc(h.x, h.y, 11, 0, TAU); g.fill(); }
      else {
        g.strokeStyle = C.muted; g.lineWidth = 1.4; g.beginPath(); g.arc(h.x, h.y, 11, 0, TAU); g.stroke();
        g.fillStyle = rgba(C.muted, 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.5 + h.ph)));
        g.font = '600 13px Segoe UI, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('?', h.x, h.y + 4.5);
      }
    });
    bats.forEach((b, i) => {
      if (i / 231 > f) return;
      g.strokeStyle = b.full ? C.a1 : C.muted; g.lineWidth = 1.3; g.strokeRect(b.x, b.y, 18, 10); g.fillStyle = g.strokeStyle; g.fillRect(b.x + 18, b.y + 3, 2, 4);
      if (b.full) { const segs = still() ? 4 : Math.min(4, Math.floor(((t * 1.2 + i * 0.05) % 3) * 2) + 1); g.fillStyle = C.a1; for (let s = 0; s < segs; s++) g.fillRect(b.x + 1.5 + s * 4, b.y + 1.5, 3.2, 7); }
    });
    g.textAlign = 'left';
  }
  draw(0);
  return {
    enter() { t0 = null; f = still() ? 1 : 0; draw(0); },
    click(x, y) { if (x > 700 && y > 115 && y < 580) return 'heads'; if (x > 700 && y > 600) return 'bat'; },
    tick(t) { if (t0 === null) t0 = t; f = clamp((t - t0) / 1.8, 0, 1); draw(t); }, repaint() { draw(0); },
    tip(x, y) {
      if (x > 700 && x < 1560 && y > 115 && y < 580) { const c = Math.round((x - 716) / 31), r = Math.round((y - 132) / 30), i = r * 27 + c; if (i >= 0 && i < 401 && c >= 0 && c < 27) return `<span class='tt'>#${i + 1} / 401</span>` + (heads[i].full ? P.withParams : P.noParams) + `<br><b>381</b> ? · <b>20</b> ●`; }
      if (x > 700 && x < 1560 && y > 630 && y < 860) return `<span class='tt'>${P.batteries}</span><b>23</b> ${P.full} · <b>208</b> ${P.partial}<br>${P.segs}`;
      return null;
    }
  };
}

// ---------------------------------------------------------------- CUERPO vs EQUIPO (hilos y nudos)
function cuerpoequipo(el, { L, lang, still }) {
  const P = L.p;
  const OR = [[12.64, 6.19, 25.82], [6.41, 3.21, 12.82], [3.1, 1.7, 5.5], [0.27, 0.15, 0.49]];
  const X = v => 720 + (Math.log(v) - Math.log(0.1)) / (Math.log(35) - Math.log(0.1)) * 800;
  const { g } = lienzo(el, 0, 0, 1600, 900, 1.5);
  const ys = [250, 360, 470, 580];
  abs(el, X(1) - 330, 150, 320, '← ' + P.moreBody, '', { textAlign: 'right', fontSize: 'calc(16px * var(--fs))', color: 'var(--a2)', fontWeight: 600 });
  abs(el, X(1) + 10, 150, 320, P.moreTeam + ' →', '', { fontSize: 'calc(16px * var(--fs))', color: 'var(--a1)', fontWeight: 600 });
  const f2 = v => nf(v, lang, v < 1 ? 2 : (v >= 10 ? 1 : 2)).replace(/(\d)0$/, '$1');
  OR.forEach((o, i) => {
    abs(el, 720, ys[i] - 52, 600, P.practices[i], '', { fontSize: 'calc(17px * var(--fs))', fontWeight: 600 });
    abs(el, Math.min(X(o[0]) - 90, 1340), ys[i] + 20, 220, `OR ${f2(o[0])} [${f2(o[1])}; ${f2(o[2])}]`, '', { fontSize: 'calc(15px * var(--fs))', textAlign: 'center', color: o[0] > 1 ? 'var(--a1)' : 'var(--a2)', fontWeight: 700 });
  });
  [0.1, 0.25, 0.5, 1, 2, 5, 10, 25].forEach(v => abs(el, X(v) - 30, 640, 60, v < 1 ? nf(v, lang, 2).replace(/0$/, '') : nf(v, lang), '', { textAlign: 'center', fontSize: '14px', color: 'var(--muted)' }));
  P.jars.forEach((j, i) => abs(el, 720 + i * 410, 700, 390, `<div style="font-family:Amiri,Georgia,serif;font-weight:700;font-size:calc(24px*var(--fs))">${j[0]}</div><div style="color:var(--muted);font-size:calc(16px*var(--fs))">${j[1]}</div>`, '', { border: '1.5px solid var(--line)', borderRadius: '16px', padding: '12px 18px' }));
  let f = 1, t0 = null;
  function draw(t) {
    g.clearRect(0, 0, 1600, 900);
    g.strokeStyle = C.muted; g.setLineDash([5, 5]); g.lineWidth = 1.3; g.beginPath(); g.moveTo(X(1), 180); g.lineTo(X(1), 630); g.stroke(); g.setLineDash([]);
    OR.forEach((o, i) => {
      const y = ys[i], col = o[0] > 1 ? C.a1 : C.a2;
      const cur = Math.exp(lerp(0, Math.log(o[0]), f)), lo = Math.exp(lerp(0, Math.log(o[1]), f)), hi = Math.exp(lerp(0, Math.log(o[2]), f));
      g.strokeStyle = rgba(C.ink, .45); g.lineWidth = 1.4; g.beginPath();
      for (let x = 720; x <= 1520; x += 4) { const yy = y + Math.sin(x * 0.03 + t * 1.6 + i) * 3; x === 720 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
      g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      for (let x = X(lo); x <= X(hi); x += 3) { const yy = y + Math.sin(x * 0.03 + t * 1.6 + i) * 3; x === X(lo) ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
      const kx = X(cur), ky = y + Math.sin(kx * 0.03 + t * 1.6 + i) * 3;
      g.lineWidth = 4; g.beginPath(); g.ellipse(kx, ky - 6, 11, 13, 0.6, 0, TAU); g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(kx, ky, 7, 0, TAU); g.fill();
    });
  }
  draw(0);
  return {
    enter() { t0 = null; f = still() ? 1 : 0; draw(0); },
    click(x, y) { if (x < 700) return; if (y > 620) return 'jar'; const i = ys.findIndex(v => Math.abs(y - v) < 45); if (i >= 0) return 'o' + i; },
    tick(t) { if (t0 === null) t0 = t; f = ease(clamp((t - t0) / 1.8, 0, 1)); draw(t); }, repaint() { draw(0); },
    tip(x, y) {
      if (x < 700 || y > 620) return null;
      const i = ys.findIndex(v => Math.abs(y - v) < 45); if (i < 0) return null;
      const o = OR[i];
      return `<span class='tt'>${P.practices[i]}</span>OR <b>${f2(o[0])}</b> [${f2(o[1])}; ${f2(o[2])}]<br>${o[0] > 1 ? P.moreTeam : P.moreBody} · Holm ✓`;
    }
  };
}

// ---------------------------------------------------------------- TEORIA (Teorema 2 y H_rol)
function teoria(el, { L, lang, still }) {
  const P = L.p;
  const svg = svgFull(el);
  const x0 = 690, y0 = 200, sz = 440, A = 3;
  const X = a => x0 + (a + A) / (2 * A) * sz, Y = a => y0 + (A - a) / (2 * A) * sz;
  const inv = (px, py) => [(px - x0) / sz * 2 * A - A, A - (py - y0) / sz * 2 * A];
  const r = (a, b) => -((a - 1) ** 2) - ((b + 1) ** 2);
  const defs = S('defs', {}, svg);
  const cp = S('clipPath', { id: 'clipT2' }, defs); S('rect', { x: x0, y: y0, width: sz, height: sz, rx: 12 }, cp);
  const gm = S('g', { 'clip-path': 'url(#clipT2)' }, svg);
  S('rect', { x: x0, y: y0, width: sz, height: sz, fill: 'var(--paper)' }, gm);
  [25, 18, 12, 8, 4, 2, 0.5].forEach((lv, i) => S('circle', { cx: X(1), cy: Y(-1), r: Math.sqrt(lv) / (2 * A) * sz, fill: 'var(--a1)', 'fill-opacity': 0.07 + i * 0.06, stroke: 'var(--paper)', 'stroke-width': 1.2 }, gm));
  const diag = S('line', { x1: X(-A), y1: Y(-A), x2: X(A), y2: Y(A), stroke: 'var(--a2)', 'stroke-width': 3, 'stroke-dasharray': '9 7', opacity: .35 }, gm);
  const trail = S('polyline', { fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, opacity: .6 }, gm);
  S('rect', { x: x0, y: y0, width: sz, height: sz, rx: 12, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5 }, svg);
  S('text', { x: X(1), y: Y(-1) + 7, 'text-anchor': 'middle', 'font-size': 24, fill: 'var(--paper)' }, svg).textContent = '★';
  S('text', { x: X(1) + 16, y: Y(-1) + 34, 'font-size': 15, 'font-weight': 700, fill: 'var(--paper)' }, svg).textContent = P.optimum;
  const bestG = S('g', { opacity: .25 }, svg);
  S('circle', { cx: X(0), cy: Y(0), r: 8, fill: 'var(--a2)', stroke: 'var(--paper)', 'stroke-width': 2 }, bestG);
  S('text', { x: X(0) - 14, y: Y(0) - 12, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: 'var(--ink)' }, bestG).textContent = P.bestShared;
  S('text', { x: x0 + sz / 2, y: y0 - 18, 'text-anchor': 'middle', 'font-size': 19, 'data-card': 't2' }, svg).textContent = 'r(a₁, a₂) = −(a₁ − 1)² − (a₂ + 1)²';
  S('text', { x: x0 + sz / 2, y: y0 + sz + 30, 'text-anchor': 'middle', 'font-size': 16, fill: 'var(--muted)' }, svg).textContent = 'a₁';
  S('text', { x: x0 - 16, y: y0 + sz / 2, 'text-anchor': 'middle', 'font-size': 16, fill: 'var(--muted)' }, svg).textContent = 'a₂';
  const ag = S('g', { 'data-drag': '1', style: 'cursor:grab' }, svg);
  S('circle', { r: 22, fill: 'transparent' }, ag);
  S('circle', { r: 12, fill: 'var(--ink)', stroke: 'var(--paper)', 'stroke-width': 3 }, ag);
  [-0.9, -0.3, 0.3, 0.9].forEach(a => S('line', { x1: Math.sin(a) * 12, y1: Math.cos(a) * 12, x2: Math.sin(a) * 22, y2: Math.cos(a) * 22, stroke: 'var(--ink)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, ag));
  const rv = abs(el, x0, y0 + sz + 48, sz, '', '', { textAlign: 'center', fontFamily: 'Amiri, Georgia, serif', fontSize: 'calc(28px * var(--fs))' });
  const ctl = abs(el, 80, 700, 560, '', 'ctl');
  const bShare = H('button', { class: 'pill', 'aria-pressed': 'false' }, ctl, P.share);
  const bLearn = H('button', { class: 'pill' }, ctl, P.learn);
  // H_rol
  abs(el, 1190, 200, 360, P.hrol, '', { fontSize: 'calc(16px * var(--fs))', fontWeight: 600, lineHeight: 1.25 }).setAttribute('data-card', 'hrol');
  const ctlT = abs(el, 80, 790, 560, '', 'ctl');
  H('button', { class: 'pill', 'data-card': 't1' }, ctlT, { es: 'Teorema 1 · cuerpo ≠ equipo', en: 'Theorem 1 · body ≠ team', de: 'Satz 1 · Körper ≠ Team', nl: 'Stelling 1 · lichaam ≠ team' }[lang]);
  H('button', { class: 'pill', 'data-card': 't2' }, ctlT, { es: 'Teorema 2 · compartir', en: 'Theorem 2 · sharing', de: 'Satz 2 · Teilen', nl: 'Stelling 2 · delen' }[lang]);
  const cells = [];
  P.bodies.forEach(([n, v], i) => {
    const y = 300 + i * 92;
    abs(el, 1190, y - 30, 360, `${n} · <strong style="color:var(--a1)">${nf(v, lang, 2)} bits</strong>`, '', { fontSize: 'calc(15px * var(--fs))', height: '64px' }).setAttribute('data-tip', `<span class='tt'>${nf(v, lang, 2)} bits</span>H<sub>rol</sub> = log₂(n! / |Sym(P)|) · ${n}`);
    for (let k = 0; k < Math.ceil(v); k++) {
      const w = Math.min(1, v - k) * 30;
      cells.push(S('rect', { x: 1190 + k * 34, y, width: w, height: 30, rx: 4, fill: 'var(--a1)', opacity: 0, 'data-i': cells.length }, svg));
    }
    if (v === 0) S('rect', { x: 1190, y, width: 30, height: 30, rx: 4, fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, svg);
  });
  let a = [2.2, 2.6], share = false, learning = false, path = [], tl = 0, f = 1, t0 = null;
  function place() {
    ag.setAttribute('transform', `translate(${X(a[0])},${Y(a[1])})`);
    rv.textContent = `r = ${nf(r(a[0], a[1]), lang, 2)}`;
    trail.setAttribute('points', path.map(p => `${X(p[0])},${Y(p[1])}`).join(' '));
    diag.setAttribute('opacity', share ? 1 : .35); bestG.setAttribute('opacity', share ? 1 : .25);
    cells.forEach((c, i) => c.setAttribute('opacity', clamp(f * cells.length * 1.2 - i, 0, 1)));
  }
  function setShare(b) { share = b; bShare.setAttribute('aria-pressed', b); if (b) { const u = (a[0] + a[1]) / 2; a = [u, u]; } path = [a.slice()]; place(); }
  function learn() {
    learning = true; path = [a.slice()];
    if (still()) { a = share ? [0, 0] : [1, -1]; path.push(a.slice()); learning = false; place(); }
  }
  bShare.onclick = () => setShare(!share);
  bLearn.onclick = learn;
  // arrastre
  let dragging = false;
  ag.addEventListener('pointerdown', e => { dragging = true; learning = false; ag.setPointerCapture(e.pointerId); e.stopPropagation(); });
  ag.addEventListener('pointermove', e => {
    if (!dragging) return;
    const rc = svg.getBoundingClientRect(), k = rc.width / 1600;
    let p = inv((e.clientX - rc.left) / k, (e.clientY - rc.top) / k);
    p = p.map(v => clamp(v, -A + 0.1, A - 0.1));
    if (share) { const u = (p[0] + p[1]) / 2; p = [u, u]; }
    a = p; path = [a.slice()]; place();
  });
  ag.addEventListener('pointerup', () => { dragging = false; });
  place();
  return {
    steps: 2,
    setStep(i) { a = [2.2, 2.6]; setShare(i === 1); learn(); },
    enter() { t0 = null; f = still() ? 1 : 0; place(); },
    tick(t, dt) {
      if (t0 === null) t0 = t; f = clamp((t - t0) / 2, 0, 1);
      if (learning) {
        for (let k = 0; k < 2; k++) {
          const gr = [-2 * (a[0] - 1), -2 * (a[1] + 1)];
          if (share) { const gu = (gr[0] + gr[1]) / 2; a = [a[0] + 0.9 * dt * gu, a[1] + 0.9 * dt * gu]; }
          else a = [a[0] + 0.9 * dt * gr[0], a[1] + 0.9 * dt * gr[1]];
        }
        path.push(a.slice());
        if (Math.hypot(...(share ? [a[0], a[1]] : [a[0] - 1, a[1] + 1])) < 0.01) learning = false;
      }
      place();
    }
  };
}

// ---------------------------------------------------------------- BRECHA → PREGUNTA
function brecha(el, { L }) {
  const P = L.p;
  const svg = svgFull(el);
  const q = abs(el, 820, 190, 700, L.s.brecha.q, 'qbox-in', { padding: '40px 44px', border: '2px solid var(--ink)', borderRadius: '26px', background: 'var(--paper)', fontFamily: 'Amiri, Georgia, serif', fontSize: 'calc(34px * var(--fs))', lineHeight: 1.3, zIndex: 2 });
  const col = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--a4)'];
  const resp = b => P.oe.filter(o => o[3].includes(b));
  const paths = P.gaps.map((gp, i) => {
    const y = 300 + i * 120;
    const rs = resp(gp[0]);
    const lab = abs(el, 80, y - 28, 440, `<span style="font-family:Amiri,Georgia,serif;font-size:calc(34px*var(--fs));color:${col[i]};font-weight:700">${gp[0]}</span> <span style="font-size:calc(19px*var(--fs))">${gp[1]}</span>`, '', { lineHeight: 1.2 });
    lab.setAttribute('data-card', 'b' + i);
    lab.setAttribute('data-tip', `<span class='tt'>${gp[0]} · ${gp[1]}</span>` + rs.map(o => `<b>${o[0]}</b> ${o[2]} <i>(${o[3].split('·')[1].trim()})</i>`).join('<br>'));
    const pa = S('path', { d: `M520,${y} C680,${y} 690,${420 + (i - 1.5) * 34} 820,${420 + (i - 1.5) * 34}`, fill: 'none', stroke: col[i], 'stroke-width': 3, opacity: .8 }, svg);
    lab.addEventListener('pointerenter', () => pa.setAttribute('stroke-width', 8));
    lab.addEventListener('pointerleave', () => pa.setAttribute('stroke-width', 3));
    return pa;
  });
  const dots = paths.flatMap((p, i) => [0, 0.33, 0.66].map(u => ({ p, u, c: S('circle', { r: 5.5, fill: col[i] }, svg), L: p.getTotalLength() })));
  function set(t) { dots.forEach(d => { const q_ = d.p.getPointAtLength(((d.u + t * 0.25) % 1) * d.L); d.c.setAttribute('cx', q_.x); d.c.setAttribute('cy', q_.y); }); }
  set(0);
  let bx = 0;
  return { tick(t) { set(t); bx = Math.sin(t * 1.2) * 3; q.style.boxShadow = `0 0 0 ${4 + bx}px color-mix(in srgb, var(--a2) 25%, transparent)`; } };
}

// ---------------------------------------------------------------- HIPOTESIS (tarjetas)
function hipotesis(el, { L }) {
  const P = L.p;
  const box = H('div', { class: 'cards' }, el);
  const cards = P.hyps.map(h => {
    const c = H('button', { class: 'card', 'aria-pressed': 'false', 'aria-label': `${h[0]}: ${h[1]}` }, box);
    const inn = H('div', { class: 'in' }, c);
    H('div', { class: 'f' }, inn, `<div class="h">${h[0]}</div><div>${h[1]}</div><div class="hint">${P.flip} ↻</div>`);
    H('div', { class: 'b', 'aria-hidden': 'true' }, inn, `<div class="h">${h[0]}</div><div>${h[2]}</div>`);
    c.onclick = () => { const on = !c.classList.contains('on'); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); c.setAttribute('aria-label', `${h[0]}: ${on ? h[2] : h[1]}`); };
    return c;
  });
  return {
    steps: 6,
    setStep(i) { cards.forEach((c, j) => { const on = j < i; if (c.classList.contains('on') !== on) c.onclick(); }); }
  };
}

// ---------------------------------------------------------------- OBJETIVOS (ANID ↔ actualizado)
function objetivos(el, { L, still }) {
  const P = L.p;
  H('div', { class: 'og' }, el, `<strong>OG.</strong> ${L.s.objetivos.og}`);
  const ctl = abs(el, 1000, 372, 520, '', 'ctl', { justifyContent: 'flex-end' });
  const b0 = H('button', { class: 'pill', 'aria-pressed': 'true' }, ctl, P.anid);
  const b1 = H('button', { class: 'pill', 'aria-pressed': 'false' }, ctl, P.updated);
  const box = H('div', { class: 'oes' }, el);
  const rows = P.oe.map((o, i) => {
    const r = H('div', { class: 'oe', 'data-card': 'oe' + i }, box);
    H('div', { class: 'n' }, r, o[0]);
    const t = H('div', { class: 't' }, r, o[1]);
    const tr = H('div', { class: 'tr' }, r, o[3]);
    const [bs, hs] = o[3].split('·').map(s => s.trim().split(/\s+/));
    r.setAttribute('data-tip', `<span class='tt'>${o[0]}</span>` + bs.map(b => { const g = P.gaps.find(x => x[0] === b); return g ? `<b>${b}</b> ${g[1]}` : ''; }).join('<br>') + '<br>' + hs.map(h => { const y = P.hyps.find(x => x[0] === h); return y ? `<b>${h}</b> ${y[1]}` : ''; }).join('<br>'));
    return { t, o };
  });
  let cur = 0;
  function setStep(i) {
    cur = i; b0.setAttribute('aria-pressed', i === 0); b1.setAttribute('aria-pressed', i === 1);
    rows.forEach(({ t, o }) => {
      if (still()) { t.textContent = o[1 + i]; return; }
      t.style.opacity = 0; setTimeout(() => { t.textContent = o[1 + i]; t.style.opacity = 1; }, 300);
    });
  }
  b0.onclick = () => setStep(0); b1.onclick = () => setStep(1);
  return { steps: 2, setStep };
}

// ---------------------------------------------------------------- CIUDAD (simulación ilustrativa)
function ciudad(el, { L, lang, still }) {
  const P = L.p;
  const MX = 680, MY = 110, CW = 54, CH = 53, NC = 16, NR = 13;
  const { g } = lienzo(el, MX, MY, NC * CW, NR * CH, 1.5);
  abs(el, MX + NC * CW - 330, MY - 44, 330, L.ui.illustrative, 'tag-ilus', { textAlign: 'center' });
  const ctl = abs(el, 80, 470, 560, '', 'ctl', { flexDirection: 'column', alignItems: 'flex-start', gap: '14px' });
  const rowC = H('label', { style: { display: 'flex', gap: '12px', alignItems: 'center' } }, ctl);
  H('span', {}, rowC, P.conn);
  const sl = H('input', { type: 'range', min: 0, max: 100, value: 100, step: 5, 'aria-label': P.conn }, rowC);
  const sv = H('strong', {}, rowC, '100 %');
  const rowB = H('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, ctl);
  const bN = H('button', { class: 'pill', 'aria-pressed': 'true' }, rowB, P.naive);
  const bA = H('button', { class: 'pill', 'aria-pressed': 'false' }, rowB, P.aware);
  const bR = H('button', { class: 'pill' }, rowB, '↺ ' + P.reset);
  const met = H('div', { 'aria-live': 'polite', style: { fontSize: 'calc(19px * var(--fs))' } }, ctl);
  const hist = H('div', { style: { fontSize: 'calc(16px * var(--fs))', color: 'var(--muted)' } }, ctl);
  const leg = H('div', { style: { fontSize: 'calc(15px * var(--fs))', color: 'var(--muted)' } }, ctl,
    `<span style="color:var(--a3)">✕</span> ${P.robots[0]} · <span style="color:var(--a2)">▬</span> ${P.robots[1]} · <span style="color:var(--a1)">●</span> ${P.robots[2]}`);
  const R = rnd(21);
  const city = Array.from({ length: NC * NR }, () => ({ b: R() < 0.62, dmg: R() < 0.28, rot: R() }));
  let conn = 1, aware = false, sim, last = { naive: null, aware: null };
  const SPD = [6.5, 4.2, 3.6];
  function nuevo() {
    sim = {
      t: 0, visits: new Uint8Array(NC * NR), done: false, hold: 0,
      bots: [[1, 1], [14, 11], [8, 6]].map((p, i) => ({ x: p[0], y: p[1], tx: p[0], ty: p[1], know: new Uint8Array(NC * NR), last: 0, i })),
      links: [[0, 1, false], [0, 2, false], [1, 2, false]], lt: 0
    };
  }
  nuevo();
  function sector(i, c) { const x = c % NC; return Math.floor(x / (NC / 3)) === i; }
  function elegir(b) {
    const otros = sim.bots.filter(o => o !== b);
    const conectado = sim.t - b.last < 0.6;
    let best = -1, bd = 1e9;
    for (let c = 0; c < NC * NR; c++) {
      if (b.know[c]) continue;
      if (aware && !conectado && !sector(b.i, c)) continue;
      if (conectado && otros.some(o => sim.t - o.last < 0.6 && o.tx + o.ty * NC === c)) continue;
      const d = Math.hypot(c % NC - b.x, Math.floor(c / NC) - b.y) + R() * 0.3;
      if (d < bd) { bd = d; best = c; }
    }
    if (best < 0 && aware && !conectado) { for (let c = 0; c < NC * NR; c++) if (!b.know[c]) { const d = Math.hypot(c % NC - b.x, Math.floor(c / NC) - b.y); if (d < bd) { bd = d; best = c; } } }
    if (best >= 0) { b.tx = best % NC; b.ty = Math.floor(best / NC); }
  }
  function paso(dt) {
    const s = sim; s.t += dt;
    s.lt += dt;
    if (s.lt > 0.5) { s.lt = 0; s.links.forEach(l => { l[2] = R() < conn; }); }
    s.links.forEach(([i, j, up]) => {
      if (!up) return;
      const a = s.bots[i], b = s.bots[j];
      for (let c = 0; c < NC * NR; c++) { const k = a.know[c] | b.know[c]; a.know[c] = k; b.know[c] = k; }
      a.last = s.t; b.last = s.t;
    });
    s.bots.forEach((b, i) => {
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), v = SPD[i] * dt;
      if (d <= v) {
        b.x = b.tx; b.y = b.ty;
        const c = b.tx + b.ty * NC;
        if (!b.know[c]) { s.visits[c]++; b.know[c] = 1; }
        elegir(b);
      } else { b.x += dx / d * v; b.y += dy / d * v; }
    });
    const cov = s.visits.reduce((a, v) => a + (v > 0), 0) / (NC * NR);
    if (cov >= 1 && !s.done) { s.done = true; last[aware ? 'aware' : 'naive'] = s.t; }
    if (s.done) { s.hold += dt; if (s.hold > 3) nuevo(); }
  }
  function draw(t) {
    const s = sim;
    g.clearRect(0, 0, NC * CW, NR * CH);
    for (let c = 0; c < NC * NR; c++) {
      const x = (c % NC) * CW, y = Math.floor(c / NC) * CH, cl = city[c];
      if (cl.b) {
        g.fillStyle = rgba(C.ink, 0.07); g.strokeStyle = rgba(C.ink, 0.45); g.lineWidth = 1.2;
        g.beginPath(); g.rect(x + 8, y + 8, CW - 16, CH - 16); g.fill(); g.stroke();
        if (cl.dmg) { g.strokeStyle = C.a4; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 12, y + 12 + cl.rot * 10); g.lineTo(x + CW / 2, y + CH / 2); g.lineTo(x + CW / 2 + 6, y + CH / 2 + 5); g.lineTo(x + CW - 12, y + CH - 14); g.stroke(); }
      }
      const v = s.visits[c];
      if (v === 1) { g.fillStyle = rgba(C.a1, 0.18); g.fillRect(x + 1, y + 1, CW - 2, CH - 2); }
      if (v > 1) { g.fillStyle = rgba(C.a4, 0.28); g.fillRect(x + 1, y + 1, CW - 2, CH - 2); }
    }
    const P_ = b => [(b.x + 0.5) * CW, (b.y + 0.5) * CH];
    s.links.forEach(([i, j, up]) => {
      if (!up) return; const a = P_(s.bots[i]), b = P_(s.bots[j]);
      g.strokeStyle = rgba(C.a1, 0.6); g.lineWidth = 2; g.setLineDash([6, 6]); g.lineDashOffset = -t * 30;
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]);
    });
    s.bots.forEach((b, i) => {
      const [x, y] = P_(b);
      if (i === 0) { g.strokeStyle = C.a3; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 14, y + Math.sin(q) * 14); g.stroke(); g.beginPath(); g.arc(x + Math.cos(q) * 15, y + Math.sin(q) * 15, 6, 0, TAU); g.stroke(); } }
      else if (i === 1) { g.fillStyle = C.a2; g.beginPath(); g.roundRect(x - 14, y - 10, 28, 20, 5); g.fill(); g.fillStyle = C.ink; [-10, 6].forEach(dx => { g.fillRect(x + dx, y - 13, 6, 3); g.fillRect(x + dx, y + 10, 6, 3); }); }
      else agente(g, x, y, 9, C.a1, t, 0);
    });
    const cov = s.visits.reduce((a, v) => a + (v > 0), 0) / (NC * NR);
    const dup = s.visits.reduce((a, v) => a + Math.max(0, v - 1), 0);
    met.innerHTML = `${P.coverage}: <strong>${nf(cov * 100, lang)} %</strong> · ${P.dup}: <strong style="color:var(--a4)">${nf(dup, lang)}</strong> · ${nf(s.t, lang, 1)} s`;
    hist.textContent = [last.naive != null ? `${P.naive}: ${nf(last.naive, lang, 1)} s` : '', last.aware != null ? `${P.aware}: ${nf(last.aware, lang, 1)} s` : ''].filter(Boolean).join(' · ');
  }
  sl.oninput = () => { conn = sl.value / 100; sv.textContent = sl.value + ' %'; nuevo(); draw(0); };
  const setA = b => { aware = b; bN.setAttribute('aria-pressed', !b); bA.setAttribute('aria-pressed', b); nuevo(); draw(0); };
  bN.onclick = () => setA(false); bA.onclick = () => setA(true); bR.onclick = () => { nuevo(); draw(0); };
  draw(0);
  return {
    tick(t, dt) { paso(dt); draw(t); }, repaint() { draw(0); },
    tip(x, y) {
      const cx = Math.floor((x - MX) / CW), cy = Math.floor((y - MY) / CH);
      if (cx < 0 || cy < 0 || cx >= NC || cy >= NR) return null;
      const v = sim.visits[cx + cy * NC], cl = city[cx + cy * NC];
      return `<b>${v}</b> × · ` + (v > 1 ? `<span style='color:var(--a4)'>${P.dup}</span>` : v ? P.coverage : '—') + (cl.dmg ? ' · ⚠' : '');
    }
  };
}

// ---------------------------------------------------------------- RUTA 2027–2029
function ruta(el, { L }) {
  const P = L.p;
  const svg = svgFull(el);
  const xs = [170, 470, 780, 1090, 1420];
  const pts = xs.map((x, i) => [x, 470 + (i % 2 ? -25 : 25)]);
  const path = S('path', { d: curva(pts), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
  P.route.forEach((r, i) => {
    const [x, y] = pts[i], hito = !r[2];
    if (hito) S('rect', { x: x - 14, y: y - 14, width: 28, height: 28, transform: `rotate(45 ${x} ${y})`, fill: 'var(--a2)' }, svg);
    else S('circle', { cx: x, cy: y, r: 12, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 4 }, svg);
    S('circle', { cx: x, cy: y, r: 28, fill: 'transparent', 'data-card': 'r' + i, 'data-tip': `<span class='tt'>${r[1]}</span><b>${r[0]}</b>` + (r[2] ? ' · ' + r[2] : '') }, svg);
    abs(el, x - 120, y - 150, 240, `<div style="color:var(--a2);font-weight:700;font-size:calc(16px*var(--fs))">${r[0]}</div><div style="font-family:Amiri,Georgia,serif;font-weight:700;font-size:calc(26px*var(--fs));line-height:1.1">${r[1]}</div><div style="color:var(--muted);font-size:calc(15px*var(--fs))">${r[2]}</div>`, '', { textAlign: 'center', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' });
  });
  P.pubs.forEach((p, i) => {
    const x = 90 + i * 290, y = 560;
    S('path', { d: `M${x},${y} h34 l12,12 v46 h-46 z`, fill: 'var(--paper)', stroke: 'var(--a1)', 'stroke-width': 2 }, svg);
    [16, 26, 36, 46].forEach(dy => S('line', { x1: x + 8, x2: x + 36, y1: y + dy, y2: y + dy, stroke: 'var(--line)', 'stroke-width': 2 }, svg));
    const pg = abs(el, x, y - 2, 271, '', '', { height: '64px' }); pg.setAttribute('data-card', 'pub' + i); pg.setAttribute('data-tip', `<span class='tt'>${i + 1}. ${p[0]}</span>${p[1]}`);
    abs(el, x + 56, y - 2, 215, `<div style="font-weight:700;font-size:calc(16px*var(--fs));line-height:1.2">${i + 1}. ${p[0]}</div><div style="color:var(--muted);font-size:calc(14px*var(--fs))">${p[1]}</div>`);
  });
  abs(el, 80, 700, 860, P.lab, '', { fontSize: 'calc(18px * var(--fs))', color: 'var(--muted)' });
  const odsCol = ['#FD9D24', '#FD6925', '#A21942'];
  const odsTxt = { es: ['Reducir muertes y pérdidas por desastres', 'Infraestructura resiliente; investigación y capacidad tecnológica', 'Entornos de trabajo seguros'],
    en: ['Reduce deaths and losses from disasters', 'Resilient infrastructure; research and technological capability', 'Safe working environments'],
    de: ['Todesfälle und Schäden durch Katastrophen verringern', 'Widerstandsfähige Infrastruktur; Forschung und technologische Kapazität', 'Sichere Arbeitsumgebungen'],
    nl: ['Doden en verliezen door rampen verminderen', 'Veerkrachtige infrastructuur; onderzoek en technologische capaciteit', 'Veilige werkomgevingen'] }[L === undefined ? 'es' : (document.documentElement.lang || 'es')];
  P.ods.forEach((o, i) => abs(el, 1010 + i * 180, 690, 165, `<div style="font-weight:800;font-size:calc(20px*var(--fs))">${o[0]}</div><div style="font-size:calc(14px*var(--fs))">${o[1]}</div>`, '', { background: odsCol[i], color: '#fff', borderRadius: '12px', padding: '10px 12px', transition: 'transform .2s' }).setAttribute('data-tip', `<span class='tt'>${o[0]} · ${o[1]}</span>${odsTxt[i]}`));
  const labD = abs(el, 80, 700, 860, '', '', { height: '30px' }); labD.setAttribute('data-tip', P.lab); labD.setAttribute('data-card', 'lab');
  const L_ = path.getTotalLength();
  const ag = S('g', {}, svg);
  S('circle', { r: 11, fill: 'var(--a1)' }, ag);
  [-0.9, -0.3, 0.3, 0.9].forEach(a => S('line', { x1: 0, y1: 0, x2: Math.sin(a) * 19, y2: Math.cos(a) * 19, stroke: 'var(--a1)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, ag));
  function set(u) { const q = path.getPointAtLength(u * L_); ag.setAttribute('transform', `translate(${q.x},${q.y - 32})`); }
  set(0);
  return { tick(t) { set(ease((t % 12) / 12)); } };
}

export const PIEZAS = { cierre: portada, portada, sismo, robot, go2, campo, pregunta, metodo, prisma, territorio, sintesis, reporte, cuerpoequipo, teoria, brecha, hipotesis, objetivos, ciudad, ruta };
