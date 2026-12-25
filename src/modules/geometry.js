/* ==========================================================================
 * 模块五 · 空间解析几何实验
 * 平面、直线、法向量与方向向量的交互展示；平面-平面、直线-平面、直线-直线的
 * 位置关系全部由向量代数实时计算（夹角、交点、交线、距离）。
 * ========================================================================== */
import * as THREE from 'three';
import {
  Lab3D, lineObject, tubeObject, arrowObject, sphereObject, planePatch, disposeGroup,
} from '../core/lab3d.js';
import { numLatex, fmt, solveLinear } from '../core/math.js';
import {
  h, section, row, button, Slider, Segmented, formulaCard, readout, renderRich, T,
} from '../core/ui.js';

const L = 4.5;
const EPS = 1e-9;

/* ------------------------------ 向量工具 ------------------------------ */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const deg = (r) => (r * 180) / Math.PI;
const vTex = (v, digits = 3) => `\\left(${v.map((x) => fmt(x, digits)).join(',\\ ')}\\right)`;

/* ------------------------------ 公式文本 ------------------------------ */
function planeTex(A, B, C, D) {
  const terms = [];
  const push = (coef, v) => {
    if (Math.abs(coef) < 1e-12) return;
    const mag = Math.abs(coef);
    const c = Math.abs(mag - 1) < 1e-12 && v ? '' : numLatex(mag);
    terms.push({ sign: coef < 0 ? '-' : '+', body: `${c}${v}` });
  };
  push(A, 'x'); push(B, 'y'); push(C, 'z'); push(D, '');
  if (!terms.length) return '0=0';
  let s = (terms[0].sign === '-' ? '-' : '') + terms[0].body;
  for (let i = 1; i < terms.length; i++) s += ` ${terms[i].sign} ${terms[i].body}`;
  return `${s}=0`;
}

function lineSymTex(M0, v) {
  const names = ['x', 'y', 'z'];
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const m = v[i];
    const p = M0[i];
    if (Math.abs(m) < 1e-12) { parts.push(`${names[i]}=${numLatex(p)}`); continue; }
    const num = Math.abs(p) < 1e-12 ? names[i] : `${names[i]} ${p > 0 ? '-' : '+'} ${numLatex(Math.abs(p))}`;
    parts.push(`\\frac{${num}}{${numLatex(m)}}`);
  }
  return parts.join('=');
}

function lineParamTex(M0, v) {
  const names = ['x', 'y', 'z'];
  const lines = names.map((n, i) => `${n}=${numLatex(M0[i])}+${numLatex(v[i])}t`);
  return `\\begin{cases}${lines.join('\\\\')}\\end{cases}`;
}

/** 直线与立方体 [-L,L]³ 的交段参数区间 */
function clipLine(M0, v, lim = L) {
  let t0 = -Infinity;
  let t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(v[i]) < 1e-12) {
      if (Math.abs(M0[i]) > lim) return null;
      continue;
    }
    const a = (-lim - M0[i]) / v[i];
    const b = (lim - M0[i]) / v[i];
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  }
  if (!(t1 > t0)) return null;
  return [add(M0, mul(v, t0)), add(M0, mul(v, t1))];
}

