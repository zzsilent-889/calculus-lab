/* ==========================================================================
 * Calculus Lab · 数学核心
 * 表达式解析 / 求值 / 符号求导 / LaTeX 输出 / 泰勒级数自动展开 / 数值积分
 * 所有结果均来自真实计算，不依赖任何外部服务。
 * ========================================================================== */

export const CONSTS = { pi: Math.PI, e: Math.E };

const F = {
  sin: { arity: 1, f: (x) => Math.sin(x), tex: '\\sin' },
  cos: { arity: 1, f: (x) => Math.cos(x), tex: '\\cos' },
  tan: { arity: 1, f: (x) => Math.tan(x), tex: '\\tan' },
  asin: { arity: 1, f: (x) => Math.asin(x), tex: '\\arcsin' },
  acos: { arity: 1, f: (x) => Math.acos(x), tex: '\\arccos' },
  atan: { arity: 1, f: (x) => Math.atan(x), tex: '\\arctan' },
  sinh: { arity: 1, f: (x) => Math.sinh(x), tex: '\\sinh' },
  cosh: { arity: 1, f: (x) => Math.cosh(x), tex: '\\cosh' },
  tanh: { arity: 1, f: (x) => Math.tanh(x), tex: '\\tanh' },
  exp: { arity: 1, f: (x) => Math.exp(x), tex: '\\exp' },
  ln: { arity: 1, f: (x) => Math.log(x), tex: '\\ln' },
  log: { arity: 1, f: (x) => Math.log10(x), tex: '\\lg' },
  sqrt: { arity: 1, f: (x) => Math.sqrt(x), tex: null },
  cbrt: { arity: 1, f: (x) => Math.cbrt(x), tex: null },
  abs: { arity: 1, f: (x) => Math.abs(x), tex: null },
  sign: { arity: 1, f: (x) => Math.sign(x), tex: '\\operatorname{sgn}' },
  floor: { arity: 1, f: (x) => Math.floor(x), tex: null },
  ceil: { arity: 1, f: (x) => Math.ceil(x), tex: null },
  min: { arity: 2, f: (a, b) => Math.min(a, b), tex: '\\min' },
  max: { arity: 2, f: (a, b) => Math.max(a, b), tex: '\\max' },
  pow: { arity: 2, f: (a, b) => Math.pow(a, b), tex: null },
};
export const FUNC_NAMES = Object.keys(F);

/* ------------------------------ AST 构造 ------------------------------ */
export const num = (v) => ({ t: 'num', v });
export const vr = (name) => ({ t: 'var', name });
export const cst = (name) => ({ t: 'const', name });
export const bin = (op, l, r) => ({ t: 'bin', op, l, r });
export const neg = (a) => ({ t: 'neg', a });
export const call = (fn, args) => ({ t: 'call', fn, args });
export const cond = (test, a, b) => ({ t: 'cond', test, a, b });

export function eq(a, b) {
  if (!a || !b || a.t !== b.t) return false;
  switch (a.t) {
    case 'num': return a.v === b.v;
    case 'var': return a.name === b.name;
    case 'const': return a.name === b.name;
    case 'neg': return eq(a.a, b.a);
    case 'bin': return a.op === b.op && eq(a.l, b.l) && eq(a.r, b.r);
    case 'call': return a.fn === b.fn && a.args.length === b.args.length && a.args.every((x, i) => eq(x, b.args[i]));
    case 'cond': return eq(a.test.l, b.test.l) && eq(a.test.r, b.test.r) && a.test.op === b.test.op && eq(a.a, b.a) && eq(a.b, b.b);
    default: return false;
  }
}

/* ------------------------------ 词法 / 语法 ------------------------------ */
const NORMALIZE = [
  ['π', 'pi'], ['θ', 'theta'], ['×', '*'], ['·', '*'], ['÷', '/'], ['−', '-'], ['–', '-'],
  ['（', '('], ['）', ')'], ['，', ','], ['　', ' '], ['√', 'sqrt'],
];

function tokenize(src) {
  for (const [a, b] of NORMALIZE) src = src.split(a).join(b);
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      let s = '';
      while (j < src.length && /[0-9]/.test(src[j])) s += src[j++];
      if (src[j] === '.') { s += src[j++]; while (j < src.length && /[0-9]/.test(src[j])) s += src[j++]; }
      if (src[j] === 'e' || src[j] === 'E') {
        let k = j + 1;
        let sign = '';
        if (src[k] === '+' || src[k] === '-') sign = src[k++];
        if (/[0-9]/.test(src[k] || '')) {
          s += 'e' + sign;
          j = k;
          while (j < src.length && /[0-9]/.test(src[j])) s += src[j++];
        }
      }
      out.push({ t: 'num', v: parseFloat(s) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(c)) {
      let j = i;
      let id = '';
      while (j < src.length && /[a-zA-Z_0-9]/.test(src[j])) id += src[j++];
      out.push({ t: 'id', v: id });
      i = j;
      continue;
    }
    if ('+-*/^(),'.includes(c)) { out.push({ t: c }); i++; continue; }
    throw new Error(`无法识别的字符 “${c}”（第 ${i + 1} 个字符）`);
  }
  out.push({ t: 'eof' });
  return out;
}

