/* =========================================================
   Bërthama: formatimi, animacionet, analizuesi i shprehjeve
   dhe motori i vizatimit të grafikëve (canvas).
   ========================================================= */
window.M = window.M || {};
(function (M) {
  'use strict';

  /* ---------- Ndihmës të përgjithshëm ---------- */
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  M.reduced = () => rm.matches;

  // Numër -> tekst shqip (presje dhjetore, minus i vërtetë)
  M.fmt = (v, d = 2) => {
    if (v === Infinity) return '+∞';
    if (v === -Infinity) return '−∞';
    if (!isFinite(v)) return '—';
    let r = Math.round(v * 10 ** d) / 10 ** d;
    if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0;
    return String(r).replace('.', ',').replace('-', '−');
  };
  M.pt = (x, y) => `(${M.fmt(x)}; ${M.fmt(y)})`;
  M.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.$ = (s, r = document) => r.querySelector(s);
  M.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  M.ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Animacion i thjeshtë me requestAnimationFrame. Kthen funksion ndalimi.
  M.animate = (dur, step, done) => {
    if (M.reduced() || dur <= 0) { step(1); done && done(); return () => {}; }
    let start = null, stop = false;
    const tick = ts => {
      if (stop) return;
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / dur);
      step(M.ease(t), t);
      if (t < 1) requestAnimationFrame(tick); else done && done();
    };
    requestAnimationFrame(tick);
    return () => { stop = true; };
  };

  M.store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* pa ruajtje */ } }
  };

  /* ---------- Analizuesi i shprehjeve matematikore ----------
     Pranon: + − * / ^, kllapa, |x|, 2x (shumëzim i nënkuptuar),
     sin cos tan sqrt √ abs ln log exp, pi π, e, x², x³, presje dhjetore. */
  const FUN = {
    sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs,
    ln: Math.log, log: Math.log10, exp: Math.exp, cbrt: Math.cbrt
  };
  const NAMES = ['sqrt', 'cbrt', 'sin', 'cos', 'tan', 'abs', 'exp', 'log', 'ln', 'pi', 'e', 'x'];

  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/[−–—]/g, '-').replace(/[·×∙⋅]/g, '*').replace(/[÷:]/g, '/')
      .replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt')
      .replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, '')
      .replace(/^(y|f\(x\)|g\(x\)|h\(x\))=/, '');
  }

  function tokenize(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (num) { out.push({ t: 'num', v: parseFloat(num[1]) }); i += num[1].length; continue; }
      if ('+-*/^()|'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
      const name = NAMES.find(n => s.startsWith(n, i));
      if (name) {
        if (name === 'x') out.push({ t: 'x' });
        else if (name === 'pi') out.push({ t: 'num', v: Math.PI });
        else if (name === 'e') out.push({ t: 'num', v: Math.E });
        else out.push({ t: 'fn', v: name });
        i += name.length; continue;
      }
      throw new Error(`Simbol i panjohur: "${ch}"`);
    }
    return out;
  }

  M.parse = src => {
    const s = normalize(src);
    if (!s) throw new Error('Shkruani një shprehje.');
    const tk = tokenize(s);
    let i = 0, bar = 0;
    const peek = () => tk[i];
    const isOp = v => tk[i] && tk[i].t === 'op' && tk[i].v === v;
    const expect = v => { if (!isOp(v)) throw new Error(v === ')' ? 'Mungon kllapa ")".' : 'Mungon shenja "|".'); i++; };
    const startsPrimary = () => {
      const t = peek();
      if (!t) return false;
      if (t.t !== 'op') return true;
      return t.v === '(' || (t.v === '|' && bar === 0);
    };
    function expr() {
      let a = term();
      while (isOp('+') || isOp('-')) {
        const o = tk[i++].v, l = a, r = term();
        a = o === '+' ? x => l(x) + r(x) : x => l(x) - r(x);
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        if (isOp('*') || isOp('/')) {
          const o = tk[i++].v, l = a, r = unary();
          a = o === '*' ? x => l(x) * r(x) : x => l(x) / r(x);
        } else if (startsPrimary()) {
          const l = a, r = power();
          a = x => l(x) * r(x);
        } else break;
      }
      return a;
    }
    function unary() {
      if (isOp('-')) { i++; const a = unary(); return x => -a(x); }
      if (isOp('+')) { i++; return unary(); }
      return power();
    }
    function power() {
      const b = primary();
      if (isOp('^')) { i++; const e = unary(); return x => Math.pow(b(x), e(x)); }
      return b;
    }
    function primary() {
      const t = tk[i++];
      if (!t) throw new Error('Shprehja nuk është e plotë.');
      if (t.t === 'num') { const v = t.v; return () => v; }
      if (t.t === 'x') return x => x;
      if (t.t === 'fn') {
        const F = FUN[t.v];
        let a;
        if (isOp('(')) { i++; a = expr(); expect(')'); } else a = power();
        return x => F(a(x));
      }
      if (t.v === '(') { const a = expr(); expect(')'); return a; }
      if (t.v === '|') { bar++; const a = expr(); expect('|'); bar--; return x => Math.abs(a(x)); }
      throw new Error(`Simbol i papritur: "${t.v}"`);
    }
    const f = expr();
    if (i < tk.length) throw new Error(`Simbol i papritur: "${tk[i].v ?? 'x'}"`);
    return f;
  };

  // Vlerëson një përgjigje numerike të shkruar nga nxënësi ("3/2", "-1,5", "√2")
  M.num = s => {
    const str = String(s).trim();
    if (!str || /x/i.test(str.replace(/exp/gi, ''))) return NaN;
    try { return M.parse(str)(0); } catch (e) { return NaN; }
  };

  /* ---------- Analiza numerike e funksionit ---------- */
  M.analyze = (f, a = -100, b = 100, n = 8000) => {
    const xs = [], ys = [];
    for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; xs.push(x); ys.push(f(x)); }
    const ok = v => isFinite(v);
    const jump = k => ok(ys[k]) && ok(ys[k + 1]) && Math.sign(ys[k]) !== Math.sign(ys[k + 1]) && Math.abs(ys[k + 1] - ys[k]) > 20;
    const zeros = [], extrema = [];
    const addZero = z => { if (!zeros.some(q => Math.abs(q - z) < 1e-5)) zeros.push(Math.abs(z) < 1e-9 ? 0 : z); };
    for (let k = 0; k < n; k++) {
      const y0 = ys[k], y1 = ys[k + 1];
      if (y0 === 0) { addZero(xs[k]); continue; }
      if (ok(y0) && ok(y1) && y0 * y1 < 0 && !jump(k)) {
        let lo = xs[k], hi = xs[k + 1], flo = y0;
        for (let it = 0; it < 60; it++) {
          const mid = (lo + hi) / 2, fm = f(mid);
          if (fm * flo <= 0) hi = mid; else { lo = mid; flo = fm; }
        }
        const r = (lo + hi) / 2;
        if (Math.abs(f(r)) < 1e-6) addZero(Math.round(r * 1e9) / 1e9);
      }
    }
    for (let k = 1; k < n; k++) {
      const y0 = ys[k - 1], y1 = ys[k], y2 = ys[k + 1];
      if (!ok(y0) || !ok(y1) || !ok(y2) || jump(k - 1) || jump(k)) continue;
      const d1 = y1 - y0, d2 = y2 - y1;
      if (d1 * d2 < 0 || (d1 !== 0 && d2 === 0 && k + 2 <= n && (ys[k + 2] - y2) * d1 < 0)) {
        const max = d1 > 0;
        let lo = xs[k - 1], hi = xs[k + 1];
        for (let it = 0; it < 80; it++) {
          const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
          if ((f(m1) < f(m2)) === max) lo = m1; else hi = m2;
        }
        let x = (lo + hi) / 2;
        if (Math.abs(x - Math.round(x * 1e4) / 1e4) < 1e-5) x = Math.round(x * 1e4) / 1e4;
        const y = f(x);
        extrema.push({ x, y, type: max ? 'max' : 'min' });
        if (Math.abs(y) < 1e-7) addZero(Math.round(x * 1e6) / 1e6);
      }
    }
    zeros.sort((p, q) => p - q);
    // Intervalet e monotonisë
    const mono = [];
    let cur = null;
    for (let k = 0; k < n; k++) {
      if (!ok(ys[k]) || !ok(ys[k + 1]) || jump(k)) { if (cur) { mono.push(cur); cur = null; } continue; }
      const d = ys[k + 1] - ys[k];
      const dir = Math.abs(d) < 1e-12 ? 'const' : d > 0 ? 'up' : 'down';
      if (cur && cur.dir === dir) cur.to = xs[k + 1];
      else { if (cur) mono.push(cur); cur = { from: xs[k], to: xs[k + 1], dir }; }
    }
    if (cur) mono.push(cur);
    // Ngjit skajet te ekstremumet e sakta
    mono.forEach((m, j) => {
      const e = extrema.find(q => Math.abs(q.x - m.to) < (b - a) / n * 2);
      if (e && mono[j + 1]) { m.to = e.x; mono[j + 1].from = e.x; }
    });
    return { zeros, extrema, mono, a, b };
  };

  M.parity = f => {
    const xs = [0.37, 0.91, 1.3, 1.77, 2.4, 3.1];
    let even = true, odd = true;
    for (const x of xs) {
      const p = f(x), q = f(-x);
      if (!isFinite(p) || !isFinite(q)) { if (isFinite(p) !== isFinite(q)) return 'none'; continue; }
      const tol = 1e-9 * (1 + Math.abs(p));
      if (Math.abs(q - p) > tol) even = false;
      if (Math.abs(q + p) > tol) odd = false;
    }
    if (even && odd) return 'both';
    return even ? 'even' : odd ? 'odd' : 'neither';
  };

  /* ---------- Motori i grafikëve ---------- */
  M.plots = [];
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  M.color = css;

  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  class Plot {
    constructor(canvas, o = {}) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ pan: false, trace: false, ticks: true, theme: null }, o);
      this.v = Object.assign({ xmin: -6, xmax: 6, ymin: -4, ymax: 4 }, o.view || {});
      this.home = Object.assign({}, this.v);
      this.items = [];
      this.tr = null;
      this.w = canvas.clientWidth || 300;
      this.h = canvas.clientHeight || 200;
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
      if (this.o.pan) this.enablePan();
      if (this.o.trace) this.enableTrace();
      M.plots.push(this);
    }
    setView(v, home) { Object.assign(this.v, v); if (home) this.home = Object.assign({}, this.v); this.draw(); }
    reset() { this.v = Object.assign({}, this.home); this.draw(); }
    resize() {
      const r = this.c.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = window.devicePixelRatio || 1;
      this.w = r.width; this.h = r.height;
      this.c.width = Math.round(r.width * dpr);
      this.c.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }
    X(x) { return (x - this.v.xmin) / (this.v.xmax - this.v.xmin) * this.w; }
    Y(y) { return this.h - (y - this.v.ymin) / (this.v.ymax - this.v.ymin) * this.h; }
    wx(px) { return this.v.xmin + px / this.w * (this.v.xmax - this.v.xmin); }
    wy(py) { return this.v.ymin + (this.h - py) / this.h * (this.v.ymax - this.v.ymin); }
    set(items) { this.items = items; this.draw(); }
    add(...it) { this.items.push(...it); this.draw(); }
    theme() {
      const t = this.o.theme || {};
      return {
        bg: t.bg || css('--plot-bg'), grid: t.grid || css('--grid'), grid2: t.grid2 || css('--grid2'),
        axis: t.axis || css('--axis'), text: t.text || css('--muted'), ink: t.ink || css('--ink')
      };
    }
    draw() {
      const { ctx, w, h, v } = this;
      if (!w || !h) return;
      const T = this.th = this.theme();
      ctx.clearRect(0, 0, w, h);
      if (T.bg && T.bg !== 'transparent') { ctx.fillStyle = T.bg; ctx.fillRect(0, 0, w, h); }
      const sx = niceStep((v.xmax - v.xmin) / Math.max(2, w / 70));
      const sy = niceStep((v.ymax - v.ymin) / Math.max(2, h / 55));
      // rrjeti i imët
      ctx.lineWidth = 1;
      ctx.strokeStyle = T.grid;
      ctx.beginPath();
      const msx = sx / 5, msy = sy / 5;
      if (this.X(msx) - this.X(0) > 7) for (let x = Math.ceil(v.xmin / msx) * msx; x <= v.xmax; x += msx) { const p = Math.round(this.X(x)) + .5; ctx.moveTo(p, 0); ctx.lineTo(p, h); }
      if (this.Y(0) - this.Y(msy) > 7) for (let y = Math.ceil(v.ymin / msy) * msy; y <= v.ymax; y += msy) { const p = Math.round(this.Y(y)) + .5; ctx.moveTo(0, p); ctx.lineTo(w, p); }
      ctx.stroke();
      ctx.strokeStyle = T.grid2;
      ctx.beginPath();
      for (let x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) { const p = Math.round(this.X(x)) + .5; ctx.moveTo(p, 0); ctx.lineTo(p, h); }
      for (let y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) { const p = Math.round(this.Y(y)) + .5; ctx.moveTo(0, p); ctx.lineTo(w, p); }
      ctx.stroke();
      // boshtet
      const ox = Math.min(w - 1, Math.max(0, this.X(0))), oy = Math.min(h - 1, Math.max(0, this.Y(0)));
      ctx.strokeStyle = T.axis; ctx.fillStyle = T.axis; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, h); ctx.lineTo(ox, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w, oy); ctx.lineTo(w - 9, oy - 4.5); ctx.lineTo(w - 9, oy + 4.5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox - 4.5, 9); ctx.lineTo(ox + 4.5, 9); ctx.fill();
      ctx.font = 'italic 15px "STIX Two Text", Georgia, serif';
      ctx.fillText('x', w - 14, oy - 9 < 12 ? oy + 20 : oy - 9);
      ctx.fillText('y', ox + 9 > w - 14 ? ox - 16 : ox + 9, 14);
      if (this.o.ticks) {
        ctx.fillStyle = T.text;
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif';
        const dec = s => Math.max(0, -Math.floor(Math.log10(s) + 1e-9));
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        const ly = oy + 5 > h - 16 ? oy - 18 : oy + 5;
        for (let x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) {
          if (Math.abs(x) < sx / 2) continue;
          const p = this.X(x); if (p < 12 || p > w - 20) continue;
          ctx.fillText(M.fmt(x, dec(sx)), p, ly);
          ctx.fillRect(p - .5, oy - 3, 1, 6);
        }
        ctx.textAlign = ox + 8 > w - 30 ? 'right' : 'left'; ctx.textBaseline = 'middle';
        const lx = ox + 8 > w - 30 ? ox - 7 : ox + 7;
        for (let y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) {
          if (Math.abs(y) < sy / 2) continue;
          const p = this.Y(y); if (p < 18 || p > h - 10) continue;
          ctx.fillText(M.fmt(y, dec(sy)), lx, p);
          ctx.fillRect(ox - 3, p - .5, 6, 1);
        }
        if (this.X(0) > 0 && this.X(0) < w && this.Y(0) > 0 && this.Y(0) < h) {
          ctx.textAlign = 'right'; ctx.textBaseline = 'top';
          ctx.fillText('O', ox - 5, oy + 4);
        }
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for (const it of this.items) this.drawItem(it);
      if (this.o.overlay) this.o.overlay(ctx, this);
      if (this.tr) this.drawTrace();
    }
    col(c) { return c && c.startsWith('--') ? css(c) : c || css('--c1'); }
    drawItem(it) {
      const { ctx } = this;
      if (it.hidden) return;
      ctx.save();
      ctx.globalAlpha = it.alpha ?? 1;
      const color = this.col(it.color);
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = it.width || 2.5;
      ctx.setLineDash(it.dash || []);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      switch (it.type) {
        case 'fn': this.drawFn(it); break;
        case 'shade': this.drawShade(it, color); break;
        case 'pt': {
          const x = this.X(it.x), y = this.Y(it.y);
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(x, y, it.r || 5, 0, Math.PI * 2);
          if (it.hollow) { ctx.fillStyle = this.th.bg || '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
          else { ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = this.th.bg && this.th.bg !== 'transparent' ? this.th.bg : '#fff'; ctx.stroke(); }
          if (it.label) this.label(it.label, x, y, color, it.pos);
          break;
        }
        case 'seg': {
          const x1 = this.X(it.x1), y1 = this.Y(it.y1), x2 = this.X(it.x2), y2 = this.Y(it.y2);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          if (it.arrow) {
            const a = Math.atan2(y2 - y1, x2 - x1), L = 10;
            ctx.setLineDash([]);
            ctx.beginPath(); ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - L * Math.cos(a - .4), y2 - L * Math.sin(a - .4));
            ctx.lineTo(x2 - L * Math.cos(a + .4), y2 - L * Math.sin(a + .4));
            ctx.closePath(); ctx.fill();
          }
          if (it.label) this.label(it.label, (x1 + x2) / 2, (y1 + y2) / 2, color, it.pos);
          break;
        }
        case 'vline': { const x = this.X(it.x); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.h); ctx.stroke(); if (it.label) this.label(it.label, x, 14, color, 'r'); break; }
        case 'hline': { const y = this.Y(it.y); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.w, y); ctx.stroke(); if (it.label) this.label(it.label, this.w - 8, y, color, 'tl'); break; }
        case 'text': this.label(it.text, this.X(it.x), this.Y(it.y), color, it.pos || 'c', it.size); break;
      }
      ctx.restore();
    }
    label(text, x, y, color, pos = 'tr', size = 13) {
      const { ctx } = this;
      ctx.save();
      ctx.setLineDash([]);
      ctx.font = `600 ${size}px "Source Sans 3", system-ui, sans-serif`;
      const tw = ctx.measureText(text).width, pad = 4, bh = size + 6;
      let lx = x + 8, ly = y - bh - 6;
      if (pos === 'r') { lx = x + 8; ly = y - bh / 2; }
      if (pos === 'l') { lx = x - tw - 2 * pad - 8; ly = y - bh / 2; }
      if (pos === 'br') { lx = x + 8; ly = y + 8; }
      if (pos === 'tl') { lx = x - tw - 2 * pad - 8; ly = y - bh - 6; }
      if (pos === 'bl') { lx = x - tw - 2 * pad - 8; ly = y + 8; }
      if (pos === 'c') { lx = x - tw / 2 - pad; ly = y - bh / 2; }
      lx = Math.max(2, Math.min(this.w - tw - 2 * pad - 2, lx));
      ly = Math.max(2, Math.min(this.h - bh - 2, ly));
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = this.th.bg && this.th.bg !== 'transparent' ? this.th.bg : 'rgba(10,16,60,.75)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(lx, ly, tw + 2 * pad, bh, 5); else ctx.rect(lx, ly, tw + 2 * pad, bh);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.textBaseline = 'middle';
      ctx.fillText(text, lx + pad, ly + bh / 2 + 1);
      ctx.restore();
    }
    path(f, from, to, progress = 1) {
      // Kthen listë segmentesh [[x,y],...] të prera në asimptota
      const a = Math.max(from ?? this.v.xmin, this.v.xmin), b = Math.min(to ?? this.v.xmax, this.v.xmax);
      if (b <= a) return [];
      const pa = this.X(a), pb = pa + (this.X(b) - pa) * progress;
      const segs = [];
      let seg = [], prev = null;
      const H = this.h;
      for (let px = pa; px <= pb + 0.001; px += 1) {
        const x = this.wx(Math.min(px, pb));
        const y = f(x);
        if (!isFinite(y)) { if (seg.length) segs.push(seg); seg = []; prev = null; continue; }
        let py = this.Y(y);
        if (prev !== null && Math.abs(py - prev) > H * 1.5 && (py < -H || py > 2 * H || prev < -H || prev > 2 * H)) {
          if (seg.length) segs.push(seg); seg = [];
        }
        py = Math.max(-5 * H, Math.min(6 * H, py));
        seg.push([px, py]); prev = py;
      }
      if (seg.length) segs.push(seg);
      return segs;
    }
    drawFn(it) {
      const { ctx } = this;
      const segs = this.path(it.f, it.from, it.to, it.progress ?? 1);
      ctx.beginPath();
      for (const s of segs) { s.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
      ctx.stroke();
      if (it.label && segs.length) {
        let lx = it.labelX;
        const f = it.f;
        if (lx === undefined) {
          // gjej një pikë të dukshme afër skajit të djathtë
          for (let px = this.w * 0.82; px > this.w * 0.2; px -= 6) { const y = this.Y(f(this.wx(px))); if (y > 22 && y < this.h - 22) { lx = this.wx(px); break; } }
        }
        if (lx !== undefined && isFinite(f(lx))) this.label(it.label, this.X(lx), this.Y(f(lx)), this.col(it.color), it.pos || 'tl');
      }
    }
    drawShade(it, color) {
      const { ctx } = this;
      const y0 = this.Y(0);
      const segs = this.path(it.f, it.from, it.to);
      ctx.globalAlpha = it.alpha ?? 0.22;
      for (const s of segs) {
        ctx.beginPath();
        ctx.moveTo(s[0][0], y0);
        for (const [x, y] of s) {
          let yy = y;
          if (it.mode === 'pos') yy = Math.min(y, y0);
          if (it.mode === 'neg') yy = Math.max(y, y0);
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(s[s.length - 1][0], y0);
        ctx.closePath(); ctx.fill();
      }
    }
    enablePan() {
      const c = this.c;
      let drag = null;
      c.style.touchAction = 'none';
      c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, v: Object.assign({}, this.v) }; c.setPointerCapture(e.pointerId); c.classList.add('grabbing'); });
      c.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = (e.clientX - drag.x) / this.w * (drag.v.xmax - drag.v.xmin);
        const dy = (e.clientY - drag.y) / this.h * (drag.v.ymax - drag.v.ymin);
        Object.assign(this.v, { xmin: drag.v.xmin - dx, xmax: drag.v.xmax - dx, ymin: drag.v.ymin + dy, ymax: drag.v.ymax + dy });
        this.draw();
      });
      const end = () => { drag = null; c.classList.remove('grabbing'); };
      c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
      c.addEventListener('wheel', e => {
        e.preventDefault();
        const r = c.getBoundingClientRect();
        this.zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, this.wx(e.clientX - r.left), this.wy(e.clientY - r.top));
      }, { passive: false });
    }
    zoom(k, cx, cy) {
      const v = this.v;
      cx = cx ?? (v.xmin + v.xmax) / 2; cy = cy ?? (v.ymin + v.ymax) / 2;
      Object.assign(v, { xmin: cx + (v.xmin - cx) * k, xmax: cx + (v.xmax - cx) * k, ymin: cy + (v.ymin - cy) * k, ymax: cy + (v.ymax - cy) * k });
      this.draw();
    }
    enableTrace() {
      const c = this.c;
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = this.wx(e.clientX - r.left), py = e.clientY - r.top;
        let best = null;
        for (const it of this.items) {
          if (it.type !== 'fn' || it.trace === false || it.hidden) continue;
          if ((it.from !== undefined && x < it.from) || (it.to !== undefined && x > it.to)) continue;
          const y = it.f(x);
          if (!isFinite(y)) continue;
          const d = Math.abs(this.Y(y) - py);
          if (!best || d < best.d) best = { d, x, y, color: this.col(it.color), name: it.name };
        }
        this.tr = best;
        this.draw();
        this.o.onTrace && this.o.onTrace(best);
      });
      c.addEventListener('pointerleave', () => { this.tr = null; this.draw(); this.o.onTrace && this.o.onTrace(null); });
    }
    drawTrace() {
      const { ctx } = this, t = this.tr;
      const x = this.X(t.x), y = this.Y(t.y);
      if (y < -20 || y > this.h + 20) return;
      ctx.save();
      ctx.strokeStyle = t.color; ctx.globalAlpha = .7; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, this.Y(0)); ctx.moveTo(x, y); ctx.lineTo(this.X(0), y); ctx.stroke();
      ctx.restore();
      this.drawItem({ type: 'pt', x: t.x, y: t.y, color: t.color, r: 5.5 });
      this.label((t.name ? t.name + ' ' : '') + M.pt(t.x, t.y), x, y, t.color, 'tr');
    }
  }
  M.Plot = Plot;

  const redrawAll = () => M.plots.forEach(p => p.draw());
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redrawAll);
  new MutationObserver(redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redrawAll);
})(window.M);
