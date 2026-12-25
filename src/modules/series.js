/* ==========================================================================
 * 模块四 · 级数实验
 * 泰勒多项式随展开阶数增加逼近原函数；系数由截断幂级数自动展开精确求得，
 * 同时给出余项误差、逼近区间与收敛半径估计。
 * ========================================================================== */
import {
  tryCompile, taylorCoefs, taylorPoly, taylorLatex, estimateRadius, numLatex, fmt,
} from '../core/math.js';
import { Plot2D } from '../core/plot2d.js';
import {
  h, section, row, button, Slider, Segmented, NumInput, ExprInput, Animator,
  formulaCard, readout, tex,
} from '../core/ui.js';

const PRESETS = [
  { name: 'sin x', f: 'sin(x)', a: 0, n: 5 },
  { name: 'cos x', f: 'cos(x)', a: 0, n: 4 },
  { name: 'eˣ', f: 'exp(x)', a: 0, n: 6 },
  { name: 'ln(1+x)', f: 'ln(1+x)', a: 0, n: 8 },
  { name: '1/(1−x)', f: '1/(1-x)', a: 0, n: 6 },
  { name: '1/(1+x²)', f: '1/(1+x^2)', a: 0, n: 8 },
  { name: '√(1+x)', f: 'sqrt(1+x)', a: 0, n: 6 },
  { name: 'arctan x', f: 'atan(x)', a: 0, n: 9 },
  { name: '在 x=1 展开 eˣ', f: 'exp(x)', a: 1, n: 5 },
];

const NMAX = 30;

