'use strict';
{
/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const DAY = 864e5;
const KEY = 'mancuerna.v1';

/* ---------- catálogo de ejercicios con mancuernas ---------- */
const MUSCLES = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Pierna', 'Glúteo/Femoral', 'Pantorrilla', 'Core'];
const LIB = window.EXDB;
const GUIDE = Object.fromEntries(LIB.map(e => [e.id, e]));

const R = (ex, sets, rmin, rmax, rest = 90) => ({ ex, sets, rmin, rmax, rest });
const defaultRoutine = () => [
  { id: uid(), name: 'Torso A', items: [R('press_banca', 4, 6, 10, 120), R('remo_1', 4, 8, 12), R('press_hombro', 3, 8, 12), R('laterales', 3, 12, 15, 60), R('curl', 3, 10, 12, 60), R('ext_cabeza', 3, 10, 12, 60)] },
  { id: uid(), name: 'Pierna A', items: [R('goblet', 4, 8, 12, 120), R('rdl', 4, 8, 12, 120), R('bulgara', 3, 8, 12), R('hip_thrust', 3, 10, 15), R('talones', 3, 12, 20, 60)] },
  { id: uid(), name: 'Torso B', items: [R('press_incl', 4, 8, 12, 120), R('remo_2', 4, 8, 12), R('arnold', 3, 8, 12), R('aperturas', 3, 10, 15, 60), R('pajaros', 3, 12, 15, 60), R('curl_martillo', 3, 10, 12, 60), R('frances', 3, 10, 12, 60)] },
  { id: uid(), name: 'Pierna B', items: [R('pm', 4, 6, 10, 120), R('sumo', 3, 8, 12), R('zancada_cam', 3, 10, 12), R('stepup', 3, 8, 12), R('talones_1', 3, 12, 20, 60), R('russian', 3, 12, 20, 60)] }
];

/* ---------- objetivos, programa y generador (coach.js) ---------- */
const C = window.COACH, GOALS = C.GOALS, LEVELS = C.LEVELS, SPLITNAME = C.SPLITNAME;
const prog = () => C.program(S.program, S.goals.level);
function genRoutine(g, block) { return C.generate(g, block || prog().block); }

/* ---------- estado ---------- */
let S;
function normalize(x) {
  x = x && typeof x === 'object' ? x : {};
  x.settings = { unit: 'kg', rest: 90, inc: 2, sound: true, ...(x.settings || {}) };
  x.goals = { goal: 'hipertrofia', level: 'principiante', days: 4, min: 60, bench: true, maxDb: 0, bodyTarget: 0, strength: [], prios: [], ...(x.goals || {}) };
  if (!Array.isArray(x.goals.strength)) x.goals.strength = [];
  if (!Array.isArray(x.goals.prios)) x.goals.prios = [];
  x.settings = { rir: true, warm: true, ...x.settings };
  x.program = { start: C.weekStart(Date.now()), block: 1, weeks: 6, auto: false, gen: 1, ...(x.program || {}) };
  x.routine = Array.isArray(x.routine) ? x.routine : defaultRoutine();
  x.custom = Array.isArray(x.custom) ? x.custom : [];
  x.sessions = Array.isArray(x.sessions) ? x.sessions.sort((a, b) => a.start - b.start) : [];
  x.body = Array.isArray(x.body) ? x.body.sort((a, b) => a.t - b.t) : [];
  x.active = x.active || null;
  return x;
}
function load() { let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} S = normalize(raw); if (!raw) save(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este dispositivo'); } }

const allEx = () => [...LIB, ...S.custom];
const exName = id => allEx().find(e => e.id === id)?.name || 'Ejercicio';
const U = () => S.settings.unit;
const fmtW = w => String(Math.round(num(w) * 100) / 100);
const e1rm = (w, r) => r <= 1 ? w : w * (1 + r / 30);
const sessVol = s => s.entries.reduce((a, e) => a + e.sets.reduce((b, x) => b + x.w * x.r, 0), 0);
const sessSets = s => s.entries.reduce((a, e) => a + e.sets.length, 0);
const fmtDate = t => new Date(t).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtShort = t => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
const fmtDur = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
const fmtK = v => v >= 10000 ? (v / 1000).toFixed(v >= 100000 ? 0 : 1) + 'k' : v < 100 && v % 1 ? (Math.round(v * 10) / 10).toString() : Math.round(v).toLocaleString('es-MX');
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };

function lastFor(ex) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const e = S.sessions[i].entries.find(e => e.ex === ex);
    const sets = e ? e.sets.filter(s => s.type !== 'd') : [];
    if (sets.length) return { date: S.sessions[i].start, sets };
  }
  return null;
}
function bestE1(ex) {
  let b = null;
  for (const s of S.sessions) for (const e of s.entries) if (e.ex === ex) for (const x of e.sets) { const v = e1rm(x.w, x.r); if (b === null || v > b) b = v; }
  return b;
}
const roundW = w => { const inc = S.settings.inc >= 2 ? 1 : S.settings.inc; return Math.max(0, Math.round(w / inc) * inc); };
/* Recomendación para la siguiente sesión (doble progresión + RIR + salto de peso) */
function suggest(prev, t) {
  if (!prev) return null;
  const top = Math.max(...prev.sets.map(s => s.w));
  if (t.deload) return { w: roundW(top * .75), up: false, txt: `Descarga: ~${fmtW(roundW(top * .75))} ${U()} y menos series` };
  const topSets = prev.sets.filter(s => s.w === top);
  const inc = S.settings.inc, big = top > 0 && inc / top > .12;
  const need = big ? t.rmax + 2 : t.rmax;
  const rirs = topSets.map(s => s.rir).filter(v => v !== undefined && v !== null && v !== '');
  const easy = rirs.length && rirs.every(v => +v >= (t.rir ?? 2) + 2);
  const hit = topSets.length >= Math.min(t.sets, prev.sets.length) && topSets.every(s => s.r >= need || (easy && s.r >= t.rmax - 1));
  if (hit && top > 0) {
    const w = top + inc, mx = S.goals.maxDb;
    if (mx && w > mx) return { w: top, up: false, txt: 'Mancuerna máxima: baja en 3 s o suma 1 serie' };
    return { w, up: true, txt: `Sube a ${fmtW(w)} ${U()}` };
  }
  if (big && topSets.every(s => s.r >= t.rmax)) return { w: top, up: false, txt: `Busca ${need} reps antes de subir (el salto es grande)` };
  return { w: top, up: false, txt: `Mantén ${fmtW(top)} ${U()}, busca más reps` };
}
/* Valores sugeridos para una serie (placeholder) */
function ph(e, j) {
  const s = e.sets[j];
  if (s.pw !== undefined) return { w: String(s.pw), r: String(s.pr) };
  const work = e.sets.filter(x => !x.type || x.type === 'n' || x.type === 'f');
  const k = work.indexOf(s), before = e.sets.slice(0, j).filter(x => x.done && (!x.type || x.type === 'n' || x.type === 'f'));
  const lastDone = before[before.length - 1];
  let w = '', r = String(e.t.rmin);
  if (e.prev) {
    const sg = suggest(e.prev, e.t), ps = e.prev.sets[k] || e.prev.sets[e.prev.sets.length - 1];
    w = sg.up || e.t.deload ? fmtW(sg.w) : fmtW(ps.w);
    r = sg.up || e.t.deload ? String(e.t.rmin) : String(Math.min(e.t.rmax, ps.r + 1));
  }
  if (lastDone && lastDone.w !== '') {
    w = lastDone.w;
    const rir = lastDone.rir;
    if (rir !== undefined && rir !== '' && +rir >= (e.t.rir ?? 2) + 2 && num(lastDone.r) >= e.t.rmax) w = fmtW(num(lastDone.w) + S.settings.inc);
    else if (rir !== undefined && rir !== '' && +rir === 0 && num(lastDone.r) < e.t.rmin) w = fmtW(Math.max(0, num(lastDone.w) - S.settings.inc));
  }
  return { w, r };
}
function streak() {
  const weeks = new Set(S.sessions.map(s => weekStart(s.start)));
  let w = weekStart(Date.now());
  if (!weeks.has(w)) w = weekStart(w - 3 * DAY);
  let n = 0;
  while (weeks.has(w)) { n++; w = weekStart(w - 3 * DAY); }
  return n;
}

