import {$,qs,all,icon,M,D,math,fmt,clamp,rangeFill,fitMath,modal} from './common.js';
import {makeProblem,regions,sliceSum,quantity,squared,toCustom} from './examples.js';
import {drawPlane,drawSolid,ctxFor,usePalette,cos,sin,path,arrow,dot,label,series,serif,ui,dark,teal,brown,fire,tau} from './canvas.js';
const st={g:0,a:0,shell:true,pos:.6,deg:300,yaw:.61,el:.4,whole:true,n:6};
let cur,planeMap,frame,fast=false,dragTimer,playing=false,animation=0,paused=false;
function repaint(){
 if($('lab').hidden)return;
 const po=ctxFor($('plot'));
 if(po)planeMap=drawPlane(po.c,po.w,po.h,cur,st.pos);
 const mo=ctxFor($('model'),fast?1.22:undefined);
 if(mo)drawSolid(mo.c,mo.w,mo.h,cur,st.pos,st.deg,st.yaw,st.el,{whole:st.whole,fast});
}
function schedule(moving=false){
 fast=moving;
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;repaint()});
 clearTimeout(dragTimer);if(moving&&!playing)dragTimer=setTimeout(()=>schedule(),100)
}
function updatePosition(){
 const p=cur,u=st.pos*p.b,{A,B}=p.values(u);
 $('aLive').textContent=fmt(A);$('bLive').textContent=fmt(p.disc?p.area(u):B);
 $('position').innerHTML='<em>'+p.t+'</em> = '+fmt(u);
 $('pos').value=st.pos*100;$('pos').setAttribute('aria-valuetext',p.t+' = '+fmt(u));rangeFill($('pos'));
}
function updateAngle(){
 $('degrees').textContent=st.deg+'°';$('angle').value=st.deg;$('angle').setAttribute('aria-valuetext',st.deg+' 度');rangeFill($('angle'))
}
function setPos(u){st.pos=clamp(Math.round(u*100)/100,0,1);updatePosition();schedule(true)}
function pauseSpin(save=false){
 if(!playing&&!paused)return;
 playing=false;paused=save;cancelAnimationFrame(animation);
 $('play').innerHTML=icon('play')+(save?'继续旋转':'旋转一周');schedule()
}
function playSpin(){
 if(playing){pauseSpin(true);return}
 const offset=paused&&st.deg!==360?st.deg:0;
 playing=true;paused=false;
 $('play').innerHTML=icon('pause')+'暂停旋转';
 const t0=performance.now();
 function animate(t){
  if(!playing)return;
  st.deg=clamp(Math.round(offset+(t-t0)*.09),0,360);
  updateAngle();
  if(st.deg===360){pauseSpin();return}
  fast=true;repaint();animation=requestAnimationFrame(animate)
 }
 animation=requestAnimationFrame(animate)
}
function resetView(){
 pauseSpin();Object.assign(st,{yaw:cur.vertical?.61:.79,el:cur.vertical?.4:.32,deg:300,pos:.60,whole:true});
 $('showSolid').checked=true;updateAngle();updatePosition();schedule()
}
function principle(p){
 const row=p.shell?[['\\mathrm dV=',''],['2\\pi r','圆周长'],['\\cdot',''],['h','壳高'],['\\cdot',''],['\\mathrm d'+p.t,'厚度']]:
 [['\\mathrm dV=',''],[p.disc?'\\pi R^2':'\\pi(R^2-r^2)',p.disc?'圆盘面积':'圆环面积'],['\\cdot',''],['\\mathrm d'+p.t,'厚度']];
 return row.map(([m,s])=>'<div class="part">'+M(m)+'<small class="'+(!s?'blank':'')+'">'+(s||'·')+'</small></div>').join('')
}
function changeProblem(reset=false){
 pauseSpin();cur=makeProblem(st.g,st.a,st.shell);
 const p=cur;
 $('region').value=st.g;
 $('axis').innerHTML=['绕 y 轴','绕 x 轴','绕 x = −1','绕 y = '+(p.b+1)].map((f,i)=>'<option value="'+i+'">'+f+'</option>').join('');
 $('axis').value=st.a;
 $('shell').setAttribute('aria-pressed',p.shell);$('washer').setAttribute('aria-pressed',!p.shell);
 qs('#washer span').textContent=makeProblem(st.g,st.a,false).method;
 $('plot').style.cursor=p.dx?'ew-resize':'ns-resize';
 $('plot').setAttribute('aria-label','平面区域，橙色'+(p.dx?'竖条':'横条')+'可拖动或用方向键移动');
 $('problem').innerHTML=math('将'+p.reg.desc+'绕 <strong>'+M(p.axis)+(p.a<2?' 轴':'')+'</strong> 旋转一周，求所得立体的体积。');
 $('intuition').innerHTML='取一条与旋转轴<b>'+(p.shell?'平行':'垂直')+'</b>的'+(p.dx?'竖':'横')+'条，绕轴旋转一周，得到'+(p.shell?'一层薄圆柱壳。':p.disc?'一个薄圆盘。':'一个中空的薄圆环。');
 $('principle').innerHTML=principle(p);
 const line=(name,f,id)=>'<div class="valueRow"><span>'+name+'</span><span class="expr">'+M(f)+'</span>'+(id?'<span class="live" id="'+id+'" title="当前位置的数值"></span>':'')+'</div>';
 $('values').innerHTML=line(p.shell?'半径':p.disc?'圆盘半径':'外半径',(p.shell?'r':'R')+'='+p.first,'aLive')+
 (p.disc?line('截面积','S=\\pi '+squared(p.first),'bLive'):line(p.shell?'壳高':'内半径',(p.shell?'h':'r')+'='+p.second,'bLive'))+
 line('积分区间',p.t+'\\in[0,'+p.b+']');
 $('integral').innerHTML=D('V='+p.formula);
 if(reset)resetView();else{updatePosition();updateAngle();schedule()}
 updateSum();fitMath($('lab'));
}
function renderSum(){
 if($('lab').hidden||document.body.classList.contains('expanded'))return;
 const s=ctxFor($('riemann'),1.65);if(!s)return;
 const {w,h,c}=s,d=w*.43;
 c.save();c.translate(4,0);
 drawPlane(c,d-7,h,cur,st.pos,{n:st.n,mini:true});c.restore();
 c.save();c.translate(d,0);
 drawSolid(c,w-d-12,h-7,cur,st.pos,300,cur.vertical?.66:.85,.4,{n:st.n,mini:true});c.restore()
}
function updateSum(){
 const p=cur,sum=sliceSum(p,st.n),err=Math.abs(sum-p.exact);
 $('sumHelp').innerHTML=math('把 $[0,'+p.b+']$ 等分，每段取中点，用'+(p.shell?'薄柱壳':p.disc?'薄圆盘':'薄圆环')+'的体积和近似总体积。拖动滑块，观察误差的变化。');
 $('count').textContent=st.n;rangeFill($('parts'));
 $('sums').innerHTML=[['近似体积',fmt(sum,5)],['精确值约为',fmt(p.exact,5)],['绝对误差',err<1e-10?'0':err<.000005?'&lt; 0.00001':fmt(err,5)]].map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('');
 $('exactNote').hidden=!(p.disc&&p.g===0&&p.a===0);
 $('exactNote').textContent='本题的圆盘面积是一次函数，所以中点法在任意等分数下都精确。';
 renderSum()
}
$('region').innerHTML=regions.map((p,i)=>'<option value="'+i+'">'+p.title+'</option>').join('');
$('region').onchange=e=>{st.g=+e.target.value;changeProblem(true)}
$('axis').onchange=e=>{st.a=+e.target.value;changeProblem(true)}
$('shell').onclick=()=>{st.shell=true;changeProblem()}
$('washer').onclick=()=>{st.shell=false;changeProblem()}
$('showSolid').onchange=e=>{st.whole=e.target.checked;schedule()}
$('pos').oninput=e=>setPos(+e.target.value/100)
$('angle').oninput=e=>{pauseSpin();st.deg=+e.target.value;updateAngle();schedule(true)}
$('parts').oninput=e=>{st.n=+e.target.value;updateSum()}
$('play').onclick=playSpin;$('reset').onclick=resetView;
function expand(){
 const big=document.body.classList.toggle('expanded');
 $('expand').innerHTML=icon(big?'min':'max');$('expand').title=big?'退出放大':'放大图形';$('expand').setAttribute('aria-label',$('expand').title);
 for(const s of ['.rail','.siteHead','.intro','#info','.sumLab','.nextArea'])qs(s).inert=big;
 schedule();if(!big){fitMath();renderSum()}
}
$('expand').onclick=expand;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('expanded')&&!$('modal').open)expand()});
function drag(el,start,move){
 let last=null;
 el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];if(start)start(e)});
 el.addEventListener('pointermove',e=>{if(!last||!el.hasPointerCapture(e.pointerId))return;move(e,e.clientX-last[0],e.clientY-last[1]);last=[e.clientX,e.clientY]});
 el.addEventListener('lostpointercapture',()=>{last=null;schedule()})
}
function moveStrip(e){
 const box=$('plot').getBoundingClientRect(),{ox,oy,s}=planeMap;
 setPos(cur.dx?(e.clientX-box.left-ox)/s:(oy-(e.clientY-box.top))/s)
}
function moveView(dx,dy){st.yaw-=dx*.013;st.el=clamp(st.el+dy*.009,-1.19,1.39);schedule(true)}
drag($('plot'),moveStrip,moveStrip);drag($('model'),null,(e,x,y)=>moveView(x,y));
for(const el of [$('plot'),$('model')])el.onkeydown=e=>{
 const [x,y]=({ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]})[e.key]||[0,0];
 if(!x&&!y)return;e.preventDefault();
 if(el===$('plot'))setPos(st.pos+(x-y)*.02);else moveView(8*x,8*y)
}


export {st,cur,changeProblem,expand,pauseSpin,schedule,renderSum};
export const currentExample=()=>toCustom(st);
export function stopExperiment(){if(playing||paused)pauseSpin()}
