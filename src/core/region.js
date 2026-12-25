/* ==========================================================================
 * Calculus Lab · 积分区域
 * 区域的构造、扫描线切片、积分次序交换（自动反解边界）、二重积分数值计算
 * ========================================================================== */
import {
  compile, integrateGL, toLatex, simplify, bin, num, vr, evalAST, numLatex, bisect, CONSTS,
} from './math.js';

const N_SAMPLE = 400;

/* ------------------------------ 多项式系数提取 ------------------------------ */
const degOf = (p) => {
  let d = p.length - 1;
  while (d > 0 && Math.abs(p[d]) < 1e-13) d--;
  return d;
};

function polyMul(p, q, maxDeg) {
  const dp = degOf(p);
  const dq = degOf(q);
  if (dp + dq > maxDeg) return null;
  const r = new Array(dp + dq + 1).fill(0);
  for (let i = 0; i <= dp; i++) {
    if (p[i] === 0) continue;
    for (let j = 0; j <= dq; j++) r[i + j] += p[i] * q[j];
  }
  return r;
}

/** 把 AST 展开为关于变量 v 的多项式系数 [c0, c1, ...]；不是多项式返回 null */
export function polyCoef(n, v, maxDeg = 4) {
  switch (n.t) {
    case 'num': return [n.v];
    case 'const': return [CONSTS[n.name]];
    case 'var': return n.name === v ? [0, 1] : null;
    case 'neg': {
      const a = polyCoef(n.a, v, maxDeg);
      return a ? a.map((x) => -x) : null;
    }
    case 'bin': {
      const p = polyCoef(n.l, v, maxDeg);
      const q = polyCoef(n.r, v, maxDeg);
      if (!p || !q) return null;
      if (n.op === '+' || n.op === '-') {
        const len = Math.max(p.length, q.length);
        const r = [];
        for (let i = 0; i < len; i++) {
          const a = p[i] || 0;
          const b = q[i] || 0;
          r.push(n.op === '+' ? a + b : a - b);
        }
        return r;
      }
      if (n.op === '*') return polyMul(p, q, maxDeg);
      if (n.op === '/') {
        if (q.length !== 1 || q[0] === 0) return null;
        return p.map((x) => x / q[0]);
      }
      if (n.op === '^') {
        if (q.length !== 1 || !Number.isInteger(q[0]) || q[0] < 0 || q[0] > maxDeg) return null;
        let r = [1];
        for (let i = 0; i < q[0]; i++) {
          r = polyMul(r, p, maxDeg);
          if (!r) return null;
        }
        return r;
      }
      return null;
    }
    default: return null;
  }
}

function trimPoly(pc) {
  const c = pc.slice();
  while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-12) c.pop();
  return c;
}

/** 若 ast = a·v + b 返回 {a,b}，否则 null */
function linearOf(ast, v) {
  const pc = trimPoly(polyCoef(ast, v, 1) || []);
  if (pc.length === 2 && Math.abs(pc[1]) > 1e-12) return { a: pc[1], b: pc[0] };
  return null;
}

const call = (fn, args) => ({ t: 'call', fn, args });
const negNode = (a) => ({ t: 'neg', a });

const rootOf = (expr, n) => {
  // n 次方根（奇数次取实根）
  if (n === 2) return call('sqrt', [expr]);
  if (n === 3) return call('cbrt', [expr]);
  if (n % 2 === 1) return bin('*', call('sign', [expr]), bin('^', call('abs', [expr]), num(1 / n)));
  return bin('^', expr, num(1 / n));
};

/** 解 a·v + b = dep，把 v 写成 dep 的表达式（分母取正，形式更简洁） */
const linSolve = (a, b, dep) => {
  const den = Math.abs(a);
  const numAst = a > 0 ? bin('-', dep, num(b)) : bin('-', num(b), dep);
  return den === 1 ? numAst : bin('/', numAst, num(den));
};

/**
 * 符号反解：已知 dep = f(ind)，求 ind = f⁻¹(dep) 的候选 AST（用变量 rv 表示 dep）。
 * 返回候选数组（可能为空，表示无法符号反解）。
 */
