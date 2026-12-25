// 绘图、数学键盘、六个实验视图与状态管理。本文件从已编译的组件拆分整理，保留其内部变量名。与其他组件共用闭包，详见 tools/studio-frame.mjs。
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true,
value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var R5 = Ge(Ha(), 1);
function ge({ s: e, block: a = false }) {
  let t = D5.default.useMemo(() => A5.renderToString(e, { displayMode: a, throwOnError: false, trust: false, strict: "ignore", maxExpand: 200,
  output: "htmlAndMathml" }), [e, a]);
  return (0, R5.jsx)("span", { className: a ? "display-math" : "math", dangerouslySetInnerHTML: { __html: t } });
}
var _l = Ge(ft(), 1);
var hu = Ge(Ha(), 1);
function pu(e) {
  return e ? { ink: "#d9e3f4", text: "#a6b6cb", axis: "#96aac4", grid: "#29374d", fine: "#202d40", bg: "#131e2f", blue: "#69a5ff",
  violet: "#aa90ff", orange: "#ffb55a", green: "#2dd4bf", white: "#101a2a" } : { ink: "#22334e", text: "#657590", axis: "#8594ab",
  grid: "#e6ebf4", fine: "#f3f6fa", bg: "#ffffff", blue: "#2864eb", violet: "#845be4", orange: "#ed8525", green: "#069a94", white: "\
#fff" };
}
var E5 = 'Inter, "Microsoft YaHei", sans-serif';
function _e(e, a, t, l = 1, r = []) {
  a.length && (e.beginPath(), a.forEach(([u, n], o) => o ? e.lineTo(u, n) : e.moveTo(u, n)), e.strokeStyle = t, e.lineWidth = l, e.
  setLineDash(r), e.stroke(), e.setLineDash([]));
}
function gu(e, a, t, l, r = 1.25, u = 7) {
  let n = t[0] - a[0], o = t[1] - a[1], s = Math.hypot(n, o);
  if (!s) return;
  let i = n / s * u, d = o / s * u;
  _e(e, [a, [t[0] - 0.55 * i, t[1] - 0.55 * d]], l, r), e.beginPath(), e.moveTo(...t), e.lineTo(t[0] - i - d * 0.43, t[1] - d + i *
  0.43), e.lineTo(t[0] - 0.78 * i, t[1] - 0.78 * d), e.lineTo(t[0] - i + d * 0.43, t[1] - d - i * 0.43), e.fillStyle = l, e.fill();
}
function Ta(e, a, t, l, r = "#fff") {
  e.beginPath(), e.arc(...a, t, 0, Math.PI * 2), e.fillStyle = l, e.fill(), r && (e.lineWidth = 2, e.strokeStyle = r, e.stroke());
}
function Ua(e, a, t, l, r, u = "center", n = false, o = 12) {
  e.font = n ? "italic " + o + "px Georgia,serif" : "500 " + o + "px " + E5, e.textBaseline = "middle", e.textAlign = u, e.lineWidth =
  3.5, e.strokeStyle = r, e.strokeText(t, ...a), e.fillStyle = l, e.fillText(t, ...a);
}
function q0(e, a, t, l, r) {
  e.save(), e.font = "600 12px " + E5;
  let u = e.measureText(t).width + 18;
  e.fillStyle = r, e.beginPath(), e.roundRect(a[0] - u / 2, a[1] - 13, u, 26, 7), e.fill(), e.strokeStyle = l + "55", e.lineWidth =
  1, e.stroke(), e.fillStyle = l, e.textAlign = "center", e.textBaseline = "middle", e.fillText(t, ...a), e.restore();
}
function Rn(e, a) {
  let t = Math.pow(10, Math.floor(Math.log10(e / a))), l = e / a / t;
  return (l < 1.5 ? 1 : l < 3.5 ? 2 : l < 7.5 ? 5 : 10) * t;
}
var q5 = () => ({ zoom: 1, dx: 0, dy: 0, yaw: 0.55, pitch: 0.39 });
function N5({ draw: e, three: a, grid: t, dark: l, camera: r, name: u, resetKey: n, playing: o }) {
  let s = (0, _l.useRef)(null), [i, d] = (0, _l.useState)(""), h = (0, _l.useRef)(() => {
  }), p = (0, _l.useRef)({ draw: e, dark: l, grid: t, playing: o });
  return (0, _l.useLayoutEffect)(() => {
    p.current = { draw: e, dark: l, grid: t, playing: o }, h.current();
  }, [e, l, t, o]), (0, _l.useLayoutEffect)(() => {
    let m = s.current, v = m.getContext("2d", { alpha: false, willReadFrequently: a }), M = q5(), S = 0, b = null, x, y = false, w = "",
    C = [0, 0], T = 0, A = false, z = 0, D = /* @__PURE__ */ new Map();
    function E() {
      S = 0;
      let re = m.clientWidth, W = m.clientHeight;
      if (!re || !W) return;
      let { draw: Ce, dark: O, grid: le, playing: Le } = p.current, ee = Math.min(Math.max(window.devicePixelRatio || 1, a ? 1.65 :
      1.35), a && (A || Le) ? 1.15 : 2.5, 2400 / Math.max(re, W)), se = Math.round(re * ee), me = Math.round(W * ee);
      (m.width !== se || m.height !== me) && (m.width = se, m.height = me), v.setTransform(ee, 0, 0, ee, 0, 0), v.globalAlpha = 1,
      v.fillStyle = pu(O).bg, v.fillRect(0, 0, re + 1, W + 1), v.save(), v.lineJoin = "round", v.lineCap = "round";
      try {
        x = Ce({ c: v, w: re, h: W, dpr: ee, v: M, dark: O, grid: le, moving: A || Le, hover: b }), d("");
      } catch (Ie) {
        d(Ie.message);
      }
      v.restore();
    }
    function N() {
      S || (S = requestAnimationFrame(E));
    }
    h.current = N;
    function G() {
      A = true, clearTimeout(z), z = window.setTimeout(() => {
        A = false, N();
      }, 150), N();
    }
    function U(re, W = 0, Ce = 0) {
      let O = Ue(M.zoom * re, 0.16, 18), le = O / M.zoom;
      M.dx = W + le * (M.dx - W), M.dy = Ce + le * (M.dy - Ce), M.zoom = O, G();
    }
    function Y() {
      M = q5(), b = null, N();
    }
    r.current = { reset: Y, zoom: U, view: () => s.current };
    function Z(re) {
      let W = m.getBoundingClientRect();
      return [re.clientX - W.left, re.clientY - W.top];
    }
    function Q() {
      let [[re, W], [Ce, O]] = [...D.values()];
      return Math.hypot(re - Ce, W - O);
    }
    function ne(re) {
      let W = Z(re);
      if (D.set(re.pointerId, W), m.setPointerCapture(re.pointerId), D.size === 2) {
        T = Q(), w = "pinch";
        return;
      }
      y = true, C = W, b = null, w = re.shiftKey || re.button === 2 ? "pan" : x?.pick?.(...W) ? "pick" : a ? "orbit" : "pan", w ===
      "pick" && x?.drag?.(...W), m.style.cursor = "grabbing";
    }
    function oe(re) {
      let W = Z(re);
      if (D.has(re.pointerId) && D.set(re.pointerId, W), D.size >= 2) {
        let le = Q();
        T > 0 && U(le / T), T = le;
        return;
      }
      if (!y) {
        a || (b = W, m.style.cursor = x?.pick?.(...W) ? "grab" : "crosshair", N());
        return;
      }
      let Ce = W[0] - C[0], O = W[1] - C[1];
      w === "pick" && (x?.drag?.(...W), b = null), w === "pan" && (M.dx += Ce, M.dy += O), w === "orbit" && (M.yaw -= Ce * 9e-3, M.
      pitch = Ue(M.pitch + O * 8e-3, -1.53, 1.53)), C = W, G();
    }
    function ce(re) {
      if (D.delete(re.pointerId), D.size) {
        C = [...D.values()][0], w = a ? "orbit" : "pan";
        return;
      }
      y = false, w = "", m.style.cursor = a ? "grab" : "crosshair", N();
    }
    function xe(re) {
      re.preventDefault();
      let [W, Ce] = Z(re);
      U(Math.exp(-Ue(re.deltaY, -120, 120) * 2e-3), W - m.clientWidth / 2, Ce - m.clientHeight / 2);
    }
    function qe(re) {
      if (["+", "=", "-", "0", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(re.key)) if (re.preventDefault(), re.key ===
      "0") Y();
      else if (["+", "=", "-"].includes(re.key)) U(re.key === "-" ? 0.8 : 1.25);
      else {
        let W = re.key === "ArrowLeft" ? -1 : re.key === "ArrowRight" ? 1 : 0, Ce = re.key === "ArrowUp" ? -1 : re.key === "ArrowD\
own" ? 1 : 0;
        a && !re.shiftKey ? (M.yaw += W * 0.12, M.pitch = Ue(M.pitch + Ce * 0.12, -1.53, 1.53)) : (M.dx += W * 20, M.dy += Ce * 20),
        G();
      }
    }
    function ye() {
      b = null, a || N();
    }
    let Ee = new ResizeObserver(N);
    Ee.observe(m);
    let Ne = { pointerdown: ne, pointermove: oe, pointerup: ce, pointercancel: ce, pointerleave: ye, dblclick: Y, wheel: xe, keydown: qe };
    for (let [re, W] of Object.entries(Ne)) m.addEventListener(re, W, { passive: false });
    return N(), () => {
      Ee.disconnect();
      for (let [re, W] of Object.entries(Ne)) m.removeEventListener(re, W);
      cancelAnimationFrame(S), clearTimeout(z), r.current = null;
    };
  }, [a, n]), (0, hu.jsxs)(hu.Fragment, { children: [(0, hu.jsx)("canvas", { ref: s, tabIndex: 0, "aria-label": u + "，方向键操控视图，加减缩放\
，0 复位", style: { cursor: a ? "grab" : "crosshair" }, onContextMenu: (m) => m.preventDefault() }), i && (0, hu.jsx)("div", { className: "\
graph-error", children: i })] });
}
var Fa = Ge(ft(), 1), P5 = Ge(gf(), 1);
var bx = /^(?:sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|sqrt|abs|ln|log|exp)$/, yx = /(?:(?:asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|abs|ln|log|exp)|\^)?\($/;
function O5({ text: e, start: a, end: t }, l, r) {
  let u = e.slice(0, a), n = e.slice(a, t), o = e.slice(t), s = (p, m, v = m) => ({ text: p, start: m, end: v }), i = (p, m = p.length) => s(
  u + p + o, a + m), d = r.startsWith("y") ? "y" : r ? "x" : "", h = /[\dπa-z)²³]$/i.test(u.trimEnd());
  switch (l) {
    case "clear":
      return s("", 0);
    case "all":
      return s(e, 0, e.length);
    case "left":
      return s(e, a < t ? a : Math.max(0, a - (u.endsWith(")/(") ? 3 : 1)));
    case "right":
      return s(e, a < t ? t : Math.min(e.length, t + (o.startsWith(")/(") ? 3 : 1)));
    case "back": {
      if (n) return i("");
      if (u.endsWith("(") && o.startsWith(")")) {
        let p = u.match(yx)?.[0].length ?? 1;
        return u.endsWith("/(") ? s(u.slice(0, -2) + o.slice(1), a - 2) : o.startsWith(")/()") ? s(u.slice(0, -1) + o.slice(4), a -
        1) : s(u.slice(0, -p) + o.slice(1), a - p);
      }
      return s(u.slice(0, -1) + o, Math.max(0, a - 1));
    }
    case ")":
      return !n && o[0] === ")" ? s(e, t + (o.startsWith(")/(") ? 3 : 1)) : i(")");
    case "(":
      return n ? i("(" + n + ")") : i("()", 1);
    case "frac":
      return n ? i("(" + n + ")/()", n.length + 4) : h ? i("/()", 2) : i("()/()", 1);
    case "square":
    case "cube":
    case "power": {
      let p = n ? "(" + n + ")" : h ? "" : d, m = l === "square" ? "2" : l === "cube" ? "3" : "()";
      if (!h && !n && !d) return i("()^" + m, 1);
      let v = p + "^" + m;
      return i(v, v.length - (l === "power" ? 1 : 0));
    }
    case "inverse":
      return n ? i("1/(" + n + ")") : i("1/()", 3);
    case "expPower":
      return n ? i("e^(" + n + ")") : i("e^()", 3);
    case "halfPi":
      return i("(π/2)");
    case "twicePi":
      return i("(2π)");
  }
  if (bx.test(l)) {
    let p = l + "(" + n + ")";
    return i(p, n ? p.length : p.length - 1);
  }
  return l === "e" && /\d$/.test(u) ? i("*e") : i(l);
}
var Xi = ["f", "g", "h", "p"], Lx = ["blue", "violet", "green", "orange"];
function Nr(e) {
  let a = e.trim().replace(/[Ａ-Ｚａ-ｚ]/g, (t) => String.fromCharCode(t.charCodeAt(0) - 65248)).replace(/[０-９]/g, (t) => String.
  fromCharCode(t.charCodeAt(0) - 65248)).replace(/（/g, "(").replace(/）/g, ")").replace(/＋/g, "+").replace(/－/g, "-").replace(
  /。|．/g, ".").replace(/／/g, "/").replace(/＾/g, "^").replace(/^(?:y|[fghp]\s*\(\s*x\s*\))\s*[=＝]\s*/i, "").replace(/[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
  (t) => "^(" + t.normalize("NFKC").replace(/−/g, "-") + ")").replace(/√\s*(x|k|π|pi|\d+(?:\.\d+)?)/gi, "sqrt($1)");
  return a.includes("|") && (a = a.replace(/\|([^|]+)\|/g, "abs($1)")), a;
}
function _i(e) {
  return Xi.slice(0, e.count).map((a, t) => {
    let l = e[a].trim(), r = { name: a, source: l, color: Lx[t], enabled: !(e.hidden & 1 << t) };
    if (!l) return r;
    try {
      return { ...r, expr: jt(Nr(l), e.k) };
    } catch (u) {
      return { ...r, error: u.message };
    }
  });
}
function H5(e, a) {
  let [t, l] = In(Ga(e.a), Ga(e.b)), r = -3, u = 3, n = 0, o = [], s = Aa(t, l, 640);
  for (let i of a) {
    if (!i.enabled || !i.expr) continue;
    let d = i.expr.fn, h = s.map((M) => d(M)).filter((M) => Number.isFinite(M) && Math.abs(M) < 1e100).sort((M, S) => M - S);
    if (!h.length) continue;
    n++;
    let p = (M) => h[Math.round((h.length - 1) * M)], v = p(0.9) - p(0.1) || Math.max(1, Math.abs(p(0.5)));
    o.push(Math.max(h[0], p(0.1) - v * 1.35), Math.min(h.at(-1), p(0.9) + v * 1.35));
  }
  if (e.scale === "custom") {
    if (r = Ga(e.low), u = Ga(e.high), u - r < 1e-7) throw Error("y 轴上限应大于下限，范围至少为 10⁻⁷");
  } else if (o.length) {
    if (u = Math.max(...o), r = Math.min(...o), u - r < 1e-10 * Math.max(1, Math.abs(u))) {
      let d = Math.max(1, Math.abs(u) * 0.25);
      u += d, r -= d;
    }
    let i = (u - r) * 0.26;
    u += i, r -= i;
  }
  if (e.scale === "equal") {
    let i = r <= 0 && u >= 0 ? 0 : (u + r) / 2;
    r = i - (l - t) * 0.18, u = i + (l - t) * 0.18;
  }
  return { a: t, b: l, low: r, high: u, visible: n };
}
function U5(e, a, t, l, r, u, n) {
  let o = [], s = [], i = Math.max(128, Math.ceil(u * 1.25)), d = (r - l) / Math.max(1, n), h = (S) => Number.isFinite(S) && Math.
  abs(S) < 1e100, p = 0;
  function m(S, b, x, y, w) {
    let C = (S + x) / 2;
    if (--p < 0 || !h(b) && !h(y) || b < l - 2 * d && y < l - 2 * d && w > 1 || b > r + 2 * d && y > r + 2 * d && w > 1) {
      s = [];
      return;
    }
    let T = e(C);
    if (!h(T) || !h(b) || !h(y) || Math.abs(T - (b + y) / 2) > 0.45 * d) {
      if (w >= 10 || C === S || C === x) {
        s = [];
        return;
      }
      m(S, b, C, T, w + 1), m(C, T, x, y, w + 1);
      return;
    }
    if (b < l && y < l || b > r && y > r) {
      s = [];
      return;
    }
    s.length || (s = [[S, b]], o.push(s)), s.push([x, y]);
  }
  let v = a, M = e(a);
  for (let S = 1; S <= i; S++) {
    let b = a + (t - a) * S / i, x = e(b);
    p = 63, m(v, M, b, x, 0), v = b, M = x;
  }
  return o;
}
var Re = Ge(Ha(), 1);
function Sx({ value: e, vars: a, graph: t, message: l, label: r }) {
  let u = (0, Fa.useMemo)(() => {
    if (!e.trim()) return { hint: r };
    let n = t ? Nr(e) : e;
    if (n.includes("()")) return { hint: "在括号中输入，按 › 跳出" };
    try {
      return { tex: jt(n, 1, a).tex };
    } catch (o) {
      return { hint: o.message };
    }
  }, [e, a, t, r]);
  return l || !u.tex ? (0, Re.jsx)("span", { role: "status", children: l || u.hint }) : (0, Re.jsx)("span", { className: "pad-prev\
iew", "aria-label": "公式预览", children: (0, Re.jsx)(ge, { s: u.tex }) });
}
function Cx(e, a) {
  let t = e.startsWith("y") ? "y" : "x", l = e ? [t, t] : ["abs", "|a|", "绝对值"], r = e === "xyk" ? ["y", "y"] : e ? ["k", "k"] :
  ["halfPi", "π/2"], u = ["power", (e ? t : "a") + "ⁿ", "任意次幂"], n = ["square", (e ? t : "a") + "²", "平方"], o = ["\
cube", (e ? t : "a") + "³", "立方"], s = ["sqrt", "√", "平方根"], i = ["back", "", "退格"], d = ["frac", "a⁄b", "分数"],
  h = ["(", "("], p = [")", ")"];
  return a ? [["sin", "sin"], ["cos", "cos"], ["tan", "tan"], ["ln", "ln"], ["log", "log"], i, ["asin", "sin⁻¹", "反正弦"], [
  "acos", "cos⁻¹", "反余弦"], ["atan", "tan⁻¹", "反正切"], ["exp", "exp"], ["expPower", "eⁿ", "自然指数"], ["abs",
  "|a|", "绝对值"], ["sinh", "sinh"], ["cosh", "cosh"], ["tanh", "tanh"], ["inverse", "1⁄a", "倒数"], d, s, n, o, u, ["π",
  "π"], ["halfPi", "π/2"], ["twicePi", "2π"], e ? l : ["+", "+"], e === "xyk" ? ["y", "y"] : ["-", "−"], e ? ["k", "k"] : ["*",
  "×"], h, p, ["e", "e"]] : [l, n, u, s, ["π", "π"], i, ["sin", "sin"], ["cos", "cos"], ["7", "7"], ["8", "8"], ["9", "9"], ["/",
  "÷"], ["tan", "tan"], ["ln", "ln"], ["4", "4"], ["5", "5"], ["6", "6"], ["*", "×"], h, p, ["1", "1"], ["2", "2"], ["3", "3"], [
  "-", "−"], r, d, ["0", "0"], [".", "."], ["e", "e"], ["+", "+"]];
}
var F5 = () => window.matchMedia("(pointer:coarse), (max-width: 900px), (max-width:1100px) and (max-height:510px)").matches || navigator.
maxTouchPoints > 0 && window.innerWidth <= 1200;
function Yi({ onValue: e, vars: a = "", icon: t = true, onFocus: l, onBlur: r, onKeyDown: u, value: n, ...o }) {
  let s = (0, Fa.useRef)(null), i = (0, Fa.useRef)(null), [d, h] = (0, Fa.useState)(false), [p, m] = (0, Fa.useState)(false), [v, M] = (0,
  Fa.useState)(false), S = (0, Fa.useRef)(false), [b, x] = (0, Fa.useState)(""), [y, w] = (0, Fa.useState)(false), C = (0, Fa.useRef)(
  []), T = (0, Fa.useRef)(null), A = o["aria-label"] || "表达式";
  function z() {
    d || (C.current = [], w(false), x(""), m(false), h(true));
  }
  let D = () => {
    let U = s.current;
    return { text: U.value, start: U.selectionStart ?? U.value.length, end: U.selectionEnd ?? U.value.length };
  };
  function E(U) {
    let Y = s.current;
    if (Y.setSelectionRange(U.start, U.end), U.end === U.text.length) Y.scrollLeft = Y.scrollWidth;
    else if (U.start === 0) Y.scrollLeft = 0;
    else if (Y.scrollWidth > Y.clientWidth) {
      let Z = Y.scrollWidth / Math.max(1, U.text.length);
      Y.scrollLeft = Math.max(0, Z * U.start - Y.clientWidth * 0.65);
    }
  }
  function N(U) {
    let Y = s.current, Z = D(), Q = U === "undo" ? C.current.pop() : O5(Z, U, a);
    if (Q) {
      if (Q.text.length > Y.maxLength && Y.maxLength >= 0) {
        x("最多 " + Y.maxLength + " 个字符");
        return;
      }
      x(""), Q.text !== Z.text ? (U !== "undo" && (C.current.push(Z), C.current.length > 60 && C.current.shift()), w(C.current.length >
      0), T.current = Q, e(Q.text)) : E(Q);
    }
  }
  (0, Fa.useLayoutEffect)(() => {
    T.current && s.current && (E(T.current), T.current = null);
  });
  function G(U) {
    let Y = s.current, Z = D();
    S.current = true, document.activeElement === Y && Y.blur(), Y.inputMode = U ? "text" : "none", M(U), U ? h(false) : z(), Y.focus(
    { preventScroll: true }), E(Z), S.current = false, U && requestAnimationFrame(() => Y.scrollIntoView({ block: "center" }));
  }
  return (0, Fa.useLayoutEffect)(() => {
    if (!d || !i.current) return;
    let U = i.current, Y = s.current, Z = () => {
      let ne = U.getBoundingClientRect();
      if (document.body.style.setProperty("--pad-height", ne.height + "px"), window.innerWidth > 900 && ne.top > 1) {
        let oe = Y.getBoundingClientRect();
        oe.right > ne.left && oe.bottom > ne.top - 18 && window.scrollBy(0, oe.bottom - ne.top + 24);
      }
    };
    Z();
    let Q = new ResizeObserver(Z);
    return Q.observe(U), window.addEventListener("resize", Z), () => {
      Q.disconnect(), window.removeEventListener("resize", Z), document.body.style.removeProperty("--pad-height");
    };
  }, [d]), (0, Re.jsxs)(Re.Fragment, { children: [(0, Re.jsx)("input", { ...o, ref: s, value: n, "data-keying": d ? "true" : void 0,
  inputMode: !v && (d || F5()) ? "none" : "text", enterKeyHint: "done", onChange: (U) => {
    x(""), e(U.target.value);
  }, onFocus: (U) => {
    S.current || (l?.(U), !v && F5() && z());
  }, onBlur: (U) => {
    S.current || (r?.(U), h(false), M(false));
  }, onKeyDown: (U) => {
    u?.(U), (U.key === "Escape" || U.key === "Enter") && d && !U.nativeEvent.isComposing && (U.stopPropagation(), U.currentTarget.
    blur());
  } }), t && (0, Re.jsx)("button", { type: "button", className: "keyboard-icon", "aria-label": A + "数学键盘", title: "数学键盘",
  onPointerDown: (U) => U.preventDefault(), onClick: (U) => {
    U.preventDefault(), d ? s.current?.blur() : G(false);
  }, children: (0, Re.jsx)(a0, {}) }), d && (0, P5.createPortal)((0, Re.jsxs)("div", { role: "group", "aria-label": "数学键盘",
  className: "math-pad", ref: i, onPointerDown: (U) => U.preventDefault(), onMouseDown: (U) => U.preventDefault(), children: [(0, Re.
  jsxs)("div", { className: "pad-head", children: [(0, Re.jsxs)("div", { className: "pad-tabs", children: [(0, Re.jsx)("button", {
  type: "button", "aria-pressed": !p, onClick: () => m(false), children: "常用" }), (0, Re.jsx)("button", { type: "button", "ari\
a-pressed": p, onClick: () => m(true), children: "函数" })] }), (0, Re.jsx)("button", { type: "button", title: "切换系统键盘",
  "aria-label": "系统键盘", onClick: () => G(true), children: "ABC" }), (0, Re.jsx)("button", { type: "button", title: "撤销上一步",
  "aria-label": "撤销", disabled: !y, onClick: () => N("undo"), children: (0, Re.jsx)(x0, {}) }), (0, Re.jsx)("button", { type: "\
button", onClick: () => N("clear"), children: "清空" }), (0, Re.jsxs)("button", { type: "button", className: "finish", onClick: () => s.
  current?.blur(), children: [(0, Re.jsx)(Vo, {}), "完成"] })] }), (0, Re.jsx)("div", { className: "pad-grid", children: Cx(a, p).
  map(([U, Y, Z], Q) => (0, Re.jsx)("button", { type: "button", "data-key": U, title: Z || Y, "aria-label": Z || Y, className: /^[0-9.]$/.
  test(U) ? "digit" : /^[+\-*/]$/.test(U) || U === "back" ? "operator" : /^[xykπ]$/.test(U) ? "symbol" : "", onClick: () => N(U),
  children: U === "back" ? (0, Re.jsx)(jo, {}) : Y }, U + Q)) }), (0, Re.jsxs)("div", { className: "pad-bottom", children: [(0, Re.
  jsx)("button", { type: "button", onClick: () => N("all"), children: "全选" }), (0, Re.jsx)(Sx, { value: n, vars: a, graph: !!o.
  id?.startsWith("curve-"), message: b, label: A }), (0, Re.jsx)("button", { type: "button", "aria-label": "光标左移", onClick: () => N(
  "left"), children: (0, Re.jsx)(Xo, {}) }), (0, Re.jsx)("button", { type: "button", "aria-label": "光标右移", onClick: () => N(
  "right"), children: (0, Re.jsx)(El, {}) })] })] }), document.body)] });
}
var X = Ge(Ha(), 1), G1 = (0, za.createContext)(null);
function Ut(e) {
  try {
    return { data: e() };
  } catch (a) {
    return { error: a.message };
  }
}
var Ba = ({ label: e, children: a, className: t = "", ...l }) => (0, X.jsx)("button", { type: "button", className: "icon-btn " + t,
title: e, "aria-label": e, ...l, children: a });
function Ft({ options: e, value: a, onChange: t, label: l, small: r = false }) {
  return (0, X.jsx)("div", { className: "segment" + (r ? " compact" : ""), role: "group", "aria-label": l, children: e.map(([u, n]) => (0,
  X.jsx)("button", { type: "button", "aria-pressed": u === a, onClick: () => t(u), children: n }, u)) });
}
function vu({ label: e, checked: a, set: t }) {
  return (0, X.jsxs)("button", { type: "button", className: "toggle-row", role: "switch", "aria-checked": a, onClick: () => t(!a),
  children: [(0, X.jsx)("span", { children: e }), (0, X.jsx)("i", {})] });
}
function Da({ label: e, prefix: a, value: t, set: l, tint: r, small: u = false, vars: n = u ? "" : "xk", placeholder: o, inputId: s }) {
  return (0, X.jsxs)("label", { className: "field" + (u ? " small" : ""), children: [r && (0, X.jsx)("span", { className: "color-d\
ot", style: { background: "var(--" + r + ")" } }), a && (0, X.jsx)("span", { className: "input-prefix", children: a }), (0, X.jsx)(
  Yi, { "aria-label": e, id: s, vars: n, placeholder: o, value: t, maxLength: 150, onValue: l, spellCheck: false, autoCorrect: "of\
f", autoCapitalize: "off", autoComplete: "off" })] });
}
function V1({ label: e, value: a, set: t, prefix: l }) {
  let [r, u] = (0, za.useState)(String(a)), [n, o] = (0, za.useState)(false);
  (0, za.useEffect)(() => {
    n || u(String(+a.toPrecision(10)));
  }, [a, n]);
  let s = Ut(() => Ga(r)).error;
  return (0, X.jsxs)("label", { className: "field small numeric" + (s ? " invalid" : ""), children: [l && (0, X.jsx)("span", { className: "\
input-prefix", children: l }), (0, X.jsx)(Yi, { "aria-label": e, value: r, icon: false, maxLength: 30, autoComplete: "off", onFocus: () => o(
  true), onBlur: () => {
    s && u(String(a)), o(false);
  }, onKeyDown: (i) => {
    i.key === "Enter" && i.currentTarget.blur();
  }, onValue: (i) => {
    u(i);
    let d = Ut(() => Ga(i));
    d.data != null && t(d.data);
  } })] });
}
function xu({ label: e, value: a, min: t, max: l, set: r, prefix: u = "", orange: n = false }) {
  let [o, s] = (0, za.useState)(null), i = o ?? ue(a, 6), d = Ut(() => {
    let p = Ga(i);
    if (p < t - 1e-12 || p > l + 1e-12) throw Error("请输入 " + ue(t) + " 至 " + ue(l) + " 之间的数");
    return Math.max(t, Math.min(l, p));
  }), h = o !== null && d.error;
  return (0, X.jsxs)("span", { className: "exact" + (n ? " orange" : "") + (h ? " invalid" : ""), title: h || "输入精确值，支持 π 和算式",
  children: [u, (0, X.jsx)(Yi, { "aria-label": e + "数值", icon: false, spellCheck: false, maxLength: 40, value: i, style: { width: Math.
  min(13, Math.max(3.5, i.length + 0.5)) + "ch" }, onFocus: (p) => p.target.select(), onValue: s, onBlur: () => {
    o !== null && d.data != null && r(d.data), s(null);
  }, onKeyDown: (p) => {
    p.key === "Escape" && s(null), p.key === "Enter" && !h && p.currentTarget.blur();
  } }), h && (0, X.jsx)("small", { role: "alert", children: h })] });
}
function oa({ label: e, other: a, children: t }) {
  return (0, X.jsxs)("div", { className: "group", children: [e && (0, X.jsxs)("div", { className: "group-label", children: [(0, X.
  jsx)("span", { children: e }), a] }), t] });
}
function G5({ a: e, b: a, setA: t, setB: l, variable: r = "x" }) {
  return (0, X.jsx)(oa, { label: "积分区间", other: (0, X.jsx)(ge, { s: r + "\\in [a,b]" }), children: (0, X.jsxs)("div", { className: "\
pair", children: [(0, X.jsx)(Da, { label: "左端点 a", prefix: (0, X.jsx)(ge, { s: "a=" }), value: e, set: t, small: true }), (0,
  X.jsx)(Da, { label: "右端点 b", prefix: (0, X.jsx)(ge, { s: "b=" }), value: a, set: l, small: true })] }) });
}
function Yl({ value: e, min: a, max: t, step: l = 1e-3, set: r, label: u, disabled: n = false }) {
  return (0, X.jsx)("input", { type: "range", min: a, max: t, value: e, step: l, disabled: n, onChange: (o) => r(+o.target.value),
  "aria-label": u, style: { "--fill": Math.max(0, Math.min(100, (e - a) / (t - a) * 100)) + "%" } });
}
function Or({ values: e, k: a, set: t }) {
  return e.toLowerCase().includes("k") ? (0, X.jsx)(oa, { label: "参数 k", other: (0, X.jsx)(xu, { label: "参数 k", value: a, min: -10,
  max: 10, set: t }), children: (0, X.jsx)(Yl, { label: "参数 k", min: -10, max: 10, step: "any", set: t, value: a }) }) : null;
}
function bu(e, a, t, l, r, u) {
  let [n, o] = (0, za.useState)(false), [s, i] = (0, za.useState)(1), d = (0, za.useRef)({ value: e, set: u });
  d.current = { value: e, set: u }, (0, za.useEffect)(() => {
    if (!n) return;
    let m = performance.now(), v = d.current.value >= t - 1e-9 ? a : d.current.value, M = 0;
    function S(b) {
      let x = v + (b - m) * s * (t - a) / (1e3 * l), y = x >= t ? t : Math.min(t, Math.max(a, Math.floor((x - a) / r) * r + a));
      Math.abs(y - d.current.value) > 1e-10 && d.current.set(+y.toFixed(9)), x >= t ? o(false) : M = requestAnimationFrame(S);
    }
    return M = requestAnimationFrame(S), () => cancelAnimationFrame(M);
  }, [n, s, a, t, l, r]), (0, za.useEffect)(() => {
    function m() {
      document.hidden && o(false);
    }
    return document.addEventListener("visibilitychange", m), () => document.removeEventListener("visibilitychange", m);
  }, []);
  let h = () => o(false);
  return { playing: n, play: o, speed: s, changeSpeed: i, stop: h, change: (m) => {
    h(), u(m);
  }, value: e, min: a, max: t, step: r };
}
function yu({ state: e, label: a, value: t, ticks: l, disabled: r = false }) {
  let { playing: u, play: n, change: o, speed: s, changeSpeed: i } = e;
  return (0, X.jsxs)("div", { className: "timeline", children: [(0, X.jsx)(Ba, { label: u ? "暂停动画" : "播放动画", className: "\
play", disabled: r, onClick: () => n(!u), children: u ? (0, X.jsx)(d0, { fill: "currentColor", size: 16 }) : (0, X.jsx)(c0, { fill: "\
currentColor", size: 16 }) }), (0, X.jsxs)("div", { className: "timeline-label", children: [a, (0, X.jsx)("output", { children: t })] }),
  (0, X.jsxs)("div", { className: "track", children: [(0, X.jsx)(Yl, { ...e, label: a, set: o, disabled: r }), l && (0, X.jsx)("di\
v", { className: "ticks", children: l.map((d, h) => (0, X.jsx)("span", { onClick: () => o(e.min + (e.max - e.min) * h / (l.length -
  1)), children: d }, h)) })] }), (0, X.jsxs)("label", { className: "speed", children: [(0, X.jsx)("select", { "aria-label": "播放速度",
  value: s, onChange: (d) => i(+d.target.value), children: [0.25, 0.5, 1, 1.5, 2, 3].map((d) => (0, X.jsxs)("option", { value: d, children: [
  d, "×"] }, d)) }), (0, X.jsx)(Xt, { size: 14 })] })] });
}
function jl({ items: e }) {
  return (0, X.jsx)("div", { className: "legend", children: e.map(([a, t, l]) => (0, X.jsxs)("span", { children: [(0, X.jsx)("i", {
  className: l || "", style: { "--key": "var(--" + t + ")" } }), a] }, a)) });
}
function Ql({ gesture: e, className: a = "", controlTitle: t = "实验参数", draw: l, three: r = false, error: u, tools: n, legend: o,
timeline: s, controls: i, results: d, playing: h = false, resetKey: p = "", extra: m }) {
  let { camera: v, dark: M, fullscreen: S, expand: b, name: x, nonce: y, reset: w, help: C } = (0, za.useContext)(G1), [T, A] = (0,
  za.useState)(true);
  return (0, X.jsxs)("div", { className: "workspace " + a + (S ? " expanded" : ""), children: [(0, X.jsxs)("section", { className: "\
card visual", children: [(0, X.jsxs)("div", { className: "viewport", children: [l && !u ? (0, X.jsx)(N5, { draw: l, three: r, name: x,
  camera: v, grid: T, dark: M, resetKey: y + p, playing: h }) : (0, X.jsxs)("div", { className: "graph-error", role: "alert", children: [
  (0, X.jsx)(Ar, {}), (0, X.jsx)("strong", { children: "请检查实验参数" }), (0, X.jsx)("span", { children: u }), (0, X.jsxs)(
  "button", { className: "soft", onClick: w, children: [(0, X.jsx)(su, {}), "恢复示例"] })] }), (0, X.jsxs)("div", { className: "\
view-top", children: [(0, X.jsx)("div", { className: "left-tools", children: n }), (0, X.jsxs)("div", { className: "toolstrip", children: [
  m, (0, X.jsx)(Ba, { label: "坐标网格", "aria-pressed": T, onClick: () => A(!T), children: (0, X.jsx)(Yt, {}) }), (0, X.jsx)(
  Ba, { label: "重置视角", onClick: () => v.current?.reset(), children: (0, X.jsx)(m0, {}) }), (0, X.jsx)(Ba, { label: S ? "退出\
大图" : "放大视图", onClick: b, children: S ? (0, X.jsx)(r0, {}) : (0, X.jsx)(l0, {}) })] })] }), l && !u && (0, X.jsxs)(X.Fragment,
  { children: [(0, X.jsxs)("div", { className: "zoom", children: [(0, X.jsx)(Ba, { label: "放大", onClick: () => v.current?.zoom(
  1.2), children: (0, X.jsx)(ou, {}) }), (0, X.jsx)(Ba, { label: "缩小", onClick: () => v.current?.zoom(1 / 1.2), children: (0, X.
  jsx)(u0, {}) })] }), (0, X.jsxs)("div", { className: "view-bottom", children: [o, (0, X.jsxs)("span", { className: "gesture", children: [
  r ? (0, X.jsx)(f0, {}) : (0, X.jsx)(o0, {}), e || (r ? "拖动旋转" : "拖动平移"), " · 滚轮缩放"] })] })] })] }), s] }),
  (0, X.jsxs)("aside", { className: "card controls", children: [(0, X.jsxs)("div", { className: "section-title", children: [(0, X.
  jsx)(iu, {}), (0, X.jsx)("h2", { children: t }), (0, X.jsx)(Ba, { label: "输入帮助", onClick: C, children: (0, X.jsx)(_t, {}) })] }),
  (0, X.jsx)("div", { className: "control-content", children: i }), u && (0, X.jsx)("div", { className: "inline-warning", children: u })] }),
  (0, X.jsx)("section", { className: "result-stack", children: d })] });
}
function Lu({ title: e, math: a, caption: t, value: l, unit: r, children: u, info: n }) {
  let [o, s] = (0, za.useState)(false);
  return (0, X.jsxs)("div", { className: "card results", children: [(0, X.jsxs)("div", { className: "result-main", children: [(0, X.
  jsxs)("div", { className: "result-formula", children: [(0, X.jsxs)("div", { className: "mini-title", children: [(0, X.jsx)(h0, {
  size: 16 }), e] }), (0, X.jsx)("div", { className: "formula-scroll", children: a })] }), (0, X.jsxs)("div", { className: "result\
-number", children: [(0, X.jsx)("span", { children: t }), (0, X.jsxs)("strong", { children: [l, r && (0, X.jsx)("small", { children: r })] })] })] }),
  n && (0, X.jsx)("div", { className: "supplement", children: n }), (0, X.jsxs)("button", { className: "detail-link", "aria-expand\
ed": o, onClick: () => s(!o), children: [o ? "收起" : "查看", "计算过程", o ? (0, X.jsx)(Xt, {}) : (0, X.jsx)(El, {})] }),
  o && (0, X.jsx)("div", { className: "explanation", children: u })] });
}
function it({ n: e, title: a, children: t }) {
  return (0, X.jsxs)("div", { className: "step", children: [(0, X.jsx)("div", { className: "num", children: e }), (0, X.jsxs)("div",
  { children: [(0, X.jsx)("b", { children: a }), t] })] });
}
var X1 = ({ delta: e }) => (0, X.jsxs)("p", { children: ["两次独立积分的结果相差 ", ue(e, 3), "。页面显示经舍入的近似值，差值仅用于交叉核对。"] });
function qn(e, a, t, l, r, u = false, n = false) {
  let { w: o, h: s, v: i, c: d, dark: h, grid: p, hover: m } = e, v = pu(h), M = Math.max(1e-10, (t - a) / 2), S = Math.max(1e-10,
  (r - l) / 2), b = (a + t) / 2, x = (l + r) / 2, y = (o - (n ? 0 : o > 550 ? 160 : 78)) / (2 * M), w = (n ? s : Math.max(64, s - 157)) /
  (2 * S);
  u && (y = w = Math.min(y, w)), y *= i.zoom, w *= i.zoom;
  let C = s / 2 + (n ? 0 : 5) + i.dy, T = (W) => o / 2 + i.dx + (W - b) * y, A = (W) => C - (W - x) * w, z = (W) => (W - o / 2 - i.
  dx) / y + b, D = (W) => (C - W) / w + x, E = z(0), N = z(o), G = D(s), U = D(0), Y = Ol(T(0), 10, o - 10) ? T(0) : Ue(T(0), 32, o -
  25), Z = Ol(A(0), 10, s - 10) ? A(0) : Ue(A(0), 65, s - 46), Q = Y < (o < 620 ? 155 : 238) || Y > o - (o < 620 ? 128 : 187) ? o <
  620 ? 58 : 72 : 14, ne = Rn(N - E, o / 75), oe = Rn(U - G, s / 57), ce = (W, Ce, O) => Array.from({ length: Math.max(0, Math.min(
  150, Math.ceil(Ce / O) - Math.ceil(W / O))) }, (le, Le) => (Le + Math.ceil(W / O)) * O);
  if (p) {
    for (let W of ce(E, N, ne / 2)) _e(d, [[T(W), 0], [T(W), s]], Math.abs(W / ne % 1) > 0.1 ? v.fine : v.grid);
    for (let W of ce(G, U, oe / 2)) _e(d, [[0, A(W)], [o, A(W)]], Math.abs(W / oe % 1) > 0.1 ? v.fine : v.grid);
  }
  let qe = n && Z > s - 26 ? -1 : 1;
  (!n || Z === A(0)) && gu(d, [0, Z], [o - 11, Z], v.axis), (!n || Y === T(0)) && gu(d, [Y, s], [Y, Q], v.axis);
  for (let W of ce(E, N, ne)) !W || T(W) > o - 32 || T(W) < 18 || Math.abs(T(W) - Y) < 19 || (_e(d, [[T(W), Z], [T(W), Z + 4 * qe]],
  v.axis), Ua(d, [T(W), Z + 16 * qe], ue(W, 5), v.text, v.bg));
  for (let W of ce(G, U, oe)) !W || A(W) < Q + 17 || A(W) > s - 16 || Math.abs(A(W) - Z) < 13 || (_e(d, [[Y - 4, A(W)], [Y, A(W)]],
  v.axis), Ua(d, [Y - 8, A(W)], ue(W, 5), v.text, v.bg, "right"));
  Ua(d, [o - 20, Z - 16], "x", v.ink, v.bg, "center", true, 17), Ua(d, [Y + 15, Q + 8], "y", v.ink, v.bg, "center", true, 17), Y ===
  T(0) && Z === A(0) && Ua(d, [Y - 11, Z + 15 * qe], "O", v.text, v.bg, "center", true, 14);
  let ye = (W, Ce) => [T(W), A(Ce)];
  function Ee(W, Ce, O = [], le = E, Le = N, ee = 2.6) {
    d.beginPath();
    let se = NaN;
    for (let me of Aa(Math.max(E, le), Math.min(N, Le), Math.ceil(o * 1.8))) {
      let Ie = A(W(me));
      Number.isFinite(Ie) && Math.abs(Ie) < s * 100 ? (!Number.isFinite(se) || Math.abs(se - Ie) > s * 1.3 ? d.moveTo(T(me), Ie) :
      d.lineTo(T(me), Ie), se = Ie) : se = NaN;
    }
    d.strokeStyle = Ce, d.lineWidth = ee, d.setLineDash(O), d.stroke(), d.setLineDash([]);
  }
  function Ne(W, Ce, O) {
    _e(d, [[T(W), Z], ye(W, Ce), [Y, A(Ce)]], O, 1.1, [4, 5]);
  }
  function re(W, Ce = true) {
    if (!m || m[1] < 50 || m[1] > s - 36) return;
    let [O, le] = m, Le = Ce ? z(O) : D(le), ee = W.map(([me, Ie]) => ({ color: Ie, y: me(Le) })).filter((me) => Number.isFinite(me.
    y));
    if (!ee.length) return;
    _e(d, Ce ? [[O, 0], [O, s]] : [[0, le], [o, le]], v.text + "88", 1, [4, 5]), ee.forEach(({ color: me, y: Ie }) => {
      Ta(d, Ce ? ye(Le, Ie) : ye(Ie, Le), 4.5, me, v.bg);
    });
    let se = (Ce ? "x" : "y") + " = " + ue(Le, 4) + "  |  " + ee.map((me) => ue(me.y, 5)).join(" , ");
    q0(d, [Ue(O, Math.min(o / 2, 114), Math.max(o / 2, o - 114)), Ue(le - 32, 76, s - 50)], se, v.ink, v.bg);
  }
  return { p: v, c: d, px: z, py: D, X: T, Y: A, screen: ye, left: E, right: N, bottom: G, top: U, curve: Ee, guide: Ne, probe: re };
}
function V5(e, a) {
  return { pick: (t, l) => Math.hypot(t - e[0], l - e[1]) < 22, drag: a };
}
function _1(e, a, t, l, r, u = false, n = true) {
  return (o) => {
    let s = e.outer === "y", i = Math.min(e.a, 0), d = Math.max(e.b, 0), h = Math.min(0, e.bottom), p = Math.max(0, e.top), { c: m,
    p: v, screen: M, px: S, py: b, probe: x } = s ? qn(o, h, p, i, d, true) : qn(o, i, d, h, p, true), y = (Q, ne) => s ? M(ne, Q) :
    M(Q, ne), w = Aa(e.a, e.b, 720), C = w.map((Q) => y(Q, e.f.fn(Q))), T = w.map((Q) => y(Q, e.g.fn(Q))), A = m.createLinearGradient(
    0, 30, 0, o.h - 10);
    A.addColorStop(0, v.blue + "54"), A.addColorStop(1, v.blue + "19"), m.beginPath();
    for (let [Q, ne] of [...C, ...T.slice().reverse()]) m.lineTo(Q, ne);
    m.closePath(), m.fillStyle = A, m.fill("evenodd");
    for (let Q of [0, w.length - 1]) _e(m, [C[Q], T[Q]], v.blue, 1.6, [5, 4]);
    _e(m, C, v.blue, 2.7), _e(m, T, v.violet, 2.7);
    for (let Q of [0, w.length - 1]) for (let ne of [T, C]) Ta(m, ne[Q], 4, ne === C ? v.blue : v.violet, v.bg);
    if (r) {
      let Q = r.axis === "x";
      _e(m, Q ? [[0, M(0, 0)[1]], [o.w, M(0, 0)[1]]] : [[M(0, 0)[0], 0], [M(0, 0)[0], o.h]], v.ink, 1.6, [9, 5]);
    }
    let z = r ? r.axis === "x" === u : a, D = z ? e.bottom : e.a, E = z ? e.top : e.b, N = r ? u ? r.rmin : r.start : D, G = r ? u ?
    r.rmax : r.end : E, U = aa(N, G, t), Y = r && u && U !== 0 ? [U, -U] : [U], Z = [];
    if (n) for (let Q of Y) {
      let ne = z ? e.horizontal(Q) : e.vertical(Q);
      for (let [oe, ce] of ne) {
        let xe = (Ne) => z ? y(Ne, Q) : y(Q, Ne), qe = xe(oe), ye = xe(ce), Ee = xe((oe + ce) / 2);
        _e(m, [qe, ye], v.orange + "3a", 13), _e(m, [qe, ye], v.orange, 3), Ta(m, qe, 4, v.orange, v.bg), Ta(m, ye, 4, v.orange, v.
        bg), Ta(m, Ee, 6, v.orange, v.bg), Z.push(Ee);
      }
    }
    return !Z.some((Q) => o.hover && Math.hypot(Q[0] - o.hover[0], Q[1] - o.hover[1]) < 23) && !o.moving && x([[(Q) => Ol(Q, e.a, e.
    b) ? e.f.fn(Q) : NaN, v.blue], [(Q) => Ol(Q, e.a, e.b) ? e.g.fn(Q) : NaN, v.violet]], !s), { pick: (Q, ne) => Z.some((oe) => Math.
    hypot(oe[0] - Q, oe[1] - ne) < 23), drag: (Q, ne) => {
      let oe = z === s ? S(Q) : b(ne);
      l(Ue(((r && u ? Math.abs(oe) : oe) - N) / (G - N), 0, 1));
    } };
  };
}
function X5(e, a, t, l, r, u) {
  return (n) => {
    let { center: o, f: s, approx: i, coeff: d } = e, h = o - a, p = o + a, m = Aa(h, p, 280).map((G) => s.fn(G)).filter(Number.isFinite).
    sort((G, U) => G - U), v = Math.min(0, m[Math.floor(m.length * 0.04)] ?? -1, s.fn(o)), M = Math.max(0, m[Math.floor(m.length *
    0.96)] ?? 1, s.fn(o)), S = (G) => Math.abs(i(G) - s.fn(G));
    u && (v = 0, M = Math.max(1e-9, ...Aa(h, p, 200).map(S).filter(Number.isFinite))), M - v < 1e-9 && (M += 1, v -= 1);
    let b = qn(n, h, p, v, M), { p: x, screen: y, c: w, curve: C, guide: T, probe: A } = b;
    if (u) C(S, x.orange);
    else {
      if (r) for (let G = Math.max(1, d.length - 5); G < d.length; G++) {
        let U = d.slice(0, G);
        C((Y) => U.reduceRight((Z, Q) => Z * (Y - o) + Q, 0), x.violet + "50", [4, 5], b.left, b.right, 1.3);
      }
      C(s.fn, x.blue, [], b.left, b.right, 3.1), C(i, x.violet, [9, 5], b.left, b.right, 2.7);
    }
    let z = u ? S(t) : s.fn(t), D = u ? 0 : s.fn(o);
    T(o, D, x.green + "91");
    let E = y(o, D);
    if (Ta(w, E, 5.5, x.green, x.bg), Ua(w, [E[0] - 13, E[1] - 17], "a", x.green, x.bg, "center", true, 18), !Number.isFinite(z)) {
      A([[s.fn, x.blue]]);
      return;
    }
    let N = y(t, z);
    if (!u && Number.isFinite(i(t))) {
      let G = y(t, i(t));
      _e(w, [N, G], x.orange, 2.2), Ta(w, G, 5, x.violet, x.bg);
    }
    return T(t, z, x.orange + "88"), Ta(w, N, 5.8, x.orange, x.bg), n.moving || A(u ? [[S, x.orange]] : [[s.fn, x.blue], [i, x.violet]]),
    V5(N, (G) => l(Ue(b.px(G), h, p)));
  };
}
function _5(e, a, t, l) {
  return (r) => {
    let { f: u, a: n, b: o, fa: s, fb: i, low: d, high: h, solutions: p } = e, m = qn(r, n, o, d === h ? d - 1 : d, d === h ? h + 1 :
    h), { p: v, screen: M, c: S, guide: b } = m, x = aa(n, o, a), y = u.d(x);
    m.curve(u.fn, v.blue + "65", [], m.left, m.right, 2), m.curve(u.fn, v.blue, [], n, o, 3);
    for (let [C, T, A] of [[n, s, "A"], [o, i, "B"]]) b(C, T, v.axis + "aa"), Ta(S, M(C, T), 5.5, v.blue, v.bg), Ua(S, [m.X(C) + (A ===
    "A" ? -13 : 13), m.Y(T) - 18], A, v.blue, v.bg, "center", true, 18);
    if (_e(S, [M(n, s), M(o, i)], v.violet, 2.3, [8, 5]), l) for (let C of p) b(C, u.fn(C), v.green + "88"), Ta(S, M(C, u.fn(C)), 5,
    v.green, v.bg);
    let w = M(x, u.fn(x));
    return Number.isFinite(y) && m.curve((C) => u.fn(x) + y * (C - x), v.orange, [], m.left, m.right, 2.4), b(x, u.fn(x), v.orange +
    "77"), Ta(S, w, 6, v.orange, v.bg), Ua(S, [w[0] + 12, w[1] - 18], "ξ", v.orange, v.bg, "center", true, 20), r.moving || m.probe(
    [[u.fn, v.blue]]), V5(w, (C) => t(Ue((m.px(C) - n) / (o - n), 1e-6, 0.999999)));
  };
}
function Y5(e, a, t, l, r) {
  let [u, n] = In(Ga(t), Ga(l)), o = jt(e, a), s = pi(o.fn, u, n, 640), i = o.fn(u), d = o.fn(n), h = Math.abs(i - d) <= 1e-11 * s.
  spread + 4 * Number.EPSILON * Math.max(Math.abs(i), Math.abs(d)), p = (d - i) / (n - u), m = r ? 0 : p, v = Math.max(Number.MIN_VALUE,
  Math.abs(p), s.spread / (n - u)), M = (C) => o.d(C) - m, S = Aa(u, n, 384).slice(1, -1), b = S.map((C) => M(C));
  for (let C = 0; C < b.length; C++) {
    if (!Number.isFinite(b[C])) throw Error("区间内存在无法求导的点，请检查中值定理的条件");
    if (C === 0 || Math.abs(b[C] - b[C - 1]) <= v * 0.15) continue;
    let T = S[C - 1], A = S[C], z = b[C - 1], D = b[C];
    for (let E = 0; E < 32; E++) {
      let N = (T + A) / 2, G = M(N);
      if (!Number.isFinite(G)) throw Error("区间内可能有尖点，无法确认可导性");
      Math.abs(G - z) > Math.abs(G - D) ? (A = N, D = G) : (T = N, z = G);
    }
    if (Math.abs(z - D) > v * 1e-3) throw Error("检测到导数突变或无穷大，请检查区间内的可导性");
  }
  let x = !r || h, y = x && b.every((C) => Math.abs(C) <= 1e-12 * v), w = !x || y ? [] : Br(M, u, n, 896, 1e-10 * v).filter((C) => C >
  u + (n - u) * 1e-9 && C < n - (n - u) * 1e-9 && Math.abs(M(C)) < v * 1e-7);
  return { a: u, b: n, fa: i, fb: d, slope: p, goal: m, f: o, equal: h, all: y, applicable: x, solutions: w, low: Math.min(...s.y),
  high: Math.max(...s.y) };
}
function j5(e, a, t, l) {
  let r = Ga(t), u = jt(e, a);
  Nl(u.fn(r), "展开点超出定义域");
  let n = u.coefficients(r, l);
  return { f: u, center: r, coeff: n, approx: (o) => W2(n, r, o) };
}
function Q5(e, a) {
  let t = a === 0 ? "x" : "(x" + (a > 0 ? "-" : "+") + ua(Math.abs(a)) + ")", l = "";
  return e.forEach((r, u) => {
    if (r === 0) return;
    let n = r < 0 ? "-" : l ? "+" : "", o = Math.abs(r), s = Math.round(1 / o), i = u ? t + (u > 1 ? "^{" + u + "}" : "") : "";
    l += n + (o === 1 && u ? i : s > 1 && s < 1e9 && Math.abs(s * o - 1) < 1e-13 ? "\\frac{" + (i || "1") + "}{" + s + "}" : ua(o,
    6) + i);
  }), l || "0";
}
var Su = (e, a) => e[0] * a[0] + e[1] * a[1] + e[2] * a[2], Wa = (e, a) => [e[0] + a[0], e[1] + a[1], e[2] + a[2]], ta = (e, a) => [
e[0] * a, e[1] * a, e[2] * a], Ka = (e) => Math.hypot(...e);
function Z5(e, a, t, l) {
  let r = Ka(e), u = Ka(l);
  if (!r || !Number.isFinite(r) || r < 1e-10) throw Error("平面法向量不能为零或过小");
  if (!u || !Number.isFinite(u) || u < 1e-10) throw Error("直线方向向量不能为零或过小");
  let n = ta(e, 1 / r), o = ta(l, 1 / u), s = (Su(t, e) - a) / r, i = Wa(t, ta(n, -s)), d = ta(n, a / r), h = Ue(Su(n, o), -1, 1),
  p = Math.asin(Math.abs(h)) * 180 / Math.PI, m = Math.abs(h) < 1e-13, v = Math.abs(s) < 1e-11 * Math.max(1, Ka(t), Ka(d)), M = m ?
  v ? "直线在平面内" : "平行" : Math.abs(h) > 1 - 1e-13 ? "垂直相交" : "斜交", S = m ? null : (a - Su(t, e)) / Su(l,
  e), b = S === null ? null : Wa(t, ta(l, S));
  return { normal: e, d: a, p: t, u: l, n, dir: o, foot: i, origin: d, relation: M, parallel: m, angle: p, distance: Math.abs(s), t: S,
  meet: b, equation: e.map((x, y) => x ? (x < 0 ? "-" : "+") + (Math.abs(x) === 1 ? "" : ue(Math.abs(x))) + "xyz"[y] : "").join("").
  replace(/^\+/, "") + "=" + ue(a) };
}
var En = (e) => [e[0], e[1]];
function ji(e, a, t, l = false) {
  let { v: r, w: u, h: n } = e, o = r.yaw * (l ? 1.4 : 1), s = Math.cos(o), i = Math.sin(o), d = Math.cos(r.pitch), h = Math.sin(r.
  pitch), p = t * r.zoom;
  return { project: (v, M, S) => {
    if (v -= a[0], M -= a[1], S -= a[2], l) {
      let y = M;
      M = S, S = -y;
    }
    let b = s * v - i * S, x = i * v + s * S;
    return [u * 0.5 + r.dx + p * b, n * 0.51 + r.dy + p * (h * x - d * M), p * (d * x + h * M)];
  }, mag: p, a: s, b: i, p: d, q: h };
}
var wx = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
function Qi(e, a, t, l = false, r = "") {
  let { c: u, w: n, h: o, dark: s, grid: i } = e, { project: d, mag: h } = a, p = pu(s), m = (y) => En(d(...y)), v = m([0, 0, 0]),
  M = Rn(1 / h * 100, 1.65), S = (n + o) / h + t;
  if (i) {
    u.save();
    let y = u.createRadialGradient(n * 0.5, o * 0.5, 0, n * 0.5, o * 0.5, Math.max(n * 0.67, o * 0.75));
    y.addColorStop(0, s ? "#293c56" : "#d8e3f0"), y.addColorStop(0.55, s ? "#1f3045" : "#eff3f8"), y.addColorStop(1, p.bg), u.strokeStyle =
    y, u.lineWidth = 0.92, u.beginPath();
    let w = Math.max(M * 0.75, t / 65), C = Math.min(120, Math.ceil(S / w));
    for (let T = -C; T <= C; T++) {
      let A = T * w, z = m(l ? [-S, A, 0] : [-S, 0, A]), D = m(l ? [S, A, 0] : [S, 0, A]);
      u.moveTo(...z), u.lineTo(...D), u.moveTo(...m(l ? [A, -S, 0] : [A, 0, -S])), u.lineTo(...m(l ? [A, S, 0] : [A, 0, S]));
    }
    u.stroke(), u.restore();
  }
  let b = s ? "#abbdd7" : "#778da9", x = s ? "#bdd4ff" : "#455e82";
  for (let y = 0; y < 3; y++) {
    let w = wx[y], C = "xyz"[y], T = C === r ? x : b, A = m(w), z = A[0] - v[0], D = A[1] - v[1], E = Math.hypot(z, D);
    if (E < h * 0.075) continue;
    let N = D !== 0 ? v[0] + (62 - v[1]) / D * z : v[0], G = N < (n < 620 ? 164 : 248) || N > n - (n < 620 ? 155 : 200) ? n < 620 ?
    70 : 83 : 49, Y = Math.min(z > 0 ? (n - 32 - v[0]) / z : z < 0 ? (28 - v[0]) / z : 1 / 0, D > 0 ? (o - 39 - v[1]) / D : D < 0 ?
    (G - v[1]) / D : 1 / 0), Z = Math.min(S, Math.max(t * 1.1, (n + o) / E)), Q = Math.min(Math.max(t * 1.4, 75 / E), Y);
    if (Q <= 0) {
      _e(u, [m(ta(w, -Z)), m(ta(w, S))], T, 1);
      continue;
    }
    let ne = m(ta(w, Q));
    _e(u, [m(ta(w, -Z)), v], T + "a0", 1.1, [5, 5]), gu(u, v, ne, T, C === r ? 1.6 : 1.25, 8);
    let oe = ne[0] + z / E * 12, ce = ne[1] + D / E * 12;
    if (Ua(u, [oe, ce], C, p.ink, p.bg, "center", true, 20), !i) continue;
    let xe = Rn(1 / E * 100, 1.5), qe = D / E, ye = -z / E;
    for (let Ee = Math.max(-40, Math.ceil(-t / xe)); Ee * xe < Q - 20 / E; Ee++) {
      if (!Ee) continue;
      let [Ne, re] = m(ta(w, Ee * xe));
      Ne < 30 || Ne > n - 30 || re < 60 || re > o - 40 || (_e(u, [[Ne, re], [Ne - 4 * qe, re - 4 * ye]], T, 1), (l || Ee > 0 || y !==
      2) && Ua(u, [Ne - 14 * qe, re - 14 * ye], ue(Ee * xe, 3), p.text, p.bg, "center", false, 11));
    }
  }
  Ua(u, [v[0] - 12, v[1] - 12], "O", p.text, p.bg, "center", true, 15);
}
function K5(e, a) {
  let { dpr: t, c: l } = e, r = Ue(Math.floor((a[0] - 5) * t), 0, l.canvas.width - 1), u = Ue(Math.floor((a[1] - 5) * t), 0, l.canvas.
  height - 1), n = Math.max(1, Math.min(l.canvas.width - r, Math.ceil(a[2] * t) - r + Math.ceil(6 * t))), o = Math.max(1, Math.min(
  l.canvas.height - u, Math.ceil(a[3] * t) - u + Math.ceil(6 * t))), s = l.getImageData(r, u, n, o), i = s.data, d = new Float32Array(
  n * o);
  d.fill(-1e10);
  function h(S, b) {
    return [S[0] * t - r, S[1] * t - u, S[2], ...b];
  }
  function p(S, b, x) {
    let y = b[0] - S[0], w = b[1] - S[1], C = x[0] - S[0], T = x[1] - S[1], A = y * T - w * C;
    if (Math.abs(A) < 1e-7) return;
    let z = Math.max(0, Math.ceil(Math.min(S[0], b[0], x[0]) - 0.5)), D = Math.min(n - 1, Math.floor(Math.max(S[0], b[0], x[0]) - 0.5)),
    E = Math.max(0, Math.ceil(Math.min(S[1], b[1], x[1]) - 0.5)), N = Math.min(o - 1, Math.floor(Math.max(S[1], b[1], x[1]) - 0.5)),
    G = T / A, U = -C / A, Y = -w / A, Z = y / A, Q = b[2] - S[2], ne = x[2] - S[2];
    for (let oe = E; oe <= N; oe++) {
      let ce = (z + 0.5 - S[0]) * G + (oe + 0.5 - S[1]) * U, xe = (z + 0.5 - S[0]) * Y + (oe + 0.5 - S[1]) * Z, qe = oe * n + z;
      for (let ye = z; ye <= D; ye++, qe++, ce += G, xe += Y) {
        if (ce < -1e-6 || xe < -1e-6 || ce + xe > 1.000001) continue;
        let Ee = S[2] + Q * ce + ne * xe;
        if (Ee < d[qe]) continue;
        d[qe] = Ee;
        let Ne = 4 * qe;
        i[Ne] = S[3] + (b[3] - S[3]) * ce + (x[3] - S[3]) * xe, i[Ne + 1] = S[4] + (b[4] - S[4]) * ce + (x[4] - S[4]) * xe, i[Ne +
        2] = S[5] + (b[5] - S[5]) * ce + (x[5] - S[5]) * xe;
      }
    }
  }
  function m(S, b, x, y) {
    p(S, b, x), p(S, x, y);
  }
  function v(S, b = 2.2) {
    let x = Math.floor(S[0] * t) - r, y = Math.floor(S[1] * t) - u;
    return x < 0 || x >= n || y < 0 || y >= o || d[y * n + x] < S[2] + b;
  }
  function M(S, b, x = 1, y = "", w = [], C = 2.2) {
    let T = (A, z) => {
      l.beginPath();
      let D = false;
      for (let E = 1; E < S.length; E++) {
        let N = S[E - 1], G = S[E], U = Math.min(60, Math.max(1, Math.ceil(Math.hypot(G[0] - N[0], G[1] - N[1]) / 2.8)));
        for (let Y = 0; Y < U; Y++) {
          let Z = (Y + 0.5) / U, Q = [N[0] + Z * (G[0] - N[0]), N[1] + Z * (G[1] - N[1]), N[2] + Z * (G[2] - N[2])];
          if (v(Q, C) !== A) {
            D = false;
            continue;
          }
          D || l.moveTo(N[0] + Y / U * (G[0] - N[0]), N[1] + Y / U * (G[1] - N[1])), l.lineTo(N[0] + (Y + 1) / U * (G[0] - N[0]), N[1] +
          (Y + 1) / U * (G[1] - N[1])), D = true;
        }
      }
      l.setLineDash(A ? w : [4, 5]), l.strokeStyle = z, l.lineWidth = A ? x : Math.min(x, 1.4), l.stroke(), l.setLineDash([]);
    };
    y && T(false, y), T(true, b);
  }
  return { quad: m, vertex: h, visible: v, stroke: M, commit: () => l.putImageData(s, r, u) };
}
function W5(e) {
  let a = e.axis === "x", t = a ? e.diskCuts : e.shellCuts, l = a ? e.disks : e.shells, r = [], u = t.at(-1) - t[0];
  for (let o = 1; o < t.length; o++) {
    let s = t[o - 1], i = t[o], d = Math.max(4, Math.ceil(96 * (i - s) / u / 4) * 4), h = [];
    for (let p = 0; p <= d; p++) {
      let m = aa(s, i, p / d);
      l(p === 0 ? aa(s, i, 1e-10) : p === d ? aa(s, i, 1 - 1e-10) : m).forEach(([M, S], b) => {
        h[b] || (h[b] = []), h[b].push({ t: m, u: M, v: S });
      });
    }
    r.push(...h.filter((p) => p.length > 1));
  }
  let n = [];
  if (!a) for (let o = 1; o < t.length - 1; o++) {
    let s = t[o], i = Math.min(s - t[o - 1], t[o + 1] - s) * 1e-10, d = l(s - i), h = l(s + i), p = Qt([...d.flat(), ...h.flat()],
    1e-8 * (e.end - e.start)), m = (v, M) => M.some(([S, b]) => S <= v && v <= b);
    for (let v = 1; v < p.length; v++) {
      let M = p[v - 1], S = p[v], b = (M + S) / 2;
      m(b, d) !== m(b, h) && n.push({ t: s, u: M, v: S });
    }
  }
  return { patches: r, walls: n };
}
var Y1 = (e, a, t) => [aa(e[0], a[0], t), aa(e[1], a[1], t), aa(e[2], a[2], t)];
function J5(e, { patches: a, walls: t }, l, r, u, n, o) {
  return (s) => {
    let { w: i, h: d, c: h, dark: p, moving: m } = s, v = e.axis === "x", M = e.end - e.start, S = e.rmax, b = (e.start + e.end) /
    2, x = Math.min((i - (i < 600 ? 67 : 142)) / (v ? 0.86 * M + 1.08 * S : 2.05 * S), (d - (i < 600 ? 102 : 103)) / (v ? 0.2 * M +
    1.92 * S : 0.93 * M + 0.8 * S)), y = v ? [b + M * 0.023, 0, 0] : [0, b, 0], w = ji(s, y, Math.max(x, 1e-8)), { mag: C, project: T } = w,
    A = Math.max(S, Math.abs(e.start), Math.abs(e.end));
    Qi(s, w, A, false, e.axis);
    let z = l * Math.PI / 180, D = Math.max(4, Math.ceil((m ? 88 : 144) * l / 360 / 4) * 4), E = Aa(0, z, D), N = E.map(Math.cos),
    G = E.map(Math.sin), U = (ee, se, me) => v ? T(ee, se * N[me], -se * G[me]) : T(se * N[me], ee, -se * G[me]), Y = (ee, se, me) => v ?
    U(ee, se, me) : U(se, ee, me), Z = (ee, se) => E.map((me, Ie) => U(ee, se, Ie)), Q = (ee) => U(ee, 0, 0), ne = C * Math.hypot(
    M * 0.56, S), oe = T(...y), ce = K5(s, [oe[0] - ne, oe[1] - ne, oe[0] + ne, oe[1] + ne]), { vertex: xe, quad: qe } = ce, ye = [],
    Ee = p ? "#b4e3ff5c" : "#0f49b461", Ne = p ? "#bbe7ff" : "#235cc6", re = p ? "#d4c4ff" : "#5338bf", W = (ee, se) => {
      let me = v ? N[ee] * 0.9 - G[ee] * 0.46 : N[ee] * 0.45 - G[ee] * 0.85, Ie = v ? N[ee] * w.q - G[ee] * w.a * w.p : w.b * w.p *
      N[ee] - w.a * w.p * G[ee], ie = Ue(0.48 + 0.38 * me + 0.14 * Ie, 0, 1);
      return se ? Y1(p ? [41, 42, 128] : [64, 51, 163], p ? [159, 137, 251] : [175, 154, 255], 1 - ie) : ie < 0.53 ? Y1([27, 53, 174],
      [46, 121, 250], ie / 0.53) : Y1([46, 121, 250], [105, 227, 254], (ie - 0.53) / 0.47);
    }, Ce = E.map((ee, se) => W(se, false)), O = E.map((ee, se) => W(se, true)), le = Math.max(1, Math.round(D / Math.max(2, l / 12))),
    Le = (ee, se, me, Ie, ie = false) => {
      for (let ze = 1; ze < ee.length; ze++) qe(xe(ee[ze - 1], me), xe(ee[ze], me), xe(se[ze], Ie), xe(se[ze - 1], Ie)), ie && o &&
      ze % le === 0 && ye.push({ pts: [ee[ze], se[ze]], col: Ee, width: 0.76 });
    };
    for (let ee of a) {
      let se = [], me = [];
      for (let [ie, ze] of ee.entries()) if (se.push(E.map((da, Te) => Y(ze.t, ze.u, Te))), me.push(E.map((da, Te) => Y(ze.t, ze.v,
      Te))), ie !== 0) for (let [da, Te] of [[se, O], [me, Ce]]) {
        let wt = da[ie - 1], On = da[ie];
        for (let Wt = 1; Wt <= D; Wt++) qe(xe(wt[Wt - 1], Te[Wt - 1]), xe(wt[Wt], Te[Wt]), xe(On[Wt], Te[Wt]), xe(On[Wt - 1], Te[Wt -
        1]));
        o && ie % 4 === 0 && ie !== ee.length - 1 && ye.push({ pts: On, col: Ee, width: 0.82 });
      }
      let Ie = ee.length - 1;
      for (let ie of [0, Ie]) {
        let ze = v ? ie === 0 ? e.start : e.end : ie === 0 ? e.rmin : e.rmax;
        if (!(Math.abs(ee[ie].t - ze) > 1e-8)) {
          if (Le(se[ie], me[ie], p ? [101, 137, 225] : [134, 176, 253], p ? [65, 118, 225] : [92, 153, 251], true), o) for (let da = 1; da <
          6; da++) {
            let Te = E.map((wt, On) => Y(ee[ie].t, aa(ee[ie].u, ee[ie].v, da / 6), On));
            ye.push({ pts: Te, col: Ee, width: 0.7 });
          }
          ye.push({ pts: se[ie], col: re, width: 1.5 }, { pts: me[ie], col: Ne, width: 1.55 });
        }
      }
      for (let ie = 0; ie <= D; ie++) {
        let ze = ie === 0 || ie === D;
        if (l === 360 && ze || !ze && (!o || ie % le)) continue;
        let da = se.map((wt) => wt[ie]), Te = me.map((wt) => wt[ie]);
        ze && (Le(da, Te, p ? [95, 125, 215] : [166, 194, 255], p ? [104, 181, 236] : [203, 234, 255]), Math.abs(ee[0].t - (v ? e.
        start : e.rmin)) < 1e-8 && ye.push({ pts: [da[0], Te[0]], col: Ne, width: 1.4 }), Math.abs(ee[Ie].t - (v ? e.end : e.rmax)) <
        1e-8 && ye.push({ pts: [da[Ie], Te[Ie]], col: Ne, width: 1.4 })), ye.push({ pts: Te, col: ze ? Ne : Ee, width: ze ? 2 : 0.85 },
        { pts: da, col: ze ? re : Ee, width: ze ? 2 : 0.8 });
      }
    }
    for (let ee of t) {
      let se = E.map((Ie, ie) => Y(ee.t, ee.u, ie)), me = E.map((Ie, ie) => Y(ee.t, ee.v, ie));
      Le(se, me, [114, 153, 245], [95, 160, 241], true), ye.push({ pts: se, col: Ne, width: 1.5 }, { pts: me, col: Ne, width: 1.5 });
    }
    ce.commit();
    for (let { pts: ee, col: se, width: me } of ye) ce.stroke(ee, se, me);
    if (ce.stroke([Q(e.start - 0.2 * M), Q(e.end + 0.24 * M)], p ? "#d1e0ff" : "#345387", 1.5, "#d0e8ff99"), n) {
      let ee = u ? aa(e.rmin, e.rmax, r) : aa(e.start, e.end, r), se = u ? e.shells(ee) : e.disks(ee), me = p ? "#ffbd45" : "#ff91\
19";
      for (let [Ie, ie] of se) {
        let ze = u ? Z(Ie, ee) : Z(ee, Ie), da = u ? Z(ie, ee) : Z(ee, ie);
        h.beginPath(), ze.forEach((Te) => h.lineTo(...En(Te))), da.slice().reverse().forEach((Te) => h.lineTo(...En(Te))), h.closePath(),
        h.fillStyle = me + (u ? "30" : "55"), h.fill("evenodd");
        for (let Te of [ze, da]) ce.stroke(Te, me, 2.9, "#ffb52e", [], 4);
        if (l !== 360) for (let Te of [0, D]) ce.stroke([ze[Te], da[Te]], me, 3.1, "#ffd275", [], 5);
        if (u && z > 0) for (let Te = le; Te < D; Te += le * 2) ce.stroke([ze[Te], da[Te]], me + "b8", 1.3, "#ffbc5699");
      }
    }
  };
}
var P = Ge(Ha(), 1), Ki = (e) => ua(e, 9), hl = (e) => ue(e, 8), Zi = (e, a) => "\\int_{" + Ki(e) + "}^{" + Ki(a) + "}", Wi = (e) => "\
\\left(" + e + "\\right)^2";
function Mx(e, a, t) {
  let l = a.axis;
  if (t) {
    let n = "H(r)", o = l === "y" ? e.standard : e.bands;
    if (!a.folded && o.length === 1 && o[0].edges.length === 1) {
      let [s, i] = o[0].edges[0];
      n = "\\left[" + i.label + (s.label === "0" ? "" : "-(" + s.label + ")") + "\\right]";
      let d = l === "y" ? "x" : "y";
      return "V=2\\pi " + Zi(a.rmin, a.rmax) + d + n + "\\,d" + d;
    }
    return "V=2\\pi " + Zi(a.rmin, a.rmax) + "r\\," + n + "\\,dr";
  }
  let r = "A(" + l + ")", u = l === "x" ? e.standard : e.bands;
  if (!a.folded && u.length === 1 && u[0].edges.length === 1) {
    let [n, o] = u[0].edges[0];
    return r = "\\left[" + Wi(o.label) + (n.label === "0" ? "" : "-" + Wi(n.label)) + "\\right]", "V=\\pi " + Zi(a.start, a.end) +
    r + "\\,d" + l;
  }
  return "V=" + Zi(a.start, a.end) + r + "\\,d" + l;
}
function Ix({ D: e, R: a, shell: t }) {
  let l = a.axis === "x" === t, r = l ? e.bands : e.standard;
  if (a.folded || r.length === 1 && r[0].edges.length === 1) return null;
  let u = l ? "y" : "x";
  return (0, P.jsxs)(P.Fragment, { children: [(0, P.jsx)("p", { children: t ? "柱壳高度按半径分段，同一半径的不同区间长度相加。" :
  "截面积按轴向位置分段，各段按外圆面积减内圆面积计算。" }), r.map((n, o) => (0, P.jsx)(ge, { block: true,
  s: (t ? "H" : "A") + "(" + u + ")=" + (t ? "" : "\\pi") + "\\left[" + n.edges.map(([s, i]) => t ? "\\left(" + i.label + (s.label ===
  "0" ? "" : "-(" + s.label + ")") + "\\right)" : Wi(i.label) + (s.label === "0" ? "" : "-" + Wi(s.label))).join("+") + "\\right],\\\
quad " + Ki(n.from) + "<" + u + "<" + Ki(n.to) }, o)), l && e.pieces.filter((n) => n.branch).map((n) => (0, P.jsxs)("p", { children: [
  (0, P.jsx)(ge, { s: n.branch }), " 取 x ∈ [", ue(n.l), ", ", ue(n.r), "] 上的单调分支。"] }, n.branch))] });
}
function e6({ m: e, patch: a, outer: t = "x" }) {
  return (0, P.jsxs)(P.Fragment, { children: [(0, P.jsxs)(oa, { label: "边界函数", other: (0, P.jsxs)("span", { className: "mu\
ted", children: [t === "x" ? "y" : "x", " 关于 ", t, " 的函数"] }), children: [(0, P.jsx)(Da, { tint: "blue", label: "边界函数 f",
  vars: t === "x" ? "xk" : "yk", prefix: (0, P.jsx)(ge, { s: "f(" + t + ")=" }), value: e.f, set: (r) => a({ f: r }) }), (0, P.jsx)(
  Da, { tint: "violet", label: "边界函数 g", vars: t === "x" ? "xk" : "yk", prefix: (0, P.jsx)(ge, { s: "g(" + t + ")=" }), value: e.
  g, set: (r) => a({ g: r }) })] }), (0, P.jsx)(G5, { a: e.a, b: e.b, setA: (r) => a({ a: r }), setB: (r) => a({ b: r }), variable: t })] });
}
var Ji = (e, a) => (0, P.jsxs)("span", { className: "metric", children: [e, (0, P.jsx)("b", { children: a })] }), kx = (e) => ue(e *
100, 4) + "%";
function a6({ m: e, patch: a }) {
  let t = (0, Q1.useMemo)(() => Ut(() => {
    let S = Kc(e), b = a3(S, e.axis);
    return { D: S, R: b, mesh: W5(b) };
  }), [e.a, e.b, e.f, e.g, e.axis, e.k]), l = t.data?.D, r = t.data?.R, u = e.flat, n = e.shell, o = bu(u ? e.slice : e.angle, 0, u ?
  1 : 360, u ? 6 : 9, u ? 1e-3 : 1, (S) => a(u ? { slice: S, show: true } : { angle: S })), s = r ? n ? aa(r.rmin, r.rmax, e.slice) :
  aa(r.start, r.end, e.slice) : 0, i = r ? n ? r.rmin : r.start : 0, d = r ? n ? r.rmax : r.end : 1, h = r ? n ? r.shells(s) : r.disks(
  s) : [], p = (n ? "r" : e.axis) + " = " + ue(s, 5), m = (S) => {
    u && o.stop(), a({ slice: S, show: true });
  }, v = r ? n ? r.shell.value : r.disk.value : 0, M = n ? "柱壳" : "盘环";
  return (0, P.jsx)(Ql, { three: !u, playing: o.playing, resetKey: e.axis, error: t.error, draw: t.data && (u ? _1(l, false, e.slice,
  m, r, n, e.show) : J5(r, t.data.mesh, e.angle, e.slice, n, e.show, e.mesh)), tools: (0, P.jsx)(Ft, { small: true, label: "视图",
  value: u ? "2" : "3", options: [["3", (0, P.jsxs)(P.Fragment, { children: [(0, P.jsx)(uu, {}), "三维立体"] })], ["2", (0, P.
  jsxs)(P.Fragment, { children: [(0, P.jsx)(nu, {}), "平面区域"] })]], onChange: (S) => {
    o.stop(), a({ flat: S === "2" });
  } }), extra: !u && (0, P.jsx)(Ba, { label: "表面网格", "aria-pressed": e.mesh, onClick: () => a({ mesh: !e.mesh }), children: (0,
  P.jsx)(Ir, {}) }), legend: (0, P.jsx)(jl, { items: u ? [["f(x)", "blue"], ["g(x)", "violet"], ...e.show ? [["积分微元", "ora\
nge"]] : []] : [["旋转曲面", "blue", "square"], ["内侧曲面", "violet", "square"], ...e.show ? [[M + "微元", "orange", "s\
quare"]] : []] }), timeline: (0, P.jsx)(yu, { state: o, label: u ? "微元位置" : "旋转角度", value: u ? kx(e.slice) : e.angle +
  "°", ticks: u ? ["0%", "25%", "50%", "75%", "100%"] : ["0°", "90°", "180°", "270°", "360°"], disabled: !!t.error }), controls: (0,
  P.jsxs)(P.Fragment, { children: [(0, P.jsx)(e6, { m: e, patch: a }), (0, P.jsx)(Or, { values: e.f + e.g, k: e.k, set: (S) => a({
  k: S }) }), (0, P.jsx)("div", { className: "divider" }), (0, P.jsx)(oa, { label: "旋转轴", children: (0, P.jsx)(Ft, { label: "\
旋转轴", value: e.axis, options: [["x", (0, P.jsxs)(P.Fragment, { children: [(0, P.jsx)(s0, {}), "绕 x 轴"] })], ["y", (0, P.
  jsxs)(P.Fragment, { children: [(0, P.jsx)(i0, {}), "绕 y 轴"] })]], onChange: (S) => a({ axis: S }) }) }), (0, P.jsx)(oa, { label: "\
积分方法", children: (0, P.jsx)(Ft, { label: "积分方法", value: n ? "shell" : "disk", options: [["disk", (0, P.jsxs)(P.Fragment,
  { children: [(0, P.jsx)(_o, {}), "盘环法"] })], ["shell", (0, P.jsxs)(P.Fragment, { children: [(0, P.jsx)(Yo, {}), "柱壳法"] })]],
  onChange: (S) => a({ shell: S === "shell", show: true }) }) }), (0, P.jsx)("div", { className: "divider" }), (0, P.jsx)(vu, { label: "\
显示积分微元", checked: e.show, set: (S) => a({ show: S }) }), (0, P.jsxs)("div", { className: "subcontrol" + (e.show ? "" :
  " inactive"), children: [(0, P.jsxs)("div", { className: "group-label", children: [(0, P.jsx)("span", { children: "微元位置" }),
  e.show && r ? (0, P.jsx)(xu, { prefix: (n ? "r" : e.axis) + " =", orange: true, label: "微元位置", value: s, min: i, max: d,
  set: (S) => m((S - i) / (d - i)) }) : (0, P.jsx)("output", { className: "orange", children: p })] }), (0, P.jsx)(Yl, { label: "微\
元位置", min: 0, max: 1, step: "any", disabled: !e.show, value: e.slice, set: m })] }), r && e.show && (0, P.jsxs)("div", { className: "\
readout", children: [n ? "壳高 H" : "截面积 A", (0, P.jsx)("strong", { children: ue(n ? kn(h) : r.area(s), 7) })] })] }), results: l &&
  r && (0, P.jsxs)(Lu, { title: M + "法积分式", math: (0, P.jsx)(ge, { block: true, s: Mx(l, r, n) }), caption: "完整体积 V",
  value: "≈ " + hl(v), info: (0, P.jsxs)(P.Fragment, { children: [!u && Ji("已扫体积", hl(v * e.angle / 360)), Ji("区域面积",
  hl(Ax(l))), r.folded && (0, P.jsx)("span", { children: "已沿旋转轴折叠并合并重叠区间" })] }), children: [(0, P.jsxs)(
  it, { n: 1, title: "先确定旋转区域", children: [(0, P.jsxs)("p", { children: ["在 ", ue(l.a), " ≤ x ≤ ", ue(l.b), " \
上，取两条曲线之间的区域，绕 ", e.axis, " 轴旋转。", r.folded ? "先将负向半径反射到正向，再合并重叠区间。动画从合并后的半截面开始。" :
  ""] }), (0, P.jsx)(ge, { block: true, s: "f(x)=" + l.f.tex + ",\\quad g(x)=" + l.g.tex })] }), (0, P.jsxs)(it, { n: 2, title: "沿" +
  (n ? "平行于" : "垂直于") + "旋转轴的方向切片", children: [(0, P.jsxs)("p", { children: [p, " 时，", n ? "柱壳在轴向的\
区间" : "盘环的半径区间", "为 ", Jc(h), "。", n ? "H 是各段的总长度。" : "A 是同一截面上各个圆环面积之和，内半径为零时得到圆盘。"] }),
  (0, P.jsx)(ge, { block: true, s: n ? "dV=2\\pi rH(r)\\,dr" : "dV=A(" + e.axis + ")\\,d" + e.axis + ",\\quad A=\\pi\\sum_i(R_i^2-r_i\
^2)" }), (0, P.jsxs)("p", { children: ["当前微元的体积系数为 ", hl(n ? r.lateral(s) : r.area(s)), "。橙色轮廓标出微元，虚线表示被遮挡部分。"] }),
  (0, P.jsx)(Ix, { D: l, R: r, shell: n })] }), (0, P.jsxs)(it, { n: 3, title: "两种方法交叉核对", children: [(0, P.jsxs)(
  "p", { children: ["盘环法得到 ", hl(r.disk.value), "，柱壳法得到 ", hl(r.shell.value), "。完整体积按 360° 计算，已扫体积等于完整体积乘以旋转\
角度占比。"] }), (0, P.jsx)(X1, { delta: r.delta })] })] }) });
}
var j1 = /* @__PURE__ */ new WeakMap();
function Ax(e) {
  return j1.has(e) || j1.set(e, C0()((a) => kn(e.vertical(a)), e.xcuts).value), j1.get(e);
}
var $5 = (e, a) => e.replace(/exp|[xy]/gi, (t) => t.length === 1 ? a : t);
function t6({ m: e, patch: a }) {
  let t = (0, Q1.useMemo)(() => Ut(() => {
    let v = Kc(e, e.outer);
    return { D: v, ...e3(v, e.h, e.k) };
  }), [e.a, e.b, e.f, e.g, e.k, e.h, e.outer]), l = t.data, r = l?.D, u = bu(e.pos, 0, 1, 7, 1e-3, (v) => a({ pos: v })), n = e.outer ===
  "y", o = e.swapped, s = n === o, i = s ? "x" : "y", d = s ? "y" : "x", h = r ? o ? aa(r.bottom, r.top, e.pos) : aa(r.a, r.b, e.pos) :
  0, p = r ? o ? r.horizontal(h) : r.vertical(h) : [];
  function m(v) {
    return !r || !l ? null : Wc(r, l.h.tex, v).map((M, S) => (0, P.jsx)(ge, { block: true, s: (S ? "+" : "I=") + M }, S));
  }
  return (0, P.jsx)(Ql, { playing: u.playing, resetKey: e.outer, error: t.error, draw: r && _1(r, o, e.pos, u.change), tools: (0, P.
  jsx)(Ft, { small: true, label: "切片方向", value: s ? "x" : "y", options: [["x", "竖向切片"], ["y", "横向切片"]], onChange: (v) => a(
  { swapped: v !== e.outer }) }), legend: (0, P.jsx)(jl, { items: [["边界 f", "blue"], ["边界 g", "violet"], ["积分微元", "\
orange"]] }), timeline: (0, P.jsx)(yu, { state: u, label: "切片位置", value: i + " = " + ue(h, 4), disabled: !!t.error }), controls: (0,
  P.jsxs)(P.Fragment, { children: [(0, P.jsx)(oa, { label: "区域描述", children: (0, P.jsx)(Ft, { label: "边界形式", value: e.
  outer, options: [["x", "y = f(x)"], ["y", "x = f(y)"]], onChange: (v) => {
    v !== e.outer && a({ outer: v, swapped: false, f: $5(e.f, v), g: $5(e.g, v) });
  } }) }), (0, P.jsx)(e6, { m: e, patch: a, outer: e.outer }), (0, P.jsx)(oa, { label: "被积函数", children: (0, P.jsx)(Da, { label: "\
被积函数", vars: "xyk", prefix: (0, P.jsx)(ge, { s: "F(x,y)=" }), value: e.h, set: (v) => a({ h: v }) }) }), (0, P.jsx)(Or, { values: e.
  f + e.g + e.h, k: e.k, set: (v) => a({ k: v }) }), (0, P.jsx)("div", { className: "divider" }), (0, P.jsxs)(oa, { label: "积分次序",
  other: (0, P.jsx)(ge, { s: "d" + d + "\\,d" + i }), children: [(0, P.jsxs)("button", { className: "swap", onClick: () => a({ swapped: !o }),
  children: [(0, P.jsx)(Po, { size: 17 }), "交换积分次序"] }), (0, P.jsxs)("p", { className: "hint", children: ["当前先对 ",
  d, " 积分，再对 ", i, " 积分。拖动橙色切片查看每一段的上下限。"] })] }), r && (0, P.jsxs)("div", { className: "\
readout stacked", children: [i, " = ", ue(h, 5), " 时的 ", d, " 区间", (0, P.jsx)("strong", { children: Jc(p) })] })] }), results: r &&
  l && (0, P.jsxs)(Lu, { title: o ? "换序后的累次积分" : "累次积分", math: m(o), caption: "二重积分 I", value: "≈ " +
  hl((o ? l.reverse : l.primary).value), info: (0, P.jsxs)(P.Fragment, { children: [Ji("区域面积", hl(l.area)), Ji("当前积分项数",
  Wc(r, l.h.tex, o).length)] }), children: [(0, P.jsx)(it, { n: 1, title: "确定投影区间", children: (0, P.jsxs)("p", { children: [
  "区域在 ", r.outer, " 轴上的投影为 [", ue(r.a), ", ", ue(r.b), "]，在 ", r.inner, " 轴上的投影为 [", ue(r.bottom),
  ", ", ue(r.top), "]。沿边界的交点、端点和极值处分段。"] }) }), (0, P.jsxs)(it, { n: 2, title: o ? "原次序" :
  "交换次序", children: [m(!o), r.pieces.some((v) => v.branch) && (0, P.jsxs)(P.Fragment, { children: [(0, P.jsx)("p", { children: "\
反函数按以下单调分支分别数值求解。" }), r.pieces.filter((v) => v.branch).map((v) => (0, P.jsxs)("p", { children: [
  (0, P.jsx)(ge, { s: v.branch }), " 对应 ", r.outer, " ∈ [", ue(v.l), ", ", ue(v.r), "]"] }, v.branch))] })] }), (0, P.jsxs)(
  it, { n: 3, title: "核对积分值", children: [(0, P.jsxs)("p", { children: ["原次序约为 ", hl(l.primary.value), "，换序后约为 ",
  hl(l.reverse.value), "。"] }), (0, P.jsx)(X1, { delta: l.delta })] })] }) });
}
var Nn = Ge(ft(), 1);
var $ = Ge(Ha(), 1), l6 = /* @__PURE__ */ new WeakMap();
function Tx(e, a, t, l) {
  let { left: r, right: u, bottom: n, top: o } = a, s = [r, u, n, o, t, l].join("/"), i = l6.get(e);
  if (i?.key === s) return i.paths;
  let d = U5(e.expr.fn, r, u, n, o, t, l);
  return l6.set(e, { key: s, paths: d }), d;
}
function Bx(e, a) {
  let t = e.expr.d(a);
  return Number.isFinite(t) ? ue(t, 7) : "不可求";
}
var zx = (e) => Number.isFinite(e) ? ue(e, 8) : "未定义";
function Dx(e, a, t, l) {
  return (r) => {
    let { c: u, w: n, h: o, hover: s } = r, { a: i, b: d, low: h, high: p } = a, m = qn(r, i, d, h, p, t.scale === "equal", true),
    { X: v, Y: M, px: S, p: b } = m, x = t.point, y = v(x);
    t.trace && y >= 0 && y <= n && _e(u, [[y, 0], [y, o]], b.axis + "ab", 1.4, [4, 5]);
    for (let w of e) {
      let C = b[w.color], T = Tx(w, m, n, o);
      u.beginPath();
      for (let A of T) {
        u.moveTo(v(A[0][0]), M(A[0][1]));
        for (let z = 1; z < A.length; z++) u.lineTo(v(A[z][0]), M(A[z][1]));
      }
      u.strokeStyle = C, u.lineWidth = 2.8, u.stroke();
    }
    if (t.trace && y >= 0 && y <= n) {
      let w = e.map((E) => {
        let N = E.expr.fn(x);
        return { l: E, y: N, screenY: M(N) };
      }).filter((E) => Number.isFinite(E.screenY) && E.screenY >= 0 && E.screenY <= o).sort((E, N) => E.screenY - N.screenY), C = Ue(
      y + (y > n * 0.61 ? -74 : 74), 68, n - 68), T = o >= 240 ? 66 : 18, A = o >= 240 ? o - 53 : o - 18, z = e.flatMap((E) => [-32,
      -16, 0, 16, 32].map((N) => M(E.expr.fn(S(C + N))))), D = T;
      for (let [E, { l: N, y: G, screenY: U }] of w.entries()) {
        if (Ta(u, [y, U], 10, b[N.color] + "33", ""), Ta(u, [y, U], 5.4, b[N.color], b.bg), D > A) continue;
        let Y = Math.max(D, A - 30 * (w.length - E - 1)), Z = [-24, 24, -48, 48, 0].map((oe) => Ue(U + oe, D, Y)), Q = (oe) => Math.
        abs(oe - U + 3) * 0.11 + z.reduce((ce, xe) => ce + (Math.abs(oe - xe) < 17 ? 4 : 0), 0) + (Math.abs(oe - M(0)) < 14 ? 4 : 0),
        ne = Z.reduce((oe, ce) => Q(ce) < Q(oe) ? ce : oe);
        D = ne + 30, q0(u, [C, ne], N.name + " = " + ue(G, 5), b[N.color], b.bg);
      }
      n > 620 && y > 80 + e.length * 63 && y < n - 192 && o > 240 && q0(u, [y, o - 28], "x = " + ue(x, 5), b.ink, b.bg);
    }
    return !t.trace && s && m.probe(e.map((w) => [w.expr.fn, b[w.color]])), { pick: () => t.trace, drag: (w) => l(+Ue(S(w), -1e5, 1e5).
    toPrecision(10)) };
  };
}
function r6({ m: e, patch: a }) {
  let [t, l] = (0, Nn.useState)(false), r = (0, Nn.useMemo)(() => _i(e), [e.f, e.g, e.h, e.p, e.hidden, e.count, e.k]), u = (0, Nn.
  useMemo)(() => r.filter((m) => m.expr && m.enabled), [r]), n = (0, Nn.useMemo)(() => Ut(() => H5(e, u)), [u, e.a, e.b, e.low, e.
  high, e.scale]), o = n.data, s = (m) => a({ point: m, trace: true }), i = (m, v) => zx(m.expr.fn(v)), d = (m) => requestAnimationFrame(
  () => document.getElementById("curve-" + Xi[m])?.focus()), h = (m) => {
    let v = r.filter((M, S) => m !== S);
    a({ ...Object.fromEntries(Xi.map((M, S) => [M, v[S]?.source ?? ""])), count: v.length, hidden: v.reduce((M, S, b) => S.enabled ?
    M : M | 1 << b, 0) });
  }, p = u.length === 0 ? "请输入或显示一条函数" : o && !o.visible ? "当前范围内没有可绘制的实数值" : "";
  return (0, $.jsx)(Ql, { className: "graph-lab", controlTitle: "函数列表", draw: o && Dx(u, o, e, s), error: n.error, gesture: e.
  trace ? "点按或拖动取值" : "拖动平移", resetKey: [e.a, e.b, e.scale, e.low, e.high].join(":"), tools: (0, $.jsx)(Ft, {
  small: true, label: "图像操作", value: e.trace ? "trace" : "pan", options: [["trace", (0, $.jsxs)($.Fragment, { children: [(0,
  $.jsx)(bn, {}), "取点"] })], ["pan", (0, $.jsxs)($.Fragment, { children: [(0, $.jsx)($o, {}), "平移"] })]], onChange: (m) => a(
  { trace: m === "trace" }) }), legend: (0, $.jsx)(jl, { items: u.map((m) => [m.name + "(x)", m.color]) }), timeline: o && (0, $.jsxs)(
  "div", { className: "point-bar", children: [(0, $.jsxs)("div", { className: "point-label", children: [(0, $.jsx)(bn, {}), "观察点"] }),
  (0, $.jsx)(xu, { label: "横坐标", prefix: "x =", min: -1e5, max: 1e5, value: e.point, set: s }), (0, $.jsx)(Yl, { label: "横坐标",
  step: "any", min: o.a, max: o.b, value: Ue(e.point, o.a, o.b), set: s })] }), controls: (0, $.jsxs)($.Fragment, { children: [(0,
  $.jsxs)("div", { className: "curve-list", children: [r.map(({ name: m, color: v, enabled: M, error: S, expr: b }, x) => (0, $.jsxs)(
  "div", { className: "curve-item" + (M ? "" : " hidden-curve"), children: [(0, $.jsxs)("div", { className: "curve-row", children: [
  (0, $.jsx)(Ba, { className: "curve-eye", style: { color: M ? "var(--" + v + ")" : "var(--weak)" }, label: (M ? "隐藏" : "显示") +
  "函数 " + m, "aria-pressed": M, onClick: () => a({ hidden: e.hidden ^ 1 << x }), children: M ? (0, $.jsx)(Ko, {}) : (0, $.jsx)(
  Zo, {}) }), (0, $.jsx)(Da, { label: "函数 " + m, prefix: (0, $.jsx)(ge, { s: m + "(x)=" }), value: e[m], set: (y) => a({ [m]: y,
  hidden: e.hidden & ~(1 << x) }), placeholder: "输入函数", inputId: "curve-" + m }), e.count > 1 && (0, $.jsx)(Ba, { className: "\
curve-del", label: "移除函数 " + m, onClick: () => h(x), children: (0, $.jsx)(Tr, {}) })] }), S ? (0, $.jsxs)("p", { className: "\
curve-error", role: "alert", children: [(0, $.jsx)(wr, {}), S] }) : b ? (0, $.jsx)("div", { className: "curve-preview", style: { color: "\
var(--" + v + ")" }, children: (0, $.jsx)(ge, { s: "y=" + b.tex }) }) : (0, $.jsx)("p", { className: "curve-hint", children: "例如 s\
in(x)、x² 或 y = √x" })] }, m)), e.count < 4 && (0, $.jsxs)("button", { className: "swap add-curve", onClick: () => {
    a({ count: e.count + 1 }), d(e.count);
  }, children: [(0, $.jsx)(ou, {}), "添加函数"] }), p && (0, $.jsx)("p", { className: "curve-hint", children: p })] }), (0, $.
  jsx)(Or, { values: r.map((m) => Nr(m.source)).join(""), k: e.k, set: (m) => a({ k: m }) }), (0, $.jsx)("div", { className: "divi\
der" }), (0, $.jsx)(oa, { label: "横轴范围", other: (0, $.jsx)(ge, { s: "x\\in[a,b]" }), children: (0, $.jsxs)("div", { className: "\
pair", children: [(0, $.jsx)(Da, { label: "横轴下限", prefix: (0, $.jsx)(ge, { s: "a=" }), value: e.a, set: (m) => a({ a: m }),
  small: true }), (0, $.jsx)(Da, { label: "横轴上限", prefix: (0, $.jsx)(ge, { s: "b=" }), value: e.b, set: (m) => a({ b: m }),
  small: true })] }) }), (0, $.jsxs)(oa, { label: "纵轴范围", children: [(0, $.jsx)(Ft, { label: "纵轴缩放", value: e.scale,
  options: [["auto", "自动"], ["equal", "等比例"], ["custom", "自定义"]], onChange: (m) => a({ scale: m }) }), e.scale ===
  "custom" && (0, $.jsxs)("div", { className: "pair", children: [(0, $.jsx)(Da, { label: "纵轴下限", prefix: (0, $.jsx)(ge, { s: "\
y_{min}=" }), value: e.low, set: (m) => a({ low: m }), small: true }), (0, $.jsx)(Da, { label: "纵轴上限", prefix: (0, $.jsx)(
  ge, { s: "y_{max}=" }), value: e.high, set: (m) => a({ high: m }), small: true })] })] }), (0, $.jsxs)("p", { className: "hint g\
raph-hint", children: [(0, $.jsx)(iu, {}), "在函数中输入 k 即可调参，点击键盘图标输入数学符号。"] })] }), results: o &&
  u.length > 0 && (0, $.jsxs)("div", { className: "card graph-results", children: [(0, $.jsx)("div", { className: "graph-values", children: u.
  map((m) => (0, $.jsxs)("div", { className: "value-block", children: [(0, $.jsxs)("div", { children: [(0, $.jsx)("span", { style: {
  color: "var(--" + m.color + ")" }, children: (0, $.jsx)(ge, { s: m.name + "(" + ua(e.point, 6) + ")" }) }), (0, $.jsx)("strong",
  { children: i(m, e.point) })] }), (0, $.jsxs)("div", { children: [(0, $.jsx)("span", { children: (0, $.jsx)(ge, { s: m.name + "'\
(" + ua(e.point, 6) + ")" }) }), (0, $.jsx)("strong", { children: Bx(m, e.point) })] })] }, m.name)) }), (0, $.jsxs)("button", { className: "\
open-table", "aria-expanded": t, onClick: () => l(!t), children: [(0, $.jsx)(g0, {}), t ? "收起" : "查看", "数值表", t ? (0,
  $.jsx)(Xt, {}) : (0, $.jsx)(El, {})] }), t && (0, $.jsx)("div", { className: "values-table", children: (0, $.jsxs)("table", { children: [
  (0, $.jsx)("thead", { children: (0, $.jsxs)("tr", { children: [(0, $.jsx)("th", { children: "x" }), u.map((m) => (0, $.jsxs)("th",
  { style: { color: "var(--" + m.color + ")" }, children: [m.name, "(x)"] }, m.name))] }) }), (0, $.jsx)("tbody", { children: Aa(o.
  a, o.b, 12).map((m, v) => (0, $.jsxs)("tr", { children: [(0, $.jsx)("td", { children: (0, $.jsx)("button", { onClick: () => {
    s(m), document.querySelector(".graph-lab .visual")?.scrollIntoView({ block: "nearest" });
  }, title: "在图中定位", children: (0, $.jsx)(ge, { s: ua(m) }) }) }), u.map((M) => (0, $.jsx)("td", { children: i(M, m) }, M.
  name))] }, v)) })] }) })] }) });
}
var $i = Ge(ft(), 1);
var u6 = (e, a) => [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]];
function n6(e, a, t, l) {
  return (r) => {
    let { w: u, h: n, c: o, dark: s } = r, i = pu(s), d = Math.max(3, Ka(e.origin) * 1.18, Ka(e.p), Ka(e.foot) * 1.15), { n: h, origin: p,
    dir: m } = e, v = ta(Wa(e.p, p), 0.35), M = ji({ ...r, v: { ...r.v, yaw: r.v.yaw + 0.24, pitch: Ue(r.v.pitch + 0.13, -1.53, 1.53) } },
    v, Math.min((u - 58) / 2.8, (n - 114) / 2.08) / d, true), S = (Z) => En(M.project(...Z));
    Qi(r, M, d, true);
    let b = u6(h, Math.abs(h[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1]), x = ta(b, 1 / Ka(b)), y = u6(h, x), w = ta(Wa(p, e.foot), 0.5), C = (Z, Q) => S(
    Wa(w, Wa(ta(x, d * (u > 530 ? 1.35 : 1) * Z), ta(y, d * 0.83 * Q)))), T = [C(-1, -1), C(1, -1), C(1, 1), C(-1, 1)], A = Wa(e.p,
    ta(m, -d * 1.65)), z = Wa(e.p, ta(m, d * 1.65)), D = [A, ...e.meet && Math.abs(e.t) * Ka(e.u) < d * 1.65 ? [e.meet] : [], z], E = [
    M.p * M.b, -M.p * M.a, M.q], N = (Z) => {
      for (let Q = 1; Q < D.length; Q++) {
        let ne = D[Q - 1], oe = D[Q], ce = Su(h, ta(Wa(ne, oe), 0.5)) - e.d / Ka(e.normal);
        (e.relation === "直线在平面内" || ce * Su(E, h) >= 0) === Z && _e(o, [S(ne), S(oe)], i.violet, 3, Z ? [] : [6, 5]);
      }
    };
    N(false), o.beginPath(), T.forEach((Z) => o.lineTo(...Z)), o.closePath();
    let G = o.createLinearGradient(0, 0, u, n);
    G.addColorStop(0, i.blue + "88"), G.addColorStop(1, i.green + "42"), o.fillStyle = G, o.fill();
    for (let Z = -4; Z <= 4; Z++) _e(o, [C(Z / 5, -1), C(Z / 5, 1)], i.blue + "55", 0.9), _e(o, [C(-1, Z / 5), C(1, Z / 5)], i.blue +
    "55", 0.9);
    _e(o, [...T, T[0]], i.blue, 1.7), N(true);
    let U = (Z, Q, ne, oe = 13, ce = -13) => {
      Ta(o, Z, 5.5, ne, i.bg), Ua(o, [Z[0] + oe, Z[1] + ce], Q, ne, i.bg, "center", true, 18);
    };
    if (l && e.distance > 1e-9 && (_e(o, [S(e.p), S(e.foot)], i.green, 2, [5, 4]), U(S(e.foot), "H", i.green, -14, 12)), t) {
      let Z = Wa(w, ta(x, -0.46 * d)), Q = S(Wa(Z, ta(h, d * 0.8)));
      gu(o, S(Z), Q, i.orange, 3.5, 12), Ua(o, [Q[0] + 12, Q[1] - 8], "n", i.orange, i.bg, "center", true, 20);
    }
    e.meet && U(S(e.meet), "Q", i.green, 14, 13), U(S(e.p), "P", i.violet);
    let Y = S(Wa(e.p, ta(e.u, a)));
    Math.abs(a) > 1e-9 ? U(Y, "L", i.orange, -13, -13) : Ta(o, Y, 3, i.orange, ""), Ua(o, C(0.84, 0.8), "Π", i.blue, i.bg, "cente\
r", true, 20);
  };
}
var q = Ge(Ha(), 1), Hr = (e) => ue(e, 8), Cu = (e, a) => (0, q.jsxs)("span", { className: "metric", children: [e, (0, q.jsx)("b",
{ children: a })] }), K1 = (e) => ua(e, 7), E0 = (e) => "(" + e.map((a) => ue(a, 5)).join(", ") + ")";
function o6({ m: e, patch: a }) {
  let t = (0, $i.useMemo)(() => Ut(() => j5(e.f, e.k, e.c, e.n)), [e.f, e.k, e.c, e.n]), l = t.data, r = l?.center || 0, u = bu(e.
  n, 0, 24, 18, 1, (h) => a({ n: h })), n = Ue(e.point, r - e.span, r + e.span), o = l?.f.fn(n) ?? NaN, s = l?.approx(n) ?? NaN, i = Math.
  abs(o - s), d = (h) => a({ point: +h.toPrecision(9) });
  return (0, q.jsx)(Ql, { error: t.error, draw: l && X5(l, e.span, n, d, e.history, e.errorMode), tools: (0, q.jsx)(Ft, { small: true,
  label: "曲线类型", value: e.errorMode ? "error" : "plot", options: [["plot", "函数与逼近"], ["error", "绝对误差"]],
  onChange: (h) => a({ errorMode: h === "error" }) }), legend: (0, q.jsx)(jl, { items: e.errorMode ? [["绝对误差", "orange"], [
  "展开点", "green", "dot"]] : [["原函数", "blue"], ["泰勒多项式", "violet", "dashed"], ["观察点", "orange", "dot"]] }),
  timeline: (0, q.jsx)(yu, { state: u, label: "展开阶数", value: "n = " + e.n, ticks: ["0", "6", "12", "18", "24"], disabled: !!t.
  error }), controls: (0, q.jsxs)(q.Fragment, { children: [(0, q.jsx)(oa, { label: "原函数", children: (0, q.jsx)(Da, { label: "\
原函数", tint: "blue", prefix: (0, q.jsx)(ge, { s: "f(x)=" }), value: e.f, set: (h) => a({ f: h }) }) }), (0, q.jsx)(Or, { values: e.
  f, k: e.k, set: (h) => a({ k: h }) }), (0, q.jsx)(oa, { label: "展开点", children: (0, q.jsx)(Da, { label: "展开点", vars: "",
  prefix: (0, q.jsx)(ge, { s: "a=" }), value: e.c, set: (h) => a({ c: h }) }) }), (0, q.jsx)(oa, { label: "展开阶数", other: (0,
  q.jsxs)("output", { children: ["n = ", e.n] }), children: (0, q.jsxs)("div", { className: "steppers", children: [(0, q.jsx)("but\
ton", { disabled: e.n === 0, onClick: () => u.change(e.n - 1), children: "− 降一阶" }), (0, q.jsx)("button", { disabled: e.n ===
  24, onClick: () => u.change(e.n + 1), children: "+ 升一阶" })] }) }), (0, q.jsx)(oa, { label: "显示半径", other: (0, q.jsx)(
  "output", { children: ue(e.span) }), children: (0, q.jsx)(Yl, { label: "显示半径", min: 0.25, max: 20, step: 0.25, value: e.
  span, set: (h) => a({ span: h }) }) }), (0, q.jsx)(vu, { label: "显示前几阶曲线", checked: e.history, set: (h) => a({ history: h,
  errorMode: false }) }), (0, q.jsx)("div", { className: "divider" }), (0, q.jsx)(oa, { label: "观察点", other: (0, q.jsx)(xu, {
  prefix: "x =", orange: true, label: "观察点", min: r - e.span, max: r + e.span, value: n, set: (h) => a({ point: h }) }), children: (0,
  q.jsx)(Yl, { label: "观察点", min: r - e.span, max: r + e.span, value: n, set: d, step: "any" }) }), (0, q.jsxs)("div", { className: "\
readout", children: [(0, q.jsx)(ge, { s: "f(x)" }), (0, q.jsx)("strong", { children: Hr(o) })] }), (0, q.jsxs)("div", { className: "\
readout", children: [(0, q.jsx)(ge, { s: "P_{" + e.n + "}(x)" }), (0, q.jsx)("strong", { children: Hr(s) })] }), !Number.isFinite(
  o) && (0, q.jsx)("div", { className: "inline-warning", children: "观察点不在原函数定义域内" })] }), results: l && (0,
  q.jsxs)(Lu, { title: "泰勒多项式", math: (0, q.jsx)(ge, { block: true, s: "P_{" + e.n + "}(x)\\approx " + Q5(l.coeff, r) }),
  caption: "当前绝对误差", value: Hr(i), info: (0, q.jsxs)(q.Fragment, { children: [Cu("展开点 a", ue(r)), Cu("最高阶系数",
  ue(l.coeff[e.n]))] }), children: [(0, q.jsxs)(it, { n: 1, title: "在展开点计算系数", children: [(0, q.jsx)(ge, { block: true,
  s: "P_n(x)=\\sum_{j=0}^n\\frac{f^{(j)}(a)}{j!}(x-a)^j" }), (0, q.jsxs)("p", { children: ["在 a = ", ue(r), " 处运算截断幂级数。系数表保留零项，升\
阶时曲线可能重合。"] }), (0, q.jsx)("div", { className: "coeff-table", children: l.coeff.map((h, p) => (0, q.jsxs)("span",
  { children: [(0, q.jsx)(ge, { s: "c_{" + p + "}" }), Hr(h)] }, p)) })] }), (0, q.jsxs)(it, { n: 2, title: "在观察点比较", children: [
  (0, q.jsxs)("p", { children: ["观察点为 ", ue(n), "，原函数值为 ", Hr(o), "，多项式值为 ", Hr(s), "。图中的绝对误差为两者差的\
绝对值。"] }), (0, q.jsx)("p", { children: "展开点附近的逼近效果通常更好。显示半径只控制画面范围，不代表收敛半径。高阶求和可能有浮点舍入误差。" })] })] }) });
}
function Z1({ label: e, axes: a, value: t, set: l }) {
  return (0, q.jsx)("div", { className: "triplet", children: t.map((r, u) => (0, q.jsx)(V1, { label: e + " " + a[u], prefix: (0, q.
  jsx)(ge, { s: a[u] }), value: r, set: (n) => {
    let o = [...t];
    o[u] = n, l(o);
  } }, u)) });
}
function s6({ m: e, patch: a }) {
  let t = (0, $i.useMemo)(() => Ut(() => Z5(e.n, e.d, e.p, e.u)), [e.n, e.d, e.p, e.u]), l = t.data, r = l ? Math.min(50, Math.max(
  0.25, Math.round(Math.max(3, Ka(l.p), Ka(l.origin)) * 120 / Ka(e.u)) / 100)) : 2, u = Ue(e.t, -r, r), n = bu(u, -r, r, 9, 1e-3, (s) => a(
  { t: s })), o = Wa(e.p, ta(e.u, u));
  return (0, q.jsx)(Ql, { three: true, playing: n.playing, error: t.error, draw: l && n6(l, u, e.normal, e.foot), tools: (0, q.jsx)(
  "span", { className: "relation", children: l?.relation || "空间关系" }), legend: (0, q.jsx)(jl, { items: [["平面 Π", "blu\
e", "square"], ["直线 l", "violet"], ...e.normal ? [["法向量 n", "orange"]] : []] }), timeline: (0, q.jsx)(yu, { state: n, label: "\
直线动点", value: "t = " + ue(u, 4), ticks: ["−" + ue(r, 3), "0", ue(r, 3)], disabled: !!t.error }), controls: (0, q.jsxs)(q.
  Fragment, { children: [(0, q.jsxs)(oa, { label: "平面方程", other: (0, q.jsx)(ge, { s: "Ax+By+Cz=D" }), children: [(0, q.jsx)(
  Z1, { label: "法向量", axes: ["A", "B", "C"], value: e.n, set: (s) => a({ n: s }) }), (0, q.jsx)(V1, { label: "平面常数 D",
  value: e.d, set: (s) => a({ d: s }), prefix: (0, q.jsx)(ge, { s: "D=" }) })] }), (0, q.jsx)("div", { className: "divider" }), (0,
  q.jsx)(oa, { label: "直线上一点 P", other: (0, q.jsx)(ge, { s: "L=P+t\\mathbf{u}" }), children: (0, q.jsx)(Z1, { label: "直线\
上一点", axes: ["x", "y", "z"], value: e.p, set: (s) => a({ p: s }) }) }), (0, q.jsx)(oa, { label: "方向向量 u", children: (0,
  q.jsx)(Z1, { label: "方向向量", axes: ["i", "j", "k"], value: e.u, set: (s) => a({ u: s }) }) }), (0, q.jsx)("div", { className: "\
divider" }), (0, q.jsx)(vu, { label: "显示法向量 n", checked: e.normal, set: (s) => a({ normal: s }) }), (0, q.jsx)(vu, { label: "\
显示垂足 H", checked: e.foot, set: (s) => a({ foot: s }) }), (0, q.jsxs)("div", { className: "readout stacked", children: ["动点\
 L", (0, q.jsx)("strong", { children: E0(o) })] }), l && l.t !== null && Math.abs(l.t) <= r && (0, q.jsxs)("button", { className: "\
swap", onClick: () => n.change(l.t), children: [(0, q.jsx)(Ln, {}), "移至交点 Q"] })] }), results: l && (0, q.jsxs)(Lu, { title: "\
直线与平面", math: (0, q.jsx)(ge, { block: true, s: "\\Pi:\\;" + l.equation + "\\qquad \\mathbf{n}\\cdot\\mathbf{u}=" + K1(e.
  n.reduce((s, i, d) => s + i * e.u[d], 0)) }), caption: "线面夹角 θ", value: ue(l.angle, 6) + "°", info: (0, q.jsxs)(q.Fragment,
  { children: [Cu("点 P 到平面", Hr(l.distance)), Cu("交点 Q", l.meet ? E0(l.meet) : l.relation === "平行" ? "无" : "无穷多个")] }),
  children: [(0, q.jsxs)(it, { n: 1, title: "判断位置关系", children: [(0, q.jsxs)("p", { children: ["法向量 n = ", E0(e.
  n), "，方向向量 u = ", E0(e.u), "。点积为零时再检查点 P 是否在平面内。本例为", l.relation, "。"] }), (0,
  q.jsx)(ge, { block: true, s: "\\sin\\theta=\\frac{|\\mathbf n\\cdot\\mathbf u|}{\\|\\mathbf n\\|\\,\\|\\mathbf u\\|}" })] }), (0,
  q.jsxs)(it, { n: 2, title: "求交点与垂足", children: [l.meet && (0, q.jsx)(ge, { block: true, s: "t_Q=\\frac{D-\\mathbf n\\cd\
ot P}{\\mathbf n\\cdot\\mathbf u}\\approx " + K1(l.t) }), (0, q.jsxs)("p", { children: ["垂足 H = ", E0(l.foot), "，距离为 |PH| ≈ ",
  Hr(l.distance), "。图中用有限的线段和平面片表示无限直线和平面，远处的交点可能在视野之外。"] })] })] }) });
}
function i6({ m: e, patch: a }) {
  let t = (0, $i.useMemo)(() => Ut(() => Y5(e.f, e.k, e.a, e.b, e.rolle)), [e.f, e.k, e.a, e.b, e.rolle]), l = t.data, r = bu(e.pos,
  1e-6, 0.999999, 9, 1e-3, (s) => a({ pos: s })), u = l ? aa(l.a, l.b, e.pos) : 0, n = l?.f.d(u) ?? NaN, o = (s) => {
    l && r.change((s - l.a) / (l.b - l.a));
  };
  return (0, q.jsx)(Ql, { error: t.error, draw: l && _5(l, e.pos, r.change, e.markers), tools: (0, q.jsx)(Ft, { small: true, label: "\
中值定理", value: e.rolle ? "r" : "l", options: [["l", "拉格朗日"], ["r", "罗尔定理"]], onChange: (s) => {
    s === "r" !== e.rolle && (r.stop(), a(s === "r" ? { rolle: true, f: "sin(x)", a: "0", b: "pi", pos: 0.34 } : { rolle: false, f: "\
x^2", a: "0", b: "3", pos: 0.36 }));
  } }), legend: (0, q.jsx)(jl, { items: [["函数", "blue"], ["割线 AB", "violet", "dashed"], ["切线", "orange"], ["中值点",
  "green", "dot"]] }), timeline: (0, q.jsx)(yu, { state: r, label: "移动切点", value: "ξ = " + ue(u, 5), disabled: !!t.error }),
  controls: (0, q.jsxs)(q.Fragment, { children: [(0, q.jsx)(oa, { label: "函数表达式", children: (0, q.jsx)(Da, { label: "函数表\
达式", prefix: (0, q.jsx)(ge, { s: "f(x)=" }), tint: "blue", value: e.f, set: (s) => a({ f: s }) }) }), (0, q.jsx)(Or, { values: e.
  f, k: e.k, set: (s) => a({ k: s }) }), (0, q.jsx)(oa, { label: "闭区间 [a, b]", children: (0, q.jsxs)("div", { className: "pa\
ir", children: [(0, q.jsx)(Da, { label: "左端点 a", prefix: (0, q.jsx)(ge, { s: "a=" }), value: e.a, set: (s) => a({ a: s }), small: true }),
  (0, q.jsx)(Da, { label: "右端点 b", prefix: (0, q.jsx)(ge, { s: "b=" }), value: e.b, set: (s) => a({ b: s }), small: true })] }) }),
  (0, q.jsx)("div", { className: "divider" }), l && (0, q.jsxs)(q.Fragment, { children: [(0, q.jsxs)("div", { className: "readout",
  children: ["割线斜率", (0, q.jsx)("strong", { children: ue(l.slope, 7) })] }), (0, q.jsxs)("div", { className: "readout", children: [
  "切线斜率", (0, q.jsx)("strong", { children: ue(n, 7) })] }), l.applicable ? (0, q.jsxs)(oa, { label: "定位中值点", other: l.
  all ? (0, q.jsx)("span", { className: "muted", children: "任意内点" }) : (0, q.jsxs)("span", { className: "muted", children: [
  "找到 ", l.solutions.length, " 个"] }), children: [l.all ? (0, q.jsx)("p", { className: "hint", children: "区间内导数数值恒定，任意内点均满足。" }) :
  (0, q.jsx)("div", { className: "solutions", children: l.solutions.map((s, i) => (0, q.jsxs)("button", { onClick: () => o(s), "ar\
ia-pressed": Math.abs(s - u) < 1e-7, children: [(0, q.jsx)(Ln, {}), "ξ = ", ue(s, 5)] }, i)) }), !l.all && !l.solutions.length &&
  (0, q.jsx)("p", { className: "hint", children: "未定位到满足条件的内点，请检查可导性或缩小区间。" })] }) :
  (0, q.jsx)("div", { className: "inline-warning", children: "f(a) 与 f(b) 不相等，不满足罗尔定理的端点条件。" })] }),
  (0, q.jsx)(vu, { label: "标记中值点", checked: e.markers, set: (s) => a({ markers: s }) }), (0, q.jsx)("p", { className: "h\
int", children: "要求闭区间上连续、开区间内可导。切换定理将载入对应的示例函数。" })] }), results: l &&
  (0, q.jsxs)(Lu, { title: e.rolle ? "罗尔定理" : "拉格朗日中值定理", math: (0, q.jsx)(ge, { block: true, s: e.rolle ?
  "f(a)=f(b)\\;\\Longrightarrow\\;\\exists\\,\\xi\\in(a,b),\\; f^{\\prime}(\\xi)=0" : "f'(\\xi)=\\dfrac{f(b)-f(a)}{b-a}\\approx " +
  K1(l.slope) }), caption: "当前斜率差的绝对值", value: ue(Math.abs(n - l.slope), 6), info: (0, q.jsxs)(q.Fragment, { children: [
  Cu("f(a)", ue(l.fa)), Cu("f(b)", ue(l.fb)), l.applicable && Cu("目标斜率", ue(l.goal))] }), children: [(0, q.jsx)(it, { n: 1,
  title: "先检查条件", children: (0, q.jsxs)("p", { children: ["f 在 [", ue(l.a), ", ", ue(l.b), "] 上应连续，在开区间内应可导。",
  e.rolle ? l.equal ? "两端函数值数值相等。" : "两端函数值不相等，罗尔定理不适用。" : "连接两个端点得到割线 AB。"] }) }),
  (0, q.jsxs)(it, { n: 2, title: "寻找平行的切线", children: [(0, q.jsx)("p", { children: l.applicable ? "沿曲线移动切点，观察切线和割线的斜\
率差。绿色点标出数值搜索得到的解。" : "请调整端点或切换到拉格朗日中值定理。" }), (0, q.jsx)("p",
  { children: "连续性与可导性检查采用有限采样，不能代替证明。振荡过快的函数可能有未发现的解。" })] })] }) });
}
var H = Ge(Ha(), 1), Rx = { graph: Go, double: kr, solid: uu, series: nu, space: Cr, mean: b0 }, qx = { graph: "输入关于 x 的函数即可绘图。支持 \
y=、f(x)= 前缀，最多同时比较四条曲线。点眼睛可隐藏单条曲线。选择「取点」后在图上拖动，或输入横坐标，查看函数值及该点的导数。切换「平移」可拖动画面。横轴范围控制初始视野和数值表，纵轴可自动缩放、与横轴等比例或自定。图像按有限像素采样，高频振荡和很窄的定\
义域建议缩小横轴范围后查看。", solid: "输入 f 和 g，取两条曲线之间的区域。选择旋转轴和积分方法，再拖动角度或播放。盘环垂直于轴，柱壳平行于轴。若区域跨轴，程序沿轴折叠截面并合并重叠部分。三\
维图为有限网格采样，橙色微元用于标记积分位置。", double: "先选择以 x 或 y 为自变量的边界形式，输入两条曲线和被积函数。点击「交换积分次序」可查看另一方\
向的累次积分。遇到多个区间会自动分段，复杂函数以分支反函数表示。图形取两条曲线之间的无向区域。",
series: "输入函数与展开点，逐阶增加 n 或播放动画。拖动橙色点可以比较函数值和泰勒多项式值。前几阶用淡色虚线表示，系数表在计算过程中。展开点必须支持相应阶数的导数。",
space: "平面为 Ax + By + Cz = D，法向量是 (A, B, C)。直线由给定点 P 和方向向量 u 确定。改变 t 使动点沿直线移动。Q 表示交点，H 表示 P 在平面上的垂足。拖动三维图查看不同角度。",
mean: "切换罗尔或拉格朗日定理，设置函数和端点。拖动切点或点击中值点按钮，使切线平行于割线。罗尔定理还要求两个端点的函数值相等。程序只做数值检查。" };
function Ex() {
  return (0, H.jsx)("img", { className: "mark", src: em, alt: "" });
}
var W1 = K2(), c6 = new URLSearchParams(window.location.search).get("keyboard") === "1", Nx = window.isSecureContext && window.matchMedia(
"(max-width: 900px), (pointer: coarse)").matches && L0("session", null) === null;
(c6 || Nx) && (W1.id = "graph");
function f6(e, a) {
  let t = URL.createObjectURL(e), l = document.createElement("a");
  l.download = a, l.href = t, document.body.appendChild(l), l.click(), l.remove(), setTimeout(() => URL.revokeObjectURL(t), 4e3);
}
function Ox({ id: e }) {
  return (0, H.jsxs)("div", { className: "help-text", children: [(0, H.jsx)("h3", { children: nl[e] }), (0, H.jsx)("p", { children: qx[e] }),
  (0, H.jsx)("h3", { children: "输入表达式" }), (0, H.jsx)("p", { children: "手机点输入框自动打开数学键盘，电脑可点击输入框右侧的键盘图标。根号、分数、函数会补齐括号，方向键\
可以跳出括号。先选中文本再点平方、根号或函数可以包住整段。点 ABC 切换系统键盘。输入分数时，填完分子点右箭头，就能直接填分母。" }),
  (0, H.jsxs)("p", { children: ["支持 +、−、*、/、^ 和括号。可以直接写 ", (0, H.jsx)("code", { children: "2x" }),
  "、", (0, H.jsx)("code", { children: "pi" }), "、", (0, H.jsx)("code", { children: "π/2" }), "、", (0, H.jsx)("code", { children: "\
sqrt(x)" }), "、", (0, H.jsx)("code", { children: "e^x" }), "。三角函数采用弧度。乘除同级，依次从左到右运算，分母请用括号。"] }),
  (0, H.jsxs)("p", { children: ["函数有 sin、cos、tan、asin、acos、atan、sinh、cosh、tanh、sqrt、exp、abs、ln 和 log。ln 和 log 均取自然对数。输入 ",
  (0, H.jsx)("code", { children: "k*sin(x)" }), " 等含 k 的函数可激活参数滑块，范围为 −10 到 10。带下划线的数值也可以直接输入算式，按 Enter 确认。"] }),
  (0, H.jsx)("h3", { children: "操作图形" }), (0, H.jsx)("p", { children: "拖动旋转三维图或平移二维图，按住 Shift 拖动可平移三维图。滚轮、双指或加减按钮缩放，双击复位。图\
形聚焦后也可以用方向键、加减键和 0 操作。大图模式按 Esc 退出。" }), (0, H.jsx)("h3", { children: "计算范围与\
保存" }), (0, H.jsx)("p", { children: "积分要求有限区间和连续、有界的实函数。采用双精度自适应数值积分，两种次序或方法独立计算。分支、零点和可导性由有限采样辅助判断。请对高频振荡、尖峰、奇点或极小区间手动分段核对。" }),
  (0, H.jsx)("p", { children: "最近状态和保存的实验保存在本浏览器，文件移动或浏览器清理可能影响读取。用「导出实验文件」下载 JSON 可跨设备恢复参数，图片导出当前图像。" })] });
}
function Hx() {
  let [e, a] = (0, Ke.useState)(window.initialView), [t, l] = (0, Ke.useState)(W1.models), [r, u] = (0, Ke.useState)(1), [n, o] = (0,
  Ke.useState)(() => window.initialDark), [s, i] = (0, Ke.useState)(null), [d, h] = (0, Ke.useState)(null), [p, m] = (0, Ke.useState)(
  false), [v, M] = (0, Ke.useState)(""), [S, b] = (0, Ke.useState)(() => {
    let O = L0("experiments", []);
    return Array.isArray(O) ? O.flatMap((le) => {
      try {
        return [{ ...Xc(JSON.stringify(le)), time: Number(le.time) }];
      } catch {
        return [];
      }
    }) : [];
  }), [x, y] = (0, Ke.useState)(""), [w, C] = (0, Ke.useState)(-1), T = (0, Ke.useRef)(0), A = (0, Ke.useRef)(null), z = (0, Ke.useRef)(
  null), D = (0, Ke.useRef)(null), [E, N] = (0, Ke.useState)(true);
  (0, Ke.useEffect)(() => {
    if (!c6) return;
    let O = document.getElementById("curve-f");
    if (!O) return;
    O.parentElement?.querySelector(".keyboard-icon")?.click(), O.select();
    let le = new URL(window.location.href);
    le.searchParams.delete("keyboard");
    try {
      window.history.replaceState(window.history.state, "", le.href);
    } catch {
    }
  }, []), (0, Ke.useEffect)(() => {
    document.documentElement.dataset.theme = n ? "dark" : "light", S0("dark", n);
  }, [n]), (0, Ke.useEffect)(() => {
    let O = () => N(S0("session", { models: t, id: e })), le = window.setTimeout(O, 210);
    return window.addEventListener("pagehide", O), () => {
      clearTimeout(le), window.removeEventListener("pagehide", O);
    };
  }, [t, e]), (0, Ke.useEffect)(() => {
    let O = (Le) => {
      Le.target.closest?.(".dropdown") || i(null);
    }, le = (Le) => {
      Le.key === "Escape" && !d && (s ? i(null) : m(false));
    };
    return window.addEventListener("pointerdown", O), window.addEventListener("keydown", le), () => {
      window.removeEventListener("pointerdown", O), window.removeEventListener("keydown", le);
    };
  }, [d, s]), (0, Ke.useEffect)(() => {
    let O = D.current;
    d ? (O.showModal(), O.scrollTop = 0) : O.close(), document.body.style.overflow = p || d ? "hidden" : "";
  }, [d, p]);
  let G = (O) => {
    y(O), clearTimeout(T.current), T.current = window.setTimeout(() => y(""), 3e3);
  }, U = (O) => {
    a(O), i(null), h(null), u((le) => le + 1), C(-1);
  }, Y = (O, le) => l((Le) => ({ ...Le, [O]: { ...Le[O], ...le } })), Z = (O) => {
    Y(O.id, O.model), U(O.id), G("已打开「" + O.name + "」");
  }, Q = (O) => {
    let [le, Le] = Vc[e][O];
    Y(e, { ...y0[e], ...Le }), U(e), O && G("已载入「" + le + "」");
  }, ne = () => {
    Q(0), G("已恢复默认参数");
  }, oe = () => ({ version: 1, id: e, model: t[e], name: v.trim() || nl[e], time: Date.now() }), ce = (O) => {
    C(-1), i(null), h(O);
  }, xe = (O) => S0("experiments", O) ? (b(O), true) : (G("无法写入浏览器，请导出实验文件"), false), qe = () => {
    v.trim() && xe([oe(), ...S]) && (ce(null), G("已保存到「我的实验」"));
  };
  function ye() {
    let O = { ...oe(), name: nl[e] };
    f6(new Blob([JSON.stringify(O, null, 2)], { type: "application/json" }), nl[e] + ".json"), i(null);
  }
  function Ee() {
    let O = z.current?.view();
    if (!O || O.width === 0) {
      G("当前没有可导出的图像"), i(null);
      return;
    }
    let le = document.createElement("canvas");
    le.width = O.width, le.height = O.height + Math.round(O.width * 0.065);
    let Le = le.getContext("2d"), ee = le.height - O.height;
    Le.fillStyle = n ? "#131e2f" : "#fff", Le.fillRect(0, 0, le.width, le.height), Le.drawImage(O, 0, ee), Le.fillStyle = n ? "#ed\
f2fb" : "#23344d", Le.font = "bold " + Math.round(ee * 0.39) + 'px "Microsoft YaHei",sans-serif', Le.fillText(nl[e], ee * 0.45, ee *
    0.72), Le.textAlign = "right", Le.fillStyle = n ? "#a8b5c8" : "#70819c", Le.font = Math.round(ee * 0.31) + 'px "Microsoft YaHe\
i",sans-serif';
    let se = t[e], me = "hidden" in se ? _i(se).filter((ie) => ie.enabled && ie.expr) : [], Ie = "hidden" in se ? me.map((ie) => ie.
    name + "(x) = " + Nr(ie.source)).join("    ") + (me.some((ie) => /k/i.test(Nr(ie.source))) ? "    k = " + se.k : "") : "f" in se ?
    "f = " + se.f + ("g" in se ? "     g = " + se.g : "") : "n = (" + se.n.join(", ") + ")";
    Le.fillText(Ie, le.width - ee * 0.45, ee * 0.72, le.width * 0.57), le.toBlob((ie) => {
      ie ? f6(ie, nl[e] + ".png") : G("图片导出失败");
    }, "image/png"), i(null);
  }
  let Ne = () => {
    i(null), A.current?.click();
  }, re = async (O) => {
    try {
      if (!O) return;
      if (O.size > 5e4) throw Error("请选择本实验室导出的 JSON 文件");
      Z(Xc(await O.text()));
    } catch (le) {
      G(le instanceof SyntaxError ? "无法识别此 JSON 文件" : le.message);
    } finally {
      A.current && (A.current.value = "");
    }
  }, W = (0, H.jsxs)("div", { className: "actions", children: [e === "solid" && (0, H.jsx)("button", { className: "outline link-tr\
ansfer", onClick: () => window.transfer?.(t.solid), children: "两法验算" }), (0, H.jsxs)("button", { className: "flat reset", title: "\
重置参数", "aria-label": "重置参数", onClick: ne, children: [(0, H.jsx)(su, {}), (0, H.jsx)("span", { children: "重置" })] }),
  (0, H.jsxs)("div", { className: "dropdown", children: [(0, H.jsxs)("button", { className: "outline", "aria-label": "导出与导入",
  "aria-expanded": s === "export", onClick: () => i(s === "export" ? null : "export"), children: [(0, H.jsx)(Qo, {}), (0, H.jsx)("\
span", { children: "导出" }), (0, H.jsx)(Xt, { className: "down" })] }), s === "export" && (0, H.jsxs)("div", { className: "menu\
 right", children: [(0, H.jsxs)("button", { onClick: Ee, children: [(0, H.jsx)(Wo, {}), "导出图片 PNG"] }), (0, H.jsxs)("butto\
n", { onClick: ye, children: [(0, H.jsx)(Mr, {}), "导出实验文件 JSON"] }), (0, H.jsxs)("button", { onClick: Ne, children: [(0,
  H.jsx)(Sn, {}), "导入实验文件"] })] })] }), (0, H.jsxs)("button", { className: "primary", "aria-label": "保存实验", onClick: () => {
    M(nl[e] + " · " + (S.length + 1)), ce("save");
  }, children: [(0, H.jsx)(xn, {}), (0, H.jsx)("span", { children: "保存实验" })] })] }), Ce = { dark: n, camera: z, help: () => ce(
  "help"), fullscreen: p, expand: () => m((O) => !O), reset: ne, name: nl[e], nonce: r };
  (0, Ke.useLayoutEffect)(() => {
    window.labAPI = {
      id: e,
      model: t[e],
      theme: o,
      library: () => ce("library"),
      help: () => ce("help"),
      save: () => S0("session", { models: t, id: e }),
      importRecord: (record) => Z(Xc(JSON.stringify(record))),
      switchTo: U
    };
  }, [e, t, n]);
  (0, Ke.useEffect)(() => {
    window.viewChange?.(e);
  }, [e]);
  return (0, H.jsxs)(H.Fragment, { children: [(0, H.jsx)("header", { children: (0, H.jsxs)("div", { className: "header-inner shell",
  children: [(0, H.jsxs)("div", { className: "brand", children: [(0, H.jsx)(Ex, {}), (0, H.jsx)("b", { children: "微积分实验室" })] }),
  (0, H.jsx)("nav", { "aria-label": "实验列表", children: Cn.map((O) => {
    let le = Rx[O];
    return (0, H.jsxs)("button", { "aria-current": O === e ? "page" : void 0, onClick: () => {
      e !== O && U(O);
    }, children: [(0, H.jsx)(le, {}), Gc[O]] }, O);
  }) }), (0, H.jsxs)("div", { className: "utility", children: [(0, H.jsxs)("button", { className: "flat library", "aria-label": "我\
的实验", onClick: () => ce("library"), children: [(0, H.jsx)(yn, {}), (0, H.jsx)("span", { children: "我的实验" })] }), (0,
  H.jsx)("i", {}), (0, H.jsx)(Ba, { label: "使用指南", onClick: () => ce("help"), children: (0, H.jsx)(vn, {}) }), (0, H.jsx)(
  Ba, { label: n ? "浅色模式" : "深色模式", onClick: () => o((O) => !O), children: n ? (0, H.jsx)(p0, {}) : (0, H.jsx)(n0,
  {}) })] })] }) }), (0, H.jsxs)("main", { className: "shell", children: [(0, H.jsxs)("div", { className: "title-row", children: [
  (0, H.jsxs)("div", { className: "title-block", children: [(0, H.jsx)("h1", { children: nl[e] }), (0, H.jsxs)("div", { className: "\
dropdown", children: [(0, H.jsxs)("button", { className: "sample-btn", "aria-expanded": s === "sample", onClick: () => i(s === "sa\
mple" ? null : "sample"), children: [(0, H.jsx)(t0, {}), (0, H.jsx)("span", { children: "示例" }), (0, H.jsx)(Xt, { className: "\
down" })] }), s === "sample" && (0, H.jsx)("div", { className: "menu examples", children: Vc[e].map(([O], le) => (0, H.jsxs)("butt\
on", { onClick: () => Q(le), children: [(0, H.jsx)("span", { children: String(le + 1).padStart(2, "0") }), O] }, le)) })] })] }), W] }),
  !E && (0, H.jsx)("p", { className: "inline-warning", children: "浏览器未允许本地存储，请导出 JSON 保留进度。" }),
  (0, H.jsx)(G1.Provider, { value: Ce, children: e === "graph" ? (0, H.jsx)(r6, { m: t.graph, patch: (O) => Y("graph", O) }) : e ===
  "solid" ? (0, H.jsx)(a6, { m: t.solid, patch: (O) => Y("solid", O) }) : e === "double" ? (0, H.jsx)(t6, { m: t.double, patch: (O) => Y(
  "double", O) }) : e === "series" ? (0, H.jsx)(o6, { m: t.series, patch: (O) => Y("series", O) }) : e === "mean" ? (0, H.jsx)(i6,
  { m: t.mean, patch: (O) => Y("mean", O) }) : (0, H.jsx)(s6, { m: t.space, patch: (O) => Y("space", O) }) }, e + r)] }), (0, H.jsx)(
  "input", { hidden: true, ref: A, type: "file", accept: ".json,application/json", "aria-label": "实验文件", onChange: (O) => re(
  O.target.files?.[0]) }), (0, H.jsx)("dialog", { ref: D, onCancel: () => ce(null), onClick: (O) => {
    O.target === D.current && ce(null);
  }, "aria-label": d === "help" ? "使用指南" : d === "save" ? "保存实验" : "我的实验", children: (0, H.jsxs)("div", { className: "\
dialog-body", children: [(0, H.jsxs)("div", { className: "section-title", children: [d === "help" ? (0, H.jsx)(vn, {}) : d === "sa\
ve" ? (0, H.jsx)(xn, {}) : (0, H.jsx)(yn, {}), (0, H.jsx)("h2", { children: d === "help" ? "使用指南" : d === "save" ? "保存实验" :
  "我的实验" }), (0, H.jsx)(Ba, { label: "关闭", onClick: () => ce(null), children: (0, H.jsx)(Tr, {}) })] }), d === "help" ?
  (0, H.jsx)(Ox, { id: e }) : d === "save" ? (0, H.jsxs)("form", { onSubmit: (O) => {
    O.preventDefault(), qe();
  }, children: [(0, H.jsxs)("label", { children: ["实验名称", (0, H.jsx)("input", { className: "name", "aria-label": "实验名称",
  value: v, autoFocus: true, onFocus: (O) => O.target.select(), onChange: (O) => M(O.target.value), maxLength: 48 })] }), (0, H.jsx)(
  "p", { className: "hint", children: "保存当前实验的函数和参数到这个浏览器。需要长期保留或跨设备使用时，请同时导出 JSON 文件。" }),
  (0, H.jsxs)("div", { className: "actions", children: [(0, H.jsx)("button", { type: "button", className: "outline", onClick: () => ce(
  null), children: "取消" }), (0, H.jsx)("button", { className: "primary", disabled: !v.trim(), children: "保存" })] })] }) : d ===
  "library" && (0, H.jsxs)(H.Fragment, { children: [!S.length && (0, H.jsxs)("div", { className: "empty", children: [(0, H.jsx)(Jo,
  {}), (0, H.jsx)("b", { children: "还没有保存的实验" }), (0, H.jsx)("p", { children: "点击「保存实验」即可在这里重新打开。" })] }),
  S.map((O, le) => (0, H.jsxs)("div", { className: "saved", children: [(0, H.jsxs)("button", { onClick: () => Z(O), children: [(0,
  H.jsx)("strong", { children: O.name }), (0, H.jsxs)("small", { children: [Gc[O.id], " · ", new Date(O.time).toLocaleString("zh-\
CN")] })] }), w === le ? (0, H.jsxs)(H.Fragment, { children: [(0, H.jsx)("button", { className: "danger", onClick: () => {
    xe(S.filter((Le, ee) => ee !== le)), C(-1);
  }, children: "确认删除" }), (0, H.jsx)(Ba, { label: "取消", onClick: () => C(-1), children: (0, H.jsx)(Tr, {}) })] }) : (0,
  H.jsx)(Ba, { label: "删除实验", onClick: () => C(le), children: (0, H.jsx)(v0, {}) })] }, O.time + "_" + le)), (0, H.jsxs)("\
button", { className: "swap", onClick: Ne, children: [(0, H.jsx)(Sn, {}), "导入实验文件"] })] }), d && x && (0, H.jsx)("span",
  { className: "dialog-message", children: x })] }) }), !d && x && (0, H.jsx)("div", { className: "toast", role: "status", children: x })] });
}
var J1 = class extends Ke.default.Component {
  constructor() {
    super(...arguments);
    __publicField(this, "state", { error: false });
  }
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (0, H.jsxs)("div", { className: "empty", children: [(0, H.jsx)(e0, {}), "实验暂时无法显示。",
    (0, H.jsx)("button", { className: "primary", onClick: () => {
      S0("session", null), window.resetLab?.();
    }, children: "恢复默认实验" })] }) : this.props.children;
  }
};
(0, d6.createRoot)(document.getElementById("root")).render((0, H.jsx)(J1, { children: (0, H.jsx)(Hx, {}) }));