/* ---------- UI genérica ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function openModal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="ov"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = $('.ov', m);
  ov.addEventListener('click', ev => { if (ev.target === ov || ev.target.closest('[data-close]')) closeModal(); });
  return $('.sheet', m);
}
function closeModal() { $('#modal').innerHTML = ''; }
function ask(msg, ok = 'Sí', danger = false) {
  return new Promise(res => {
    const box = openModal(`<p style="font-size:17px;margin:4px 0 16px">${esc(msg)}</p><div class="row" style="flex-wrap:nowrap"><button class="btn" style="flex:1" data-close>Cancelar</button><button class="btn ${danger ? 'danger' : 'pri'}" style="flex:1" id="aok">${esc(ok)}</button></div>`);
    let done = false;
    $('#aok', box).addEventListener('click', () => { done = true; closeModal(); res(true); });
    const obs = new MutationObserver(() => { if (!$('#modal').children.length) { obs.disconnect(); if (!done) res(false); } });
    obs.observe($('#modal'), { childList: true });
  });
}

function picker(cb) {
  let m = 'Todos', q = '';
  const box = openModal(`<div class="mhead"><h2>Elegir ejercicio</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
    <input id="pq" type="search" placeholder="Buscar…" autocomplete="off">
    <div class="chips" id="pm">${['Todos', ...MUSCLES].map(x => `<button class="chip${x === m ? ' on' : ''}" data-m="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div id="pl"></div>
    <details class="newex"><summary>+ Crear ejercicio propio</summary>
      <input id="nn" placeholder="Nombre del ejercicio">
      <select id="nm" aria-label="Grupo muscular">${MUSCLES.map(x => `<option>${esc(x)}</option>`).join('')}</select>
      <button class="btn pri" id="nb">Crear y añadir</button></details>`);
  const list = () => {
    const items = allEx().filter(e => (m === 'Todos' || e.m === m) && norm(e.name).includes(norm(q)));
    $('#pl', box).innerHTML = items.map(e => `<div class="prow"><button class="pitem" data-id="${esc(e.id)}"><span>${esc(e.name)}${!S.goals.bench && e.b ? ' <small class="warn">· usa banca</small>' : ''}</span><small>${esc(e.m)}</small></button>${GUIDE[e.id] ? `<button class="icon info" data-g="${esc(e.id)}" aria-label="Cómo se hace ${esc(e.name)}">?</button>` : ''}</div>`).join('') || '<p class="mute">Sin resultados. Créalo abajo.</p>';
  };
  list();
  box.addEventListener('click', ev => {
    const c = ev.target.closest('[data-m]');
    if (c) { m = c.dataset.m; $$('#pm .chip', box).forEach(b => b.classList.toggle('on', b === c)); list(); return; }
    const gi = ev.target.closest('[data-g]');
    if (gi) { showGuide(gi.dataset.g, () => picker(cb)); return; }
    const it = ev.target.closest('.pitem');
    if (it) { closeModal(); cb(it.dataset.id); return; }
    if (ev.target.id === 'nb') {
      const n = $('#nn', box).value.trim();
      if (!n) { toast('Escribe un nombre'); return; }
      const e = { id: 'c_' + uid(), name: n, m: $('#nm', box).value };
      S.custom.push(e); save(); closeModal(); cb(e.id);
    }
  });
  $('#pq', box).addEventListener('input', e => { q = e.target.value; list(); });
}

/* ---------- guías de ejercicio ---------- */
const MUSNAME = { pecho: 'Pecho', hombro: 'Hombro', biceps: 'Bíceps', triceps: 'Tríceps', antebrazo: 'Antebrazo', core: 'Abdomen y core', espalda: 'Espalda', trapecio: 'Trapecio', gluteo: 'Glúteo', cuad: 'Cuádriceps', aductor: 'Aductores', femoral: 'Femoral', pantorrilla: 'Pantorrilla' };
function bodyMapRec(rec) { return bodyMap([], [], k => rec[k] === undefined ? 'mb' : rec[k] < .4 ? 'r0' : rec[k] < .8 ? 'r1' : 'r2'); }
function bodyMap(p = [], s = [], fn) {
  const cls = fn || (k => p.includes(k) ? 'mp' : s.includes(k) ? 'ms' : 'mb');
  const E = (k, x, y, rx, ry) => `<ellipse class="${cls(k)}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const both = (k, cx, dx, y, rx, ry) => E(k, cx - dx, y, rx, ry) + E(k, cx + dx, y, rx, ry);
  const base = cx => `<circle class="mh" cx="${cx}" cy="20" r="11"/><rect class="mh" x="${cx - 4}" y="29" width="8" height="8"/>` +
    both('x', cx, 33, 104, 4, 5).replace(/class="mb"/g, 'class="mh"') + both('x', cx, 10, 157, 5, 5).replace(/class="mb"/g, 'class="mh"') + both('x', cx, 11, 200, 7, 3.5).replace(/class="mb"/g, 'class="mh"');
  const F = 62, B = 178;
  const front = base(F) + both('hombro', F, 23, 46, 8.5, 8) + both('pecho', F, 10, 52, 10, 8.5) +
    `<rect class="${cls('core')}" x="${F - 10}" y="62" width="20" height="34" rx="6"/>` + both('core', F, 16, 79, 3.5, 13) +
    both('biceps', F, 28, 68, 5.5, 11) + both('antebrazo', F, 31, 90, 4.5, 11) +
    `<path class="mh" d="M${F - 19} 96 L${F + 19} 96 L${F + 15} 112 L${F - 15} 112 Z"/>` +
    both('cuad', F, 11, 134, 8.5, 22) + both('aductor', F, 3.5, 124, 3, 12) + both('x', F, 10, 180, 5.5, 16).replace(/class="mb"/g, 'class="mh"');
  const back = base(B) + `<path class="${cls('trapecio')}" d="M${B - 18} 38 Q${B} 31 ${B + 18} 38 L${B + 7} 62 L${B - 7} 62 Z"/>` + both('hombro', B, 23, 46, 8.5, 8) +
    `<path class="${cls('espalda')}" d="M${B - 18} 47 L${B - 4} 63 L${B - 6} 94 L${B - 17} 82 Z M${B + 18} 47 L${B + 4} 63 L${B + 6} 94 L${B + 17} 82 Z"/>` +
    `<rect class="${cls('espalda')}" x="${B - 4}" y="64" width="8" height="30" rx="3"/>` +
    both('triceps', B, 28, 68, 5.5, 11) + both('antebrazo', B, 31, 90, 4.5, 11) + both('gluteo', B, 9, 106, 10, 10) +
    both('femoral', B, 10, 136, 8.5, 20) + both('pantorrilla', B, 10, 180, 6.5, 15);
  return `<svg viewBox="0 0 240 214" class="bmap" role="img" aria-label="Músculos trabajados">${front}${back}<text x="${F}" y="212" text-anchor="middle" class="tick">Frente</text><text x="${B}" y="212" text-anchor="middle" class="tick">Espalda</text></svg>`;
}
function showGuide(id, back) {
  const g = GUIDE[id], cu = S.custom.find(e => e.id === id);
  if (!g) { openModal(`<div class="mhead"><h2>${esc(cu?.name || 'Ejercicio')}</h2><button class="icon" data-close aria-label="Cerrar">×</button></div><p class="mute">Es un ejercicio que creaste tú, así que no tiene guía. Grupo: ${esc(cu?.m || '')}.</p>`); return; }
  const box = openModal(`<div class="mhead">${back ? '<button class="link" id="gback">← Volver</button>' : '<span></span>'}<button class="icon" data-close aria-label="Cerrar">×</button></div>
    <h2 class="gtitle">${esc(g.name)}</h2>
    <p class="gmus">${g.mus.map(k => `<span class="mchip p">${esc(MUSNAME[k])}</span>`).join('')}${g.sec.map(k => `<span class="mchip">${esc(MUSNAME[k])}</span>`).join('')}</p>
    <figure class="anim"><svg id="gan" role="img" aria-label="Animación de ${esc(g.name)}"></svg><figcaption>${esc(g.an.cap || '')}${g.an.sym ? '' : ' · sube rápido, baja lento'}</figcaption></figure>
    ${g.b ? `<p class="note">Necesita banca.${g.sub ? ` Sin banca usa <button class="link inl" data-sub="${esc(g.sub)}">${esc(GUIDE[g.sub].name)}</button>.` : ''}</p>` : ''}
    <h3>Cómo se hace</h3><ol class="gsteps">${g.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <h3>Claves</h3><ul class="gl ok">${g.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Errores comunes</h3><ul class="gl bad">${g.errs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Músculos</h3>${bodyMap(g.mus, g.sec)}<p class="legend"><span><i></i>Principal</span><span><i class="s"></i>Secundario</span></p>`);
  window.ANIM.mount($('#gan', box), g.an);
  box.addEventListener('click', ev => {
    if (ev.target.id === 'gback') back();
    const sb = ev.target.closest('[data-sub]'); if (sb) showGuide(sb.dataset.sub, () => showGuide(id, back));
  });
}
function showLibrary() {
  const box = openModal(`<div class="mhead"><h2>Guía de ejercicios</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
    <p class="mute">Toca un ejercicio para ver la animación, los pasos y los músculos que trabaja.</p>
    ${MUSCLES.map(m => `<h3>${esc(m)}</h3>${LIB.filter(e => e.m === m).map(e => `<button class="pitem" data-g="${esc(e.id)}"><span>${esc(e.name)}</span><small>${e.b ? 'banca' : ''}</small></button>`).join('')}`).join('')}`);
  box.addEventListener('click', ev => { const b = ev.target.closest('[data-g]'); if (b) showGuide(b.dataset.g, showLibrary); });
}
function showBasics() {
  openModal(`<div class="mhead"><h2>Lo básico en 1 minuto</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
    ${window.BASICS.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')}
    <button class="btn pri wide" data-close>Entendido</button>`);
}
function welcome() {
  const box = openModal(`<h2 class="gtitle">Bienvenido a Mancuerna</h2>
    <p>Tu rutina con mancuernas, explicada paso a paso.</p>
    <ol class="gsteps"><li><b>Define tus objetivos</b> (meta, nivel, días y equipo) y la app arma tu rutina.</li><li><b>Toca «Cómo se hace»</b> en cualquier ejercicio para ver la animación y la técnica.</li><li><b>Registra tus series</b>: la app te dice cuándo subir de peso.</li></ol>
    <div class="stack-btns"><button class="btn pri" id="wg">Definir mis objetivos</button><button class="btn" id="wb">Ver lo básico</button><button class="link" data-close>Empezar con la rutina sugerida</button></div>`);
  S.seen = 1; save();
  box.addEventListener('click', ev => {
    if (ev.target.id === 'wg') { closeModal(); tab = 'settings'; render(); setTimeout(() => $('#goals')?.scrollIntoView({ behavior: 'smooth' }), 50); }
    if (ev.target.id === 'wb') showBasics();
  });
}

/* ---------- gráficas ---------- */
const draws = new Map();
const ro = new ResizeObserver(es => { for (const e of es) draws.get(e.target)?.(); });
function chart(fig, fn) {
  const svg = fig.querySelector('svg');
  const d = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = fn(W, H); };
  draws.set(svg, d); ro.observe(svg); d();
}
function niceTicks(a, b, n) {
  const raw = (b - a) / n, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  const out = []; for (let t = Math.ceil(a / step) * step; t <= b + 1e-9; t += step) out.push(+t.toFixed(6));
  return out;
}
function lineSVG(W, H, series) {
  const all = series.flatMap(s => s.pts);
  if (all.length < 2) return `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="empty">Necesitas al menos 2 registros</text>`;
  const L = 42, Rr = 14, T = 14, B = 26;
  let x0 = Math.min(...all.map(p => p.x)), x1 = Math.max(...all.map(p => p.x));
  if (x0 === x1) { x0 -= DAY; x1 += DAY; }
  let y0 = Math.min(...all.map(p => p.y)), y1 = Math.max(...all.map(p => p.y));
  const pad = (y1 - y0) * 0.15 || Math.max(1, y1 * 0.1); y0 = Math.max(0, y0 - pad); y1 += pad;
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - Rr), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  let g = '';
  niceTicks(y0, y1, 4).forEach(t => { g += `<line x1="${L}" x2="${W - Rr}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end" class="tick">${fmtK(t)}</text>`; });
  g += `<text x="${L}" y="${H - 6}" class="tick">${esc(fmtShort(x0))}</text><text x="${W - Rr}" y="${H - 6}" text-anchor="end" class="tick">${esc(fmtShort(x1))}</text>`;
  for (const s of series) {
    if (!s.pts.length) continue;
    g += `<path d="${s.pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('')}" class="ln ${s.cls}"/>`;
    g += s.pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5" class="dot ${s.cls}"/>`).join('');
  }
  return g;
}
function barSVG(W, H, bars) {
  const T = 20, B = 24, L = 4, n = bars.length, max = Math.max(...bars.map(b => b.v), 1), bw = (W - 2 * L) / n;
  let g = '';
  bars.forEach((b, i) => {
    const h = b.v / max * (H - T - B), w = bw * 0.68, x = L + i * bw + (bw - w) / 2, y = H - B - h, last = i === n - 1;
    g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h, b.v ? 2 : 0).toFixed(1)}" rx="3" class="bar${last ? ' cur' : ''}"/>`;
    if (b.v && (W >= 520 || last)) g += `<text x="${x + w / 2}" y="${y - 5}" text-anchor="middle" class="val">${fmtK(b.v)}</text>`;
    if (W >= 420 || (n - 1 - i) % 2 === 0) g += `<text x="${x + w / 2}" y="${H - 7}" text-anchor="middle" class="tick">${esc(b.label)}</text>`;
  });
  return g;
}

