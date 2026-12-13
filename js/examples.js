/* Kapitulli 6: shembuj të zgjidhur hap pas hapi */
(function (M) {
  'use strict';
  const { $, $$, fmt } = M;
  const LV = ['Niveli: lehtë', 'Niveli: mesatar', 'Niveli: vështirë'];
  const P = (x, y, c, label, pos) => ({ type: 'pt', x, y, color: c, r: 6, label, pos });
  const F = (f, c = '--c1', w = 3.2, extra = {}) => Object.assign({ type: 'fn', f, color: c, width: w }, extra);

  const examples = [
    {
      tab: 'Drejtëza', lvl: 0, title: 'Ndërtimi i grafikut të funksionit linear',
      task: 'Ndërtoni grafikun e funksionit <span class="m">f(x) = 2x − 3</span> dhe gjeni pikëprerjet e tij me boshtet koordinative.',
      view: [-3, 5, -6, 5],
      steps: [
        { t: 'Bashkësia e përcaktimit', h: 'Formula është polinom (nuk ka thyesa me <i>x</i> në emërues, as rrënjë), prandaj <span class="m">D(f) = ℝ</span>.' },
        { t: 'Tabela e vlerave', h: 'Zgjedhim disa vlera të <i>x</i>: <table class="vt mini"><tr><th>x</th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th>y</th><td>−3</td><td>−1</td><td>1</td><td>3</td></tr></table>Për shembull <span class="m">f(2) = 2·2 − 3 = 1</span>.',
          add: () => [[0, -3], [1, -1], [2, 1], [3, 3]].map(([x, y]) => P(x, y, '--c2')) },
        { t: 'Vizatojmë drejtëzën', h: 'Grafiku i funksionit linear është <b>drejtëz</b>. Mjaftojnë dy pika, por pikat e tjera vërtetojnë që nuk kemi gabuar.', add: () => [F(x => 2 * x - 3)] },
        { t: 'Pikëprerja me Oy', h: 'Vendosim <span class="m">x = 0</span>: <span class="m">f(0) = 2·0 − 3 = −3</span>. Pika është <span class="m">(0; −3)</span>.', add: () => [P(0, -3, '--c4', '(0; −3)', 'r')] },
        { t: 'Pikëprerja me Ox', h: 'Zgjidhim <span class="m">2x − 3 = 0 ⇒ 2x = 3 ⇒ x = 1,5</span>. Pika është <span class="m">(1,5; 0)</span>.', add: () => [P(1.5, 0, '--c4', '(1,5; 0)', 'br')] },
        { t: 'Përfundim', h: 'Koeficienti këndor <span class="m">a = 2 &gt; 0</span>, prandaj funksioni është <b>rritës</b> në ℝ.<br><span class="ans">Oy: (0; −3), Ox: (1,5; 0)</span>' }
      ]
    },
    {
      tab: 'Pika në grafik', lvl: 0, title: 'A ndodhet pika në grafik?',
      task: 'Jepet <span class="m">f(x) = x² + 1</span>. A ndodhen pikat <span class="m">A(2; 5)</span> dhe <span class="m">B(−1; 3)</span> në grafikun e funksionit?',
      view: [-3, 3.5, -1, 7],
      steps: [
        { t: 'Rregulli', h: 'Pika <span class="m">M(a; b)</span> ndodhet në grafik atëherë dhe vetëm atëherë kur <span class="m">f(a) = b</span>. Pra llogarisim vlerën e funksionit te abshisa dhe e krahasojmë me ordinatën.', add: () => [F(x => x * x + 1, '--c1', 3, { alpha: .9 })] },
        { t: 'Pika A(2; 5)', h: '<span class="m">f(2) = 2² + 1 = 5</span>. Vlera përputhet me ordinatën e <i>A</i>, prandaj <b><i>A</i> ndodhet në grafik</b>.', add: () => [P(2, 5, '--ok', 'A(2; 5) ✓', 'l')] },
        { t: 'Pika B(−1; 3)', h: '<span class="m">f(−1) = (−1)² + 1 = 2 ≠ 3</span>. Prandaj <b><i>B</i> nuk ndodhet në grafik</b>. Pika e grafikut me abshisë −1 është <span class="m">(−1; 2)</span>.',
          add: () => [P(-1, 3, '--bad', 'B(−1; 3) ✗', 'l'), P(-1, 2, '--c1', '(−1; 2)', 'bl'), { type: 'seg', x1: -1, y1: 2.15, x2: -1, y2: 2.85, color: '--bad', width: 2, dash: [3, 3] }] },
        { t: 'Përfundim', h: '<span class="ans">A ∈ grafik, B ∉ grafik</span>' }
      ]
    },
    {
      tab: 'Parabola', lvl: 1, title: 'Studimi i funksionit kuadratik',
      task: 'Studioni funksionin <span class="m">f(x) = x² − 4x + 3</span> dhe ndërtoni grafikun e tij.',
      view: [-1.5, 5.5, -2, 6],
      steps: [
        { t: 'Koeficientët', h: '<span class="m">a = 1, b = −4, c = 3</span>. Meqë <span class="m">a = 1 &gt; 0</span>, parabola <b>hapet lart</b> dhe ka vlerë më të vogël.' },
        { t: 'Dallori', h: '<span class="m">Δ = b² − 4ac = (−4)² − 4·1·3 = 16 − 12 = 4</span>. Meqë Δ &gt; 0, funksioni ka dy zero.' },
        { t: 'Zerot', h: '<span class="m">x₁,₂ = (−b ± √Δ)/2a = (4 ± 2)/2</span>, pra <span class="m">x₁ = 1</span> dhe <span class="m">x₂ = 3</span>.', add: () => [P(1, 0, '--c2', 'x₁ = 1', 'bl'), P(3, 0, '--c2', 'x₂ = 3', 'br')] },
        { t: 'Kulmi dhe boshti i simetrisë', h: '<span class="m">x<sub>V</sub> = −b/2a = 4/2 = 2</span>, <span class="m">y<sub>V</sub> = f(2) = 4 − 8 + 3 = −1</span>. Kulmi <span class="m">V(2; −1)</span>, boshti i simetrisë <span class="m">x = 2</span>.',
          add: () => [{ type: 'vline', x: 2, color: '--muted', width: 1.5, dash: [6, 6], label: 'x = 2' }, P(2, -1, '--c4', 'V(2; −1)', 'br')] },
        { t: 'Pikëprerja me Oy', h: '<span class="m">f(0) = 3</span>, pika <span class="m">(0; 3)</span>. Nga simetria ndaj <span class="m">x = 2</span>, edhe <span class="m">(4; 3)</span> ndodhet në grafik.', add: () => [P(0, 3, '--c3', '(0; 3)', 'r'), P(4, 3, '--c3', '(4; 3)', 'l')] },
        { t: 'Vizatojmë parabolën', h: 'Bashkojmë pikat me një vijë të lëmuar, simetrike ndaj <span class="m">x = 2</span>.', add: () => [F(x => x * x - 4 * x + 3)] },
        { t: 'Përfundime', h: '<span class="m">E(f) = [−1; +∞)</span>; zbritës në <span class="m">(−∞; 2]</span>, rritës në <span class="m">[2; +∞)</span>; <span class="m">f(x) &lt; 0</span> për <span class="m">x ∈ (1; 3)</span> (zona e ngjyrosur).<br><span class="ans">min f = f(2) = −1</span>',
          add: () => [{ type: 'shade', f: x => x * x - 4 * x + 3, mode: 'neg', color: '--c2', alpha: .2 }] }
      ]
    },
    {
      tab: 'Bashkësia e përcaktimit', lvl: 1, title: 'Gjetja e bashkësisë së përcaktimit',
      task: 'Gjeni bashkësinë e përcaktimit të funksionit <span class="m">f(x) = √(x − 2) / (x − 5)</span>.',
      view: [-1, 11, -4, 5],
      steps: [
        { t: 'Shkruajmë kushtet', h: 'Kemi rrënjë katrore (nën rrënjë ≥ 0) dhe thyesë (emëruesi ≠ 0):<br><span class="m">x − 2 ≥ 0</span> dhe <span class="m">x − 5 ≠ 0</span>.' },
        { t: 'Kushti i rrënjës', h: '<span class="m">x − 2 ≥ 0 ⇒ x ≥ 2</span>. Majtas vijës <span class="m">x = 2</span> funksioni nuk ekziston.',
          add: () => [{ type: 'vline', x: 2, color: '--ok', width: 2, label: 'x ≥ 2' }] },
        { t: 'Kushti i emëruesit', h: '<span class="m">x − 5 ≠ 0 ⇒ x ≠ 5</span>. Për <span class="m">x = 5</span> do të pjesëtonim me zero.',
          add: () => [{ type: 'vline', x: 5, color: '--bad', width: 2, dash: [7, 6], label: 'x ≠ 5' }] },
        { t: 'Bashkojmë kushtet', h: 'Marrim <i>x</i> nga 2 e lart, por pa 5:<br><span class="ans">D(f) = [2; 5) ∪ (5; +∞)</span>',
          add: () => [F(x => Math.sqrt(x - 2) / (x - 5)), P(2, 0, '--c1', '(2; 0)', 'bl')] },
        { t: 'Kontroll', h: '<span class="m">f(6) = √4 / 1 = 2</span> ka kuptim, ndërsa <span class="m">f(1) = √(−1)/(−4)</span> nuk ka kuptim, sepse 1 ∉ D(f).', add: () => [P(6, 2, '--c4', 'f(6) = 2', 'tr')] }
      ]
    },
    {
      tab: 'Funksion tek', lvl: 1, title: 'Përcaktimi i çiftësisë',
      task: 'Përcaktoni nëse funksioni <span class="m">f(x) = x³ − x</span> është çift, tek apo as çift, as tek.',
      view: [-2.5, 2.5, -2.4, 2.4],
      steps: [
        { t: 'Bashkësia e përcaktimit', h: '<span class="m">D(f) = ℝ</span> është simetrike ndaj 0 (nëse <i>x</i> ∈ D, edhe −<i>x</i> ∈ D). Mund të vazhdojmë.' },
        { t: 'Llogarisim f(−x)', h: 'Zëvendësojmë <i>x</i> me −<i>x</i>: <span class="m">f(−x) = (−x)³ − (−x) = −x³ + x</span>.' },
        { t: 'Krahasojmë', h: '<span class="m">−f(x) = −(x³ − x) = −x³ + x</span>. Pra <span class="m">f(−x) = −f(x)</span> për çdo <i>x</i>, funksioni është <b>tek</b>.<br><span class="ans">f është tek</span>', add: () => [F(x => x * x * x - x)] },
        { t: 'Verifikim në grafik', h: 'Grafiku është simetrik ndaj origjinës: pikat <span class="m">(1,5; 1,875)</span> dhe <span class="m">(−1,5; −1,875)</span> janë simetrike ndaj O, dhe segmenti që i bashkon kalon nga O.',
          add: () => [{ type: 'seg', x1: -1.5, y1: -1.875, x2: 1.5, y2: 1.875, color: '--c4', width: 2, dash: [5, 5] }, P(1.5, 1.875, '--c2', '(1,5; 1,875)', 'l'), P(-1.5, -1.875, '--c2', '(−1,5; −1,875)', 'r'), P(0, 0, '--c4')] }
      ]
    },
    {
      tab: 'Dy pika', lvl: 1, title: 'Funksioni linear nga dy pika',
      task: 'Gjeni funksionin linear <span class="m">f(x) = ax + b</span>, grafiku i të cilit kalon nga pikat <span class="m">A(1; 1)</span> dhe <span class="m">B(3; 5)</span>.',
      view: [-2, 5, -3, 7],
      steps: [
        { t: 'Shënojmë pikat', h: 'Pikat ndodhen në grafik, prandaj <span class="m">f(1) = 1</span> dhe <span class="m">f(3) = 5</span>.', add: () => [P(1, 1, '--c2', 'A(1; 1)', 'r'), P(3, 5, '--c2', 'B(3; 5)', 'l')] },
        { t: 'Koeficienti këndor', h: '<span class="m">a = (y₂ − y₁)/(x₂ − x₁) = (5 − 1)/(3 − 1) = 4/2 = 2</span>.',
          add: () => [{ type: 'seg', x1: 1, y1: 1, x2: 3, y2: 1, color: '--c4', width: 2.5, label: 'Δx = 2', pos: 'br' }, { type: 'seg', x1: 3, y1: 1, x2: 3, y2: 5, color: '--c4', width: 2.5, label: 'Δy = 4', pos: 'r' }] },
        { t: 'Gjejmë b', h: 'Zëvendësojmë pikën A: <span class="m">1 = 2·1 + b ⇒ b = −1</span>.' },
        { t: 'Përgjigja', h: '<span class="ans">f(x) = 2x − 1</span><br>Kontroll me B: <span class="m">f(3) = 6 − 1 = 5</span> ✓', add: () => [F(x => 2 * x - 1), P(0, -1, '--c3', '(0; −1)', 'r')] }
      ]
    },
    {
      tab: 'Transformime', lvl: 2, title: 'Ndërtimi i grafikut me transformime',
      task: 'Ndërtoni grafikun e <span class="m">g(x) = −(x + 1)² + 4</span> duke u nisur nga grafiku i <span class="m">y = x²</span>, dhe gjeni zerot e tij.',
      view: [-6, 4, -5, 6],
      steps: [
        { t: 'Grafiku bazë', h: 'Nisemi nga parabola <span class="m">y = x²</span> me kulm në <span class="m">O(0; 0)</span>.', add: () => [F(x => x * x, '--muted', 2, { dash: [6, 6] })] },
        { t: 'Zhvendosje majtas', h: '<span class="m">y = (x + 1)²</span>: “+1” brenda kllapës e zhvendos grafikun <b>1 njësi majtas</b>. Kulmi: <span class="m">(−1; 0)</span>.', add: () => [F(x => (x + 1) ** 2, '--c3', 2, { dash: [6, 6] })] },
        { t: 'Pasqyrim ndaj Ox', h: '<span class="m">y = −(x + 1)²</span>: minusi përpara e kthen parabolën poshtë (simetri ndaj Ox).', add: () => [F(x => -((x + 1) ** 2), '--c4', 2, { dash: [6, 6] })] },
        { t: 'Zhvendosje lart', h: '<span class="m">y = −(x + 1)² + 4</span>: “+4” e ngre grafikun <b>4 njësi lart</b>. Kulmi: <span class="m">V(−1; 4)</span>.', add: () => [F(x => -((x + 1) ** 2) + 4, '--c2', 3.5), P(-1, 4, '--c2', 'V(−1; 4)', 'tr')] },
        { t: 'Zerot', h: '<span class="m">−(x + 1)² + 4 = 0 ⇒ (x + 1)² = 4 ⇒ x + 1 = ±2</span>, pra <span class="m">x = 1</span> ose <span class="m">x = −3</span>.', add: () => [P(1, 0, '--c1', 'x = 1', 'br'), P(-3, 0, '--c1', 'x = −3', 'bl')] },
        { t: 'Përfundim', h: '<span class="ans">Zerot: −3 dhe 1; max g = 4 për x = −1; E(g) = (−∞; 4]</span>' }
      ]
    }
  ];

  const plot = new M.Plot($('#exPlot'));
  let ex = null, cur = 0;
  $('#exTabs').innerHTML = examples.map((e, k) => `<button type="button" class="tab" role="tab" aria-selected="${!k}" data-k="${k}">${k + 1}. ${e.tab}</button>`).join('');

  function itemsUpTo(n) {
    const all = [];
    ex.steps.slice(0, n).forEach(s => { if (s.add) all.push(...s.add()); });
    return all;
  }
  function render(animateLast) {
    const steps = $('#exSteps');
    steps.innerHTML = ex.steps.slice(0, cur).map((s, k) => `<li class="${k === cur - 1 ? 'cur' + (animateLast ? ' in' : '') : ''}"><b class="t">${s.t}</b>${s.h}</li>`).join('');
    const items = itemsUpTo(cur);
    const fresh = animateLast && ex.steps[cur - 1] && ex.steps[cur - 1].add ? items.slice(items.length - ex.steps[cur - 1].add().length) : [];
    const fns = fresh.filter(i => i.type === 'fn');
    fns.forEach(i => { i.progress = 0; });
    plot.set(items);
    if (fns.length) M.animate(1200, t => { fns.forEach(i => { i.progress = t; }); plot.draw(); });
    $('#exProgress').textContent = cur ? `Hapi ${cur} nga ${ex.steps.length}` : 'Shtyp “Hapi tjetër” për të filluar zgjidhjen.';
    $('#exNext').disabled = cur >= ex.steps.length;
    $('#exAll').disabled = cur >= ex.steps.length;
    $('#exNext').textContent = cur ? 'Hapi tjetër' : 'Fillo zgjidhjen';
  }
  function open(k) {
    ex = examples[k]; cur = 0;
    $$('#exTabs .tab').forEach((t, j) => t.setAttribute('aria-selected', String(j === k)));
    $('#exLevel').textContent = LV[ex.lvl];
    $('#exLevel').className = 'badge l' + ex.lvl;
    $('#exTitle').textContent = ex.title;
    $('#exTask').innerHTML = '<b>Detyra:</b> ' + ex.task;
    plot.setView({ xmin: ex.view[0], xmax: ex.view[1], ymin: ex.view[2], ymax: ex.view[3] }, true);
    render(false);
  }
  $('#exTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) open(+b.dataset.k); });
  $('#exNext').addEventListener('click', () => { if (cur < ex.steps.length) { cur++; render(true); } });
  $('#exAll').addEventListener('click', () => { cur = ex.steps.length; render(false); });
  $('#exRestart').addEventListener('click', () => { cur = 0; render(false); });
  open(0);
})(window.M);
