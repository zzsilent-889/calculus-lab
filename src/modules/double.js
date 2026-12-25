/* ==========================================================================
 * 模块二 · 二重积分实验
 * 积分区域绘制（矩形 / X 型 / Y 型 / 极坐标 / 手绘多边形）、积分次序交换、
 * 三维曲面与微元体积展示，两种次序的数值结果互相验证。
 * ========================================================================== */
import * as THREE from 'three';
import {
  Lab3D, lineObject, segmentsObject, disposeGroup,
} from '../core/lab3d.js';
import {
  tryCompile, numLatex, fmt, polarLatex,
} from '../core/math.js';
import {
  makeRegion, describeOrder, orderLatex, integrateOrder, partitionCells, regionPatches,
} from '../core/region.js';
import {
  h, section, row, button, Slider, Segmented, NumInput, ExprInput, Animator,
  formulaCard, readout,
} from '../core/ui.js';
import { niceStep } from '../core/plot2d.js';

const PRESETS = [
  {
    name: 'X 型 · 交换次序', kind: 'xtype', f: 'x + y', a: 0, b: 1, y1: 'x^2', y2: 'x',
    note: '经典交换次序例题',
  },
  {
    name: '需分段交换', kind: 'xtype', f: '1', a: 0, b: 1, y1: 'x^2', y2: '2 - x',
    note: '交换后分成两段',
  },
  {
    name: '抛物面体积', kind: 'rect', f: '4 - x^2 - y^2', a: 0, b: 2, c: 0, d: 2,
    note: '曲顶柱体体积',
  },
  {
    name: '圆域 · 极坐标', kind: 'polar', f: 'exp(x^2 + y^2)', alpha: 0, beta: 6.283185307179586, r1: '0', r2: '1',
    note: '∫∫e^{x²+y²}dσ = π(e-1)',
  },
  {
    name: '圆环 · 极坐标', kind: 'polar', f: '1', alpha: 0, beta: 6.283185307179586, r1: '1', r2: '2',
    note: '面积 3π',
  },
  {
    name: '三角形区域', kind: 'poly', f: 'x*y', pts: [[0, 0], [1, 0], [0, 1]],
    note: '手绘多边形',
  },
];

const KIND_LABEL = {
  rect: '矩形', xtype: 'X 型', ytype: 'Y 型', polar: '极坐标', poly: '手绘',
};

