/* Kapitujt 2–5: vetitë, llojet, transformimet dhe laboratori */
(function (M) {
  'use strict';
  const { $, $$, fmt, pt, esc } = M;
  const INF = 99.9;

  // Intervali si tekst: (−∞; 2], [1; 3) ...
  const iv = (a, b, ca, cb) => `${a <= -INF ? '(−∞' : (ca ? '[' : '(') + fmt(a)}; ${b >= INF ? '+∞)' : fmt(b) + (cb ? ']' : ')')}`;
  const snap = v => { const r = Math.round(v * 2) / 2; return Math.abs(r - v) < 0.04 ? r : v; };
  const list = (arr, n = 4) => arr.slice(0, n).join(' ∪ ') + (arr.length > n ? ' ∪ …' : '');

  // Intervalet ku f > 0 dhe f < 0 (përafrim numerik)
  function signIntervals(f, zeros) {
    const a = -100, b = 100, n = 8000, out = { pos: [], neg: [] };
    let cur = null, lastX = null;
    const close = edge => { if (cur) { cur.to = edge; out[cur.s > 0 ? 'pos' : 'neg'].push(cur); cur = null; } };
    for (let k = 0; k <= n; k++) {
      const x = a + (b - a) * k / n, y = f(x);
      if (!isFinite(y)) { if (cur) close(snap(lastX ?? x)); lastX = null; continue; }
      const s = Math.abs(y) < 1e-12 ? 0 : Math.sign(y);
      if (s === 0) { if (cur) close(x); lastX = x; continue; }
      const z = lastX === null ? undefined : zeros.find(q => q > lastX - 1e-9 && q < x + 1e-9);
      if (cur && (cur.s !== s || z !== undefined)) {
        const edge = z ?? snap((lastX + x) / 2);
        close(edge);
        cur = { s, from: edge };
      } else if (!cur) {
        cur = { s, from: k === 0 ? -100 : lastX === null ? snap(x) : lastX };
      }
      lastX = x;
    }
    close(100);
    return out;
  }

  /* =================== VETITË =================== */
  const presets = [
    { t: 'x² − 4x + 3', s: 'x^2 - 4x + 3', v: [-3, 7, -3, 6] },
    { t: 'x³ − 3x', s: 'x^3 - 3x', v: [-4, 4, -4, 4] },
    { t: '−x² + 4', s: '-x^2 + 4', v: [-5, 5, -4, 6] },
    { t: '|x| − 2', s: '|x| - 2', v: [-5, 5, -3, 4] },
    { t: '2 sin x', s: '2sin(x)', v: [-7, 7, -3.5, 3.5] },
    { t: '1/x', s: '1/x', v: [-5, 5, -4, 4] },
    { t: 'x⁴ − 2x²', s: 'x^4 - 2x^2', v: [-3, 3, -2, 3] }
  ];
  const toggles = [
    { k: 'zeros', n: 'Zerot', c: '--c2', on: true },
    { k: 'oy', n: 'Pikëprerja me Oy', c: '--c4', on: true },
    { k: 'sign', n: 'Shenja', c: '--c3', on: false },
    { k: 'mono', n: 'Monotonia', c: '--c1', on: false },
    { k: 'ext', n: 'Ekstremumet', c: '--c2', on: false }
  ];
  const pp = new M.Plot($('#propPlot'), { view: { xmin: -3, xmax: 7, ymin: -3, ymax: 6 }, trace: true });
  let pf = null, pa = null, mirror = null;
  $('#propFns').innerHTML = presets.map((p, k) => `<button type="button" class="chip${k ? '' : ' on'}" data-k="${k}"><span class="m">${p.t}</span></button>`).join('');
  $('#propToggles').innerHTML = toggles.map(t => `<button type="button" class="toggle" style="--k:var(${t.c})" aria-pressed="${t.on}" data-k="${t.k}">${t.n}</button>`).join('');
  const mirMsg = document.createElement('p');
  mirMsg.className = 'status';
  $('#mirY').parentNode.after(mirMsg);
  const on = k => $(`#propToggles [data-k="${k}"]`).getAttribute('aria-pressed') === 'true';

  function loadProp(src, view) {
    let f;
    try { f = M.parse(src); f(1); } catch (e) { $('#propErr').textContent = e.message; return; }
    $('#propErr').textContent = '';
    pf = f; pa = M.analyze(f); mirror = null; mirMsg.textContent = ''; mirMsg.className = 'status';
    if (view) pp.setView({ xmin: view[0], xmax: view[1], ymin: view[2], ymax: view[3] }, true);
    drawProp();
  }
  function drawProp() {
    if (!pf) return;
    const f = pf, a = pa, items = [];
    const si = signIntervals(f, a.zeros);
    if (on('sign')) {
      items.push({ type: 'shade', f, mode: 'pos', color: '--c3', alpha: .22 });
      items.push({ type: 'shade', f, mode: 'neg', color: '--c2', alpha: .16 });
    }
    if (on('mono')) {
      items.push({ type: 'fn', f, color: '--grid2', width: 2 });
      a.mono.filter(m => m.dir !== 'const').forEach(m => items.push({ type: 'fn', f, from: m.from, to: m.to, color: m.dir === 'up' ? '--c3' : '--c2', width: 4 }));
    } else items.push({ type: 'fn', f, color: '--c1', width: 3.2, name: 'f' });
    if (mirror) items.push(mirror);
    if (on('zeros')) a.zeros.forEach(z => items.push({ type: 'pt', x: z, y: 0, color: '--c2', r: 6, label: 'x = ' + fmt(z), pos: 'br' }));
    const f0 = f(0);
    if (on('oy') && isFinite(f0)) items.push({ type: 'pt', x: 0, y: f0, color: '--c4', r: 6, label: pt(0, f0), pos: 'r' });
    if (on('ext')) a.extrema.forEach(e => items.push({ type: 'pt', x: e.x, y: e.y, color: e.type === 'max' ? '--c2' : '--c1', r: 6.5, label: (e.type === 'max' ? 'max ' : 'min ') + pt(e.x, e.y), pos: e.type === 'max' ? 'tr' : 'br' }));
    pp.set(items);

    // Faktet
    const par = M.parity(f);
    const monoTxt = a.mono.filter(m => m.dir !== 'const' && m.to - m.from > 0.05);
    const mi = m => { const a = snap(m.from), b = snap(m.to); return iv(a, b, isFinite(f(a)), isFinite(f(b))); };
    const ups = monoTxt.filter(m => m.dir === 'up').map(mi);
    const downs = monoTxt.filter(m => m.dir === 'down').map(mi);
    const and = arr => arr.slice(0, 4).join(' dhe ') + (arr.length > 4 ? ' …' : '');
    const rows = [
      ['Zerot', a.zeros.length ? a.zeros.slice(0, 6).map(z => 'x = ' + fmt(z)).join('; ') + (a.zeros.length > 6 ? '; …' : '') : 'nuk ka (grafiku nuk pret Ox)'],
      ['Oy', isFinite(f0) ? 'pika ' + pt(0, f0) : 'nuk e pret (0 ∉ D)'],
      ['f(x) > 0', si.pos.length ? 'x ∈ ' + list(si.pos.map(s => iv(s.from, s.to))) : 'asnjëherë'],
      ['f(x) < 0', si.neg.length ? 'x ∈ ' + list(si.neg.map(s => iv(s.from, s.to))) : 'asnjëherë'],
      ['Rritës', ups.length ? and(ups) : '—'],
      ['Zbritës', downs.length ? and(downs) : '—'],
      ['Ekstremumet', a.extrema.length ? a.extrema.slice(0, 4).map(e => `${e.type === 'max' ? 'max' : 'min'} f(${fmt(e.x)}) = ${fmt(e.y)}`).join('; ') + (a.extrema.length > 4 ? '; …' : '') : 'nuk ka'],
      ['Çiftësia', `<span class="tag">${{ even: 'çift', odd: 'tek', both: 'çift dhe tek', neither: 'as çift, as tek', none: 'as çift, as tek (D jo simetrike)' }[par]}</span>`]
    ];
    $('#propFacts').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }
  $('#propFns').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#propFns .chip').forEach(c => c.classList.toggle('on', c === b));
    const p = presets[+b.dataset.k];
    $('#propIn').value = p.s;
    loadProp(p.s, p.v);
  });
  $('#propForm').addEventListener('submit', e => { e.preventDefault(); $$('#propFns .chip').forEach(c => c.classList.remove('on')); loadProp($('#propIn').value, [-6, 6, -5, 5]); });
  $('#propToggles').addEventListener('click', e => {
    const b = e.target.closest('.toggle'); if (!b) return;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    drawProp();
  });
  function doMirror(kind) {
    if (!pf) return;
    const f = pf;
    const g = kind === 'y' ? x => f(-x) : x => -f(-x);
    mirror = { type: 'fn', f: g, color: '--c4', width: 3, dash: [9, 7], progress: 0, trace: false };
    mirMsg.className = 'status'; mirMsg.textContent = kind === 'y' ? 'Vizatojmë y = f(−x), pasqyrimin ndaj boshtit Oy…' : 'Vizatojmë y = −f(−x), pasqyrimin ndaj origjinës O…';
    const par = M.parity(f);
    M.animate(1600, t => { mirror.progress = t; drawProp(); }, () => {
      const same = kind === 'y' ? (par === 'even' || par === 'both') : (par === 'odd' || par === 'both');
      mirMsg.className = 'status ' + (same ? 'ok' : 'bad');
      mirMsg.textContent = same
        ? (kind === 'y' ? 'Pasqyrimi përputhet me grafikun: f(−x) = f(x), pra funksioni është ÇIFT.' : 'Pasqyrimi përputhet me grafikun: f(−x) = −f(x), pra funksioni është TEK.')
        : (kind === 'y' ? 'Pasqyrimi nuk përputhet me grafikun, pra funksioni nuk është çift.' : 'Pasqyrimi nuk përputhet me grafikun, pra funksioni nuk është tek.');
    });
  }
  $('#mirY').addEventListener('click', () => doMirror('y'));
  $('#mirO').addEventListener('click', () => doMirror('o'));
  loadProp(presets[0].s, presets[0].v);

  /* =================== Rrëshqitësit e përbashkët =================== */
  function sliders(box, params, change) {
    const val = {};
    let stop = null, playing = null;
    box.innerHTML = params.map(p => `<div class="slider"><label class="k" for="s-${box.id}-${p.k}">${p.k}</label>
      <input type="range" id="s-${box.id}-${p.k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.val}" data-k="${p.k}">
      <output>${fmt(p.val)}</output><button type="button" class="play" data-k="${p.k}">Animo</button></div>`).join('');
    params.forEach(p => { val[p.k] = p.val; });
    const halt = () => { if (stop) stop(); stop = null; playing = null; $$('.play', box).forEach(b => { b.classList.remove('on'); b.textContent = 'Animo'; }); };
    const setV = (k, v) => {
      val[k] = v;
      const inp = $(`input[data-k="${k}"]`, box);
      inp.value = v;
      inp.nextElementSibling.textContent = fmt(v, 2);
    };
    box.addEventListener('input', e => { if (!e.target.dataset.k) return; halt(); setV(e.target.dataset.k, +e.target.value); change(val); });
    box.addEventListener('click', e => {
      const b = e.target.closest('.play'); if (!b) return;
      const k = b.dataset.k;
      if (playing === k) { halt(); return; }
      halt();
      const p = params.find(q => q.k === k);
      playing = k; b.classList.add('on'); b.textContent = 'Ndalo';
      if (M.reduced()) { halt(); return; }
      let last = null, dir = 1, cur = val[k], live = true;
      stop = () => { live = false; };
      const speed = (p.max - p.min) / 3.2;
      const tick = ts => {
        if (!live) return;
        if (last !== null) {
          cur += dir * speed * (ts - last) / 1000;
          if (cur > p.max) { cur = p.max; dir = -1; }
          if (cur < p.min) { cur = p.min; dir = 1; }
          let v = Math.round(cur * 100) / 100;
          if (p.avoid !== undefined && Math.abs(v - p.avoid) < p.step / 2) v = p.avoid + dir * p.step;
          setV(k, v); change(val);
        }
        last = ts;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    return { val, halt, setV };
  }

  // Shkrim i bukur i polinomeve: [[2,'x²'],[−3,'x'],[1,'']] -> "2x² − 3x + 1"
  function poly(terms) {
    let s = '';
    terms.forEach(([c, v]) => {
      if (Math.abs(c) < 1e-12) return;
      const neg = c < 0, ac = Math.abs(c);
      const num = v && ac === 1 ? '' : fmt(ac);
      s += s ? (neg ? ' − ' : ' + ') : (neg ? '−' : '');
      s += num + v;
    });
    return s || '0';
  }
  const shift = (v, h) => (h === 0 ? v : `${v} ${h > 0 ? '−' : '+'} ${fmt(Math.abs(h))}`);
  const plus = k => (k === 0 ? '' : ` ${k > 0 ? '+' : '−'} ${fmt(Math.abs(k))}`);
  const coef = a => (a === 1 ? '' : a === -1 ? '−' : fmt(a));
  const up = '<span class="tag up">rritës</span>', down = '<span class="tag down">zbritës</span>';

  /* =================== LLOJET =================== */
  const fams = [
    {
      n: 'Lineare', g: 'y = ax + b', view: [-6, 6, -5, 5],
      ps: [{ k: 'a', min: -4, max: 4, step: .5, val: 1 }, { k: 'b', min: -4, max: 4, step: .5, val: 1 }],
      f: p => x => p.a * x + p.b,
      formula: p => `y = ${poly([[p.a, 'x'], [p.b, '']])}`,
      extra: p => p.a === 0 ? [] : [
        { type: 'seg', x1: 0, y1: p.b, x2: 1, y2: p.b, color: '--c4', width: 2.5, label: '1', pos: 'br' },
        { type: 'seg', x1: 1, y1: p.b, x2: 1, y2: p.b + p.a, color: '--c2', width: 2.5, arrow: true, label: 'a = ' + fmt(p.a), pos: 'r' },
        { type: 'pt', x: 0, y: p.b, color: '--c4', r: 5, label: pt(0, p.b), pos: 'l' },
        { type: 'pt', x: -p.b / p.a, y: 0, color: '--c2', r: 5 }
      ],
      facts: p => [['D(f)', 'ℝ'], ['E(f)', p.a ? 'ℝ' : `{${fmt(p.b)}}`],
        ['Zero', p.a ? `x = −b/a = ${fmt(-p.b / p.a)}` : p.b ? 'nuk ka' : 'çdo x ∈ ℝ'],
        ['Oy', pt(0, p.b)], ['Monotonia', p.a > 0 ? up : p.a < 0 ? down : '<span class="tag">konstant</span>'],
        ['Këndi', `α ≈ ${fmt(Math.atan(p.a) * 180 / Math.PI, 1)}° (tg α = a)`]],
      note: '<p><b>a</b> është pjerrësia: sa ndryshon <i>y</i> kur <i>x</i> rritet me 1 (trekëndëshi në grafik). <b>b</b> tregon ku pritet boshti Oy. Drejtëzat me të njëjtin <i>a</i> janë paralele.</p>'
    },
    {
      n: 'Kuadratike', g: 'y = ax² + bx + c', view: [-7, 7, -8, 8],
      ps: [{ k: 'a', min: -3, max: 3, step: .5, val: 1, avoid: 0 }, { k: 'b', min: -6, max: 6, step: 1, val: -2 }, { k: 'c', min: -6, max: 6, step: 1, val: -3 }],
      f: p => x => p.a * x * x + p.b * x + p.c,
      formula: p => `y = ${poly([[p.a, 'x²'], [p.b, 'x'], [p.c, '']])}`,
      extra: p => {
        if (!p.a) return [];
        const xv = -p.b / (2 * p.a), yv = p.a * xv * xv + p.b * xv + p.c, D = p.b * p.b - 4 * p.a * p.c;
        const it = [{ type: 'vline', x: xv, color: '--muted', width: 1.5, dash: [6, 6], label: 'x = ' + fmt(xv) },
          { type: 'pt', x: xv, y: yv, color: '--c4', r: 6.5, label: 'V' + pt(xv, yv), pos: p.a > 0 ? 'br' : 'tr' },
          { type: 'pt', x: 0, y: p.c, color: '--c3', r: 5 }];
        if (D >= 0) [(-p.b - Math.sqrt(D)) / (2 * p.a), (-p.b + Math.sqrt(D)) / (2 * p.a)].forEach(z => it.push({ type: 'pt', x: z, y: 0, color: '--c2', r: 5.5 }));
        return it;
      },
      facts: p => {
        if (!p.a) return [['Kujdes', 'për a = 0 funksioni bëhet linear']];
        const D = p.b * p.b - 4 * p.a * p.c, xv = -p.b / (2 * p.a), yv = -D / (4 * p.a);
        const zs = D > 0 ? `x₁ = ${fmt((-p.b - Math.sqrt(D)) / (2 * p.a))}; x₂ = ${fmt((-p.b + Math.sqrt(D)) / (2 * p.a))}` : D === 0 ? `x₁ = x₂ = ${fmt(xv)}` : 'nuk ka (Δ < 0)';
        return [['Δ', `b² − 4ac = ${fmt(D)}`], ['Zerot', zs], ['Kulmi', 'V' + pt(xv, yv)], ['Boshti', `x = ${fmt(xv)}`],
          ['Hapja', p.a > 0 ? 'lart (a > 0), ka minimum' : 'poshtë (a < 0), ka maksimum'],
          ['E(f)', p.a > 0 ? `[${fmt(yv)}; +∞)` : `(−∞; ${fmt(yv)}]`],
          ['Monotonia', p.a > 0 ? `${down} (−∞; ${fmt(xv)}], ${up} [${fmt(xv)}; +∞)` : `${up} (−∞; ${fmt(xv)}], ${down} [${fmt(xv)}; +∞)`]];
      },
      note: '<p>Grafiku është <b>parabolë</b>. Shenja e <b>a</b> tregon nga hapet, <b>Δ</b> tregon sa herë pritet Ox (Δ &gt; 0: dy herë, Δ = 0: një herë, Δ &lt; 0: asnjëherë), ndërsa <b>c</b> është pikëprerja me Oy.</p>'
    },
    {
      n: 'Fuqi xⁿ', g: 'y = a·xⁿ', view: [-3, 3, -4, 4],
      ps: [{ k: 'n', min: 1, max: 6, step: 1, val: 3 }, { k: 'a', min: -2, max: 2, step: .25, val: 1 }],
      f: p => x => p.a * Math.pow(x, Math.round(p.n)),
      formula: p => `y = ${coef(p.a)}x${['', '', '²', '³', '⁴', '⁵', '⁶'][Math.round(p.n)]}`,
      extra: p => [{ type: 'pt', x: 1, y: p.a, color: '--c2', r: 5, label: pt(1, p.a), pos: 'r' }, { type: 'pt', x: -1, y: p.a * Math.pow(-1, Math.round(p.n)), color: '--c2', r: 5 }],
      facts: p => {
        const n = Math.round(p.n), even = n % 2 === 0;
        return [['D(f)', 'ℝ'], ['E(f)', !p.a ? '{0}' : even ? (p.a > 0 ? '[0; +∞)' : '(−∞; 0]') : 'ℝ'], ['Çiftësia', `<span class="tag">${even ? 'çift' : 'tek'}</span>`],
          ['Simetria', even ? 'ndaj boshtit Oy' : 'ndaj origjinës O'], ['Kalon nga', `${pt(0, 0)} dhe ${pt(1, p.a)}`]];
      },
      note: '<p>Kur <b>n</b> është çift, grafiku ngjan me parabolën dhe është simetrik ndaj Oy. Kur <b>n</b> është tek, grafiku është simetrik ndaj origjinës. Sa më i madh <i>n</i>, aq më i “sheshtë” pranë 0 dhe më i pjerrët larg tij.</p>'
    },
    {
      n: 'Moduli', g: 'y = a|x − h| + k', view: [-6, 6, -5, 6],
      ps: [{ k: 'a', min: -3, max: 3, step: .5, val: 1 }, { k: 'h', min: -4, max: 4, step: .5, val: 0 }, { k: 'k', min: -4, max: 4, step: .5, val: 0 }],
      f: p => x => p.a * Math.abs(x - p.h) + p.k,
      formula: p => `y = ${coef(p.a)}|${shift('x', p.h)}|${plus(p.k)}`,
      extra: p => [{ type: 'pt', x: p.h, y: p.k, color: '--c4', r: 6, label: 'kulmi ' + pt(p.h, p.k), pos: p.a >= 0 ? 'br' : 'tr' }],
      facts: p => [['D(f)', 'ℝ'], ['E(f)', p.a > 0 ? `[${fmt(p.k)}; +∞)` : p.a < 0 ? `(−∞; ${fmt(p.k)}]` : `{${fmt(p.k)}}`], ['Kulmi', pt(p.h, p.k)],
        ['Monotonia', p.a > 0 ? `${down} (−∞; ${fmt(p.h)}], ${up} [${fmt(p.h)}; +∞)` : p.a < 0 ? `${up} (−∞; ${fmt(p.h)}], ${down} [${fmt(p.h)}; +∞)` : 'konstant']],
      note: '<p><span class="m">|x| = x</span> kur <span class="m">x ≥ 0</span> dhe <span class="m">|x| = −x</span> kur <span class="m">x &lt; 0</span>. Prandaj grafiku i <span class="m">y = |x|</span> është një “V” me kulm në origjinë.</p>'
    },
    {
      n: 'Rrënja katrore', g: 'y = a√(x − h) + k', view: [-3, 9, -4, 5],
      ps: [{ k: 'a', min: -3, max: 3, step: .5, val: 1 }, { k: 'h', min: -2, max: 4, step: .5, val: 0 }, { k: 'k', min: -3, max: 3, step: .5, val: 0 }],
      f: p => x => p.a * Math.sqrt(x - p.h) + p.k,
      formula: p => `y = ${coef(p.a)}√${p.h ? '(' + shift('x', p.h) + ')' : 'x'}${plus(p.k)}`,
      extra: p => [{ type: 'pt', x: p.h, y: p.k, color: '--c4', r: 6, label: 'fillimi ' + pt(p.h, p.k), pos: 'tl' }, { type: 'vline', x: p.h, color: '--muted', width: 1.2, dash: [5, 6] }],
      facts: p => [['D(f)', `[${fmt(p.h)}; +∞)`], ['E(f)', p.a > 0 ? `[${fmt(p.k)}; +∞)` : p.a < 0 ? `(−∞; ${fmt(p.k)}]` : `{${fmt(p.k)}}`], ['Pika fillestare', pt(p.h, p.k)], ['Monotonia', p.a > 0 ? up : p.a < 0 ? down : 'konstant']],
      note: '<p>Rrënja katrore ka kuptim vetëm kur nën rrënjë kemi numër jonegativ: <span class="m">x − h ≥ 0</span>, pra <span class="m">x ≥ h</span>. Grafiku është “gjysmë parabole” e shtrirë anash.</p>'
    },
    {
      n: 'Hiperbola', g: 'y = a/(x − h) + k', view: [-6, 6, -5, 5],
      ps: [{ k: 'a', min: -4, max: 4, step: .5, val: 1, avoid: 0 }, { k: 'h', min: -3, max: 3, step: .5, val: 0 }, { k: 'k', min: -3, max: 3, step: .5, val: 0 }],
      f: p => x => p.a / (x - p.h) + p.k,
      formula: p => `y = ${fmt(p.a)}/${p.h ? '(' + shift('x', p.h) + ')' : 'x'}${plus(p.k)}`,
      extra: p => [{ type: 'vline', x: p.h, color: '--c4', width: 1.8, dash: [7, 6], label: 'x = ' + fmt(p.h) }, { type: 'hline', y: p.k, color: '--c4', width: 1.8, dash: [7, 6], label: 'y = ' + fmt(p.k) }],
      facts: p => [['D(f)', `ℝ \\ {${fmt(p.h)}}`], ['E(f)', `ℝ \\ {${fmt(p.k)}}`], ['Asimptotat', `x = ${fmt(p.h)} (vertikale), y = ${fmt(p.k)} (horizontale)`],
        ['Monotonia', p.a > 0 ? `${down} në secilin interval` : p.a < 0 ? `${up} në secilin interval` : '—'], ['Qendra e simetrisë', pt(p.h, p.k)]],
      note: '<p><b>Asimptota</b> është një drejtëz së cilës grafiku i afrohet pa e prekur kurrë. Te <span class="m">y = a/x</span> (proporcionaliteti i zhdrejtë) asimptotat janë vetë boshtet koordinative.</p>'
    },
    {
      n: 'Eksponenciale', g: 'y = bˣ', view: [-5, 5, -1.5, 8],
      ps: [{ k: 'b', min: .2, max: 4, step: .1, val: 2, avoid: 1 }],
      f: p => x => Math.pow(p.b, x),
      formula: p => `y = ${fmt(p.b)}<sup>x</sup>`,
      extra: p => [{ type: 'pt', x: 0, y: 1, color: '--c4', r: 6, label: '(0; 1)', pos: 'tl' }, { type: 'pt', x: 1, y: p.b, color: '--c2', r: 5, label: pt(1, p.b), pos: 'r' }, { type: 'hline', y: 0, color: '--c4', width: 2, dash: [7, 6], label: 'asimptota y = 0' }],
      facts: p => [['D(f)', 'ℝ'], ['E(f)', Math.abs(p.b - 1) < 1e-9 ? '{1}' : '(0; +∞)'], ['Kalon nga', '(0; 1), sepse b⁰ = 1'], ['Monotonia', p.b > 1 ? up + ' (b > 1)' : p.b < 1 ? down + ' (0 < b < 1)' : 'konstant (b = 1 nuk lejohet)'], ['Asimptota', 'y = 0 (boshti Ox)']],
      note: '<p>Baza duhet të plotësojë <span class="m">b &gt; 0, b ≠ 1</span>. Grafiku nuk e pret kurrë boshtin Ox, sepse <span class="m">bˣ &gt; 0</span> për çdo <i>x</i>.</p>'
    },
    {
      n: 'Logaritmike', g: 'y = log<sub>b</sub> x', view: [-2, 8, -4, 4],
      ps: [{ k: 'b', min: .2, max: 4, step: .1, val: 2, avoid: 1 }],
      f: p => x => Math.log(x) / Math.log(p.b),
      formula: p => `y = log<sub>${fmt(p.b)}</sub> x`,
      extra: p => [{ type: 'fn', f: x => Math.pow(p.b, x), color: '--grid2', width: 2, dash: [6, 6], trace: false }, { type: 'fn', f: x => x, color: '--muted', width: 1.2, dash: [3, 6], trace: false },
        { type: 'pt', x: 1, y: 0, color: '--c4', r: 6, label: '(1; 0)', pos: 'br' }, { type: 'pt', x: p.b, y: 1, color: '--c2', r: 5, label: pt(p.b, 1), pos: 'tl' }],
      facts: p => [['D(f)', '(0; +∞)'], ['E(f)', 'ℝ'], ['Kalon nga', '(1; 0), sepse log 1 = 0'], ['Monotonia', p.b > 1 ? up + ' (b > 1)' : down + ' (0 < b < 1)'], ['Asimptota', 'x = 0 (boshti Oy)']],
      note: '<p>Logaritmi është funksioni i anasjelltë i eksponencialit. Grafiku i <span class="m">log<sub>b</sub> x</span> është simetrik me grafikun e <span class="m">bˣ</span> (vija me ndërprerje) ndaj drejtëzës <span class="m">y = x</span>.</p>'
    },
    {
      n: 'Sinusoidale', g: 'y = A·sin(Bx)', view: [-7, 7, -4, 4],
      ps: [{ k: 'A', min: -3, max: 3, step: .5, val: 2 }, { k: 'B', min: .5, max: 3, step: .5, val: 1 }],
      f: p => x => p.A * Math.sin(p.B * x),
      formula: p => `y = ${coef(p.A)} sin(${p.B === 1 ? '' : fmt(p.B)}x)`,
      extra: p => [{ type: 'hline', y: Math.abs(p.A), color: '--c4', width: 1.5, dash: [6, 6] }, { type: 'hline', y: -Math.abs(p.A), color: '--c4', width: 1.5, dash: [6, 6] },
        { type: 'seg', x1: 0, y1: -Math.abs(p.A) - .4, x2: 2 * Math.PI / p.B, y2: -Math.abs(p.A) - .4, color: '--c2', width: 2.5, label: 'T = ' + fmt(2 * Math.PI / p.B), pos: 'br' }],
      facts: p => [['D(f)', 'ℝ'], ['E(f)', `[−${fmt(Math.abs(p.A))}; ${fmt(Math.abs(p.A))}]`], ['Amplituda', `|A| = ${fmt(Math.abs(p.A))}`], ['Perioda', `T = 2π/B ≈ ${fmt(2 * Math.PI / p.B)}`], ['Çiftësia', '<span class="tag">tek</span>']],
      note: '<p>Funksioni është <b>periodik</b>: grafiku përsëritet pas çdo periode <i>T</i>, pra <span class="m">f(x + T) = f(x)</span>. <b>A</b> e shtrin grafikun vertikalisht, <b>B</b> e ngjesh horizontalisht.</p>'
    }
  ];
  const fp = new M.Plot($('#famPlot'), { trace: true });
  let fam = null, famS = null;
  $('#famTabs').innerHTML = fams.map((f, k) => `<button type="button" class="tab" role="tab" aria-selected="${!k}" data-k="${k}">${f.n}</button>`).join('');
  function drawFam(p) {
    const f = fam.f(p);
    fp.set([...fam.extra(p).filter(i => i.type === 'fn' || i.type === 'vline' || i.type === 'hline'), { type: 'fn', f, color: '--c1', width: 3.5 }, ...fam.extra(p).filter(i => i.type !== 'fn' && i.type !== 'vline' && i.type !== 'hline')]);
    $('#famFormula').innerHTML = `<span style="color:var(--muted)">${fam.g}</span> &nbsp;→&nbsp; ${fam.formula(p)}`;
    $('#famFacts').innerHTML = fam.facts(p).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }
  function openFam(k) {
    if (famS) famS.halt();
    fam = fams[k];
    $$('#famTabs .tab').forEach((t, j) => t.setAttribute('aria-selected', String(j === k)));
    fp.setView({ xmin: fam.view[0], xmax: fam.view[1], ymin: fam.view[2], ymax: fam.view[3] }, true);
    const box = $('#famSliders');
    const fresh = box.cloneNode(false); box.replaceWith(fresh);
    famS = sliders(fresh, fam.ps, drawFam);
    $('#famNote').innerHTML = fam.note;
    drawFam(famS.val);
  }
  $('#famTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) openFam(+b.dataset.k); });
  openFam(0);

  /* =================== TRANSFORMIMET =================== */
  const bases = [
    { n: 'x²', f: x => x * x, tpl: u => (u === 'x' ? 'x²' : `(${u})²`), key: [0, 0] },
    { n: '|x|', f: Math.abs, tpl: u => `|${u}|`, key: [0, 0] },
    { n: '√x', f: Math.sqrt, tpl: u => (u === 'x' ? '√x' : `√(${u})`), key: [0, 0] },
    { n: 'x³', f: x => x * x * x, tpl: u => (u === 'x' ? 'x³' : `(${u})³`), key: [0, 0] },
    { n: '1/x', f: x => 1 / x, tpl: u => (u === 'x' ? '1/x' : `1/(${u})`), key: [1, 1], asym: true },
    { n: 'sin x', f: Math.sin, tpl: u => (u === 'x' ? 'sin x' : `sin(${u})`), key: [Math.PI / 2, 1] },
    { n: '2ˣ', f: x => Math.pow(2, x), tpl: u => `2<sup>${u}</sup>`, key: [0, 1] }
  ];
  let base = bases[0];
  const tp = new M.Plot($('#trPlot'), { view: { xmin: -7, xmax: 7, ymin: -6, ymax: 6 }, trace: true });
  $('#trBase').innerHTML = bases.map((b, k) => `<button type="button" class="chip${k ? '' : ' on'}" data-k="${k}">f(x) = <span class="m">${b.n}</span></button>`).join('');
  const trParams = [{ k: 'a', min: -3, max: 3, step: .5, val: 1 }, { k: 'h', min: -5, max: 5, step: .5, val: 2 }, { k: 'k', min: -5, max: 5, step: .5, val: 1 }];
  const trS = sliders($('#trSliders'), trParams, () => drawTr());
  const flip = $('#trFlipY');
  let anim = null;
  function inner(s, h) {
    if (s === 1) return shift('x', h);
    return h === 0 ? '−x' : `−(${shift('x', h)})`;
  }
  function describe(p) {
    const d = [];
    if (p.s === -1) d.push('pasqyrim ndaj Oy');
    if (p.a < 0) d.push('pasqyrim ndaj Ox');
    if (Math.abs(p.a) !== 1 && p.a !== 0) d.push(Math.abs(p.a) > 1 ? `shtrirje vertikale ${fmt(Math.abs(p.a))} herë` : `ngjeshje vertikale (faktor ${fmt(Math.abs(p.a))})`);
    if (p.h) d.push(`zhvendosje ${fmt(Math.abs(p.h))} njësi ${p.h > 0 ? 'djathtas' : 'majtas'}`);
    if (p.k) d.push(`zhvendosje ${fmt(Math.abs(p.k))} njësi ${p.k > 0 ? 'lart' : 'poshtë'}`);
    return d.length ? d.join(' · ') : 'asnjë transformim: g(x) = f(x)';
  }
  function drawTr(p) {
    p = p || { a: trS.val.a, h: trS.val.h, k: trS.val.k, s: flip.checked ? -1 : 1 };
    const f = base.f;
    const g = x => p.a * f(p.s * (x - p.h)) + p.k;
    const [x0, y0] = base.key;
    const items = [{ type: 'fn', f, color: '--muted', width: 2, dash: [7, 6], trace: false }];
    if (base.asym) items.push({ type: 'vline', x: p.h, color: '--c4', width: 1.5, dash: [5, 6] }, { type: 'hline', y: p.k, color: '--c4', width: 1.5, dash: [5, 6] });
    items.push({ type: 'fn', f: g, color: '--c2', width: 3.5, name: 'g' });
    const nx = p.h + (Math.abs(p.s) < 1e-6 ? 0 : x0 / p.s), ny = p.a * y0 + p.k;
    items.push({ type: 'pt', x: x0, y: y0, color: '--muted', r: 5 });
    if (Math.hypot(nx - x0, ny - y0) > .3) items.push({ type: 'seg', x1: x0, y1: y0, x2: nx, y2: ny, color: '--c4', width: 2, arrow: true, dash: [2, 4] });
    items.push({ type: 'pt', x: nx, y: ny, color: '--c2', r: 6, label: pt(nx, ny), pos: 'tr' });
    tp.set(items);
    const sgn = Math.round(p.s) === -1 ? -1 : 1;
    const A = Math.round(p.a * 100) / 100, H = Math.round(p.h * 100) / 100, K = Math.round(p.k * 100) / 100;
    $('#trFormula').innerHTML = `g(x) = ${A === 0 ? '0' : coef(A) + (Math.abs(A) !== 1 ? '·' : '') + base.tpl(inner(sgn, H))}${plus(K)}`;
    if (!anim) $('#trCaption').textContent = describe({ a: A, h: H, k: K, s: sgn });
  }
  $('#trBase').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#trBase .chip').forEach(c => c.classList.toggle('on', c === b));
    base = bases[+b.dataset.k];
    drawTr();
  });
  flip.addEventListener('change', () => drawTr());
  $('#trReset').addEventListener('click', () => { trS.halt(); trS.setV('a', 1); trS.setV('h', 0); trS.setV('k', 0); flip.checked = false; drawTr(); });
  $('#trPlay').addEventListener('click', () => {
    trS.halt();
    if (anim) anim();
    const T = { a: trS.val.a, h: trS.val.h, k: trS.val.k, s: flip.checked ? -1 : 1 };
    const cur = { a: 1, h: 0, k: 0, s: 1 };
    const stages = [];
    if (T.s === -1) stages.push(['s', 'Hapi: pasqyrojmë grafikun ndaj boshtit Oy, f(x) → f(−x)']);
    if (T.a !== 1) stages.push(['a', T.a < 0 ? `Hapi: shumëzojmë me a = ${fmt(T.a)}: shtrirje dhe pasqyrim ndaj Ox` : `Hapi: shumëzojmë me a = ${fmt(T.a)}: ${T.a > 1 ? 'shtrirje' : 'ngjeshje'} vertikale`]);
    if (T.h) stages.push(['h', `Hapi: zhvendosim ${fmt(Math.abs(T.h))} njësi ${T.h > 0 ? 'djathtas' : 'majtas'}: x → x ${T.h > 0 ? '−' : '+'} ${fmt(Math.abs(T.h))}`]);
    if (T.k) stages.push(['k', `Hapi: zhvendosim ${fmt(Math.abs(T.k))} njësi ${T.k > 0 ? 'lart' : 'poshtë'}: shtojmë ${fmt(T.k)}`]);
    const cap = $('#trCaption');
    if (!stages.length) { cap.textContent = 'Zgjidh fillimisht disa transformime me rrëshqitësit.'; return; }
    let i = 0;
    const run = () => {
      if (i >= stages.length) { anim = null; drawTr(); cap.textContent = 'Përfundim: ' + describe(T) + '.'; return; }
      const [key, text] = stages[i];
      cap.textContent = text;
      const from = cur[key], to = T[key];
      anim = M.animate(1300, t => { cur[key] = from + (to - from) * t; drawTr(Object.assign({}, cur)); }, () => { cur[key] = to; i++; setTimeout(run, M.reduced() ? 0 : 450); });
    };
    run();
  });
  drawTr();

  // Kartat e rregullave me grafikë të vegjël
  const sq = x => x * x;
  const trRules = [
    { h: 'y = f(x) + k', p: 'Grafiku zhvendoset <b>vertikalisht</b>: lart me <i>k</i> njësi kur <i>k</i> &gt; 0, poshtë kur <i>k</i> &lt; 0.', f: sq, g: x => sq(x) + 2, v: [-4, 4, -2, 6], ex: 'x² → x² + 2' },
    { h: 'y = f(x − h)', p: 'Grafiku zhvendoset <b>horizontalisht</b>: djathtas me <i>h</i> njësi kur <i>h</i> &gt; 0. Kujdes: minusi në kllapë do të thotë djathtas!', f: sq, g: x => sq(x - 2), v: [-3, 5, -1, 6], ex: 'x² → (x − 2)²' },
    { h: 'y = a · f(x)', p: 'Shtrirje vertikale kur |<i>a</i>| &gt; 1, ngjeshje kur 0 &lt; |<i>a</i>| &lt; 1. Pikat në Ox mbeten në vend.', f: sq, g: x => 3 * sq(x), v: [-4, 4, -1, 7], ex: 'x² → 3x²' },
    { h: 'y = −f(x)', p: 'Simetri ndaj boshtit <b>Ox</b>: çdo pikë (<i>x</i>; <i>y</i>) shkon në (<i>x</i>; −<i>y</i>).', f: Math.sqrt, g: x => -Math.sqrt(x), v: [-2, 6, -3, 3], ex: '√x → −√x' },
    { h: 'y = f(−x)', p: 'Simetri ndaj boshtit <b>Oy</b>: çdo pikë (<i>x</i>; <i>y</i>) shkon në (−<i>x</i>; <i>y</i>).', f: Math.sqrt, g: x => Math.sqrt(-x), v: [-5, 5, -1, 3], ex: '√x → √(−x)' },
    { h: 'y = |f(x)|', p: 'Pjesa e grafikut <b>nën Ox</b> pasqyrohet sipër; pjesa sipër mbetet e njëjtë.', f: x => sq(x) - 2, g: x => Math.abs(sq(x) - 2), v: [-3, 3, -3, 4], ex: 'x² − 2 → |x² − 2|' }
  ];
  $('#trRules').innerHTML = trRules.map((r, k) => `<article class="card tr-rule"><h3>${r.h}</h3><p>${r.p}</p><canvas class="plot" id="trr${k}" aria-label="Shembull: ${r.ex}"></canvas><p class="legend m">${r.ex}</p></article>`).join('');
  trRules.forEach((r, k) => {
    const p = new M.Plot($('#trr' + k), { view: { xmin: r.v[0], xmax: r.v[1], ymin: r.v[2], ymax: r.v[3] } });
    p.set([{ type: 'fn', f: r.f, color: '--muted', width: 2, dash: [6, 6] }, { type: 'fn', f: r.g, color: '--c2', width: 3 }]);
  });

  /* =================== LABORATORI =================== */
  const labDefs = [{ n: 'f₁', c: '--c1', v: 'x^2 - 2' }, { n: 'f₂', c: '--c2', v: '2x + 1' }, { n: 'f₃', c: '--c3', v: '' }];
  const labFns = [null, null, null];
  $('#labInputs').innerHTML = labDefs.map((d, k) => `<div class="fn-in"><input type="checkbox" id="lc${k}" checked aria-label="Shfaq ${d.n}"><span class="dot" style="background:var(${d.c})"></span><label for="li${k}">${d.n}(x) =</label><input type="text" id="li${k}" value="${esc(d.v)}" placeholder="p.sh. sqrt(x)" autocomplete="off" spellcheck="false"></div><p class="fn-err" id="le${k}"></p>`).join('');
  const coords = $('#labCoords');
  const lab = new M.Plot($('#labPlot'), {
    view: { xmin: -8, xmax: 8, ymin: -6, ymax: 6 }, pan: true, trace: true,
    onTrace: t => { coords.textContent = t ? `${t.name}: ${pt(t.x, t.y)}` : labInfo; }
  });
  let labInfo = 'Kalo mbi një grafik për të parë koordinatat.';
  function labParse() {
    labDefs.forEach((d, k) => {
      const s = $('#li' + k).value.trim();
      const e = $('#le' + k);
      if (!s) { labFns[k] = null; e.textContent = ''; return; }
      try { const f = M.parse(s); f(1.234); labFns[k] = f; e.textContent = ''; } catch (err) { labFns[k] = null; e.textContent = err.message; }
    });
    labDraw();
    labTable();
  }
  function labDraw() {
    const items = [];
    labFns.forEach((f, k) => { if (f && $('#lc' + k).checked) items.push({ type: 'fn', f, color: labDefs[k].c, width: 3, name: labDefs[k].n }); });
    // pikëprerjet e f₁ dhe f₂
    const [f1, f2] = labFns;
    labInfo = 'Kalo mbi një grafik për të parë koordinatat.';
    if (f1 && f2 && $('#lc0').checked && $('#lc1').checked) {
      const d = x => f1(x) - f2(x);
      const a = M.analyze(d, -30, 30, 6000);
      const xs = a.zeros.filter(z => isFinite(f1(z)));
      xs.slice(0, 6).forEach(z => items.push({ type: 'pt', x: z, y: f1(z), color: '--c4', r: 6 }));
      labInfo = xs.length ? `Pikëprerjet e f₁ dhe f₂: ${xs.slice(0, 6).map(z => pt(z, f1(z))).join(', ')}` : 'Grafikët e f₁ dhe f₂ nuk priten (në intervalin −30 ≤ x ≤ 30).';
    }
    coords.textContent = labInfo;
    lab.set(items);
  }
  function labTable() {
    const f = labFns[0];
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    $('#labTable').innerHTML = f ? `<tr><th>x</th>${xs.map(x => `<td>${fmt(x)}</td>`).join('')}</tr><tr><th>f₁(x)</th>${xs.map(x => `<td>${fmt(f(x))}</td>`).join('')}</tr>` : '';
  }
  let deb = null;
  $('#labInputs').addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(labParse, 250); });
  $('#labInputs').addEventListener('change', e => { if (e.target.type === 'checkbox') labDraw(); });
  const labEx = ['x^2 - 2', '|x - 1|', 'sqrt(x)', '1/x', 'sin(x)', '2^x', 'x^3 - 3x', 'ln(x)', '(x^2 - 1)/(x - 2)'];
  $('#labEx').innerHTML = labEx.map(s => `<button type="button" class="chip">${esc(s)}</button>`).join('');
  $('#labEx').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $('#li0').value = b.textContent; labParse(); });
  $('#zIn').addEventListener('click', () => lab.zoom(1 / 1.3));
  $('#zOut').addEventListener('click', () => lab.zoom(1.3));
  $('#zHome').addEventListener('click', () => lab.reset());
  $('#labCalc').addEventListener('submit', e => {
    e.preventDefault();
    const a = M.num($('#labA').value), f = labFns[0];
    const out = $('#labOut');
    if (!f) { out.textContent = 'shkruaj f₁'; return; }
    if (!isFinite(a)) { out.textContent = '?'; return; }
    const y = f(a);
    out.textContent = isFinite(y) ? fmt(y, 4) : 'nuk ekziston';
    if (isFinite(y)) { labDraw(); lab.add({ type: 'pt', x: a, y, color: '--c1', r: 7, label: pt(a, y), pos: 'tr' }); }
  });
  labParse();
})(window.M);