class Parser {
  constructor(tokens, vars) {
    this.tk = tokens;
    this.i = 0;
    this.vars = vars;
  }
  peek(k = 0) { return this.tk[this.i + k]; }
  next() { return this.tk[this.i++]; }
  isFuncCall() {
    const p = this.peek();
    return p.t === 'id' && this.peek(1).t === '(' && !!F[p.v];
  }
  parse() {
    if (this.peek().t === 'eof') throw new Error('表达式为空');
    const e = this.expr();
    const p = this.peek();
    if (p.t !== 'eof') throw new Error(`多余的内容 “${p.v ?? p.t}”`);
    return e;
  }
  expr() {
    let l = this.term();
    for (;;) {
      const p = this.peek();
      if (p.t === '+' || p.t === '-') {
        this.next();
        l = bin(p.t, l, this.term());
      } else break;
    }
    return l;
  }
  term() {
    let l = this.unary();
    for (;;) {
      const p = this.peek();
      if (p.t === '*' || p.t === '/') {
        this.next();
        l = bin(p.t, l, this.unary());
        continue;
      }
      // 隐式乘法：2x、x(x+1)、x sin(x)
      if (p.t === 'num' || p.t === '(' || p.t === 'id') {
        l = bin('*', l, this.unary());
        continue;
      }
      break;
    }
    return l;
  }
  unary() {
    const p = this.peek();
    if (p.t === '-') { this.next(); return neg(this.unary()); }
    if (p.t === '+') { this.next(); return this.unary(); }
    return this.power();
  }
  power() {
    const base = this.atom();
    if (this.peek().t === '^') {
      this.next();
      return bin('^', base, this.unary());
    }
    return base;
  }
  atom() {
    const p = this.next();
    if (p.t === 'num') return num(p.v);
    if (p.t === 'id') {
      if (this.peek().t === '(') {
        if (!F[p.v]) {
          // 变量后紧跟括号：x(x+1) 属于隐式乘法，由 term() 处理
          if (CONSTS[p.v] !== undefined) return cst(p.v);
          if (this.vars.includes(p.v)) return vr(p.v);
          throw new Error(`未知函数 “${p.v}”`);
        }
        this.next();
        const args = [];
        if (this.peek().t !== ')') {
          args.push(this.expr());
          while (this.peek().t === ',') { this.next(); args.push(this.expr()); }
        }
        if (this.next().t !== ')') throw new Error(`函数 ${p.v} 缺少右括号`);
        if (F[p.v].arity !== args.length) {
          throw new Error(`函数 ${p.v} 需要 ${F[p.v].arity} 个参数，实际给了 ${args.length} 个`);
        }
        return call(p.v, args);
      }
      if (CONSTS[p.v] !== undefined) return cst(p.v);
      if (this.vars.includes(p.v)) return vr(p.v);
      throw new Error(`未知变量或函数 “${p.v}”（可用变量：${this.vars.join(', ')}）`);
    }
    if (p.t === '(') {
      const e = this.expr();
      if (this.next().t !== ')') throw new Error('括号不匹配');
      return e;
    }
    throw new Error(p.t === 'eof' ? '表达式不完整' : `意外的内容 “${p.v ?? p.t}”`);
  }
}

/* ------------------------------ 求值 ------------------------------ */
function powSafe(a, b) {
  if (a < 0 && !Number.isInteger(b)) return NaN;
  return Math.pow(a, b);
}

export function evalAST(n, env) {
  switch (n.t) {
    case 'num': return n.v;
    case 'const': return CONSTS[n.name];
    case 'var': {
      const v = env[n.name];
      return v === undefined ? NaN : v;
    }
    case 'neg': return -evalAST(n.a, env);
    case 'bin': {
      const a = evalAST(n.l, env);
      const b = evalAST(n.r, env);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': return powSafe(a, b);
      }
      return NaN;
    }
    case 'call': {
      const fn = F[n.fn].f;
      const a = n.args;
      if (a.length === 1) return fn(evalAST(a[0], env));
      return fn(evalAST(a[0], env), evalAST(a[1], env));
    }
    case 'cond': {
      const l = evalAST(n.test.l, env);
      const r = evalAST(n.test.r, env);
      const ok = n.test.op === '>=' ? l >= r : l > r;
      return ok ? evalAST(n.a, env) : evalAST(n.b, env);
    }
  }
  return NaN;
}

const _cache = new Map();

/**
 * 编译表达式。
 * @param {string} src 表达式文本
 * @param {string[]} vars 允许出现的变量
 * @returns {{src:string, ast:object, fn:(env:object)=>number, latex:string, vars:string[]}}
 */
export function compile(src, vars = ['x']) {
  const key = src + '\u0001' + vars.join(',');
  let c = _cache.get(key);
  if (c) return c;
  const ast = new Parser(tokenize(src), vars).parse();
  c = { src, ast, vars, fn: (env) => evalAST(ast, env), latex: toLatex(simplify(ast)) };
  _cache.set(key, c);
  return c;
}

/** 编译失败时返回 {ok:false, error}，成功返回 {ok:true, ...compile} */
export function tryCompile(src, vars = ['x']) {
  try {
    return { ok: true, ...compile(src, vars) };
  } catch (err) {
    return { ok: false, error: err.message || String(err), src };
  }
}

/** 变量代换：把 AST 中的变量替换为给定表达式 */
export function substitute(n, map) {
  switch (n.t) {
    case 'num': case 'const': return n;
    case 'var': return map[n.name] || n;
    case 'neg': return neg(substitute(n.a, map));
    case 'bin': return bin(n.op, substitute(n.l, map), substitute(n.r, map));
    case 'call': return call(n.fn, n.args.map((a) => substitute(a, map)));
    case 'cond':
      return cond(
        { op: n.test.op, l: substitute(n.test.l, map), r: substitute(n.test.r, map) },
        substitute(n.a, map), substitute(n.b, map),
      );
    default: return n;
  }
}

