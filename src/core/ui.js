/* ==========================================================================
 * UI 控件库：DOM 构造、公式渲染、滑块、分段选择、表达式输入、动画器
 * ========================================================================== */
import { tryCompile, fmt } from './math.js';
import {addKeypad} from './keypad.js';

/** 极简 DOM 构造器 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const c of children.flat(3)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

/* ------------------------------ 公式渲染 ------------------------------ */
export function renderTex(el, latex, display = false) {
  if (!latex) { el.textContent = ''; return; }
  const k = window.katex;
  if (!k) { el.textContent = latex; return; }
  try {
    k.render(latex, el, { displayMode: display, throwOnError: false, strict: false, trust: false });
  } catch (err) {
    el.textContent = latex;
  }
}

/** 生成一个内联公式节点 */
export function tex(latex, display = false, cls = '') {
  const el = h(display ? 'div' : 'span', { class: `math ${display ? 'math-block' : ''} ${cls}` });
  renderTex(el, latex, display);
  el._latex = latex;
  return el;
}

export function setTex(el, latex, display = false) {
  if (el._latex === latex) return;
  el._latex = latex;
  renderTex(el, latex, display);
}

/** 把一段 LaTeX 包成行内公式标记（配合 renderRich 使用） */
export const T = (latex) => `$${latex}$`;

/**
 * 渲染「文本 + $...$ 公式」混合串：$...$ 内的部分交给 KaTeX，其余按纯文本输出。
 * 用于备注、读数、3D 标签等需要中文与公式混排的位置。
 */
export function renderRich(el, str) {
  el.textContent = '';
  if (!str) return;
  const parts = String(str).split(/(\$[^$]+\$)/g);
  for (const p of parts) {
    if (!p) continue;
    if (p.length > 2 && p[0] === '$' && p[p.length - 1] === '$') {
      const s = h('span', { class: 'math' });
      renderTex(s, p.slice(1, -1), false);
      el.appendChild(s);
    } else {
      el.appendChild(document.createTextNode(p));
    }
  }
}

/* ------------------------------ 图标 ------------------------------ */
const ICONS = {
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  reset: 'M12 5V2L7.5 6 12 10V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z',
  zoomIn: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0-2a8 8 0 1 1-4.9 14.3l-3.4 3.4-1.4-1.4 3.4-3.4A8 8 0 0 1 11 3zm-1 4h2v3h3v2h-3v3h-2v-3H7V10h3z',
  zoomOut: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0-2a8 8 0 1 1-4.9 14.3l-3.4 3.4-1.4-1.4 3.4-3.4A8 8 0 0 1 11 3zM7 10h8v2H7z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-6h0v3h0zM4 12H1v0h3zm19 0h-3v0h3zM12 20v3h0v-3zM5.6 5.6 3.5 3.5l0 0 2.1 2.1zm12.8 0 2.1-2.1 0 0-2.1 2.1zM5.6 18.4l-2.1 2.1 0 0 2.1-2.1zm12.8 0 2.1 2.1 0 0-2.1-2.1z',
  moon: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',
  solid: 'M3 12c0-1.7 4-3 9-3s9 1.3 9 3-4 3-9 3-9-1.3-9-3zm0 0v4c0 1.7 4 3 9 3s9-1.3 9-3v-4',
  double: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6',
  derivative: 'M3 19c5 0 6-14 11-14 3 0 5 2 7 4M3 19h18',
  series: 'M3 17c2-6 4-9 6-9s3 3 5 3 4-6 7-8M3 21h18',
  geometry: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  chevron: 'M9 6l6 6-6 6',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z',
};

export function icon(name, size = 16) {
  const p = ICONS[name] || ICONS.info;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('class', 'ico');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', p);
  path.setAttribute('fill', 'currentColor');
  svg.appendChild(path);
  return svg;
}

/* ------------------------------ 容器 ------------------------------ */
export function section(title, ...children) {
  return h('section', { class: 'sec' },
    h('div', { class: 'sec-title' }, title),
    h('div', { class: 'sec-body' }, ...children));
}

export function row(...children) {
  return h('div', { class: 'row' }, ...children);
}

