/* ==========================================================================
 * Three.js 场景封装（Z 轴向上，与数学坐标系一致）+ 常用几何构造
 * ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getPalette, onThemeChange } from './theme.js';
import { h } from './ui.js';

const UP_Y = new THREE.Vector3(0, 1, 0);

/* ------------------------------ 几何构造 ------------------------------ */

/**
 * 把 (轴向, 径向) 剖面绕坐标轴旋转成曲面。
 * profile: [[a, r], ...]，a 为轴向坐标，r 为带符号的径向坐标。
 * axis: 'x' | 'y'
 */
export function revolveGeometry(profile, { axis = 'x', thetaStart = 0, thetaEnd = Math.PI * 2, segments = 64, closed = false } = {}) {
  const pts = closed ? [...profile, profile[0]] : profile;
  const pos = [];
  const idx = [];
  let base = 0;
  const map = (a, r, th) => (axis === 'x'
    ? [a, r * Math.cos(th), r * Math.sin(th)]
    : [r * Math.cos(th), a, r * Math.sin(th)]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [a0, r0] = pts[i];
    const [a1, r1] = pts[i + 1];
    if (a0 === a1 && r0 === r1) continue;
    for (let j = 0; j <= segments; j++) {
      const th = thetaStart + ((thetaEnd - thetaStart) * j) / segments;
      pos.push(...map(a0, r0, th), ...map(a1, r1, th));
    }
    for (let j = 0; j < segments; j++) {
      const p = base + j * 2;
      idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
    }
    base += (segments + 1) * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 1px 折线 */
export function lineObject(points, { color = 0x000000, closed = false, opacity = 1, dashed = false, dashSize = 0.12, gapSize = 0.08 } = {}) {
  const pts = closed ? [...points, points[0]] : points;
  const arr = new Float32Array(pts.length * 3);
  pts.forEach((p, i) => arr.set(p, i * 3));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const transparent = opacity < 1;
  const m = dashed
    ? new THREE.LineDashedMaterial({ color, dashSize, gapSize, transparent, opacity })
    : new THREE.LineBasicMaterial({ color, transparent, opacity });
  const line = new THREE.Line(g, m);
  if (dashed) line.computeLineDistances();
  return line;
}

/** 多条线段（同一材质） */
export function segmentsObject(pairs, { color = 0x000000, opacity = 1 } = {}) {
  const arr = new Float32Array(pairs.length * 3);
  pairs.forEach((p, i) => arr.set(p, i * 3));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const m = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.LineSegments(g, m);
}

/** 有厚度的折线（圆柱拼接） */
export function tubeObject(points, radius, color, { closed = false, opacity = 1, radialSegments = 6 } = {}) {
  const pts = closed ? [...points, points[0]] : points;
  const geos = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]);
    const b = new THREE.Vector3(...pts[i + 1]);
    const d = b.clone().sub(a);
    const len = d.length();
    if (len < 1e-9) continue;
    const g = new THREE.CylinderGeometry(radius, radius, len, radialSegments, 1, false);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP_Y, d.normalize()));
    const mid = a.add(b).multiplyScalar(0.5);
    g.translate(mid.x, mid.y, mid.z);
    geos.push(g);
  }
  if (!geos.length) return new THREE.Group();
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  const m = new THREE.MeshStandardMaterial({
    color, roughness: 0.45, metalness: 0.05, transparent: opacity < 1, opacity,
  });
  return new THREE.Mesh(merged, m);
}

/** 箭头（圆柱 + 圆锥） */
export function arrowObject(from, to, { color = 0x000000, radius = 0.03, headLength = 0.28, headRadius = 0.1, opacity = 1 } = {}) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const d = b.clone().sub(a);
  const len = d.length();
  const group = new THREE.Group();
  if (len < 1e-9) return group;
  const dir = d.clone().normalize();
  const hl = Math.min(headLength, len * 0.55);
  const bodyLen = len - hl;
  const q = new THREE.Quaternion().setFromUnitVectors(UP_Y, dir);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.05, transparent: opacity < 1, opacity });
  if (bodyLen > 1e-9) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, bodyLen, 14), mat);
    body.quaternion.copy(q);
    body.position.copy(a).addScaledVector(dir, bodyLen / 2);
    group.add(body);
  }
  const head = new THREE.Mesh(new THREE.ConeGeometry(headRadius, hl, 18), mat);
  head.quaternion.copy(q);
  head.position.copy(a).addScaledVector(dir, bodyLen + hl / 2);
  group.add(head);
  return group;
}

