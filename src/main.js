import {initTheme, getPalette, setTheme, onThemeChange} from './core/theme.js';
import {h} from './core/ui.js';
import {createSolid} from './modules/solid.js';
import {createDouble} from './modules/double.js';
import {createDerivative} from './modules/derivative.js';
import {createSeries} from './modules/series.js';
import {createGeometry} from './modules/geometry.js';
import {$,qs,all,fitMath,modal,icon} from './volume/common.js';
import {st,currentExample,changeProblem,renderSum,schedule,expand,stopExperiment} from './volume/experiment.js';
import {usePalette} from './volume/canvas.js';
import {renderGuide,refreshExtras} from './volume/teaching.js';
import {renderQuiz,solved} from './volume/practice.js';
import {Q} from './volume/exercises.js';

import {mountStudio,studioPages,studioRoute,toSurface} from './core/studio.js';
import {notebook} from './core/notebook.js';

const topics=[
 ['solid','旋转体','Solids of Revolution','shell'],
 ['graph','函数绘图','Function Plotter','graph','绘制多条曲线，拖动取点并查看导数。'],
 ['double','二重积分','Double Integrals','double','',createDouble],
 ['derivative','导数','Derivatives','slope','拖动割线上的点，比较切线斜率与导函数。',createDerivative],
 ['mean','中值定理','Mean Value Theorem','mean','比较割线和切线，寻找中值点。'],
 ['series','泰勒级数','Taylor Series','series','',createSeries],
 ['geometry','空间解析几何','Analytic Geometry','cube','',createGeometry],
];
const modes={
 double:[['double','三维积分'],['order','平面换序']],
 series:[['series','泰勒系数'],['taylor','逼近与误差']],
 geometry:[['geometry','空间关系'],['space','直线与平面']]
};
const parents={order:'double',taylor:'series',space:'geometry'};
const lectures=['solid','custom','surface','guide','drill'];
const custom=['custom','自定义实验','','tune','',createSolid];
const subjects=$('subjects'),bench=$('bench');
let pending=null,active='',instance=null,draft=null,lastLesson='',resizeJob=0;
for(const [key,title,en,glyph] of topics){
 const b=h('button',{type:'button',title,'data-nav':key,class:'subject'});
 b.innerHTML=icon(glyph)+'<span>'+title+'<small>'+en+'</small></span>';
 subjects.append(b);
}

