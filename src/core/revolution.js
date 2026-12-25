/** 旋转体的计算与显示共用一套截面。axis 是轴的方向，c 是另一坐标上的截距。 */
import { makeRegion, slicesAt, describeOrder } from './region.js';
import { integrateGL, numLatex, tryCompile } from './math.js';

const eps=1e-10;
function union(intervals) {
  const out=[];
  for (const it of intervals.sort((a,b)=>a.lo-b.lo)) {
    if (!(it.hi>it.lo)) continue;
    const prev=out.at(-1);
    if (prev && prev.hi>=it.lo-eps) prev.hi=Math.max(prev.hi,it.hi);
    else out.push({...it});
  }
  return out;
}

const sq = t => t==='0'?'0':t==='1'?'1':`\\left(${t}\\right)^2`;
const delta = (a,b) => b==='0'?a:`${a}-\\left(${b}\\right)`;
function formula(model, desc) {
  const {dir,perp,folded,overAxis,mixed,c,v0,v1,methodName}=model;
  const C=numLatex(c);
  const distanceFromAxis = value => value===C?'0':c<0?value==='0'?numLatex(-c):`${value}+${numLatex(-c)}`:delta(value,C);
  const t=folded?'\\rho':dir;
  const int=(L,H,expr)=>`${perp?'\\pi':'2\\pi'}\\!\\int_{${numLatex(L)}}^{${numLatex(H)}} ${expr}\\,\\mathrm{d}${t}`;
  if(folded) return [`V=${int(v0,v1,'\\rho H(\\rho)')}`,'轴两侧同半径的区间先取并集。H(ρ) 是合并后的总长度，ρ 为半径。'];
  const sign = v0>=c ? 1 : -1;
  const radius = sign===1?(c===0?t:`(${distanceFromAxis(t)})`):`(${C}-${t})`;
  const generic=()=>{
    if (!perp) return ['V='+int(v0,v1,`${radius}\\,H(${t})`),'H 为这一位置所有细条的总长度，已合并重叠区间。'];
    const simple=dir==='x';
    const expr=simple?'[R^2-r^2]':'\\sum_j(R_j^2-r_j^2)';
    return ['V='+int(v0,v1,expr),simple?'R、r 分别取细条到轴的最远、最近距离。跨轴时 r = 0。':'将截面中的同心圆环合并后逐个求面积，含轴的部分内半径为 0。'];
  };
  if(mixed||!desc?.segments.length||desc.segments.length>4||(perp&&overAxis)) return generic();
  const terms=[];
  for(const seg of desc.segments){
    if(seg.intervals.length!==1)return generic();
    const {L,R}=seg.intervals[0];
    if(!L.symbolic||!R.symbolic)return generic();
    const u=(seg.lo+seg.hi)/2;
    // Check an inferred inverse branch against actual cuts at several points.
    for(const f of [.13,.5,.87]){
      const at=seg.lo+(seg.hi-seg.lo)*f,iv=model.intervals(at);
      if(iv.length!==1||!(Math.abs(L.fn(at)-iv[0].lo)<1e-5&&Math.abs(R.fn(at)-iv[0].hi)<1e-5))return generic();
    }
    if(perp){
      const minus=c>=R.fn(u);
      const dist=x=>x===C?'0':minus?delta(C,x):distanceFromAxis(x);
      const outer=dist(minus?L.tex:R.tex),inner=dist(minus?R.tex:L.tex);
      const term=inner==='0'?sq(outer):`\\big[${sq(outer)}-${sq(inner)}\\big]`;
      terms.push(int(seg.lo,seg.hi,term));
    }else{
      terms.push(int(seg.lo,seg.hi,`${radius}\\left[${delta(R.tex,L.tex)}\\right]`));
    }
  }
  return ['V='+terms.join(' + '),terms.length>1?'细条的边界发生变化，需要分段积分。':perp?(methodName==='圆盘法'?'内半径为零，按实心圆盘累加。':'外圆面积减内圆面积，再乘厚度。'):'用圆周长乘细条长度，再乘厚度。'];
}