/** 小球 */
export function sphereObject(p, radius, color, { opacity = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05, transparent: opacity < 1, opacity });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), m);
  mesh.position.set(p[0], p[1], p[2]);
  return mesh;
}

/**
 * 平面 Ax+By+Cz+D=0 与立方体 [-L,L]³ 的截面多边形。
 * 返回 { geometry, polygon } 或 null。
 */
export function planePatch(A, B, C, D, L = 5) {
  const nn = Math.hypot(A, B, C);
  if (nn < 1e-12) return null;
  const corners = [];
  for (const sx of [-L, L]) for (const sy of [-L, L]) for (const sz of [-L, L]) corners.push([sx, sy, sz]);
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const f = (p) => A * p[0] + B * p[1] + C * p[2] + D;
  const raw = [];
  for (const [i, j] of edges) {
    const p = corners[i];
    const q = corners[j];
    const fp = f(p);
    const fq = f(q);
    if (Math.abs(fp) < 1e-12) { raw.push(p); continue; }
    if (Math.abs(fq) < 1e-12) continue;
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
      const t = fp / (fp - fq);
      raw.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), p[2] + t * (q[2] - p[2])]);
    }
  }
  const pts = [];
  for (const p of raw) {
    if (!pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-7)) pts.push(p);
  }
  if (pts.length < 3) return null;
  const c = [0, 0, 0];
  pts.forEach((p) => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; c[2] += p[2] / pts.length; });
  const nrm = new THREE.Vector3(A, B, C).normalize();
  const u = new THREE.Vector3(1, 0, 0);
  if (Math.abs(nrm.x) > 0.9) u.set(0, 1, 0);
  u.addScaledVector(nrm, -u.dot(nrm)).normalize();
  const v = new THREE.Vector3().crossVectors(nrm, u);
  const ang = (p) => {
    const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    return Math.atan2(d[0] * v.x + d[1] * v.y + d[2] * v.z, d[0] * u.x + d[1] * u.y + d[2] * u.z);
  };
  pts.sort((p, q) => ang(p) - ang(q));
  const pos = [];
  for (let i = 1; i < pts.length - 1; i++) {
    pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return { geometry: g, polygon: pts };
}

export function disposeGroup(group) {
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
  group.clear();
}

/* ------------------------------ HTML 标签层 ------------------------------ */
class LabelLayer {
  constructor(container) {
    this.el = h('div', { class: 'labels3d' });
    container.appendChild(this.el);
    this.items = [];
    this._v = new THREE.Vector3();
  }

  add(pos, html, cls = '') {
    const el = h('div', { class: `lbl3d ${cls}`, html });
    this.el.appendChild(el);
    const it = { pos: new THREE.Vector3(pos[0], pos[1], pos[2]), el, visible: true };
    this.items.push(it);
    this._place(it);
    return it;
  }

  /** 追加一个由 KaTeX 渲染的公式标签 */
  addTex(pos, latex, cls = '') {
    const it = this.add(pos, '', cls);
    const k = window.katex;
    if (k) {
      try {
        k.render(latex, it.el, { displayMode: false, throwOnError: false, strict: false, trust: false });
      } catch (err) {
        it.el.textContent = latex;
      }
    } else {
      it.el.textContent = latex;
    }
    return it;
  }

  remove(it) {
    const i = this.items.indexOf(it);
    if (i >= 0) this.items.splice(i, 1);
    it.el.remove();
  }

  clear() {
    this.items.forEach((i) => i.el.remove());
    this.items = [];
  }

  /** 把单个标签投影到屏幕（无相机信息时跳过，等下一次渲染） */
  _place(it) {
    if (!this._cam) return;
    const w = this._w;
    const hgt = this._h;
    if (!it.visible) { it.el.style.display = 'none'; return; }
    const v = this._v.copy(it.pos).project(this._cam);
    if (v.z > 1 || v.z < -1 || !Number.isFinite(v.x) || !Number.isFinite(v.y)) {
      it.el.style.display = 'none';
      return;
    }
    const x = (v.x * 0.5 + 0.5) * w;
    const y = (-v.y * 0.5 + 0.5) * hgt;
    it.el.style.display = '';
    it.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  update(camera, w, hgt) {
    this._cam = camera;
    this._w = w;
    this._h = hgt;
    for (const it of this.items) this._place(it);
  }
}

/* ------------------------------ 场景 ------------------------------ */
export class Lab3D {
  /**
   * @param {HTMLElement} container
   * @param {{camera?:number[], target?:number[], fov?:number}} [opts]
   */
  constructor(container, opts = {}) {
    this.container = container;
    const w = container.clientWidth || 800;
    const hgt = container.clientHeight || 600;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(opts.fov || 36, w / hgt, 0.01, 600);
    this.camera.up.set(0, 0, 1);
    this.defaultCam = opts.camera || [4.2, -5.4, 3.6];
    this.defaultTarget = opts.target || [0, 0, 0];
    this.camera.position.set(...this.defaultCam);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, hgt);
    this.renderer.domElement.classList.add('gl-canvas');
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.target.set(...this.defaultTarget);
    this.controls.minDistance = 0.3;
    this.controls.maxDistance = 400;