/**
 * 极坐标代换 x = r·cosθ, y = r·sinθ 后的被积函数 LaTeX。
 * 注意 r 是乘在三角函数外面的因子（不是 θ 的系数）。
 */
export function polarLatex(ast) {
  const rc = bin('*', vr('r'), call('cos', [vr('theta')]));
  const rs = bin('*', vr('r'), call('sin', [vr('theta')]));
  return toLatex(substitute(ast, { x: rc, y: rs }));
}

/* ------------------------------ 化简 ------------------------------ */
export function simplify(n) {
  switch (n.t) {
    case 'num': case 'var': case 'const': return n;
    case 'neg': {
      const a = simplify(n.a);
      if (a.t === 'num') return num(-a.v);
      if (a.t === 'neg') return a.a;
      if (a.t === 'bin' && a.op === '*') {
        if (a.l.t === 'num') return simplify(bin('*', num(-a.l.v), a.r));
        if (a.r.t === 'num') return simplify(bin('*', num(-a.r.v), a.l));
      }
      return neg(a);
    }
    case 'bin': {
      const l = simplify(n.l);
      const r = simplify(n.r);
      const isZ = (x) => x.t === 'num' && x.v === 0;
      const isOne = (x) => x.t === 'num' && x.v === 1;
      if (l.t === 'num' && r.t === 'num') {
        const a = l.v, b = r.v;
        switch (n.op) {
          case '+': return num(a + b);
          case '-': return num(a - b);
          case '*': return num(a * b);
          case '/': return b !== 0 ? num(a / b) : bin('/', l, r);
          case '^':
            if (Number.isInteger(b) && Math.abs(b) <= 64) return num(Math.pow(a, b));
            return bin('^', l, r);
        }
      }
      switch (n.op) {
        case '+':
          if (isZ(l)) return r;
          if (isZ(r)) return l;
          return bin('+', l, r);
        case '-':
          if (isZ(r)) return l;
          if (isZ(l)) return simplify(neg(r));
          if (eq(l, r)) return num(0);
          return bin('-', l, r);
        case '*':
          if (isZ(l) || isZ(r)) return num(0);
          if (isOne(l)) return r;
          if (isOne(r)) return l;
          if (l.t === 'num' && l.v === -1) return simplify(neg(r));
          if (r.t === 'num' && r.v === -1) return simplify(neg(l));
          if (l.t === 'neg' && r.t === 'num') return simplify(bin('*', num(-r.v), l.a));
          if (r.t === 'neg' && l.t === 'num') return simplify(bin('*', num(-l.v), r.a));
          if (l.t === 'neg' && r.t === 'neg') return simplify(bin('*', l.a, r.a));
          return bin('*', l, r);
        case '/':
          if (isZ(l) && !isZ(r)) return num(0);
          if (isOne(r)) return l;
          if (eq(l, r)) return num(1);
          return bin('/', l, r);
        case '^':
          if (isZ(r)) return num(1);
          if (isOne(r)) return l;
          if (isOne(l)) return num(1);
          if (isZ(l) && r.t === 'num' && r.v > 0) return num(0);
          return bin('^', l, r);
      }
      return bin(n.op, l, r);
    }
    case 'call': {
      const args = n.args.map(simplify);
      if (args.every((a) => a.t === 'num')) {
        const v = F[n.fn].f(...args.map((a) => a.v));
        if (Number.isFinite(v)) return num(v);
      }
      return call(n.fn, args);
    }
    case 'cond':
      return cond(n.test, simplify(n.a), simplify(n.b));
  }
  return n;
}

/* ------------------------------ 符号求导 ------------------------------ */
const isNumNode = (n, v) => n.t === 'num' && (v === undefined || n.v === v);

function diffCall(n, v) {
  const u = n.args[0];
  const du = diffAST(u, v);
  const one = num(1);
  const D = (x) => simplify(diffAST(x, v));
  switch (n.fn) {
    case 'sin': return bin('*', call('cos', [u]), du);
    case 'cos': return bin('*', neg(call('sin', [u])), du);
    case 'tan': return bin('/', du, bin('^', call('cos', [u]), num(2)));
    case 'asin': return bin('/', du, call('sqrt', [bin('-', one, bin('^', u, num(2)))]));
    case 'acos': return bin('/', neg(du), call('sqrt', [bin('-', one, bin('^', u, num(2)))]));
    case 'atan': return bin('/', du, bin('+', one, bin('^', u, num(2))));
    case 'sinh': return bin('*', call('cosh', [u]), du);
    case 'cosh': return bin('*', call('sinh', [u]), du);
    case 'tanh': return bin('/', du, bin('^', call('cosh', [u]), num(2)));
    case 'exp': return bin('*', call('exp', [u]), du);
    case 'ln': return bin('/', du, u);
    case 'log': return bin('/', du, bin('*', u, num(Math.LN10)));
    case 'sqrt': return bin('/', du, bin('*', num(2), call('sqrt', [u])));
    case 'cbrt': return bin('/', du, bin('*', num(3), bin('^', u, num(2 / 3))));
    case 'abs': return bin('*', call('sign', [u]), du);
    case 'sign': case 'floor': case 'ceil': return num(0);
    case 'min': return cond({ op: '>=', l: n.args[1], r: n.args[0] }, D(n.args[1]), D(n.args[0]));
    case 'max': return cond({ op: '>=', l: n.args[0], r: n.args[1] }, D(n.args[0]), D(n.args[1]));
    case 'pow': {
      const a = n.args[0], b = n.args[1];
      const da = D(a), db = D(b);
      if (isNumNode(b)) return bin('*', bin('*', b, bin('^', a, bin('-', b, one))), da);
      return bin('*', call('pow', [a, b]), bin('+', bin('*', db, call('ln', [a])), bin('/', bin('*', b, da), a)));
    }
  }
  throw new Error(`函数 ${n.fn} 暂不支持求导`);
}

