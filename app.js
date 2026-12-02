// MathLab 数形实验室 — app.js
// Tab 切换（11 月 27 日骨架）+ 代数分步解方程、函数调参看图（11 月 28–29 日，提前到 11 月 27 日做完）。
// 纯逻辑函数 solveQuadratic / quadVertex / fmtNum 放在顶部，可在 Node 里直接 require 测试。
(function () {
  'use strict';

  /* ---------- 纯数学逻辑（无 DOM，可单元测试） ---------- */

  function fmtNum(n) {
    if (!isFinite(n)) return '—';
    if (Math.abs(n) < 1e-9) return '0';
    var r = Math.round(n * 1000) / 1000;
    return String(r);
  }

  // 格式化 ax²+bx+c=0 左边，如 "x² − 5x + 6"
  function formatEquation(a, b, c) {
    var parts = [];
    function term(coef, sym, first) {
      if (coef === 0) return;
      var abs = Math.abs(coef);
      var body = (abs === 1 && sym) ? sym : fmtNum(abs) + sym;
      if (first) return coef < 0 ? '−' + body : body;
      return (coef < 0 ? ' − ' : ' + ') + body;
    }
    parts.push(term(a, 'x²', true));
    parts.push(term(b, 'x', false));
    parts.push(term(c, '', false));
    return parts.filter(Boolean).join('') || '0';
  }

  // 解一元二次方程，返回步骤数组；每步 {title, formula, why}
  // tasks.md 11 月 28–29 日代数项：判别式 → 求根公式 → 代入化简；a=0、非数字、Δ<0 都有处理。
  function solveQuadratic(a, b, c) {
    var steps = [];
    var eq = formatEquation(a, b, c) + ' = 0';
    steps.push({
      title: '第 1 步：写出方程',
      formula: eq,
      why: '先把 a、b、c 对号入座：a 是 x² 前面的数，b 是 x 前面的数，c 是常数项。'
    });
    var delta = b * b - 4 * a * c;
    steps.push({
      title: '第 2 步：算判别式 Δ = b² − 4ac',
      formula: 'Δ = (' + fmtNum(b) + ')² − 4 × ' + fmtNum(a) + ' × ' + fmtNum(c) +
        ' = ' + fmtNum(b * b) + ' − ' + fmtNum(4 * a * c) + ' = ' + fmtNum(delta),
      why: 'Δ 决定根的个数：Δ > 0 有两个不同实根，Δ = 0 有一个重根，Δ < 0 没有实数根。先算 Δ，就知道后面该往哪走。'
    });
    if (delta < 0) {
      var re = -b / (2 * a);
      var im = Math.sqrt(-delta) / (2 * a);
      steps.push({
        title: '第 3 步：Δ < 0，没有实数根',
        formula: 'x = ' + fmtNum(re) + ' ± ' + fmtNum(im) + 'i',
        why: '负数开平方在实数里不存在，所以这个方程没有实数解；如果学过复数，两个共轭复数根就是上面这对。'
      });
      return steps;
    }
    var sqrtD = Math.sqrt(delta);
    steps.push({
      title: '第 3 步：用求根公式',
      formula: 'x = (−b ± √Δ) / 2a = (' + fmtNum(-b) + ' ± √' + fmtNum(delta) + ') / ' + fmtNum(2 * a) +
        ' = (' + fmtNum(-b) + ' ± ' + fmtNum(sqrtD) + ') / ' + fmtNum(2 * a),
      why: '求根公式就是把“配方法”做到底的结果：先移项、配方，再开平方，一次就能把两个根都算出来。'
    });
    if (delta === 0) {
      var x = -b / (2 * a);
      steps.push({
        title: '第 4 步：化简，得到重根',
        formula: 'x = ' + fmtNum(-b) + ' / ' + fmtNum(2 * a) + ' = ' + fmtNum(x),
        why: '√Δ = 0，± 号没了意义，两个根重合成一个，这就是“重根”。'
      });
      steps.push({
        title: '第 5 步：验算',
        formula: '把 x = ' + fmtNum(x) + ' 代回原方程，左边 = ' + fmtNum(a * x * x + b * x + c) + ' ≈ 0 ✓',
        why: '代回去等于 0，说明根没算错。养成验算的习惯，考试能少丢分。'
      });
      return steps;
    }
    var x1 = (-b + sqrtD) / (2 * a);
    var x2 = (-b - sqrtD) / (2 * a);
    steps.push({
      title: '第 4 步：化简，得到两个根',
      formula: 'x₁ = ' + fmtNum(x1) + '，x₂ = ' + fmtNum(x2),
      why: '“+”号算出一个根，“−”号算出另一个根；两个根的和是 −b/a、积是 c/a，可以顺手对一下。'
    });
    steps.push({
      title: '第 5 步：验算',
      formula: '代入 x₁：左边 = ' + fmtNum(a * x1 * x1 + b * x1 + c) + ' ≈ 0；代入 x₂：左边 = ' +
        fmtNum(a * x2 * x2 + b * x2 + c) + ' ≈ 0 ✓',
      why: '两个根代回去都约等于 0，说明都没算错。'
    });
    return steps;
  }

  // 二次函数顶点与对称轴；a=0 时返回 null（退化为一次函数）
  function quadVertex(a, b, c) {
    if (a === 0) return null;
    var xv = -b / (2 * a);
    return { x: xv, y: a * xv * xv + b * xv + c, axis: xv };
  }

  /* ---------- 几何纯逻辑（11 月 30 日，提前到 11 月 27 日做完） ---------- */
  // 点用数学坐标 {x, y}；边 a=BC（对角 A），b=CA（对角 B），c=AB（对角 C）
  function dist(p, q) {
    var dx = p.x - q.x, dy = p.y - q.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function angleAt(p, q, r) {
    // 顶点 q 处的角（p-q-r），用余弦定理，返回角度
    var a = dist(q, r), b = dist(q, p), c = dist(p, r);
    if (a < 1e-9 || b < 1e-9) return NaN;
    var cos = (a * a + b * b - c * c) / (2 * a * b);
    cos = Math.max(-1, Math.min(1, cos));
    return Math.acos(cos) * 180 / Math.PI;
  }

  // 三角形统计：边长、角度、面积、周长、是否退化、直角顶点、勾股验证
  // 退化（三点共线或重合）时角度为 NaN，调用方显示提示而不是 NaN
  function triangleStats(pts) {
    var A = pts[0], B = pts[1], C = pts[2];
    var a = dist(B, C), b = dist(C, A), c = dist(A, B);
    var cross = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
    var area = Math.abs(cross) / 2;
    var degenerate = area < 0.01 || Math.min(a, b, c) < 0.01;
    var angles = degenerate
      ? { A: NaN, B: NaN, C: NaN }
      : { A: angleAt(B, A, C), B: angleAt(A, B, C), C: angleAt(A, C, B) };
    var rightVertex = null;
    if (!degenerate) {
      ['A', 'B', 'C'].forEach(function (k) {
        if (Math.abs(angles[k] - 90) <= 1.5) rightVertex = k;
      });
    }
    var pythag = null;
    if (rightVertex) {
      var sides = [a, b, c].sort(function (x, y) { return x - y; });
      var hyp = sides[2];
      pythag = {
        leg1: sides[0], leg2: sides[1], hyp: hyp,
        lhs: sides[0] * sides[0] + sides[1] * sides[1],
        rhs: hyp * hyp,
        holds: Math.abs(sides[0] * sides[0] + sides[1] * sides[1] - hyp * hyp) <= 0.02 * hyp * hyp
      };
    }
    return {
      sides: { a: a, b: b, c: c },
      angles: angles,
      area: area,
      perimeter: a + b + c,
      degenerate: degenerate,
      rightVertex: rightVertex,
      pythag: pythag
    };
  }

  /* ---------- 随堂测纯逻辑（11 月 30 日，提前到 11 月 27 日做完） ---------- */
  // 每题：module（对应 Tab）、q、options（4 个）、answer（正确下标）、
  // explain（答对的解释）、wrong（答错时错在哪一步/哪个概念）
  var QUIZ_QUESTIONS = [
    // —— 代数（与代数模块一致：判别式、求根公式、因式分解）——
    { module: 'algebra', moduleLabel: '代数', q: '解方程 x² − 5x + 6 = 0，两个根是？',
      options: ['x = 2，x = 3', 'x = −2，x = −3', 'x = 1，x = 6', 'x = 2，x = −3'],
      answer: 0,
      explain: 'Δ = 25 − 24 = 1，x = (5 ± 1) / 2，得到 3 和 2；也可以因式分解 (x − 2)(x − 3) = 0。',
      wrong: '错在符号：x² − 5x + 6 = (x − 2)(x − 3)，展开是 x² − 5x + 6；两个根的和是 5、积是 6，−2 和 −3 的和是 −5，对不上。' },
    { module: 'algebra', moduleLabel: '代数', q: '方程 x² + 4x + 4 = 0 的判别式 Δ 和根的情况是？',
      options: ['Δ = 0，有一个重根 x = −2', 'Δ = 16，有两个不同实根', 'Δ < 0，没有实数根', 'Δ = 4，有两个不同实根'],
      answer: 0,
      explain: 'Δ = 4² − 4×1×4 = 16 − 16 = 0，所以只有一个重根；x² + 4x + 4 = (x + 2)²，根是 x = −2。',
      wrong: '错在判别式公式：Δ = b² − 4ac = 16 − 16 = 0，不是只算 b²；Δ = 0 对应重根，不是两个不同根。' },
    { module: 'algebra', moduleLabel: '代数', q: '方程 x² − 9 = 0 的解是？',
      options: ['x = 3 或 x = −3', 'x = 9 或 x = −9', 'x = 3', '无实数根'],
      answer: 0,
      explain: 'x² = 9，两边开平方得 x = ±3；“平方等于 9 的数”有两个，别漏了负的那个。',
      wrong: '错在开平方：x² = 9 的解是 x = ±3，不是 9；而且别只写正根，负根也算。' },
    { module: 'algebra', moduleLabel: '代数', q: '下面哪个方程没有实数根？',
      options: ['x² + 2x + 5 = 0', 'x² − 2x + 1 = 0', 'x² − 4 = 0', 'x² + 3x − 4 = 0'],
      answer: 0,
      explain: 'x² + 2x + 5 = 0 的 Δ = 4 − 20 = −16 < 0，所以没有实数根；其余三个的 Δ 分别是 0、16、25，都 ≥ 0。',
      wrong: '错在只看常数项：有没有实根要看判别式 Δ = b² − 4ac；常数项是正数不代表没根，关键是 Δ 的符号。' },
    // —— 几何（与几何模块一致：勾股定理、面积）——
    { module: 'geometry', moduleLabel: '几何', q: '直角三角形两直角边是 3 和 4，斜边长是？',
      options: ['5', '7', '6', '√7'],
      answer: 0,
      explain: '勾股定理：3² + 4² = 9 + 16 = 25，斜边 = √25 = 5；3–4–5 是最常见的勾股数。',
      wrong: '错在把两条边直接相加：斜边不是 3 + 4 = 7，要用勾股定理 a² + b² = c²，先平方再相加、再开方。' },
    { module: 'geometry', moduleLabel: '几何', q: '直角三角形两直角边是 6 和 8，斜边长是？',
      options: ['10', '14', '12', '√14'],
      answer: 0,
      explain: '6² + 8² = 36 + 64 = 100，斜边 = 10；这是 3–4–5 按 2 倍放大的勾股数。',
      wrong: '错在直接相加或只开一边：先算 6² + 8² = 100，再开平方得 10；14 是 6 + 8，不是对的算法。' },
    { module: 'geometry', moduleLabel: '几何', q: '三边长 5、12、13 的三角形是直角三角形吗？',
      options: ['是，5² + 12² = 13²', '不是，13 太长了', '是，因为 5 + 12 > 13', '无法判断'],
      answer: 0,
      explain: '5² + 12² = 25 + 144 = 169 = 13²，满足勾股定理，所以是直角三角形，直角在 5 和 12 的夹角处。',
      wrong: '错在判断方法：看是不是直角三角形要验算 a² + b² 是否等于 c²，不是看“边长不长”或“两边之和大于第三边”（那只是能构成三角形）。' },
    { module: 'geometry', moduleLabel: '几何', q: '三角形底边 8、高 5，面积是？',
      options: ['20', '40', '13', '26'],
      answer: 0,
      explain: '面积 = ½ × 底 × 高 = ½ × 8 × 5 = 20；三角形面积是同底同高平行四边形的一半，别忘了 ×½。',
      wrong: '错在漏了 ½：三角形面积公式是 ½ × 底 × 高，8 × 5 = 40 是平行四边形的面积，再除以 2 才是 20。' },
    // —— 函数（与函数模块一致：顶点、对称轴、开口）——
    { module: 'function', moduleLabel: '函数', q: '抛物线 y = x² − 4x + 3 的顶点是？',
      options: ['(2, −1)', '(−2, −1)', '(2, 3)', '(−2, 3)'],
      answer: 0,
      explain: '对称轴 x = −b/2a = 4/2 = 2，代入得 y = 4 − 8 + 3 = −1，所以顶点是 (2, −1)。',
      wrong: '错在对称轴公式的符号：x = −b / 2a，b = −4 所以 −b = 4，轴是 x = 2，不是 −2；再把 x = 2 代回求 y，别直接用 c 当纵坐标。' },
    { module: 'function', moduleLabel: '函数', q: '抛物线 y = −x² + 2x + 1 的开口方向是？',
      options: ['向下，因为 a = −1 < 0', '向上，因为 a = −1', '向下，因为 c = 1', '无法判断'],
      answer: 0,
      explain: '开口方向只看 a 的符号：a = −1 < 0，开口向下；a > 0 才向上。',
      wrong: '错在看错了系数：开口方向由二次项系数 a 决定，a = −1 是负数所以开口向下；c 只决定图像与 y 轴的交点。' },
    { module: 'function', moduleLabel: '函数', q: '抛物线 y = 2x² − 8x + 5 的对称轴是？',
      options: ['x = 2', 'x = −2', 'x = 4', 'x = 5'],
      answer: 0,
      explain: '对称轴 x = −b/2a = 8/4 = 2；顶点横坐标就是它。',
      wrong: '错在公式或代入：x = −b / 2a = −(−8) / (2×2) = 8/4 = 2；注意 b = −8，−b 是 8，2a 是 4。' },
    { module: 'function', moduleLabel: '函数', q: '抛物线 y = x² + 2x + 1 的顶点纵坐标是？',
      options: ['0', '1', '−1', '2'],
      answer: 0,
      explain: 'y = x² + 2x + 1 = (x + 1)²，顶点是 (−1, 0)，纵坐标 0；这是完全平方，图像刚好碰到 x 轴。',
      wrong: '错在把 c 当顶点纵坐标：c = 1 是图像与 y 轴的交点纵坐标，不是顶点；先求对称轴 x = −1，再代回算 y = 0。' }
  ];

  // 判题：返回 {correct, text}，text 答对是解释、答错是错因 + 正确答案
  function checkAnswer(question, idx) {
    var correct = idx === question.answer;
    if (correct) return { correct: true, text: '✓ 答对了！' + question.explain };
    return {
      correct: false,
      text: '✗ 答错了。' + question.wrong + ' 正确答案是：' + question.options[question.answer] + '。' + question.explain
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      solveQuadratic: solveQuadratic, quadVertex: quadVertex, fmtNum: fmtNum, formatEquation: formatEquation,
      dist: dist, angleAt: angleAt, triangleStats: triangleStats,
      QUIZ_QUESTIONS: QUIZ_QUESTIONS, checkAnswer: checkAnswer
    };
  }

  /* ---------- DOM：无 document 时（Node 测试）直接跳过 ---------- */
  if (typeof document === 'undefined') return;

  /* ---------- Tab 切换（骨架） ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));

  function showTab(name, pushHash) {
    tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach(function (panel) {
      var active = panel.id === name;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    if (pushHash) history.replaceState(null, '', '#' + name);
    if (pushHash) window.scrollTo(0, 0); /* 切模块后回到顶部，标题不再被置顶切换栏遮住 */
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { showTab(tab.dataset.tab, true); });
  });
  window.addEventListener('hashchange', function () {
    var name = location.hash.replace('#', '');
    if (document.getElementById(name)) showTab(name, false);
  });
  var initial = location.hash.replace('#', '');
  if (document.getElementById(initial)) showTab(initial, false);
  else showTab('algebra', false);

  /* ---------- 代数模块 ---------- */
  var algA = document.getElementById('alg-a');
  if (algA) {
    var algB = document.getElementById('alg-b');
    var algC = document.getElementById('alg-c');
    var algError = document.getElementById('alg-error');
    var algSteps = document.getElementById('alg-steps');
    var algPrev = document.getElementById('alg-prev');
    var algNext = document.getElementById('alg-next');
    var algCounter = document.getElementById('alg-counter');
    var algStepsData = [];
    var algShown = 0;

    function renderAlgebra() {
      algSteps.innerHTML = '';
      algStepsData.slice(0, algShown).forEach(function (s, i) {
        var li = document.createElement('li');
        li.className = 'step-card';
        var h = document.createElement('h3');
        h.textContent = s.title;
        var f = document.createElement('p');
        f.className = 'step-formula';
        f.textContent = s.formula;
        var w = document.createElement('p');
        w.className = 'step-why';
        w.textContent = s.why;
        li.appendChild(h); li.appendChild(f); li.appendChild(w);
        algSteps.appendChild(li);
      });
      algCounter.textContent = algStepsData.length
        ? '已展示 ' + algShown + ' / ' + algStepsData.length + ' 步'
        : '';
      algPrev.disabled = algShown <= 1;
      algNext.disabled = algShown >= algStepsData.length;
      algNext.textContent = algShown >= algStepsData.length ? '已看完 ✓' : '下一步 →';
    }

    function solveAlgebra() {
      var a = parseFloat(algA.value);
      var b = parseFloat(algB.value);
      var c = parseFloat(algC.value);
      if (isNaN(a) || isNaN(b) || isNaN(c)) {
        algError.textContent = 'a、b、c 都要填数字，比如例题里的 1、−5、6。';
        algStepsData = []; algShown = 0; renderAlgebra();
        return;
      }
      if (a === 0) {
        algError.textContent = 'a = 0 时这不是一元二次方程（x² 项没了），请把 a 改成非零数字；a = 0 的情况是一次方程 bx + c = 0，解是 x = ' + fmtNum(-c / b) + '。';
        algStepsData = []; algShown = 0; renderAlgebra();
        return;
      }
      algError.textContent = '';
      algStepsData = solveQuadratic(a, b, c);
      algShown = 1;
      renderAlgebra();
    }

    document.getElementById('alg-solve').addEventListener('click', solveAlgebra);
    algPrev.addEventListener('click', function () {
      if (algShown > 1) { algShown--; renderAlgebra(); }
    });
    algNext.addEventListener('click', function () {
      if (algShown < algStepsData.length) { algShown++; renderAlgebra(); }
    });
    document.addEventListener('keydown', function (e) {
      if (document.getElementById('algebra').hidden) return;
      if (e.key === 'ArrowRight') algNext.click();
      if (e.key === 'ArrowLeft') algPrev.click();
    });
    // 默认例题：x² − 5x + 6 = 0，直接展示第一步
    solveAlgebra();
  }

  /* ---------- 函数模块 ---------- */
  var funcCanvas = document.getElementById('func-canvas');
  if (funcCanvas) {
    var fa = document.getElementById('func-a');
    var fb = document.getElementById('func-b');
    var fc = document.getElementById('func-c');
    var faVal = document.getElementById('func-a-val');
    var fbVal = document.getElementById('func-b-val');
    var fcVal = document.getElementById('func-c-val');
    var funcInfo = document.getElementById('func-info');
    var funcNote = document.getElementById('func-note');

    function drawFunction() {
      var a = parseFloat(fa.value);
      var b = parseFloat(fb.value);
      var c = parseFloat(fc.value);
      faVal.textContent = fmtNum(a);
      fbVal.textContent = fmtNum(b);
      fcVal.textContent = fmtNum(c);

      var ctx = funcCanvas.getContext('2d');
      var W = funcCanvas.width, H = funcCanvas.height;
      var XMIN = -10, XMAX = 10, YMIN = -10, YMAX = 10;
      function px(x) { return (x - XMIN) / (XMAX - XMIN) * W; }
      function py(y) { return H - (y - YMIN) / (YMAX - YMIN) * H; }
      ctx.clearRect(0, 0, W, H);
      // 网格
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
      for (var gx = XMIN; gx <= XMAX; gx++) {
        ctx.beginPath(); ctx.moveTo(px(gx), 0); ctx.lineTo(px(gx), H); ctx.stroke();
      }
      for (var gy = YMIN; gy <= YMAX; gy++) {
        ctx.beginPath(); ctx.moveTo(0, py(gy)); ctx.lineTo(W, py(gy)); ctx.stroke();
      }
      // 坐标轴
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, py(0)); ctx.lineTo(W, py(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px(0), 0); ctx.lineTo(px(0), H); ctx.stroke();
      // 图像
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      var penDown = false;
      for (var x = XMIN; x <= XMAX; x += 0.05) {
        var y = a * x * x + b * x + c;
        if (y < YMIN - 5 || y > YMAX + 5) { penDown = false; continue; }
        if (!penDown) { ctx.moveTo(px(x), py(y)); penDown = true; }
        else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();

      var v = quadVertex(a, b, c);
      if (v) {
        // 对称轴虚线
        ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(v.axis), 0); ctx.lineTo(px(v.axis), H); ctx.stroke();
        ctx.setLineDash([]);
        // 顶点
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(px(v.x), py(v.y), 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1f2937'; ctx.font = '14px sans-serif';
        ctx.fillText('顶点 (' + fmtNum(v.x) + ', ' + fmtNum(v.y) + ')', px(v.x) + 10, py(v.y) - 10);
        funcInfo.textContent = '顶点 (' + fmtNum(v.x) + ', ' + fmtNum(v.y) + ') · 对称轴 x = ' + fmtNum(v.axis) +
          ' · 开口' + (a > 0 ? '向上' : '向下');
        funcNote.textContent = '';
      } else {
        funcInfo.textContent = 'a = 0，退化为一次函数 y = ' + fmtNum(b) + 'x + ' + fmtNum(c) + '（直线）';
        funcNote.textContent = '提示：把 a 滑回非零，图像就变回抛物线；a 的符号决定开口方向，|a| 越大开口越窄。';
      }
    }

    [fa, fb, fc].forEach(function (el) {
      el.addEventListener('input', drawFunction);
    });
    drawFunction();
  }

  /* ---------- 几何模块（11 月 30 日，提前到 11 月 27 日做完） ---------- */
  var geoCanvas = document.getElementById('geo-canvas');
  if (geoCanvas) {
    var geoError = document.getElementById('geo-error');
    var geoReadout = document.getElementById('geo-readout');
    var geoPythag = document.getElementById('geo-pythag');
    var geoRight = document.getElementById('geo-right');
    var SCALE = 34, CX = 430, CY = 180; // 1 单位 = 34px，原点在画布中心
    var LABELS = ['A', 'B', 'C'];
    var INITIAL = [{ x: -4, y: 3 }, { x: 4, y: 3 }, { x: 4, y: -3 }]; // 6–8–10 直角三角形
    var geoPts = INITIAL.map(function (p) { return { x: p.x, y: p.y }; });
    var dragIdx = -1;

    function geoPx(p) { return { x: CX + p.x * SCALE, y: CY - p.y * SCALE }; }
    function geoFromEvent(e) {
      var rect = geoCanvas.getBoundingClientRect();
      var sx = geoCanvas.width / rect.width, sy = geoCanvas.height / rect.height;
      var px = (e.clientX - rect.left) * sx, py = (e.clientY - rect.top) * sy;
      return {
        x: Math.max(-12, Math.min(12, (px - CX) / SCALE)),
        y: Math.max(-5, Math.min(5, (CY - py) / SCALE))
      };
    }

    function drawGeometry() {
      var ctx = geoCanvas.getContext('2d');
      var W = geoCanvas.width, H = geoCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
      for (var gx = -12; gx <= 12; gx++) {
        ctx.beginPath(); ctx.moveTo(CX + gx * SCALE, 0); ctx.lineTo(CX + gx * SCALE, H); ctx.stroke();
      }
      for (var gy = -5; gy <= 5; gy++) {
        ctx.beginPath(); ctx.moveTo(0, CY - gy * SCALE); ctx.lineTo(W, CY - gy * SCALE); ctx.stroke();
      }
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, CY); ctx.lineTo(W, CY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(CX, 0); ctx.lineTo(CX, H); ctx.stroke();

      var P = geoPts.map(geoPx);
      var stats = triangleStats(geoPts);
      // 三角形
      ctx.fillStyle = 'rgba(29, 78, 216, 0.12)';
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(P[0].x, P[0].y); ctx.lineTo(P[1].x, P[1].y); ctx.lineTo(P[2].x, P[2].y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 直角标记：在直角顶点沿两条边画小方块
      if (stats.rightVertex) {
        var vi = LABELS.indexOf(stats.rightVertex);
        var v = P[vi], p1 = P[(vi + 1) % 3], p2 = P[(vi + 2) % 3];
        // 单位向量用像素距离算（之前用数学单位距离会把标记画出画布）
        var d1 = Math.hypot(p1.x - v.x, p1.y - v.y), d2 = Math.hypot(p2.x - v.x, p2.y - v.y);
        var u1 = { x: (p1.x - v.x) / d1, y: (p1.y - v.y) / d1 };
        var u2 = { x: (p2.x - v.x) / d2, y: (p2.y - v.y) / d2 };
        var s = 18;
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(v.x + u1.x * s, v.y + u1.y * s);
        ctx.lineTo(v.x + u1.x * s + u2.x * s, v.y + u1.y * s + u2.y * s);
        ctx.lineTo(v.x + u2.x * s, v.y + u2.y * s);
        ctx.stroke();
      }
      // 边长标注（中点）
      ctx.fillStyle = '#1f2937'; ctx.font = '14px sans-serif';
      var midNames = ['c', 'a', 'b']; // AB=c, BC=a, CA=b
      [[0, 1], [1, 2], [2, 0]].forEach(function (pair, i) {
        var mx = (P[pair[0]].x + P[pair[1]].x) / 2, my = (P[pair[0]].y + P[pair[1]].y) / 2;
        var side = [stats.sides.c, stats.sides.a, stats.sides.b][i];
        ctx.fillText(midNames[i] + ' = ' + fmtNum(side), mx + 6, my - 6);
      });
      // 顶点
      P.forEach(function (p, i) {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1d4ed8'; ctx.font = 'bold 15px sans-serif';
        ctx.fillText(LABELS[i], p.x - 5, p.y + 5);
      });
    }

    function updateGeometry() {
      var stats = triangleStats(geoPts);
      drawGeometry();
      if (stats.degenerate) {
        geoError.textContent = '三点快成一条线了，三角形退化了：把顶点拖开一点，面积要大于 0 才算三角形。';
        geoReadout.innerHTML = '';
        geoPythag.textContent = '';
        geoRight.textContent = '';
        return;
      }
      geoError.textContent = '';
      var s = stats.sides, an = stats.angles;
      geoReadout.innerHTML =
        '<div class="geo-card"><h3>边长</h3><p>a = BC = ' + fmtNum(s.a) + '<br>b = CA = ' + fmtNum(s.b) +
        '<br>c = AB = ' + fmtNum(s.c) + '</p></div>' +
        '<div class="geo-card"><h3>角度</h3><p>∠A = ' + fmtNum(an.A) + '°<br>∠B = ' + fmtNum(an.B) +
        '°<br>∠C = ' + fmtNum(an.C) + '°（和 ≈ 180°）</p></div>' +
        '<div class="geo-card"><h3>面积 / 周长</h3><p>面积 = ' + fmtNum(stats.area) +
        '<br>周长 = ' + fmtNum(stats.perimeter) + '</p></div>';
      if (stats.rightVertex && stats.pythag) {
        var py = stats.pythag;
        geoRight.textContent = '✓ 直角（直角在 ' + stats.rightVertex + ' 点）';
        geoPythag.textContent = '✓ 勾股定理成立：' + fmtNum(py.leg1) + '² + ' + fmtNum(py.leg2) + '² = ' +
          fmtNum(py.lhs) + ' = ' + fmtNum(py.rhs) + ' = ' + fmtNum(py.hyp) + '²';
      } else {
        var sorted = [s.a, s.b, s.c].sort(function (x, y) { return x - y; });
        geoRight.textContent = '';
        geoPythag.textContent = '现在不是直角三角形：最长边² = ' + fmtNum(sorted[2] * sorted[2]) +
          '，另两边平方和 = ' + fmtNum(sorted[0] * sorted[0] + sorted[1] * sorted[1]) +
          '，不相等。拖一拖，试着拼出直角（比如 6–8–10）。';
      }
    }

    geoCanvas.addEventListener('pointerdown', function (e) {
      var pos = geoFromEvent(e);
      var best = -1, bestD = 1e9;
      geoPts.forEach(function (p, i) {
        var d = Math.hypot(p.x - pos.x, p.y - pos.y);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (bestD < 0.7) {
        dragIdx = best;
        geoCanvas.setPointerCapture(e.pointerId);
        e.preventDefault();
      }
    });
    geoCanvas.addEventListener('pointermove', function (e) {
      if (dragIdx < 0) return;
      var pos = geoFromEvent(e);
      geoPts[dragIdx] = pos;
      updateGeometry();
      e.preventDefault();
    });
    function endDrag() { dragIdx = -1; }
    geoCanvas.addEventListener('pointerup', endDrag);
    geoCanvas.addEventListener('pointercancel', endDrag);
    document.getElementById('geo-reset').addEventListener('click', function () {
      geoPts = INITIAL.map(function (p) { return { x: p.x, y: p.y }; });
      updateGeometry();
    });
    updateGeometry();
  }

  /* ---------- 随堂测模块（11 月 30 日，提前到 11 月 27 日做完） ---------- */
  var quizList = document.getElementById('quiz-list');
  if (quizList) {
    var quizScore = document.getElementById('quiz-score');
    var quizTotal = document.getElementById('quiz-total');
    var quizOrder = [];
    var quizAnswered = 0, quizCorrect = 0;

    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    function buildQuizOrder() {
      return shuffle(QUIZ_QUESTIONS).map(function (q) {
        var order = shuffle([0, 1, 2, 3]);
        return { q: q, opts: order.map(function (i) { return q.options[i]; }), answer: order.indexOf(q.answer) };
      });
    }

    function renderQuiz() {
      quizOrder = buildQuizOrder();
      quizAnswered = 0; quizCorrect = 0;
      quizList.innerHTML = '';
      quizScore.textContent = '已答 0 / ' + quizOrder.length + ' 题，得分 0';
      quizTotal.textContent = '';
      quizOrder.forEach(function (item, qi) {
        var card = document.createElement('div');
        card.className = 'quiz-card';
        var head = document.createElement('p');
        head.className = 'quiz-head';
        head.textContent = item.q.moduleLabel + ' · 第 ' + (qi + 1) + ' / ' + quizOrder.length + ' 题';
        var qt = document.createElement('p');
        qt.className = 'quiz-q';
        qt.textContent = item.q.q;
        card.appendChild(head); card.appendChild(qt);
        var opts = document.createElement('div');
        opts.className = 'quiz-opts';
        item.opts.forEach(function (text, oi) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = String.fromCharCode(65 + oi) + '. ' + text;
          btn.addEventListener('click', function () { answerQuiz(card, item, oi, btn); });
          opts.appendChild(btn);
        });
        card.appendChild(opts);
        quizList.appendChild(card);
      });
    }

    function answerQuiz(card, item, oi, btn) {
      if (card.dataset.done) return;
      card.dataset.done = '1';
      // 显示下标 → 原题下标，再判题（选项顺序每次打乱过）
      var orig = item.q.options.indexOf(item.opts[oi]);
      var result = checkAnswer(item.q, orig);
      var buttons = card.querySelectorAll('.quiz-opts button');
      buttons.forEach(function (b, bi) {
        b.disabled = true;
        if (bi === item.answer) b.classList.add('correct');
        if (b === btn && !result.correct) b.classList.add('wrong');
      });
      quizAnswered++;
      if (result.correct) quizCorrect++;
      quizScore.textContent = '已答 ' + quizAnswered + ' / ' + quizOrder.length + ' 题，得分 ' + quizCorrect;
      var fb = document.createElement('p');
      fb.className = 'quiz-feedback ' + (result.correct ? 'good' : 'bad');
      fb.textContent = result.text;
      card.appendChild(fb);
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'quiz-back';
      back.textContent = '去' + item.q.moduleLabel + '模块看看 →';
      back.addEventListener('click', function () { showTab(item.q.module, true); });
      card.appendChild(back);
      if (quizAnswered === quizOrder.length) {
        quizTotal.textContent = '总分 ' + quizCorrect + ' / ' + quizOrder.length +
          (quizCorrect === quizOrder.length ? ' —— 满分！' : quizCorrect >= 9 ? ' —— 不错，错的题回模块再练练。' : ' —— 别灰心，错题的解释就是复习重点。');
      }
    }

    document.getElementById('quiz-retry').addEventListener('click', function () {
      renderQuiz();
      document.getElementById('quiz').scrollIntoView();
    });
    renderQuiz();
  }
})();