export function button(label, opts = {}) {
  const { onClick, variant = '', iconName, title, disabled } = opts;
  return h('button', {
    class: `btn ${variant}`,
    type: 'button',
    title: title || label, 'aria-label': title || label,
    disabled,
    onClick,
  }, iconName ? icon(iconName, opts.iconSize || 14) : null, label ? h('span', {}, label) : null);
}

/* ------------------------------ 滑块 ------------------------------ */
export class Slider {
  /**
   * @param {object} o
   * @param {string} o.label
   * @param {number} o.min @param {number} o.max @param {number} o.step
   * @param {number} o.value
   * @param {boolean} [o.log] 对数刻度（要求 min > 0）
   * @param {(v:number)=>string} [o.format]
   */
  constructor(o) {
    this.o = o;
    this.log = !!o.log;
    this.min = o.min;
    this.max = o.max;
    this.step = o.step ?? (this.log ? 0 : (o.max - o.min) / 100);
    this.value = o.value ?? o.min;
    this.format = o.format || ((v) => fmt(v, 3));
    this.onChange = o.onChange || (() => {});
    this.input = h('input', {
      type: 'range',
      class: 'range', 'aria-label': o.label,
      min: this.log ? 0 : this.min,
      max: this.log ? 1000 : this.max,
      step: this.log ? 1 : this.step,
      value: this._toSlider(this.value),
      onInput: () => {
        this.value = this._fromSlider(parseFloat(this.input.value));
        this._sync();
        this.onChange(this.value);
      },
    });
    this.valueEl = h('span', { class: 'ctl-value' }, this.format(this.value));
    this.root = h('div', { class: 'ctl' },
      h('div', { class: 'ctl-head' },
        h('span', { class: 'ctl-label' }, o.label),
        this.valueEl),
      this.input);
    this._sync();
  }

  _toSlider(v) {
    if (!this.log) return v;
    const t = Math.log(v / this.min) / Math.log(this.max / this.min);
    return Math.round(Math.min(1, Math.max(0, t)) * 1000);
  }

  _fromSlider(s) {
    if (!this.log) return s;
    const t = Math.min(1, Math.max(0, s / 1000));
    return this.min * Math.pow(this.max / this.min, t);
  }

  _sync() {
    this.valueEl.textContent = this.format(this.value);
    const pct = this.log
      ? this._toSlider(this.value) / 10
      : ((this.value - this.min) / (this.max - this.min)) * 100;
    this.input.style.setProperty('--pct', `${Math.min(100, Math.max(0, pct))}%`);
  }

  set(v, silent = true) {
    this.value = v;
    this.input.value = this._toSlider(v);
    this._sync();
    if (!silent) this.onChange(v);
  }

  setRange(min, max) {
    this.min = min;
    this.max = max;
    if (!this.log) {
      this.input.min = min;
      this.input.max = max;
    }
    this.set(Math.min(this.max, Math.max(this.min, this.value)));
  }
}

/* ------------------------------ 分段选择 ------------------------------ */
export class Segmented {
  constructor({ options, value, onChange }) {
    this.value = value;
    this.onChange = onChange || (() => {});
    this.btns = new Map();
    this.root = h('div', { class: 'seg' }, options.map((opt) => {
      const b = h('button', {
        type: 'button',
        class: `seg-btn ${opt.value === value ? 'on' : ''}`,
        title: opt.title || opt.label,
        onClick: () => this.set(opt.value, false),
      }, opt.label);
      this.btns.set(opt.value, b);
      return b;
    }));
  }

  set(v, silent = true) {
    this.value = v;
    this.btns.forEach((b, k) => b.classList.toggle('on', k === v));
    if (!silent) this.onChange(v);
  }
}

/* ------------------------------ 数值输入 ------------------------------ */
export class NumInput {
  constructor({ label, value, step = 0.1, min, max, onChange, title }) {
    this.onChange = onChange || (() => {});
    this.input = h('input', {
      type: 'number',
      class: 'num-input',
      step,
      value,
      min,
      max,
      onChange: () => {
        const v = parseFloat(this.input.value);
        if (Number.isFinite(v)) { this.value=v; this.onChange(v); }
        else this.input.value = this.value;
      },
    });
    this.value = value;
    this.root = h('label', { class: 'num-field', title: title || label },
      h('span', { class: 'num-label' }, label),
      this.input);
  }