export function symbolicInverse(ast, sv, rv) {
  const out = [];
  const pc = polyCoef(ast, sv, 4);
  if (pc) {
    const c = trimPoly(pc);
    const deg = c.length - 1;
    if (deg === 1) {
      out.push(linSolve(c[1], c[0], vr(rv)));
    } else if (deg === 2) {
      const [c0, c1, c2] = c;
      if (Math.abs(c1) < 1e-12) {
        // y = c2·v² + c0  ⇒  v = ±√((y - c0)/c2)
        const inner = c2 === -1 ? bin('-',num(c0),vr(rv)) : bin('/', bin('-', vr(rv), num(c0)), num(c2));
        const r = rootOf(inner, 2);
        out.push(r);
        out.push(negNode(r));
      } else {
        const disc = bin('-', num(c1 * c1), bin('*', num(4 * c2), bin('-', num(c0), vr(rv))));
        const rt = call('sqrt', [disc]);
        out.push(bin('/', bin('+', num(-c1), rt), num(2 * c2)));
        out.push(bin('/', bin('-', num(-c1), rt), num(2 * c2)));
      }
    } else if (deg >= 3) {
      let pure = true;
      for (let i = 1; i < deg; i++) if (Math.abs(c[i]) > 1e-12) pure = false;
      if (pure) {
        const inner = bin('/', bin('-', vr(rv), num(c[0])), num(c[deg]));
        out.push(rootOf(inner, deg));
        if (deg % 2 === 0) out.push(negNode(rootOf(inner, deg)));
      }
    }
    if (out.length) return out.map((a) => simplify(a));
  }
  // 复合函数：f(a·v + b)
  const solveLin = (lin, dep) => linSolve(lin.a, lin.b, dep);
  if (ast.t === 'call' && ast.args.length === 1) {
    // sqrt(C − x²) has two possible inverse branches on its real domain.
    if (ast.fn === 'sqrt') {
      const q=polyCoef(ast.args[0],sv,2);
      if(q && q[2]===-1 && !q[1]){
        const r=call('sqrt',[bin('-',num(q[0]),bin('^',vr(rv),num(2)))]);
        return [r,negNode(r)];
      }
    }
    const lin = linearOf(ast.args[0], sv);
    if (lin) {
      const u = vr(rv);
      switch (ast.fn) {
        case 'sqrt': out.push(solveLin(lin, bin('^', u, num(2)))); break;
        case 'cbrt': out.push(solveLin(lin, bin('^', u, num(3)))); break;
        case 'exp': out.push(solveLin(lin, call('ln', [u]))); break;
        case 'ln': out.push(solveLin(lin, call('exp', [u]))); break;
        case 'sin': out.push(solveLin(lin, call('asin', [u]))); break;
        case 'cos': out.push(solveLin(lin, call('acos', [u]))); break;
        case 'tan': out.push(solveLin(lin, call('atan', [u]))); break;
        default: break;
      }
      if (out.length) return out.map((a) => simplify(a));
    }
  }
  if (ast.t === 'bin' && ast.op === '/' && ast.l.t === 'num' && ast.l.v === 1) {
    const lin = linearOf(ast.r, sv);
    if (lin) {
      out.push(solveLin(lin, bin('/', num(1), vr(rv))));
      return out.map((a) => simplify(a));
    }
  }
  if (ast.t === 'bin' && ast.op === '^' && ast.r.t === 'num' && Number.isInteger(ast.r.v) && ast.r.v >= 3) {
    const lin = linearOf(ast.l, sv);
    if (lin) {
      const n = ast.r.v;
      // y = (a·v + b)^n  ⇒  v = (y^{1/n} - b)/a
      out.push(solveLin(lin, rootOf(vr(rv), n)));
      if (n % 2 === 0) out.push(solveLin(lin, negNode(rootOf(vr(rv), n))));
      return out.map((a) => simplify(a));
    }
  }
  return [];
}

/* ------------------------------ 区域构造 ------------------------------ */
function finalize(boundary, pieces, extra = {}) {
  const len = boundary.length;
  const segPiece = new Int32Array(len).fill(-1);
  pieces.forEach((p, idx) => {
    let i = p.i0;
    let guard = 0;
    while (i !== p.i1 && guard++ < len + 2) {
      segPiece[i] = idx;
      i = (i + 1) % len;
    }
    // 记录该段曲线的自变量范围
    const pts = [];
    let k = p.i0;
    let g2 = 0;
    while (g2++ < len + 2) {
      pts.push(boundary[k]);
      if (k === p.i1) break;
      k = (k + 1) % len;
    }
    p.pts = pts;
    p.idx = idx;
  });
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (const [x, y] of boundary) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('区域边界出现无定义点，请检查函数表达式');
    if (x < xmin) xmin = x;
    if (x > xmax) xmax = x;
    if (y < ymin) ymin = y;
    if (y > ymax) ymax = y;
  }
  let area2 = 0;
  for (let i = 0; i < len; i++) {
    const p = boundary[i];
    const q = boundary[(i + 1) % len];
    area2 += p[0] * q[1] - q[0] * p[1];
  }
  const { areaFn, ...rest } = extra;
  return {
    boundary, pieces, segPiece, len,
    bbox: { xmin, xmax, ymin, ymax },
    area: areaFn ? areaFn() : Math.abs(area2) / 2,
    ...rest,
  };
}