export function createGeometry(ctx) {
  const S = {
    tab: 'plane',
    // 平面 π₁
    A: 1, B: 1, C: 1, D: -2,
    // 平面 π₂
    A2: 1, B2: -1, C2: 0, D2: 0,
    // 点 P（用于点到平面距离）
    px: 1, py: 1, pz: 3,
    // 三点确定平面
    t1: [1, 0, 0], t2: [0, 1, 0], t3: [0, 0, 1],
    // 直线 l₁：过 M0，方向 v
    m0: [0, 0, 0], v: [1, 1, 1],
    // 直线 l₂
    m0b: [0, 1, 0], vb: [1, 0, 1],
    rel: 'pp',
    showNormal: true, showVectors: true,
  };

  const lab = new Lab3D(ctx.canvasHost, { camera: [9, -10, 7.5], target: [0, 0, 0] });
  const group = new THREE.Group();
  lab.dynGroup.add(group);
  let myLabels = [];
  let info = null;

  const errEl = h('div', { class: 'vp-error' });
  const card1 = formulaCard('', '');
  const card2 = formulaCard('', '');
  const card3 = formulaCard('', '');
  ctx.overlay.append(errEl, h('div', { class: 'vp-cards' }, card1, card2, card3));

  const ro = {
    a: readout('', ''),
    b: readout('', ''),
    c: readout('', ''),
    d: readout('', ''),
  };
  ctx.status.append(ro.a, ro.b, ro.c, ro.d);

  /* ------------------------------ 三维构建 ------------------------------ */
  function clearMyLabels() {
    myLabels.forEach((l) => lab.labels.remove(l));
    myLabels = [];
  }

  /** 追加标签：支持中文与 $...$ 公式混排 */
  function addLabel(pos, tag, cls = 'tag') {
    const it = lab.labels.add(pos, '', cls);
    renderRich(it.el, tag);
    myLabels.push(it);
    return it;
  }

  function drawPlane(A, B, C, D, color, opacity = 0.3, tag = '') {
    const patch = planePatch(A, B, C, D, L);
    if (!patch) return null;
    const mesh = new THREE.Mesh(patch.geometry, new THREE.MeshStandardMaterial({
      color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 0.55, metalness: 0.02,
    }));
    mesh.renderOrder = 2;
    group.add(mesh);
    group.add(lineObject(patch.polygon, { color, closed: true, opacity: 0.9 }));
    if (tag) {
      const c = patch.polygon.reduce((s, p) => add(s, p), [0, 0, 0]);
      addLabel(mul(c, 1 / patch.polygon.length), tag);
    }
    return patch;
  }

  function drawLine(M0, v, color, tag) {
    const seg = clipLine(M0, v, L);
    if (!seg) return null;
    group.add(tubeObject(seg, 0.035, color));
    if (tag) {
      const mid = mul(add(seg[0], seg[1]), 0.5);
      addLabel(mid, tag);
    }
    return seg;
  }

  function drawPoint(p, color, tag) {
    group.add(sphereObject(p, 0.09, color));
    if (tag) addLabel(p, tag, 'tag accent');
  }

  function drawArrow(from, to, color, tag) {
    group.add(arrowObject(from, to, { color, radius: 0.035, headLength: 0.32, headRadius: 0.11 }));
    if (tag) addLabel(to, tag);
  }

  function setAxes() {
    lab.setAxes({ x: [-L, L], y: [-L, L], z: [-L, L], tick: 1, gridZ: -L, labels: true });
  }

  /* ------------------------------ 计算与绘制 ------------------------------ */
  function safeBuild() {
    try {
      build();
      errEl.style.display = 'none';
      errEl.textContent = '';
    } catch (err) {
      errEl.textContent = err.message || String(err);
      errEl.style.display = '';
    }
  }

  function build() {
    disposeGroup(group);
    clearMyLabels();
    const p = lab.palette;
    info = {};
    const n1 = [S.A, S.B, S.C];
    const n2 = [S.A2, S.B2, S.C2];
    const n1Len = norm(n1);
    const n2Len = norm(n2);
    const P = [S.px, S.py, S.pz];

    if (S.tab === 'plane') {
      if (n1Len < EPS) throw new Error('法向量不能为零向量（至少一个系数非零）');
      drawPlane(S.A, S.B, S.C, S.D, p.plane, 0.32, 'π');
      // 平面外一点 P 与垂足
      const s = dot(n1, P) + S.D;
      const H = sub(P, mul(n1, s / (n1Len * n1Len)));
      const dist = Math.abs(s) / n1Len;
      drawPoint(P, p.point, T(`P${vTex(P, 2)}`));
      group.add(sphereObject(H, 0.07, p.plane));
      group.add(lineObject([P, H], { color: p.point, dashed: true, dashSize: 0.14, gapSize: 0.1 }));
      addLabel(H, `H（垂足）`);
      if (S.showNormal) {
        const base = mul(n1, -S.D / (n1Len * n1Len));
        const tip = add(base, mul(n1, 1.6 / n1Len));
        drawArrow(base, tip, p.plane2, T(`n = ${vTex(n1, 2)}`));
      }
      info = { dist, H, n1Len };
      card1.setTitle('平面方程');
      card1.setLatex(`\\pi:\\ ${planeTex(S.A, S.B, S.C, S.D)}`);
      card1.setNote(`法向量 n = ${T(vTex(n1, 3))}，${T(`|n| = ${fmt(n1Len, 4)}`)}`);
      card2.setTitle('点到平面的距离');
      card2.setLatex(`d=\\frac{\\left|Ax_0+By_0+Cz_0+D\\right|}{\\sqrt{A^{2}+B^{2}+C^{2}}}`);
      card2.setNote(`P = ${T(vTex(P, 2))} 到 π 的距离 d = ${fmt(dist, 4)}`);
      card3.setTitle('垂足');
      card3.setLatex(`H=P-\\frac{Ax_0+By_0+Cz_0+D}{A^{2}+B^{2}+C^{2}}\\,n`);
      card3.setNote(`H = ${T(vTex(H, 3))}`);
      ro.a.setLabel('法向量');
      ro.a.setRich(T(`n = ${vTex(n1, 2)}`));
      ro.b.setLabel('点到平面距离');
      ro.b.setRich(fmt(dist, 4));
      ro.c.setLabel('垂足');
      ro.c.setRich(T(`H = ${vTex(H, 2)}`));
      ro.d.setLabel('法向量模');
      ro.d.setRich(T(`|n| = ${fmt(n1Len, 4)}`));
    } else if (S.tab === 'line') {
      const vLen = norm(S.v);
      if (vLen < EPS) throw new Error('方向向量不能为零向量');
      drawLine(S.m0, S.v, p.line, 'l');
      drawPoint(S.m0, p.point, T(`M_0${vTex(S.m0, 2)}`));
      if (S.showVectors) {
        const tip = add(S.m0, mul(S.v, 1.6 / vLen));
        drawArrow(S.m0, tip, p.line2, T(`s = ${vTex(S.v, 2)}`));
      }
      const cos = S.v.map((x) => x / vLen);
      info = { vLen, cos };
      card1.setTitle('直线的对称式方程');
      card1.setLatex(`l:\\ ${lineSymTex(S.m0, S.v)}`);
      card1.setNote(`方向向量 s = ${T(vTex(S.v, 3))}，${T(`|s| = ${fmt(vLen, 4)}`)}`);
      card2.setTitle('参数方程');
      card2.setLatex(lineParamTex(S.m0, S.v));
      card2.setNote('');
      card3.setTitle('方向余弦');
      card3.setLatex(`\\cos\\alpha=\\frac{m}{|s|},\\ \\cos\\beta=\\frac{n}{|s|},\\ \\cos\\gamma=\\frac{p}{|s|}`);
      card3.setNote(`(${cos.map((c) => fmt(c, 4)).join(', ')})`);
      ro.a.setLabel('方向向量');
      ro.a.setRich(T(`s = ${vTex(S.v, 2)}`));
      ro.b.setLabel('方向向量模');
      ro.b.setRich(T(`|s| = ${fmt(vLen, 4)}`));
      ro.c.setLabel('cos α');
      ro.c.setRich(fmt(cos[0], 4));
      ro.d.setLabel('cos β / cos γ');
      ro.d.setRich(`${fmt(cos[1], 4)} / ${fmt(cos[2], 4)}`);
    } else {
      buildRelations(p, n1, n2, n1Len, n2Len);
    }
    lab.invalidate();
  }

  function buildRelations(p, n1, n2, n1Len, n2Len) {
    if (S.rel === 'pp') {
      if (n1Len < EPS || n2Len < EPS) throw new Error('两个平面的法向量都不能为零');
      drawPlane(S.A, S.B, S.C, S.D, p.plane, 0.3, 'π₁');
      drawPlane(S.A2, S.B2, S.C2, S.D2, p.plane2, 0.3, 'π₂');
      const cr = cross(n1, n2);
      const crLen = norm(cr);
      const cosT = Math.min(1, Math.abs(dot(n1, n2)) / (n1Len * n2Len));
      const angle = deg(Math.acos(cosT));
      let relation;
      let inter = null;
      if (crLen < 1e-8 * n1Len * n2Len) {
        const lam = dot(n1, n2) / (n1Len * n1Len);
        relation = Math.abs(S.D2 - lam * S.D) < 1e-8 ? '重合' : '平行';
      } else {
        relation = cosT < 1e-8 ? '垂直相交' : '相交';
        // 交线：方向 cr，取 |cr| 最大分量所在坐标为自由变量
        let k = 0;
        for (let i = 1; i < 3; i++) if (Math.abs(cr[i]) > Math.abs(cr[k])) k = i;
        const i = (k + 1) % 3;
        const j = (k + 2) % 3;
        const sol = solveLinear(
          [[n1[i], n1[j]], [n2[i], n2[j]]],
          [-S.D, -S.D2],
        );
        if (sol) {
          const pt = [0, 0, 0];
          pt[i] = sol[0];
          pt[j] = sol[1];
          inter = { pt, dir: cr };
          drawLine(pt, cr, p.element, '交线');
        }
      }
      card1.setTitle('平面与平面');
      card1.setLatex(`\\pi_1:\\ ${planeTex(S.A, S.B, S.C, S.D)}\\qquad \\pi_2:\\ ${planeTex(S.A2, S.B2, S.C2, S.D2)}`);
      card1.setNote(`n₁ = ${T(vTex(n1, 2))}，n₂ = ${T(vTex(n2, 2))}`);
      card2.setTitle('位置关系');
      card2.setLatex(`\\cos\\theta=\\frac{\\left|n_1\\cdot n_2\\right|}{|n_1||n_2|}=${fmt(cosT, 4)}`);
      card2.setNote(`${relation}，夹角 θ = ${fmt(angle, 3)}°`);
      card3.setTitle('交线');
      if (inter) {
        card3.setLatex(lineSymTex(inter.pt, inter.dir));
        card3.setNote(`交线方向 n₁×n₂ = ${T(vTex(inter.dir, 3))}，过点 ${T(vTex(inter.pt, 3))}`);
      } else {
        card3.setLatex(relation === '重合' ? '\\pi_1=\\pi_2' : '\\pi_1\\parallel\\pi_2');
        card3.setNote('两平面无交线');
      }
      ro.a.setLabel('位置关系');
      ro.a.setRich(relation);
      ro.b.setLabel('夹角');
      ro.b.setRich(`${fmt(angle, 3)}°`);
      ro.c.setLabel('交线方向');
      ro.c.setRich(inter ? T(vTex(inter.dir, 2)) : '—');
      ro.d.setLabel('交线过点');
      ro.d.setRich(inter ? T(vTex(inter.pt, 2)) : '—');
    } else if (S.rel === 'lp') {
      if (n1Len < EPS) throw new Error('平面法向量不能为零');
      const vLen = norm(S.v);
      if (vLen < EPS) throw new Error('直线方向向量不能为零');
      drawPlane(S.A, S.B, S.C, S.D, p.plane, 0.3, 'π');
      drawLine(S.m0, S.v, p.line, 'l');
      drawPoint(S.m0, p.point, T('M_0'));
      const nv = dot(n1, S.v);
      const s0 = dot(n1, S.m0) + S.D;
      const sinT = Math.min(1, Math.abs(nv) / (n1Len * vLen));
      const angle = deg(Math.asin(sinT));
      let relation;
      let inter = null;
      if (Math.abs(nv) < 1e-8 * n1Len * vLen) {
        relation = Math.abs(s0) < 1e-8 ? '直线在平面内' : '直线与平面平行';
      } else {
        relation = sinT > 1 - 1e-8 ? '直线垂直于平面' : '直线与平面相交';
        const t = -s0 / nv;
        inter = add(S.m0, mul(S.v, t));
        drawPoint(inter, p.element, `交点 ${T(vTex(inter, 2))}`);
      }
      card1.setTitle('直线与平面');
      card1.setLatex(`\\pi:\\ ${planeTex(S.A, S.B, S.C, S.D)}\\qquad l:\\ ${lineSymTex(S.m0, S.v)}`);
      card1.setNote(`n = ${T(vTex(n1, 2))}，s = ${T(vTex(S.v, 2))}`);
      card2.setTitle('位置关系');
      card2.setLatex(`\\sin\\theta=\\frac{\\left|n\\cdot s\\right|}{|n||s|}=${fmt(sinT, 4)}`);
      card2.setNote(`${relation}，夹角 θ = ${fmt(angle, 3)}°`);
      card3.setTitle('交点');
      if (inter) {
        card3.setLatex(`t=-\\frac{n\\cdot M_0+D}{n\\cdot s}=${fmt(-s0 / nv, 4)}`);
        card3.setNote(`交点 ${T(vTex(inter, 3))}`);
      } else {
        card3.setLatex(relation === '直线在平面内' ? 'l\\subset\\pi' : 'l\\parallel\\pi');
        card3.setNote('无交点');
      }
      ro.a.setLabel('位置关系');
      ro.a.setRich(relation);
      ro.b.setLabel('夹角');
      ro.b.setRich(`${fmt(angle, 3)}°`);
      ro.c.setLabel('交点');
      ro.c.setRich(inter ? T(vTex(inter, 2)) : '—');
      ro.d.setLabel('n·s');
      ro.d.setRich(fmt(nv, 4));
    } else {
      const v1 = S.v;
      const v2 = S.vb;
      const l1 = norm(v1);
      const l2 = norm(v2);
      if (l1 < EPS || l2 < EPS) throw new Error('方向向量不能为零');
      drawLine(S.m0, v1, p.line, 'l₁');
      drawLine(S.m0b, v2, p.line2, 'l₂');
      drawPoint(S.m0, p.point, T('M_1'));
      drawPoint(S.m0b, p.point, T('M_2'));
      const cr = cross(v1, v2);
      const crLen = norm(cr);
      const w = sub(S.m0b, S.m0);
      const cosT = Math.min(1, Math.abs(dot(v1, v2)) / (l1 * l2));
      const angle = deg(Math.acos(cosT));
      let relation;
      let dist;
      let closest = null;
      if (crLen < 1e-8 * l1 * l2) {
        const off = norm(cross(w, v1)) / l1;
        relation = off < 1e-8 ? '重合' : '平行';
        dist = off;
      } else {
        const t = dot(cross(w, v2), cr) / (crLen * crLen);
        const s = dot(cross(w, v1), cr) / (crLen * crLen);
        const A1 = add(S.m0, mul(v1, t));
        const A2 = add(S.m0b, mul(v2, s));
        const triple = dot(w, cr);
        if (Math.abs(triple) < 1e-8 * crLen * Math.max(1, norm(w))) {
          relation = cosT < 1e-8 ? '垂直相交' : '相交';
          dist = 0;
          closest = [A1, A2];
        } else {
          relation = '异面';
          dist = Math.abs(triple) / crLen;
          closest = [A1, A2];
          group.add(lineObject([A1, A2], { color: p.element, dashed: true, dashSize: 0.14, gapSize: 0.1 }));
          addLabel(mul(add(A1, A2), 0.5), `公垂线段 d = ${fmt(dist, 3)}`, 'tag accent');
        }
      }
      card1.setTitle('直线与直线');
      card1.setLatex(`l_1:\\ ${lineSymTex(S.m0, v1)}\\qquad l_2:\\ ${lineSymTex(S.m0b, v2)}`);
      card1.setNote(`s₁ = ${T(vTex(v1, 2))}，s₂ = ${T(vTex(v2, 2))}`);
      card2.setTitle('位置关系');
      card2.setLatex(`\\cos\\theta=\\frac{\\left|s_1\\cdot s_2\\right|}{|s_1||s_2|}=${fmt(cosT, 4)}`);
      card2.setNote(`${relation}，夹角 θ = ${fmt(angle, 3)}°`);
      card3.setTitle('距离');
      if (relation === '异面') {
        card3.setLatex(`d=\\frac{\\left|\\overrightarrow{M_1M_2}\\cdot(s_1\\times s_2)\\right|}{|s_1\\times s_2|}=${fmt(dist, 4)}`);
        card3.setNote(`公垂线段两端点：${T(vTex(closest[0], 3))}，${T(vTex(closest[1], 3))}`);
      } else if (relation === '平行' || relation === '重合') {
        card3.setLatex(`d=\\frac{\\left|\\overrightarrow{M_1M_2}\\times s_1\\right|}{|s_1|}=${fmt(dist, 4)}`);
        card3.setNote(relation === '重合' ? '两直线重合，距离为 0' : '两直线平行');
      } else {
        card3.setLatex(`d=0`);
        card3.setNote(`交点 ${T(vTex(closest[0], 3))}`);
        drawPoint(closest[0], p.element, '交点');
      }
      ro.a.setLabel('位置关系');
      ro.a.setRich(relation);
      ro.b.setLabel('夹角');
      ro.b.setRich(`${fmt(angle, 3)}°`);
      ro.c.setLabel('距离');
      ro.c.setRich(fmt(dist, 4));
      ro.d.setLabel('最近点');
      ro.d.setRich(closest ? T(vTex(closest[0], 2)) : '—');
    }
  }

  /* ------------------------------ 控件 ------------------------------ */
  const vecRow = (label, key, idx, min = -5, max = 5, step = 0.1) => {
    const s = new Slider({
      label: `${label}`, min, max, step, value: S[key][idx],
      format: (v) => fmt(v, 2),
      onChange: (v) => { S[key][idx] = v; safeBuild(); },
    });
    return s;
  };
  const scalarRow = (label, key, min = -5, max = 5, step = 0.1) => new Slider({
    label, min, max, step, value: S[key],
    format: (v) => fmt(v, 2),
    onChange: (v) => { S[key] = v; safeBuild(); },
  });

  const tabSeg = new Segmented({
    options: [
      { value: 'plane', label: '平面' },
      { value: 'line', label: '直线' },
      { value: 'rel', label: '位置关系' },
    ],
    value: S.tab,
    onChange: (v) => { S.tab = v; syncPanels(); safeBuild(); },
  });

  const pPlane = [
    scalarRow('A（x 的系数）', 'A'),
    scalarRow('B（y 的系数）', 'B'),
    scalarRow('C（z 的系数）', 'C'),
    scalarRow('D（常数项）', 'D'),
  ];
  const pPoint = [
    scalarRow('P 的 x 坐标', 'px'),
    scalarRow('P 的 y 坐标', 'py'),
    scalarRow('P 的 z 坐标', 'pz'),
  ];
  const pThree = [
    vecRow('P₁ x', 't1', 0), vecRow('P₁ y', 't1', 1), vecRow('P₁ z', 't1', 2),
    vecRow('P₂ x', 't2', 0), vecRow('P₂ y', 't2', 1), vecRow('P₂ z', 't2', 2),
    vecRow('P₃ x', 't3', 0), vecRow('P₃ y', 't3', 1), vecRow('P₃ z', 't3', 2),
  ];
  const pLine = [
    vecRow('M₀ x', 'm0', 0), vecRow('M₀ y', 'm0', 1), vecRow('M₀ z', 'm0', 2),
    vecRow('方向 s 的 x 分量', 'v', 0), vecRow('方向 s 的 y 分量', 'v', 1), vecRow('方向 s 的 z 分量', 'v', 2),
  ];
  const pLineRel = [
    vecRow('M₀ x', 'm0', 0), vecRow('M₀ y', 'm0', 1), vecRow('M₀ z', 'm0', 2),
    vecRow('方向 s 的 x 分量', 'v', 0), vecRow('方向 s 的 y 分量', 'v', 1), vecRow('方向 s 的 z 分量', 'v', 2),
  ];
  const pPlane2 = [
    scalarRow('A₂', 'A2'), scalarRow('B₂', 'B2'), scalarRow('C₂', 'C2'), scalarRow('D₂', 'D2'),
  ];
  const pLine2 = [
    vecRow('M₂ x', 'm0b', 0), vecRow('M₂ y', 'm0b', 1), vecRow('M₂ z', 'm0b', 2),
    vecRow('方向 s₂ 的 x 分量', 'vb', 0), vecRow('方向 s₂ 的 y 分量', 'vb', 1), vecRow('方向 s₂ 的 z 分量', 'vb', 2),
  ];

  const relSeg = new Segmented({
    options: [
      { value: 'pp', label: '平面 – 平面' },
      { value: 'lp', label: '直线 – 平面' },
      { value: 'll', label: '直线 – 直线' },
    ],
    value: S.rel,
    onChange: (v) => { S.rel = v; syncPanels(); safeBuild(); },
  });

  const secPlane = section('平面 π：Ax + By + Cz + D = 0', ...pPlane.map((s) => s.root),
    row(button('由三点生成', { onClick: fromThreePoints }), button('单位化', { onClick: normalizePlane })));
  const secPoint = section('平面外一点 P', ...pPoint.map((s) => s.root));
  const secThree = section('三点确定平面（辅助）', ...pThree.map((s) => s.root));
  const secLine = section('直线 l：过 M₀，方向 s', ...pLine.map((s) => s.root));
  const secRel = section('关系类型', relSeg.root);
  const secPlane2 = section('平面 π₂', ...pPlane2.map((s) => s.root));
  const secLineForRel = section('直线 l（与 π 配合）', ...pLineRel.map((s) => s.root));
  const secLine2 = section('直线 l₂', ...pLine2.map((s) => s.root));
  const secOpts = section('显示', row(
    h('label', { class: 'check' }, h('input', {
      type: 'checkbox', checked: S.showNormal,
      onChange: (e) => { S.showNormal = e.target.checked; S.showVectors = S.showNormal; safeBuild(); },
    }), h('span', {}, '法向量 / 方向向量')),
  ));

  function syncPanels() {
    const t = S.tab;
    secPlane.style.display = t === 'plane' ? '' : 'none';
    secPoint.style.display = t === 'plane' ? '' : 'none';
    secThree.style.display = t === 'plane' ? '' : 'none';
    secLine.style.display = t === 'line' ? '' : 'none';
    secRel.style.display = t === 'rel' ? '' : 'none';
    secPlane2.style.display = t === 'rel' && (S.rel === 'pp') ? '' : 'none';
    secLineForRel.style.display = t === 'rel' && S.rel === 'lp' ? '' : 'none';
    secLine2.style.display = t === 'rel' && S.rel === 'll' ? '' : 'none';
    secOpts.style.display = t === 'line' || t === 'plane' ? '' : 'none';
  }

  function fromThreePoints() {
    const [a, b, c] = [S.t1, S.t2, S.t3];
    const n = cross(sub(b, a), sub(c, a));
    const len = norm(n);
    if (len < 1e-9) {
      errEl.textContent = '三点共线，无法确定平面';
      errEl.style.display = '';
      return;
    }
    const D = -dot(n, a);
    const m = Math.max(Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2]), Math.abs(D));
    let A = n[0] / m, B = n[1] / m, C = n[2] / m, Dd = D / m;
    // 让第一个非零系数为正
    const first = [A, B, C].find((x) => Math.abs(x) > 1e-9) || 1;
    if (first < 0) { A = -A; B = -B; C = -C; Dd = -Dd; }
    S.A = A; S.B = B; S.C = C; S.D = Dd;
    pPlane.forEach((s, i) => s.set([A, B, C, Dd][i]));
    safeBuild();
  }

  function normalizePlane() {
    const len = norm([S.A, S.B, S.C]);
    if (len < EPS) return;
    const sign = S.D < 0 ? -1 : 1;
    const vals = [S.A / len * sign, S.B / len * sign, S.C / len * sign, S.D / len * sign];
    S.A = vals[0]; S.B = vals[1]; S.C = vals[2]; S.D = vals[3];
    pPlane.forEach((s, i) => s.set(vals[i]));
    safeBuild();
  }

  ctx.panel.append(
    section('实验内容', tabSeg.root),
    secPlane, secPoint, secThree, secLine,
    secRel, secPlane2, secLineForRel, secLine2, secOpts,
  );

  ctx.tools.append(
    button('', { iconName: 'zoomIn', title: '放大', onClick: () => zoomBy(0.82) }),
    button('', { iconName: 'zoomOut', title: '缩小', onClick: () => zoomBy(1.22) }),
    button('', { iconName: 'reset', title: '重置视角', onClick: () => lab.resetView() }),
  );
  function zoomBy(f) {
    const cam = lab.camera.position;
    const t = lab.controls.target;
    cam.sub(t).multiplyScalar(f).add(t);
    lab.controls.update();
    lab.invalidate();
  }

  setAxes();
  syncPanels();
  safeBuild();

  return {
    destroy() {
      lab.dispose();
    },
  };
}
