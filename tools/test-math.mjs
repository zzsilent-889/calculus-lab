// 数学核心自检：node tools/test-math.mjs
import {
  compile, derivative, evalAST, toLatex, taylorCoefs, taylorLatex, integrateGL,
  findRoots, numLatex, fmt, solveLinear, tryCompile, estimateRadius, polarLatex,
} from '../src/core/math.js';

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
}
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log('— 解析与求值 —');
{
  const c = compile('x^3 - 3x');
  ok('x^3-3x @2 = 2', near(c.fn({ x: 2 }), 2));
  ok('隐式乘法 2x', near(compile('2x').fn({ x: 3 }), 6));
  ok('x(x+1) @2 = 6', near(compile('x(x+1)').fn({ x: 2 }), 6));
  ok('x sin(x) @pi/2', near(compile('x sin(x)').fn({ x: Math.PI / 2 }), Math.PI / 2));
  ok('函数与常数', near(compile('sin(pi/2) + ln(e)').fn({ x: 0 }), 2));
  ok('优先级 -x^2 @3 = -9', near(compile('-x^2').fn({ x: 3 }), -9));
  ok('2^3^2 右结合 = 512', near(compile('2^3^2').fn({ x: 0 }), 512));
  ok('sqrt 与 cbrt', near(compile('sqrt(9)+cbrt(-8)').fn({ x: 0 }), 1));
  ok('多元函数', near(compile('x*y + exp(y)', ['x', 'y']).fn({ x: 2, y: 1 }), 2 + Math.E));
  ok('中文符号归一 π', near(compile('2π').fn({ x: 0 }), 2 * Math.PI));
  ok('错误提示', tryCompile('x +* 2').ok === false);
  ok('未知变量报错', tryCompile('2q').ok === false);
}

console.log('— 符号求导 —');
{
  const d = (s, v = 'x') => derivative(s, v);
  const at = (ast, x) => evalAST(ast, { x });
  ok('(x^3-3x)\' = 3x²-3', near(at(d('x^3-3x'), 2), 9) && near(at(d('x^3-3x'), 1), 0));
  ok('(sin x)\' = cos x', near(at(d('sin(x)'), 0.7), Math.cos(0.7)));
  ok('(e^{2x})\' = 2e^{2x}', near(at(d('exp(2x)'), 0.5), 2 * Math.exp(1)));
  ok('(ln x)\' = 1/x', near(at(d('ln(x)'), 3), 1 / 3));
  ok('(x^x)\' @2', near(at(d('x^x'), 2), 4 * (Math.log(2) + 1)));
  ok('(x/(x+1))\' @1 = 1/4', near(at(d('x/(x+1)'), 1), 0.25));
  ok('(sqrt(x))\' @4 = 1/4', near(at(d('sqrt(x)'), 4), 0.25));
  ok('(tan x)\' = sec²', near(at(d('tan(x)'), 0.3), 1 / Math.cos(0.3) ** 2));
  ok('(asin x)\' @0.5', near(at(d('asin(x)'), 0.5), 1 / Math.sqrt(0.75)));
  ok('(x^2 y)\' 对 y = x²', near(evalAST(derivative('x^2*y', 'y', ['x', 'y']), { x: 3, y: 1 }), 9));
  ok('二阶导 (x^4)\'\' = 12x²', near(evalAST(d(d('x^4')), { x: 2 }), 48));
  const tex = toLatex(d('x^3-3x'));
  ok('导数 LaTeX', tex === '3x^{2} - 3', tex);
}

console.log('— LaTeX —');
{
  ok('分数', toLatex(compile('1/2').ast) === '\\frac{1}{2}');
  ok('小数转分数', numLatex(0.5) === '\\frac{1}{2}');
  ok('π 倍数', numLatex(Math.PI / 2) === '\\frac{\\pi}{2}', numLatex(Math.PI / 2));
  ok('根式', toLatex(compile('sqrt(x+1)').ast) === '\\sqrt{x + 1}');
  ok('函数', toLatex(compile('sin(2x)').ast) === '\\sin\\left(2x\\right)');
  ok('负号', toLatex(compile('x - (-2)').ast) === 'x + 2');
}

