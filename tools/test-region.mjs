// 区域与积分次序自检：node tools/test-region.mjs
import {
  makeRegion, slicesAt, describeOrder, orderLatex, integrateOrder, partitionCells, regionPatches,
} from '../src/core/region.js';

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
}
const near = (a, b, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log('— 矩形区域 —');
{
  const R = makeRegion({ kind: 'rect', a: 0, b: 1, c: 0, d: 2 });
  ok('面积', near(R.area, 2));
  const d1 = describeOrder(R, 'yx');
  ok('∫∫xy = 1', near(integrateOrder(d1, (x, y) => x * y), 1));
  const d2 = describeOrder(R, 'xy');
  ok('交换次序一致', near(integrateOrder(d2, (x, y) => x * y), 1));
}

console.log('— X 型区域 —');
{
  const R = makeRegion({ kind: 'xtype', a: 0, b: 1, y1: 'x^2', y2: 'x' });
  ok('面积 1/6', near(R.area, 1 / 6, 1e-6));
  const f = (x, y) => x + y;
  const d1 = describeOrder(R, 'yx');
  ok('先 y 后 x = 0.15', near(integrateOrder(d1, f), 0.15));
  const d2 = describeOrder(R, 'xy');
  ok('交换后段数 = 1', d2.segments.length === 1, JSON.stringify(d2.segments.map((s) => [s.lo, s.hi])));
  ok('交换次序 = 0.15', near(integrateOrder(d2, f), 0.15));
  const tex = orderLatex(d2, 'f(x,y)');
  ok('反解 LaTeX 含 \\sqrt{y}', tex.includes('\\sqrt{y}'), tex);
  ok('反解 LaTeX 含 y 下限', tex.includes('_{y}'), tex);
  ok('切片 x=0.25', (() => { const s = slicesAt(R, 0.25, 'x')[0]; return near(s.lo, 0.0625) && near(s.hi, 0.25); })());
  ok('切片 y=0.25', (() => { const s = slicesAt(R, 0.25, 'y')[0]; return near(s.lo, 0.25) && near(s.hi, 0.5); })());
}

console.log('— 需要分段的次序交换 —');
{
  const R = makeRegion({ kind: 'xtype', a: 0, b: 1, y1: 'x^2', y2: '2 - x' });
  ok('面积 7/6', near(R.area, 7 / 6, 1e-6));
  const f = (x, y) => 1;
  const d2 = describeOrder(R, 'xy');
  ok('分成 2 段', d2.segments.length === 2, JSON.stringify(d2.segments.map((s) => [s.lo, s.hi])));
  ok('分段点 y=1', d2.segments.length === 2 && near(d2.segments[0].hi, 1, 1e-4) && near(d2.segments[1].lo, 1, 1e-4));
  ok('交换次序面积一致', near(integrateOrder(d2, f), 7 / 6, 1e-6));
  ok('原次序面积一致', near(integrateOrder(describeOrder(R, 'yx'), f), 7 / 6, 1e-6));
  const tex = orderLatex(d2, 'f');
  ok('LaTeX 形如两段', tex.includes('\\sqrt{y}') && tex.includes('2 - y'), tex);
  // 带函数积分
  const g = (x, y) => x * y;
  const v1 = integrateOrder(describeOrder(R, 'yx'), g);
  const v2 = integrateOrder(d2, g);
  ok('两种次序数值一致', near(v1, v2, 1e-6), `${v1} vs ${v2}`);
}

console.log('— Y 型区域 —');
{
  const R = makeRegion({ kind: 'ytype', c: 0, d: 1, x1: 'y', x2: 'sqrt(y)' });
  ok('面积 1/6', near(R.area, 1 / 6, 1e-6));
  const f = (x, y) => x + y;
  ok('先 x 后 y = 0.15', near(integrateOrder(describeOrder(R, 'xy'), f), 0.15));
  ok('交换次序 = 0.15', near(integrateOrder(describeOrder(R, 'yx'), f), 0.15));
  const tex = orderLatex(describeOrder(R, 'yx'), 'f');
  ok('交换后含 x^{2}', tex.includes('x^{2}'), tex);
}

console.log('— 极坐标区域 —');
{
  const R = makeRegion({ kind: 'polar', alpha: 0, beta: Math.PI / 2, r1: '0', r2: '2' });
  ok('四分之一圆面积 π', near(R.area, Math.PI, 1e-6));
  const d = describeOrder(R, 'polar');
  ok('∫∫1 = π', near(integrateOrder(d, () => 1), Math.PI, 1e-8));
  ok('∫∫(x²+y²) = 2π', near(integrateOrder(d, (x, y) => x * x + y * y), 2 * Math.PI, 1e-8));
  const R2 = makeRegion({ kind: 'polar', alpha: 0, beta: 2 * Math.PI, r1: '1', r2: '2' });
  ok('圆环面积 3π', near(R2.area, 3 * Math.PI, 1e-6));
  ok('圆环 ∫∫ = 3π', near(integrateOrder(describeOrder(R2, 'polar'), () => 1), 3 * Math.PI, 1e-8));
  ok('极坐标切片', (() => { const s = slicesAt(R2, 0, 'y'); return s.length === 2 && near(s[0].lo, -2) && near(s[0].hi, -1) && near(s[1].lo, 1) && near(s[1].hi, 2); })());
}

console.log('— 多边形区域 —');
{
  const R = makeRegion({ kind: 'poly', pts: [[0, 0], [1, 0], [0, 1]] });
  ok('三角形面积 1/2', near(R.area, 0.5));
  const f = (x, y) => x + y;
  ok('先 y 后 x = 1/3', near(integrateOrder(describeOrder(R, 'yx'), f), 1 / 3));
  ok('先 x 后 y = 1/3', near(integrateOrder(describeOrder(R, 'xy'), f), 1 / 3));
  const tex = orderLatex(describeOrder(R, 'yx'), 'f');
  ok('多边形边界 LaTeX', tex.includes('1 - x'), tex);
  // 凹多边形（需要分段）
  const L = makeRegion({ kind: 'poly', pts: [[0, 0], [2, 0], [2, 2], [1, 1], [0, 2]] });
  ok('凹多边形面积 3', near(L.area, 3));
  ok('凹多边形两种次序一致', near(integrateOrder(describeOrder(L, 'yx'), () => 1), 3, 1e-6)
    && near(integrateOrder(describeOrder(L, 'xy'), () => 1), 3, 1e-6));
}

console.log('— 网格划分 —');
{
  const R = makeRegion({ kind: 'xtype', a: 0, b: 1, y1: 'x^2', y2: 'x' });
  const p = partitionCells(R, 'x', 8, 6);
  ok('单元数 48', p.cells.length === 48, String(p.cells.length));
  const sum = p.cells.reduce((s, c) => s + c.area, 0);
  ok('单元面积和 ≈ 1/6', near(sum, 1 / 6, 3e-2), String(sum));
  const patches = regionPatches(R, 'x', 20, 10);
  ok('曲面网格', patches.length >= 1 && patches[0].rows.length === 21);
  const P = makeRegion({ kind: 'polar', alpha: 0, beta: Math.PI / 2, r1: '0', r2: '2' });
  const pc = partitionCells(P, 'theta', 6, 4);
  ok('极坐标单元数 24', pc.cells.length === 24);
}

console.log(`\n通过 ${pass} 项，失败 ${fail} 项`);
process.exit(fail ? 1 : 0);