/** 由 spec 构造区域。spec.kind ∈ rect | xtype | ytype | polar | poly */
export function makeRegion(spec) {
  switch (spec.kind) {
    case 'rect': {
      const { a, b, c, d } = spec;
      if (!(b > a) || !(d > c)) throw new Error('矩形区域要求 a < b 且 c < d');
      const boundary = [[a, c], [b, c], [b, d], [a, d]];
      const pieces = [
        { type: 'const', axis: 'y', value: c, i0: 0, i1: 1 },
        { type: 'const', axis: 'x', value: b, i0: 1, i1: 2 },
        { type: 'const', axis: 'y', value: d, i0: 2, i1: 3 },
        { type: 'const', axis: 'x', value: a, i0: 3, i1: 0 },
      ];
      return finalize(boundary, pieces, {
        kind: 'rect', a, b, c, d, native: 'yx',
        areaFn: () => (b - a) * (d - c),
      });
    }
    case 'xtype': {
      const { a, b } = spec;
      if (!(b > a)) throw new Error('积分上下限要求 a < b');
      const c1 = compile(spec.y1, ['x']);
      const c2 = compile(spec.y2, ['x']);
      const f1 = (x) => c1.fn({ x });
      const f2 = (x) => c2.fn({ x });
      let swapped = false;
      const N = N_SAMPLE;
      let bad = 0;
      for (let i = 0; i <= N; i++) {
        const x = a + ((b - a) * i) / N;
        if (!(f1(x) <= f2(x))) bad++;
      }
      if (bad > N * 0.5) { swapped = true; }
      const loC = swapped ? c2 : c1;
      const hiC = swapped ? c1 : c2;
      const lo = swapped ? f2 : f1;
      const hi = swapped ? f1 : f2;
      const bottom = [];
      const top = [];
      for (let i = 0; i <= N; i++) {
        const x = a + ((b - a) * i) / N;
        const l = lo(x);
        const h = hi(x);
        if (!Number.isFinite(l) || !Number.isFinite(h)) throw new Error('边界函数在积分区间内出现无定义点');
        bottom.push([x, l]);
        top.push([x, h]);
      }
      top.reverse();
      const boundary = [...bottom, ...top];
      const pieces = [
        { type: 'curveY', fn: lo, c: loC, i0: 0, i1: N },
        { type: 'const', axis: 'x', value: b, i0: N, i1: N + 1 },
        { type: 'curveY', fn: hi, c: hiC, i0: N + 1, i1: 2 * N + 1 },
        { type: 'const', axis: 'x', value: a, i0: 2 * N + 1, i1: 0 },
      ];
      return finalize(boundary, pieces, {
        kind: 'xtype', a, b, lo, hi, loC, hiC, swapped, native: 'yx',
        areaFn: () => integrateGL((x) => hi(x) - lo(x), a, b, 240),
      });
    }
    case 'ytype': {
      const { c, d } = spec;
      if (!(d > c)) throw new Error('积分上下限要求 c < d');
      const c1 = compile(spec.x1, ['y']);
      const c2 = compile(spec.x2, ['y']);
      const f1 = (y) => c1.fn({ y });
      const f2 = (y) => c2.fn({ y });
      let swapped = false;
      const N = N_SAMPLE;
      let bad = 0;
      for (let i = 0; i <= N; i++) {
        const y = c + ((d - c) * i) / N;
        if (!(f1(y) <= f2(y))) bad++;
      }
      if (bad > N * 0.5) swapped = true;
      const loC = swapped ? c2 : c1;
      const hiC = swapped ? c1 : c2;
      const lo = swapped ? f2 : f1;
      const hi = swapped ? f1 : f2;
      const left = [];
      const right = [];
      for (let i = 0; i <= N; i++) {
        const y = c + ((d - c) * i) / N;
        const l = lo(y);
        const h = hi(y);
        if (!Number.isFinite(l) || !Number.isFinite(h)) throw new Error('边界函数在积分区间内出现无定义点');
        left.push([l, y]);
        right.push([h, y]);
      }
      right.reverse();
      const boundary = [...left, ...right];
      const pieces = [
        { type: 'curveX', fn: lo, c: loC, i0: 0, i1: N },
        { type: 'const', axis: 'y', value: d, i0: N, i1: N + 1 },
        { type: 'curveX', fn: hi, c: hiC, i0: N + 1, i1: 2 * N + 1 },
        { type: 'const', axis: 'y', value: c, i0: 2 * N + 1, i1: 0 },
      ];
      return finalize(boundary, pieces, {
        kind: 'ytype', c, d, lo, hi, loC, hiC, swapped, native: 'xy',
        areaFn: () => integrateGL((y) => hi(y) - lo(y), c, d, 240),
      });
    }
    case 'polar': {
      const { alpha, beta } = spec;
      if (!(beta > alpha)) throw new Error('角度范围要求 α < β');
      const c1 = compile(spec.r1, ['theta']);
      const c2 = compile(spec.r2, ['theta']);
      const f1 = (t) => c1.fn({ theta: t });
      const f2 = (t) => c2.fn({ theta: t });
      let swapped = false;
      const N = N_SAMPLE;
      let bad = 0;
      for (let i = 0; i <= N; i++) {
        const t = alpha + ((beta - alpha) * i) / N;
        if (!(f1(t) <= f2(t))) bad++;
      }
      if (bad > N * 0.5) swapped = true;
      const loC = swapped ? c2 : c1;
      const hiC = swapped ? c1 : c2;
      const lo = swapped ? f2 : f1;
      const hi = swapped ? f1 : f2;
      const outer = [];
      const thetas = [];
      for (let i = 0; i <= N; i++) {
        const t = alpha + ((beta - alpha) * i) / N;
        const r = hi(t);
        if (!Number.isFinite(r)) throw new Error('极径函数出现无定义点');
        outer.push([r * Math.cos(t), r * Math.sin(t)]);
        thetas.push(t);
      }
      const inner = [];
      let innerZero = true;
      for (let i = N; i >= 0; i--) {
        const t = alpha + ((beta - alpha) * i) / N;
        const r = lo(t);
        if (!Number.isFinite(r)) throw new Error('极径函数出现无定义点');
        if (Math.abs(r) > 1e-12) innerZero = false;
        inner.push([r * Math.cos(t), r * Math.sin(t)]);
        thetas.push(t);
      }
      let boundary;
      let pieces;
      if (innerZero) {
        boundary = [...outer, [0, 0]];
        thetas.push(beta);
        pieces = [
          { type: 'polar', fn: hi, c: hiC, i0: 0, i1: N },
          { type: 'line', P: outer[N], Q: [0, 0], i0: N, i1: N + 1 },
          { type: 'line', P: [0, 0], Q: outer[0], i0: N + 1, i1: 0 },
        ];
      } else {
        boundary = [...outer, ...inner];
        pieces = [
          { type: 'polar', fn: hi, c: hiC, i0: 0, i1: N },
          { type: 'line', P: outer[N], Q: inner[0], i0: N, i1: N + 1 },
          { type: 'polar', fn: lo, c: loC, i0: N + 1, i1: 2 * N + 1 },
          { type: 'line', P: inner[N], Q: outer[0], i0: 2 * N + 1, i1: 0 },
        ];
      }
      return finalize(boundary, pieces, {
        kind: 'polar', alpha, beta, lo, hi, loC, hiC, swapped, thetas, native: 'polar',
        areaFn: () => integrateGL((t) => (hi(t) * hi(t) - lo(t) * lo(t)) / 2, alpha, beta, 240),
      });
    }
    case 'poly': {
      let pts = spec.pts.map((p) => [p[0], p[1]]);
      if (pts.length < 3) throw new Error('多边形至少需要 3 个顶点');
      // 去掉重复点
      const clean = [];
      for (const p of pts) {
        const q = clean[clean.length - 1];
        if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9) clean.push(p);
      }
      if (clean.length > 2) {
        const a = clean[0], b = clean[clean.length - 1];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9) clean.pop();
      }
      if (clean.length < 3) throw new Error('多边形至少需要 3 个不重合的顶点');
      pts = clean;
      let area2 = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const q = pts[(i + 1) % pts.length];
        area2 += p[0] * q[1] - q[0] * p[1];
      }
      if (Math.abs(area2) < 1e-10) throw new Error('多边形面积为 0');
      if (area2 < 0) pts.reverse();
      const n = pts.length;
      const pieces = [];
      for (let i = 0; i < n; i++) {
        pieces.push({ type: 'line', P: pts[i], Q: pts[(i + 1) % n], i0: i, i1: (i + 1) % n });
      }
      return finalize(pts, pieces, { kind: 'poly', pts, native: null });
    }
    default:
      throw new Error('未知的区域类型');
  }
}

