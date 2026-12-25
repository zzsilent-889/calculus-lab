import {$,qs,all,icon,M,D,math,fmt,clamp,rangeFill,fitMath,modal} from './common.js';
import {makeProblem,regions,sliceSum,quantity,squared,toCustom} from './examples.js';
import {drawPlane,drawSolid,ctxFor,usePalette,cos,sin,path,arrow,dot,label,series,serif,ui,dark,teal,brown,fire,tau} from './canvas.js';
import {st,cur,changeProblem} from './experiment.js';
import {quizArt} from './practice.js';
function launchExample(g,a,shell){
 if($('modal').open)$('modal').close();
 Object.assign(st,{g,a,shell});
 location.hash='solid';
 changeProblem(true)
}
function ax(p){return '$'+p.axis+'$'+(p.a<2?' 轴':'')}
function methodPhrase(p){return p.dx?'竖条':'横条'}
function sizeMath(p){
 return (p.shell?'r=':'R=')+p.first+'\\,,\\qquad '+(p.shell?'h=':'r=')+p.second
}
function detailRow(n,title,body){return '<article class="step"><h3><span>'+n+'</span>'+title+'</h3><div>'+body+'</div></article>'}
function solution(p){
 const [f,F,delta]=p.steps;
 let extra='幂函数用 $\\int t^m\\,\\mathrm dt=\\frac{t^{m+1}}{m+1}+C\\ (m\\ne-1)$ 逐项积分。';
 if(p.g===0&&p.t==='y'){
  extra='令 $u=1-y$，则 $\\mathrm du=-\\mathrm dy$。'+(p.shell?'先把 '+(p.k>0?'$2-y$ 写为 $1+u$':'$y$ 写为 $1-u$')+'，把根号写成 $u^{1/2}$。':'先展开平方，再对各项积分。')
  if(p.disc)extra='圆盘半径平方后，根号刚好消掉。再对 $1-y$ 逐项积分。'
 }
 if(p.g===3){
  extra=p.shell?'令 $u=1-'+p.t+'^2$，则 $\\mathrm du=-2'+p.t+'\\,\\mathrm d'+p.t+'$，用它处理带有 $'+p.t+'\\sqrt{1-'+p.t+'^2}$ 的项。':'先将截面面积中的平方项展开，再分别积分。';
  if(p.a>=2)extra+='剩下的根式用 $F(t)=\\tfrac12(t\\sqrt{1-t^2}+\\arcsin t)$ 作原函数。由四分之一单位圆的面积可知 $F(1)-F(0)=\\pi/4$。'
 }
 const bd=math(p.hints[0]+'沿 $'+p.t+'$ 轴看区域的投影，得到 $0\\le '+p.t+'\\le '+p.b+'$。');
 const box1=detailRow(1,'选细条，定上下限','<p>'+math('旋转轴是 '+ax(p)+'。'+p.method+'取与轴'+(p.shell?'平行':'垂直')+'的'+methodPhrase(p)+'，厚度为 $\\mathrm d'+p.t+'$。')+bd+'</p>');
 const box2=detailRow(2,p.shell?'找半径和壳高':'找外半径和内半径','<p>'+math(p.hints[1]+p.hints[2])+'</p>'+D(sizeMath(p)));
 const box3=detailRow(3,'把微元加起来',D('V='+p.formula)+'<p>'+math(extra)+'</p>'+D('='+p.int('('+f+')'))+D('='+p.coef+'\\left['+F+'\\right]_0^'+p.b));
 const box4=detailRow(4,'上限值减下限值','<p>把上下限分别代入原函数，相减后保留外面的系数。</p><div class="resultBox">'+D('V='+p.coef+'\\left('+delta+'\\right)='+p.answer)+'<p>体积约为 '+fmt(p.exact,5)+' 立方单位</p></div>');
 modal(icon('calc')+p.method+' · 分步计算','<div class="steps">'+box1+box2+box3+box4+'</div><div class="footBtns"><button class="volBtn" id="toCompare">'+icon('compare')+'对照两种解法</button><button class="volBtn primary" data-nav="drill">'+icon('pencil')+'巩固练习</button></div>');
 $('toCompare').onclick=compareMethods
}
function compareMethods(){
 const a=makeProblem(st.g,st.a,true),b=makeProblem(st.g,st.a,false);
 const panel=(p,i)=>'<article class="methodPanel"><h3>'+icon(i?'disc':'shell')+p.method+'</h3><canvas class="cmpFig" id="cmp'+i+'" role="img" aria-label="'+methodPhrase(p)+'"></canvas><p>'+math(methodPhrase(p)+'与旋转轴'+(i?'垂直':'平行')+'，用 $\\mathrm d'+p.t+'$。')+'</p>'+D(sizeMath(p))+D('V='+p.formula)+D('='+p.answer)+'<button class="volBtn" data-openmethod="'+i+'">查看计算</button></article>';
 modal(icon('compare')+'同一旋转体，两种解法','<p>'+math(a.reg.desc+'绕 '+ax(a)+' 旋转一周。')+'</p><div class="compareGrid">'+panel(a,0)+panel(b,1)+'</div><div class="volHint">'+(a.a>=2?'旋转轴在区域外。圆环法要减去孔的面积，柱壳法要把半径改为到新轴的距离。':a.reg.tip)+'</div>','wide');
 all('[data-openmethod]').forEach(el=>el.onclick=()=>solution(+el.dataset.openmethod?b:a));refreshExtras()
}
function quickRef(){
 modal(icon('sigma')+'旋转体体积公式','<div class="quickList">'+
 '<h3>'+icon('shell')+'柱壳法 · 细条平行于轴</h3>'+D('V=\\int_a^b 2\\pi r(t)h(t)\\,\\mathrm dt')+
 '<p>'+math('柱壳法也叫圆柱壳法。$r$ 是细条到轴的距离，$h$ 是细条的长度。竖条上减下，横条右减左。')+'</p>'+
 '<h3>'+icon('disc')+'圆盘法与圆环法 · 细条垂直于轴</h3>'+D('V=\\pi\\int_a^b\\big[R(t)^2-r(t)^2\\big]\\,\\mathrm dt')+
 '<p>'+math('$R$ 是最远距离，$r$ 是最近距离。细条碰到轴时，内半径为 0，截面就是圆盘。把这样的薄圆柱沿轴叠起来，就是圆盘法。')+'</p>'+
 '<table><thead><tr><th>旋转轴</th><th>柱壳法</th><th>圆盘或圆环法</th></tr></thead><tbody>'+
 math('<tr><td>$x=c$（竖）</td><td>竖条 $\\mathrm dx$</td><td>横条 $\\mathrm dy$</td></tr><tr><td>$y=c$（横）</td><td>横条 $\\mathrm dy$</td><td>竖条 $\\mathrm dx$</td></tr>')+
 '</tbody></table><div class="volHint">'+math('积分限 $a,b$ 取自积分变量方向上的投影。绕 $x=c$ 时点到轴的距离为 $|x-c|$，绕 $y=c$ 时为 $|y-c|$。')+'</div>'+
 '<p>以上公式适用于每个截面只对应一个圆盘或圆环、每层柱壳只计一次的情形。区域跨轴时，先把旋转后重叠的部分合并。</p></div>'+
 '<button class="volBtn full" data-nav="guide">'+icon('book')+'看选法和易错点</button>')
}
function explainFormula(){
 const p=cur,h=p.shell;
 const text=h?
 '<p>沿母线剪开一层薄圆柱壳，再把侧面铺平。拖动滑块，看看长方形的长和宽分别来自哪里。</p>':
 '<p>把垂直于轴的细条转一周。它能扫到轴心吗？保持外半径不变，改变内半径，比较圆盘与圆环。</p>';
 const labelText=h?'展开程度':'内外半径比';
 const initial=h?55:p.disc?0:45;
 const details=h?
 '<h3>为什么是周长乘高？</h3><p>'+math('取中间一层的半径 $r$，侧面展开后的长为圆周长 $2\\pi r$，宽为壳高 $h$。给它一层很小的厚度 $\\Delta r$，体积就是')+'</p>'+D('\\Delta V\\approx 2\\pi r\\,h\\,\\Delta r')+
 '<details><summary>从两个圆柱体积之差验证</summary><p>'+math('把小段内的壳高看作常数，内外半径分别为 $r-\\Delta r/2$ 和 $r+\\Delta r/2$。')+'</p>'+D('\\pi h\\!\\left[\\left(r+\\frac{\\Delta r}2\\right)^2-\\left(r-\\frac{\\Delta r}2\\right)^2\\right]')+D('=2\\pi rh\\,\\Delta r')+'<p>等高的薄壳满足这个等式。曲边区域在小段上的高度会变，所以对真实体积的计算是近似的。</p></details>':
 '<h3>为什么要分别平方？</h3><p>'+math('先算半径为 $R$ 的整个圆的面积，再减半径为 $r$ 的孔。若用 $\\pi(R-r)^2$，就把环的宽度当成了圆的半径。')+'</p>'+D('\\Delta V\\approx \\underbrace{\\pi(R^2-r^2)}_{\\text{截面面积}}\\,\\Delta '+p.t);
 modal(icon('bulb')+(h?'把柱壳展开':'看圆盘如何变成圆环'),text+'<div class="concept"><canvas id="conceptFig" role="img" aria-label="'+(h?'圆柱侧面逐渐展开为长方形':'带孔的圆盘')+'"></canvas><label class="rangeRow amber"><span>'+labelText+'</span><input type="range" min="0" max="100" value="'+initial+'" id="how"><output id="howOut" for="how"></output></label></div>'+details+
 '<div class="volHint">'+math('本题用 $'+p.t+'$ 积分。把各段体积相加，让最大分段宽度趋近于 0，就得到')+D('V='+p.formula)+'</div><button id="moreSolution" class="volBtn primary full">查看本题计算</button>');
 $('moreSolution').onclick=()=>solution(p);
 $('how').oninput=drawConcept;drawConcept();
}
function drawConcept(){
 if(!$('how'))return;
 const a=ctxFor($('conceptFig'));if(!a)return;
 const {c,w,h}=a,u=+$('how').value/100;
 $('howOut').textContent=Math.round(100*u)+'%';rangeFill($('how'));
 if(cur.shell){
  // Keep the arc length equal to one complete circumference as curvature decreases.
  const k=1-u,T=Math.max(.00001,k)*tau,s=Math.min((w-76)/(2*Math.sin(Math.min(T/2,Math.PI/2))/T*tau),48),H=2.05*s;
  const f=t=>{const q=(t-.5)*T;return [w/2+s*sin(q)*tau/T,h/2+(.35*s*(cos(q)-.5-.5*cos(T/2))*tau/T)]}
  const top=t=>[f(t)[0],f(t)[1]-H/2],bottom=t=>[f(t)[0],f(t)[1]+H/2],dim=clamp(.5-Math.PI/2/T,0,.5);
  const parts=dim>0?[[0,dim],[1-dim,1],[dim,1-dim]]:[[0,1]];
  const grad=c.createLinearGradient(w*.2,0,w*.8,0);grad.addColorStop(0,'#f99535c5');grad.addColorStop(.4,'#ffca73e8');grad.addColorStop(1,'#fc8b26c9');
  for(const [from,to] of parts){
   const A=series(70,t=>top(from+(to-from)*t)),B=series(70,t=>bottom(to-(to-from)*t));path(c,A.concat(B),grad,'#da701b',1.5)
  }
  const left=top(dim),right=top(1-dim);
  if(u>.70)label(c,'2πr',w/2,Math.min(left[1],right[1])-15,18,brown,'center',serif,'italic 600');
  else{const mid=top(.5);label(c,'2πr',mid[0],mid[1]+15,18,brown,'center',serif,'italic 600',true)}
  label(c,'h',right[0]+15,right[1]+H/2,19,brown,'center',serif,'italic 600')
 }else{
  const R=Math.min(w*.23,h*.385),x=w*.26,y=h*.5;
  dot(c,[x,y],R,'#9edfd0','#008674',2);
  if(u>0)dot(c,[x,y],R*u,dark==='#38515c'?'#f7fbfa':'#17272d','#e57f24',1.9);
  path(c,[[x,y],[x,y-R]],null,teal,2);label(c,'R',x+12,y-R*.6,17,teal,'center',serif,'italic 600',true);
  if(u){path(c,[[x,y],[x+u*R,y]],null,fire,2);label(c,'r',x+u*R*.55,y+13,17,brown,'center',serif,'italic 600',true)}
  dot(c,[x,y],3,dark);
  label(c,u===0?'实心圆盘':u===1?'面积为零':'中空圆环',w*.752,y-20,16,dark,'center',ui,'600');
  label(c,'R = 1,  r = '+fmt(u),w*.752,y+9,16,dark,'center',serif);
  label(c,'S = '+fmt(1-u*u,4)+'π',w*.752,y+34,16,teal,'center',serif,'600')
 }
}
$('solve').onclick=()=>solution(cur);$('why').onclick=explainFormula;$('compare').onclick=compareMethods;$('quick').onclick=quickRef;
$('sumSteps').onclick=()=>{
 const p=cur,t=p.t,n=st.n,j=Math.min(n,Math.floor(st.pos*n)+1),d=p.b/n,u=d*(j-.5),{A,B}=p.values(u),v=p.area(u)*d;
 const pieces=p.shell?'2\\pi r_i h_i':p.disc?'\\pi R_i^2':'\\pi(R_i^2-r_i^2)';
 const len=p.shell?'r_{'+j+'}\\approx '+fmt(A,4)+',\\quad h_{'+j+'}\\approx '+fmt(B,4):'R_{'+j+'}\\approx '+fmt(A,4)+',\\quad r_{'+j+'}\\approx '+fmt(B,4);
 const first=detailRow(1,'等分区间，取中点','<p>'+math('沿 $'+t+'$ 轴把 $[0,'+p.b+']$ 平均分成 '+n+' 段。取每一小段的中点，来表示这一段的尺寸。')+'</p>'+D('\\Delta '+t+'=\\frac{'+p.b+'}{'+n+'},\\quad '+t+'_i=\\left(i-\\frac12\\right)\\Delta '+t));
 const part=detailRow(2,'看第 '+j+' 小段','<p>'+math('这一段的中点约为 $'+t+'_{'+j+'}='+fmt(u,4)+'$。将中点代入'+(p.shell?'半径和壳高':'内外半径')+'公式。')+'</p>'+D(len)+D('\\Delta V_{'+j+'}\\approx '+(p.shell?'2\\pi\\cdot '+fmt(A,4)+'\\cdot '+fmt(B,4):'\\pi('+fmt(A,4)+'^2-'+fmt(B,4)+'^2)')+'\\cdot \\frac{'+p.b+'}{'+n+'}')+D('\\approx '+fmt(v,6)));
 const total=detailRow(3,'把每一小段的体积加起来',D('V_{'+n+'}=\\sum_{i=1}^{'+n+'} '+pieces+'\\,\\Delta '+t+'\\approx '+fmt(sliceSum(p,n),6))+'<p>中间数值四舍五入后显示，求和使用未舍入的值。分得越细，小段上的尺寸变化就越小。让等分数趋于无穷，体积和的极限就是所求体积。</p><div class="sumFormula">'+D('V=\\lim_{n\\to\\infty}V_n')+D('='+p.formula)+D('='+p.answer)+'</div>');
 modal(icon('sigma')+'从中点求和到定积分','<div class="steps">'+first+part+total+'</div>')
};