  set(v) {
    this.value = v;
    this.input.value = v;
  }
}

/* ------------------------------ 表达式输入 ------------------------------ */
export class ExprInput {
  /**
   * @param {object} o
   * @param {string} o.label
   * @param {string} o.value
   * @param {string[]} o.vars
   * @param {(state:{ok:boolean, src:string, c?:object, error?:string})=>void} o.onChange
   */
  constructor(o) {
    this.o = o;
    this.vars = o.vars || ['x'];
    this.onChange = o.onChange || (() => {});
    this.input = h('input', {
      type: 'text',
      class: 'expr-input', 'aria-label': o.label,
      value: o.value,
      spellcheck: 'false',
      autocomplete: 'off',
      placeholder: o.placeholder || '',
      onInput: () => this._emit(),
      onKeydown: (e) => { if (e.key === 'Enter') this.input.blur(); },
    });
    this.preview = h('div', { class: 'expr-preview' });
    this.err = h('div', { class: 'expr-error' });
    this.root = h('div', { class: 'ctl expr' },
      h('div', { class: 'ctl-head' }, h('span', { class: 'ctl-label' }, o.label)),
      this.input,
      this.preview,
      this.err);
    addKeypad(this);
    this.state = null;
    this._emit();
  }

  _emit() {
    const src = this.input.value;
    const r = tryCompile(src, this.vars);
    if (r.ok) {
      this.state = { ok: true, src, c: r };
      this.root.classList.remove('invalid');
      this.err.textContent = '';
      renderTex(this.preview, r.latex, false);
    } else {
      this.state = { ok: false, src, error: r.error };
      this.root.classList.add('invalid');
      this.err.textContent = r.error;
      this.preview.textContent = '';
    }
    this.onChange(this.state);
  }

  get value() { return this.input.value; }

  set(v) {
    this.input.value = v;
    this._emit();
  }
}

/* ------------------------------ 动画器 ------------------------------ */
export class Animator {
  constructor() {
    this.raf = 0;
    this.playing = false;
  }

  /** @param {{duration:number, onUpdate:(t:number, raw:number)=>void, onDone?:()=>void, ease?:boolean}} o */
  play(o) {
    this.stop();
    this.playing = true;
    this.o = o;
    const t0 = performance.now();
    const ease = o.ease === false
      ? (t) => t
      : (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const tick = (now) => {
      if (!this.playing) return;
      const raw = Math.min(1, (now - t0) / o.duration);
      o.onUpdate(ease(raw), raw);
      if (raw < 1) {
        this.raf = requestAnimationFrame(tick);
      } else {
        this.playing = false;
        this.raf = 0;
        if (o.onDone) o.onDone();
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.playing = false;
  }
}

/* ------------------------------ 结果展示辅助 ------------------------------ */
/** 键值读数行 */
export function readout(label, value, opts = {}) {
  const lb = h('span', { class: 'ro-label' }, label);
  const v = h('span', { class: `ro-value ${opts.mono === false ? '' : 'mono'}` }, value);
  const el = h('div', { class: `ro ${opts.cls || ''}` }, lb, v);
  el.setValue = (val) => { v.textContent = val; };
  /** 支持 $...$ 公式混排 */
  el.setRich = (val) => { renderRich(v, val); };
  el.setLabel = (t) => { lb.textContent = t || ''; };
  return el;
}

/** 公式卡片 */
export function formulaCard(title, latex, opts = {}) {
  const titleEl = h('div', { class: 'fc-title' }, title || '');
  const body = h('div', { class: 'fc-math' });
  renderTex(body, latex, true);
  const noteEl = h('div', { class: 'fc-note' }, opts.note || '');
  const el = h('div', { class: `fc ${opts.cls || ''}` }, titleEl, body, noteEl);
  el.setLatex = (l) => {
    if (el._l === l) return;
    el._l = l;
    renderTex(body, l, true);
  };
  el.setTitle = (t) => { titleEl.textContent = t || ''; };
  el.setNote = (t) => { renderRich(noteEl, t); };
  return el;
}

export function emptyHint(text) {
  return h('div', { class: 'hint' }, text);
}