export function diffAST(n, v) {
  switch (n.t) {
    case 'num': case 'const': return num(0);
    case 'var': return n.name === v ? num(1) : num(0);
    case 'neg': return neg(diffAST(n.a, v));
    case 'bin': {
      const dl = diffAST(n.l, v);
      const dr = diffAST(n.r, v);
      switch (n.op) {
        case '+': return bin('+', dl, dr);
        case '-': return bin('-', dl, dr);
        case '*': return bin('+', bin('*', dl, n.r), bin('*', n.l, dr));
        case '/': return bin('/', bin('-', bin('*', dl, n.r), bin('*', n.l, dr)), bin('^', n.r, num(2)));
        case '^': {
          if (isNumNode(n.r)) {
            return bin('*', bin('*', n.r, bin('^', n.l, bin('-', n.r, num(1)))), dl);
          }
          // 幂指函数：f^g = e^{g ln f}
          const g = n.r, f = n.l;
          return bin('*', bin('^', f, g), bin('+', bin('*', dr, call('ln', [f])), bin('/', bin('*', g, dl), f)));
        }
      }
      return num(0);
    }
    case 'call': return diffCall(n, v);
    case 'cond': return cond(n.test, diffAST(n.a, v), diffAST(n.b, v));
  }
  return num(0);
}

/** 符号求导并化简，返回 AST（src 可以是表达式文本或已解析的 AST） */
export function derivative(src, v = 'x', vars = ['x']) {
  const ast = typeof src === 'string' ? compile(src, vars).ast : src;
  return simplify(diffAST(ast, v));
}

/* ------------------------------ LaTeX 输出 ------------------------------ */
export function toFraction(v, maxDen = 48, tol = 1e-9) {
  if (!Number.isFinite(v) || Math.abs(v) < 1e-12) return null;
  const sign = v < 0 ? -1 : 1;
  const x = Math.abs(v);
  const near = (p, q) => Math.abs(x - p / q) <= tol * Math.max(1, x);
  if (near(Math.round(x), 1) && Math.round(x) < 1e9) return [sign * Math.round(x), 1];
  for (let q = 2; q <= maxDen; q++) {
    const p = Math.round(x * q);
    if (near(p, q)) return [sign * p, q];
  }
  return null;
}

function fracLatex(p, q, tail = '') {
  const s = p < 0 ? '-' : '';
  const a = Math.abs(p);
  if (q === 1) return `${s}${a}${tail}`;
  const numerator = a === 1 && tail ? tail : `${a}${tail}`;
  return `${s}\\frac{${numerator}}{${q}}`;
}

export function numLatex(v) {
  if (Number.isNaN(v)) return '\\text{无定义}';
  if (!Number.isFinite(v)) return v > 0 ? '+\\infty' : '-\\infty';
  if (v === 0) return '0';
  // π 的有理倍数
  const rp = toFraction(v / Math.PI, 12, 1e-9);
  if (rp) return fracLatex(rp[0], rp[1], '\\pi');
  const fr = toFraction(v, 48, 1e-9);
  if (fr) return fracLatex(fr[0], fr[1]);
  const a = Math.abs(v);
  if (a >= 1e7 || a < 1e-5) {
    const [m, e] = v.toExponential(5).split('e');
    return `${m}\\times 10^{${Number(e)}}`;
  }
  return String(parseFloat(v.toPrecision(7)));
}

const VAR_TEX = { theta: '\\theta', alpha: '\\alpha', beta: '\\beta' };

const wrap = (s) => `\\left(${s}\\right)`;

const isNegNode = (n) => n.t === 'neg'
  || (n.t === 'num' && n.v < 0)
  || (n.t === 'bin' && n.op === '*' && n.l.t === 'num' && n.l.v < 0);

