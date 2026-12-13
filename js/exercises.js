/* Kapitulli 7: ushtrime me nivele, kontroll përgjigjesh dhe gjenerator */
(function (M) {
  'use strict';
  const { $, $$, fmt } = M;
  const F = (f, c = '--c1') => ({ type: 'fn', f, color: c, width: 3 });

  /* type: num (një numër) · list (disa numra) · mc (zgjedhje) · multi (disa fusha) */
  const bank = [
    [ // ---------- LEHTË ----------
      { id: 'l1', type: 'num', q: 'Jepet <span class="m">f(x) = 3x − 2</span>. Sa është <span class="m">f(4)</span>?', label: 'f(4) =', a: 10,
        hint: 'Zëvendëso <i>x</i> me 4 në formulë.', sol: '<span class="m">f(4) = 3·4 − 2 = 12 − 2 = 10</span>' },
      { id: 'l2', type: 'num', q: 'Jepet <span class="m">f(x) = x² + 1</span>. Gjeni <span class="m">f(−3)</span>.', label: 'f(−3) =', a: 10,
        hint: 'Kujdes me shenjën: <span class="m">(−3)² = (−3)·(−3)</span>.', sol: '<span class="m">f(−3) = (−3)² + 1 = 9 + 1 = 10</span>' },
      { id: 'l3', type: 'num', q: 'Gjeni zeron e funksionit <span class="m">f(x) = 2x − 8</span>.', label: 'x =', a: 4,
        hint: 'Zero është vlera e <i>x</i> për të cilën <span class="m">f(x) = 0</span>.', sol: '<span class="m">2x − 8 = 0 ⇒ 2x = 8 ⇒ x = 4</span>' },
      { id: 'l4', type: 'num', q: 'Grafiku i <span class="m">f(x) = 5x + 7</span> pret boshtin Oy në pikën <span class="m">(0; y)</span>. Gjeni <i>y</i>.', label: 'y =', a: 7,
        hint: 'Në boshtin Oy kemi <span class="m">x = 0</span>.', sol: '<span class="m">f(0) = 5·0 + 7 = 7</span>, pika është <span class="m">(0; 7)</span>.' },
      { id: 'l5', type: 'mc', q: 'Cila nga bashkësitë e çifteve përcakton një funksion nga <span class="m">A = {1, 2, 3}</span>?',
        opts: ['{(1; 2), (2; 3), (3; 2)}', '{(1; 2), (1; 3), (2; 4), (3; 1)}', '{(1; 1), (2; 2)}', '{(1; 3), (2; 3), (2; 1), (3; 3)}'], c: 0,
        hint: 'Çdo element i A duhet të shfaqet <b>saktësisht një herë</b> si numri i parë i çiftit.', sol: 'Vetëm te e para çdo element i A ka një shëmbëlltyrë. Te e dyta 1 ka dy shëmbëlltyra, te e treta mungon 3, te e katërta 2 ka dy shëmbëlltyra.' },
      { id: 'l6', type: 'num', q: 'Në figurë është grafiku i një funksioni linear <i>f</i>. Sa është <span class="m">f(2)</span>?', label: 'f(2) =', a: 3,
        plot: { v: [-4, 4, -3, 5], items: () => [F(x => x + 1)] },
        hint: 'Gjej pikën e grafikut që ka abshisë <span class="m">x = 2</span> dhe lexo ordinatën e saj.', sol: 'Pika e grafikut mbi <span class="m">x = 2</span> është <span class="m">(2; 3)</span>, pra <span class="m">f(2) = 3</span>. (Funksioni është <span class="m">f(x) = x + 1</span>.)' },
      { id: 'l7', type: 'mc', q: 'Funksioni <span class="m">f(x) = −4x + 1</span> është:', opts: ['rritës', 'zbritës', 'konstant'], c: 1,
        hint: 'Shiko shenjën e koeficientit këndor <i>a</i>.', sol: '<span class="m">a = −4 &lt; 0</span>, prandaj funksioni është zbritës.' },
      { id: 'l8', type: 'mc', q: 'A ndodhet pika <span class="m">P(1; 4)</span> në grafikun e <span class="m">f(x) = x² + 3</span>?', opts: ['Po', 'Jo'], c: 0,
        hint: 'Krahaso <span class="m">f(1)</span> me ordinatën e pikës.', sol: '<span class="m">f(1) = 1 + 3 = 4</span>, e barabartë me ordinatën, pra po.' }
    ],
    [ // ---------- MESATAR ----------
      { id: 'm1', type: 'list', q: 'Gjeni zerot e funksionit <span class="m">f(x) = x² − 5x + 6</span>.', label: 'x =', a: [2, 3],
        hint: 'Llogarit <span class="m">Δ = b² − 4ac</span>, pastaj <span class="m">x = (−b ± √Δ)/2a</span>.', sol: '<span class="m">Δ = 25 − 24 = 1</span>; <span class="m">x = (5 ± 1)/2</span>, pra <span class="m">x₁ = 2, x₂ = 3</span>.' },
      { id: 'm2', type: 'multi', q: 'Gjeni kulmin <span class="m">V(x<sub>V</sub>; y<sub>V</sub>)</span> të parabolës <span class="m">y = x² − 6x + 5</span>.', fields: [['x<sub>V</sub> =', 3], ['y<sub>V</sub> =', -4]],
        hint: '<span class="m">x<sub>V</sub> = −b/2a</span>, pastaj <span class="m">y<sub>V</sub> = f(x<sub>V</sub>)</span>.', sol: '<span class="m">x<sub>V</sub> = 6/2 = 3</span>, <span class="m">y<sub>V</sub> = 9 − 18 + 5 = −4</span>, pra <span class="m">V(3; −4)</span>.' },
      { id: 'm3', type: 'mc', q: 'Bashkësia e përcaktimit e <span class="m">f(x) = 1/(x − 4)</span> është:', opts: ['ℝ \\ {4}', 'ℝ', '(4; +∞)', 'ℝ \\ {−4}'], c: 0,
        hint: 'Emëruesi nuk mund të jetë zero.', sol: '<span class="m">x − 4 ≠ 0 ⇒ x ≠ 4</span>, pra <span class="m">D = ℝ \\ {4}</span>.' },
      { id: 'm4', type: 'mc', q: 'Bashkësia e përcaktimit e <span class="m">f(x) = √(6 − 2x)</span> është:', opts: ['(−∞; 3]', '[3; +∞)', '(−∞; 3)', 'ℝ'], c: 0,
        hint: 'Shprehja nën rrënjë duhet të jetë ≥ 0.', sol: '<span class="m">6 − 2x ≥ 0 ⇒ −2x ≥ −6 ⇒ x ≤ 3</span> (kur pjesëtojmë me numër negativ, shenja e mosbarazimit ndryshon).' },
      { id: 'm5', type: 'mc', q: 'Funksioni <span class="m">f(x) = x⁴ − 3x²</span> është:', opts: ['çift', 'tek', 'as çift, as tek'], c: 0,
        hint: 'Llogarit <span class="m">f(−x)</span> dhe krahasoje me <span class="m">f(x)</span>.', sol: '<span class="m">f(−x) = (−x)⁴ − 3(−x)² = x⁴ − 3x² = f(x)</span>, pra funksioni është çift.' },
      { id: 'm6', type: 'num', q: 'Për cilën vlerë të <i>a</i> grafiku i <span class="m">f(x) = ax + 3</span> kalon nga pika <span class="m">(2; 11)</span>?', label: 'a =', a: 4,
        hint: 'Pika është në grafik, pra <span class="m">f(2) = 11</span>.', sol: '<span class="m">2a + 3 = 11 ⇒ 2a = 8 ⇒ a = 4</span>' },
      { id: 'm7', type: 'multi', q: 'Në figurë është grafiku i një funksioni kuadratik. Sa është vlera më e madhe e funksionit dhe për cilin <i>x</i> arrihet?', fields: [['max f =', 4], ['për x =', 1]],
        plot: { v: [-3, 5, -3, 5], items: () => [F(x => -((x - 1) ** 2) + 4, '--c2')] },
        hint: 'Vlera më e madhe është ordinata e kulmit të parabolës.', sol: 'Kulmi është <span class="m">(1; 4)</span>, pra <span class="m">max f = 4</span> për <span class="m">x = 1</span>. Funksioni: <span class="m">f(x) = −(x − 1)² + 4</span>.' },
      { id: 'm8', type: 'multi', q: 'Grafiku i funksionit linear <span class="m">f(x) = ax + b</span> kalon nga <span class="m">A(0; 2)</span> dhe <span class="m">B(3; 8)</span>. Gjeni <i>a</i> dhe <i>b</i>.', fields: [['a =', 2], ['b =', 2]],
        hint: 'Pika <i>A</i> është në Oy, prandaj jep direkt <i>b</i>.', sol: '<span class="m">b = f(0) = 2</span>; <span class="m">3a + 2 = 8 ⇒ a = 2</span>. Pra <span class="m">f(x) = 2x + 2</span>.' }
    ],
    [ // ---------- VËSHTIRË ----------
      { id: 'v1', type: 'mc', q: 'Bashkësia e përcaktimit e <span class="m">f(x) = √(x + 3) / (x² − 4)</span> është:', opts: ['[−3; +∞) \\ {−2; 2}', '(−3; +∞) \\ {2}', 'ℝ \\ {−2; 2}', '[−3; 2)'], c: 0,
        hint: 'Dy kushte: nën rrënjë ≥ 0 dhe emëruesi ≠ 0.', sol: '<span class="m">x + 3 ≥ 0 ⇒ x ≥ −3</span>; <span class="m">x² − 4 ≠ 0 ⇒ x ≠ ±2</span>. Pra <span class="m">D = [−3; +∞) \\ {−2; 2}</span>.' },
      { id: 'v2', type: 'list', q: 'Gjeni të gjitha zerot e <span class="m">f(x) = x³ − 4x</span>.', label: 'x =', a: [-2, 0, 2],
        hint: 'Nxirr <i>x</i> jashtë kllapave, pastaj përdor <span class="m">a² − b² = (a − b)(a + b)</span>.', sol: '<span class="m">x(x² − 4) = x(x − 2)(x + 2) = 0</span>, pra <span class="m">x ∈ {−2; 0; 2}</span>.' },
      { id: 'v3', type: 'num', q: 'Për cilën vlerë <b>pozitive</b> të <i>m</i> funksioni <span class="m">f(x) = x² + mx + 9</span> ka vetëm një zero?', label: 'm =', a: 6,
        hint: 'Një zero e vetme do të thotë <span class="m">Δ = 0</span>.', sol: '<span class="m">Δ = m² − 36 = 0 ⇒ m = ±6</span>. Vlera pozitive: <span class="m">m = 6</span>.' },
      { id: 'v4', type: 'multi', q: 'Jepen <span class="m">f(x) = 2x − 1</span> dhe <span class="m">g(x) = x² + 1</span>. Gjeni <span class="m">f(g(2))</span> dhe <span class="m">g(f(2))</span>.', fields: [['f(g(2)) =', 9], ['g(f(2)) =', 10]],
        hint: 'Fillo nga brenda: llogarit fillimisht <span class="m">g(2)</span> dhe <span class="m">f(2)</span>.', sol: '<span class="m">g(2) = 5 ⇒ f(5) = 9</span>; <span class="m">f(2) = 3 ⇒ g(3) = 10</span>. Rendi ka rëndësi!' },
      { id: 'v5', type: 'mc', q: 'Bashkësia e vlerave e <span class="m">f(x) = −x² + 4x − 1</span> është:', opts: ['(−∞; 3]', '[3; +∞)', '(−∞; −1]', 'ℝ'], c: 0,
        hint: 'Parabola hapet poshtë; gjej ordinatën e kulmit.', sol: '<span class="m">x<sub>V</sub> = −4/(−2) = 2</span>, <span class="m">f(2) = −4 + 8 − 1 = 3</span>. Meqë <span class="m">a &lt; 0</span>, <span class="m">E(f) = (−∞; 3]</span>.' },
      { id: 'v6', type: 'mc', q: 'Grafiku i <span class="m">y = |x|</span> zhvendoset 3 njësi djathtas dhe 2 njësi poshtë. Cila është formula e grafikut të ri?', opts: ['y = |x − 3| − 2', 'y = |x + 3| − 2', 'y = |x − 2| + 3', 'y = |x − 3| + 2'], c: 0,
        hint: 'Djathtas me <i>h</i>: <span class="m">f(x − h)</span>; poshtë me <i>k</i>: <span class="m">f(x) − k</span>.', sol: 'Djathtas 3: <span class="m">|x − 3|</span>; poshtë 2: <span class="m">|x − 3| − 2</span>.' },
      { id: 'v7', type: 'num', q: 'Jepet <span class="m">f(x) = (x − 1)/(x + 2)</span>. Për cilin <i>x</i> kemi <span class="m">f(x) = 2</span>?', label: 'x =', a: -5,
        hint: 'Shumëzo të dyja anët me <span class="m">(x + 2)</span>, me kusht <span class="m">x ≠ −2</span>.', sol: '<span class="m">x − 1 = 2(x + 2) ⇒ x − 1 = 2x + 4 ⇒ x = −5</span>. Kontroll: <span class="m">−5 ≠ −2</span> ✓' },
      { id: 'v8', type: 'mc', q: 'Për cilat <i>x</i> kemi <span class="m">f(x) &lt; 0</span>, ku <span class="m">f(x) = x² − 2x − 3</span>?', opts: ['(−1; 3)', '(−∞; −1) ∪ (3; +∞)', '(−3; 1)', '[−1; 3]'], c: 0,
        hint: 'Gjej zerot; parabola hapet lart, pra është negative midis tyre.', sol: 'Zerot: <span class="m">x = −1</span> dhe <span class="m">x = 3</span>. Meqë <span class="m">a &gt; 0</span>, <span class="m">f(x) &lt; 0</span> për <span class="m">x ∈ (−1; 3)</span>.' },
      { id: 'v9', type: 'list', q: 'Në figurë është grafiku i <span class="m">f(x) = |x − 1| − 2</span>. Gjeni zerot e funksionit.', label: 'x =', a: [-1, 3],
        plot: { v: [-4, 6, -3, 4], items: () => [F(x => Math.abs(x - 1) - 2)] },
        hint: 'Zerot janë abshisat e pikave ku grafiku pret Ox. Ose zgjidh <span class="m">|x − 1| = 2</span>.', sol: '<span class="m">|x − 1| = 2 ⇒ x − 1 = 2</span> ose <span class="m">x − 1 = −2</span>, pra <span class="m">x = 3</span> ose <span class="m">x = −1</span>.' }
    ]
  ];
  const LV = ['Lehtë', 'Mesatar', 'Vështirë'];

  /* ---------- Kontrolli i përgjigjeve ---------- */
  const close = (u, a) => isFinite(u) && Math.abs(u - a) <= 0.005 + 1e-9;
  function parseList(s, n) {
    let parts = s.split(';');
    if (parts.length === 1 && n > 1) parts = s.split(/,(?!\d)|\s+dhe\s+|\s+/);
    if (parts.length === 1 && n > 1) parts = s.split(',');
    return parts.map(p => p.trim()).filter(Boolean).map(M.num);
  }
  function check(ex, card) {
    if (ex.type === 'mc') {
      const r = $('input[type=radio]:checked', card);
      if (!r) return { empty: true };
      return { ok: +r.value === ex.c, pick: +r.value };
    }
    if (ex.type === 'num') {
      const s = $('input[type=text]', card).value;
      if (!s.trim()) return { empty: true };
      const v = M.num(s);
      if (!isFinite(v)) return { bad: 'Nuk e kuptova përgjigjen. Shkruaj një numër, p.sh. 4, −1,5 ose 3/2.' };
      return { ok: close(v, ex.a) };
    }
    if (ex.type === 'list') {
      const s = $('input[type=text]', card).value;
      if (!s.trim()) return { empty: true };
      const vs = parseList(s, ex.a.length);
      if (vs.some(v => !isFinite(v))) return { bad: 'Shkruaj numrat të ndarë me pikëpresje, p.sh. 2; 3.' };
      const u = [...new Set(vs.map(v => Math.round(v * 1000) / 1000))].sort((p, q) => p - q);
      const a = ex.a.slice().sort((p, q) => p - q);
      if (u.length !== a.length) return { ok: false, more: u.length < a.length ? `Funksioni ka ${a.length} zero, ti ke shkruar ${u.length}.` : 'Ke shkruar më shumë numra se sa duhet.' };
      return { ok: u.every((v, k) => close(v, a[k])) };
    }
    const ins = $$('input[type=text]', card);
    if (ins.every(i => !i.value.trim())) return { empty: true };
    const res = ins.map((i, k) => close(M.num(i.value), ex.fields[k][1]));
    ins.forEach((i, k) => { i.style.borderColor = res[k] ? 'var(--ok)' : 'var(--bad)'; });
    return { ok: res.every(Boolean), more: res.some(Boolean) && !res.every(Boolean) ? 'Një pjesë është e saktë (kutia e gjelbër).' : '' };
  }

  /* ---------- Shfaqja e një ushtrimi ---------- */
  let uid = 0;
  function card(ex, n, opts) {
    const id = 'q' + (++uid);
    const el = document.createElement('article');
    el.className = 'card ex' + (opts.solved ? ' solved' : '');
    let inputs = '';
    if (ex.type === 'mc') {
      const order = ex.opts.map((_, k) => k).sort(() => Math.random() - 0.5);
      inputs = `<div class="opts" role="radiogroup">${order.map(k => `<label class="opt"><input type="radio" name="${id}" value="${k}"><span class="m">${ex.opts[k]}</span></label>`).join('')}</div>`;
    }
    else if (ex.type === 'multi') inputs = `<div class="fields">${ex.fields.map(([l], k) => `<label for="${id}-${k}">${l}</label><input type="text" id="${id}-${k}" inputmode="decimal" autocomplete="off">`).join('')}</div>`;
    else inputs = `<div class="fields"><label for="${id}-0">${ex.label || 'Përgjigja:'}</label><input type="text" id="${id}-0" autocomplete="off" placeholder="${ex.type === 'list' ? 'p.sh. 1; 4' : ''}"></div>`;
    el.innerHTML = `<div class="ex-n"><span>${opts.title || 'Ushtrimi ' + n}</span><span class="done">${opts.solved ? '✓ zgjidhur' : ''}</span></div>
      <p class="ex-q">${ex.q}</p>${ex.plot ? '<canvas class="plot" aria-label="Grafiku i ushtrimit"></canvas>' : ''}
      <form>${inputs}<div class="row"><button class="btn" type="submit">Kontrollo</button><button class="btn btn-soft" type="button" data-a="hint">Ndihmë</button><button class="btn btn-soft" type="button" data-a="sol">Zgjidhja</button></div></form>
      <div class="fb-box" aria-live="polite"></div>`;
    if (ex.plot) {
      requestAnimationFrame(() => {
        const p = new M.Plot($('canvas', el), { view: { xmin: ex.plot.v[0], xmax: ex.plot.v[1], ymin: ex.plot.v[2], ymax: ex.plot.v[3] } });
        p.set(ex.plot.items());
      });
    }
    let tries = 0;
    const fb = $('.fb-box', el);
    const say = (cls, html) => { fb.innerHTML = `<div class="fb ${cls}">${html}</div>`; };
    $('form', el).addEventListener('submit', e => {
      e.preventDefault();
      const r = check(ex, el);
      if (r.empty) return say('bad', 'Shkruaj ose zgjidh fillimisht një përgjigje.');
      if (r.bad) return say('bad', r.bad);
      tries++;
      if (ex.type === 'mc') $$('.opt', el).forEach(o => { const k = +$('input', o).value; o.classList.toggle('right', r.ok && k === ex.c); o.classList.toggle('wrongpick', !r.ok && k === r.pick); });
      if (r.ok) {
        el.classList.remove('wrong'); el.classList.add('solved');
        $('.done', el).textContent = '✓ zgjidhur';
        say('ok', `Saktë! ${tries === 1 ? 'Në përpjekjen e parë.' : ''}<div class="fb sol">${ex.sol}</div>`);
        opts.onSolve && opts.onSolve(tries);
      } else {
        el.classList.add('wrong');
        say('bad', `Jo ende. ${r.more || ''} ${tries >= 2 ? 'Shiko “Ndihmë” ose “Zgjidhja”.' : 'Provo përsëri!'}`);
        opts.onWrong && opts.onWrong();
      }
    });
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a;
      if (a === 'hint') say('hint', '<b>Ndihmë:</b> ' + ex.hint);
      if (a === 'sol') say('sol', '<b>Zgjidhja:</b> ' + ex.sol);
    });
    return el;
  }

  /* ---------- Nivelet dhe progresi ---------- */
  const KEY = 'fx-ushtrime-v1';
  const solved = M.store.get(KEY, {});
  let lvl = 0;
  const isSolved = id => !!solved[id];
  function updateTabs() {
    $('#lvlTabs').innerHTML = LV.map((n, k) => {
      const done = bank[k].filter(e => isSolved(e.id)).length;
      return `<button type="button" class="tab" role="tab" aria-selected="${k === lvl}" data-k="${k}">${n} · ${done}/${bank[k].length}</button>`;
    }).join('');
    const done = bank[lvl].filter(e => isSolved(e.id)).length;
    $('#lvlScore').textContent = `${done} / ${bank[lvl].length} të zgjidhura`;
    $('#lvlBar').style.width = (100 * done / bank[lvl].length) + '%';
  }
  function showLevel(k) {
    lvl = k;
    const list = $('#exList');
    list.innerHTML = '';
    bank[k].forEach((ex, n) => list.appendChild(card(ex, n + 1, {
      solved: isSolved(ex.id),
      onSolve: () => { solved[ex.id] = 1; M.store.set(KEY, solved); updateTabs(); }
    })));
    updateTabs();
  }
  $('#lvlTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) showLevel(+b.dataset.k); });
  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn btn-soft'; resetBtn.type = 'button'; resetBtn.textContent = 'Rifillo nivelin';
  resetBtn.addEventListener('click', () => { bank[lvl].forEach(e => delete solved[e.id]); M.store.set(KEY, solved); showLevel(lvl); });
  $('.level-bar .progress').appendChild(resetBtn);
  showLevel(0);

  /* ---------- Gjeneratori i ushtrimeve të rastësishme ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const Rnz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function poly(terms) {
    let s = '';
    terms.forEach(([c, v]) => {
      if (c === 0) return;
      const neg = c < 0, ac = Math.abs(c);
      s += s ? (neg ? ' − ' : ' + ') : (neg ? '−' : '');
      s += (v && ac === 1 ? '' : fmt(ac)) + v;
    });
    return s || '0';
  }
  const m = s => `<span class="m">${s}</span>`;
  const gens = [
    [
      () => { const a = Rnz(-5, 5), b = R(-9, 9), c = R(-4, 4), y = a * c + b;
        return { type: 'num', q: `Jepet ${m('f(x) = ' + poly([[a, 'x'], [b, '']]))}. Gjeni ${m(`f(${fmt(c)})`)}.`, label: `f(${fmt(c)}) =`, a: y,
          hint: `Zëvendëso <i>x</i> me ${fmt(c)}.`, sol: m(`f(${fmt(c)}) = ${fmt(a)}·(${fmt(c)})${b ? (b > 0 ? ' + ' : ' − ') + fmt(Math.abs(b)) : ''} = ${fmt(y)}`) }; },
      () => { const r = R(-6, 6), a = Rnz(-5, 5), b = -a * r;
        return { type: 'num', q: `Gjeni zeron e funksionit ${m('f(x) = ' + poly([[a, 'x'], [b, '']]))}.`, label: 'x =', a: r,
          hint: 'Zgjidh ekuacionin <span class="m">f(x) = 0</span>.', sol: m(`${poly([[a, 'x'], [b, '']])} = 0 ⇒ ${fmt(a)}x = ${fmt(-b)} ⇒ x = ${fmt(r)}`) }; },
      () => { const c = R(-6, 6), x = R(-4, 4), y = x * x + c;
        return { type: 'num', q: `Jepet ${m('f(x) = ' + poly([[1, 'x²'], [c, '']]))}. Gjeni ${m(`f(${fmt(x)})`)}.`, label: `f(${fmt(x)}) =`, a: y,
          hint: 'Katrori i një numri negativ është pozitiv.', sol: m(`f(${fmt(x)}) = (${fmt(x)})²${c ? (c > 0 ? ' + ' : ' − ') + fmt(Math.abs(c)) : ''} = ${fmt(x * x)}${c ? (c > 0 ? ' + ' : ' − ') + fmt(Math.abs(c)) : ''} = ${fmt(y)}`) }; },
      () => { const a = Rnz(-4, 4);
        return { type: 'mc', q: `Funksioni ${m('f(x) = ' + poly([[a, 'x'], [R(-9, 9), '']]))} është:`, opts: ['rritës', 'zbritës', 'konstant'], c: a > 0 ? 0 : 1,
          hint: 'Shiko shenjën e koeficientit të <i>x</i>.', sol: `${m('a = ' + fmt(a))} ${a > 0 ? '&gt; 0, pra rritës' : '&lt; 0, pra zbritës'}.` }; }
    ],
    [
      () => { let r1 = R(-6, 6), r2 = R(-6, 6); if (r1 === r2) r2 = r1 + R(1, 3); const b = -(r1 + r2), c = r1 * r2;
        return { type: 'list', q: `Gjeni zerot e ${m('f(x) = ' + poly([[1, 'x²'], [b, 'x'], [c, '']]))}.`, label: 'x =', a: [r1, r2],
          hint: 'Përdor dallorin ose gjej dy numra me shumë −b dhe prodhim c.', sol: `${m(`Δ = ${fmt(b * b - 4 * c)}`)}; zerot janë ${m(fmt(Math.min(r1, r2)))} dhe ${m(fmt(Math.max(r1, r2)))}.` }; },
      () => { const xv = R(-4, 4), b = -2 * xv, c = R(-6, 6), yv = c - xv * xv;
        return { type: 'multi', q: `Gjeni kulmin e parabolës ${m('y = ' + poly([[1, 'x²'], [b, 'x'], [c, '']]))}.`, fields: [['x<sub>V</sub> =', xv], ['y<sub>V</sub> =', yv]],
          hint: '<span class="m">x<sub>V</sub> = −b/2a</span>', sol: `${m(`x<sub>V</sub> = ${fmt(-b)}/2 = ${fmt(xv)}`)}, ${m(`y<sub>V</sub> = f(${fmt(xv)}) = ${fmt(yv)}`)}` }; },
      () => { const a = Rnz(-3, 3), b = R(-5, 5), x1 = R(-3, 0), x2 = x1 + R(1, 3);
        return { type: 'multi', q: `Grafiku i ${m('f(x) = ax + b')} kalon nga ${m(`A(${fmt(x1)}; ${fmt(a * x1 + b)})`)} dhe ${m(`B(${fmt(x2)}; ${fmt(a * x2 + b)})`)}. Gjeni <i>a</i> dhe <i>b</i>.`, fields: [['a =', a], ['b =', b]],
          hint: '<span class="m">a = (y₂ − y₁)/(x₂ − x₁)</span>, pastaj zëvendëso një pikë.', sol: `${m(`a = ${fmt(a * (x2 - x1))}/${fmt(x2 - x1)} = ${fmt(a)}`)}, ${m(`b = ${fmt(b)}`)}, pra ${m('f(x) = ' + poly([[a, 'x'], [b, '']]))}.` }; },
      () => { const h = R(-6, 6), kind = pick(['frac', 'sqrt']);
        if (kind === 'frac') return { type: 'mc', q: `Bashkësia e përcaktimit e ${m(`f(x) = 1/(${poly([[1, 'x'], [-h, '']])})`)} është:`, opts: [`ℝ \\ {${fmt(h)}}`, `ℝ \\ {${fmt(-h)}}`, 'ℝ', `(${fmt(h)}; +∞)`].filter((o, k, arr) => arr.indexOf(o) === k), c: 0,
          hint: 'Emëruesi ≠ 0.', sol: m(`x ≠ ${fmt(h)}`) };
        return { type: 'mc', q: `Bashkësia e përcaktimit e ${m(`f(x) = √(${poly([[1, 'x'], [-h, '']])})`)} është:`, opts: [`[${fmt(h)}; +∞)`, `(${fmt(h)}; +∞)`, `(−∞; ${fmt(h)}]`, 'ℝ'], c: 0,
          hint: 'Nën rrënjë ≥ 0.', sol: m(`x − (${fmt(h)}) ≥ 0 ⇒ x ≥ ${fmt(h)}`) }; }
    ],
    [
      () => { const a = Rnz(-3, 3), b = R(-5, 5), c = R(-5, 5), x = R(-3, 3), g = x * x + c, y = a * g + b;
        return { type: 'num', q: `Jepen ${m('f(x) = ' + poly([[a, 'x'], [b, '']]))} dhe ${m('g(x) = ' + poly([[1, 'x²'], [c, '']]))}. Gjeni ${m(`f(g(${fmt(x)}))`)}.`, label: `f(g(${fmt(x)})) =`, a: y,
          hint: `Llogarit fillimisht ${m(`g(${fmt(x)})`)}.`, sol: `${m(`g(${fmt(x)}) = ${fmt(g)}`)}, pastaj ${m(`f(${fmt(g)}) = ${fmt(y)}`)}.` }; },
      () => { const k = R(1, 7), c = k * k;
        return { type: 'num', q: `Për cilën vlerë <b>pozitive</b> të <i>m</i> funksioni ${m(`f(x) = x² + mx + ${c}`)} ka vetëm një zero?`, label: 'm =', a: 2 * k,
          hint: 'Një zero e vetme ⇔ <span class="m">Δ = 0</span>.', sol: `${m(`Δ = m² − ${4 * c} = 0 ⇒ m = ±${2 * k}`)}; vlera pozitive: ${m(fmt(2 * k))}.` }; },
      () => { const xv = R(-4, 4), b = -2 * xv, c = R(-6, 6), yv = c - xv * xv;
        return { type: 'num', q: `Gjeni vlerën më të vogël të funksionit ${m('f(x) = ' + poly([[1, 'x²'], [b, 'x'], [c, '']]))}.`, label: 'min f =', a: yv,
          hint: 'Parabola hapet lart; vlera më e vogël është ordinata e kulmit.', sol: `${m(`x<sub>V</sub> = ${fmt(xv)}`)}, ${m(`min f = f(${fmt(xv)}) = ${fmt(yv)}`)}.` }; },
      () => { const h = Rnz(-4, 4), k = Rnz(-4, 4);
        const opts = [`y = |x ${h > 0 ? '−' : '+'} ${Math.abs(h)}| ${k > 0 ? '+' : '−'} ${Math.abs(k)}`, `y = |x ${h > 0 ? '+' : '−'} ${Math.abs(h)}| ${k > 0 ? '+' : '−'} ${Math.abs(k)}`, `y = |x ${k > 0 ? '−' : '+'} ${Math.abs(k)}| ${h > 0 ? '+' : '−'} ${Math.abs(h)}`, `y = |x ${h > 0 ? '−' : '+'} ${Math.abs(h)}| ${k > 0 ? '−' : '+'} ${Math.abs(k)}`];
        return { type: 'mc', q: `Grafiku i ${m('y = |x|')} zhvendoset ${Math.abs(h)} njësi ${h > 0 ? 'djathtas' : 'majtas'} dhe ${Math.abs(k)} njësi ${k > 0 ? 'lart' : 'poshtë'}. Formula e re është:`,
          opts: opts.filter((o, j) => opts.indexOf(o) === j), c: 0, hint: 'Djathtas/majtas ndryshon brenda modulit (me shenjë të kundërt), lart/poshtë jashtë tij.', sol: m(opts[0]) }; }
    ]
  ];
  let streak = 0;
  function newGen() {
    const l = +$('#genLvl').value;
    const ex = pick(gens[l])();
    const box = $('#genBox');
    box.innerHTML = '';
    let first = true;
    box.appendChild(card(ex, 0, {
      title: 'Ushtrim i rastësishëm · ' + LV[l],
      onSolve: tries => { if (first) { streak = tries === 1 ? streak + 1 : 0; $('#streak').textContent = streak; } first = false; },
      onWrong: () => { if (first) { streak = 0; $('#streak').textContent = 0; } }
    }));
  }
  $('#genNew').addEventListener('click', newGen);
  $('#genLvl').addEventListener('change', newGen);
  newGen();
})(window.M);