/* ------------------------------ 扫描线切片 ------------------------------ */
function refineCross(piece, p, q, val, axis, u, region) {
  if (!piece) return u;
  if (piece.type === 'const') {
    if ((axis === 'y' && piece.axis === 'x') || (axis === 'x' && piece.axis === 'y')) return piece.value;
    return u;
  }
  if (piece.type === 'curveY') {
    if (axis === 'x') return piece.fn(val);
    // 固定 y，解 φ(x) = y
    let xa = p[0], xb = q[0];
    if (xa > xb) [xa, xb] = [xb, xa];
    const g = (x) => piece.fn(x) - val;
    const fa = g(xa), fb = g(xb);
    if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
      const r = bisect(g, xa, xb, 1e-13);
      if (Number.isFinite(r)) return r;
    }
    return u;
  }
  if (piece.type === 'curveX') {
    if (axis === 'y') return piece.fn(val);
    let ya = p[1], yb = q[1];
    if (ya > yb) [ya, yb] = [yb, ya];
    const g = (y) => piece.fn(y) - val;
    const fa = g(ya), fb = g(yb);
    if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
      const r = bisect(g, ya, yb, 1e-13);
      if (Number.isFinite(r)) return r;
    }
    return u;
  }
  if (piece.type === 'polar' && region.thetas) {
    const len = region.len;
    const i = boundaryIndex(region, p);
    const j = boundaryIndex(region, q);
    if (i < 0 || j < 0) return u;
    const ta = region.thetas[i], tb = region.thetas[j];
    const h = axis === 'y'
      ? (t) => piece.fn(t) * Math.sin(t) - val
      : (t) => piece.fn(t) * Math.cos(t) - val;
    const fa = h(ta), fb = h(tb);
    if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
      const t = bisect(h, Math.min(ta, tb), Math.max(ta, tb), 1e-13);
      if (Number.isFinite(t)) {
        const r = piece.fn(t);
        return axis === 'y' ? r * Math.cos(t) : r * Math.sin(t);
      }
    }
    return u;
  }
  return u;
}

function boundaryIndex(region, pt) {
  for (let i = 0; i < region.len; i++) {
    const b = region.boundary[i];
    if (b === pt) return i;
  }
  return -1;
}