export function toLatex(n, parent = 0) {
  switch (n.t) {
    case 'num': return numLatex(n.v);
    case 'var': return VAR_TEX[n.name] || n.name;
    case 'const': return n.name === 'pi' ? '\\pi' : 'e';
    case 'neg': {
      const s = '-' + toLatex(n.a, 3);
      return parent > 3 ? wrap(s) : s;
    }
    case 'bin': {
      const { op, l, r } = n;
      if (op === '+' || op === '-') {
        let s;
        if (isNegNode(r)) {
          // a + (-b) → a - b；a - (-b) → a + b
          s = toLatex(l, 1) + (op === '+' ? ' - ' : ' + ') + toLatex(stripNeg(r), 1);
        } else if (op === '+' && isNegNode(l)) {
          s = toLatex(r, 1) + ' - ' + toLatex(stripNeg(l), 1);
        } else {
          s = toLatex(l, 1) + (op === '+' ? ' + ' : ' - ') + toLatex(r, op === '-' ? 2 : 1);
        }
        return parent > 1 ? wrap(s) : s;
      }
      if (op === '*') {
        // 负号外提：4·(-y) → -4y
        if (isNegNode(r)) return toLatex(neg(bin('*', l, stripNeg(r))), parent);
        if (isNegNode(l)) return toLatex(neg(bin('*', stripNeg(l), r)), parent);
        if (l.t === 'num' && r.t !== 'num') {
          if (l.v === -1) return toLatex(neg(r), parent);
          const s = numLatex(l.v) + toLatex(r, 3);
          return parent > 2 ? wrap(s) : s;
        }
        if (r.t === 'num' && l.t !== 'num') return toLatex(bin('*', r, l), parent);
        const s = toLatex(l, 2) + ' \\cdot ' + toLatex(r, 2);
        return parent > 2 ? wrap(s) : s;
      }
      if (op === '/') return `\\frac{${toLatex(l)}}{${toLatex(r)}}`;
      if (op === '^') {
        const base = (l.t === 'num' || l.t === 'var' || l.t === 'const' || l.t === 'call')
          ? toLatex(l, 5)
          : `\\left(${toLatex(l)}\\right)`;
        const exp = toLatex(r, 5);
        const s = (l.t === 'num' || l.t === 'call') ? `{${base}}^{${exp}}` : `${base}^{${exp}}`;
        return parent > 4 ? wrap(s) : s;
      }
      return '';
    }
    case 'call': {
      const fn = n.fn;
      const a = n.args.map((x) => toLatex(x));
      if (fn === 'sqrt') return `\\sqrt{${a[0]}}`;
      if (fn === 'cbrt') return `\\sqrt[3]{${a[0]}}`;
      if (fn === 'abs') return `\\left|${a[0]}\\right|`;
      if (fn === 'floor') return `\\left\\lfloor ${a[0]}\\right\\rfloor`;
      if (fn === 'ceil') return `\\left\\lceil ${a[0]}\\right\\rceil`;
      if (fn === 'pow') return `\\left(${a[0]}\\right)^{${a[1]}}`;
      return `${F[fn].tex}\\left(${a.join(', ')}\\right)`;
    }
    case 'cond': {
      const s = `\\begin{cases}${toLatex(n.a)}, & ${toLatex(n.test.l)} \\ge ${toLatex(n.test.r)}\\\\ ${toLatex(n.b)}, & \\text{其他}\\end{cases}`;
      return parent > 0 ? `\\left\\{${s}\\right.` : s;
    }
  }
  return '';
}

function stripNeg(n) {
  if (n.t === 'neg') return n.a;
  if (n.t === 'num') return num(-n.v);
  if (n.t === 'bin' && n.op === '*' && n.l.t === 'num') return bin('*', num(-n.l.v), n.r);
  return n;
}

/* ------------------------------ 截断幂级数（泰勒展开） ------------------------------ */
const S = {
  c: (v, N) => { const c = new Float64Array(N + 1); c[0] = v; return c; },
  v: (a, N) => { const c = new Float64Array(N + 1); c[0] = a; if (N >= 1) c[1] = 1; return c; },
  add: (p, q) => p.map((x, i) => x + q[i]),
  sub: (p, q) => p.map((x, i) => x - q[i]),
  neg: (p) => p.map((x) => -x),
  scale: (p, k) => p.map((x) => x * k),
  mul(p, q) {
    const N = p.length - 1;
    const r = new Float64Array(N + 1);
    for (let k = 0; k <= N; k++) {
      let s = 0;
      for (let i = 0; i <= k; i++) s += p[i] * q[k - i];
      r[k] = s;
    }
    return r;
  },
  div(p, q) {
    const N = p.length - 1;
    if (Math.abs(q[0]) < 1e-300) throw new Error('分母的常数项为 0，无法在展开点处展开');
    const r = new Float64Array(N + 1);
    for (let k = 0; k <= N; k++) {
      let s = p[k];
      for (let j = 1; j <= k; j++) s -= q[j] * r[k - j];
      r[k] = s / q[0];
    }
    return r;
  },
  integrate(p, c0 = 0) {
    const N = p.length - 1;
    const r = new Float64Array(N + 1);
    r[0] = c0;
    for (let k = 0; k < N; k++) r[k + 1] = p[k] / (k + 1);
    return r;
  },
  /** h(u) = Σ g_j (u - u0)^j，其中 g_j 为 h 在 u0 处的泰勒系数 */
  compose(u, g) {
    const N = u.length - 1;
    const v = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) v[i] = u[i];
    const r = new Float64Array(N + 1);
    let p = new Float64Array(N + 1);
    p[0] = 1;
    for (let j = 0; j <= N; j++) {
      const gj = g[j];
      if (gj !== 0) for (let k = j; k <= N; k++) r[k] += gj * p[k];
      if (j === N) break;
      p = S.mul(p, v);
      let any = false;
      for (let k = j + 1; k <= N; k++) if (p[k] !== 0) { any = true; break; }
      if (!any) break;
    }
    return r;
  },
};

function binomCoefs(u0, c, N) {
  // (u0 + w)^c 的泰勒系数：u0^c · C(c,j) / u0^j
  const g = new Float64Array(N + 1);
  if (u0 === 0) throw new Error('底数常数项为 0 且指数不是非负整数，无法展开');
  const base = Math.pow(u0, c);
  if (!Number.isFinite(base)) throw new Error('幂函数在该点无实数定义，无法展开');
  let bin = 1;
  let pw = 1;
  for (let j = 0; j <= N; j++) {
    if (j > 0) { bin *= (c - (j - 1)) / j; pw *= u0; }
    g[j] = (base * bin) / pw;
  }
  return g;
}