function showMenu(open) {
 $('rail').classList.toggle('shown',open);$('menu').setAttribute('aria-expanded',open);
 $('veil').hidden=!open;
 $('content').inert=open;
 $('rail').inert=!open&&matchMedia('(max-width: 980px)').matches;
 if(open)qs('.rail .subject[aria-current]')?.focus();
}
$('menu').onclick=()=>showMenu(true);$('veil').onclick=()=>showMenu(false);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('veil').hidden){showMenu(false);$('menu').focus()}
});
matchMedia('(max-width: 980px)').addEventListener('change',()=>showMenu(false));
function makeBench(entry,seed,force){
 const tag=entry[0];
 const canvasHost=h('div',{class:'vp-canvas'}),overlay=h('div',{class:'vp-overlay'});
 const tools=h('div',{class:'vp-tools'}),hint=h('div',{class:'vp-hint'},['derivative','series'].includes(tag)?'拖动平移 · 滚轮缩放 · 双击复位':'拖动旋转 · 滚轮缩放 · 右键平移');
 const viewport=h('div',{class:'viewport'},canvasHost,tools,hint);
 const status=h('div',{class:'statusbar'}),panel=h('aside',{class:'panel','aria-label':entry[1]+'参数'});
 const workspace=h('div',{class:'workspace'},h('div',{class:'left'},overlay,viewport,status),panel);
 bench.replaceChildren(workspace);
 bench.dataset.module=tag;
 const load=force||!draft||lastLesson!==JSON.stringify(seed);
 if(tag==='custom')lastLesson=JSON.stringify(seed);
 const ctx={viewport,canvasHost,overlay,tools,panel,status,initial:pending?.id==='custom'?pending.model:load?seed:draft,example:currentExample,
 surface:s=>{const item=toSurface(s);if(item)openRecord(item)},save:s=>{draft={...s}}};
 try{instance=entry[5](ctx)}
 catch(err){
  console.error(err);
  bench.replaceChildren(h('div',{class:'benchError'},h('h2',{},'实验未能载入'),
   h('p',{},/webgl/i.test(err.message)?'三维实验需要 WebGL 2。请在开启硬件加速的浏览器中打开，或先使用免 WebGL 的例题演示。':err.message),
   h('button',{'data-nav':'solid',class:'volBtn primary'},'返回例题演示')));
 }
}
function go(key,record){
 pending=record;
 if(location.hash==='#'+key)route(true);
 else location.hash=key;
}
function openRecord(record){
 if(record.id==='example'){
   Object.assign(st,record.model);$('parts').value=st.n;$('showSolid').checked=st.whole;
   changeProblem();go('solid',null);return
 }
 const target=record.id==='custom'?'custom':studioRoute(record.id);
 if(target)go(target,record)
}
const saved=notebook(openRecord);
$('myLab').onclick=saved.list;
$('saveLesson').onclick=$('saveNow').onclick=()=>{
 if(active==='solid')saved.save('example',st,$('region').selectedOptions[0].text+' · '+$('axis').selectedOptions[0].text);
 if(active==='custom'){
   const s=instance?.snapshot?.();
   if(s)saved.save('custom',s,'旋转体 · '+s.f);
   else modal('暂时无法保存','<p>请先检查输入的函数与区间。</p>')
 }
};
function route(force=false){
 const raw=location.hash.slice(1),key=lectures.includes(raw)||Object.hasOwn(studioPages,raw)||topics.some(t=>t[0]===raw)?raw:'solid';
 const entry=key==='custom'?custom:topics.find(t=>t[0]===(parents[key]||key)),studio=Object.hasOwn(studioPages,key);
 const study=lectures.includes(key),topic=study?topics[0]:entry,lesson=study&&key!=='custom'&&!studio;
 showMenu(false);
 if($('modal').open)$('modal').close();
 if(document.body.classList.contains('expanded'))expand();
 if(key===active&&!force){window.scrollTo(0,0);return}
 if(instance){instance.destroy();instance=null}
 stopExperiment();bench.replaceChildren();
 active=key;document.body.dataset.view=key;
 document.title=(study&&key!=='solid'?qs('#studyNav [data-nav="'+key+'"]').textContent+' · ':'')+topic[1]+' · 微积分实验室';
 $('mobileSubject').textContent=topic[1];$('studyNav').hidden=!study;
 $('quick').hidden=!study;$('howTo').hidden=lesson;qs('.otherTitle').hidden=study;
 $('saveNow').hidden=key!=='solid'&&key!=='custom';
 const tabs=$('modeTabs'),choices=modes[topic[0]];
 tabs.hidden=!choices;
 tabs.replaceChildren(...(choices||[]).map(([k,text])=>{
    const el=h('button',{'data-nav':k},text);if(k===key)el.setAttribute('aria-current','page');return el
 }));
 $('otherName').textContent=topic[1];$('otherIntro').textContent=topic[4]||'';
 for(const b of all('.subject,#studyNav button')){
  if(b.dataset.nav===(b.classList.contains('subject')?topic[0]:key))b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 }
 $('volumePages').hidden=!lesson;bench.hidden=lesson||studio;$('studio').hidden=!studio;
 for(const e of all('#volumePages>.screen'))e.hidden=e.id!==(key==='solid'?'lab':key);
 if(studio){
   instance=mountStudio($('studio'),key,{record:pending,onView:k=>go(k,null),onTransfer:model=>go('custom',{id:'custom',model})})
 }else if(!lesson)makeBench(entry,currentExample(),force);
 else if(key==='guide')renderGuide();
 else if(key==='drill')renderQuiz();
 else {schedule();renderSum()}
 pending=null;fitMath();window.scrollTo(0,0)
}
let forceCopy=false;
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-nav]');if(!b)return;
 const target=b.dataset.nav==='lab'?'solid':b.dataset.nav;
 forceCopy=target==='custom'&&!!b.closest('.nextArea');
 if(location.hash==='#'+target){route(forceCopy);forceCopy=false}
 else location.hash=target;
});
window.addEventListener('hashchange',()=>{route(forceCopy);forceCopy=false});
function updateProgress(){
 $('masterCount').textContent=solved()+' / '+Q.length;
 $('master').max=Q.length;$('master').value=solved();
}
function redraw(){
 cancelAnimationFrame(resizeJob);
 resizeJob=requestAnimationFrame(()=>{
  if(!$('lab').hidden){schedule();renderSum()}
  fitMath();refreshExtras();
 });
}
function syncTheme(){
 const night=getPalette().name==='dark';
 $('switchTheme').replaceChildren();
 $('switchTheme').innerHTML=icon(night?'sun':'moon');
 $('switchTheme').title=night?'切换浅色模式':'切换深色模式';
 $('switchTheme').setAttribute('aria-label',$('switchTheme').title);
 try{localStorage.setItem('calculus-lab.v1.dark',JSON.stringify(night))}catch{}
 document.querySelector('meta[name="theme-color"]').content=night?'#14232c':'#ffffff';
 usePalette(night);redraw();
}
$('howTo').onclick=()=>instance?.help?instance.help():modal(icon('info')+'实验操作说明',
 '<div class="helpText"><h3>看图和调整视角</h3><p>三维图用左键拖动旋转，右键平移，滚轮缩放。二维图可拖动平移，双击复位。手机可在图内拖动，滑动图外的页面查看参数。</p>'+
 (active==='custom'?'<h3>自定义旋转体</h3><p>输入两条曲线和横坐标的范围。绕竖线旋转就选 x = c，绕水平线旋转就选 y = c。修改截距可以移动旋转轴。拖动平面小图的橙色细条，观察三维微元。</p><p>只要切换切法，区域就保持不变。带孔的截面自动采用圆环法。若出现同半径的重叠，按并集计算整周体积。预览角度只控制图形，体积始终按一周计算。</p>':'')+
 '<h3>输入函数</h3><p>支持 2x、x^2、sqrt(x)、sin(x)、cos(x)、exp(x)、ln(x)、abs(x)、pi 和 e，角度用弧度。自定义积分采用数值计算。间断点、极窄区间或快速振荡的函数请先分段，并核对结果。</p></div>');
$('switchTheme').onclick=()=>setTheme(getPalette().name==='dark'?'light':'dark');
document.addEventListener('volume-progress',updateProgress);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopExperiment()});
window.addEventListener('resize',redraw);
new ResizeObserver(redraw).observe($('scene'));
try{
 if(localStorage.getItem('calculus-lab-theme')===null&&localStorage.getItem('calculus-lab.v1.dark')==='true')setTheme('dark')
}catch{}
initTheme();syncTheme();onThemeChange(syncTheme);updateProgress();changeProblem();route();
document.fonts.ready.then(redraw);