function scanCross(region, val, axis) {
  const { boundary, len, segPiece, pieces } = region;
  const out = [];
  for (let i = 0; i < len; i++) {
    const p = boundary[i];
    const q = boundary[(i + 1) % len];
    const pv = axis === 'y' ? p[1] : p[0];
    const qv = axis === 'y' ? q[1] : q[0];
    if ((pv <= val && qv > val) || (qv <= val && pv > val)) {
      const t = (val - pv) / (qv - pv);
      const u0 = axis === 'y' ? p[0] : p[1];
      const u1 = axis === 'y' ? q[0] : q[1];
      const u = u0 + t * (u1 - u0);
      const pi = segPiece[i];
      out.push({ u: refineCross(pieces[pi], p, q, val, axis, u, region), piece: pi });
    }
  }
  out.sort((a, b) => a.u - b.u);
  return out;
}

/**
 * 区域在给定坐标处的切片区间。
 * axis='x'：固定 x，返回 y 方向区间；axis='y'：固定 y，返回 x 方向区间。
 * keepDegenerate=true 时保留零宽度区间（用于可视化网格）。
 */
export function slicesAt(region, v, axis, keepDegenerate = false) {
  const { kind } = region;
  if (axis === 'x') {
    if (kind === 'rect') {
      if (v < region.a || v > region.b) return [];
      return [{ lo: region.c, hi: region.d, lPiece: 0, rPiece: 2 }];
    }
    if (kind === 'xtype') {
      if (v < region.a || v > region.b) return [];
      const l = region.lo(v), h = region.hi(v);
      return h > l || keepDegenerate ? [{ lo: l, hi: h, lPiece: 0, rPiece: 2 }] : [];
    }
  } else {
    if (kind === 'rect') {
      if (v < region.c || v > region.d) return [];
      return [{ lo: region.a, hi: region.b, lPiece: 3, rPiece: 1 }];
    }
    if (kind === 'ytype') {
      if (v < region.c || v > region.d) return [];
      const l = region.lo(v), h = region.hi(v);
      return h > l || keepDegenerate ? [{ lo: l, hi: h, lPiece: 0, rPiece: 2 }] : [];
    }
  }
  const cr = scanCross(region, v, axis);
  const ivs = [];
  for (let i = 0; i + 1 < cr.length; i += 2) {
    if (cr[i + 1].u - cr[i].u > 1e-12 || keepDegenerate) {
      ivs.push({ lo: cr[i].u, hi: cr[i + 1].u, lPiece: cr[i].piece, rPiece: cr[i + 1].piece });
    }
  }
  return ivs;
}

/* ------------------------------ 边界函数（次序交换用） ------------------------------ */
function numericBound(piece, outer, v, side) {
  // 在该边界段上求 inner 坐标：dep(outer) = v
  const pts = piece.pts;
  if (!pts || pts.length < 2) return NaN;
  const dep = piece.type === 'curveY' ? 'y' : piece.type === 'curveX' ? 'x' : null;
  const inner = outer === 'x' ? 'y' : 'x';
  const roots = [];
  if (dep) {
    const g = (u) => piece.fn(u) - v;
    // 沿自变量方向扫描
    const M = 240;
    const a = outer === 'y' ? pts[0][0] : pts[0][1];
    const b = outer === 'y' ? pts[pts.length - 1][0] : pts[pts.length - 1][1];
    const lo = Math.min(a, b), hi = Math.max(a, b);
    let prev = g(lo);
    for (let i = 1; i <= M; i++) {
      const u = lo + ((hi - lo) * i) / M;
      const cur = g(u);
      if (Number.isFinite(prev) && Number.isFinite(cur) && prev * cur <= 0) {
        const r = bisect(g, lo + ((hi - lo) * (i - 1)) / M, u, 1e-13);
        if (Number.isFinite(r)) roots.push(r);
      }
      prev = cur;
    }
  } else if (piece.type === 'polar') {
    const th = piece.pts.map((p) => Math.atan2(p[1], p[0]));
    const a = th[0], b = th[th.length - 1];
    const h = outer === 'y' ? (t) => piece.fn(t) * Math.sin(t) - v : (t) => piece.fn(t) * Math.cos(t) - v;
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const M = 240;
    let prev = h(lo);
    for (let i = 1; i <= M; i++) {
      const u = lo + ((hi - lo) * i) / M;
      const cur = h(u);
      if (Number.isFinite(prev) && Number.isFinite(cur) && prev * cur <= 0) {
        const t = bisect(h, lo + ((hi - lo) * (i - 1)) / M, u, 1e-13);
        if (Number.isFinite(t)) roots.push(outer === 'y' ? piece.fn(t) * Math.cos(t) : piece.fn(t) * Math.sin(t));
      }
      prev = cur;
    }
  } else if (piece.type === 'line') {
    const { P, Q } = piece;
    const o0 = outer === 'x' ? P[0] : P[1];
    const o1 = outer === 'x' ? Q[0] : Q[1];
    const i0 = outer === 'x' ? P[1] : P[0];
    const i1 = outer === 'x' ? Q[1] : Q[0];
    if (Math.abs(o1 - o0) < 1e-14) return i0;
    return i0 + ((v - o0) * (i1 - i0)) / (o1 - o0);
  }
  if (!roots.length) return NaN;
  roots.sort((p, q) => p - q);
  void inner;
  return side === 'lo' ? roots[0] : roots[roots.length - 1];
}

