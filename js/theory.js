/* Kreu, navigimi dhe animacionet e kapitullit 1 */
(function (M) {
  'use strict';
  const { $, $$, fmt, pt } = M;

  /* ---------- Navigimi: theksimi i seksionit aktiv ---------- */
  const links = $$('.nav a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('on', on);
        if (on) { const n = a.parentNode; n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.clientWidth / 2 }); }
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => io.observe(s));

  // Shfaqje e butë e kartave gjatë rrëshqitjes
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.card, .def, .sec-head').forEach(el => { el.classList.add('reveal'); rv.observe(el); });

  /* ---------- Hero: grafiku që vizatohet vetë ---------- */
  const heroTheme = { bg: 'transparent', grid: 'rgba(255,255,255,.06)', grid2: 'rgba(255,255,255,.14)', axis: 'rgba(255,255,255,.85)', text: 'rgba(220,226,255,.85)' };
  const hero = new M.Plot($('#heroPlot'), { view: { xmin: -5, xmax: 5, ymin: -3.75, ymax: 3.75 }, theme: heroTheme });
  const heroFns = [
    { f: x => x * x - 2, t: 'y = x² − 2', c: '#ffd23f' },
    { f: x => Math.sin(x) * 2, t: 'y = 2 sin x', c: '#ff6b7a' },
    { f: x => 0.5 * x + 1, t: 'y = 0,5x + 1', c: '#7ee8df' },
    { f: x => Math.abs(x) - 2, t: 'y = |x| − 2', c: '#ffd23f' },
    { f: x => (x * x * x) / 6 - x, t: 'y = x³/6 − x', c: '#ff6b7a' },
    { f: x => 2 / x, t: 'y = 2/x', c: '#7ee8df' }
  ];
  let hi = 0;
  const hF = $('#heroFormula'), hP = $('#heroPoint');
  function heroCycle() {
    const fn = heroFns[hi % heroFns.length];
    const prev = heroFns[(hi + heroFns.length - 1) % heroFns.length];
    hF.textContent = fn.t;
    const item = { type: 'fn', f: fn.f, color: fn.c, width: 3.5, progress: 0 };
    const ghost = { type: 'fn', f: prev.f, color: 'rgba(255,255,255,.25)', width: 2, dash: [5, 6] };
    hero.set(hi ? [ghost, item] : [item]);
    if (M.reduced()) { item.progress = 1; hero.draw(); hP.textContent = ''; return; }
    M.animate(2200, t => {
      item.progress = t;
      const x = -5 + 10 * t, y = fn.f(x);
      const extra = [];
      if (isFinite(y) && Math.abs(y) < 3.8) {
        extra.push({ type: 'seg', x1: x, y1: 0, x2: x, y2: y, color: 'rgba(255,255,255,.5)', width: 1.2, dash: [4, 4] });
        extra.push({ type: 'seg', x1: 0, y1: y, x2: x, y2: y, color: 'rgba(255,255,255,.5)', width: 1.2, dash: [4, 4] });
        extra.push({ type: 'pt', x, y, color: '#ffffff', r: 6 });
        hP.textContent = pt(x, y);
      }
      hero.items = (hi ? [ghost, item] : [item]).concat(extra);
      hero.draw();
    }, () => {
      hero.items = hi ? [ghost, item] : [item];
      hero.draw();
      hP.textContent = '';
      setTimeout(() => { hi++; heroCycle(); }, 1600);
    });
  }
  heroCycle();

  /* ---------- Makina e funksionit ---------- */
  const rules = [
    { t: 'f(x) = 2x + 1', f: x => 2 * x + 1, v: { xmin: -5, xmax: 5, ymin: -8, ymax: 10 } },
    { t: 'f(x) = x²', f: x => x * x, v: { xmin: -5, xmax: 5, ymin: -2, ymax: 16 } },
    { t: 'f(x) = |x| − 2', f: x => Math.abs(x) - 2, v: { xmin: -6, xmax: 6, ymin: -3, ymax: 5 } },
    { t: 'f(x) = 3 − x', f: x => 3 - x, v: { xmin: -5, xmax: 5, ymin: -4, ymax: 8 } },
    { t: 'f(x) = √x', f: x => Math.sqrt(x), v: { xmin: -1, xmax: 10, ymin: -1, ymax: 4 } }
  ];
  let rule = rules[0], busy = false;
  const mPlot = new M.Plot($('#mPlot'), { view: rule.v });
  const tbody = $('#mTable tbody');
  const ballIn = $('#ballIn'), ballOut = $('#ballOut'), box = $('#mBox'), msg = $('#mMsg');
  $('#mRules').innerHTML = rules.map((r, k) => `<button type="button" class="chip${k ? '' : ' on'}" data-k="${k}"><span class="m">${r.t}</span></button>`).join('');
  $('#mRules').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b || busy) return;
    $$('#mRules .chip').forEach(c => c.classList.toggle('on', c === b));
    rule = rules[+b.dataset.k];
    $('#mRuleLbl').textContent = rule.t;
    tbody.innerHTML = '';
    mPlot.setView(rule.v, true);
    mPlot.set([{ type: 'fn', f: rule.f, color: '--grid2', width: 2, dash: [5, 5], trace: false }]);
    msg.textContent = '';
  });
  mPlot.set([{ type: 'fn', f: rule.f, color: '--grid2', width: 2, dash: [5, 5] }]);

  const wait = (el, kf, o) => (M.reduced() || !el.animate ? Promise.resolve() : el.animate(kf, Object.assign({ fill: 'forwards' }, o)).finished);
  async function runMachine(x) {
    if (busy) return;
    const y = rule.f(x);
    busy = true;
    msg.textContent = '';
    ballIn.textContent = fmt(x);
    ballOut.style.opacity = 0;
    const stage = $('#mStage');
    const dist = stage.clientWidth / 2 - ballIn.offsetLeft - 32;
    ballIn.getAnimations && ballIn.getAnimations().forEach(a => a.cancel());
    ballOut.getAnimations && ballOut.getAnimations().forEach(a => a.cancel());
    await wait(ballIn, [{ transform: 'translateX(0) scale(1)', opacity: 1 }, { transform: `translateX(${dist}px) scale(.5)`, opacity: 0 }], { duration: 800, easing: 'ease-in' });
    box.classList.add('work');
    await new Promise(r => setTimeout(r, M.reduced() ? 0 : 800));
    box.classList.remove('work');
    if (!isFinite(y)) {
      msg.textContent = `Makina nuk pranon x = ${fmt(x)}: ky numër nuk bën pjesë në bashkësinë e përcaktimit.`;
      ballIn.getAnimations && ballIn.getAnimations().forEach(a => a.cancel());
      busy = false;
      return;
    }
    ballOut.textContent = fmt(y);
    const back = stage.clientWidth / 2 - (stage.clientWidth - ballOut.offsetLeft - 32);
    await wait(ballOut, [{ transform: `translateX(${-back}px) scale(.5)`, opacity: 0 }, { transform: 'translateX(0) scale(1)', opacity: 1 }], { duration: 800, easing: 'ease-out' });
    ballOut.style.opacity = 1;
    ballIn.getAnimations && ballIn.getAnimations().forEach(a => a.cancel());
    // Tabela dhe grafiku
    const tr = document.createElement('tr');
    tr.className = 'new';
    tr.innerHTML = `<td>${fmt(x)}</td><td>${fmt(y)}</td><td>${pt(x, y)}</td>`;
    tbody.prepend(tr);
    while (tbody.children.length > 6) tbody.lastChild.remove();
    const v = mPlot.v;
    if (x < v.xmin || x > v.xmax || y < v.ymin || y > v.ymax) {
      mPlot.setView({ xmin: Math.min(v.xmin, x - 1), xmax: Math.max(v.xmax, x + 1), ymin: Math.min(v.ymin, y - 1), ymax: Math.max(v.ymax, y + 1) });
    }
    mPlot.add({ type: 'pt', x, y, color: '--c2', r: 6 });
    const n = mPlot.items.filter(i => i.type === 'pt').length;
    msg.textContent = `${rule.t.replace('(x)', '(' + fmt(x) + ')').replace(/x/g, '(' + fmt(x) + ')')} = ${fmt(y)}.` + (n >= 4 ? ' Sa më shumë pika, aq më qartë duket grafiku!' : '');
    busy = false;
  }
  $('#mForm').addEventListener('submit', e => {
    e.preventDefault();
    const x = M.num($('#mIn').value);
    if (!isFinite(x)) { msg.textContent = 'Shkruani një numër, p.sh. 3 ose −1,5.'; return; }
    runMachine(x);
  });
  $('#mRand').addEventListener('click', () => {
    let x = Math.round((Math.random() * 8 - 4) * 2) / 2;
    if (rule === rules[4]) x = [0, 1, 2, 4, 6.25, 9][Math.floor(Math.random() * 6)];
    $('#mIn').value = fmt(x);
    runMachine(x);
  });

  /* ---------- Diagrami me shigjeta ---------- */
  const svg = $('#arrowSvg');
  const A = [1, 2, 3, 4], B = [1, 4, 9, 16];
  const ay = k => 55 + k * 52;
  let pairs = [[0, 0], [1, 1], [2, 2], [3, 3]], sel = null, fresh = null;
  const presets = { fn: [[0, 0], [1, 1], [2, 2], [3, 3]], no: [[0, 0], [0, 1], [1, 1], [2, 2]], clear: [] };
  function drawArrows() {
    const outA = A.map((_, k) => pairs.filter(p => p[0] === k).length);
    let h = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--coral)"/></marker></defs>
      <ellipse class="set" cx="90" cy="135" rx="62" ry="118"/><ellipse class="set" cx="330" cy="135" rx="62" ry="118"/>
      <text class="lbl" x="82" y="18">A</text><text class="lbl" x="322" y="18">B</text>`;
    pairs.forEach(([i, j], k) => {
      const d = `M112 ${ay(i)} C 200 ${ay(i)}, 220 ${ay(j)}, 306 ${ay(j)}`;
      const isNew = fresh && fresh[0] === i && fresh[1] === j;
      h += `<path class="arr-hit" d="${d}" data-k="${k}"/><path class="arr${isNew ? ' draw' : ''}" d="${d}" marker-end="url(#ah)" data-k="${k}"/>`;
    });
    A.forEach((v, k) => { h += `<g class="node${sel === k ? ' sel' : ''}${outA[k] !== 1 ? ' warn' : ''}" data-a="${k}" tabindex="0" role="button" aria-label="Elementi ${v} i A"><circle cx="90" cy="${ay(k)}" r="20"/><text x="90" y="${ay(k)}">${v}</text></g>`; });
    B.forEach((v, k) => { h += `<g class="node" data-b="${k}" tabindex="0" role="button" aria-label="Elementi ${v} i B"><circle cx="330" cy="${ay(k)}" r="20"/><text x="330" y="${ay(k)}">${v}</text></g>`; });
    svg.innerHTML = h;
    fresh = null;
    // Gjykimi
    const st = $('#arrowStatus');
    const issues = [];
    A.forEach((v, k) => {
      if (outA[k] === 0) issues.push(`elementi ${v} nuk ka shëmbëlltyrë`);
      if (outA[k] > 1) issues.push(`elementi ${v} ka ${outA[k]} shëmbëlltyra`);
    });
    if (!issues.length) {
      const inB = B.map((_, k) => pairs.filter(p => p[1] === k).length);
      const shared = inB.some(c => c > 1);
      st.className = 'status ok';
      st.textContent = 'Po, ky është funksion: çdo element i A ka saktësisht një shëmbëlltyrë në B.' + (shared ? ' Dy elemente kanë të njëjtën shëmbëlltyrë, dhe kjo lejohet.' : '') + (inB.some(c => !c) ? ' Disa elemente të B mbeten pa shigjetë, edhe kjo lejohet.' : '');
    } else {
      st.className = 'status bad';
      st.textContent = 'Nuk është funksion: ' + issues.join('; ') + '.';
    }
  }
  function pick(t) {
    const g = t.closest('[data-a],[data-b],[data-k]');
    if (!g) return;
    if (g.dataset.k !== undefined) { pairs.splice(+g.dataset.k, 1); drawArrows(); return; }
    if (g.dataset.a !== undefined) { sel = sel === +g.dataset.a ? null : +g.dataset.a; drawArrows(); return; }
    if (sel === null) { $('#arrowStatus').className = 'status'; $('#arrowStatus').textContent = 'Zgjidh fillimisht një element të A (majtas).'; return; }
    const j = +g.dataset.b;
    const k = pairs.findIndex(p => p[0] === sel && p[1] === j);
    if (k >= 0) pairs.splice(k, 1); else { pairs.push([sel, j]); fresh = [sel, j]; }
    sel = null;
    drawArrows();
  }
  svg.addEventListener('click', e => pick(e.target));
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const k = e.target.dataset; pick(e.target); const again = k.a !== undefined ? svg.querySelector(`[data-a="${k.a}"]`) : k.b !== undefined ? svg.querySelector(`[data-b="${k.b}"]`) : null; again && again.focus(); } });
  $$('[data-preset]').forEach(b => b.addEventListener('click', () => { pairs = presets[b.dataset.preset].map(p => p.slice()); sel = null; drawArrows(); }));
  drawArrows();

  /* ---------- Mënyrat e dhënies: grafiku i vogël ---------- */
  const wp = new M.Plot($('#waysPlot'), { view: { xmin: -3, xmax: 3, ymin: -1.8, ymax: 3.6 }, ticks: false });
  wp.set([{ type: 'fn', f: x => x * x - 1, color: '--c1', width: 2.5 },
    ...[-2, -1, 0, 1, 2].map(x => ({ type: 'pt', x, y: x * x - 1, color: '--c2', r: 4 }))]);

  /* ---------- Testi i vijës vertikale ---------- */
  const curves = [
    { n: 'Parabola y = x² − 2', br: [x => x * x - 2] },
    { n: 'Kubike y = x³/4 − x', br: [x => x * x * x / 4 - x] },
    { n: 'Rrethi x² + y² = 9', br: [x => Math.sqrt(9 - x * x), x => -Math.sqrt(9 - x * x)] },
    { n: 'Parabola anësore x = y² − 2', br: [x => Math.sqrt(x + 2), x => -Math.sqrt(x + 2)] },
    { n: 'Vija y = 2 sin x', br: [x => 2 * Math.sin(x)] }
  ];
  let cv = curves[0], vx = 1, scanning = null;
  const vp = new M.Plot($('#vltPlot'), { view: { xmin: -5.5, xmax: 5.5, ymin: -4, ymax: 4 } });
  const vst = $('#vltStatus'), range = $('#vltX');
  $('#vltCurves').innerHTML = curves.map((c, k) => `<button type="button" class="chip${k ? '' : ' on'}" data-k="${k}">${c.n}</button>`).join('');
  function hits(x) {
    const ys = [];
    cv.br.forEach(f => { const y = f(x); if (isFinite(y) && !ys.some(q => Math.abs(q - y) < 1e-6)) ys.push(y); });
    return ys;
  }
  function drawVlt(final) {
    const ys = hits(vx);
    const col = ys.length > 1 ? '--bad' : '--ok';
    vp.set([
      ...cv.br.map(f => ({ type: 'fn', f, color: '--c1', width: 3 })),
      { type: 'vline', x: vx, color: col, width: 2.5, dash: [8, 6], label: 'x = ' + fmt(vx) },
      ...ys.map(y => ({ type: 'pt', x: vx, y, color: col, r: 7 }))
    ]);
    if (final) return;
    vst.className = 'status ' + (ys.length > 1 ? 'bad' : 'ok');
    vst.textContent = ys.length === 0 ? `Për x = ${fmt(vx)} vija nuk pret grafikun (x nuk është në bashkësinë e përcaktimit).`
      : ys.length === 1 ? `Vija pret grafikun në 1 pikë: ${pt(vx, ys[0])}.`
        : `Vija pret grafikun në ${ys.length} pika! Një x ka ${ys.length} vlera y, pra kjo vijë NUK është grafik funksioni.`;
  }
  $('#vltCurves').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#vltCurves .chip').forEach(c => c.classList.toggle('on', c === b));
    cv = curves[+b.dataset.k];
    drawVlt();
  });
  range.addEventListener('input', () => { vx = +range.value; drawVlt(); });
  let dragging = false;
  const moveTo = e => { const r = vp.c.getBoundingClientRect(); vx = Math.max(-5, Math.min(5, vp.wx(e.clientX - r.left))); range.value = vx; drawVlt(); };
  vp.c.addEventListener('pointerdown', e => { dragging = true; vp.c.setPointerCapture(e.pointerId); moveTo(e); });
  vp.c.addEventListener('pointermove', e => { if (dragging) moveTo(e); });
  vp.c.addEventListener('pointerup', () => { dragging = false; });
  vp.c.style.touchAction = 'pan-y';
  $('#vltScan').addEventListener('click', () => {
    if (scanning) scanning();
    let worst = 0, at = null;
    scanning = M.animate(3500, t => {
      vx = -5 + 10 * t; range.value = vx;
      const n = hits(vx).length;
      if (n > worst) { worst = n; at = vx; }
      drawVlt();
    }, () => {
      scanning = null;
      vst.className = 'status ' + (worst > 1 ? 'bad' : 'ok');
      vst.textContent = worst > 1
        ? `Skanimi mbaroi: për x = ${fmt(at)} vija preu grafikun në ${worst} pika. Kjo vijë NUK është grafik funksioni.`
        : 'Skanimi mbaroi: çdo vijë vertikale e preu grafikun në të shumtën një pikë. Kjo ËSHTË grafik funksioni.';
    });
  });
  drawVlt();
})(window.M);
