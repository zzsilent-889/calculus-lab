// 模型、参数校验、表达式和区域计算。本文件从已编译的组件拆分整理，保留其内部变量名。与其他组件共用闭包，详见 tools/studio-frame.mjs。
var Cn = ["graph", "double", "solid", "series", "space", "mean"], nl = { graph: "函数绘图", solid: "旋转体体积", double: "\
二重积分与换序", series: "泰勒级数逼近", space: "空间直线与平面", mean: "微分中值定理" }, Gc = { graph: "\
函数绘图", solid: "旋转体", double: "二重积分", series: "泰勒级数", space: "空间几何", mean: "中值定理" }, y0 = {
graph: { f: "2sin(kx)", g: "", h: "", p: "", count: 1, hidden: 0, k: 1, a: "-2π", b: "2π", low: "-4", high: "4", scale: "auto", point: 1,
trace: true }, solid: { f: "1 + 0.5sin(x)", g: "0.4", a: "0", b: "2pi", axis: "x", shell: false, slice: 0.3, angle: 300, k: 1, flat: false,
show: true, mesh: true }, double: { f: "sqrt(x)", g: "x^2", a: "0", b: "1", h: "x + y", outer: "x", swapped: false, pos: 0.46, k: 1 },
series: { f: "sin(x)", c: "0", n: 5, span: 5, point: 2.4, k: 1, history: true, errorMode: false }, space: { n: [1, 1, 2], d: 1, p: [
-1, -0.6, 2], u: [1, 1, -2], t: 1.31, normal: true, foot: true }, mean: { f: "x^2", a: "0", b: "3", k: 1, rolle: false, pos: 0.36,
markers: true } }, Vc = { graph: [["正弦与频率", {}], ["正弦与余弦", { f: "sin(x)", g: "cos(x)", count: 2, point: Math.PI /
4 }], ["直线与抛物线", { f: "x^2-2", g: "x", count: 2, a: "-3", b: "3", point: 2 }], ["反比例函数", { f: "1/x", a: "-5",
b: "5", scale: "custom", low: "-4", high: "4" }], ["指数与对数", { f: "e^x", g: "ln(x)", h: "x", count: 3, a: "-3", b: "4", scale: "\
equal", point: 1 }], ["根式与绝对值", { f: "sqrt(x)", g: "abs(x)", count: 2, a: "-2", b: "5" }], ["正切与渐近线", { f: "\
tan(x)", a: "-π", b: "π", scale: "custom", low: "-5", high: "5" }]], solid: [["正弦曲面", {}], ["根式与直线", { f: "sqr\
t(x)", g: "x/4", b: "4", angle: 270, slice: 0.625 }], ["旋转抛物体", { f: "sqrt(x)", g: "0", b: "4" }], ["圆锥", { f: "x/2",
g: "0", a: "0", b: "4" }], ["球体", { f: "sqrt(4-x^2)", g: "0", a: "-2", b: "2" }], ["圆环体", { f: "sqrt(1-(x-2)^2)", g: "-s\
qrt(1-(x-2)^2)", a: "1", b: "3", axis: "y", shell: true }], ["可调振幅", { f: "1.2 + k*sin(x)", g: "0", a: "0", b: "2pi", k: 0.7 }],
["空心圆柱", { f: "2", g: "1", a: "0", b: "5" }]], double: [["根式与抛物线", {}], ["三角形区域", { f: "1-x", g: "0",
h: "1" }], ["单位上半圆", { f: "sqrt(1-x^2)", g: "0", a: "-1", h: "y" }], ["分段换序", { f: "x", g: "x-1", a: "0", b: "2",
h: "x^2+y", swapped: true }], ["多段水平切片", { f: "1", g: "(x^2-1)^2", a: "-sqrt(2)", b: "sqrt(2)", h: "1", swapped: true }],
["横向抛物线", { f: "2-y", g: "y^2", a: "-2", b: "1", h: "x+y", outer: "y" }], ["参数曲线", { f: "k*x", g: "x^2", a: "0",
b: "2", h: "x*y", k: 2 }]], series: [["正弦函数", {}], ["指数函数", { f: "exp(x)", span: 3, n: 4 }], ["余弦函数", { f: "\
cos(x)", n: 4 }], ["自然对数", { f: "ln(1+x)", span: 1.6, point: 0.7 }], ["几何级数", { f: "1/(1-x)", span: 1.5, point: 0.8,
n: 6 }], ["反正切函数", { f: "atan(x)", span: 1.8, point: 0.8 }], ["非零展开点", { f: "sqrt(x)", c: "1", span: 1.8, point: 1.8,
n: 3 }], ["可调频率", { f: "sin(k*x)", k: 2, span: 3, point: 1.2, n: 7 }]], space: [["斜交直线", {}], ["垂直相交", { n: [
1, 1, 2], d: 0, p: [1, 1, 2], u: [-1, -1, -2], t: 0.45 }], ["平行直线", { n: [0, 0, 1], d: 0, p: [-1, -1, 1.5], u: [2, 1, 0] }],
["平面内直线", { n: [1, 1, 1], d: 1, p: [0, 1, 0], u: [1, 0, -1] }], ["坐标平面", { n: [0, 0, 1], d: 0, p: [1, -1, 2], u: [
-1, 0, -2] }]], mean: [["二次函数", {}], ["罗尔 · 正弦曲线", { rolle: true, f: "sin(x)", b: "pi" }], ["罗尔 · 三次函数",
{ rolle: true, f: "x^3-x", a: "-1", b: "1", pos: 0.3 }], ["拉格朗日 · 对数", { f: "ln(x)", a: "1", b: "5" }], ["拉格朗日 · 指数",
{ f: "exp(x)", a: "-1", b: "2" }], ["多解区间", { f: "sin(k*x)", k: 2, b: "2pi" }], ["斜率恒定", { f: "2x+1", a: "-1", b: "\
2" }]] }, mv = { count: [1, 4], hidden: [0, 15], angle: [0, 360], slice: [0, 1], pos: [0, 1], k: [-10, 10], n: [0, 24], span: [0.25,
20], point: [-1e6, 1e6], t: [-1e5, 1e5] };
function Q2(e, a) {
  if (!Cn.includes(e) || !a || typeof a != "object") throw Error("实验文件格式不正确");
  let t = a, l = {};
  for (let [r, u] of Object.entries(y0[e])) {
    let n = t[r], o = typeof n == typeof u;
    if (Array.isArray(u) && (o = Array.isArray(n) && n.length === 3 && n.every((s) => Number.isFinite(s) && Math.abs(s) <= 1e5)), typeof n ==
    "number") {
      let [s, i] = mv[r] || [-1e5, 1e5];
      o = o && Number.isFinite(n) && n >= s && n <= i, ["n", "count", "hidden"].includes(r) && (o = o && Number.isInteger(n));
    }
    if (typeof n == "string" && (o = o && n.length <= 150), (r === "axis" || r === "outer") && (o = n === "x" || n === "y"), r ===
    "scale" && (o = n === "auto" || n === "equal" || n === "custom"), !o) throw Error("参数「" + r + "」无效，请检查实验文件");
    l[r] = n;
  }
  return l;
}
function Xc(e) {
  if (e.length > 5e4) throw Error("文件过大，请选择本实验室导出的 JSON");
  let a = JSON.parse(e);
  if (a?.version !== 1 || !Cn.includes(a?.id)) throw Error("仅支持微积分实验室导出的 JSON 文件");
  return { id: a.id, version: 1, model: Q2(a.id, a.model), name: String(a.name ?? "实验").slice(0, 48), time: Date.now() };
}
var Z2 = "calculus-lab.v1.";
function L0(e, a) {
  try {
    return JSON.parse(localStorage.getItem(Z2 + e) ?? "null") ?? a;
  } catch {
    return a;
  }
}
function S0(e, a) {
  try {
    return localStorage.setItem(Z2 + e, JSON.stringify(a)), true;
  } catch {
    return false;
  }
}
function K2() {
  let e = L0("session", { id: "solid", models: y0 }), a = { ...y0 };
  for (let t of Cn) try {
    Object.assign(a, { [t]: Q2(t, e.models[t]) });
  } catch {
  }
  return { id: Cn.includes(e.id) ? e.id : "solid", models: a };
}
var Q1 = Ge(ft(), 1);
var Yc = { sin: Math.sin, cos: Math.cos, tan: (e) => Math.abs(Math.cos(e)) < 1e-15 ? NaN : Math.tan(e), ln: Math.log, log: Math.log,
sqrt: Math.sqrt, asin: Math.asin, acos: Math.acos, atan: Math.atan, abs: Math.abs, exp: Math.exp, sinh: Math.sinh, cosh: Math.cosh,
tanh: Math.tanh }, hv = { "²": "^2", "³": "^3", "⁴": "^4", π: "pi", "√": "sqrt", "×": "*", "·": "*", "÷": "/", "−": "-",
"（": "(", "）": ")" };
function pv(e, a) {
  let t = e.trim().toLowerCase().replace(/[²³⁴π√×·÷−（）]/g, (s) => hv[s]).replace(/\*\*/g, "^");
  if (!t) throw Error("请输入表达式");
  if (t.length > 150) throw Error("表达式请控制在 150 个字符内");
  let l = t.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|sinh|cosh|tanh|asin|acos|atan|sqrt|exp|abs|sin|cos|tan|log|ln|pi|[^\s]/g) || [],
  r = 0, u = () => l[r] || "", n = (s) => {
    let i = l[r++], d;
    if (i === "-" || i === "+") {
      let h = n(3);
      d = i === "-" ? { op: "neg", a: h } : h;
    } else if (i === "(" || Object.hasOwn(Yc, i)) {
      if (i !== "(" && l[r++] !== "(") throw Error("函数需要括号，如 " + i + "(x)");
      let h = n(0);
      if (l[r++] !== ")") throw Error("请检查括号是否配对");
      d = i === "(" ? h : { op: i, a: h };
    } else if (i === "pi" || i === "e" || i && a.includes(i)) d = { op: i };
    else if (i && Number.isFinite(Number(i))) d = { op: "num", n: Number(i) };
    else throw Error(i ? "无法识别「" + i + "」，可用 " + (a.split("").join("、") || "常数") + " 和常用数学函数" :
    "表达式未写完");
    for (; u() && u() !== ")"; ) {
      let h = u(), p = !["+", "-", "*", "/", "^"].includes(h), m = h === "+" || h === "-" ? 1 : h === "^" ? 4 : 2;
      if (m <= s) break;
      if (p || r++, p && /^[0-9.]/.test(h) && d.op === "num") throw Error("两个数字之间需要运算符");
      d = { op: p ? "*" : h, a: d, b: n(h === "^" ? 3 : m) };
    }
    return d;
  }, o = n(0);
  if (r !== l.length) throw Error("请检查多余的括号");
  return o;
}
var wn = (e) => Number.isFinite(e) ? e : NaN;
function Mn(e, a) {
  let { op: t, a: l, b: r, n: u } = e, n = l && Mn(l, a), o = r && Mn(r, a);
  switch (t) {
    case "x":
      return (s) => s;
    case "y":
      return (s, i = 0) => i;
    case "k":
      return () => a;
    case "num":
      return () => u;
    case "pi":
      return () => Math.PI;
    case "e":
      return () => Math.E;
    case "neg":
      return (s, i) => -n(s, i);
    case "+":
      return (s, i) => wn(n(s, i) + o(s, i));
    case "-":
      return (s, i) => wn(n(s, i) - o(s, i));
    case "*":
      return (s, i) => wn(n(s, i) * o(s, i));
    case "/":
      return (s, i) => wn(n(s, i) / o(s, i));
    case "^":
      return (s, i) => {
        let d = n(s, i);
        return Number.isFinite(d) ? wn(Math.pow(d, o(s, i))) : NaN;
      };
    default: {
      let s = Yc[t];
      return (i, d) => wn(s(n(i, d)));
    }
  }
}
var ue = (e, a = 6) => Number.isFinite(e) ? e ? Math.abs(e) < 1e-5 || Math.abs(e) >= 1e7 ? e.toExponential(Math.min(a, 5)).replace(
/\.?0+e/, "e") : String(+e.toPrecision(a)) : "0" : "—", ua = (e, a = 6) => {
  if (e && Number.isFinite(e)) for (let t of [1, 2, 3, 4, 6, 8, 12]) {
    let l = Math.round(e * t / Math.PI);
    if (l !== 0 && Math.abs(l) < 101 && Math.abs(e - l * Math.PI / t) < 1e-14) {
      let r = (Math.abs(l) === 1 ? "" : Math.abs(l)) + "\\pi";
      return (e < 0 ? "-" : "") + (t === 1 ? r : "\\frac{" + r + "}{" + t + "}");
    }
  }
  return ue(e, a).replace(/e\+?(-?\d+)/, "\\cdot 10^{$1}");
};
function Lt(e, a = 0) {
  let { op: t, a: l, b: r, n: u } = e, n = t === "+" || t === "-" ? 1 : t === "*" ? 2 : t === "neg" ? 3 : t === "^" ? 4 : 5, o = "";
  switch (t) {
    case "pi":
      o = "\\pi ";
      break;
    case "num":
      o = ua(u, 14);
      break;
    case "neg":
      o = "-" + Lt(l, 3);
      break;
    case "+":
    case "-":
      o = Lt(l, n) + t + Lt(r, t === "-" ? 2 : 1);
      break;
    case "*":
      o = Lt(l, 2) + (["num", "neg"].includes(r.op) ? "\\cdot " : "\\,") + Lt(r, 2);
      break;
    case "/":
      o = "\\frac{" + Lt(l) + "}{" + Lt(r) + "}";
      break;
    case "^":
      o = "{" + Lt(l, 5) + "}^{" + Lt(r) + "}";
      break;
    case "sqrt":
      o = "\\sqrt{" + Lt(l) + "}";
      break;
    case "abs":
      o = "\\left|" + Lt(l) + "\\right|";
      break;
    default:
      o = l ? "\\operatorname{" + t + "}\\left(" + Lt(l) + "\\right)" : t;
  }
  return n < a ? "\\left(" + o + "\\right)" : o;
}
function _c(e, a, t, l) {
  let r = (y) => [y, ...Array(l).fill(0)], u = (y, w, C = 1) => y.map((T, A) => T + C * w[A]), n = (y, w) => {
    let C = r(0);
    for (let T = 0; T <= l; T++) for (let A = 0; A <= T; A++) C[T] += y[A] * w[T - A];
    return C;
  }, o = () => {
    throw Error("此点无法展开或求导，请检查定义域与可导性");
  }, s = (y, w) => {
    w[0] === 0 && o();
    let C = r(0);
    for (let T = 0; T <= l; T++) {
      let A = y[T];
      for (let z = 1; z <= T; z++) A -= w[z] * C[T - z];
      C[T] = A / w[0];
    }
    return C;
  }, i = (y) => y.map((w, C) => C === l ? 0 : (C + 1) * y[C + 1]), d = (y, w) => y.map((C, T) => T ? y[T - 1] / T : w), h = (y) => d(
  s(i(y), y), Math.log(y[0])), p = (y) => {
    let w = r(Math.exp(y[0]));
    for (let C = 1; C <= l; C++) for (let T = 1; T <= C; T++) w[C] += T * y[T] * w[C - T] / C;
    return w;
  }, m = (y, w) => {
    let C = r((w ? Math.sinh : Math.sin)(y[0])), T = r((w ? Math.cosh : Math.cos)(y[0]));
    for (let A = 1; A <= l; A++) for (let z = 1; z <= A; z++) C[A] += z * y[z] * T[A - z] / A, T[A] += (w ? 1 : -1) * z * y[z] * C[A -
    z] / A;
    return [C, T];
  }, v = r(1), M = (y, w) => {
    if (Number.isSafeInteger(w)) {
      if (w < 0) return s(v, M(y, -w));
      let C = v;
      for (; w > 0; ) w % 2 && (C = n(C, y)), w = Math.floor(w / 2), w && (y = n(y, y));
      return C;
    }
    return y[0] <= 0 && o(), p(h(y).map((C) => C * w));
  };
  function S(y) {
    return y.op === "x" || !!y.a && S(y.a) || !!y.b && S(y.b);
  }
  let b = (y) => {
    let { op: w } = y;
    if (!S(y)) return r(Mn(y, t)(a));
    if (w === "x") {
      let A = r(a);
      return l && (A[1] = 1), A;
    }
    let C = b(y.a), T = y.b && b(y.b);
    switch (w) {
      case "neg":
        return C.map((A) => -A);
      case "+":
        return u(C, T);
      case "-":
        return u(C, T, -1);
      case "*":
        return n(C, T);
      case "/":
        return s(C, T);
      case "^":
        return S(y.b) ? p(n(h(C), T)) : M(C, T[0]);
      case "ln":
      case "log":
        return h(C);
      case "exp":
        return p(C);
      case "sqrt":
        return M(C, 0.5);
      case "abs":
        return C[0] === 0 && o(), C.map((A) => A * Math.sign(C[0]));
      case "asin":
      case "acos":
      case "atan": {
        let A = w === "atan" ? u(v, n(C, C)) : M(u(v, n(C, C), -1), 0.5);
        return d(s(i(C), A).map((z) => w === "acos" ? -z : z), Yc[w](C[0]));
      }
      default: {
        let [A, z] = m(C, w.endsWith("h"));
        return w.startsWith("tan") && Math.abs(z[0]) < 1e-15 && o(), w.startsWith("sin") ? A : w.startsWith("cos") ? z : s(A, z);
      }
    }
  }, x = b(e);
  return x.every(Number.isFinite) || o(), x;
}
function jt(e, a = 1, t = "xk") {
  let l = pv(e, t), r = Mn(l, a);
  return { fn: r, tex: Lt(l), k: a, ast: l, coefficients: (u, n) => _c(l, u, a, n), d: (u) => {
    try {
      return Number.isFinite(r(u)) ? _c(l, u, a, 1)[1] : NaN;
    } catch {
      return NaN;
    }
  } };
}
function Ga(e) {
  let a = jt(e, 1, "").fn(0);
  if (!Number.isFinite(a) || Math.abs(a) > 1e5) throw Error("请用绝对值不超过 100000 的有限实数");
  return a;
}
function W2(e, a, t) {
  let l = 0;
  for (let r = e.length - 1; r >= 0; r--) l = l * (t - a) + e[r];
  return l;
}
function J2(e, a = e.ast) {
  let t = (l) => {
    if (!l.a) return l.op === "x" ? 1 : 0;
    let r = t(l.a), u = l.b ? t(l.b) : 0;
    if (!r && !u) return 0;
    if (l.op === "neg" || l.op === "+" || l.op === "-") return Math.max(r, u);
    if (l.op === "*") return r + u;
    if (l.op === "/" && u === 0) return r;
    if (l.op === "^" && !u) {
      let n = Mn(l.b, e.k)(0);
      if (n === 2 || n === 1) return r * n;
    }
    return 1 / 0;
  };
  if (!(t(a) > 2)) try {
    return _c(a, 0, e.k, 2);
  } catch {
    return;
  }
}
function $2(e) {
  function a(l) {
    if ((l.op === "sin" || l.op === "cos") && l.a?.op === "x") return { base: 0, amp: 1, func: l.op };
    if (!l.a) return l.op === "x" ? void 0 : { base: Mn(l, e.k)(0), amp: 0, func: "" };
    let r = a(l.a);
    if (!r) return;
    let u = (o, s) => ({ base: o.base * s, amp: o.amp * s, func: o.func });
    if (l.op === "neg") return u(r, -1);
    let n = l.b && a(l.b);
    if (!(!n || r.amp && n.amp)) {
      if (l.op === "*") return r.amp ? u(r, n.base) : u(n, r.base);
      if (l.op === "/" && !n.amp && n.base) return u(r, 1 / n.base);
      if (l.op === "+" || l.op === "-") {
        let o = l.op === "+" ? 1 : -1;
        return { base: r.base + o * n.base, amp: r.amp + o * n.amp, func: r.func || n.func };
      }
    }
  }
  let t = a(e.ast);
  return t?.amp ? t : void 0;
}
var aa = (e, a, t) => e + (a - e) * t, Ue = (e, a, t) => Math.max(a, Math.min(t, e));
function Qt(e, a = 1e-10) {
  let t = e.filter(Number.isFinite).sort((l, r) => l - r);
  return t.filter((l, r) => !r || l - t[r - 1] > a);
}
var Aa = (e, a, t) => Array.from({ length: t + 1 }, (l, r) => r === t ? a : aa(e, a, r / t)), Ol = (e, a, t, l = 0) => e >= a - l &&
e <= t + l;
function In(e, a) {
  if (a - e < 1e-7) throw Error("右端点 b 需大于 a，区间长度至少为 10⁻⁷");
  return [e, a];
}
function hi(e, a, t, l = 0) {
  let r = e(t) > e(a);
  for (let u = 0; u < 55; u++) {
    let n = (a + t) / 2, o = e(n);
    if (o === l) return n;
    if (o < l === r ? a = n : t = n, t - a < 3e-14 * (1 + Math.abs(n))) break;
  }
  return (a + t) / 2;
}
function jc(e, a, t) {
  let l = 0.6180339887498949, r = aa(a, t, 1 - l), u = aa(a, t, l), n = e(r), o = e(u);
  for (let s = 0; s < 68; s++) n <= o ? (t = u, u = r, o = n, r = aa(a, t, 1 - l), n = e(r)) : (a = r, r = u, n = o, u = aa(a, t, l),
  o = e(u));
  return (a + t) / 2;
}
function Nl(e, a = "函数在区间内未定义，请检查输入与定义域") {
  if (!Number.isFinite(e)) throw Error(a);
  return e;
}
function pi(e, a, t, l = 512) {
  let r = Aa(a, t, l), u = r.map((s) => Nl(e(s))), n = Math.max(...u) - Math.min(...u), o = Math.max(1, ...u.map(Math.abs));
  if (o > 1e12) throw Error("函数值过大或靠近奇点，请缩小范围");
  if (n > 1e-11 * o) for (let s = 0; s < l; s++) {
    if (Math.abs(u[s + 1] - u[s]) < n * 0.1) continue;
    let i = r[s], d = r[s + 1], h = u[s], p = u[s + 1];
    for (let m = 0; m < 26; m++) {
      let v = (i + d) / 2, M = Nl(e(v));
      Math.abs(M - h) > Math.abs(M - p) ? (d = v, p = M) : (i = v, h = M);
    }
    if (Math.abs(p - h) > n * 0.03) throw Error("发现疑似间断点或奇点，请改选连续区间");
  }
  return { x: r, y: u, spread: n };
}
function Br(e, a, t, l = 640, r = 1e-9) {
  let u = Aa(a, t, l), n = u.map((s) => e(s)), o = [];
  for (let s = 0; s <= l; s++) if (Number.isFinite(n[s])) {
    if (n[s] === 0) {
      (s === 0 || n[s - 1] !== 0) && o.push(u[s]);
      continue;
    }
    if (s > 0 && n[s] * n[s - 1] < 0) {
      let i = hi(e, u[s - 1], u[s]);
      Math.abs(e(i)) <= r * 10 && o.push(i);
    }
    if (s > 0 && s < l && Math.abs(n[s]) < Math.abs(n[s - 1]) && Math.abs(n[s]) <= Math.abs(n[s + 1])) {
      let i = jc((d) => Math.abs(e(d)), u[s - 1], u[s + 1]);
      Math.abs(e(i)) <= r && o.push(i);
    }
  }
  return Qt(o, (t - a) * 1e-7);
}
var gv = [0.9914553711208126, 0.9491079123427585, 0.8648644233597691, 0.7415311855993945, 0.5860872354676911, 0.4058451513773972, 0.2077849550078985,
0], vv = [0.02293532201052922, 0.06309209262997854, 0.1047900103222502, 0.1406532597155259, 0.1690047266392679, 0.1903505780647854,
0.2044329400752989, 0.2094821410847278], xv = [0.1294849661688697, 0.2797053914892767, 0.3818300505051189, 0.4179591836734694];
function C0(e = 5e5) {
  let a = 0;
  function t(l, r, u, n, o) {
    if (a += 15, a > e) throw Error("函数过于复杂，积分未收敛，请分段计算或简化表达式");
    let s = (r + u) / 2, i = (u - r) / 2, d = 0, h = 0;
    for (let S = 0; S < 8; S++) {
      let b = gv[S] * i, x = Nl(S === 7 ? l(s) : l(s - b) + l(s + b), "积分区域内有未定义值或奇点");
      d += vv[S] * x, S % 2 && (h += xv[(S - 1) / 2] * x);
    }
    let p = Nl(i * d), m = Math.abs((h - d) * i);
    if (m <= n + Math.abs(p) * 2e-10 || o === 0) return { value: p, err: m };
    let v = t(l, r, s, n / 2, o - 1), M = t(l, s, u, n / 2, o - 1);
    return { value: v.value + M.value, err: v.err + M.err };
  }
  return (l, r, u = 1e-9, n = true) => {
    let o = 0, s = 0;
    for (let i = 1; i < r.length; i++) {
      let d = r[i - 1], h = r[i];
      if (h <= d) continue;
      let p = n ? t((m) => l(d + (h - d) * Math.sin(m / 2) ** 2) * Math.sin(m) * (h - d) / 2, 0, Math.PI, u / r.length, 11) : t(l,
      d, h, u / r.length, 10);
      o += p.value, s += p.err;
    }
    if (Nl(o), s > 1e-6 * (1 + Math.abs(o))) throw Error("数值积分误差偏大，请分段检查定义域");
    return { value: o, err: s };
  };
}
function Qc(e, a) {
  if (!Number.isFinite(e + a) || Math.abs(e - a) > Math.max(2e-7, 2e-7 * Math.abs(e))) throw Error("两种积分结果不一致，请检查奇点、边界或缩小区间");
}
function Zc(e, a = 1e-11) {
  let t = [];
  for (let [l, r] of e.sort((u, n) => u[0] - n[0])) {
    let u = t.at(-1);
    !u || l > u[1] + a ? t.push([l, r]) : u[1] = Math.max(u[1], r);
  }
  return t;
}
var kn = (e) => e.reduce((a, [t, l]) => a + l - t, 0);
function bv(e, a, t, l) {
  let r = e.ast.op === "neg" ? e.ast.a : e.ast, u = r.op === "sqrt" && !!r.a, n = J2(e, u ? r.a : e.ast), o = (i, d, h) => {
    let p = h + (i === 0 ? "" : i < 0 ? "+" + ua(-i, 10) : "-" + ua(i, 10)), m = (i ? ua(i, 10) : "") + "-" + h, v = d < 0 ? m : p;
    return Math.abs(d) === 1 ? v : "\\frac{" + v + "}{" + ua(Math.abs(d), 10) + "}";
  };
  if (n) {
    let [i, d, h] = n, p = u ? l + "^2" : l;
    if (h === 0 && d !== 0) return { label: o(i, d, p) };
    if (h !== 0) {
      let m = -d / (2 * h), v = i + d * m / 2;
      return { label: (m ? ua(m, 10) : "") + (a < m ? "-" : m ? "+" : "") + "\\sqrt{" + o(v, h, p) + "}" };
    }
  }
  if (e.ast.op === "^" && e.ast.a?.op === "x" && e.ast.b?.op === "num") {
    let i = e.ast.b.n;
    if (Number.isSafeInteger(i) && i >= 3 && i <= 100) return { label: (i % 2 === 0 && a < 0 ? "-" : "") + "\\sqrt[" + i + "]{" + l +
    "}" };
  }
  if (e.ast.op === "/" && e.ast.a?.op === "num" && e.ast.b?.op === "x") return { label: "\\frac{" + ua(e.ast.a.n, 10) + "}{" + l +
  "}" };
  let s = $2(e);
  if (s) {
    let i = s.func === "sin", d = Math.PI * 2, h = i ? Math.cos(a) > 0 : Math.sin(a) > 0, p = i ? Math.asin(Math.sin(a)) : Math.acos(
    Math.cos(a)), m = i && !h ? Math.PI : 0, v = m + d * Math.round((a - m - (h ? p : -p)) / d), M = i ? "\\arcsin" : "\\arccos";
    return { label: (v ? ua(v) : "") + (h ? v ? "+" : "" : "-") + M + "\\left(" + o(s.base, s.amp, l) + "\\right)" };
  }
  return e.ast.op === "exp" && e.ast.a?.op === "x" ? { label: "\\ln " + l } : ["ln", "log"].includes(e.ast.op) && e.ast.a?.op === "\
x" ? { label: "e^{" + l + "}" } : e.ast.op === "abs" && e.ast.a?.op === "x" ? { label: (a < 0 ? "-" : "") + l } : { label: t + "^{\
-1}(" + l + ")", branch: t };
}
function yv(e, a, t) {
  let { x: l, y: r, spread: u } = pi(e.fn, a, t, 768);
  if (!u) return [];
  let n = [];
  for (let o = 1; o < l.length - 1; o++) {
    let s = r[o] - r[o - 1], i = r[o + 1] - r[o];
    if (s * i < 0 || s && i === 0) {
      let d = l[o - 1], h = l[Math.min(o + 2, l.length - 1)], p = NaN;
      e.d(d) * e.d(h) < 0 && (p = hi(e.d, d, h)), Number.isFinite(p) || (p = jc((m) => e.fn(m) * (s > 0 ? -1 : 1), d, h)), n.push(
      p);
    }
    if (n.length > 50) throw Error("边界转折太多，请缩小区间");
  }
  return Qt(n, (t - a) * 1e-9);
}
function Kc(e, a = "x") {
  let [t, l] = In(Ga(e.a), Ga(e.b)), r = a === "x" ? "y" : "x", u = (C) => jt(a === "y" ? C.replace(/x(?!p)/gi, "?").replace(/y/gi,
  "x") : C, e.k), n = u(e.f), o = u(e.g);
  a === "y" && (n.tex = n.tex.replace(/x(?!p)/g, "y"), o.tex = o.tex.replace(/x(?!p)/g, "y"));
  let s = Br((C) => n.fn(C) - o.fn(C), t, l), i = [t, l, ...s], d = [], h = [n, o].flatMap((C, T) => {
    let A = [t, ...yv(C, t, l), l];
    return i.push(...A), A.slice(1).map((z, D) => {
      let E = A[D], N = C.fn(E), G = C.fn(z);
      d.push(N, G);
      let U = (T ? "g" : "f") + "_{" + (D + 1) + "}", Y = bv(C, (E + z) / 2, U, r);
      return { l: E, r: z, lo: Math.min(N, G), hi: Math.max(N, G), fn: C, ...Y };
    });
  });
  s.forEach((C) => d.push(n.fn(C)));
  let p = Qt(i, (l - t) * 1e-10), m = Qt(d, Math.max(1e-13, (Math.max(...d) - Math.min(...d)) * 1e-10)), v = m[0], M = m.at(-1);
  if (M - v < 1e-10 || p.length > 90) throw Error("区域高度过小或交点过多，请检查边界");
  let S = (C) => {
    if (!Ol(C, t, l)) return [];
    let T = n.fn(C), A = o.fn(C);
    return [[Math.min(T, A), Math.max(T, A)]];
  }, b = (C) => {
    let T = [{ v: t, label: ua(t) }, { v: l, label: ua(l) }];
    for (let z of h) {
      let { lo: D, hi: E, l: N, r: G, fn: U, label: Y, branch: Z } = z;
      E > D && Ol(C, D, E) && T.push({ v: hi(U.fn, N, G, C), label: Y, branch: Z });
    }
    T.sort((z, D) => z.v - D.v);
    let A = [];
    for (let z = 1; z < T.length; z++) {
      let D = T[z - 1], E = T[z];
      if (E.v - D.v < (l - t) * 1e-12) continue;
      let N = (D.v + E.v) / 2;
      if ((C - n.fn(N)) * (C - o.fn(N)) <= 0) {
        let G = A.at(-1);
        G && Math.abs(G[1].v - D.v) < 1e-11 * (l - t) ? G[1] = E : A.push([D, E]);
      }
    }
    return A;
  }, x = (C) => {
    if (!Ol(C, v, M)) return [];
    let T = b(C).map(([A, z]) => [A.v, z.v]);
    if (!T.length && m.some((A) => Math.abs(C - A) < 1e-12)) {
      let A = h.flatMap((z) => [z.l, z.r]).filter((z) => Math.abs(n.fn(z) - C) < 1e-11 || Math.abs(o.fn(z) - C) < 1e-11);
      return Qt(A).map((z) => [z, z]);
    }
    return T;
  }, y = m.slice(1).map((C, T) => ({ from: m[T], to: C, edges: b((m[T] + C) / 2) })).filter((C) => C.edges.length > 0);
  if (!y.length) throw Error("两条曲线没有围成可积分的区域");
  let w = Qt([t, ...s, l]).slice(1).map((C, T, A) => {
    let z = T ? A[T - 1] : t, D = (z + C) / 2, E = [n, o].map((N) => ({ v: N.fn(D), label: N.tex })).sort((N, G) => N.v - G.v);
    return { from: z, to: C, edges: [[E[0], E[1]]] };
  });
  return { a: t, b: l, f: n, g: o, vertical: S, horizontal: x, bottom: v, top: M, xcuts: p, ycuts: m, bands: y, standard: w, pieces: h,
  outer: a, inner: r };
}
function e3(e, a, t) {
  let l = jt(a, t, "xyk"), r = e.outer === "x" ? l.fn : (i, d = 0) => l.fn(d, i);
  for (let i of Aa(e.a, e.b, 96)) {
    let [[d, h]] = e.vertical(i);
    for (let p of Aa(d, h, 8)) Nl(r(i, p), "被积函数在区域内或边界上未定义");
  }
  let u = C0(65e4), n = u((i) => kn(e.vertical(i)), e.xcuts).value, o = u((i) => e.vertical(i).reduce((d, [h, p]) => d + u((m) => r(
  i, m), [h, p], 1e-10, false).value, 0), e.xcuts), s = u((i) => e.horizontal(i).reduce((d, [h, p]) => d + u((m) => r(m, i), [h, p],
  1e-10, false).value, 0), e.ycuts);
  return Qc(o.value, s.value), { area: n, primary: o, reverse: s, h: l, delta: Math.abs(o.value - s.value) };
}
function Wc(e, a, t) {
  let l = t ? e.bands : e.standard, r = t ? e.inner : e.outer, u = t ? e.outer : e.inner;
  return l.flatMap(({ from: n, to: o, edges: s }) => s.map(([i, d]) => "\\int_{" + ua(n) + "}^{" + ua(o) + "}\\!\\int_{" + i.label +
  "}^{" + d.label + "} " + (a.includes("+") || a.includes("-") ? "\\left(" + a + "\\right)" : a) + "\\,d" + u + "\\,d" + r));
}
function Lv(e) {
  return Zc(e.map(([a, t]) => [a <= 0 && t >= 0 ? 0 : Math.min(Math.abs(a), Math.abs(t)), Math.max(Math.abs(a), Math.abs(t))]));
}
function a3(e, a) {
  let t = a === "x", l = t ? e.vertical : e.horizontal, r = t ? e.horizontal : e.vertical, u = t ? e.xcuts : e.ycuts, n = t ? e.ycuts :
  e.xcuts, o = n[0], s = n.at(-1), i = o * s <= 0 ? 0 : Math.min(Math.abs(o), Math.abs(s)), d = Math.max(Math.abs(o), Math.abs(s)),
  h = (D) => Lv(l(D)), p = (D) => D < 0 ? [] : Zc([...r(D), ...r(-D)]), m = Math.min(-e.a, e.b), v = [];
  if (!t && m > 0) for (let D of [e.f, e.g]) for (let E of [e.f, e.g]) v.push(...Br((N) => D.fn(N) - E.fn(-N), 0, m));
  let M = Qt([i, ...n.map(Math.abs), ...v]), S = Qt([...u, ...t ? [...Br((D) => e.f.fn(D) + e.g.fn(D), e.a, e.b), ...Br((D) => e.f.
  fn(D), e.a, e.b), ...Br((D) => e.g.fn(D), e.a, e.b)] : []]), b = (D) => Math.PI * h(D).reduce((E, [N, G]) => E + (G - N) * (N + G),
  0), x = (D) => 2 * Math.PI * D * kn(p(D)), y = C0(15e4), w = y(b, S), C = y(x, M);
  Qc(w.value, C.value);
  let T = u[0], A = u.at(-1), z = o < 0;
  return { axis: a, disks: h, shells: p, area: b, lateral: x, disk: w, shell: C, start: T, end: A, rmin: i, rmax: d, diskCuts: S, shellCuts: M,
  folded: z, volume: w.value, delta: Math.abs(w.value - C.value) };
}
var Jc = (e) => e.length ? e.map(([a, t]) => "[" + ue(a, 5) + ", " + ue(t, 5) + "]").join(" ∪ ") : "∅";
var za = Ge(ft(), 1);
var D5 = Ge(ft(), 1);