const SF = {
  exp(u) {
    const N = u.length - 1;
    const g = new Float64Array(N + 1);
    let f = Math.exp(u[0]);
    for (let j = 0; j <= N; j++) { g[j] = f; f /= j + 1; }
    return S.compose(u, g);
  },
  sin(u) {
    const N = u.length - 1;
    const s = Math.sin(u[0]), c = Math.cos(u[0]);
    const g = new Float64Array(N + 1);
    let fact = 1;
    for (let j = 0; j <= N; j++) {
      if (j > 0) fact *= j;
      g[j] = [s, c, -s, -c][j % 4] / fact;
    }
    return S.compose(u, g);
  },
  cos(u) {
    const N = u.length - 1;
    const s = Math.sin(u[0]), c = Math.cos(u[0]);
    const g = new Float64Array(N + 1);
    let fact = 1;
    for (let j = 0; j <= N; j++) {
      if (j > 0) fact *= j;
      g[j] = [c, -s, -c, s][j % 4] / fact;
    }
    return S.compose(u, g);
  },
  ln(u) {
    const N = u.length - 1;
    const u0 = u[0];
    if (!(u0 > 0)) throw new Error('ln 的展开要求在该点函数值为正');
    const g = new Float64Array(N + 1);
    g[0] = Math.log(u0);
    let pw = u0;
    for (let j = 1; j <= N; j++) { g[j] = (j % 2 === 1 ? 1 : -1) / (j * pw); pw *= u0; }
    return S.compose(u, g);
  },
  sqrt(u) {
    if (!(u[0] > 0)) throw new Error('sqrt 的展开要求在该点函数值为正');
    return S.compose(u, binomCoefs(u[0], 0.5, u.length - 1));
  },
  cbrt(u) {
    if (u[0] === 0) throw new Error('cbrt 在 0 处不可展开');
    return S.compose(u, binomCoefs(u[0], 1 / 3, u.length - 1));
  },
  inv(u) {
    const N = u.length - 1;
    const u0 = u[0];
    if (u0 === 0) throw new Error('分母在该点为 0，无法展开');
    const g = new Float64Array(N + 1);
    let pw = u0;
    for (let j = 0; j <= N; j++) { g[j] = (j % 2 === 0 ? 1 : -1) / pw; pw *= u0; }
    return S.compose(u, g);
  },
  atan(u) {
    const N = u.length - 1;
    const u2 = S.mul(u, u);
    const one = S.c(1, N);
    return S.integrate(S.div(one, S.add(one, u2)), Math.atan(u[0]));
  },
  asin(u) {
    const N = u.length - 1;
    if (!(Math.abs(u[0]) < 1)) throw new Error('arcsin 的展开要求该点函数值在 (-1, 1) 内');
    const u2 = S.mul(u, u);
    const one = S.c(1, N);
    return S.integrate(S.div(one, SF.sqrt(S.sub(one, u2))), Math.asin(u[0]));
  },
  acos(u) {
    const r = SF.asin(u);
    return S.sub(S.c(Math.PI / 2, u.length - 1), r);
  },
  atanh(u) {
    const N = u.length - 1;
    if (!(Math.abs(u[0]) < 1)) throw new Error('atanh 的展开要求该点函数值在 (-1, 1) 内');
    const u2 = S.mul(u, u);
    const one = S.c(1, N);
    return S.integrate(S.div(one, S.sub(one, u2)), Math.atanh(u[0]));
  },
};

function powConstSeries(p, c) {
  const N = p.length - 1;
  if (Number.isInteger(c) && c >= 0 && c <= 12) {
    let r = S.c(1, N);
    for (let i = 0; i < c; i++) r = S.mul(r, p);
    return r;
  }
  if (Number.isInteger(c) && c < 0 && c >= -12) {
    let r = S.c(1, N);
    for (let i = 0; i < -c; i++) r = S.mul(r, p);
    return S.div(S.c(1, N), r);
  }
  return S.compose(p, binomCoefs(p[0], c, N));
}

function evalSeries(n, env, N) {
  switch (n.t) {
    case 'num': return S.c(n.v, N);
    case 'const': return S.c(CONSTS[n.name], N);
    case 'var': {
      const v = env[n.name];
      if (v === undefined) throw new Error(`变量 ${n.name} 未指定`);
      return v instanceof Float64Array ? v : S.c(v, N);
    }
    case 'neg': return S.neg(evalSeries(n.a, env, N));
    case 'bin': {
      const p = evalSeries(n.l, env, N);
      const q = evalSeries(n.r, env, N);
      switch (n.op) {
        case '+': return S.add(p, q);
        case '-': return S.sub(p, q);
        case '*': return S.mul(p, q);
        case '/': return S.div(p, q);
        case '^': {
          let isConst = true;
          for (let i = 1; i <= N; i++) if (q[i] !== 0) { isConst = false; break; }
          if (isConst) return powConstSeries(p, q[0]);
          return SF.exp(S.mul(q, SF.ln(p)));
        }
      }
      throw new Error('不支持的运算');
    }
    case 'call': {
      const args = n.args.map((a) => evalSeries(a, env, N));
      switch (n.fn) {
        case 'exp': return SF.exp(args[0]);
        case 'sin': return SF.sin(args[0]);
        case 'cos': return SF.cos(args[0]);
        case 'tan': return S.div(SF.sin(args[0]), SF.cos(args[0]));
        case 'ln': return SF.ln(args[0]);
        case 'log': return S.scale(SF.ln(args[0]), 1 / Math.LN10);
        case 'sqrt': return SF.sqrt(args[0]);
        case 'cbrt': return SF.cbrt(args[0]);
        case 'asin': return SF.asin(args[0]);
        case 'acos': return SF.acos(args[0]);
        case 'atan': return SF.atan(args[0]);
        case 'sinh': return S.scale(S.sub(SF.exp(args[0]), SF.exp(S.neg(args[0]))), 0.5);
        case 'cosh': return S.scale(S.add(SF.exp(args[0]), SF.exp(S.neg(args[0]))), 0.5);
        case 'tanh': return S.div(
          S.scale(S.sub(SF.exp(args[0]), SF.exp(S.neg(args[0]))), 0.5),
          S.scale(S.add(SF.exp(args[0]), SF.exp(S.neg(args[0]))), 0.5),
        );
        case 'pow': return powConstSeries(args[0], args[1][0]);
        default:
          throw new Error(`函数 ${n.fn} 不是解析函数，无法进行泰勒展开`);
      }
    }
    case 'cond':
      throw new Error('含 min/max 的表达式无法进行泰勒展开');
  }
  throw new Error('无法展开的表达式');
}