console.log('— 泰勒级数 —');
{
  const s = taylorCoefs('sin(x)', 'x', 0, 7);
  ok('sin x 系数', near(s[1], 1) && near(s[3], -1 / 6) && near(s[5], 1 / 120) && near(s[7], -1 / 5040));
  ok('sin x 偶数项为 0', Math.abs(s[2]) < 1e-15 && Math.abs(s[4]) < 1e-15);
  const e = taylorCoefs('exp(x)', 'x', 0, 6);
  ok('e^x 系数 1/k!', near(e[3], 1 / 6) && near(e[6], 1 / 720));
  const e1 = taylorCoefs('exp(x)', 'x', 1, 4);
  ok('e^x @1 系数 e/k!', near(e1[0], Math.E) && near(e1[2], Math.E / 2));
  const l = taylorCoefs('ln(1+x)', 'x', 0, 5);
  ok('ln(1+x) 系数', near(l[1], 1) && near(l[2], -0.5) && near(l[3], 1 / 3) && near(l[4], -0.25));
  const r = taylorCoefs('1/(1+x^2)', 'x', 0, 6);
  ok('1/(1+x²) 系数', near(r[0], 1) && near(r[2], -1) && near(r[4], 1) && near(r[6], -1));
  const q = taylorCoefs('sqrt(1+x)', 'x', 0, 4);
  ok('sqrt(1+x) 系数', near(q[0], 1) && near(q[1], 0.5) && near(q[2], -0.125) && near(q[3], 0.0625));
  const t = taylorCoefs('tan(x)', 'x', 0, 5);
  ok('tan x 系数', near(t[1], 1) && near(t[3], 1 / 3) && near(t[5], 2 / 15));
  const a = taylorCoefs('atan(x)', 'x', 0, 5);
  ok('atan x 系数', near(a[1], 1) && near(a[3], -1 / 3) && near(a[5], 1 / 5));
  const cs = taylorCoefs('cos(x)', 'x', 0, 4);
  ok('cos 展开点 π/2 符号', near(taylorCoefs('cos(x)', 'x', Math.PI / 2, 2)[1], -1));
  ok('多项式 LaTeX', taylorLatex(cs, 0, 4) === '1 - \\frac{1}{2}x^{2} + \\frac{1}{24}x^{4}', taylorLatex(cs, 0, 4));
  const sn = taylorCoefs('sin(x)', 'x', 0, 7);
  ok('sin 阶乘分母 LaTeX', taylorLatex(sn, 0, 7) === 'x - \\frac{1}{6}x^{3} + \\frac{1}{120}x^{5} - \\frac{1}{5040}x^{7}', taylorLatex(sn, 0, 7));
  const ex = taylorCoefs('exp(x)', 'x', 0, 8);
  ok('e^x 阶乘分母 LaTeX', taylorLatex(ex, 0, 8).includes('\\frac{1}{40320}'), taylorLatex(ex, 0, 8));
  ok('展开点偏移 LaTeX', taylorLatex(taylorCoefs('x^2', 'x', 1, 2), 1, 2).includes('\\left(x - 1\\right)^{2}'), taylorLatex(taylorCoefs('x^2', 'x', 1, 2), 1, 2));
  let threw = false;
  try { taylorCoefs('ln(x)', 'x', 0, 3); } catch { threw = true; }
  ok('ln x @0 报错', threw);
}

console.log('— 极坐标代换 —');
{
  const P = (src) => polarLatex(compile(src, ['x', 'y']).ast);
  const t1 = P('x + y');
  ok('x+y → r·cosθ + r·sinθ', t1.includes('r \\cdot \\cos') && t1.includes('r \\cdot \\sin') && !t1.includes('r\\theta'), t1);
  const t2 = P('exp(x^2 + y^2)');
  ok('e^{x²+y²} → 保留 r²', t2.includes('\\left(r \\cdot \\cos\\left(\\theta\\right)\\right)^{2}') && t2.includes('\\left(r \\cdot \\sin\\left(\\theta\\right)\\right)^{2}'), t2);
  const t3 = P('x^2*y');
  ok('x²y → r³ 因子', (t3.match(/r \\cdot/g) || []).length === 2 && t3.includes('^{2}'), t3);
}

console.log('— 收敛半径估计 —');
{
  const R = (f, a, n) => estimateRadius(taylorCoefs(f, 'x', a, n), n);
  ok('e^x → R=+∞', R('exp(x)', 0, 8).inf === true);
  ok('sin x → R=+∞', R('sin(x)', 0, 7).inf === true);
  ok('cos x n=4 不给误导估计', (() => { const r = R('cos(x)', 0, 4); return r.inf === false && r.radius === null; })());
  ok('1/(1-x) → R=1', near(R('1/(1-x)', 0, 6).radius, 1));
  ok('1/(1+x^2) → R=1', near(R('1/(1+x^2)', 0, 8).radius, 1));
  ok('ln(1+x) → R≈1', near(R('ln(1+x)', 0, 8).radius, 1, 0.2));
  ok('arctan x → R≈1', near(R('atan(x)', 0, 9).radius, 1, 0.2));
  ok('sqrt(1+x) → R≈1', near(R('sqrt(1+x)', 0, 6).radius, 1, 0.4));
  ok('x^2 只有一项 → 不给估计', (() => { const r = R('x^2', 0, 4); return r.inf === false && r.radius === null; })());
}

console.log('— 数值积分与求根 —');{
  ok('∫x² 0→1 = 1/3', near(integrateGL((x) => x * x, 0, 1, 100), 1 / 3, 1e-12));
  ok('∫sin 0→π = 2', near(integrateGL(Math.sin, 0, Math.PI, 100), 2, 1e-12));
  ok('∫e^x 0→1 = e-1', near(integrateGL(Math.exp, 0, 1, 100), Math.E - 1, 1e-12));
  const roots = findRoots((x) => x * x - 1, -3, 3);
  ok('x²-1 的根', roots.length === 2 && near(roots[0], -1) && near(roots[1], 1));
  const touch = findRoots((x) => x * x, -2, 2);
  ok('x² 的相切根 0', touch.length === 1 && near(touch[0], 0, 1e-6));
  const tr = findRoots((x) => Math.sin(x), -1, 4);
  ok('sin 的根', tr.length === 2 && near(tr[0], 0) && near(tr[1], Math.PI));
  ok('线性方程组', (() => { const s = solveLinear([[2, 1], [1, 3]], [5, 10]); return near(s[0], 1) && near(s[1], 3); })());
  ok('fmt', fmt(1 / 3, 4) === '0.3333' && fmt(1e-7) === '1×10⁻⁷' && fmt(NaN) === '无定义');
}

console.log(`\n通过 ${pass} 项，失败 ${fail} 项`);
process.exit(fail ? 1 : 0);