function pieceBound(region, pieceIdx, outer, vmid, uAtVmid, side) {
  const p = region.pieces[pieceIdx];
  const inner = outer === 'x' ? 'y' : 'x';
  if (!p) return { fn: () => uAtVmid, tex: numLatex(uAtVmid), exact: false, symbolic: false };
  if (p.type === 'const') {
    if (p.axis === inner) return { fn: () => p.value, tex: numLatex(p.value), exact: true, symbolic: true, kind: 'const' };
    return { fn: () => uAtVmid, tex: numLatex(uAtVmid), exact: false, symbolic: false };
  }
  if (p.type === 'line') {
    const { P, Q } = p;
    const o0 = outer === 'x' ? P[0] : P[1];
    const o1 = outer === 'x' ? Q[0] : Q[1];
    const i0 = outer === 'x' ? P[1] : P[0];
    const i1 = outer === 'x' ? Q[1] : Q[0];
    if (Math.abs(o1 - o0) < 1e-14) return { fn: () => i0, tex: numLatex(i0), exact: true, symbolic: true, kind: 'const' };
    const k = (i1 - i0) / (o1 - o0);
    const b0 = i0 - k * o0;
    const ast = simplify(bin('+', bin('*', num(k), vr(outer)), num(b0)));
    return {
      fn: (v) => k * v + b0,
      tex: toLatex(ast),
      exact: true, symbolic: true, kind: 'line',
    };
  }
  if (p.type === 'curveY' && outer === 'x') {
    return { fn: (v) => p.fn(v), tex: p.c.latex, exact: true, symbolic: true, kind: 'curve' };
  }
  if (p.type === 'curveX' && outer === 'y') {
    return { fn: (v) => p.fn(v), tex: p.c.latex, exact: true, symbolic: true, kind: 'curve' };
  }
  // 需要反解
  const sv = p.type === 'curveY' ? 'x' : p.type === 'curveX' ? 'y' : null;
  const numAt = numericBound(p, outer, vmid, side);
  if (sv) {
    const cands = symbolicInverse(p.c.ast, sv, outer);
    let best = null;
    let bestErr = Infinity;
    for (const ast of cands) {
      const val = evalAST(ast, { [outer]: vmid });
      const err = Math.abs(val - numAt);
      if (Number.isFinite(err) && err < bestErr) { bestErr = err; best = ast; }
    }
    if (best && bestErr < 1e-6 * (1 + Math.abs(numAt))) {
      return {
        fn: (v) => evalAST(best, { [outer]: v }),
        tex: toLatex(best),
        exact: true, symbolic: true, kind: 'inverse',
      };
    }
  }
  const label = side === 'lo' ? '\\varphi_{1}' : '\\varphi_{2}';
  return {
    fn: (v) => {
      const r = numericBound(p, outer, v, side);
      return Number.isFinite(r) ? r : numAt;
    },
    tex: `${label}\\left(${outer}\\right)`,
    exact: false, symbolic: false, kind: 'numeric',
  };
}

/* ------------------------------ 积分次序描述 ------------------------------ */
function deriveOrder(region, outer) {
  const bb = region.bbox;
  const lo0 = outer === 'x' ? bb.xmin : bb.ymin;
  const hi0 = outer === 'x' ? bb.xmax : bb.ymax;
  const K = 600;
  const keyAt = (v) => slicesAt(region, v, outer).map((iv) => `${iv.lPiece}>${iv.rPiece}`).join('|');
  const vs = [];
  const keys = [];
  for (let k = 0; k < K; k++) {
    const v = lo0 + ((k + 0.5) * (hi0 - lo0)) / K;
    vs.push(v);
    keys.push(keyAt(v));
  }
  const groups = [];
  let s = 0;
  for (let k = 1; k <= K; k++) {
    if (k === K || keys[k] !== keys[s]) {
      if (keys[s] !== '') groups.push({ k0: s, k1: k - 1, key: keys[s] });
      s = k;
    }
  }
  const bounds = [];
  for (let g = 0; g < groups.length - 1; g++) {
    const a = vs[groups[g].k1];
    const b = vs[groups[g + 1].k0];
    const keyA = groups[g].key;
    let lo = a, hi = b;
    for (let it = 0; it < 46; it++) {
      const mid = (lo + hi) / 2;
      if (keyAt(mid) === keyA) lo = mid; else hi = mid;
    }
    bounds.push((lo + hi) / 2);
  }
  const segments = [];
  groups.forEach((grp, gi) => {
    const lo = gi === 0 ? lo0 : bounds[gi - 1];
    const hi = gi === groups.length - 1 ? hi0 : bounds[gi];
    const vmid = vs[Math.floor((grp.k0 + grp.k1) / 2)];
    const ivs = slicesAt(region, vmid, outer);
    const intervals = ivs.map((iv) => ({
      L: pieceBound(region, iv.lPiece, outer, vmid, iv.lo, 'lo'),
      R: pieceBound(region, iv.rPiece, outer, vmid, iv.hi, 'hi'),
    }));
    if (intervals.length) segments.push({ lo, hi, intervals });
  });
  return { outer, inner: outer === 'x' ? 'y' : 'x', segments, derived: true };
}