/* ---------- vistas ---------- */
let tab = 'train', progEx = null;

function dayMuscles(d) { const c = {}; d.items.forEach(it => (GUIDE[it.ex]?.mus || []).forEach(m => { c[m] = (c[m] || 0) + it.sets; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => MUSNAME[x[0]]); }
function viewTrain() {
  if (S.active) return viewActive();
  const ss = S.sessions, last = ss[ss.length - 1], P = prog(), st = C.stats(S), lv = st.lvl;
  let ni = 0;
  if (last) { const i = S.routine.findIndex(d => d.id === last.day); ni = i < 0 ? 0 : (i + 1) % Math.max(1, S.routine.length); }
  const thisWeek = ss.filter(s => s.start >= weekStart(Date.now())).length;
  const rec = C.recovery(ss), fresh = Object.entries(rec).filter(([m]) => MUSNAME[m]).sort((a, b) => b[1] - a[1]);
  const tired = fresh.filter(x => x[1] < .6).map(x => MUSNAME[x[0]]);
  const newBlock = S.program.auto && P.block > (S.program.gen || 1);
  return `<section class="hero">
    <p class="date">${esc(new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
    <h1>${S.routine.length ? `Hoy toca <span>${esc(S.routine[ni].name)}</span>` : 'Crea tu rutina'}</h1>
    <button class="lvl" data-tab="progress"><span class="lvn">${lv.n}</span><span class="lvt"><b>${esc(lv.title)}</b><span class="track"><i style="width:${Math.round(lv.pct * 100)}%"></i></span></span><small>${lv.into}/${lv.span} XP</small></button>
    <div class="stats"><div class="${thisWeek >= S.goals.days ? 'goalok' : ''}"><b>${thisWeek}<span class="of">/${S.goals.days}</span></b><small>${thisWeek >= S.goals.days ? 'meta semanal cumplida' : 'entrenos esta semana'}</small></div><div><b>${streak()}</b><small>semanas seguidas</small></div><div><b>${st.prs}</b><small>récords</small></div></div>
  </section>
  ${newBlock ? `<article class="card banner"><h2>Empieza el bloque ${P.block}</h2><p>Terminaste un bloque completo. Renueva los ejercicios para darle un estímulo nuevo al cuerpo (se mantienen tus objetivos).</p><button class="btn pri" data-act="renew">Renovar ejercicios</button> <button class="link" data-act="renew-no">Mantener los actuales</button></article>` : ''}
  <article class="card prog${P.deload ? ' dl' : ''}">
    <div class="row"><h2>Bloque ${P.block} · semana ${P.week} de ${P.weeks}</h2><button class="link" data-act="prog-help">¿Qué es?</button></div>
    <div class="weeks">${Array.from({ length: P.weeks }, (_, k) => `<span class="${k + 1 < P.week ? 'past' : k + 1 === P.week ? 'now' : ''}${k + 1 === P.weeks ? ' dlw' : ''}">${k + 1 === P.weeks ? 'D' : k + 1}</span>`).join('')}</div>
    <p class="sm">${P.deload ? '<b>Semana de descarga:</b> mitad de series y ~75% del peso. Tu cuerpo se recupera y vuelves más fuerte al siguiente bloque.' : `<b>Esta semana:</b> termina cada serie dejando unas <b>${P.rir} reps en reserva</b> (RIR ${P.rir}). ${P.rir <= 1 ? 'Toca apretar: son las semanas más duras del bloque.' : 'Aún vas construyendo; el esfuerzo sube cada semana.'}`}</p>
  </article>
  ${S.routine.map((d, i) => `<article class="card day${i === ni ? ' next' : ''}">
    <div class="row"><h2>${esc(d.name)}</h2>${i === ni ? '<span class="tag">Siguiente</span>' : ''}</div>
    <p class="chips">${dayMuscles(d).map(m => `<span class="mchip">${esc(m)}</span>`).join('')}</p>
    <p class="mute sm">${d.items.map(it => esc(exName(it.ex))).join(' · ') || 'Sin ejercicios'}</p>
    <div class="row"><small class="mute">${d.items.length} ejercicios · ${d.items.reduce((a, it) => a + it.sets, 0)} series · ≈${C.estimate(d.items)} min</small>
    <button class="btn${i === ni ? ' pri' : ''}" data-act="start" data-day="${esc(d.id)}" ${d.items.length ? '' : 'disabled'}>Empezar</button></div>
  </article>`).join('')}
  <article class="card rec"><div class="row"><h2>Recuperación muscular</h2><button class="btn" data-act="quick">⚡ Entreno rápido</button></div>
    <div class="recwrap">${bodyMapRec(rec)}<div><p class="sm">${tired.length ? `Aún recuperando: <b>${esc(tired.join(', '))}</b>.` : 'Todos tus músculos están listos para entrenar.'}</p><p class="legend"><span><i class="r0"></i>Cansado</span><span><i class="r1"></i>Medio</span><span><i class="r2"></i>Listo</span></p><p class="mute sm">Se calcula con tus series de las últimas 72 horas.</p></div></div>
  </article>
  <p class="hint center-t">${esc(GOALS[S.goals.goal].name)} · ${esc(LEVELS[S.goals.level].name)} · <button class="link inl" data-act="basics">Lo básico en 1 minuto</button></p>
  <button class="btn ghost wide" data-act="start-free">Entreno libre (sin rutina)</button>`;
}
function viewActive() {
  const a = S.active, P = prog();
  const total = a.entries.reduce((n, e) => n + e.sets.filter(x => x.type !== 'w').length, 0), done = a.entries.reduce((n, e) => n + e.sets.filter(x => x.done && x.type !== 'w').length, 0);
  let letter = 64;
  const cards = a.entries.map((e, i) => {
    const [g0, g1] = groupOf(a.entries, i);
    if (g0 === i && g1 > g0) letter++;
    return entryCard(e, i, g1 > g0 ? { L: String.fromCharCode(letter), first: i === g0, last: i === g1 } : null);
  }).join('');
  return `<section class="sess-head"><div><p class="mute">${P.deload ? 'Semana de descarga' : `Bloque ${P.block} · semana ${P.week}`}</p><h1>${esc(a.dayName)}</h1></div><div class="clock" id="elapsed">${mmss((Date.now() - a.start) / 1000)}</div></section>
  <div class="sbar"><div class="track"><i style="width:${total ? Math.round(done / total * 100) : 0}%"></i></div><small>${done} de ${total} series</small></div>
  ${S.goals.level === 'principiante' ? '<p class="tipbar">Termina cada serie sintiendo que podías hacer 1–2 reps más. <button class="link inl" data-act="basics">¿Qué significa todo esto?</button></p>' : ''}
  ${cards || '<p class="mute">Añade tu primer ejercicio.</p>'}
  <button class="btn ghost wide" data-act="ex-add">+ Añadir ejercicio</button>
  <div class="row end-row"><button class="btn danger" data-act="cancel">Descartar</button><button class="btn pri big" data-act="finish">Terminar entreno</button></div>`;
}
const TYPES = { n: '', w: 'C', d: 'D', f: 'F' }, TYPENAME = { w: 'Calentamiento', d: 'Drop set', f: 'Al fallo' };
function entryCard(e, i, grp) {
  const t = e.t, sg = suggest(e.prev, t), work = e.sets.filter(s => s.type !== 'w'), done = work.filter(s => s.done).length;
  const rirOn = S.settings.rir;
  let n = 0;
  return `<article class="card ex${done && done === work.length ? ' complete' : ''}${grp ? ' ss' + (grp.first ? ' ssf' : '') + (grp.last ? ' ssl' : '') : ''}">
    ${grp ? `<span class="sstag">Superserie ${grp.L}${grp.first ? ' · sin descanso al siguiente' : ' · descansa al terminar'}</span>` : ''}
    <div class="row" style="flex-wrap:nowrap"><h2>${esc(exName(e.ex))}</h2><button class="icon" data-act="ex-del" data-e="${i}" aria-label="Quitar ejercicio">×</button></div>
    <div class="exbtns"><button class="howto" data-act="guide" data-id="${esc(e.ex)}">${GUIDE[e.ex] ? '<span class="play" aria-hidden="true"></span>Cómo se hace' : 'Ejercicio propio'}</button>${GUIDE[e.ex] ? `<button class="howto" data-act="swap" data-e="${i}">⇄ Cambiar</button>` : ''}</div>
    <p class="meta"><span>${t.sets} × ${t.rmin}–${t.rmax}</span><span>RIR ${t.rir ?? 2}</span><span>Descanso ${mmss(t.rest)}</span>${sg ? `<span class="sug${sg.up ? ' up' : ''}">${esc(sg.txt)}</span>` : ''}</p>
    <p class="prev">${e.prev ? `Última vez (${esc(fmtShort(e.prev.date))}): ${e.prev.sets.map(s => `${fmtW(s.w)}×${s.r}${s.rir !== undefined ? ` @${s.rir}` : ''}`).join(', ')}` : 'Primera vez: elige un peso con el que llegues al rango de reps con 1–2 de reserva.'}</p>
    <table class="sets${rirOn ? ' wr' : ''}"><thead><tr><th>Serie</th><th>${esc(U())}</th><th>Reps</th>${rirOn ? '<th title="Repeticiones en reserva">RIR</th>' : ''}<th></th></tr></thead><tbody>
    ${e.sets.map((s, j) => { const p = ph(e, j); const ty = s.type || 'n'; const lab = ty === 'n' || ty === 'f' ? String(++n) : TYPES[ty]; return `<tr class="${s.done ? 'done' : ''} t${ty}"><td><button class="stype" data-act="set-type" data-e="${i}" data-s="${j}" aria-label="Tipo de serie: ${TYPENAME[ty] || 'normal'}">${ty === 'f' ? n + '<sup>F</sup>' : lab}</button></td>
      <td><input inputmode="decimal" data-in="w" data-e="${i}" data-s="${j}" value="${esc(s.w)}" placeholder="${esc(p.w)}" aria-label="Peso serie ${j + 1}"></td>
      <td><input inputmode="numeric" data-in="r" data-e="${i}" data-s="${j}" value="${esc(s.r)}" placeholder="${esc(p.r)}" aria-label="Reps serie ${j + 1}"></td>
      ${rirOn ? `<td><select class="rir" data-in="rir" data-e="${i}" data-s="${j}" aria-label="RIR serie ${j + 1}"${ty === 'w' ? ' disabled' : ''}>${['', 0, 1, 2, 3, 4].map(v => `<option value="${v}"${String(s.rir ?? '') === String(v) ? ' selected' : ''}>${v === '' ? '–' : v === 4 ? '4+' : v}</option>`).join('')}</select></td>` : ''}
      <td><button class="check" data-act="set-done" data-e="${i}" data-s="${j}" aria-pressed="${s.done}" aria-label="Marcar serie ${j + 1}">✓</button></td></tr>`; }).join('')}
    </tbody></table>
    <div class="row"><button class="link" data-act="set-del" data-e="${i}" ${work.length > 1 ? '' : 'disabled'}>− Serie</button><small class="mute">Toca el número para marcar calentamiento, drop o fallo</small><button class="link" data-act="set-add" data-e="${i}">+ Serie</button></div>
  </article>`;
}

function stepper(lbl, di, ii, k, v, time) {
  const b = (dv, s) => `<button data-act="it-step" data-d="${di}" data-i="${ii}" data-k="${k}" data-v="${dv}" aria-label="${dv > 0 ? 'Más' : 'Menos'} ${lbl}">${s}</button>`;
  return `<div class="stp"><small>${lbl}</small><div>${b(-1, '−')}<output>${time ? mmss(v) : v}</output>${b(1, '+')}</div></div>`;
}
function viewRoutine() {
  return `<section class="hero"><h1>Rutina</h1><p class="mute">Días, ejercicios, series, rango de reps y descanso. Los cambios aplican desde el siguiente entreno.</p>
    <div class="btns"><button class="btn" data-act="library"><span class="play" aria-hidden="true"></span>Guía de ejercicios</button><button class="btn" data-act="to-goals">Crear rutina según mis objetivos</button></div></section>
  ${S.routine.map((d, di) => `<article class="card">
    <div class="row" style="flex-wrap:nowrap"><input class="dname" data-in="dayname" data-d="${di}" value="${esc(d.name)}" aria-label="Nombre del día">
    <div class="ib"><button class="icon" data-act="day-up" data-d="${di}" ${di ? '' : 'disabled'} aria-label="Subir día">↑</button><button class="icon" data-act="day-del" data-d="${di}" aria-label="Eliminar día">×</button></div></div>
    <p class="mute sm">≈${C.estimate(d.items)} min · ${d.items.reduce((a, it) => a + it.sets, 0)} series · ${esc(dayMuscles(d).join(', '))}</p>
    <ul class="items">${d.items.map((it, ii) => `<li class="${it.link || d.items[ii - 1]?.link ? 'linked' : ''}">
      <div class="row" style="flex-wrap:nowrap"><button class="exname" data-act="guide" data-id="${esc(it.ex)}">${esc(exName(it.ex))}${!S.goals.bench && GUIDE[it.ex]?.b ? ' <small class="warn">usa banca</small>' : ''}</button><div class="ib"><button class="icon" data-act="it-up" data-d="${di}" data-i="${ii}" ${ii ? '' : 'disabled'} aria-label="Subir">↑</button><button class="icon" data-act="it-del" data-d="${di}" data-i="${ii}" aria-label="Quitar">×</button></div></div>
      <div class="steps">${stepper('Series', di, ii, 'sets', it.sets)}${stepper('Reps mín', di, ii, 'rmin', it.rmin)}${stepper('Reps máx', di, ii, 'rmax', it.rmax)}${stepper('Descanso', di, ii, 'rest', it.rest, true)}</div>
      <div class="itopts">${ii < d.items.length - 1 ? `<button class="chipbtn" data-act="it-link" data-d="${di}" data-i="${ii}" aria-pressed="${!!it.link}">Superserie con el siguiente</button>` : ''}<button class="chipbtn" data-act="it-drop" data-d="${di}" data-i="${ii}" aria-pressed="${!!it.drop}">Drop set al final</button>${GUIDE[it.ex] ? `<button class="chipbtn" data-act="it-swap" data-d="${di}" data-i="${ii}">⇄ Cambiar</button>` : ''}</div>
    </li>`).join('')}</ul>
    <button class="btn ghost wide" data-act="day-addex" data-d="${di}">+ Ejercicio</button>
  </article>`).join('')}
  <button class="btn wide" data-act="day-add">+ Añadir día</button>
  <button class="link center" data-act="routine-reset">Restablecer la rutina sugerida</button>`;
}

function weeklyBars(n) {
  const out = []; let w = weekStart(Date.now());
  for (let i = 0; i < n; i++) { out.unshift({ t: w, label: fmtShort(w), v: 0 }); w = weekStart(w - 3 * DAY); }
  for (const s of S.sessions) { const b = out.find(x => x.t === weekStart(s.start)); if (b) b.v += sessVol(s); }
  return out;
}
function exSeries(ex) {
  const rows = [];
  for (const s of S.sessions) {
    const e = s.entries.find(e => e.ex === ex); if (!e || !e.sets.length) continue;
    rows.push({ t: s.start, sets: e.sets, top: Math.max(...e.sets.map(x => x.w)), e1: Math.max(...e.sets.map(x => e1rm(x.w, x.r))), vol: e.sets.reduce((a, x) => a + x.w * x.r, 0) });
  }
  return rows;
}
function viewProgress() {
  const ss = S.sessions;
  const head = `<section class="hero"><h1>Progreso</h1></section>` + levelCard() + goalsCard() + musclesCard();
  const body = bodyCard();
  if (!ss.length) return head + `<article class="card"><p>Aún no hay entrenos guardados. Termina tu primer entreno y aquí verás volumen semanal, récords y la evolución de cada ejercicio.</p></article>` + body;
  const wb = weeklyBars(2), cur = wb[1].v, prev = wb[0].v;
  const ch = prev ? Math.round((cur - prev) / prev * 100) : null;
  const month = ss.filter(s => new Date(s.start).getMonth() === new Date().getMonth() && new Date(s.start).getFullYear() === new Date().getFullYear()).length;
  const used = [...new Set(ss.slice().reverse().flatMap(s => s.entries.map(e => e.ex)))];
  if (!used.includes(progEx)) progEx = used[0];
  const rows = exSeries(progEx);
  const bw = Math.max(...rows.map(r => r.top)), be = Math.max(...rows.map(r => r.e1));
  return head + `<div class="tiles">
      <div><b>${ss.length}</b><small>entrenos en total</small></div>
      <div><b>${month}</b><small>este mes</small></div>
      <div><b>${fmtK(cur)}</b><small>volumen esta semana</small>${ch === null ? '' : `<em class="${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch)}% vs semana pasada</em>`}</div>
    </div>
    <article class="card"><h2>Volumen semanal</h2><p class="mute" style="font-size:14px">Suma de peso × reps de todas las series (${esc(U())} por mancuerna).</p><div class="fig" id="fvol"><svg role="img" aria-label="Volumen por semana"></svg></div></article>
    <article class="card"><h2>Por ejercicio</h2>
      <select id="pex" aria-label="Ejercicio" style="margin:8px 0">${used.map(id => `<option value="${esc(id)}"${id === progEx ? ' selected' : ''}>${esc(exName(id))}</option>`).join('')}</select>
      <div class="tiles"><div><b>${fmtW(bw)}</b><small>mejor peso (${esc(U())})</small></div><div><b>${fmtW(Math.round(be * 10) / 10)}</b><small>1RM estimado</small></div><div><b>${rows.length}</b><small>sesiones</small></div></div>
      <div class="fig" id="fex"><svg role="img" aria-label="Evolución del ejercicio"></svg></div>
      <p class="legend"><span><i></i>1RM estimado (Epley)</span><span><i class="b"></i>Peso más alto</span></p>
      <table class="hist"><thead><tr><th>Fecha</th><th>Series</th><th class="n">1RM est.</th></tr></thead><tbody>
      ${rows.slice(-8).reverse().map(r => `<tr><td>${esc(fmtShort(r.t))}</td><td>${r.sets.map(x => `${fmtW(x.w)}×${x.r}`).join(', ')}</td><td class="n">${fmtW(Math.round(r.e1 * 10) / 10)}</td></tr>`).join('')}
      </tbody></table>
    </article>` + body;
}
function bodyCard() {
  const b = S.body;
  return `<article class="card"><h2>Peso corporal</h2>
    <form id="bform" class="inline"><input id="bw" inputmode="decimal" placeholder="Peso de hoy (${esc(U())})" aria-label="Peso corporal"><button class="btn pri">Guardar</button></form>
    ${b.length ? `<div class="fig sm" id="fbody"><svg role="img" aria-label="Peso corporal"></svg></div>
    <ul class="blist">${b.slice(-5).reverse().map(x => `<li><span>${esc(fmtDate(x.t))}</span><span><b>${fmtW(x.w)}</b> ${esc(U())}<button class="icon" data-act="body-del" data-t="${x.t}" aria-label="Borrar registro">×</button></span></li>`).join('')}</ul>` : '<p class="mute">Registra tu peso de vez en cuando para verlo junto a tus fuerzas.</p>'}
  </article>`;
}
function mountProgress() {
  const fv = $('#fvol'); if (fv) chart(fv, (W, H) => barSVG(W, H, weeklyBars(W < 420 ? 8 : 10)));
  const fe = $('#fex'); if (fe) { const rows = exSeries(progEx); chart(fe, (W, H) => lineSVG(W, H, [{ cls: 'b', pts: rows.map(r => ({ x: r.t, y: r.top })) }, { cls: 'a', pts: rows.map(r => ({ x: r.t, y: r.e1 })) }])); }
  const fb = $('#fbody'); if (fb) chart(fb, (W, H) => lineSVG(W, H, [{ cls: 'a', pts: S.body.map(x => ({ x: x.t, y: x.w })) }]));
}

function viewHistory() {
  const ss = S.sessions.slice().reverse();
  return `<section class="hero"><h1>Historial</h1></section>` + (ss.length ? ss.map(s => `<details class="card"><summary>
      <div class="row"><h2>${esc(s.dayName)}</h2><small class="mute">${esc(fmtDate(s.start))}</small></div>
      <div class="sline"><span>${fmtDur(s.end - s.start)}</span><span>${sessSets(s)} series</span><span>${fmtK(sessVol(s))} ${esc(U())} vol.</span></div></summary>
      ${s.entries.map(e => `<div class="hex"><b>${esc(exName(e.ex))}</b><span>${e.sets.map(x => `${fmtW(x.w)}×${x.r}`).join(' · ')}</span></div>`).join('')}
      <button class="link" data-act="hist-del" data-id="${esc(s.id)}">Borrar este entreno</button>
    </details>`).join('') : '<article class="card"><p class="mute">Todavía no hay entrenos. Ve a Entrenar y empieza el primero.</p></article>');
}

function levelCard() {
  const st = C.stats(S), lv = st.lvl, md = C.medals(st), got = md.filter(m => m.got).length;
  return `<article class="card"><div class="lvbig"><span class="lvn">${lv.n}</span><div><h2>${esc(lv.title)}</h2><div class="track"><i style="width:${Math.round(lv.pct * 100)}%"></i></div><small class="mute">${lv.n < 20 ? `${lv.into} de ${lv.span} XP para el nivel ${lv.n + 1}` : 'Nivel máximo'} · ${st.xp} XP en total</small></div></div>
    <details class="meds"><summary><b>Medallas</b> <span class="mute">${got} de ${md.length}</span></summary><div class="medgrid">${md.map(m => `<div class="medal ${m.got ? 'got ' + m.tier : ''}"><span class="mico" aria-hidden="true"></span><b>${esc(m.name)}</b><small>${esc(m.desc)}</small></div>`).join('')}</div></details>
    <p class="mute sm">Ganas XP por cada entreno, serie y récord.</p></article>`;
}
function musclesCard() {
  const ws = weekStart(Date.now()), cur = C.weeklySets(S.sessions, ws), [lo, hi] = LEVELS[S.goals.level].vol;
  const keys = ['pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'cuad', 'femoral', 'gluteo', 'pantorrilla', 'core'];
  const max = Math.max(hi * 1.25, ...keys.map(k => cur[k]));
  return `<article class="card"><h2>Series por músculo esta semana</h2><p class="mute sm">Rango recomendado para tu nivel: <b>${lo}–${hi}</b> series por músculo a la semana (las de apoyo cuentan media).</p>
    <div class="mbars">${keys.map(k => { const v = Math.round(cur[k] * 2) / 2, c = v >= lo && v <= hi ? 'ok' : v > hi ? 'hi' : ''; return `<div class="mbar"><span>${esc(MUSNAME[k])}</span><div class="mtrack"><em style="left:${lo / max * 100}%;width:${(hi - lo) / max * 100}%"></em><i class="${c}" style="width:${Math.min(100, v / max * 100)}%"></i></div><b>${fmtW(v)}</b></div>`; }).join('')}</div></article>`;
}
const gbar = (l, v, p) => `<div class="gbar"><div class="row"><span>${esc(l)}</span><b>${esc(v)}</b></div><div class="track"><i style="width:${Math.round(Math.min(1, Math.max(0, p || 0)) * 100)}%"></i></div></div>`;
function goalsCard() {
  const g = S.goals, rows = [];
  const wk = S.sessions.filter(s => s.start >= weekStart(Date.now())).length;
  rows.push(gbar('Entrenos esta semana', `${wk} de ${g.days}`, wk / g.days));
  if (g.bodyTarget && S.body.length) {
    const first = S.body[0].w, cur = S.body[S.body.length - 1].w, tg = g.bodyTarget, tot = Math.abs(first - tg);
    const moved = (first - cur) * Math.sign(first - tg);
    const left = Math.round(Math.abs(cur - tg) * 10) / 10;
    rows.push(gbar('Peso corporal', `${fmtW(cur)} → ${fmtW(tg)} ${U()}${left ? ` · faltan ${fmtW(left)}` : ' · ¡meta!'}`, tot ? moved / tot : 1));
  } else if (g.bodyTarget) rows.push(`<p class="mute sm">Meta de peso: ${fmtW(g.bodyTarget)} ${esc(U())}. Registra tu peso abajo para ver el avance.</p>`);
  for (const x of g.strength) {
    const best = Math.max(0, ...exSeries(x.ex).map(r => r.top));
    rows.push(gbar(exName(x.ex), `${fmtW(best)} de ${fmtW(x.w)} ${U()}`, best / x.w));
  }
  if (!g.bodyTarget && !g.strength.length) rows.push('<p class="mute sm">Agrega una meta de peso corporal o de fuerza en Ajustes para seguirla aquí.</p>');
  return `<article class="card"><div class="row"><h2>Mis metas</h2><button class="link" data-act="to-goals">Editar</button></div>${rows.join('')}</article>`;
}
function goalsSettings() {
  const g = S.goals, G = GOALS[g.goal], Lv = LEVELS[g.level];
  const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="goal" data-k="${k}" data-v="${v}" aria-pressed="${String(g[k]) === String(v)}">${l}</button>`).join('')}</div>`;
  const preview = genRoutine(g);
  return `<article class="card" id="goals"><h2>Mis objetivos</h2>
    <p class="mute sm">Con esto la app arma tu rutina por bloques, ajusta series, reps y descansos, y te muestra tu avance.</p>
    <div class="fld"><label>¿Qué quieres lograr?</label><div class="goalgrid">${Object.entries(GOALS).map(([k, o]) => `<button data-act="goal" data-k="goal" data-v="${k}" aria-pressed="${g.goal === k}">${esc(o.name)}</button>`).join('')}</div></div>
    <div class="fld"><label>Tu nivel</label>${seg('level', Object.entries(LEVELS).map(([k, o]) => [k, o.name]))}</div>
    <div class="fld"><label>Días por semana</label>${seg('days', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']])}</div>
    <div class="fld"><label>Minutos por entreno</label>${seg('min', [[30, '30'], [45, '45'], [60, '60'], [75, '75'], [90, '90']])}</div>
    <div class="fld"><label>Músculos prioritarios <small class="mute">(opcional, hasta 2)</small></label><div class="pchips">${Object.entries(C.PRIOS).map(([k, o]) => `<button class="chipbtn" data-act="prio" data-v="${k}" aria-pressed="${g.prios.includes(k)}">${esc(o.name)}</button>`).join('')}</div><small class="mute">Reciben más series y un ejercicio extra.</small></div>
    <div class="set"><label for="gb">Tengo banca<br><small class="mute">Sin banca se usan alternativas en el piso o de pie</small></label><input id="gb" class="sw" type="checkbox" data-goal="bench"${g.bench ? ' checked' : ''}></div>
    <div class="set"><label for="gm">Mancuerna más pesada que tengo (${esc(U())})<br><small class="mute">Vacío = sin límite</small></label><input id="gm" type="number" inputmode="decimal" min="0" step="0.5" data-goal="maxDb" value="${g.maxDb || ''}" placeholder="—"></div>
    <div class="set"><label for="gw">Meta de peso corporal (${esc(U())})<br><small class="mute">Opcional</small></label><input id="gw" type="number" inputmode="decimal" min="0" step="0.1" data-goal="bodyTarget" value="${g.bodyTarget || ''}" placeholder="—"></div>
    <div class="plan"><b>Tu plan:</b> ${esc(SPLITNAME[g.days])}, en bloques de ${S.program.weeks} semanas con descarga al final. Ejercicios grandes ${G.c[0]}–${G.c[1]} reps, pequeños ${G.i[0]}–${G.i[1]}. ${esc(G.why)}
      <ul class="pdays">${preview.map(d => `<li><b>${esc(d.name)}</b> <span class="mute">≈${C.estimate(d.items)} min · ${d.items.length} ejercicios${d.items.some(x => x.link) ? ' · superseries' : ''}${d.items.some(x => x.drop) ? ' · drop sets' : ''}</span></li>`).join('')}</ul></div>
    <button class="btn pri wide" data-act="gen">Crear mi rutina con estos objetivos</button>
    <h3>Metas de fuerza</h3>
    ${g.strength.length ? `<ul class="blist">${g.strength.map((x, i) => `<li><span>${esc(exName(x.ex))}</span><span><b>${fmtW(x.w)}</b> ${esc(U())}<button class="icon" data-act="sg-del" data-i="${i}" aria-label="Quitar meta">×</button></span></li>`).join('')}</ul>` : '<p class="mute sm">Por ejemplo: press de banca con 25 kg por mancuerna.</p>'}
    <button class="btn ghost wide" data-act="sg-add">+ Meta de fuerza</button>
  </article>`;
}
function quickModal() {
  let min = 30, focus = 'auto';
  const box = openModal(`<div class="mhead"><h2>⚡ Entreno rápido</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
    <p class="mute">Arma un entreno al momento sin tocar tu rutina. En «Automático» elige los músculos más recuperados.</p>
    <div class="fld"><label>Tiempo</label><div class="seg" id="qm">${[20, 30, 45, 60].map(v => `<button data-v="${v}" aria-pressed="${v === min}">${v} min</button>`).join('')}</div></div>
    <div class="fld"><label>Enfoque</label><div class="goalgrid" id="qf">${[['auto', 'Automático'], ['full', 'Cuerpo completo'], ['upper', 'Torso'], ['lower', 'Pierna'], ['arms', 'Hombro y brazos']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${k === focus}">${l}</button>`).join('')}</div></div>
    <div id="qp" class="plan"></div>
    <button class="btn pri wide" id="qgo">Empezar</button>`);
  let day;
  const upd = () => { day = C.quick(S.goals, C.recovery(S.sessions), focus, min); $('#qp', box).innerHTML = `<b>${esc(day.name)}</b> · ≈${C.estimate(day.items)} min<ul class="pdays">${day.items.map(it => `<li>${esc(exName(it.ex))} <span class="mute">${it.sets} × ${it.rmin}–${it.rmax}</span></li>`).join('')}</ul><button class="link inl" id="qr">↻ Otra combinación</button>`; };
  upd();
  box.addEventListener('click', ev => {
    const m = ev.target.closest('#qm [data-v]'), f = ev.target.closest('#qf [data-v]');
    if (m) { min = +m.dataset.v; $$('#qm button', box).forEach(b => b.setAttribute('aria-pressed', b === m)); upd(); }
    if (f) { focus = f.dataset.v; $$('#qf button', box).forEach(b => b.setAttribute('aria-pressed', b === f)); upd(); }
    if (ev.target.id === 'qr') upd();
    if (ev.target.id === 'qgo') { closeModal(); begin({ ...day, id: null }); }
  });
}
function goGoals() { tab = 'settings'; render(); setTimeout(() => $('#goals')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }

let installEvt = null;
function viewSettings() {
  const st = S.settings;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<section class="hero"><h1>Ajustes</h1></section>
  ${goalsSettings()}
  <article class="card"><h2>Preferencias</h2>
    <div class="set"><label>Unidad de peso</label><div class="seg">${['kg', 'lb'].map(u => `<button data-act="unit" data-u="${u}" aria-pressed="${st.unit === u}">${u}</button>`).join('')}</div></div>
    <div class="set"><label for="sinc">Incremento al subir de peso</label><select id="sinc" data-set="inc">${[1, 1.25, 2, 2.5, 5].map(v => `<option value="${v}"${st.inc === v ? ' selected' : ''}>${v} ${esc(st.unit)}</option>`).join('')}</select></div>
    <div class="set"><label for="srest">Descanso para ejercicios añadidos al vuelo</label><select id="srest" data-set="rest">${[45, 60, 75, 90, 120, 150, 180].map(v => `<option value="${v}"${st.rest === v ? ' selected' : ''}>${mmss(v)}</option>`).join('')}</select></div>
    <div class="set"><label for="srir">Registrar RIR por serie<br><small class="mute">Cuántas reps te sobraron; afina las sugerencias</small></label><input id="srir" class="sw" type="checkbox" data-set="rir"${st.rir ? ' checked' : ''}></div>
    <div class="set"><label for="swarm">Series de calentamiento automáticas</label><input id="swarm" class="sw" type="checkbox" data-set="warm"${st.warm ? ' checked' : ''}></div>
    <div class="set"><label for="swk">Duración del bloque<br><small class="mute">La última semana es de descarga</small></label><select id="swk" data-prog="weeks">${[4, 5, 6, 8].map(v => `<option value="${v}"${S.program.weeks === v ? ' selected' : ''}>${v} semanas</option>`).join('')}</select></div>
    <div class="set"><label>Reiniciar el bloque actual<br><small class="mute">Vuelves a la semana 1</small></label><button class="btn" data-act="prog-reset">Reiniciar</button></div>
    <div class="set"><label for="ssnd">Sonido y vibración al terminar descanso</label><input id="ssnd" class="sw" type="checkbox" data-set="sound"${st.sound ? ' checked' : ''}></div>
    <p class="mute" style="font-size:14px">La unidad es solo una etiqueta: no convierte registros anteriores.</p>
  </article>
  <article class="card"><h2>Instalar en el teléfono</h2>
    ${standalone ? '<p class="mute">Ya está instalada. Funciona sin conexión.</p>' : installEvt ? '<button class="btn pri wide" data-act="install">Instalar app</button>' : `<p class="mute">${ios ? 'En Safari: botón Compartir → «Agregar a pantalla de inicio».' : 'En Chrome: menú ⋮ → «Instalar app» o «Agregar a pantalla principal».'}</p>`}
  </article>
  <article class="card"><h2>Respaldo de datos</h2>
    <p class="mute" style="font-size:14px">Todo se guarda solo en este dispositivo (${S.sessions.length} entrenos). Descarga un respaldo de vez en cuando o para pasar tus datos a otro teléfono.</p>
    <div class="btns"><button class="btn" data-act="export">Descargar respaldo</button><button class="btn" data-act="copy">Copiar JSON</button><label class="btn" style="display:inline-flex;align-items:center">Importar<input id="imp" type="file" accept="application/json,.json" hidden></label></div>
  </article>
  <div class="btns center-b"><button class="btn" data-act="basics">Lo básico</button><button class="btn" data-act="library">Guía de ejercicios</button><button class="btn" data-act="welcome">Ver bienvenida</button></div>
  <button class="link center" data-act="wipe">Borrar todos los datos</button>`;
}

function render() {
  draws.forEach((f, el) => ro.unobserve(el)); draws.clear();
  const v = { train: viewTrain, routine: viewRoutine, progress: viewProgress, history: viewHistory, settings: viewSettings }[tab]();
  $('#app').innerHTML = v;
  $$('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
  $('.tabs [data-tab=train]').classList.toggle('live', !!S.active);
  $('#hdr').textContent = S.active && tab !== 'train' ? 'Entreno en curso' : '';
  if (tab === 'progress') mountProgress();
}

/* ---------- descanso, sonido, pantalla ---------- */
let tEnd = 0, tTot = 0, tInt = null, tTok = 0, actx = null, wl = null;
function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} return actx; }
function beep() {
  if (!S.settings.sound) return;
  try { navigator.vibrate?.([250, 120, 250]); } catch (e) {}
  const c = audio(); if (!c) return;
  [0, 0.25, 0.5].forEach((d, i) => {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + d;
    o.frequency.value = i === 2 ? 1320 : 880; o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.start(t); o.stop(t + 0.22);
  });
}
function startRest(sec) { tTot = sec; tEnd = Date.now() + sec * 1000; if (S.active) { S.active.tEnd = tEnd; S.active.tTot = tTot; save(); } runTimer(); }
function runTimer() {
  clearInterval(tInt);
  const el = $('#rest'), my = ++tTok; let fired = false;
  el.hidden = false; el.classList.remove('done'); document.body.classList.add('has-rest'); $('#rl').textContent = 'Descanso';
  const tick = () => {
    const left = Math.max(0, Math.ceil((tEnd - Date.now()) / 1000));
    $('#rt').textContent = mmss(left); $('#rbar').style.width = (tTot ? Math.min(100, left / tTot * 100) : 0) + '%';
    if (left <= 0 && !fired) { fired = true; clearInterval(tInt); beep(); el.classList.add('done'); $('#rl').textContent = '¡A la siguiente serie!'; setTimeout(() => { if (tTok === my) stopRest(); }, 4000); }
  };
  tick(); tInt = setInterval(tick, 250);
}
function stopRest() { tTok++; clearInterval(tInt); $('#rest').hidden = true; document.body.classList.remove('has-rest'); if (S.active) { S.active.tEnd = 0; save(); } }
async function keepAwake(on) {
  try {
    if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    else if (!on && wl) { await wl.release(); wl = null; }
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.active) keepAwake(true); });

/* ---------- acciones ---------- */
/* ---------- sesión ---------- */
function mkEntry(ex, it, opts = {}) {
  const P = prog();
  const deload = P.deload && !opts.free;
  const sets = deload ? Math.max(1, Math.ceil(it.sets / 2)) : it.sets;
  const t = { sets, rmin: it.rmin, rmax: it.rmax, rest: it.rest, rir: deload ? 4 : P.rir, deload, slot: it.slot, link: !!it.link, drop: !!it.drop && !deload };
  const e = { ex, t, prev: lastFor(ex), sets: Array.from({ length: sets }, () => ({ w: '', r: '', done: false, type: 'n', rir: '' })) };
  addExtras(e, opts.warm);
  return e;
}
function addExtras(e, warm) {
  e.sets = e.sets.filter(s => s.type !== 'w' && s.type !== 'd');
  const W = e.prev ? num(ph(e, 0).w) : 0;
  if (warm && S.settings.warm && W >= 4 && GUIDE[e.ex]?.c) {
    e.sets.unshift({ type: 'w', w: '', r: '', done: false, rir: '', pw: roundW(W * .5), pr: 8 }, { type: 'w', w: '', r: '', done: false, rir: '', pw: roundW(W * .75), pr: 4 });
  }
  if (e.t.drop) e.sets.push({ type: 'd', w: '', r: '', done: false, rir: '', pw: W ? roundW(W * .7) : '', pr: e.t.rmin });
}
function warmFlags(entries) { // calentamiento solo en el primer ejercicio grande de cada músculo
  const seen = new Set();
  return entries.map(it => { const m = GUIDE[it.ex]?.mus[0]; const w = GUIDE[it.ex]?.c && m && !seen.has(m); if (m) seen.add(m); return w; });
}
function begin(day) {
  if (day) {
    const wf = warmFlags(day.items);
    S.active = { id: uid(), day: day.id, dayName: day.name, start: Date.now(), entries: day.items.map((it, i) => mkEntry(it.ex, it, { warm: wf[i] })) };
  } else S.active = { id: uid(), day: null, dayName: 'Entreno libre', start: Date.now(), entries: [] };
  save(); keepAwake(true); tab = 'train'; render(); scrollTo(0, 0);
}
async function finish() {
  const a = S.active;
  const pending = a.entries.reduce((n, e) => n + e.sets.filter(s => !s.done && s.type !== 'w').length, 0);
  const entries = a.entries.map(e => {
    const sets = e.sets.filter(s => s.done && s.type !== 'w').map(s => { const o = { w: num(s.w), r: Math.round(num(s.r)) }; if (s.type && s.type !== 'n') o.type = s.type; if (s.rir !== '' && s.rir !== undefined) o.rir = +s.rir; return o; }).filter(s => s.r > 0);
    return { ex: e.ex, sets, warm: e.sets.filter(s => s.done && s.type === 'w').length };
  }).filter(e => e.sets.length);
  if (!entries.length) { if (await ask('No marcaste ninguna serie de trabajo. ¿Descartar este entreno?', 'Descartar', true)) discard(); return; }
  if (pending && !(await ask(`Quedan ${pending} series sin marcar; solo se guardan las marcadas. ¿Terminar?`, 'Terminar'))) return;
  const before = C.stats(S), medBefore = new Set(C.medals(before).filter(m => m.got).map(m => m.id));
  const prs = entries.filter(e => { const b = bestE1(e.ex); return b !== null && Math.max(...e.sets.map(s => e1rm(s.w, s.r))) > b + 1e-9; }).map(e => exName(e.ex));
  const nsets = entries.reduce((n, e) => n + e.sets.length, 0);
  const xp = 60 + 5 * nsets + 25 * prs.length + (a.day ? 15 : 0);
  const prevSame = [...S.sessions].reverse().find(s => s.dayName === a.dayName);
  const sess = { id: a.id, day: a.day, dayName: a.dayName, start: a.start, end: Date.now(), entries, xp, week: prog().week, block: prog().block };
  S.sessions.push(sess); S.active = null; save(); stopRest(); keepAwake(false); render();
  const after = C.stats(S), newMed = C.medals(after).filter(m => m.got && !medBefore.has(m.id));
  const vol = sessVol(sess), pv = prevSame ? sessVol(prevSame) : 0, dv = pv ? Math.round((vol - pv) / pv * 100) : null;
  const mus = [...new Set(entries.flatMap(e => GUIDE[e.ex]?.mus || []))], sec = [...new Set(entries.flatMap(e => GUIDE[e.ex]?.sec || []))].filter(m => !mus.includes(m));
  const lv = after.lvl, up = lv.n > before.lvl.n;
  openModal(`<div class="sumhead"><p class="mute">${esc(a.dayName)}</p><h2 class="gtitle">¡Entreno completado!</h2></div>
    <div class="tiles"><div><b>${fmtDur(sess.end - sess.start)}</b><small>duración</small></div><div><b>${nsets}</b><small>series</small></div><div><b>${fmtK(vol)}</b><small>volumen</small>${dv === null ? '' : `<em class="${dv >= 0 ? 'up' : 'down'}">${dv >= 0 ? '▲' : '▼'} ${Math.abs(dv)}% vs la vez pasada</em>`}</div></div>
    <div class="xpbox"><div class="row"><b>+${xp} XP</b><span>${up ? `¡Subiste a nivel ${lv.n}!` : `Nivel ${lv.n} · ${esc(lv.title)}`}</span></div><div class="track"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div>
    ${prs.length ? `<p class="prline"><b>Nuevo récord</b> en ${prs.map(esc).join(', ')}.</p>` : ''}
    ${newMed.length ? `<div class="newmed">${newMed.map(m => `<div class="medal got ${m.tier}"><span class="mico" aria-hidden="true"></span><b>${esc(m.name)}</b><small>${esc(m.desc)}</small></div>`).join('')}</div>` : ''}
    <h3>Músculos trabajados</h3>${bodyMap(mus, sec)}
    <button class="btn pri wide" data-close>Listo</button>`);
}
/* Ejercicios ligados (superseries): índices del grupo de la entrada i */
function groupOf(list, i, key = x => x.t?.link ?? x.link) {
  let a = i; while (a > 0 && key(list[a - 1])) a--;
  let b = i; while (b < list.length - 1 && key(list[b])) b++;
  return [a, b];
}
function swapModal(cur, slot, cb) {
  const alts = C.alternatives(cur, slot, S.goals.bench);
  const box = openModal(`<div class="mhead"><h2>Cambiar ejercicio</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
    <p class="mute">Alternativas para <b>${esc(exName(cur))}</b> que trabajan lo mismo.</p>
    ${alts.map(id => `<div class="prow"><button class="pitem" data-id="${esc(id)}"><span>${esc(exName(id))}</span><small>${esc(GUIDE[id].mus.map(m => MUSNAME[m]).join(', '))}</small></button><button class="icon info" data-g="${esc(id)}" aria-label="Cómo se hace">?</button></div>`).join('') || '<p class="mute">No hay alternativas.</p>'}`);
  box.addEventListener('click', ev => {
    const g = ev.target.closest('[data-g]'); if (g) { showGuide(g.dataset.g, () => swapModal(cur, slot, cb)); return; }
    const it = ev.target.closest('.pitem'); if (it) { closeModal(); cb(it.dataset.id); }
  });
}
function discard() { S.active = null; save(); stopRest(); keepAwake(false); render(); }

document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act],[data-tab]');
  if (!b || b.closest('#modal')) return;
  if (b.dataset.tab) { tab = b.dataset.tab; render(); scrollTo(0, 0); return; }
  const d = b.dataset, a = S.active;
  const e = d.e !== undefined && a ? a.entries[+d.e] : null;
  const day = d.d !== undefined ? S.routine[+d.d] : null;
  switch (d.act) {
    case 'start': { const dy = S.routine.find(x => x.id === d.day); if (dy) begin(dy); break; }
    case 'start-free': begin(null); break;
    case 'set-done': {
      audio();
      const j = +d.s, s = e.sets[j];
      if (!s.done) {
        const p = ph(e, j);
        if (s.w === '') s.w = p.w; if (s.r === '') s.r = p.r;
        if (s.w === '' || s.r === '' || num(s.r) <= 0) { toast('Escribe peso y reps'); return; }
        s.done = true; save(); render();
        const i = +d.e, [g0, g1] = groupOf(a.entries, i), nextSet = e.sets[j + 1];
        if (s.type === 'w') startRest(45);
        else if (nextSet && nextSet.type === 'd' && !nextSet.done) toast('¡Drop set! Baja el peso y sigue sin descansar');
        else if (g1 > g0 && i < g1) { toast(`Sigue con ${exName(a.entries[i + 1].ex)}`); setTimeout(() => $$('.card.ex')[i + 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); }
        else if (g1 > g0) { startRest(a.entries[g0].t.rest); if (i > g0) setTimeout(() => $$('.card.ex')[g0]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); }
        else startRest(e.t.rest);
      } else { s.done = false; save(); render(); }
      break;
    }
    case 'set-type': {
      const s = e.sets[+d.s], order = ['n', 'w', 'd', 'f'];
      s.type = order[(order.indexOf(s.type || 'n') + 1) % order.length];
      if (s.type !== 'w') { delete s.pw; delete s.pr; }
      if (s.type === 'd') { const base = e.sets.slice(0, +d.s).reverse().find(x => x.type === 'n' && x.w !== ''); if (base) { s.pw = roundW(num(base.w) * .7); s.pr = e.t.rmin; } }
      save(); render(); toast(TYPENAME[s.type] || 'Serie normal'); break;
    }
    case 'set-add': { const last = e.sets.filter(x => x.type !== 'd' && x.type !== 'w').length; const at = e.sets.findIndex(x => x.type === 'd'); const ns = { w: '', r: '', done: false, type: 'n', rir: '' }; if (at >= 0) e.sets.splice(at, 0, ns); else e.sets.push(ns); e.t.sets = last + 1; save(); render(); break; }
    case 'set-del': { const idx = e.sets.map((x, k) => x.type === 'n' || x.type === 'f' ? k : -1).filter(k => k >= 0).pop(); if (idx !== undefined && e.t.sets > 1) { e.sets.splice(idx, 1); e.t.sets--; save(); render(); } break; }
    case 'swap': swapModal(e.ex, e.t.slot, id => { e.ex = id; e.prev = lastFor(id); e.sets.forEach(x => { if (!x.done) { x.w = ''; x.r = ''; } }); addExtras(e, e.sets.some(x => x.type === 'w')); save(); render(); toast('Ejercicio cambiado'); }); break;
    case 'ex-del': if (await ask(`¿Quitar ${exName(e.ex)} de este entreno?`, 'Quitar', true)) { a.entries.splice(+d.e, 1); save(); render(); } break;
    case 'ex-add': picker(id => { const G0 = GOALS[S.goals.goal], c = GUIDE[id]?.c; a.entries.push(mkEntry(id, { sets: 3, rmin: (c ? G0.c : G0.i)[0], rmax: (c ? G0.c : G0.i)[1], rest: S.settings.rest }, { free: !a.day })); save(); render(); setTimeout(() => scrollTo(0, document.body.scrollHeight), 50); }); break;
    case 'finish': finish(); break;
    case 'cancel': if (await ask('¿Descartar este entreno? No se guardará nada.', 'Descartar', true)) discard(); break;
    case 'rest-plus': tEnd += 15000; tTot += 15; if (a) { a.tEnd = tEnd; a.tTot = tTot; save(); } if ($('#rest').classList.contains('done')) runTimer(); break;
    case 'rest-minus': tEnd = Math.max(Date.now(), tEnd - 15000); if (a) { a.tEnd = tEnd; save(); } break;
    case 'rest-skip': stopRest(); break;
    case 'it-step': {
      const it = day.items[+d.i], k = d.k, dv = +d.v;
      if (k === 'rest') it.rest = Math.max(15, Math.min(600, it.rest + dv * 15));
      else if (k === 'sets') it.sets = Math.max(1, Math.min(10, it.sets + dv));
      else if (k === 'rmin') { it.rmin = Math.max(1, Math.min(50, it.rmin + dv)); if (it.rmax < it.rmin) it.rmax = it.rmin; }
      else if (k === 'rmax') { it.rmax = Math.max(it.rmin, Math.min(60, it.rmax + dv)); }
      save(); render(); break;
    }
    case 'it-up': { const i = +d.i; [day.items[i - 1], day.items[i]] = [day.items[i], day.items[i - 1]]; save(); render(); break; }
    case 'it-del': day.items.splice(+d.i, 1); save(); render(); break;
    case 'day-addex': picker(id => { day.items.push(R(id, 3, 8, 12, S.settings.rest)); save(); render(); }); break;
    case 'day-up': { const i = +d.d; [S.routine[i - 1], S.routine[i]] = [S.routine[i], S.routine[i - 1]]; save(); render(); break; }
    case 'day-del': if (await ask(`¿Eliminar el día «${day.name}» de la rutina? Tu historial no se borra.`, 'Eliminar', true)) { S.routine.splice(+d.d, 1); save(); render(); } break;
    case 'day-add': S.routine.push({ id: uid(), name: 'Día ' + (S.routine.length + 1), items: [] }); save(); render(); break;
    case 'routine-reset': if (await ask('¿Reemplazar tu rutina por la sugerida (Torso/Pierna, 4 días)? Tu historial no se borra.', 'Restablecer', true)) { S.routine = defaultRoutine(); save(); render(); } break;
    case 'body-del': S.body = S.body.filter(x => x.t !== +d.t); save(); render(); break;
    case 'hist-del': if (await ask('¿Borrar este entreno del historial?', 'Borrar', true)) { S.sessions = S.sessions.filter(s => s.id !== d.id); save(); render(); } break;
    case 'unit': S.settings.unit = d.u; save(); render(); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt = null; render(); } break;
    case 'export': {
      try {
        const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
        const url = URL.createObjectURL(blob), l = document.createElement('a');
        l.href = url; l.download = `mancuerna-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      } catch (err) { toast('No se pudo descargar; usa Copiar JSON'); }
      break;
    }
    case 'copy': try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Respaldo copiado'); } catch (err) { toast('No se pudo copiar'); } break;
    case 'guide': showGuide(d.id); break;
    case 'library': showLibrary(); break;
    case 'basics': showBasics(); break;
    case 'welcome': welcome(); break;
    case 'to-goals': goGoals(); break;
    case 'goal': S.goals[d.k] = (d.k === 'days' || d.k === 'min') ? +d.v : d.v; save(); render(); break;
    case 'gen':
      if (await ask('Esto reemplaza tu rutina actual por una nueva según tus objetivos. Tu historial no se borra.', 'Crear rutina')) {
        const P = prog(); S.routine = genRoutine(S.goals); S.program = { ...S.program, start: C.weekStart(Date.now()), block: P.block, gen: P.block, auto: true }; save(); tab = 'routine'; render(); scrollTo(0, 0); toast('Rutina creada');
      }
      break;
    case 'sg-add': picker(id => {
      const box = openModal(`<h2>Meta: ${esc(exName(id))}</h2><p class="mute">Peso por mancuerna que quieres mover en una serie con buena técnica.</p><div class="inline"><input id="sgw" inputmode="decimal" placeholder="Peso (${esc(U())})" aria-label="Peso meta"><button class="btn pri" id="sgok">Guardar</button></div>`);
      $('#sgw', box).focus();
      $('#sgok', box).addEventListener('click', () => {
        const w = num($('#sgw', box).value); if (w <= 0) { toast('Escribe un peso'); return; }
        S.goals.strength = S.goals.strength.filter(x => x.ex !== id); S.goals.strength.push({ ex: id, w }); save(); closeModal(); render();
      });
    }); break;
    case 'sg-del': S.goals.strength.splice(+d.i, 1); save(); render(); break;
    case 'prio': { const p = S.goals.prios, k = d.v; if (p.includes(k)) p.splice(p.indexOf(k), 1); else { p.push(k); if (p.length > 2) p.shift(); } save(); render(); break; }
    case 'it-link': day.items[+d.i].link = !day.items[+d.i].link; if (day.items[+d.i].link && day.items[+d.i - 1]?.link) day.items[+d.i - 1].link = false; save(); render(); break;
    case 'it-drop': day.items[+d.i].drop = !day.items[+d.i].drop; save(); render(); break;
    case 'it-swap': { const it = day.items[+d.i]; swapModal(it.ex, it.slot, id => { it.ex = id; save(); render(); }); break; }
    case 'renew': { const P = prog(); S.routine = genRoutine(S.goals, P.block); S.program.gen = P.block; S.program.auto = true; save(); render(); toast('Ejercicios renovados'); break; }
    case 'renew-no': S.program.gen = prog().block; save(); render(); break;
    case 'prog-reset': if (await ask('¿Reiniciar el bloque? Vuelves a la semana 1 (tu historial no cambia).', 'Reiniciar')) { const P = prog(); S.program.start = C.weekStart(Date.now()); S.program.block = P.block; S.program.gen = P.block; save(); render(); toast('Bloque reiniciado'); } break;
    case 'prog-help': openModal(`<div class="mhead"><h2>Programa por bloques</h2><button class="icon" data-close aria-label="Cerrar">×</button></div>
      <p>Así entrenan las apps más avanzadas y los entrenadores: en <b>bloques de ${S.program.weeks} semanas</b>.</p>
      <h3>Semanas de carga</h3><p>El esfuerzo sube poco a poco. Al principio dejas ~3 repeticiones en reserva (RIR 3) y al final del bloque solo 1. Eso te deja progresar sin quemarte.</p>
      <h3>Semana de descarga (D)</h3><p>La última semana haces la mitad de series con ~75% del peso. Recuperas articulaciones y sistema nervioso y vuelves más fuerte.</p>
      <h3>Nuevo bloque</h3><p>Al terminar, la app te propone renovar los ejercicios por variantes del mismo movimiento para seguir progresando.</p>
      <h3>¿Qué es RIR?</h3><p>Reps en reserva: cuántas repeticiones más podrías haber hecho con buena técnica. RIR 2 = te sobraban 2. Regístralo en cada serie y la app ajusta el peso de la siguiente.</p>
      <button class="btn pri wide" data-close>Entendido</button>`); break;
    case 'quick': quickModal(); break;
    case 'wipe': if (await ask('¿Borrar TODOS los datos: rutina, historial y peso corporal? No se puede deshacer.', 'Borrar todo', true)) { S = normalize(null); save(); stopRest(); render(); } break;
  }
});

document.addEventListener('input', ev => {
  const t = ev.target, k = t.dataset.in; if (!k) return;
  if ((k === 'w' || k === 'r') && S.active) { S.active.entries[+t.dataset.e].sets[+t.dataset.s][k] = t.value.replace(',', '.').trim(); save(); }
  else if (k === 'rir' && S.active) { S.active.entries[+t.dataset.e].sets[+t.dataset.s].rir = t.value; save(); }
  else if (k === 'dayname') { S.routine[+t.dataset.d].name = t.value; save(); }
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.dataset.goal) { S.goals[t.dataset.goal] = t.type === 'checkbox' ? t.checked : num(t.value); save(); render(); }
  else if (t.dataset.prog) { S.program[t.dataset.prog] = num(t.value); save(); render(); }
  else if (t.dataset.set) { S.settings[t.dataset.set] = t.type === 'checkbox' ? t.checked : num(t.value); save(); render(); }
  else if (t.id === 'pex') { progEx = t.value; render(); }
  else if (t.id === 'imp' && t.files[0]) {
    try {
      const data = JSON.parse(await t.files[0].text());
      if (!Array.isArray(data.sessions) || !Array.isArray(data.routine)) throw 0;
      if (await ask(`El respaldo trae ${data.sessions.length} entrenos. ¿Reemplazar los datos actuales?`, 'Reemplazar', true)) { S = normalize(data); save(); render(); toast('Datos importados'); }
    } catch (err) { toast('Archivo no válido'); }
    t.value = '';
  }
});
document.addEventListener('submit', ev => {
  if (ev.target.id !== 'bform') return;
  ev.preventDefault();
  const w = num($('#bw').value); if (w <= 0) { toast('Escribe tu peso'); return; }
  const today = dayStart(Date.now());
  S.body = S.body.filter(x => dayStart(x.t) !== today); S.body.push({ t: Date.now(), w }); S.body.sort((a, b) => a.t - b.t);
  save(); render(); toast('Peso guardado');
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('#modal').children.length) closeModal(); });

setInterval(() => { const el = $('#elapsed'); if (el && S.active) el.textContent = mmss((Date.now() - S.active.start) / 1000); }, 1000);

window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); installEvt = ev; if (tab === 'settings') render(); });

/* ---------- arranque ---------- */
load(); render();
if (!S.seen) welcome();
if (S.active) { keepAwake(true); if (S.active.tEnd > Date.now()) { tEnd = S.active.tEnd; tTot = S.active.tTot || 90; runTimer(); } }
try { navigator.storage?.persist?.(); } catch (e) {}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