/**
 * 计算 f 在 x=a 处的泰勒系数 c_k = f^(k)(a)/k!（k=0..N），采用截断幂级数自动展开，系数精确到机器精度。
 */
export function taylorCoefs(src, varName = 'x', a = 0, N = 12, extraVars = []) {
  const ast = compile(src, [varName, ...extraVars]).ast;
  const env = { [varName]: S.v(a, N) };
  return evalSeries(ast, env, N);
}

/** 泰勒多项式 T_n(x) = Σ_{k≤n} c_k (x-a)^k */
export function taylorPoly(coefs, a, n) {
  const c = Array.from(coefs).slice(0, n + 1);
  return (x) => {
    let s = 0;
    let p = 1;
    const d = x - a;
    for (let k = 0; k < c.length; k++) { s += c[k] * p; p *= d; }
    return s;
  };
}

/** 把泰勒系数写成 LaTeX 多项式 */
const FACT = [1];
const factOf = (k) => {
  while (FACT.length <= k) FACT.push(FACT[FACT.length - 1] * FACT.length);
  return FACT[k];
};

/** 泰勒系数优先写成 p/k!（如 1/120），分母较小时仍用最简分数 */
function coefLatex(mag, k) {
  if (toFraction(mag, 48, 1e-9)) return numLatex(mag);
  const f = factOf(k);
  const p = mag * f;
  const pr = Math.round(p);
  if (f > 1 && pr >= 1 && pr <= 1e7 && Math.abs(p - pr) <= 1e-7 * Math.max(1, pr)) {
    return pr === 1 ? `\\frac{1}{${f}}` : `\\frac{${pr}}{${f}}`;
  }
  return numLatex(mag);
}

/**
 * 幂级数收敛半径估计（比值法）。
 * 取最后几个非零系数做 R ≈ |c_j / c_k|^{1/(k−j)}：
 *  - 估计值已很大且随阶数增大 → 判为整函数（R = +∞）；
 *  - 相邻两次估计接近 → 给出数值估计；
 *  - 否则不给估计（系数比尚不稳定）。
 * @param {number[]|Float64Array} coefs 泰勒系数（c_0, c_1, …）
 * @param {number} n 展开阶数
 * @returns {{radius: number|null, inf: boolean}}
 */
export function estimateRadius(coefs, n) {
  const nz = [];
  for (let k = 1; k <= n; k++) if (Math.abs(coefs[k]) > 1e-14) nz.push(k);
  if (nz.length < 2) return { radius: null, inf: false };
  const est = (a, b) => Math.pow(Math.abs(coefs[a] / coefs[b]), 1 / (b - a));
  const m2 = nz[nz.length - 1];
  const k2 = nz[nz.length - 2];
  if (nz.length >= 3) {
    const j2 = nz[nz.length - 3];
    const r1 = est(k2, m2);
    const r0 = est(j2, k2);
    if (r1 > 5 && r1 > r0 * 1.05) return { radius: null, inf: true };
    if (Math.abs(r1 - r0) / Math.max(r1, r0) < 0.3) return { radius: r1, inf: false };
    return { radius: null, inf: false };
  }
  // 只有两个非零系数时不足以判断，仅在估计值极大时判为整函数
  if (est(nz[0], nz[1]) > 100) return { radius: null, inf: true };
  return { radius: null, inf: false };
}

export function taylorLatex(coefs, a, n, varName = 'x') {
  const terms = [];
  const c = Array.from(coefs);
  const scale = Math.max(1, ...c.map((v) => Math.abs(v)));
  for (let k = 0; k <= n; k++) {
    const ck = c[k];
    if (Math.abs(ck) < 1e-11 * scale) continue;
    terms.push({ k, c: ck });
  }
  if (!terms.length) return '0';
  let out = '';
  terms.forEach((tm, idx) => {
    const { k, c: ck } = tm;
    const negSign = ck < 0;
    const mag = Math.abs(ck);
    const isOne = Math.abs(mag - 1) < 1e-12;
    let base;
    if (k === 0) base = '';
    else {
      const v = a === 0 ? varName : `\\left(${varName} ${a > 0 ? '-' : '+'} ${numLatex(Math.abs(a))}\\right)`;
      base = k === 1 ? v : `${v}^{${k}}`;
    }
    let coef = '';
    if (!isOne || k === 0) coef = coefLatex(mag, k);
    let term;
    if (k === 0) term = coef;
    else if (!coef) term = base;
    else term = `${coef}${base}`;
    if (idx === 0) out += (negSign ? '-' : '') + term;
    else out += (negSign ? ' - ' : ' + ') + term;
  });
  return out;
}