    this.helperGroup = new THREE.Group();
    this.dynGroup = new THREE.Group();
    this.scene.add(this.helperGroup, this.dynGroup);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9aa3b5, 1.15);
    this.hemi.position.set(0, 0, 1);
    this.dir = new THREE.DirectionalLight(0xffffff, 1.1);
    this.dir.position.set(3, -4, 6);
    this.ambient = new THREE.AmbientLight(0xffffff, 0.45);
    this.scene.add(this.hemi, this.dir, this.ambient);

    this.labels = new LabelLayer(container);
    this.axisLabels = [];
    this.frameCbs = [];
    this.needsRender = true;
    this._w = 0;
    this._h = 0;
    this.axesCfg = null;

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(container);
    // 页面在后台标签页加载或窗口尺寸变化后，切回前台时强制重绘一次
    this._onVis = () => { if (!document.hidden) { this.resize(); this.invalidate(); } };
    document.addEventListener('visibilitychange', this._onVis);
    this._offTheme = onThemeChange(() => this.applyTheme());
    this.applyTheme();

    this._animate = this._animate.bind(this);
    this._raf = requestAnimationFrame(this._animate);
  }

  get palette() { return getPalette(); }

  applyTheme() {
    const p = getPalette();
    this.scene.background = new THREE.Color(p.sceneBg);
    this.hemi.color.set(p.name === 'dark' ? 0xdfe6ff : 0xffffff);
    this.hemi.groundColor.set(p.name === 'dark' ? 0x39414f : 0x9aa3b5);
    this.hemi.intensity = p.name === 'dark' ? 1.0 : 1.15;
    this.dir.intensity = p.name === 'dark' ? 0.95 : 1.1;
    this.ambient.intensity = p.name === 'dark' ? 0.5 : 0.45;
    if (this.axesCfg) this.setAxes(this.axesCfg);
    this.invalidate();
  }

  invalidate() {
    this.needsRender = true;
  }

  resize() {
    const w = this.container.clientWidth;
    const hgt = this.container.clientHeight;
    if (!w || !hgt) return;
    this._w = w;
    this._h = hgt;
    this.camera.aspect = w / hgt;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, hgt);
    this.invalidate();
  }

  onFrame(cb) {
    this.frameCbs.push(cb);
  }

  resetView(cam, target) {
    this.camera.position.set(...(cam || this.defaultCam));
    this.controls.target.set(...(target || this.defaultTarget));
    this.controls.update();
    this.invalidate();
  }

  clearDyn() {
    disposeGroup(this.dynGroup);
  }

  clearHelpers() {
    disposeGroup(this.helperGroup);
  }

  /**
   * 绘制坐标轴、网格与刻度标签。
   * @param {{x:number[], y:number[], z:number[], tick?:number, gridZ?:number, showZ?:boolean,
   *          xLabel?:string, yLabel?:string, zLabel?:string, labels?:boolean}} cfg
   */
  setAxes(cfg) {
    this.axesCfg = cfg;
    const p = getPalette();
    this.clearHelpers();
    this.axisLabels.forEach((l) => this.labels.remove(l));
    this.axisLabels = [];
    const { x, y, z } = cfg;
    const tick = cfg.tick || 1;
    const clamp0 = (r) => Math.min(r[1], Math.max(r[0], 0));
    const ox = clamp0(x), oy = clamp0(y), oz = clamp0(z);
    const gridZ = cfg.gridZ ?? z[0];
    const showZ = cfg.showZ !== false;
    const span = Math.max(x[1] - x[0], y[1] - y[0], z[1] - z[0]);
    const r = span * 0.0022;
    const head = span * 0.028;

    // 网格
    const gridPairs = [];
    const firstX = Math.ceil(x[0] / tick) * tick;
    for (let v = firstX; v <= x[1] + 1e-9; v += tick) gridPairs.push([v, y[0], gridZ], [v, y[1], gridZ]);
    const firstY = Math.ceil(y[0] / tick) * tick;
    for (let v = firstY; v <= y[1] + 1e-9; v += tick) gridPairs.push([x[0], v, gridZ], [x[1], v, gridZ]);
    if (gridPairs.length) {
      this.helperGroup.add(segmentsObject(gridPairs, { color: p.grid }));
    }

    // 坐标轴
    this.helperGroup.add(arrowObject([x[0], oy, oz], [x[1], oy, oz], { color: p.axis, radius: r, headLength: head, headRadius: head * 0.32 }));
    this.helperGroup.add(arrowObject([ox, y[0], oz], [ox, y[1], oz], { color: p.axis, radius: r, headLength: head, headRadius: head * 0.32 }));
    if (showZ) {
      this.helperGroup.add(arrowObject([ox, oy, z[0]], [ox, oy, z[1]], { color: p.axis, radius: r, headLength: head, headRadius: head * 0.32 }));
    }

    // 刻度
    const tickPairs = [];
    const tl = span * 0.012;
    for (let v = firstX; v <= x[1] + 1e-9; v += tick) tickPairs.push([v, oy, oz], [v, oy - tl, oz]);
    for (let v = firstY; v <= y[1] + 1e-9; v += tick) tickPairs.push([ox, v, oz], [ox - tl, v, oz]);
    if (showZ) {
      const firstZ = Math.ceil(z[0] / tick) * tick;
      for (let v = firstZ; v <= z[1] + 1e-9; v += tick) tickPairs.push([ox, oy, v], [ox - tl, oy, v]);
    }
    if (tickPairs.length) this.helperGroup.add(segmentsObject(tickPairs, { color: p.axis, opacity: 0.55 }));

    // 标签
    if (cfg.labels !== false) {
      const off = span * 0.035;
      const add = (pos, html, cls) => {
        this.axisLabels.push(this.labels.add(pos, html, cls));
      };
      add([x[1] + off, oy, oz], cfg.xLabel || 'x', 'axis');
      add([ox, y[1] + off, oz], cfg.yLabel || 'y', 'axis');
      if (showZ) add([ox, oy, z[1] + off], cfg.zLabel || 'z', 'axis');
      const maxLabels = 9;
      const labelEvery = (r0, r1) => {
        const n = Math.floor((r1 - r0) / tick);
        const k = Math.max(1, Math.ceil(n / maxLabels));
        return k * tick;
      };
      const ex = labelEvery(x[0], x[1]);
      for (let v = Math.ceil(x[0] / ex) * ex; v <= x[1] + 1e-9; v += ex) {
        if (Math.abs(v) < 1e-9) continue;
        add([v, oy - off * 0.8, oz], String(parseFloat(v.toFixed(4))), 'tick');
      }
      const ey = labelEvery(y[0], y[1]);
      for (let v = Math.ceil(y[0] / ey) * ey; v <= y[1] + 1e-9; v += ey) {
        if (Math.abs(v) < 1e-9) continue;
        add([ox - off * 0.8, v, oz], String(parseFloat(v.toFixed(4))), 'tick');
      }
      if (showZ) {
        const ez = labelEvery(z[0], z[1]);
        for (let v = Math.ceil(z[0] / ez) * ez; v <= z[1] + 1e-9; v += ez) {
          if (Math.abs(v) < 1e-9) continue;
          add([ox - off * 0.8, oy, v], String(parseFloat(v.toFixed(4))), 'tick');
        }
      }
    }
    this.invalidate();
  }

  _animate() {
    this._raf = requestAnimationFrame(this._animate);
    // 尺寸自检：ResizeObserver 在某些场景（后台标签页、0 尺寸容器）不触发
    const w = this.container.clientWidth;
    const hgt = this.container.clientHeight;
    if (w && hgt && (w !== this._w || hgt !== this._h)) this.resize();
    if (this.controls.update()) this.needsRender = true;
    for (const cb of this.frameCbs) cb();
    if (this.needsRender) {
      this.needsRender = false;
      this.renderer.render(this.scene, this.camera);
      this.labels.update(this.camera, this.container.clientWidth, this.container.clientHeight);
    }
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    this._ro.disconnect();
    document.removeEventListener('visibilitychange', this._onVis);
    this._offTheme();
    this.labels.clear();
    this.labels.el.remove();
    disposeGroup(this.helperGroup);
    disposeGroup(this.dynGroup);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