export function createDouble(ctx) {
  const S = {
    f: 'x + y',
    kind: 'xtype',
    a: 0, b: 1, y1: 'x^2', y2: 'x',
    c: 0, d: 1, x1: 'y', x2: 'sqrt(y)',
    alpha: 0, beta: 1.5707963267948966, r1: '0', r2: '1',
    pts: [[0, 0], [1, 0], [0, 1]],
    order: 'yx',
    n: 6, m: 6, u: 0.5, v: 0.5,
    showSurface: true, showPartition: true, showElement: true, showWalls: true,
    drawing: false,
  };

  const lab = new Lab3D(ctx.canvasHost, { camera: [3.6, -4.6, 3.4], target: [0.5, 0.5, 0.5] });
  const anim = new Animator();
  const staticGroup = new THREE.Group();
  const dynGroup = new THREE.Group();
  lab.dynGroup.add(staticGroup, dynGroup);
  let model = null;
  let staticKey = '';
  let myLabels = [];

  const errEl = h('div', { class: 'vp-error' });
  const cardA = formulaCard('先 y 后 x', '');
  const cardB = formulaCard('先 x 后 y', '');
  const cardE = formulaCard('微元', '');
  ctx.overlay.append(errEl, h('div', { class: 'vp-cards' }, cardA, cardB, cardE));

  /* ------------------------------ 俯视小图 ------------------------------ */
  const inset = h('canvas', { class: 'inset-canvas' });
  const insetHint = h('div', { class: 'inset-hint' });
  const insetBox = h('div', { class: 'inset' },
    h('div', { class: 'inset-title' }, '积分区域 D（俯视）'),
    inset,
    insetHint);
  ctx.viewport.appendChild(insetBox);
  const ictx = inset.getContext('2d');
  const IW = 200, IH = 150;
  const idpr = Math.min(window.devicePixelRatio || 1, 2);
  inset.width = IW * idpr;
  inset.height = IH * idpr;
  inset.style.width = `${IW}px`;
  inset.style.height = `${IH}px`;
  const iv = { x0: -0.2, x1: 1.2, y0: -0.2, y1: 1.2 };

  function insetFit(bb) {
    const w = Math.max(1e-6, bb.xmax - bb.xmin);
    const hgt = Math.max(1e-6, bb.ymax - bb.ymin);
    const pad = Math.max(w, hgt) * 0.16 + 0.05;
    let x0 = bb.xmin - pad, x1 = bb.xmax + pad, y0 = bb.ymin - pad, y1 = bb.ymax + pad;
    const ar = (IW - 16) / (IH - 16);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let sw = x1 - x0, sh = y1 - y0;
    if (sw / sh > ar) { sh = sw / ar; } else { sw = sh * ar; }
    iv.x0 = cx - sw / 2; iv.x1 = cx + sw / 2; iv.y0 = cy - sh / 2; iv.y1 = cy + sh / 2;
  }
  const isx = (x) => 8 + ((x - iv.x0) / (iv.x1 - iv.x0)) * (IW - 16);
  const isy = (y) => IH - 8 - ((y - iv.y0) / (iv.y1 - iv.y0)) * (IH - 16);
  const imx = (px) => iv.x0 + ((px - 8) / (IW - 16)) * (iv.x1 - iv.x0);
  const imy = (py) => iv.y0 + ((IH - 8 - py) / (IH - 16)) * (iv.y1 - iv.y0);

  function drawInset() {
    const p = lab.palette;
    ictx.setTransform(idpr, 0, 0, idpr, 0, 0);
    ictx.clearRect(0, 0, IW, IH);
    ictx.fillStyle = p.sceneBg;
    ictx.fillRect(0, 0, IW, IH);
    // 坐标轴
    ictx.strokeStyle = p.gridStrong;
    ictx.lineWidth = 1;
    ictx.beginPath();
    ictx.moveTo(isx(iv.x0), isy(0));
    ictx.lineTo(isx(iv.x1), isy(0));
    ictx.moveTo(isx(0), isy(iv.y0));
    ictx.lineTo(isx(0), isy(iv.y1));
    ictx.stroke();
    ictx.fillStyle = p.text3;
    ictx.font = '10px ui-monospace, Menlo, Consolas, monospace';
    ictx.textAlign = 'right';
    ictx.textBaseline = 'top';
    ictx.fillText('x', IW - 6, isy(0) + 2);
    ictx.textAlign = 'left';
    ictx.fillText('y', isx(0) + 3, 4);

    if (S.drawing) {
      // 绘制中的多边形
      const pts = S.pts;
      ictx.strokeStyle = p.accent;
      ictx.fillStyle = p.accent;
      ictx.lineWidth = 1.4;
      ictx.beginPath();
      pts.forEach((q, i) => { if (i === 0) ictx.moveTo(isx(q[0]), isy(q[1])); else ictx.lineTo(isx(q[0]), isy(q[1])); });
      ictx.stroke();
      pts.forEach((q) => {
        ictx.beginPath();
        ictx.arc(isx(q[0]), isy(q[1]), 3, 0, Math.PI * 2);
        ictx.fill();
      });
      insetHint.textContent = pts.length ? `已添加 ${pts.length} 个顶点，双击或点击“完成”闭合` : '在图中点击添加顶点';
      return;
    }
    insetHint.textContent = '';
    if (!model) return;
    const b = model.region.boundary;
    ictx.beginPath();
    b.forEach((q, i) => { if (i === 0) ictx.moveTo(isx(q[0]), isy(q[1])); else ictx.lineTo(isx(q[0]), isy(q[1])); });
    ictx.closePath();
    ictx.fillStyle = p.accentSoft;
    ictx.fill();
    // 单元
    ictx.strokeStyle = p.surfaceAlt;
    ictx.globalAlpha = 0.55;
    ictx.lineWidth = 0.8;
    for (const c of model.cells) {
      ictx.beginPath();
      c.corners.forEach((q, i) => { if (i === 0) ictx.moveTo(isx(q[0]), isy(q[1])); else ictx.lineTo(isx(q[0]), isy(q[1])); });
      ictx.closePath();
      ictx.stroke();
    }
    ictx.globalAlpha = 1;
    ictx.strokeStyle = p.accent;
    ictx.lineWidth = 1.4;
    ictx.beginPath();
    b.forEach((q, i) => { if (i === 0) ictx.moveTo(isx(q[0]), isy(q[1])); else ictx.lineTo(isx(q[0]), isy(q[1])); });
    ictx.closePath();
    ictx.stroke();
    // 微元
    const el = model.element;
    if (el) {
      ictx.beginPath();
      el.corners.forEach((q, i) => { if (i === 0) ictx.moveTo(isx(q[0]), isy(q[1])); else ictx.lineTo(isx(q[0]), isy(q[1])); });
      ictx.closePath();
      ictx.fillStyle = p.element;
      ictx.globalAlpha = 0.55;
      ictx.fill();
      ictx.globalAlpha = 1;
      ictx.beginPath();
      ictx.arc(isx(el.sample[0]), isy(el.sample[1]), 2.6, 0, Math.PI * 2);
      ictx.fillStyle = p.element;
      ictx.fill();
    }
  }

  inset.addEventListener('pointerdown', (e) => {
    if (!S.drawing) return;
    const r = inset.getBoundingClientRect();
    const x = imx(e.clientX - r.left);
    const y = imy(e.clientY - r.top);
    S.pts.push([parseFloat(x.toFixed(4)), parseFloat(y.toFixed(4))]);
    drawInset();
  });
  inset.addEventListener('dblclick', () => { if (S.drawing) finishDrawing(); });

  /* ------------------------------ 计算 ------------------------------ */
  function regionSpec() {
    switch (S.kind) {
      case 'rect': return { kind: 'rect', a: S.a, b: S.b, c: S.c, d: S.d };
      case 'xtype': return { kind: 'xtype', a: S.a, b: S.b, y1: S.y1, y2: S.y2 };
      case 'ytype': return { kind: 'ytype', c: S.c, d: S.d, x1: S.x1, x2: S.x2 };
      case 'polar': return { kind: 'polar', alpha: S.alpha, beta: S.beta, r1: S.r1, r2: S.r2 };
      case 'poly': return { kind: 'poly', pts: S.pts };
      default: throw new Error('未知的区域类型');
    }
  }

  function compute() {
    const fc = tryCompile(S.f, ['x', 'y']);
    if (!fc.ok) throw new Error(`被积函数有误：${fc.error}`);
    const region = makeRegion(regionSpec());
    const f = (x, y) => fc.fn({ x, y });
    const order = S.kind === 'polar' ? 'polar' : S.order;
    const desc = describeOrder(region, order);
    const value = integrateOrder(desc, f);

    // 被积函数在当前次序下的写法
    let integrandTex = fc.latex;
    if (order === 'polar') integrandTex = polarLatex(fc.ast);
    const latex = orderLatex(desc, integrandTex);

    let other = null;
    if (order !== 'polar') {
      const o2 = order === 'yx' ? 'xy' : 'yx';
      const d2 = describeOrder(region, o2);
      other = {
        order: o2,
        desc: d2,
        value: integrateOrder(d2, f),
        latex: orderLatex(d2, fc.latex),
        symbolic: d2.segments.every((s) => s.intervals.every((iv) => iv.L.symbolic && iv.R.symbolic)),
      };
    }

    const dir = order === 'yx' ? 'x' : order === 'xy' ? 'y' : 'theta';
    const { cells } = partitionCells(region, dir, S.n, S.m);
    let riemann = 0;
    let zmin = 0, zmax = 0;
    for (const c of cells) {
      const z = f(c.sample[0], c.sample[1]);
      if (Number.isFinite(z)) {
        riemann += z * c.area;
        zmin = Math.min(zmin, z);
        zmax = Math.max(zmax, z);
      }
    }
    // 曲面网格
    const patches = regionPatches(region, dir, 64, 40);
    for (const pt of patches) {
      for (const rowPts of pt.rows) {
        for (const [x, y] of rowPts) {
          const z = f(x, y);
          if (Number.isFinite(z)) { zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
        }
      }
    }
    // 微元
    const iu = Math.min(S.n - 1, Math.max(0, Math.floor(S.u * S.n)));
    const iv2 = Math.min(S.m - 1, Math.max(0, Math.floor(S.v * S.m)));
    let element = cells.find((c) => c.strip === iu && c.sub === iv2);
    if (!element && cells.length) element = cells[0];
    const elInfo = element ? {
      cell: element,
      corners: element.corners,
      sample: element.sample,
      area: element.area,
      z: f(element.sample[0], element.sample[1]),
    } : null;

    return {
      region, fc, f, order, desc, value, latex, other, dir, cells, riemann,
      zmin, zmax, patches, element: elInfo,
    };
  }

  /* ------------------------------ 三维构建 ------------------------------ */
  function clearMyLabels() {
    myLabels.forEach((l) => lab.labels.remove(l));
    myLabels = [];
  }

  function buildStatic() {
    const m = model;
    const p = lab.palette;
    disposeGroup(staticGroup);
    clearMyLabels();
    const bb = m.region.bbox;
    const w = Math.max(1e-6, bb.xmax - bb.xmin);
    const hgt = Math.max(1e-6, bb.ymax - bb.ymin);
    const pad = Math.max(w, hgt) * 0.22 + 0.15;
    const zs = Math.max(1e-6, m.zmax - m.zmin);
    const pz = zs * 0.18 + 0.1;
    const xr = [bb.xmin - pad, bb.xmax + pad];
    const yr = [bb.ymin - pad, bb.ymax + pad];
    const zr = [Math.min(0, m.zmin) - (m.zmin < 0 ? pz : 0), Math.max(0, m.zmax) + pz];
    const span = Math.max(xr[1] - xr[0], yr[1] - yr[0], zr[1] - zr[0]);
    lab.setAxes({
      x: xr, y: yr, z: zr, tick: niceStep(span, 6),
      gridZ: m.zmin < 0 ? zr[0] : 0,
    });
    // 底面区域
    const contour = m.region.boundary.map(([x, y]) => new THREE.Vector2(x, y));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    const pos = [];
    contour.forEach((c) => pos.push(c.x, c.y, 0));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(tris.flat());
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      color: p.region, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false,
    }));
    mesh.renderOrder = 1;
    staticGroup.add(mesh);
    staticGroup.add(lineObject(m.region.boundary.map(([x, y]) => [x, y, 0]), { color: p.region, closed: true }));
    // 曲面
    if (S.showSurface) {
      const sg = surfaceGeometry(m.patches, m.f);
      const sm = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({
        color: p.surface, transparent: true, opacity: 0.55, side: THREE.DoubleSide,
        roughness: 0.4, metalness: 0.05, depthWrite: false,
      }));
      sm.renderOrder = 4;
      staticGroup.add(sm);
      // 网格线
      const wire = [];
      for (const pt of m.patches) {
        const rows = pt.rows;
        const R = rows.length;
        const C = rows[0].length;
        const stepR = Math.max(1, Math.floor(R / 14));
        const stepC = Math.max(1, Math.floor(C / 10));
        for (let i = 0; i < R; i += stepR) {
          for (let j = 0; j < C - 1; j++) {
            const a = rows[i][j], b = rows[i][j + 1];
            const za = m.f(a[0], a[1]), zb = m.f(b[0], b[1]);
            if (Number.isFinite(za) && Number.isFinite(zb)) wire.push([a[0], a[1], za], [b[0], b[1], zb]);
          }
        }
        for (let j = 0; j < C; j += stepC) {
          for (let i = 0; i < R - 1; i++) {
            const a = rows[i][j], b = rows[i + 1][j];
            const za = m.f(a[0], a[1]), zb = m.f(b[0], b[1]);
            if (Number.isFinite(za) && Number.isFinite(zb)) wire.push([a[0], a[1], za], [b[0], b[1], zb]);
          }
        }
      }
      if (wire.length) staticGroup.add(segmentsObject(wire, { color: p.surface, opacity: 0.35 }));
    }
    // 侧面（曲顶柱体的“帘幕”）
    if (S.showWalls) {
      const b = m.region.boundary;
      const pos2 = [];
      for (let i = 0; i < b.length; i++) {
        const p1 = b[i];
        const p2 = b[(i + 1) % b.length];
        const z1 = m.f(p1[0], p1[1]);
        const z2 = m.f(p2[0], p2[1]);
        if (!Number.isFinite(z1) || !Number.isFinite(z2)) continue;
        pos2.push(p1[0], p1[1], 0, p2[0], p2[1], 0, p2[0], p2[1], z2);
        pos2.push(p1[0], p1[1], 0, p2[0], p2[1], z2, p1[0], p1[1], z1);
      }
      if (pos2.length) {
        const wg = new THREE.BufferGeometry();
        wg.setAttribute('position', new THREE.Float32BufferAttribute(pos2, 3));
        wg.computeVertexNormals();
        const wm = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({
          color: p.surfaceAlt, transparent: true, opacity: 0.16, side: THREE.DoubleSide,
          depthWrite: false, roughness: 0.6,
        }));
        wm.renderOrder = 2;
        staticGroup.add(wm);
      }
    }
    lab.invalidate();
  }

  function buildDynamic() {
    const m = model;
    const p = lab.palette;
    disposeGroup(dynGroup);
    clearMyLabels();
    // 分割单元（黎曼和）
    if (S.showPartition) {
      const g = prismsGeometry(m.cells, (c) => m.f(c.sample[0], c.sample[1]));
      const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: p.surfaceAlt, transparent: true, opacity: 0.22, side: THREE.DoubleSide,
        depthWrite: false, roughness: 0.55,
      }));
      mesh.renderOrder = 3;
      dynGroup.add(mesh);
      // 顶面轮廓
      const edges = [];
      for (const c of m.cells) {
        const z = m.f(c.sample[0], c.sample[1]);
        if (!Number.isFinite(z)) continue;
        for (let i = 0; i < 4; i++) {
          const a = c.corners[i];
          const b = c.corners[(i + 1) % 4];
          edges.push([a[0], a[1], z], [b[0], b[1], z]);
        }
      }
      if (edges.length) dynGroup.add(segmentsObject(edges, { color: p.surface, opacity: 0.35 }));
    }
    // 微元
    const el = m.element;
    if (S.showElement && el) {
      const g = prismsGeometry([el.cell], () => el.z);
      const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: p.element, transparent: true, opacity: 0.85, side: THREE.DoubleSide,
        roughness: 0.35, metalness: 0.05,
      }));
      mesh.renderOrder = 6;
      dynGroup.add(mesh);
      const z = Number.isFinite(el.z) ? el.z : 0;
      myLabels.push(lab.labels.add(
        [el.sample[0], el.sample[1], z],
        `(${fmt(el.sample[0], 2)}, ${fmt(el.sample[1], 2)}, ${fmt(z, 2)})`, 'tag accent',
      ));
      myLabels.push(lab.labels.add(
        [el.sample[0], el.sample[1], 0], `dσ = ${fmt(el.area, 4)}`, 'tag',
      ));
    }
    lab.invalidate();
  }

  function surfaceGeometry(patches, f) {
    const pos = [];
    const idx = [];
    for (const patch of patches) {
      const rows = patch.rows;
      const R = rows.length;
      const C = rows[0].length;
      const base = pos.length / 3;
      const ok = new Uint8Array(R * C);
      for (let i = 0; i < R; i++) {
        for (let j = 0; j < C; j++) {
          const [x, y] = rows[i][j];
          const z = f(x, y);
          if (Number.isFinite(z)) { ok[i * C + j] = 1; pos.push(x, y, z); } else pos.push(x, y, 0);
        }
      }
      for (let i = 0; i < R - 1; i++) {
        for (let j = 0; j < C - 1; j++) {
          const a = i * C + j, b = a + 1, c = a + C, d = c + 1;
          if (ok[a] && ok[b] && ok[c] && ok[d]) {
            idx.push(base + a, base + c, base + b, base + b, base + c, base + d);
          }
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function prismsGeometry(cells, heightFn) {
    const pos = [];
    for (const c of cells) {
      const z = heightFn(c);
      if (!Number.isFinite(z)) continue;
      const cs = c.corners;
      const b = cs.map(([x, y]) => [x, y, 0]);
      const t = cs.map(([x, y]) => [x, y, z]);
      const quads = [
        [b[0], b[1], t[1], t[0]], [b[1], b[2], t[2], t[1]],
        [b[2], b[3], t[3], t[2]], [b[3], b[0], t[0], t[3]],
        [t[0], t[1], t[2], t[3]],
      ];
      for (const q of quads) {
        pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }

  /* ------------------------------ 界面刷新 ------------------------------ */
  const ro = {
    value: readout('∬f dσ', '—'),
    other: readout('交换次序', '—'),
    area: readout('区域面积', '—'),
    riemann: readout('黎曼和', '—'),
    err: readout('相对误差', '—'),
  };
  ctx.status.append(ro.value, ro.other, ro.area, ro.riemann, ro.err);

  function refreshUI() {
    const m = model;
    if (!m) return;
    const nameOf = (o) => (o === 'yx' ? '先 y 后 x' : o === 'xy' ? '先 x 后 y' : '先 r 后 θ');
    const setCard = (card, title, latex, value, note) => {
      card.querySelector('.fc-title').textContent = title;
      card.setLatex(latex);
      card.setNote(note);
    };
    const cur = m.order;
    const other = m.other;
    const noteFor = (d) => {
      if (!d.segments.every((s) => s.intervals.every((iv) => iv.L.symbolic && iv.R.symbolic))) {
        return '边界曲线无法符号反解，积分限以数值函数 φ(y) 表示';
      }
      return d.segments.length > 1 ? `需分成 ${d.segments.length} 段` : '';
    };
    setCard(cardA, `${nameOf(cur)}（当前）`, m.latex, '', `= ${fmt(m.value, 6)}${noteFor(m.desc) ? `　${noteFor(m.desc)}` : ''}`);
    if (other) {
      const same = Math.abs(other.value - m.value) <= 1e-6 * Math.max(1, Math.abs(m.value));
      setCard(cardB, `${nameOf(other.order)}（交换次序）`, other.latex, '',
        `= ${fmt(other.value, 6)}　${same ? '两种次序结果一致 ✓' : '两种次序结果不一致 ✗'}${noteFor(other.desc) ? `　${noteFor(other.desc)}` : ''}`);
      ro.other.setValue(`${fmt(other.value, 6)}${same ? ' ✓' : ' ✗'}`);
    } else {
      setCard(cardB, '极坐标', '\\iint_D f(x,y)\\,\\mathrm{d}\\sigma=\\iint_{D^*}f(r\\cos\\theta,r\\sin\\theta)\\,r\\,\\mathrm{d}r\\,\\mathrm{d}\\theta', '', '极坐标区域按 先 r 后 θ 积分');
      ro.other.setValue('—');
    }
    const el = m.element;
    if (el) {
      const polar = m.order === 'polar';
      cardE.setLatex(polar
        ? '\\mathrm{d}\\sigma=r\\,\\mathrm{d}r\\,\\mathrm{d}\\theta'
        : '\\mathrm{d}\\sigma=\\mathrm{d}x\\,\\mathrm{d}y');
      cardE.setNote(`dσ = ${fmt(el.area, 5)}，f = ${fmt(el.z, 4)}，dV = f·dσ = ${fmt(el.z * el.area, 5)}`);
    }
    ro.value.setValue(fmt(m.value, 6));
    ro.area.setValue(fmt(m.region.area, 6));
    ro.riemann.setValue(`${fmt(m.riemann, 6)}（${S.n}×${S.m}）`);
    const rel = m.value !== 0 ? Math.abs((m.riemann - m.value) / m.value) * 100 : 0;
    ro.err.setValue(`${fmt(rel, 3)}%`);
  }

  function refresh() {
    if (S.drawing) { drawInset(); return; }
    try {
      model = compute();
      errEl.textContent = '';
      errEl.style.display = 'none';
    } catch (err) {
      errEl.textContent = err.message || String(err);
      errEl.style.display = '';
      return;
    }
    insetFit(model.region.bbox);
    const key = [S.f, S.kind, S.a, S.b, S.y1, S.y2, S.c, S.d, S.x1, S.x2, S.alpha, S.beta, S.r1, S.r2,
      JSON.stringify(S.pts), S.order, S.showSurface, S.showWalls].join('|');
    if (key !== staticKey) {
      staticKey = key;
      buildStatic();
    }
    buildDynamic();
    refreshUI();
    drawInset();
  }

  /* ------------------------------ 控件 ------------------------------ */
  const fInput = new ExprInput({
    label: '被积函数 f(x, y)', value: S.f, vars: ['x', 'y'],
    onChange: (st) => { S.f = st.src; if (st.ok) refresh(); },
  });
  const mkNum = (label, key, step = 0.1) => new NumInput({
    label, value: S[key], step, onChange: (v) => { S[key] = v; refresh(); },
  });
  const mkExpr = (label, key, vars) => new ExprInput({
    label, value: S[key], vars, onChange: (st) => { S[key] = st.src; if (st.ok) refresh(); },
  });

  const nA = mkNum('a', 'a');
  const nB = mkNum('b', 'b');
  const nC = mkNum('c', 'c');
  const nD = mkNum('d', 'd');
  const eY1 = mkExpr('y₁(x)', 'y1', ['x']);
  const eY2 = mkExpr('y₂(x)', 'y2', ['x']);
  const eX1 = mkExpr('x₁(y)', 'x1', ['y']);
  const eX2 = mkExpr('x₂(y)', 'x2', ['y']);
  const nAlpha = mkNum('α', 'alpha', 0.1);
  const nBeta = mkNum('β', 'beta', 0.1);
  const eR1 = mkExpr('r₁(θ)', 'r1', ['theta']);
  const eR2 = mkExpr('r₂(θ)', 'r2', ['theta']);

  const regionRows = {
    rect: h('div', { class: 'stack' }, row(nA.root, nB.root), row(nC.root, nD.root),
      h('div', { class: 'hint' }, '区域：a ≤ x ≤ b，c ≤ y ≤ d')),
    xtype: h('div', { class: 'stack' }, row(nA.root, nB.root), eY1.root, eY2.root,
      h('div', { class: 'hint' }, '区域：a ≤ x ≤ b，y₁(x) ≤ y ≤ y₂(x)')),
    ytype: h('div', { class: 'stack' }, row(nC.root, nD.root), eX1.root, eX2.root,
      h('div', { class: 'hint' }, '区域：c ≤ y ≤ d，x₁(y) ≤ x ≤ x₂(y)')),
    polar: h('div', { class: 'stack' }, row(nAlpha.root, nBeta.root), eR1.root, eR2.root,
      h('div', { class: 'hint' }, '区域：α ≤ θ ≤ β，r₁(θ) ≤ r ≤ r₂(θ)')),
    poly: h('div', { class: 'stack' },
      h('div', { class: 'hint' }, '在左下角俯视图中点击添加顶点，自动生成两种次序的累次积分'),
      row(
        button('开始绘制', { variant: 'primary', onClick: startDrawing }),
        button('完成', { onClick: finishDrawing }),
        button('撤销', { onClick: undoPoint }),
        button('清空', { onClick: clearPoints }),
      )),
  };

  const kindSeg = new Segmented({
    options: Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label })),
    value: S.kind,
    onChange: (v) => {
      S.drawing = false;
      S.kind = v;
      if (v === 'poly' && S.pts.length < 3) startDrawing();
      syncKindUI();
      refresh();
      resetView();
    },
  });
  const orderSeg = new Segmented({
    options: [
      { value: 'yx', label: '先 y 后 x' },
      { value: 'xy', label: '先 x 后 y' },
    ],
    value: S.order,
    onChange: (v) => { S.order = v; refresh(); },
  });

  function syncKindUI() {
    Object.entries(regionRows).forEach(([k, el]) => { el.style.display = k === S.kind ? '' : 'none'; });
    orderSeg.root.classList.toggle('disabled', S.kind === 'polar');
    orderSeg.btns.forEach((b) => { b.disabled = S.kind === 'polar'; });
    insetBox.classList.toggle('drawing', S.drawing);
  }

  function startDrawing() {
    S.kind = 'poly';
    S.drawing = true;
    S.pts = [];
    kindSeg.set('poly');
    syncKindUI();
    // 固定俯视图范围
    iv.x0 = -0.5; iv.x1 = 2.5; iv.y0 = -0.5; iv.y1 = 2.0;
    drawInset();
  }
  function finishDrawing() {
    if (!S.drawing) return;
    if (S.pts.length < 3) {
      errEl.textContent = '至少需要 3 个顶点才能围成区域';
      errEl.style.display = '';
      return;
    }
    S.drawing = false;
    syncKindUI();
    staticKey = '';
    refresh();
    resetView();
  }
  function undoPoint() {
    if (S.drawing && S.pts.length) { S.pts.pop(); drawInset(); }
  }
  function clearPoints() {
    S.pts = [];
    if (S.kind === 'poly') { S.drawing = true; syncKindUI(); }
    drawInset();
  }

  const nSlider = new Slider({
    label: '条带数 n', min: 1, max: 16, step: 1, value: S.n,
    format: (v) => String(Math.round(v)),
    onChange: (v) => { S.n = Math.round(v); refresh(); },
  });
  const mSlider = new Slider({
    label: '每条带单元数 m', min: 1, max: 16, step: 1, value: S.m,
    format: (v) => String(Math.round(v)),
    onChange: (v) => { S.m = Math.round(v); refresh(); },
  });
  const uSlider = new Slider({
    label: '微元位置（条带方向）', min: 0, max: 0.999, step: 0.001, value: S.u,
    format: (v) => {
      if (!model) return '';
      const bb = model.region.bbox;
      if (model.dir === 'x') return `x ≈ ${fmt(bb.xmin + v * (bb.xmax - bb.xmin), 3)}`;
      if (model.dir === 'y') return `y ≈ ${fmt(bb.ymin + v * (bb.ymax - bb.ymin), 3)}`;
      return `θ ≈ ${fmt(model.region.alpha + v * (model.region.beta - model.region.alpha), 3)}`;
    },
    onChange: (v) => { S.u = v; refresh(); },
  });
  const vSlider = new Slider({
    label: '微元位置（条带内）', min: 0, max: 0.999, step: 0.001, value: S.v,
    format: (v) => `${Math.round(v * 100)}%`,
    onChange: (v) => { S.v = v; refresh(); },
  });

  const toggle = (label, key) => h('label', { class: 'check' },
    h('input', {
      type: 'checkbox', checked: S[key],
      onChange: (e) => { S[key] = e.target.checked; refresh(); },
    }),
    h('span', {}, label));

  const playPartition = button('播放分割', {
    iconName: 'play', variant: 'primary',
    onClick: () => {
      if (anim.playing) { anim.stop(); return; }
      anim.play({
        duration: 7000, ease: false,
        onUpdate: (t) => {
          S.n = Math.max(1, Math.round(1 + t * 15));
          S.m = S.n;
          nSlider.set(S.n);
          mSlider.set(S.m);
          refresh();
        },
      });
    },
  });
  const playElement = button('微元扫过', {
    iconName: 'play',
    onClick: () => {
      if (anim.playing) { anim.stop(); return; }
      anim.play({
        duration: 6000, ease: false,
        onUpdate: (t) => {
          S.u = t * 0.999;
          S.v = (t * 2) % 1 * 0.999;
          uSlider.set(S.u);
          vSlider.set(S.v);
          refresh();
        },
      });
    },
  });

  const presetBar = h('div', { class: 'chips' }, PRESETS.map((p) => h('button', {
    type: 'button', class: 'chip', title: p.note,
    onClick: () => {
      anim.stop();
      S.drawing = false;
      const { name, note, ...vals } = p;
      Object.assign(S, vals);
      if (vals.pts) S.pts = vals.pts.map((q) => [...q]);
      fInput.set(S.f);
      nA.set(S.a); nB.set(S.b); nC.set(S.c); nD.set(S.d);
      eY1.set(S.y1); eY2.set(S.y2); eX1.set(S.x1); eX2.set(S.x2);
      nAlpha.set(S.alpha); nBeta.set(S.beta); eR1.set(S.r1); eR2.set(S.r2);
      kindSeg.set(S.kind);
      orderSeg.set(S.order);
      syncKindUI();
      staticKey = '';
      refresh();
      resetView();
    },
  }, p.name)));

  ctx.panel.append(
    section('典型例题', presetBar),
    section('被积函数与区域',
      fInput.root,
      kindSeg.root,
      regionRows.rect, regionRows.xtype, regionRows.ytype, regionRows.polar, regionRows.poly,
      h('div', { class: 'ctl' },
        h('div', { class: 'ctl-head' }, h('span', { class: 'ctl-label' }, '积分次序')),
        orderSeg.root)),
    section('分割与微元',
      row(playPartition, playElement),
      nSlider.root, mSlider.root, uSlider.root, vSlider.root,
      row(toggle('曲面', 'showSurface'), toggle('侧面', 'showWalls'), toggle('分割', 'showPartition'), toggle('微元', 'showElement'))),
  );

  ctx.tools.append(
    button('', { iconName: 'zoomIn', title: '放大', onClick: () => zoomBy(0.82) }),
    button('', { iconName: 'zoomOut', title: '缩小', onClick: () => zoomBy(1.22) }),
    button('', { iconName: 'reset', title: '重置视角', onClick: resetView }),
  );

  function zoomBy(f) {
    const cam = lab.camera.position;
    const t = lab.controls.target;
    cam.sub(t).multiplyScalar(f).add(t);
    lab.controls.update();
    lab.invalidate();
  }
  function resetView() {
    if (!model) return;
    const c = lab.axesCfg;
    if (!c) return;
    const cx = (c.x[0] + c.x[1]) / 2;
    const cy = (c.y[0] + c.y[1]) / 2;
    const cz = (c.z[0] + c.z[1]) / 2;
    const radius = 0.5 * Math.hypot(c.x[1] - c.x[0], c.y[1] - c.y[0], c.z[1] - c.z[0]);
    const fov = (lab.camera.fov * Math.PI) / 180;
    const dist = (radius / Math.sin(fov / 2)) * 0.95;
    const dir = new THREE.Vector3(0.55, -0.72, 0.48).normalize();
    lab.resetView([cx + dir.x * dist, cy + dir.y * dist, cz + dir.z * dist], [cx, cy, cz]);
  }

  syncKindUI();
  refresh();
  resetView();

  return {
    destroy() {
      anim.stop();
      insetBox.remove();
      lab.dispose();
    },
  };
}