/**
 * 描述区域在指定次序下的累次积分。
 * order: 'yx'（先 y 后 x，∫dx∫dy）| 'xy'（先 x 后 y，∫dy∫dx）| 'polar'（∫dθ∫r dr）
 */
export function describeOrder(region, order) {
  const { kind } = region;
  if (kind === 'polar') {
    if (order !== 'polar') throw new Error('极坐标区域请使用极坐标次序');
    return {
      outer: 'theta', inner: 'r', derived: false,
      segments: [{
        lo: region.alpha, hi: region.beta,
        loTex: numLatex(region.alpha), hiTex: numLatex(region.beta),
        intervals: [{
          L: { fn: (t) => region.lo(t), tex: region.loC.latex, exact: true, symbolic: true },
          R: { fn: (t) => region.hi(t), tex: region.hiC.latex, exact: true, symbolic: true },
        }],
      }],
    };
  }
  const outer = order === 'yx' ? 'x' : 'y';
  const inner = outer === 'x' ? 'y' : 'x';
  if (kind === 'rect') {
    const [a, b, c, d] = [region.a, region.b, region.c, region.d];
    const seg = outer === 'x'
      ? { lo: a, hi: b, intervals: [{ L: { fn: () => c, tex: numLatex(c), exact: true, symbolic: true }, R: { fn: () => d, tex: numLatex(d), exact: true, symbolic: true } }] }
      : { lo: c, hi: d, intervals: [{ L: { fn: () => a, tex: numLatex(a), exact: true, symbolic: true }, R: { fn: () => b, tex: numLatex(b), exact: true, symbolic: true } }] };
    return { outer, inner, derived: false, segments: [seg] };
  }
  if (kind === 'xtype' && outer === 'x') {
    return {
      outer, inner, derived: false,
      segments: [{
        lo: region.a, hi: region.b,
        intervals: [{
          L: { fn: (x) => region.lo(x), tex: region.loC.latex, exact: true, symbolic: true },
          R: { fn: (x) => region.hi(x), tex: region.hiC.latex, exact: true, symbolic: true },
        }],
      }],
    };
  }
  if (kind === 'ytype' && outer === 'y') {
    return {
      outer, inner, derived: false,
      segments: [{
        lo: region.c, hi: region.d,
        intervals: [{
          L: { fn: (y) => region.lo(y), tex: region.loC.latex, exact: true, symbolic: true },
          R: { fn: (y) => region.hi(y), tex: region.hiC.latex, exact: true, symbolic: true },
        }],
      }],
    };
  }
  const d = deriveOrder(region, outer);
  d.segments.forEach((s) => {
    s.loTex = numLatex(s.lo);
    s.hiTex = numLatex(s.hi);
  });
  return d;
}

/** 把次序描述写成 LaTeX 累次积分 */
export function orderLatex(desc, integrandTex = 'f(x,y)') {
  const parts = desc.segments.map((seg) => {
    const inner = seg.intervals.map((iv) => {
      if (desc.outer === 'theta') {
        return `\\int_{${iv.L.tex}}^{${iv.R.tex}} ${integrandTex}\\,r\\,\\mathrm{d}r`;
      }
      return `\\int_{${iv.L.tex}}^{${iv.R.tex}} ${integrandTex}\\,\\mathrm{d}${desc.inner}`;
    }).join(' + ');
    const lo = seg.loTex ?? numLatex(seg.lo);
    const hi = seg.hiTex ?? numLatex(seg.hi);
    const body = seg.intervals.length > 1 ? `\\left(${inner}\\right)` : inner;
    return `\\int_{${lo}}^{${hi}} \\mathrm{d}${desc.outer}\\,${body}`;
  });
  return parts.join(' + ');
}

/** 按次序描述对被积函数做二重积分（嵌套高斯求积） */
export function integrateOrder(desc, f, outerPanels = 160, innerPanels = 48) {
  let total = 0;
  for (const seg of desc.segments) {
    total += integrateGL((v) => {
      let s = 0;
      for (const iv of seg.intervals) {
        const lo = iv.L.fn(v);
        const hi = iv.R.fn(v);
        if (!(hi > lo)) continue;
        if (desc.outer === 'theta') {
          const c = Math.cos(v), sn = Math.sin(v);
          s += integrateGL((r) => f(r * c, r * sn) * r, lo, hi, innerPanels);
        } else if (desc.outer === 'x') {
          s += integrateGL((y) => f(v, y), lo, hi, innerPanels);
        } else {
          s += integrateGL((x) => f(x, v), lo, hi, innerPanels);
        }
      }
      return s;
    }, seg.lo, seg.hi, outerPanels);
  }
  return total;
}