let guideAxis=0,guideDX=true;
function renderGuide(){
 $('guide').innerHTML='<div class="intro"><div><h1>怎么选柱壳法和圆盘法？</h1><p>先看旋转轴，再画一条细条。两者的方向关系决定了体积公式。</p></div><button class="volBtn primary" data-nav="drill">'+icon('pencil')+'开始练习</button></div>'+
 '<section class="card learn"><div class="learnPlot"><canvas role="img" id="learnPlane" aria-label="平面区域和细条方向"></canvas><canvas role="img" id="learnSolid" aria-label="细条旋转后的微元"></canvas></div>'+
 '<div class="learnControl"><h2>'+icon('target')+'先试着判断</h2><p>同一个抛物线区域，换个方向会怎样？</p>'+
 '<div class="choiceLine">旋转轴<div role="group" aria-label="选择旋转轴" class="volSeg"><button data-ga="0">绕 y 轴</button><button data-ga="1">绕 x 轴</button></div></div>'+
 '<div class="choiceLine">取细条<div role="group" aria-label="选择细条方向" class="volSeg"><button data-gd="1">竖条 dx</button><button data-gd="0">横条 dy</button></div></div><div id="learnText"></div>'+
 '<button class="textBtn" id="sendLab">'+icon('cube')+'在实验中打开这道题</button></div></section>'+
 '<div class="reading"><section class="card"><h2>'+icon('book')+'拿到题，按这四步写</h2><div class="steps">'+
 detailRow(1,'画出区域和旋转轴','<p>联立边界方程求交点，标出哪块区域要转。若绕一条平移后的直线，先把这条线加到图上。</p>')+
 detailRow(2,'选一个容易表示的方向','<p>'+math('竖条厚度是 $\\mathrm dx$，横条厚度是 $\\mathrm dy$。试着写出两端，优先选不用求反函数、分段少、容易积分的切法。')+'</p>')+
 detailRow(3,'把图上的长度写成函数','<p>平行于轴时用柱壳法，半径量到轴，壳高量整条。垂直于轴时用圆盘或圆环法，分别找最远和最近的距离。</p>')+
 detailRow(4,'定上下限，积分后验算','<p>'+math('沿积分变量的轴投影，投影的两端就是上下限。把所有长度写成同一变量的函数，最后检查体积应非负、单位是长度的三次方。')+'</p>')+
 '</div><div class="volHint">这里的“薄圆柱法”指把实心薄圆柱叠起来的圆盘法。若细条与轴平行，转出来的是圆柱壳，用柱壳法。看细条的方向就能分清。</div></section>'+
 '<section class="card"><h2>'+icon('bulb')+'容易算错的地方</h2><div class="accordion">'+
 '<details open><summary>半径为什么有时要加 1？</summary><p>'+math('绕 $x=-1$ 转时，横坐标为 $x\\ge0$ 的竖条到旋转轴的距离是 $x-(-1)=x+1$。移动旋转轴改变的是半径，细条自身的长度不变。')+'</p><button class="textBtn" data-demo="0,2,1">试试平移旋转轴</button></details>'+
 '<details><summary>圆环能用半径差的平方吗？</summary><p>'+math('外半径为 3、内半径为 2 的圆环，面积是 $9\\pi-4\\pi=5\\pi$。若算 $\\pi(3-2)^2$，只能得到 $\\pi$。要从大圆面积中扣除孔的面积。')+'</p><button class="textBtn" data-demo="2,1,0">观察两个半径</button></details>'+
 '<details><summary>什么时候必须分段？</summary><p>'+math('取 $0\\le x\\le2$、$0\\le y\\le \\min(x,2-x)$ 的三角形。绕 $x$ 轴用竖条切时，上边界在 $x=1$ 处改变，因此分成两段。')+'</p>'+D('V=\\pi\\!\\int_0^1 x^2\\,\\mathrm dx+\\pi\\!\\int_1^2(2-x)^2\\,\\mathrm dx')+'<p>'+math('改用横条，左端为 $x=y$，右端为 $x=2-y$。柱壳法只需一个积分。')+'</p>'+D('V=2\\pi\\!\\int_0^1 y(2-2y)\\,\\mathrm dy=\\frac{2\\pi}3')+'</details>'+
 '<details><summary>区域跨过旋转轴，怎么避免算两遍？</summary><p>'+math('矩形 $-1\\le x\\le1,\\ 0\\le y\\le1$ 绕 $y$ 轴旋转。左右两半生成同一个圆柱。用柱壳法只取右半边即可。')+'</p>'+D('V=2\\pi\\int_0^1 x\\,\\mathrm dx=\\pi')+'<p>一般情形要在同一半径上合并重叠的高度区间。左右不对称时，不能直接丢掉任意一半。用圆盘法时，跨轴的那段截面内半径为零。</p></details>'+
 '<details><summary>为什么等分越细，有时误差却没变？</summary><p>'+math('中点近似对一次函数已经精确。例如第一题用圆盘法时，截面面积是 $\\pi(1-y)$，任意等分数都给出相同的体积。一般情况下，趋近精确值也不保证每次增加等分数都会减少误差。')+'</p></details></div></section></div>'+
 '<p class="further">延伸阅读　OpenStax《Calculus Volume 1》　<a href="https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing" target="_blank" rel="noopener noreferrer">6.2 截面与圆盘</a>　<a href="https://openstax.org/books/calculus-volume-1/pages/6-3-volumes-of-revolution-cylindrical-shells" target="_blank" rel="noopener noreferrer">6.3 圆柱壳</a></p>';
 all('[data-ga]').forEach(b=>b.onclick=()=>{guideAxis=+b.dataset.ga;guideUpdate()});
 all('[data-gd]').forEach(b=>b.onclick=()=>{guideDX=!!+b.dataset.gd;guideUpdate()});
 all('[data-demo]').forEach(b=>b.onclick=()=>{const [g,a,s]=b.dataset.demo.split(',').map(Number);launchExample(g,a,!!s)});
 $('sendLab').onclick=()=>launchExample(0,guideAxis,guideDX===(guideAxis===0));guideUpdate()
}
function guideProblem(){return makeProblem(0,guideAxis,guideDX===(guideAxis===0))}
function guideUpdate(){
 const p=guideProblem();
 all('[data-ga]').forEach(el=>el.setAttribute('aria-pressed',guideAxis===+el.dataset.ga));
 all('[data-gd]').forEach(el=>el.setAttribute('aria-pressed',+guideDX===+el.dataset.gd));
 $('learnText').innerHTML='<strong>'+methodPhrase(p)+'与轴'+(p.shell?'平行，形成柱壳':'垂直，形成圆盘')+'</strong><p>'+math((p.shell?'周长乘壳高，再乘厚度。':'截面积乘厚度。')+'沿 $'+p.t+'$ 轴累加。')+'</p>'+D('V='+p.formula);
 fitMath($('guide'));refreshExtras()
}
function refreshExtras(){
 if(!$('guide').hidden&&$('learnPlane')){
  const p=guideProblem(),d=ctxFor($('learnPlane')),s=ctxFor($('learnSolid'));
  if(d)drawPlane(d.c,d.w,d.h,p,.55,{handle:false});
  if(s)drawSolid(s.c,s.w,s.h,p,.55,310,p.vertical?.65:.77,.38,{whole:false})
 }
 if($('modal').open){
  if($('cmp0'))for(let i=0;i<2;i++){
   const a=ctxFor($('cmp'+i));if(a)drawPlane(a.c,a.w,a.h,makeProblem(st.g,st.a,!i),.55,{mini:true})
  }
  if($('how'))drawConcept()
 }
 if(!$('drill').hidden&&$('quizFig'))quizArt();
}
document.addEventListener('toggle',e=>{if(e.target.matches('details')&&e.target.open)fitMath(e.target)},true)


export {launchExample,renderGuide,refreshExtras,quickRef,solution};