/* ------------------------------ 数值积分与求根 ------------------------------ */
const GL_X = [0, -0.5384693101056831, 0.5384693101056831, -0.906179845938664, 0.906179845938664];
const GL_W = [0.5688888888888889, 0.4786286704993665, 0.4786286704993665, 0.2369268850561891, 0.2369268850561891];

/** 复合 5 点高斯-勒让德求积（对光滑函数精度可达 1e-12 量级） */
export function integrateGL(f, a, b, panels = 200) {
  if (!(b > a)) return 0;
  const h = (b - a) / panels;
  const half = h / 2;
  let s = 0;
  for (let i = 0; i < panels; i++) {
    const mid = a + (i + 0.5) * h;
    for (let k = 0; k < 5; k++) {
      const v = f(mid + half * GL_X[k]);
      if (Number.isFinite(v)) s += GL_W[k] * v;
    }
  }
  return s * half;
}

export function bisect(f, a, b, tol = 1e-12, maxIter = 90) {
  let fa = f(a);
  let fb = f(b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb)) return NaN;
  if (fa === 0) return a;
  if (fb === 0) return b;
  if (fa * fb > 0) return NaN;
  let lo = a, hi = b;
  for (let i = 0; i < maxIter; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (fm === 0) return mid;
    if (fa * fm < 0) { hi = mid; } else { lo = mid; fa = fm; }
    if (hi - lo < tol * (1 + Math.abs(mid))) break;
  }
  return (lo + hi) / 2;
}

/** 黄金分割搜索 |f| 在 [a,b] 上的极小点 */
export function goldenMinAbs(f, a, b, iter = 70) {
  const g = (x) => Math.abs(f(x));
  const r = 0.6180339887498949;
  let lo = a, hi = b;
  let x1 = hi - r * (hi - lo);
  let x2 = lo + r * (hi - lo);
  let f1 = g(x1), f2 = g(x2);
  for (let i = 0; i < iter; i++) {
    if (f1 < f2) { hi = x2; x2 = x1; f2 = f1; x1 = hi - r * (hi - lo); f1 = g(x1); }
    else { lo = x1; x1 = x2; f1 = f2; x2 = lo + r * (hi - lo); f2 = g(x2); }
    if (hi - lo < 1e-13) break;
  }
  return (lo + hi) / 2;
}

/**
 * 在 [a,b] 内寻找 f 的全部零点：既包含变号零点，也包含“相切”零点（如 x²）。
 */
export function findRoots(f, a, b, n = 3000) {
  const xs = new Float64Array(n + 1);
  const ys = new Float64Array(n + 1);
  let maxAbs = 0;
  for (let i = 0; i <= n; i++) {
    xs[i] = a + ((b - a) * i) / n;
    ys[i] = f(xs[i]);
    if (Number.isFinite(ys[i])) maxAbs = Math.max(maxAbs, Math.abs(ys[i]));
  }
  if (maxAbs === 0) return [];
  const roots = [];
  for (let i = 0; i < n; i++) {
    const y0 = ys[i], y1 = ys[i + 1];
    if (!Number.isFinite(y0) || !Number.isFinite(y1)) continue;
    if (y0 === 0) { roots.push(xs[i]); continue; }
    if (y0 * y1 < 0) {
      const r = bisect(f, xs[i], xs[i + 1]);
      if (Number.isFinite(r)) roots.push(r);
    }
  }
  if (ys[n] === 0) roots.push(xs[n]);
  // 相切零点：|f| 的局部极小且接近 0
  const touchTol = 1e-4 * maxAbs;
  for (let i = 1; i < n; i++) {
    const y = Math.abs(ys[i]);
    if (!Number.isFinite(y)) continue;
    if (y < touchTol && y <= Math.abs(ys[i - 1]) && y <= Math.abs(ys[i + 1])) {
      const r = goldenMinAbs(f, xs[i - 1], xs[i + 1]);
      if (Number.isFinite(r) && Math.abs(f(r)) < 1e-6 * maxAbs + 1e-12) roots.push(r);
    }
  }
  roots.sort((p, q) => p - q);
  const out = [];
  for (const r of roots) {
    if (!out.length || Math.abs(r - out[out.length - 1]) > 1e-7 * (1 + Math.abs(r))) out.push(r);
  }
  return out;
}

/* ------------------------------ 数值格式化 ------------------------------ */
const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

export function fmt(v, digits = 4) {
  if (v === undefined || v === null || Number.isNaN(v)) return '无定义';
  if (!Number.isFinite(v)) return v > 0 ? '+∞' : '−∞';
  if (Math.abs(v) < 1e-13) return '0';
  const a = Math.abs(v);
  if (a >= 1e7 || a < 1e-4) {
    const [m, e] = v.toExponential(Math.max(0, digits - 1)).split('e');
    const exp = String(Number(e)).split('').map((ch) => SUP[ch] || ch).join('');
    return `${parseFloat(m)}×10${exp}`;
  }
  return String(parseFloat(v.toFixed(digits)));
}

export function fmtFixed(v, digits = 2) {
  if (!Number.isFinite(v)) return fmt(v);
  return v.toFixed(digits);
}

/** 线性方程组求解（高斯消元，带列主元）；无唯一解返回 null */
export function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-12) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      if (f === 0) continue;
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}
