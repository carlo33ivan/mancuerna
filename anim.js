'use strict';
/* Motor de animación de ejercicios: figura 2D con cinemática directa (ángulos)
   e inversa (objetivos de mano/pie). Ángulos absolutos: 0 = arriba, 90 = adelante/derecha,
   180 = abajo, -90 = atrás/izquierda. Cada ejercicio define pose A (estirado/abajo)
   y pose B (contraído/arriba); la figura va A→B rápido y B→A lento. */
window.ANIM = (() => {
  const L = { to: 46, th: 36, sh: 36, ua: 25, fa: 23, hd: 13, hr: 7.5, sw: 13, hw: 8, ft: 11 };
  const D = Math.PI / 180;
  const dir = a => [Math.sin(a * D), -Math.cos(a * D)];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const lerp = (a, b, t) => {
    if (b === undefined) return a;
    if (typeof a === 'number') return a + (b - a) * t;
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], t));
    if (a && typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a ? lerp(a[k], b[k], t) : b[k]; return o; }
    return t < .5 ? a : b;
  };

  function ik(p0, p2, l1, l2, pick, cx) {
    const dx = p2[0] - p0[0], dy = p2[1] - p0[1], d = Math.hypot(dx, dy) || 1e-6;
    const dd = Math.min(l1 + l2 - .01, Math.max(Math.abs(l1 - l2) + .01, d));
    const ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const mx = p0[0] + ux * a, my = p0[1] + uy * a;
    const c1 = [mx - uy * h, my + ux * h], c2 = [mx + uy * h, my - ux * h];
    const f = { fwd: p => p[0], back: p => -p[0], down: p => p[1], up: p => -p[1], out: p => Math.abs(p[0] - cx), in: p => -Math.abs(p[0] - cx) }[pick || 'fwd'];
    return [f(c1) >= f(c2) ? c1 : c2, [p0[0] + ux * dd, p0[1] + uy * dd]];
  }
  function limb(base, s, l1, l2, ctx) {
    const s1 = (s.s1 ?? s.s ?? 1), s2 = (s.s2 ?? s.s ?? 1);
    if (s.to || s.hip) {
      const tg = s.hip ? [ctx.hip[0] + s.hip[0], ctx.hip[1] + s.hip[1]] : s.to;
      const [m, e] = ik(base, tg, l1 * s1, l2 * s2, s.k, ctx.cx);
      return [base, m, e];
    }
    let [a1, a2] = s.a; if (s.r) { a1 += ctx.t; a2 += ctx.t; }
    const m = add(base, a1, l1 * s1); return [base, m, add(m, a2, l2 * s2)];
  }
  const mirror = s => s.a ? { ...s, a: s.a.map(x => -x) } : { ...s, to: s.to ? [2 * MIRX - s.to[0], s.to[1]] : s.to, hip: s.hip ? [-s.hip[0], s.hip[1]] : s.hip, fa: s.fa !== undefined ? -s.fa : undefined };
  let MIRX = 100;
  const footOf = (leg, s, front, side) => {
    if (s.toe) return s.toe;
    const sa = Math.atan2(leg[2][0] - leg[1][0], -(leg[2][1] - leg[1][1])) / D;
    const fa = s.fa ?? (front ? side * 100 : (s.to ? 100 : sa - 90));
    return add(leg[2], fa, front ? 6 : L.ft);
  };

  /* Devuelve primitivas de dibujo para una pose */
  function build(p, view) {
    const out = { back: [], body: [], front: [], db: [], pts: [] };
    const hip = p.hip, t = p.t || 0;
    if (view === 'front' || view === 'top') {
      MIRX = hip[0];
      const N = add(hip, t, L.to * (p.tl || 1));
      const shR = add(add(N, t + 90, L.sw), t, p.shr || 0), shL = add(add(N, t - 90, L.sw), t, p.shr || 0);
      const hR = add(hip, t + 90, L.hw), hL = add(hip, t - 90, L.hw), head = add(N, t, L.hd);
      const ctx = { hip, t, cx: hip[0] };
      const aR = p.a || { a: [175, 178] }, aL = p.aL || mirror(aR);
      const lR = p.l || { to: [hip[0] + 10, 156], k: 'out' }, lL = p.lL || mirror(lR);
      const legR = limb(hR, lR, L.th * (p.ts || 1), L.sh, ctx), legL = limb(hL, lL, L.th * (p.ts || 1), L.sh, ctx);
      const armR = limb(shR, aR, L.ua, L.fa, ctx), armL = limb(shL, aL, L.ua, L.fa, ctx);
      out.body.push({ leg: [...legR, footOf(legR, lR, true, 1)] }, { leg: [...legL, footOf(legL, lL, true, -1)] });
      out.body.push({ torso: [shR, shL, hL, hR] }, { neck: [N, head] }, { head });
      out.front.push({ arm: armR }, { arm: armL });
      out.hands = { R: armR[2], L: armL[2], N: armR[2], F: armL[2], hip };
      out.pts.push(...legR, ...legL, ...armR, ...armL, shR, shL, [head[0], head[1] - L.hr], [head[0] - L.hr, head[1]], [head[0] + L.hr, head[1]]);
    } else {
      const sh = add(hip, t, L.to * (p.tl || 1)), head = add(sh, t + (p.ht || 0), L.hd);
      const ctx = { hip, t, cx: hip[0] };
      const an = p.an || { a: [180, 180] }, af = p.af || an;
      const ln = p.ln || { to: [100, 156] }, lf = p.lf || ln;
      const o = [-2.5, -2];
      const fs = [sh[0] + o[0], sh[1] + o[1]], fh = [hip[0] + o[0], hip[1] + o[1]];
      const legN = limb(hip, ln, L.th, L.sh, ctx), legF = limb(fh, lf, L.th, L.sh, { ...ctx, hip: fh });
      const armN = limb(sh, an, L.ua, L.fa, ctx), armF = limb(fs, af, L.ua, L.fa, ctx);
      out.back.push({ leg: [...legF, footOf(legF, lf)] }, { arm: armF });
      out.body.push({ storso: [hip, sh] }, { head });
      out.front.push({ leg: [...legN, footOf(legN, ln)] }, { arm: armN });
      out.hands = { N: armN[2], F: armF[2], R: armN[2], L: armF[2], hip };
      out.pts.push(...legN, ...legF, ...armN, ...armF, [head[0], head[1] - L.hr], [head[0] - L.hr, head[1]], [head[0] + L.hr, head[1]], [head[0], head[1] + L.hr]);
    }
    return out;
  }

  const f1 = n => n.toFixed(1);
  const pl = pts => pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' ');
  function dumbbell(c, style, ang = 0) {
    if (style === 'bar' || style === 'vbar') {
      const r = style === 'vbar' ? 90 : ang;
      return `<g transform="translate(${f1(c[0])},${f1(c[1])}) rotate(${r})"><rect x="-10" y="-1.8" width="20" height="3.6" rx="1.5" class="dbh"/><rect x="-12" y="-6.5" width="5" height="13" rx="1.5" class="dbp"/><rect x="7" y="-6.5" width="5" height="13" rx="1.5" class="dbp"/></g>`;
    }
    return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="6.8" class="dbp"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="2.2" class="dbh"/>`;
  }
  function draw(spec, pose) {
    const b = build(pose, spec.view);
    const seg = (pts, cls) => `<polyline points="${pl(pts)}" class="${cls}"/>`;
    let s = '';
    for (const pr of spec.props || []) {
      if (pr.pad) { const [x1, y1, x2, y2] = pr.pad; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="pad"/>`; if (pr.legs !== false) for (const [x, y] of [[x1, y1], [x2, y2]]) if (y < 156) s += `<line x1="${x}" y1="${y + 3}" x2="${x}" y2="160" class="pleg"/>`; }
      if (pr.box) { const [x, y, w] = pr.box; s += `<rect x="${x}" y="${y}" width="${w}" height="${160 - y}" rx="2" class="box"/>`; }
      if (pr.rect) { const [x, y, w, h] = pr.rect; s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="box"/>`; }
    }
    const part = (q, back) => {
      if (q.leg) return seg(q.leg, back ? 'lb far' : 'lb');
      if (q.arm) return seg(q.arm, back ? 'lb far arm' : 'lb arm');
      if (q.storso) return seg(q.storso, 'tor');
      if (q.torso) return `<polygon points="${pl(q.torso)}" class="ftor"/>`;
      if (q.neck) return seg(q.neck, 'lb');
      if (q.head) return `<circle cx="${f1(q.head[0])}" cy="${f1(q.head[1])}" r="${L.hr}" class="hd"/>`;
      return '';
    };
    s += b.back.map(q => part(q, true)).join('') + b.body.map(q => part(q)).join('') + b.front.map(q => part(q)).join('');
    const h = b.hands, at = spec.dbAt || 'hands', st = spec.db || 'disc';
    const mid = [(h.R[0] + h.L[0]) / 2, (h.R[1] + h.L[1]) / 2];
    if (at === 'hands' && (spec.view === 'front' || spec.view === 'top')) s += dumbbell(h.R, st) + dumbbell(h.L, st);
    else if (at === 'hands') s = s.replace(/(<polyline[^>]*class="lb far arm"\/>)/, m => m + dumbbell(h.F, st)) + dumbbell(h.N, st);
    else if (at === 'near' || at === 'R') s += dumbbell(h.R, st);
    else if (at === 'L') s += dumbbell(h.L, st);
    else if (at === 'mid') s += dumbbell(mid, st);
    else if (at === 'hip') s += dumbbell([h.hip[0], h.hip[1] - 7], st);
    return { svg: s, pts: b.pts };
  }

  function bbox(spec) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    for (let i = 0; i <= 10; i++) for (const q of draw(spec, lerp(spec.A, spec.B, i / 10)).pts) grow(q[0], q[1]);
    for (const pr of spec.props || []) { if (pr.pad) { grow(pr.pad[0], pr.pad[1]); grow(pr.pad[2], pr.pad[3]); } if (pr.box) { grow(pr.box[0], pr.box[1]); grow(pr.box[0] + pr.box[2], 160); } if (pr.rect) { grow(pr.rect[0], pr.rect[1]); grow(pr.rect[0] + pr.rect[2], pr.rect[1] + pr.rect[3]); } }
    if (spec.view !== 'top') grow(x0, 160);
    const pad = 12; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const w = Math.max(x1 - x0, 150), h = Math.max(y1 - y0, 150), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function phase(ms, sym) {
    const up = sym ? 1300 : 1000, h1 = sym ? 300 : 350, dn = sym ? 1300 : 1700, h2 = sym ? 300 : 450, T = up + h1 + dn + h2;
    const m = ms % T;
    if (m < up) return ease(m / up);
    if (m < up + h1) return 1;
    if (m < up + h1 + dn) return 1 - ease((m - up - h1) / dn);
    return 0;
  }

  /* Monta la animación en un <svg>. Devuelve función para detenerla. */
  function mount(svg, spec) {
    const [vx, vy, vw, vh] = bbox(spec);
    svg.setAttribute('viewBox', `${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`);
    const floor = spec.view === 'top' ? '' : `<line x1="${vx}" y1="160" x2="${vx + vw}" y2="160" class="flr"/>`;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, t0 = performance.now(), last = -1, run = true;
    const frame = now => {
      if (!run || !svg.isConnected) return;
      const p = still ? 1 : phase(now - t0, spec.sym);
      if (Math.abs(p - last) > .004) { svg.innerHTML = floor + draw(spec, lerp(spec.A, spec.B, p)).svg; last = p; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { run = false; cancelAnimationFrame(raf); };
  }
  function still(svg, spec, p = 1) {
    const [vx, vy, vw, vh] = bbox(spec);
    svg.setAttribute('viewBox', `${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`);
    svg.innerHTML = (spec.view === 'top' ? '' : `<line x1="${vx}" y1="160" x2="${vx + vw}" y2="160" class="flr"/>`) + draw(spec, lerp(spec.A, spec.B, p)).svg;
  }
  return { mount, still };
})();
