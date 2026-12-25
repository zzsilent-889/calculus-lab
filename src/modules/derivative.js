/* ==========================================================================
 * 模块三 · 导数实验
 * 割线逼近切线、导数、极值与单调性；导函数图像与符号着色，全部由符号求导 + 数值求根得到。
 * ========================================================================== */
import {
  compile, tryCompile, derivative, evalAST, toLatex, findRoots, fmt, numLatex,
} from '../core/math.js';
import { Plot2D } from '../core/plot2d.js';
import {
  h, section, row, button, Slider, NumInput, ExprInput, Animator, formulaCard, readout, T,
} from '../core/ui.js';

const PRESETS = [
  { name: '三次函数', f: 'x^3 - 3x', a: -2.5, b: 2.5, x0: 1 },
  { name: '驻点非极值', f: 'x^3', a: -2, b: 2, x0: 0.6 },
  { name: '三角函数', f: 'sin(x)', a: -6.2832, b: 6.2832, x0: 1 },
  { name: '高斯曲线', f: 'exp(-x^2)', a: -3, b: 3, x0: 0.5 },
  { name: '分式函数', f: 'x/(1 + x^2)', a: -4, b: 4, x0: 1 },
  { name: '绝对值（尖点）', f: 'abs(x)', a: -2, b: 2, x0: 0.5 },
];

