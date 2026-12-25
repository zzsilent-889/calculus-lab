/* ==========================================================================
 * 2D 函数绘图组件（Canvas）：网格、坐标轴、曲线、标注、拖拽平移与滚轮缩放
 * ========================================================================== */
import { getPalette, withAlpha } from './theme.js';
import { h } from './ui.js';

export function niceStep(span, target = 8) {
  const raw = Math.abs(span) / target;
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  let s;
  if (norm < 1.5) s = 1;
  else if (norm < 3) s = 2;
  else if (norm < 7) s = 5;
  else s = 10;
  return s * mag;
}

function tickStr(v, step) {
  if (Math.abs(v) < 1e-10) return '0';
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  if (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-4) return v.toExponential(1).replace('e', 'e');
  return v.toFixed(Math.min(6, dec));
}

const MONO = '11px ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace';
const SANS = '11.5px "Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';

export class Plot2D {
  /**
   * @param {HTMLElement} container
   * @param {{xRange?:number[], yRange?:number[], onRedraw?:()=>void, onHover?:(p:{x:number,y:number}|null)=>void,
   *          xLabel?:string, yLabel?:string, pad?:object}} [opts]
   */
  constructor(container, opts = {}) {
    this.container = container;
    this.canvas = h('canvas', { class: 'plot-canvas' });
    container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.xLabel = opts.xLabel || 'x';
    this.yLabel = opts.yLabel || 'y';
    this.pad = { l: 46, r: 16, t: 14, b: 28, ...(opts.pad || {}) };
    this.view = { x0: -5, x1: 5, y0: -4, y1: 4 };
    this.home = { ...this.view };
    this.onRedraw = opts.onRedraw || (() => {});
    this.onHover = opts.onHover || null;
    this.w = 0;
    this.h = 0;
    this._bind();
    this._ro = new ResizeObserver(() => {
      this.resize();
      this.onRedraw();
    });
    this._ro.observe(container);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.container.clientWidth || 600;
    const hgt = this.container.clientHeight || 400;
    this.w = w;
    this.h = hgt;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(hgt * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${hgt}px`;
  }

  setHome(xr, yr) {
    this.home = { x0: xr[0], x1: xr[1], y0: yr[0], y1: yr[1] };
  }

  reset(xr, yr) {
    if (xr) this.setHome(xr, yr || [this.home.y0, this.home.y1]);
    this.view = { ...this.home };
    this.onRedraw();
  }

  /* ------------------------------ 坐标变换 ------------------------------ */
  get pw() { return this.w - this.pad.l - this.pad.r; }
  get ph() { return this.h - this.pad.t - this.pad.b; }
  sx(x) { return this.pad.l + ((x - this.view.x0) / (this.view.x1 - this.view.x0)) * this.pw; }
  sy(y) { return this.pad.t + (1 - (y - this.view.y0) / (this.view.y1 - this.view.y0)) * this.ph; }
  mx(px) { return this.view.x0 + ((px - this.pad.l) / this.pw) * (this.view.x1 - this.view.x0); }
  my(py) { return this.view.y0 + (1 - (py - this.pad.t) / this.ph) * (this.view.y1 - this.view.y0); }

  /* ------------------------------ 交互 ------------------------------ */
  _bind() {
    const c = this.canvas;
    let dragging = false;
    let last = null;
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = c.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const f = Math.exp(e.deltaY * 0.0016);
      const v = this.view;
      const xOnly = e.shiftKey;
      const yOnly = e.ctrlKey || e.altKey;
      if (!yOnly) {
        const ax = this.mx(px);
        v.x0 = ax - (ax - v.x0) * f;
        v.x1 = ax + (v.x1 - ax) * f;
      }
      if (!xOnly) {
        const ay = this.my(py);
        v.y0 = ay - (ay - v.y0) * f;
        v.y1 = ay + (v.y1 - ay) * f;
      }
      this.onRedraw();
    }, { passive: false });
    c.addEventListener('pointerdown', (e) => {
      dragging = true;
      last = [e.clientX, e.clientY];
      c.setPointerCapture(e.pointerId);
      c.classList.add('grabbing');
    });
    c.addEventListener('pointermove', (e) => {
      const rect = c.getBoundingClientRect();
      if (dragging && last) {
        const dx = e.clientX - last[0];
        const dy = e.clientY - last[1];
        last = [e.clientX, e.clientY];
        const v = this.view;
        const kx = (v.x1 - v.x0) / this.pw;
        const ky = (v.y1 - v.y0) / this.ph;
        v.x0 -= dx * kx;
        v.x1 -= dx * kx;
        v.y0 += dy * ky;
        v.y1 += dy * ky;
        this.onRedraw();
      } else if (this.onHover) {
        this.onHover({ x: this.mx(e.clientX - rect.left), y: this.my(e.clientY - rect.top), px: e.clientX - rect.left, py: e.clientY - rect.top });
      }
    });
    const end = () => {
      dragging = false;
      last = null;
      c.classList.remove('grabbing');
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', () => { if (this.onHover) this.onHover(null); });
    c.addEventListener('dblclick', () => this.reset());
  }

  zoom(factor) {
    const v = this.view;
    const cx = (v.x0 + v.x1) / 2;
    const cy = (v.y0 + v.y1) / 2;
    v.x0 = cx - (cx - v.x0) * factor;
    v.x1 = cx + (v.x1 - cx) * factor;
    v.y0 = cy - (cy - v.y0) * factor;
    v.y1 = cy + (v.y1 - cy) * factor;
    this.onRedraw();
  }

  /* ------------------------------ 绘制 ------------------------------ */
  begin() {
    // 尺寸自检：ResizeObserver 在后台标签页等场景可能不触发
    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    if (cw && ch && (cw !== this.w || ch !== this.h)) this.resize();
    const ctx = this.ctx;
    const p = getPalette();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.fillStyle = p.sceneBg;
    ctx.fillRect(0, 0, this.w, this.h);
    this.p = p;
    return ctx;
  }

  drawFrame(opts = {}) {
    const ctx = this.ctx;
    const p = this.p;
    const v = this.view;
    const { l, r, t, b } = this.pad;
    const x0 = l, y0 = t, x1 = this.w - r, y1 = this.h - b;
    const stepX = opts.stepX || niceStep(v.x1 - v.x0, Math.max(4, Math.round(this.pw / 90)));
    const stepY = opts.stepY || niceStep(v.y1 - v.y0, Math.max(3, Math.round(this.ph / 70)));

    ctx.save();
    // 网格
    ctx.lineWidth = 1;
    ctx.strokeStyle = p.grid;
    ctx.beginPath();
    for (let gx = Math.ceil(v.x0 / stepX) * stepX; gx <= v.x1 + 1e-9; gx += stepX) {
      const px = Math.round(this.sx(gx)) + 0.5;
      ctx.moveTo(px, y0);
      ctx.lineTo(px, y1);
    }
    for (let gy = Math.ceil(v.y0 / stepY) * stepY; gy <= v.y1 + 1e-9; gy += stepY) {
      const py = Math.round(this.sy(gy)) + 0.5;
      ctx.moveTo(x0, py);
      ctx.lineTo(x1, py);
    }
    ctx.stroke();

    // 坐标轴
    ctx.strokeStyle = p.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const ax = this.sx(0), ay = this.sy(0);
    if (ax >= x0 && ax <= x1) { ctx.moveTo(Math.round(ax) + 0.5, y0); ctx.lineTo(Math.round(ax) + 0.5, y1); }
    if (ay >= y0 && ay <= y1) { ctx.moveTo(x0, Math.round(ay) + 0.5); ctx.lineTo(x1, Math.round(ay) + 0.5); }
    ctx.stroke();

    // 刻度文字
    ctx.fillStyle = p.label;
    ctx.font = MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const ty = Math.min(y1 - 2, Math.max(y0 + 2, ay + 4));
    for (let gx = Math.ceil(v.x0 / stepX) * stepX; gx <= v.x1 + 1e-9; gx += stepX) {
      if (Math.abs(gx) < stepX * 1e-6) continue;
      const px = this.sx(gx);
      if (px < x0 + 8 || px > x1 - 8) continue;
      ctx.fillText(tickStr(gx, stepX), px, ty);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const tx = Math.min(x1 - 4, Math.max(x0 + 4, ax - 5));
    for (let gy = Math.ceil(v.y0 / stepY) * stepY; gy <= v.y1 + 1e-9; gy += stepY) {
      if (Math.abs(gy) < stepY * 1e-6) continue;
      const py = this.sy(gy);
      if (py < y0 + 6 || py > y1 - 6) continue;
      ctx.fillText(tickStr(gy, stepY), tx, py);
    }
    // 轴名
    ctx.font = SANS;
    ctx.fillStyle = p.text3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(this.xLabel, x1 - 2, y1 - 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(this.yLabel, x0 + 4, y0 + 2);
    ctx.restore();
    this.stepX = stepX;
    this.stepY = stepY;
  }

  /** 绘制曲线（自动处理间断点） */
  curve(fn, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.surface, width = 1.8, dash = null, alpha = 1, x0, x1 } = o;
    const v = this.view;
    const a = x0 ?? v.x0;
    const b = x1 ?? v.x1;
    if (!(b > a)) return;
    const n = Math.max(64, Math.round(this.pw * 1.6));
    const yRange = v.y1 - v.y0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.pad.l, this.pad.t, this.pw, this.ph);
    ctx.clip();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    let pen = false;
    let prevY = 0;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      const y = fn(x);
      if (!Number.isFinite(y) || Math.abs(y) > 1e7 * Math.max(1, Math.abs(yRange))) {
        pen = false;
        continue;
      }
      if (pen && Math.abs(y - prevY) > 6 * yRange) pen = false;
      const px = this.sx(x);
      const py = this.sy(y);
      if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
      prevY = y;
    }
    ctx.stroke();
    ctx.restore();
  }

  line(xa, ya, xb, yb, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.axis, width = 1.4, dash = null, alpha = 1 } = o;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.pad.l, this.pad.t, this.pw, this.ph);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(this.sx(xa), this.sy(ya));
    ctx.lineTo(this.sx(xb), this.sy(yb));
    ctx.stroke();
    ctx.restore();
  }

  /** 竖直色带 */
  band(xa, xb, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.accent, alpha = 0.08 } = o;
    const x0 = Math.max(this.pad.l, this.sx(xa));
    const x1 = Math.min(this.w - this.pad.r, this.sx(xb));
    if (x1 <= x0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x0, this.pad.t, x1 - x0, this.ph);
    ctx.restore();
  }

  /** 两曲线之间填充 */
  fillBetween(f1, f2, xa, xb, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.accent, alpha = 0.15 } = o;
    if (!(xb > xa)) return;
    const n = Math.max(32, Math.round((this.sx(xb) - this.sx(xa)) * 1.2));
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.pad.l, this.pad.t, this.pw, this.ph);
    ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = xa + ((xb - xa) * i) / n;
      const y = f1(x);
      const px = this.sx(x);
      const py = this.sy(Number.isFinite(y) ? y : 0);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    for (let i = n; i >= 0; i--) {
      const x = xa + ((xb - xa) * i) / n;
      const y = f2(x);
      ctx.lineTo(this.sx(x), this.sy(Number.isFinite(y) ? y : 0));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  point(x, y, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.point, r = 4, ring = true, alpha = 1 } = o;
    const px = this.sx(x);
    const py = this.sy(y);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (ring) {
      ctx.beginPath();
      ctx.arc(px, py, r + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(color, 0.18);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = this.p.sceneBg;
    ctx.stroke();
    ctx.restore();
  }

  /** 在数学坐标处写文字（自动避开绘图区边界） */
  text(x, y, str, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.text, size = 11.5, dx = 8, dy = -8, align = 'left', baseline = 'bottom', weight = '500', bg = true } = o;
    const px = this.sx(x) + dx;
    const py = this.sy(y) + dy;
    ctx.save();
    ctx.font = `${weight} ${size}px "Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (bg) {
      const w = ctx.measureText(str).width;
      const bx = align === 'left' ? px - 3 : align === 'right' ? px - w - 3 : px - w / 2 - 3;
      const by = baseline === 'bottom' ? py - size - 2 : baseline === 'top' ? py - 2 : py - size / 2 - 2;
      ctx.fillStyle = withAlpha(this.p.sceneBg, 0.82);
      ctx.fillRect(bx, by, w + 6, size + 5);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, px, py);
    ctx.restore();
  }

  /** 十字准星 */
  crosshair(x, y, o = {}) {
    const ctx = this.ctx;
    const { color = this.p.text3 } = o;
    const px = this.sx(x);
    const py = this.sy(y);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px, this.pad.t);
    ctx.lineTo(px, this.h - this.pad.b);
    ctx.moveTo(this.pad.l, py);
    ctx.lineTo(this.w - this.pad.r, py);
    ctx.stroke();
    ctx.restore();
  }

  dispose() {
    this._ro.disconnect();
    this.canvas.remove();
  }
}