export function createSeries(ctx) {
  const S = {
    f: 'sin(x)', a: 0, n: 5,
    x0: -6, x1: 6,
    eps: 0.01,
    showTerms: false, showBand: true,
  };
  let model = null;
  let coefs = null;
  let coefKey = '';
  let hover = null;

  const mainHost = h('div', { class: 'plot-host main' });
  const errHost = h('div', { class: 'plot-host der' });
  const wrap = h('div', { class: 'plots' },
    h('div', { class: 'plot-box' }, h('div', { class: 'plot-tag' }, 'f(x) 与泰勒多项式 Tₙ(x)'), mainHost),
    h('div', { class: 'plot-box' }, h('div', { class: 'plot-tag' }, '余项 Rₙ(x) = f(x) − Tₙ(x)'), errHost));
  ctx.canvasHost.appendChild(wrap);

  const errEl = h('div', { class: 'vp-error' });
  const cardP = formulaCard('泰勒多项式', '');
  const cardR = formulaCard('余项与逼近区间', '');
  const cardC = formulaCard('收敛半径（估计）', '');
  ctx.overlay.append(errEl, h('div', { class: 'vp-cards' }, cardP, cardR, cardC));

  const onHover = (p) => { hover = p; draw(); };
  const P1 = new Plot2D(mainHost, { onRedraw: () => draw(), onHover, xLabel: 'x', yLabel: 'y' });
  const P2 = new Plot2D(errHost, { onRedraw: () => draw(), onHover, xLabel: 'x', yLabel: 'Rₙ' });

  /* ------------------------------ 计算 ------------------------------ */
  function compute() {
    const fc = tryCompile(S.f, ['x']);
    if (!fc.ok) throw new Error(`f(x) 有误：${fc.error}`);
    const key = `${S.f}|${S.a}`;
    if (key !== coefKey) {
      coefs = taylorCoefs(S.f, 'x', S.a, NMAX);
      coefKey = key;
    }
    const f = (x) => fc.fn({ x });
    const n = Math.min(NMAX, Math.max(0, Math.round(S.n)));
    const T = taylorPoly(coefs, S.a, n);
    const err = (x) => f(x) - T(x);

    // 视图范围
    let fmin = Infinity, fmax = -Infinity;
    let tmin = Infinity, tmax = -Infinity;
    let emax = 0;
    const N = 600;
    const xs = [];
    for (let i = 0; i <= N; i++) {
      const x = S.x0 + ((S.x1 - S.x0) * i) / N;
      xs.push(x);
      const y = f(x);
      const t = T(x);
      const e = y - t;
      if (Number.isFinite(y)) { fmin = Math.min(fmin, y); fmax = Math.max(fmax, y); }
      if (Number.isFinite(t)) { tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); }
      if (Number.isFinite(e)) emax = Math.max(emax, Math.abs(e));
    }
    if (!Number.isFinite(fmin)) { fmin = -1; fmax = 1; }
    if (!Number.isFinite(tmin)) { tmin = -1; tmax = 1; }
    const fspan = Math.max(1e-6, fmax - fmin);
    const lim = fspan * 1.6 + 0.5;
    const ymin = Math.min(fmin, Math.max(tmin, fmin - lim));
    const ymax = Math.max(fmax, Math.min(tmax, fmax + lim));
    const ypad = Math.max(0.2, (ymax - ymin) * 0.12);
    const eM = Math.max(S.eps * 2.5, Math.min(emax, fspan * 1.2 + 0.5));

    // 逼近区间：|R_n| < eps 的最大连通区间（从展开点向两侧）
    let left = S.x0;
    let right = S.x1;
    let okL = true;
    let okR = true;
    const ac = Math.min(S.x1, Math.max(S.x0, S.a));
    const fine = 3000;
    for (let i = 0; i <= fine; i++) {
      const x = S.x0 + ((S.x1 - S.x0) * i) / fine;
      const e = Math.abs(err(x));
      if (x <= ac) {
        if (e >= S.eps) { left = x; okL = false; }
      }
      if (x >= ac && e >= S.eps && okR) { right = x; okR = false; }
    }

    // 收敛半径估计（比值法，核心实现见 math.js 的 estimateRadius）
    const { radius, inf: radiusInf } = estimateRadius(coefs, n);

    return {
      fc, f, T, err, n, coefs,
      xRange: [S.x0, S.x1],
      yRange: [ymin - ypad, ymax + ypad],
      eRange: [-eM, eM],
      left, right, okL, okR, radius, radiusInf, emax,
      polyTex: taylorLatex(coefs, S.a, n),
    };
  }

  /* ------------------------------ 绘制 ------------------------------ */
  function draw() {
    if (!model) return;
    const m = model;

    P1.begin();
    const p = P1.p;
    P1.drawFrame();
    if (S.showTerms) {
      for (let k = 0; k <= m.n; k++) {
        const ck = m.coefs[k];
        if (Math.abs(ck) < 1e-14) continue;
        P1.curve((x) => {
          let s = ck;
          for (let i = 0; i < k; i++) s *= (x - S.a);
          return s;
        }, { color: p.text3, width: 1, alpha: 0.5 });
      }
    }
    // 展开点
    P1.line(S.a, P1.view.y0, S.a, P1.view.y1, { color: p.text3, width: 1, dash: [4, 4], alpha: 0.7 });
    P1.curve(m.f, { color: p.surface, width: 2.4 });
    P1.curve(m.T, { color: p.element, width: 2 });
    const fa = m.f(S.a);
    if (Number.isFinite(fa)) {
      P1.point(S.a, fa, { color: p.point, r: 4 });
      P1.text(S.a, fa, `展开点 x = ${fmt(S.a, 3)}`, { color: p.point, size: 11, dx: 8, dy: -8 });
    }
    if (hover && hover.px < P1.w) {
      P1.crosshair(hover.x, hover.y);
      P1.text(hover.x, m.f(hover.x), `f = ${fmt(m.f(hover.x), 4)}，Tₙ = ${fmt(m.T(hover.x), 4)}`, {
        size: 11, dx: 10, dy: 16, baseline: 'top',
      });
    }

    P2.begin();
    P2.drawFrame();
    if (S.showBand) {
      P2.band(P2.view.x0, P2.view.x1, { color: p.good, alpha: 0.06 });
      const yEps = S.eps;
      P2.line(P2.view.x0, yEps, P2.view.x1, yEps, { color: p.good, width: 1, dash: [4, 4], alpha: 0.8 });
      P2.line(P2.view.x0, -yEps, P2.view.x1, -yEps, { color: p.good, width: 1, dash: [4, 4], alpha: 0.8 });
      P2.text(P2.view.x1, yEps, `±ε = ±${S.eps}`, { color: p.good, size: 10.5, dx: -6, dy: -4, align: 'right' });
    }
    P2.curve(m.err, { color: p.negative, width: 2 });
    P2.line(S.a, P2.view.y0, S.a, P2.view.y1, { color: p.text3, width: 1, dash: [4, 4], alpha: 0.7 });
    if (hover && hover.px < P2.w) {
      P2.crosshair(hover.x, hover.y);
    }
  }

  /* ------------------------------ 界面 ------------------------------ */
  const ro = {
    n: readout('展开阶数 n', '—'),
    fa: readout('f(a)', '—'),
    err: readout('最大余项 |Rₙ|', '—'),
    band: readout('逼近区间', '—'),
    radius: readout('收敛半径', '—'),
  };
  ctx.status.append(ro.n, ro.fa, ro.err, ro.band, ro.radius);
  const coefBox = h('div', { class: 'table-wrap coef-table' });

  function refreshUI() {
    const m = model;
    cardP.setLatex(`T_{${m.n}}(x)=${m.polyTex}`);
    cardP.setNote(`展开点 x = ${fmt(S.a, 3)}，阶数 n = ${m.n}`);
    const bandStr = m.okL && m.okR
      ? `[${fmt(m.left, 3)}, ${fmt(m.right, 3)}]`
      : `(${m.okL ? '−∞' : fmt(m.left, 3)}, ${m.okR ? '+∞' : fmt(m.right, 3)})`;
    cardR.setLatex(`\\left|R_{${m.n}}(x)\\right|=\\left|f(x)-T_{${m.n}}(x)\\right|<\\varepsilon`);
    cardR.setNote(`ε = ${S.eps} 时，在视图范围内 x ∈ ${bandStr}`);
    if (m.radiusInf) {
      cardC.setLatex('R=+\\infty');
      cardC.setNote('系数比随阶数增大而增大：f 为整函数，在实轴上处处收敛');
    } else if (m.radius) {
      cardC.setLatex(`R\\approx\\lim_{k\\to\\infty}\\left|\\frac{c_k}{c_{k+1}}\\right|\\approx ${fmt(m.radius, 4)}`);
      cardC.setNote('由相邻系数之比估计；收敛区间为 (a−R, a+R)');
    } else {
      cardC.setLatex('R\\approx\\lim_{k\\to\\infty}\\left|\\frac{c_k}{c_{k+1}}\\right|');
      cardC.setNote(m.n < 6 ? '阶数较低，系数比尚不稳定' : '系数比尚不稳定，请增大展开阶数');
    }
    ro.n.setValue(String(m.n));
    ro.fa.setValue(fmt(m.f(S.a), 6));
    ro.err.setValue(fmt(m.emax, 6));
    ro.band.setValue(m.okL && m.okR ? '整个视图范围' : `[${m.okL ? '−∞' : fmt(m.left, 3)}, ${m.okR ? '+∞' : fmt(m.right, 3)}]`);
    ro.radius.setValue(m.radiusInf ? '+∞' : m.radius ? fmt(m.radius, 4) : '—');

    // 系数表
    const rows = [];
    for (let k = 0; k <= m.n; k++) {
      const ck = m.coefs[k];
      const termTex = k === 0
        ? numLatex(ck)
        : `${Math.abs(ck - 1) < 1e-12 ? '' : numLatex(ck)}${S.a === 0 ? 'x' : `\\left(x ${S.a > 0 ? '-' : '+'} ${numLatex(Math.abs(S.a))}\\right)`}${k > 1 ? `^{${k}}` : ''}`;
      rows.push(h('tr', {},
        h('td', {}, String(k)),
        h('td', {}, tex(numLatex(ck))),
        h('td', {}, tex(termTex))));
    }
    coefBox.replaceChildren(h('table', { class: 'tbl' },
      h('thead', {}, h('tr', {}, h('th', {}, 'k'), h('th', {}, 'cₖ = f⁽ᵏ⁾(a)/k!'), h('th', {}, '项'))),
      h('tbody', {}, rows)));
  }

  function refresh(rehome = false) {
    try {
      model = compute();
      errEl.textContent = '';
      errEl.style.display = 'none';
    } catch (err) {
      errEl.textContent = err.message || String(err);
      errEl.style.display = '';
      return;
    }
    if (rehome) {
      P1.reset(model.xRange, model.yRange);
      P2.reset(model.xRange, model.eRange);
    } else {
      draw();
    }
    refreshUI();
  }

  /* ------------------------------ 控件 ------------------------------ */
  const fInput = new ExprInput({
    label: 'f(x)', value: S.f, vars: ['x'],
    onChange: (st) => { S.f = st.src; if (st.ok) refresh(true); },
  });
  const aInput = new NumInput({ label: '展开点 a', value: S.a, step: 0.1, onChange: (v) => { S.a = v; refresh(true); } });
  const x0Input = new NumInput({ label: 'x 最小', value: S.x0, step: 1, onChange: (v) => { S.x0 = v; refresh(true); } });
  const x1Input = new NumInput({ label: 'x 最大', value: S.x1, step: 1, onChange: (v) => { S.x1 = v; refresh(true); } });

  const nSlider = new Slider({
    label: '展开阶数 n', min: 0, max: NMAX, step: 1, value: S.n,
    format: (v) => String(Math.round(v)),
    onChange: (v) => { S.n = Math.round(v); refresh(); },
  });
  const epsSeg = new Segmented({
    options: [{ value: 0.1, label: '0.1' }, { value: 0.01, label: '0.01' }, { value: 0.001, label: '0.001' }],
    value: S.eps,
    onChange: (v) => { S.eps = v; refresh(); },
  });
  const toggle = (label, key) => h('label', { class: 'check' },
    h('input', {
      type: 'checkbox', checked: S[key],
      onChange: (e) => { S[key] = e.target.checked; draw(); },
    }),
    h('span', {}, label));

  const anim = new Animator();
  const play = button('播放逼近', {
    iconName: 'play', variant: 'primary',
    onClick: () => {
      if (anim.playing) { anim.stop(); return; }
      const from = S.n >= NMAX ? 0 : S.n;
      anim.play({
        duration: 5000 + from * 260, ease: false,
        onUpdate: (t) => {
          S.n = Math.round(from + (NMAX - from) * t);
          nSlider.set(S.n);
          refresh();
        },
      });
    },
  });

  const presetBar = h('div', { class: 'chips' }, PRESETS.map((p) => h('button', {
    type: 'button', class: 'chip',
    onClick: () => {
      anim.stop();
      Object.assign(S, { f: p.f, a: p.a, n: p.n });
      fInput.set(p.f);
      aInput.set(p.a);
      nSlider.set(p.n);
      refresh(true);
    },
  }, p.name)));

  ctx.panel.append(
    section('典型函数', presetBar),
    section('函数与展开点', fInput.root, row(aInput.root), row(x0Input.root, x1Input.root)),
    section('展开阶数', row(play), nSlider.root,
      h('div', { class: 'ctl' },
        h('div', { class: 'ctl-head' }, h('span', { class: 'ctl-label' }, '误差阈值 ε')),
        epsSeg.root),
      row(toggle('显示各项', 'showTerms'), toggle('显示 ±ε 带', 'showBand'))),
    section('泰勒系数', coefBox),
  );

  ctx.tools.append(
    button('', { iconName: 'zoomIn', title: '放大', onClick: () => { P1.zoom(0.8); P2.zoom(0.8); } }),
    button('', { iconName: 'zoomOut', title: '缩小', onClick: () => { P1.zoom(1.25); P2.zoom(1.25); } }),
    button('', {
      iconName: 'reset', title: '重置视图',
      onClick: () => { if (model) { P1.reset(model.xRange, model.yRange); P2.reset(model.xRange, model.eRange); } },
    }),
  );

  refresh(true);

  return {
    destroy() {
      anim.stop();
      P1.dispose();
      P2.dispose();
      wrap.remove();
    },
  };
}