export function createDerivative(ctx) {
  const S = {
    f: 'x^3 - 3x', a: -2.5, b: 2.5, x0: 1, h: 1,
    showSecant: true, showTangent: true, showExtrema: true, showBands: true,
    trace: [],
  };
  let model = null;
  let hover = null;

  const mainHost = h('div', { class: 'plot-host main' });
  const derHost = h('div', { class: 'plot-host der' });
  const wrap = h('div', { class: 'plots' },
    h('div', { class: 'plot-box' }, h('div', { class: 'plot-tag' }, 'y = f(x)'), mainHost),
    h('div', { class: 'plot-box' }, h('div', { class: 'plot-tag' }, "y = f'(x)"), derHost));
  ctx.canvasHost.appendChild(wrap);

  const errEl = h('div', { class: 'vp-error' });
  const cardD = formulaCard('导函数', '');
  const cardT = formulaCard('切线方程', '');
  const cardS = formulaCard('导数定义', '');
  ctx.overlay.append(errEl, h('div', { class: 'vp-cards' }, cardD, cardT, cardS));

  const onHover = (p) => { hover = p; draw(); };
  const P1 = new Plot2D(mainHost, { onRedraw: () => draw(), onHover, xLabel: 'x', yLabel: 'y' });
  const P2 = new Plot2D(derHost, { onRedraw: () => draw(), onHover, xLabel: 'x', yLabel: "f'" });

  /* ------------------------------ 计算 ------------------------------ */
  function compute() {
    const fc = tryCompile(S.f, ['x']);
    if (!fc.ok) throw new Error(`f(x) 有误：${fc.error}`);
    if (!(S.b > S.a)) throw new Error('区间要求 a < b');
    const f = (x) => fc.fn({ x });
    const d1 = derivative(fc.ast, 'x');
    const d2 = derivative(d1, 'x');
    const f1 = (x) => evalAST(d1, { x });
    const f2 = (x) => evalAST(d2, { x });
    const d1Tex = toLatex(d1);
    const d2Tex = toLatex(d2);

    // 驻点与极值
    const crit = findRoots(f1, S.a, S.b, 2400);
    const extrema = crit.map((c) => {
      const e = Math.max(1e-5, (S.b - S.a) * 1e-4);
      const left = f1(c - e);
      const right = f1(c + e);
      const s2 = f2(c);
      let type;
      // 导数左负右正 → 减后增 → 极小值；左正右负 → 增后减 → 极大值
      if (left * right < 0) type = left < 0 ? '极小值' : '极大值';
      else type = '驻点（非极值）';
      return { x: c, y: f(c), f2: s2, type, signChange: left * right < 0 };
    });

    // 单调区间
    const cuts = [S.a, ...crit, S.b];
    const intervals = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const lo = cuts[i];
      const hi = cuts[i + 1];
      if (hi - lo < 1e-9) continue;
      const mid = (lo + hi) / 2;
      const s = f1(mid);
      intervals.push({ lo, hi, sign: s > 0 ? 1 : s < 0 ? -1 : 0 });
    }

    // 当前点
    const x0 = S.x0;
    const y0 = f(x0);
    const d0 = f1(x0);
    const h = S.h;
    const xq = x0 + h;
    const yq = f(xq);
    const k = (yq - y0) / h;
    const s2 = f2(x0);

    // 视图范围
    let ymin = Infinity, ymax = -Infinity;
    let dmin = Infinity, dmax = -Infinity;
    const N = 400;
    for (let i = 0; i <= N; i++) {
      const x = S.a + ((S.b - S.a) * i) / N;
      const y = f(x);
      const dy = f1(x);
      if (Number.isFinite(y)) { ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
      if (Number.isFinite(dy)) { dmin = Math.min(dmin, dy); dmax = Math.max(dmax, dy); }
    }
    if (!Number.isFinite(ymin)) { ymin = -1; ymax = 1; }
    if (!Number.isFinite(dmin)) { dmin = -1; dmax = 1; }
    const ypad = Math.max(1e-3, (ymax - ymin) * 0.22);
    const dpad = Math.max(1e-3, (dmax - dmin) * 0.25);
    const xpad = (S.b - S.a) * 0.12;

    return {
      fc, f, f1, f2, d1Tex, d2Tex, extrema, intervals,
      x0, y0, d0, xq, yq, k, s2,
      xRange: [S.a - xpad, S.b + xpad],
      yRange: [ymin - ypad, ymax + ypad],
      dRange: [dmin - dpad, dmax + dpad],
    };
  }

  /* ------------------------------ 绘制 ------------------------------ */
  function draw() {
    if (!model) return;
    const m = model;

    /* ---- 主图 ---- */
    P1.begin();
    const p = P1.p;
    P1.drawFrame();
    if (S.showBands) {
      for (const iv of m.intervals) {
        if (iv.sign === 0) continue;
        P1.band(iv.lo, iv.hi, { color: iv.sign > 0 ? p.positive : p.negative, alpha: 0.07 });
        const mid = (iv.lo + iv.hi) / 2;
        P1.text(mid, P1.view.y1, iv.sign > 0 ? '↗ 单调增加' : '↘ 单调减少', {
          color: iv.sign > 0 ? p.positive : p.negative,
          align: 'center', baseline: 'top', dy: 6, size: 11, bg: false,
        });
      }
    }
    P1.curve(m.f, { color: p.surface, width: 2.2 });
    // 割线
    if (S.showSecant && Number.isFinite(m.k)) {
      const v = P1.view;
      const xa = v.x0;
      const xb = v.x1;
      P1.line(xa, m.y0 + m.k * (xa - m.x0), xb, m.y0 + m.k * (xb - m.x0), {
        color: p.line2, width: 1.4, dash: [5, 4],
      });
      P1.line(m.x0, m.y0, m.xq, m.yq, { color: p.line2, width: 2.2 });
    }
    // 切线
    if (S.showTangent && Number.isFinite(m.d0)) {
      const v = P1.view;
      P1.line(v.x0, m.y0 + m.d0 * (v.x0 - m.x0), v.x1, m.y0 + m.d0 * (v.x1 - m.x0), {
        color: p.element, width: 1.8,
      });
    }
    // 极值点
    if (S.showExtrema) {
      for (const e of m.extrema) {
        P1.point(e.x, e.y, { color: e.signChange ? p.good : p.text3, r: 4 });
        P1.text(e.x, e.y, `${e.type} (${fmt(e.x, 3)}, ${fmt(e.y, 3)})`, {
          color: e.signChange ? p.good : p.text3, size: 11, dx: 8, dy: -8,
        });
      }
    }
    if (S.showSecant && Number.isFinite(m.yq)) {
      P1.point(m.xq, m.yq, { color: p.line2, r: 4 });
      P1.text(m.xq, m.yq, `Q(${fmt(m.xq, 3)}, ${fmt(m.yq, 3)})`, { color: p.line2, size: 11, dx: 8, dy: 14, baseline: 'top' });
    }
    P1.point(m.x0, m.y0, { color: p.element, r: 4.5 });
    P1.text(m.x0, m.y0, `P(${fmt(m.x0, 3)}, ${fmt(m.y0, 3)})`, { color: p.element, size: 11, dx: -8, dy: -10, align: 'right' });
    if (hover && hover.px < P1.w) {
      P1.crosshair(hover.x, hover.y);
      const fy = m.f(hover.x);
      P1.text(hover.x, fy, `f(${fmt(hover.x, 3)}) = ${fmt(fy, 4)}`, { size: 11, dx: 10, dy: 16, baseline: 'top' });
    }

    /* ---- 导函数图 ---- */
    P2.begin();
    P2.drawFrame();
    const y0px = P2.sy(0);
    // 正负着色
    const c = P2.ctx;
    const fillSign = (color, above) => {
      c.save();
      c.beginPath();
      if (above) c.rect(P2.pad.l, P2.pad.t, P2.pw, Math.max(0, y0px - P2.pad.t));
      else c.rect(P2.pad.l, y0px, P2.pw, Math.max(0, P2.h - P2.pad.b - y0px));
      c.clip();
      P2.fillBetween(m.f1, () => 0, P2.view.x0, P2.view.x1, { color, alpha: 0.13 });
      P2.curve(m.f1, { color, width: 2.2 });
      c.restore();
    };
    fillSign(p.positive, true);
    fillSign(p.negative, false);
    // 迹线
    for (const tx of S.trace) {
      const ty = m.f1(tx);
      if (Number.isFinite(ty)) P2.point(tx, ty, { color: p.element, r: 1.8, ring: false, alpha: 0.55 });
    }
    P2.point(m.x0, m.d0, { color: p.element, r: 4.5 });
    P2.line(m.x0, 0, m.x0, m.d0, { color: p.element, width: 1.2, dash: [3, 3], alpha: 0.8 });
    P2.text(m.x0, m.d0, `f'(${fmt(m.x0, 3)}) = ${fmt(m.d0, 4)}`, { color: p.element, size: 11, dx: 8, dy: -8 });
    if (hover && hover.px < P2.w) {
      P2.crosshair(hover.x, hover.y);
    }
  }

  /* ------------------------------ 界面 ------------------------------ */
  const ro = {
    fx: readout('f(x₀)', '—'),
    dfx: readout("f'(x₀)", '—'),
    secant: readout('割线斜率 k', '—'),
    err: readout('|k − f′(x₀)|', '—'),
    conc: readout('凹凸性', '—'),
  };
  ctx.status.append(ro.fx, ro.dfx, ro.secant, ro.err, ro.conc);

  const extremaBox = h('div', { class: 'table-wrap' });
  const monoBox = h('div', { class: 'table-wrap' });

  function table(head, rows) {
    return h('table', { class: 'tbl' },
      h('thead', {}, h('tr', {}, head.map((t) => h('th', {}, t)))),
      h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))));
  }

  function refreshUI() {
    const m = model;
    cardD.setLatex(`f'(x)=${m.d1Tex}`);
    cardD.setNote(T(`f''(x) = ${m.d2Tex}`));
    const xt = numLatex(m.x0);
    const y0 = numLatex(m.y0);
    const dxTex = Math.abs(m.x0) < 1e-12 ? 'x' : `\\left(x-${xt}\\right)`;
    const k = m.d0;
    let tanTex;
    if (Math.abs(k) < 1e-12) tanTex = `y=${y0}`;
    else if (Math.abs(k - 1) < 1e-12) tanTex = `y=${y0}+${dxTex}`;
    else if (Math.abs(k + 1) < 1e-12) tanTex = `y=${y0}-${dxTex}`;
    else tanTex = `y=${y0}${k < 0 ? '-' : '+'}${numLatex(Math.abs(k))}${dxTex}`;
    cardT.setLatex(tanTex);
    cardT.setNote(T(`f(${fmt(m.x0, 3)}) = ${fmt(m.y0, 4)},\\quad f'(${fmt(m.x0, 3)}) = ${fmt(m.d0, 4)}`));
    cardS.setLatex(`f'(${xt})=\\lim_{h\\to 0}\\frac{f(${xt}+h)-f(${xt})}{h}`);
    cardS.setNote(T(`h = ${fmt(S.h, 4)}\\Rightarrow k = ${fmt(m.k, 6)},\\quad |k - f'| = ${fmt(Math.abs(m.k - m.d0), 6)}`));

    ro.fx.setValue(fmt(m.y0, 6));
    ro.dfx.setValue(fmt(m.d0, 6));
    ro.secant.setValue(fmt(m.k, 6));
    ro.err.setValue(fmt(Math.abs(m.k - m.d0), 6));
    ro.conc.setValue(m.s2 > 1e-9 ? '凹（f″>0）' : m.s2 < -1e-9 ? '凸（f″<0）' : 'f″=0');

    extremaBox.replaceChildren(
      m.extrema.length
        ? table(['x', 'f(x)', "f''(x)", '类型'], m.extrema.map((e) => [
          fmt(e.x, 4), fmt(e.y, 4), fmt(e.f2, 4), e.type,
        ]))
        : h('div', { class: 'hint' }, '区间内没有驻点'));
    monoBox.replaceChildren(
      m.intervals.length
        ? table(['区间', "f'(x) 符号", '单调性'], m.intervals.map((iv) => [
          `(${fmt(iv.lo, 3)}, ${fmt(iv.hi, 3)})`,
          iv.sign > 0 ? '+' : iv.sign < 0 ? '−' : '0',
          iv.sign > 0 ? '单调增加' : iv.sign < 0 ? '单调减少' : '—',
        ]))
        : h('div', { class: 'hint' }, '—'));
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
      P2.reset(model.xRange, model.dRange);
    } else {
      draw();
    }
    refreshUI();
  }

  /* ------------------------------ 控件 ------------------------------ */
  const fInput = new ExprInput({
    label: 'f(x)', value: S.f, vars: ['x'],
    onChange: (st) => { S.f = st.src; if (st.ok) { S.trace = []; refresh(true); } },
  });
  const aInput = new NumInput({ label: 'a', value: S.a, step: 0.5, onChange: (v) => { S.a = v; S.trace = []; refresh(true); } });
  const bInput = new NumInput({ label: 'b', value: S.b, step: 0.5, onChange: (v) => { S.b = v; S.trace = []; refresh(true); } });

  const x0Slider = new Slider({
    label: '切点 x₀', min: S.a, max: S.b, step: 0.005, value: S.x0,
    format: (v) => fmt(v, 3),
    onChange: (v) => { S.x0 = v; refresh(); },
  });
  const hSlider = new Slider({
    label: '步长 h', min: 0.001, max: 2, value: S.h, log: true,
    format: (v) => fmt(v, 4),
    onChange: (v) => { S.h = v; refresh(); },
  });

  const toggle = (label, key) => h('label', { class: 'check' },
    h('input', {
      type: 'checkbox', checked: S[key],
      onChange: (e) => { S[key] = e.target.checked; draw(); },
    }),
    h('span', {}, label));

  const anim = new Animator();
  const playH = button('播放 h → 0', {
    iconName: 'play', variant: 'primary',
    onClick: () => {
      if (anim.playing) { anim.stop(); return; }
      const from = S.h < 0.01 ? 1.5 : S.h;
      const to = 0.001;
      anim.play({
        duration: 7000, ease: false,
        onUpdate: (t) => {
          S.h = from * Math.pow(to / from, t);
          hSlider.set(S.h);
          refresh();
        },
      });
    },
  });
  const playX = button('播放 x₀ 移动', {
    iconName: 'play',
    onClick: () => {
      if (anim.playing) { anim.stop(); return; }
      S.trace = [];
      anim.play({
        duration: 9000, ease: false,
        onUpdate: (t) => {
          S.x0 = S.a + (S.b - S.a) * t;
          S.trace.push(S.x0);
          x0Slider.set(S.x0);
          refresh();
        },
        onDone: () => { S.trace = []; draw(); },
      });
    },
  });

  const presetBar = h('div', { class: 'chips' }, PRESETS.map((p) => h('button', {
    type: 'button', class: 'chip',
    onClick: () => {
      anim.stop();
      Object.assign(S, { f: p.f, a: p.a, b: p.b, x0: p.x0, trace: [] });
      fInput.set(p.f);
      aInput.set(p.a);
      bInput.set(p.b);
      x0Slider.setRange(p.a, p.b);
      x0Slider.set(p.x0);
      refresh(true);
    },
  }, p.name)));

  ctx.panel.append(
    section('典型例题', presetBar),
    section('函数与区间', fInput.root, row(aInput.root, bInput.root)),
    section('割线与切线',
      row(playH, playX),
      x0Slider.root,
      hSlider.root,
      row(toggle('割线', 'showSecant'), toggle('切线', 'showTangent'), toggle('极值点', 'showExtrema'), toggle('单调区间', 'showBands'))),
    section('极值', extremaBox),
    section('单调性', monoBox),
  );

  ctx.tools.append(
    button('', { iconName: 'zoomIn', title: '放大', onClick: () => { P1.zoom(0.8); P2.zoom(0.8); } }),
    button('', { iconName: 'zoomOut', title: '缩小', onClick: () => { P1.zoom(1.25); P2.zoom(1.25); } }),
    button('', {
      iconName: 'reset', title: '重置视图',
      onClick: () => { if (model) { P1.reset(model.xRange, model.yRange); P2.reset(model.xRange, model.dRange); } },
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
