// Each strip is stored as [lower, upper], as exact labels and as functions of the coordinate.
const rt=Math.sqrt, one=t=>1, zero=t=>0, id=t=>t, sq=t=>t*t, cap=t=>1-t*t, quarter=t=>rt(Math.max(0,1-t*t)),inv=t=>rt(Math.max(0,1-t));
const cut=(a,b,fa,fb)=>({a,b,fa,fb});
const regions=[
 {title:'抛物线与坐标轴',desc:'抛物线 $y=1-x^2$ 与两坐标轴在第一象限围成的区域',b:1,
 x:cut('0','1-x^2',zero,cap),y:cut('0','\\sqrt{1-y}',zero,inv),graph:['1 − x²'],
 note:'由 $y=1-x^2$ 得 $x^2=1-y$。区域在第一象限，所以只取正根 $x=\\sqrt{1-y}$。',tip:'竖着切可以直接读出抛物线的高度。横着切需要求反函数，但圆盘半径平方后正好消去根号。'},
 {title:'直线与三角形',desc:'直线 $y=x$、$x=2$ 与 $x$ 轴围成的三角形',b:2,
 x:cut('0','x',zero,id),y:cut('y','2',id,()=>2),graph:['x'],
 note:'横线从斜边 $x=y$ 到右边界 $x=2$，所以长度为 $2-y$。',tip:'绕 x 轴转会得到圆锥，绕 y 轴转会留下锥形的空腔。先看细条有没有碰到旋转轴。'},
 {title:'两曲线之间',desc:'曲线 $y=x^2$ 与直线 $y=x$ 围成的区域',b:1,
 x:cut('x^2','x',sq,id),y:cut('y','\\sqrt y',id,rt),graph:['x','x²'],
 note:'把两条曲线分别改写为 $x=y$ 和 $x=\\sqrt y$。在 $[0,1]$ 上，$y\\leq\\sqrt y$，所以直线在左。',tip:'解方程 x² = x，得到交点 (0, 0) 和 (1, 1)。竖条长度是上减下，横条长度是右减左。'},
 {title:'四分之一圆',desc:'单位圆 $x^2+y^2=1$ 与两坐标轴在第一象限围成的扇形',b:1,
 x:cut('0','\\sqrt{1-x^2}',zero,quarter),y:cut('0','\\sqrt{1-y^2}',zero,quarter),graph:['√(1 − x²)'],
 note:'圆在第一象限的右边界是 $x=\\sqrt{1-y^2}$。',tip:'绕坐标轴旋转得到半径为 1 的半球。圆盘法可以消去根号，柱壳法则可以用换元积分。'}
];
// Work for the four axes, in order: y-axis, x-axis, x=-1, y=b+1.
// [coefficient of pi, exact volume, [simplification, primitive, bound difference] for each method].
const worked=[
 [
 [1/2,'\\frac{\\pi}{2}',['x-x^3','\\frac{x^2}{2}-\\frac{x^4}{4}','\\frac12-\\frac14'],['1-y','y-\\frac{y^2}{2}','1-\\frac12']],
 [8/15,'\\frac{8\\pi}{15}',['(1-y)^{1/2}-(1-y)^{3/2}','-\\frac23(1-y)^{3/2}+\\frac25(1-y)^{5/2}','\\frac23-\\frac25'],['1-2x^2+x^4','x-\\frac{2x^3}{3}+\\frac{x^5}{5}','1-\\frac23+\\frac15']],
 [11/6,'\\frac{11\\pi}{6}',['1+x-x^2-x^3','x+\\frac{x^2}2-\\frac{x^3}3-\\frac{x^4}4','1+\\frac12-\\frac13-\\frac14'],['1-y+2\\sqrt{1-y}','y-\\frac{y^2}2-\\frac43(1-y)^{3/2}','1-\\frac12+\\frac43']],
 [32/15,'\\frac{32\\pi}{15}',['(1-y)^{1/2}+(1-y)^{3/2}','-\\frac23(1-y)^{3/2}-\\frac25(1-y)^{5/2}','\\frac23+\\frac25'],['3-2x^2-x^4','3x-\\frac{2x^3}3-\\frac{x^5}5','3-\\frac23-\\frac15']]
 ],[
 [16/3,'\\frac{16\\pi}{3}',['x^2','\\frac{x^3}{3}','\\frac83'],['4-y^2','4y-\\frac{y^3}{3}','8-\\frac83']],
 [8/3,'\\frac{8\\pi}{3}',['2y-y^2','y^2-\\frac{y^3}{3}','4-\\frac83'],['x^2','\\frac{x^3}{3}','\\frac83']],
 [28/3,'\\frac{28\\pi}{3}',['x^2+x','\\frac{x^3}3+\\frac{x^2}2','\\frac83+2'],['8-2y-y^2','8y-y^2-\\frac{y^3}3','16-4-\\frac83']],
 [28/3,'\\frac{28\\pi}{3}',['6-5y+y^2','6y-\\frac52 y^2+\\frac{y^3}3','12-10+\\frac83'],['6x-x^2','3x^2-\\frac{x^3}3','12-\\frac83']]
 ],[
 [1/6,'\\frac{\\pi}{6}',['x^2-x^3','\\frac{x^3}3-\\frac{x^4}4','\\frac13-\\frac14'],['y-y^2','\\frac{y^2}2-\\frac{y^3}3','\\frac12-\\frac13']],
 [2/15,'\\frac{2\\pi}{15}',['y^{3/2}-y^2','\\frac25 y^{5/2}-\\frac{y^3}3','\\frac25-\\frac13'],['x^2-x^4','\\frac{x^3}3-\\frac{x^5}5','\\frac13-\\frac15']],
 [1/2,'\\frac{\\pi}{2}',['x-x^3','\\frac{x^2}2-\\frac{x^4}4','\\frac12-\\frac14'],['2\\sqrt y-y-y^2','\\frac43y^{3/2}-\\frac{y^2}2-\\frac{y^3}3','\\frac43-\\frac12-\\frac13']],
 [8/15,'\\frac{8\\pi}{15}',['2\\sqrt y-2y-y^{3/2}+y^2','\\frac43 y^{3/2}-y^2-\\frac25 y^{5/2}+\\frac{y^3}3','\\frac43-1-\\frac25+\\frac13'],['4x-5x^2+x^4','2x^2-\\frac53x^3+\\frac{x^5}5','2-\\frac53+\\frac15']]
 ],[
 [2/3,'\\frac{2\\pi}3',['x\\sqrt{1-x^2}','-\\frac13(1-x^2)^{3/2}','\\frac13'],['1-y^2','y-\\frac{y^3}3','1-\\frac13']],
 [2/3,'\\frac{2\\pi}3',['y\\sqrt{1-y^2}','-\\frac13(1-y^2)^{3/2}','\\frac13'],['1-x^2','x-\\frac{x^3}3','1-\\frac13']],
 [2/3+Math.PI/2,'\\frac{2\\pi}3+\\frac{\\pi^2}2',['x\\sqrt{1-x^2}+\\sqrt{1-x^2}','-\\frac13(1-x^2)^{3/2}+F(x)','\\frac13+\\frac\\pi4'],['1-y^2+2\\sqrt{1-y^2}','y-\\frac{y^3}3+2F(y)','1-\\frac13+\\frac\\pi2']],
 [Math.PI-2/3,'\\pi^2-\\frac{2\\pi}3',['2\\sqrt{1-y^2}-y\\sqrt{1-y^2}','2F(y)+\\frac13(1-y^2)^{3/2}','\\frac\\pi2-\\frac13'],['4\\sqrt{1-x^2}-1+x^2','4F(x)-x+\\frac{x^3}3','\\pi-1+\\frac13']]
 ]
];
function minus(a,b){if(b==='0')return a;return a+'-'+(b.includes('-')||b.includes('+')?'('+b+')':b)}
function quantity(a){return a==='x'||a==='y'||/^\d+$/.test(a)||a==='\\sqrt y'||a==='\\sqrt{1-y}'||a==='\\sqrt{1-x^2}'||a==='\\sqrt{1-y^2}'?a:'('+a+')'}
function squared(a){return /^\d+$/.test(a)?''+(+a)**2:quantity(a).startsWith('\\sqrt')?'('+a+')^2':quantity(a)+'^2'}
function makeProblem(g,a,shell){
 const reg=regions[g],b=reg.b,vertical=a%2===0,k=[0,0,-1,b+1][a],axis=['y','x','x=-1','y='+k][a],axText=['y 轴','x 轴','x = −1','y = '+k][a];
 const dx=shell===vertical,t=dx?'x':'y',other=dx?'y':'x',cut=reg[t];
 const {a:low,b:high,fa,fb}=cut;
 const distance=f=>k===0?f:k<0?(f==='0'?'1':/^\d+$/.test(f)?Number(f)+1+'':f+'+1'):g===0&&f==='1-x^2'?'1+x^2':minus(''+k,f);
 const first=shell?distance(t):distance(k>0?low:high),second=shell?minus(high,low):distance(k>0?high:low);
 const disc=second==='0'&&!shell,method=shell?'柱壳法':disc?'圆盘法':'圆环法';
 const expr=shell?quantity(first)+(second==='x'?'\\cdot ':'\\,')+quantity(second):disc?squared(first):squared(first)+'-'+squared(second);
 const coef=shell?'2\\pi':'\\pi',integrand=(!shell&&!disc)?'\\big['+expr+'\\big]':expr;
 const int=f=>coef+'\\!\\int_0^'+b+' '+f+'\\,\\mathrm d'+t;
 const formula=int(integrand);
 const values=u=>{const lo=fa(u),hi=fb(u);return {lo,hi,A:shell?Math.abs(u-k):Math.max(Math.abs(lo-k),Math.abs(hi-k)),B:shell?hi-lo:Math.min(Math.abs(lo-k),Math.abs(hi-k))}};
 const area=u=>{const {A,B}=values(u);return Math.PI*(shell?2*A*B:(A*A-B*B))};
 const [mult,answer,S,W]=worked[g][a],steps=shell?S:W;
 const hints= [g===1?'交点是 $(0,0)$、$(2,0)$、$(2,2)$。':g===2?'由 $x=x^2$ 解出交点 $(0,0)$ 和 $(1,1)$。':'两坐标轴上的截点分别是 $(0,1)$ 和 $(1,0)$。',dx?'竖条从下边界 $y='+low+'$ 延伸到上边界 $y='+high+'$。':reg.note, shell?(k===0?'半径等于细条到坐标轴的距离。':k<0?'轴在区域左侧，半径是 $x-(-1)=x+1$。':'轴在区域上方，半径是 $'+k+'-y$。')+'壳高用'+(dx?'上边界减下边界':'右边界减左边界')+'。': (disc?'细条一端贴着轴，所以内半径为零。另一端到轴的距离就是圆盘半径。':('两端分别到轴的距离给出外、内半径。'+(k>0?'轴在上方，下端离轴更远。':k<0?'轴在左侧，右端离轴更远。':vertical?'右端离 y 轴更远。':'上端离 x 轴更远。')))];
 return {g,a,b,vertical,k,axis,axText,dx,t,other,cut,low,high,first,second,disc,method,reg,expr,coef,formula,int,values,area,exact:Math.PI*mult,answer,steps,hints,shell};
}
function sliceSum(p,n){
 let sum=0;
 for(let i=0;i<n;i++)sum+=p.area(p.b*(i+.5)/n)*p.b/n;
 return sum
}


export {makeProblem,regions,worked,sliceSum,quantity,squared};
export function toCustom(st){
  const p=makeProblem(st.g,st.a,st.shell);
  const [f,g]=[['1-x^2','0'],['x','0'],['x','x^2'],['sqrt(1-x^2)','0']][st.g];
  return {f,g,a:0,b:p.b,axis:p.vertical?'y':'x', c:p.k,method:st.shell?'shell':'washer',n:st.n,t:st.pos,sweep:st.deg/360,showSurface:st.whole};
}