export function computeRevolution({f,g='0',a,b,axis='y',c=0,method='shell'}){
  if (![a,b,c].every(Number.isFinite)||!(b>a))throw Error('请填写有限的数值，并保证 a 小于 b。');
  for(const [name,src] of [['f',f],['g',g]]){
    const parsed=tryCompile(src,['x']);
    if(!parsed.ok)throw Error(name+'(x) 的表达式有误，请检查括号和变量。');
  }
  const region=makeRegion({kind:'xtype',a,b,y1:g,y2:f});
  const bb=region.bbox;
  const {xmin,xmax,ymin,ymax}=bb;
  if(ymax-ymin<eps||region.boundary.every(([x])=>Math.abs(region.hi(x)-region.lo(x))<eps))
    throw Error('两条曲线没有围成有面积的区域。');
  if(Math.max(...[xmin,xmax,ymin,ymax,c].map(Math.abs))>1e7)
    throw Error('坐标范围过大，请缩小区间或检查区间内是否有间断点。');
  const mixed=region.boundary.some(([x])=>region.hi(x)<region.lo(x)-eps);
  const perp=method!=='shell',dir=perp?axis:(axis==='x'?'y':'x');
  const [low,high]=dir==='x'?[a,b]:[ymin,ymax];
  const [l,h]=axis==='x'?[ymin,ymax]:[xmin,xmax];
  const M=Math.max(Math.abs(l-c),Math.abs(h-c));
  const overAxis=l<c-eps&&h>c+eps,folded=!perp&&overAxis;
  const [v0,v1]=folded?[0,M]:[low,high];
  const intervals=(v)=>{
    if(v<low-eps||v>high+eps)return [];
    v=Math.max(low,Math.min(high,v));
    if(dir==='x'){
      const x=region.lo(v),y=region.hi(v);
      if(!Number.isFinite(x+y))throw Error('边界函数在此区间内没有有限值。');
      return [{lo:Math.min(x,y),hi:Math.max(x,y)}];
    }
    // At a horizontal boundary use the one-sided limit of the interior.
    if(v===high||v===low)v+=(v===high?-1:1)*(high-low)*1e-12;
    return slicesAt(region,v,dir);
  };
  function strips(v){
    const positions=folded && v>0?[c-v,c+v]:[folded?c:v];
    return positions.flatMap(z=>intervals(z).map(({lo,hi})=>({lo,hi,z})));
  }
  function crossAt(v){
    const ivs=strips(v);
    if(!perp){
      const rho=folded?v:Math.abs(v-c);
      return union(ivs).map(iv=>({rho,h:iv.hi-iv.lo,iv}));
    }
    // Overlapping radial intervals describe the same volume only once.
    const annuli=ivs.map(({lo,hi})=>{
      const d1=Math.abs(lo-c),d2=Math.abs(hi-c);
      return {lo:lo<=c&&c<=hi?0:Math.min(d1,d2), hi:Math.max(d1,d2)};
    });
    return union(annuli).map(({lo:r,hi:R})=>({R,r}));
  }
  const density=cs=>cs.reduce((s,it)=>s+Math.PI*(perp?(it.R-it.r)*(it.R+it.r):2*it.rho*it.h),0);
  const integrand=v=>density(crossAt(v));
  const cuts=[v0,v1];
  const addBreak=v=>{v=folded?Math.abs(v-c):v;if(v>v0+eps&&v<v1-eps)cuts.push(v)};
  let desc=null;
  if(!mixed){
    try{desc=describeOrder(region,dir==='x'?'yx':'xy')}catch{/* use numeric intervals */}
  }
  if(desc)for(const seg of desc.segments){addBreak(seg.lo);addBreak(seg.hi)}
  if(folded){addBreak(low);addBreak(high)}
  if(dir==='y'){
    for(const fn of [region.lo, region.hi]){addBreak(fn(a));addBreak(fn(b))}
  }
  // Split around changes of connectivity, including the overlap of reflected strips.
  const signature=v=>crossAt(v).map(it=>perp?(it.r>eps?'w':'d'):'s').join('');
  let prev=signature(v0+(v1-v0)/1024);
  for(let i=1;i<512;i++){
    const at=v0+(i+.5)*(v1-v0)/512, key=signature(at);
    if(prev!==key){
      let left=at-(v1-v0)/512,right=at;
      for(let j=0;j<36;j++){
        const mid=(left+right)/2;
        if(signature(mid)===prev)left=mid;else right=mid;
      }
      cuts.push((left+right)/2);
    }
    prev=key;
  }
  const sorted=[...new Set(cuts)].sort((a,b)=>a-b);
  let volume=0,anyInner=false;
  for(let i=1;i<sorted.length;i++){
    const left=sorted[i-1],right=sorted[i],span=right-left;
    if(span<eps*(v1-v0))continue;
    // A cosine change of variables smooths square-root endpoints.
    const w=Math.PI*span/2;
    volume+=integrateGL(t=>{
      const v=left+span*Math.sin(Math.PI*t/2)**2;
      const cs=crossAt(v);
      if(perp&&cs.some(it=>it.r>eps))anyInner=true;
      return density(cs)*w*Math.sin(Math.PI*t);
    },0,1,Math.max(8,Math.ceil(100*span/(v1-v0))));
  }
  if(!Number.isFinite(volume)||volume<=0)throw Error('无法计算有限的正体积，请检查边界与区间。');
  const methodName=perp?(anyInner?'圆环法':'圆盘法'):'柱壳法';
  const m={region,bb,c,axis,dir,perp,folded,overAxis,mixed,sign:h<=c?-1:1,M,v0,v1,volume,crossAt,density,integrand,strips,intervals,methodName};
  [m.formula,m.methodNote]=formula(m,desc);
  if(mixed)m.methodNote+=' 区间内上下界发生交换，按实际区域计算。';
  if(region.swapped&&!mixed)m.methodNote+=' 已按函数值自动调整上下界。';
  return m;
}

export function partition(m,n){
  const dv=(m.v1-m.v0)/n;
  let riemann=0;
  const slices=Array.from({length:n},(_,i)=>{
    const v=m.v0+(i+.5)*dv,cs=m.crossAt(v);
    riemann+=dv*m.density(cs);
    return {v,cs};
  });
  return {n,dv,slices,riemann};
}
export function sample(m,t,dv){
  const v=m.v0+(m.v1-m.v0)*t,cs=m.crossAt(v);
  const thickness=Math.min(dv,(m.v1-m.v0)*.075);
  return {v,cs,strips:m.strips(v),dV:m.density(cs)*dv,thickness};
}