/* ------------------------------ 网格划分（可视化用） ------------------------------ */
function quadArea(c) {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const p = c[i];
    const q = c[(i + 1) % 4];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

/**
 * 把区域按指定方向切成 n 条带、每条带再切成 m 个小单元。
 * dir: 'x'（竖直条带，先 y 后 x）| 'y'（水平条带，先 x 后 y）| 'theta'（极坐标）
 * 返回 { cells: [{corners:[[x,y]×4], sample:[x,y], area}], strips: [{v, ivs}] }
 */
export function partitionCells(region, dir, n, m) {
  const cells = [];
  const strips = [];
  if (dir === 'theta') {
    const { alpha, beta, lo, hi } = region;
    const th = [];
    for (let i = 0; i <= n; i++) th.push(alpha + ((beta - alpha) * i) / n);
    for (let i = 0; i < n; i++) {
      const t0 = th[i], t1 = th[i + 1];
      const r0 = lo(t0), r1 = hi(t0);
      const s0 = lo(t1), s1 = hi(t1);
      const ivs = [];
      for (let j = 0; j < m; j++) {
        const u0 = j / m, u1 = (j + 1) / m;
        const a0 = r0 + (r1 - r0) * u0, a1 = r0 + (r1 - r0) * u1;
        const b0 = s0 + (s1 - s0) * u0, b1 = s0 + (s1 - s0) * u1;
        const corners = [
          [a0 * Math.cos(t0), a0 * Math.sin(t0)],
          [b0 * Math.cos(t1), b0 * Math.sin(t1)],
          [b1 * Math.cos(t1), b1 * Math.sin(t1)],
          [a1 * Math.cos(t0), a1 * Math.sin(t0)],
        ];
        const area = quadArea(corners);
        cells.push({ corners, sample: corners[0], area, strip: i, sub: j });
        ivs.push([a0, a1]);
      }
      strips.push({ v: t0, ivs: [[r0, r1]] });
    }
    return { cells, strips };
  }
  const bb = region.bbox;
  const lo0 = dir === 'x' ? bb.xmin : bb.ymin;
  const hi0 = dir === 'x' ? bb.xmax : bb.ymax;
  const vs = [];
  for (let i = 0; i <= n; i++) vs.push(lo0 + ((hi0 - lo0) * i) / n);
  const sliceCache = vs.map((v) => slicesAt(region, v, dir, true));
  for (let i = 0; i < n; i++) {
    const v0 = vs[i], v1 = vs[i + 1];
    const ivs0 = sliceCache[i];
    const ivs1 = sliceCache[i + 1];
    const same = ivs0.length === ivs1.length && ivs0.every((iv, j) => iv.lPiece === ivs1[j].lPiece && iv.rPiece === ivs1[j].rPiece);
    strips.push({ v: v0, v1, ivs: ivs0 });
    for (let j = 0; j < ivs0.length; j++) {
      const A = ivs0[j];
      const B = same ? ivs1[j] : A;
      for (let k = 0; k < m; k++) {
        const u0 = k / m, u1 = (k + 1) / m;
        const a0 = A.lo + (A.hi - A.lo) * u0, a1 = A.lo + (A.hi - A.lo) * u1;
        const b0 = B.lo + (B.hi - B.lo) * u0, b1 = B.lo + (B.hi - B.lo) * u1;
        const corners = dir === 'x'
          ? [[v0, a0], [v1, b0], [v1, b1], [v0, a1]]
          : [[a0, v0], [b0, v1], [b1, v1], [a1, v0]];
        const area = quadArea(corners);
        if (area > 1e-14) cells.push({ corners, sample: corners[0], area, strip: i, sub: k });
      }
    }
  }
  return { cells, strips };
}

/** 生成覆盖区域的参数网格（用于曲面），返回若干 patch：{rows: [[ [x,y], ... ]]} */
export function regionPatches(region, dir, n, m) {
  const patches = [];
  if (dir === 'theta') {
    const { alpha, beta, lo, hi } = region;
    const rows = [];
    for (let i = 0; i <= n; i++) {
      const t = alpha + ((beta - alpha) * i) / n;
      const r0 = lo(t), r1 = hi(t);
      const row = [];
      for (let j = 0; j <= m; j++) {
        const r = r0 + ((r1 - r0) * j) / m;
        row.push([r * Math.cos(t), r * Math.sin(t)]);
      }
      rows.push(row);
    }
    patches.push({ rows });
    return patches;
  }
  const bb = region.bbox;
  const lo0 = dir === 'x' ? bb.xmin : bb.ymin;
  const hi0 = dir === 'x' ? bb.xmax : bb.ymax;
  const slices = [];
  for (let i = 0; i <= n; i++) {
    const v = lo0 + ((hi0 - lo0) * i) / n;
    slices.push(slicesAt(region, v, dir, true).map((iv) => {
      const row = [];
      for (let j = 0; j <= m; j++) {
        const u = iv.lo + ((iv.hi - iv.lo) * j) / m;
        row.push(dir === 'x' ? [v, u] : [u, v]);
      }
      return { key: `${iv.lPiece}>${iv.rPiece}`, row };
    }));
  }
  // 把相邻且结构一致的条带合并成一张网格
  let open = [];
  for (let i = 0; i <= n; i++) {
    const cur = slices[i];
    const sig = cur.map((s) => s.key).join('|');
    if (open.length && open[0].sig !== sig) {
      patches.push(...open.map((o) => ({ rows: o.rows })));
      open = [];
    }
    if (!open.length) open = cur.map((s) => ({ sig, rows: [] }));
    cur.forEach((s, j) => open[j].rows.push(s.row));
  }
  if (open.length) patches.push(...open.map((o) => ({ rows: o.rows })));
  return patches;
}
