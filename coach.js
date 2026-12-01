'use strict';
/* Motor de entrenador: programa por bloques, generador de rutinas por patrones,
   recuperación muscular, entreno rápido, series por músculo y gamificación. */
window.COACH = (() => {
  const G = Object.fromEntries(window.EXDB.map(e => [e.id, e]));
  const DAY = 864e5, WEEK = 7 * DAY;
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };

  /* Patrones de movimiento y sus variantes con mancuerna */
  const POOLS = {
    sq: ['goblet', 'sumo'], hinge: ['rdl', 'pm', 'rdl_1'], lunge: ['bulgara', 'zancada_rev', 'stepup', 'zancada', 'zancada_cam'],
    glute: ['hip_thrust', 'puente'], hpush: ['press_banca', 'press_incl', 'press_suelo'], vpush: ['press_hombro', 'arnold', 'press_hombro_pie'],
    hpull: ['remo_1', 'remo_2', 'remo_apoyado', 'remo_kroc'], chest_iso: ['aperturas', 'aperturas_incl', 'pullover'], side: ['laterales'],
    rear: ['pajaros', 'remo_menton'], bi: ['curl', 'curl_martillo', 'curl_incl', 'curl_concentrado', 'curl_zottman'],
    tri: ['ext_cabeza', 'frances', 'patada', 'press_cerrado'], calf: ['talones', 'talones_1'], core: ['dead_bug', 'crunch_peso', 'plancha_remo', 'russian', 'maleta', 'lenador', 'flex_lat'],
    trap: ['encogimientos', 'farmer']
  };
  const SLOTNAME = { sq: 'Sentadilla', hinge: 'Bisagra de cadera', lunge: 'Unilateral de pierna', glute: 'Glúteo', hpush: 'Empuje horizontal', vpush: 'Empuje vertical', hpull: 'Remo', chest_iso: 'Pecho (aislamiento)', side: 'Hombro lateral', rear: 'Hombro posterior', bi: 'Bíceps', tri: 'Tríceps', calf: 'Pantorrilla', core: 'Core', trap: 'Trapecio y agarre' };
  const IMPORTANCE = { sq: 10, hinge: 10, hpush: 10, hpull: 10, vpush: 8, lunge: 8, glute: 6, chest_iso: 5, side: 5, rear: 4, bi: 4, tri: 4, calf: 3, core: 3, trap: 2 };
  const DAYS = {
    FA: ['Cuerpo completo A', ['sq', 'hpush', 'hpull', 'hinge', 'side', 'bi', 'tri']],
    FB: ['Cuerpo completo B', ['hinge', 'vpush', 'hpull', 'lunge', 'chest_iso', 'rear', 'bi', 'calf']],
    FC: ['Cuerpo completo C', ['lunge', 'hpush', 'hpull', 'glute', 'vpush', 'tri', 'side']],
    TA: ['Torso A', ['hpush', 'hpull', 'vpush', 'hpull', 'side', 'bi', 'tri', 'rear']],
    TB: ['Torso B', ['vpush', 'hpull', 'hpush', 'chest_iso', 'side', 'rear', 'bi', 'tri']],
    PA: ['Pierna A', ['sq', 'hinge', 'lunge', 'glute', 'calf']],
    PB: ['Pierna B', ['hinge', 'lunge', 'sq', 'glute', 'calf']],
    HB: ['Hombro y brazos', ['vpush', 'side', 'rear', 'bi', 'tri', 'bi', 'tri', 'trap']],
    EA: ['Empuje A', ['hpush', 'vpush', 'chest_iso', 'side', 'tri', 'tri']], EB: ['Empuje B', ['vpush', 'hpush', 'chest_iso', 'side', 'tri', 'tri']],
    JA: ['Tirón A', ['hpull', 'hpull', 'rear', 'trap', 'bi', 'bi']], JB: ['Tirón B', ['hpull', 'hpull', 'rear', 'trap', 'bi', 'bi']]
  };
  const SPLITS = { 2: ['FA', 'FB'], 3: ['FA', 'FB', 'FC'], 4: ['TA', 'PA', 'TB', 'PB'], 5: ['TA', 'PA', 'TB', 'PB', 'HB'], 6: ['EA', 'JA', 'PA', 'EB', 'JB', 'PB'] };
  const SPLITNAME = { 2: 'cuerpo completo, 2 días', 3: 'cuerpo completo, 3 días', 4: 'torso / pierna, 4 días', 5: 'torso / pierna + hombro y brazos, 5 días', 6: 'empuje / tirón / pierna, 6 días' };
  const PRIOS = {
    pecho: { name: 'Pecho', slots: ['hpush', 'chest_iso'], extra: 'chest_iso', on: ['upper', 'full', 'push'] },
    espalda: { name: 'Espalda', slots: ['hpull'], extra: 'hpull', on: ['upper', 'full', 'pull'] },
    hombro: { name: 'Hombros', slots: ['vpush', 'side', 'rear'], extra: 'side', on: ['upper', 'full', 'push', 'arms'] },
    brazos: { name: 'Brazos', slots: ['bi', 'tri'], extra: 'bi', on: ['upper', 'full', 'arms', 'pull'] },
    pierna: { name: 'Pierna', slots: ['sq', 'lunge', 'hinge'], extra: 'lunge', on: ['lower', 'full'] },
    gluteo: { name: 'Glúteo', slots: ['glute', 'hinge'], extra: 'glute', on: ['lower', 'full'] },
    core: { name: 'Abdomen', slots: ['core'], extra: null, on: [] }
  };
  const KIND = { FA: 'full', FB: 'full', FC: 'full', TA: 'upper', TB: 'upper', PA: 'lower', PB: 'lower', HB: 'arms', EA: 'push', EB: 'push', JA: 'pull', JB: 'pull' };

  const GOALS = {
    hipertrofia: { name: 'Ganar músculo', c: [8, 12], i: [10, 15], rc: 120, ri: 75, why: 'Rangos medios de reps y descansos moderados.' },
    fuerza: { name: 'Ganar fuerza', c: [5, 8], i: [8, 12], rc: 150, ri: 90, why: 'Menos reps con más peso y descansos largos.' },
    grasa: { name: 'Perder grasa y definir', c: [10, 15], i: [12, 20], rc: 75, ri: 45, why: 'Más reps, descansos cortos y superseries para hacer más trabajo por minuto. La dieta hace la mayor parte.' },
    salud: { name: 'Salud y condición general', c: [10, 12], i: [12, 15], rc: 90, ri: 60, why: 'Rangos cómodos para progresar sin prisa y cuidar las articulaciones.' }
  };
  const LEVELS = { principiante: { name: 'Principiante', sc: 3, si: 2, vol: [8, 12] }, intermedio: { name: 'Intermedio', sc: 3, si: 3, vol: [10, 16] }, avanzado: { name: 'Avanzado', sc: 4, si: 3, vol: [12, 20] } };

  /* ---------- tiempo estimado ---------- */
  function estimate(items) {
    let s = 300; // calentamiento general
    items.forEach((it, i) => {
      const linked = items[i - 1]?.link; // es la segunda del par
      const work = 40 * it.sets + (it.drop ? 30 : 0);
      const rest = it.link ? 10 * it.sets : it.rest * (it.sets - 1); // ligado al siguiente: casi sin descanso
      s += work + rest + (linked ? 15 : 60);
    });
    return Math.round(s / 60);
  }

  /* ---------- generador ---------- */
  function pick(slot, ctx) {
    const pool = POOLS[slot].filter(id => ctx.bench || !G[id].b);
    if (!pool.length) return null;
    const off = (ctx.block - 1) * 2 + ctx.variant;
    let best = null, bs = 1e9;
    pool.forEach((id, i) => {
      if (ctx.day.has(id)) return;
      const sc = (ctx.week[id] || 0) * 10 + ((i - off) % pool.length + pool.length) % pool.length;
      if (sc < bs) { bs = sc; best = id; }
    });
    return best;
  }
  function itemFor(id, slot, g, prioSlots) {
    const Gl = GOALS[g.goal], Lv = LEVELS[g.level], c = !!G[id].c;
    const sets = (c ? Lv.sc : Lv.si) + (prioSlots.has(slot) ? 1 : 0);
    return { ex: id, slot, sets, rmin: (c ? Gl.c : Gl.i)[0], rmax: (c ? Gl.c : Gl.i)[1], rest: c ? Gl.rc : Gl.ri };
  }
  function buildDay(name, slots, kind, g, ctx, minutes, imp) {
    const prios = (g.prios || []).filter(p => PRIOS[p]);
    const prioSlots = new Set(prios.flatMap(p => PRIOS[p].slots));
    const extra = prios.filter(p => PRIOS[p].on.includes(kind)).map(p => PRIOS[p].extra);
    const seen = {};
    const cand = [...slots.map((s, i) => ({ s, ord: i, imp: (imp ? imp[s] : IMPORTANCE[s]) + (prioSlots.has(s) ? 3 : 0) - (seen[s] = (seen[s] || 0) + 1) * 3 + 3 })), ...extra.map((s, i) => ({ s, ord: 2.5 + i * .01, imp: IMPORTANCE[s] + 4 }))];
    const chosen = [];
    const ss = g.min <= 45 || g.goal === 'grasa';
    const nCore = g.noCore ? 0 : prios.includes('core') ? 2 : 1, budget = minutes - nCore * 5;
    for (const c of cand.slice().sort((a, b) => b.imp - a.imp)) {
      const id = pick(c.s, ctx); if (!id) continue;
      const trial = [...chosen, { ...c, it: itemFor(id, c.s, g, prioSlots) }].sort((a, b) => a.ord - b.ord);
      const items = finalize(trial.map(x => x.it), g, ss);
      if (chosen.length >= 3 && estimate(items) > budget) continue;
      chosen.push(trial.find(x => x.s === c.s && x.it.ex === id)); ctx.day.add(id);
    }
    chosen.sort((a, b) => a.ord - b.ord);
    for (let k = 0; k < nCore; k++) {
      const id = pick('core', ctx); if (!id) break; ctx.day.add(id);
      const it = itemFor(id, 'core', g, prioSlots); it.rest = Math.min(it.rest, 60); it.sets = Math.max(2, it.sets);
      chosen.push({ s: 'core', ord: 99 + k, it });
    }
    const items = finalize(chosen.map(x => x.it), g, ss);
    items.forEach(it => { ctx.week[it.ex] = (ctx.week[it.ex] || 0) + 1; });
    return { id: uid(), name, kind, items };
  }
  function finalize(items, g, superset) {
    items = items.map(x => ({ ...x, link: false, drop: false }));
    if (superset) { // empareja accesorios consecutivos
      for (let i = 0; i < items.length - 1; i++) {
        if (!G[items[i].ex].c && !G[items[i + 1].ex].c && !items[i - 1]?.link) { items[i].link = true; i++; }
      }
    }
    if (g.level !== 'principiante' && (g.goal === 'hipertrofia' || g.goal === 'grasa')) {
      const iso = items.filter(x => !G[x.ex].c && x.slot !== 'core' && x.slot !== 'calf' && x.slot !== 'trap');
      iso.slice(-(g.level === 'avanzado' ? 2 : 1)).forEach(x => { x.drop = true; });
    }
    return items;
  }
  function generate(g, block = 1) {
    const ctx = { bench: g.bench, block, week: {} };
    return SPLITS[g.days].map((k, i) => {
      ctx.variant = i; ctx.day = new Set();
      return buildDay(DAYS[k][0], DAYS[k][1], KIND[k], g, ctx, g.min);
    });
  }
  function quick(g, rec, focus, minutes) {
    const FOC = {
      upper: ['hpush', 'hpull', 'vpush', 'chest_iso', 'side', 'rear', 'bi', 'tri'], lower: ['sq', 'hinge', 'lunge', 'glute', 'calf', 'core'],
      full: ['sq', 'hpush', 'hpull', 'hinge', 'vpush', 'lunge', 'bi', 'tri', 'core'], arms: ['vpush', 'side', 'rear', 'bi', 'tri', 'trap']
    };
    let slots, imp = null;
    if (focus === 'auto') {
      const MUS = { sq: 'cuad', hinge: 'femoral', lunge: 'cuad', glute: 'gluteo', hpush: 'pecho', vpush: 'hombro', hpull: 'espalda', chest_iso: 'pecho', side: 'hombro', rear: 'hombro', bi: 'biceps', tri: 'triceps', calf: 'pantorrilla', core: 'core', trap: 'trapecio' };
      imp = {}; for (const k of Object.keys(IMPORTANCE)) imp[k] = Math.round(((rec[MUS[k]] ?? 1) ** 2) * (IMPORTANCE[k] + 4) * 10) / 10;
      slots = Object.keys(IMPORTANCE).filter(k => (rec[MUS[k]] ?? 1) >= .7);
      if (slots.length < 3) slots = FOC.full;
    } else slots = FOC[focus];
    const ctx = { bench: g.bench, block: 1 + Math.floor(Math.random() * 3), week: {}, variant: Math.floor(Math.random() * 3), day: new Set() };
    const name = { auto: 'Entreno rápido', upper: 'Rápido · Torso', lower: 'Rápido · Pierna', full: 'Rápido · Cuerpo completo', arms: 'Rápido · Hombro y brazos' }[focus];
    const coreOk = (rec.core ?? 1) >= .5 && minutes >= 30;
    return buildDay(name, slots.filter(s => s !== 'core'), focus === 'auto' ? 'full' : focus, { ...g, min: minutes, prios: [], noCore: !coreOk }, ctx, minutes, imp);
  }
  function alternatives(id, slot, bench) {
    const s = slot || Object.keys(POOLS).find(k => POOLS[k].includes(id));
    const same = s ? POOLS[s] : [];
    const mus = G[id]?.mus[0];
    const rest = window.EXDB.filter(e => e.mus[0] === mus && !same.includes(e.id)).map(e => e.id);
    return [...same, ...rest].filter(x => x !== id && (bench || !G[x].b));
  }

  /* ---------- programa por bloques ---------- */
  function program(P, level, now = Date.now()) {
    const weeks = P.weeks || 6;
    const n = Math.max(0, Math.round((weekStart(now) - weekStart(P.start)) / WEEK));
    const block = (P.block || 1) + Math.floor(n / weeks), week = n % weeks + 1;
    const ramp = level === 'principiante' ? [3, 3, 2, 2, 2, 2] : [3, 2, 2, 1, 1, 1];
    const deload = week === weeks;
    const rir = deload ? 4 : ramp[Math.min(week - 1, ramp.length - 1)];
    return { block, week, weeks, deload, rir };
  }

  /* ---------- recuperación ---------- */
  const MUSCLES = ['pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'antebrazo', 'trapecio', 'core', 'cuad', 'aductor', 'femoral', 'gluteo', 'pantorrilla'];
  function recovery(sessions, now = Date.now()) {
    const load = Object.fromEntries(MUSCLES.map(m => [m, 0]));
    for (const s of sessions) {
      const h = (now - (s.end || s.start)) / 36e5; if (h > 72 || h < 0) continue;
      const f = 1 - h / 72;
      for (const e of s.entries) {
        const g = G[e.ex]; if (!g) continue;
        const n = e.sets.length;
        g.mus.forEach(m => { load[m] += n * f; }); g.sec.forEach(m => { load[m] += n * f * .5; });
      }
    }
    return Object.fromEntries(MUSCLES.map(m => [m, Math.max(0, Math.min(1, 1 - load[m] / 7))]));
  }
  function weeklySets(sessions, ws) {
    const out = Object.fromEntries(MUSCLES.map(m => [m, 0]));
    for (const s of sessions) {
      if (s.start < ws || s.start >= ws + WEEK) continue;
      for (const e of s.entries) { const g = G[e.ex]; if (!g) continue; const n = e.sets.length; g.mus.forEach(m => { out[m] += n; }); g.sec.forEach(m => { out[m] += n * .5; }); }
    }
    return out;
  }

  /* ---------- XP, niveles y medallas ---------- */
  const TITLES = ['Novato', 'Aprendiz', 'Constante', 'Dedicado', 'Firme', 'Fuerte', 'Sólido', 'Atleta', 'Veterano', 'Imparable', 'Hierro', 'Acero', 'Titanio', 'Élite', 'Maestro', 'Leyenda', 'Mítico', 'Épico', 'Inmortal', 'Olímpico'];
  const need = n => 250 * n * (n - 1) / 2; // XP total para llegar al nivel n
  function levelOf(xp) {
    let n = 1; while (n < 20 && xp >= need(n + 1)) n++;
    const lo = need(n), hi = n < 20 ? need(n + 1) : lo;
    return { n, title: TITLES[n - 1], xp, into: xp - lo, span: hi - lo, pct: n < 20 ? (xp - lo) / (hi - lo) : 1 };
  }
  const sessXp = s => s.xp ?? (60 + 5 * s.entries.reduce((a, e) => a + e.sets.length, 0));
  function stats(S) {
    const ss = S.sessions; let prs = 0, vol = 0; const best = {};
    for (const s of ss) for (const e of s.entries) {
      let top = 0; for (const x of e.sets) { vol += x.w * x.r; top = Math.max(top, x.r <= 1 ? x.w : x.w * (1 + x.r / 30)); }
      if (best[e.ex] !== undefined && top > best[e.ex] + 1e-9) prs++;
      best[e.ex] = Math.max(best[e.ex] ?? 0, top);
    }
    const byWeek = {}; for (const s of ss) { const w = weekStart(s.start); byWeek[w] = (byWeek[w] || 0) + 1; }
    const wks = Object.keys(byWeek).map(Number).sort((a, b) => a - b);
    let streak = 0, cur = 0, prev = null;
    for (const w of wks) { cur = prev !== null && Math.round((w - prev) / WEEK) === 1 ? cur + 1 : 1; streak = Math.max(streak, cur); prev = w; }
    const perfect = wks.filter(w => byWeek[w] >= (S.goals.days || 3)).length;
    const xp = ss.reduce((a, s) => a + sessXp(s), 0);
    return { n: ss.length, prs, vol, streak, perfect, xp, lvl: levelOf(xp) };
  }
  const MEDALS = [
    ['n', 'Entrenos', [[1, 'Primer paso'], [10, 'En marcha'], [50, 'Hábito'], [100, 'Centenario'], [250, 'Incansable']], v => `${v} entreno${v > 1 ? 's' : ''}`],
    ['streak', 'Racha', [[2, 'Dos seguidas'], [4, 'Un mes firme'], [8, 'Dos meses'], [12, 'Trimestre'], [26, 'Medio año']], v => `${v} semanas seguidas`],
    ['prs', 'Récords', [[1, 'Primer récord'], [10, 'Rompe-récords'], [25, 'Imparable'], [50, 'Leyenda']], v => `${v} récords personales`],
    ['vol', 'Volumen', [[10000, 'Diez mil'], [50000, 'Cincuenta mil'], [100000, 'Cien mil'], [250000, 'Montaña'], [500000, 'Coloso']], v => `${(v / 1000)}k de volumen total`],
    ['perfect', 'Semanas perfectas', [[1, 'Semana perfecta'], [4, 'Cuatro perfectas'], [12, 'Doce perfectas']], v => `${v} semana${v > 1 ? 's' : ''} cumpliendo tu meta`]
  ];
  const TIER = ['bronce', 'plata', 'oro', 'platino', 'diamante'];
  function medals(st) {
    const out = [];
    for (const [k, cat, tiers, desc] of MEDALS) tiers.forEach(([v, name], i) => out.push({ id: k + v, cat, name, desc: desc(v), tier: TIER[i], got: st[k] >= v }));
    return out;
  }

  return { POOLS, SLOTNAME, GOALS, LEVELS, SPLITNAME, PRIOS, MUSCLES, estimate, generate, quick, alternatives, program, recovery, weeklySets, stats, medals, levelOf, sessXp, weekStart };
})();
