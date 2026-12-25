import {h,section,row,button,Slider,Segmented,NumInput,ExprInput,Animator,formulaCard,readout,icon} from '../core/ui.js';
import {fmt} from '../core/math.js';
import {computeRevolution,partition,sample} from '../core/revolution.js';
import {makeScene} from '../volume/free-scene.js';
import {D,modal,fitMath} from '../volume/common.js';

const presets=[
  ['根号曲线 · 圆盘法','sqrt(x)','0',0,4,'x','washer'],
  ['直线与抛物线 · 圆环法','x','x^2',0,1,'x','washer'],
  ['抛物线 · 绕 y 轴的柱壳','x^2','0',0,2,'y','shell'],
  ['倒抛物线 · 绕 y 轴的圆盘','2-x^2','0',0,Math.SQRT2,'y','washer'],
  ['抛物线 · 绕 x 轴的柱壳','x^2','0',0,2,'x','shell'],
  ['两条抛物线 · 分段积分','2-x^2','x^2',0,1,'y','washer'],
  ['两条曲线 · 绕 y 轴的圆环','x','x^2',0,1,'y','washer'],
  ['跨轴矩形 · 合并重叠部分','2','0',-1,1,'y','shell'],
  ['平移旋转轴 · 绕 y = 2','1-x^2','0',0,1,'x','washer',2],
];
export function createSolid(ctx){
  const s={showElement:true,showSlices:false,showSurface:true,...ctx.initial};
  const animator=new Animator(),buttons=[];
  const formula=formulaCard('整周体积',''),element=formulaCard('当前位置','');
  const warning=h('div',{class:'solidWarning',role:'alert',hidden:true});
  const cards=h('div',{class:'vp-cards'},formula,element);
  ctx.overlay.append(warning,cards);
  const stats=['切法','体积 V ≈','中点和 Vₙ','相对误差','本段估计 ΔV'].map(t=>readout(t,'—'));
  ctx.status.append(...stats);
  let model,ready=false,timer=0,clip='';
  const scene=makeScene(ctx,t=>{stop();s.t=Math.min(1,Math.max(0,t));position.set(s.t);update()});
  const stop=()=>{
    animator.stop();clip='';
    for(const b of buttons){b.firstChild.replaceWith(icon('play'));b.lastChild.textContent=b.dataset.title;b.classList.remove('playing')}
  };
  const axisText=()=>s.c===0?'绕 '+s.axis+' 轴':'绕 '+(s.axis==='x'?'y':'x')+' = '+fmt(s.c,4);
  const atVar=m=>m.folded?'ρ':m.dir;
  function update(force=false){
    const m=model;
    if(!m)return;
    if(s.n!==m.n)Object.assign(m,partition(m,s.n));
    if(force||m.currentT!==s.t||m.currentN!==s.n){
      m.currentT=s.t;m.currentN=s.n;
      const e=m.element=sample(m,s.t,m.dv);
      const cs=e.cs,q=cs[0],t=m.folded?'\\rho':m.dir;
      const val=q?m.perp?'R = '+fmt(q.R,4)+'，r = '+fmt(q.r,4):'ρ = '+fmt(q.rho,4)+'，h = '+fmt(q.h,4):'这一位置的截面退化为零';
      const term=m.perp?(m.methodName==='圆盘法'?'R^2':'(R^2-r^2)'):'\\rho h';
      element.setLatex('    \\mathrm dV='+(m.perp?'\\pi':'2\\pi')+
        (cs.length>1?(m.perp?'\\sum_j(R_j^2-r_j^2)':'\\rho\\sum_j h_j'):term)+'\\,\\mathrm d'+t);
      element.setNote(cs.length>1?'截面有 '+cs.length+' 段，分别计算后相加。':val);
      stats[0].setValue(m.methodName+' · '+axisText());
      stats[1].setValue(fmt(m.volume,7));stats[2].setValue(fmt(m.riemann,7));
      stats[3].setValue(fmt(Math.abs(m.riemann-m.volume)/m.volume*100,4)+'%');
      stats[4].setValue(fmt(e.dV,6));
      stats[4].title='使用当前位置作样点，乘以一个分段的宽度 '+fmt(m.dv,5)+'。中点和固定使用每段中点。';
      position.set(s.t);
    }
    scene.update(m,s,force)
  }
  function recalc(){
    clearTimeout(timer);timer=0;
    stop();
    try{
      const next=computeRevolution(s);
      model=next;
      warning.hidden=true;cards.hidden=false;verify.disabled=false;
      method.btns.get('washer').textContent=model.perp?model.methodName:'圆盘 / 圆环';
      formula.setLatex(model.formula);formula.setNote(model.methodNote);
      update(true);
      ctx.save(s);
    }catch(e){
      model=null;scene.update(null,s);warning.textContent=e.message;warning.hidden=false;cards.hidden=true;
      verify.disabled=true;stats.forEach(o=>o.setValue('—'));
    }
  }
  function edit(key,v,delay=0){
    if(!ready)return;
    s[key]=v;stop();clearTimeout(timer);
    preset.value='';if(delay)timer=setTimeout(recalc,delay);else recalc();
  }
  const f=new ExprInput({label:'曲线 f(x)',value:s.f,onChange:v=>edit('f',v.src,140)});
  const g=new ExprInput({label:'曲线 g(x)',value:s.g,onChange:v=>edit('g',v.src,140)});
  const lower=new NumInput({label:'a',value:s.a,onChange:v=>edit('a',v)});
  const upper=new NumInput({label:'b',value:s.b,onChange:v=>edit('b',v)});
  const offset=new NumInput({label:s.axis==='y'?'x =':'y =',value:s.c,onChange:v=>edit('c',v),title:'旋转轴的位置'});
  offset.input.setAttribute('aria-label','旋转轴截距');
  const axis=new Segmented({value:s.axis,options:[{value:'y',label:'竖直轴'},{value:'x',label:'水平轴'}],
    onChange:v=>{offset.root.firstChild.textContent=v==='y'?'x =':'y =';edit('axis',v)}});
  const method=new Segmented({value:s.method,options:[{value:'shell',label:'柱壳法'},{value:'washer',label:'圆盘 / 圆环'}],
    onChange:v=>edit('method',v)});
  const degrees=new Slider({label:'旋转角度',min:0,max:1,step:1/360,value:s.sweep,
    format:v=>Math.round(v*360)+'°',onChange:v=>{stop();s.sweep=v;update()}});
  const parts=new Slider({label:'等分数 n',min:1,max:120,step:1,value:s.n,
    format:String,onChange:v=>{stop();s.n=Math.round(v);update()}});
  const position=new Slider({label:'细条位置',min:0,max:1,step:.002,value:s.t,
    format:v=>model?atVar(model)+' = '+fmt(model.v0+(model.v1-model.v0)*v,4):'—',
    onChange:v=>{stop();s.t=v;update()}});
  function toggle(text,key){
    return h('label',{class:'check'},h('input',{type:'checkbox',checked:s[key],onChange:e=>{s[key]=e.target.checked;update()}}),text);
  }
  const layers=[toggle('旋转面','showSurface'),toggle('全部切片','showSlices'),toggle('微元','showElement')];
  function syncLayers(){
    layers.forEach((l,j)=>l.firstChild.checked=!!s[['showSurface','showSlices','showElement'][j]])
  }
  function play(title,field,ms,control){
    const b=button(title,{iconName:'play',onClick:()=>{
      if(!model)return;
      const again=clip===field;stop();if(again)return;
      clip=field;const range=field==='n'?120:1;
      const from=s[field]>=range-.0001?field==='n'?1:0:s[field];
      b.firstChild.replaceWith(icon('pause'));b.lastChild.textContent='暂停';b.classList.add('playing');
      s[field==='n'?'showSlices':field==='t'?'showElement':'showSurface']=true;syncLayers();
      animator.play({duration:Math.max(700,ms*(range-from)/range),ease:false,onUpdate:t=>{
        const v=from+(range-from)*t;s[field]=field==='n'?Math.round(v):v;
        control.set(s[field]);update();
      },onDone:stop})
    }});
    b.dataset.title=title;buttons.push(b);return b
  }
  function twoWays(){
    if(timer)recalc();if(!model)return;stop();
    const inverse=computeRevolution({...s,method:model.perp?'shell':'washer'});
    const delta=Math.abs(inverse.volume-model.volume);
    const panel=m=>'<div class="freeCompare"><h3>'+m.methodName+'</h3>'+D(m.formula)+'<p>'+m.methodNote+'</p>'+D('V\\approx '+fmt(m.volume,8))+'</div>';
    modal('同一区域 · 两种切法验算','<p>'+axisText()+'，两种切法都按完整一周计算。</p>'+
      panel(model.perp?inverse:model)+panel(model.perp?model:inverse)+
      '<div class="volHint">'+(delta<1e-5*Math.max(1,model.volume)?'两种数值积分的结果在误差范围内一致。':'两个结果偏差较大。请检查函数是否连续，尝试在交点或间断点处分段。')+
      '绝对差为 '+(delta<1e-10?'小于 10⁻¹⁰':fmt(delta,9))+'。</div>');
  }
  const verify=button('两法验算',{variant:'primary',onClick:()=>{try{twoWays()}catch(e){modal('暂时无法验算','<p>请检查边界函数和所选区间，或把区域分成较简单的几段。</p>')}}});
  const preset=h('select',{'aria-label':'自定义实验预设'},h('option',{value:''},'选择经典例题'),...presets.map(([name],i)=>h('option',{value:String(i)},name)));
  function setAll(spec){
    ready=false;
    Object.assign(s,spec);
    f.set(s.f);g.set(s.g);lower.set(s.a);upper.set(s.b);offset.set(s.c);axis.set(s.axis);method.set(s.method);
    offset.root.firstChild.textContent=s.axis==='y'?'x =':'y =';
    degrees.set(s.sweep);parts.set(s.n);position.set(s.t);syncLayers();
    ready=true;recalc()
  }
  preset.onchange=()=>{
    if(preset.value==='')return;
    const [,f,g,a,b,axis,method,c=0]=presets[Number(preset.value)];
    setAll({f,g,a,b,axis,method,c,t:.5,sweep:5/6,showSurface:true,showElement:true})
  };
  const surface=button('在曲面观察中打开',{onClick:()=>{if(timer)recalc();if(model)ctx.surface(s)}});
  const copy=button('带入当前例题',{title:'使用例题演示中的函数、区间、位置和旋转轴',onClick:()=>{preset.value='';setAll({...ctx.example(),showElement:true})}});
  ctx.panel.append(
    section('实验起点',preset,row(copy,verify),row(surface)),
    section('边界函数与 x 区间',f.root,g.root,row(lower.root,upper.root)),
    section('旋转轴与切法',row(axis.root,offset.root),method.root),
    section('动态演示',row(play('扫掠','sweep',4400,degrees),play('分割','n',7700,parts),play('移动','t',5000,position)),
      degrees.root,parts.root,position.root,row(...layers))
  );
  ctx.tools.append(...[['zoomIn','放大',()=>scene.zoom(.8)],['zoomOut','缩小',()=>scene.zoom(1.25)],['reset','重置视角',scene.reset]].map(([iconName,title,onClick])=>button('',{iconName,title,onClick})));
  document.addEventListener('visibilitychange',stop);
  ready=true;recalc();
  return {snapshot(){if(timer)recalc();if(model){stop();return {...s}}},destroy(){stop();clearTimeout(timer);if(model&&!timer)ctx.save(s);document.removeEventListener('visibilitychange',stop);scene.dispose()}}
}
