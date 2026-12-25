/*
 * The original Site only shipped a compiled React distribution. Keep its
 * components and math keyboard isolated from the WebGL/control styles. All
 * resources are embedded; no outbound request or server is needed.
 */
import widgets from 'studio:frame';
import overrides from '../../styles/studio.css';
import {getPalette,onThemeChange} from './theme.js';
import {compile} from './math.js';
import {computeRevolution} from './revolution.js';
import {modal} from '../volume/common.js';

export const studioPages=Object.freeze({graph:'graph',surface:'solid',order:'double',taylor:'series',space:'space',mean:'mean'});
export const studioRoute=id=>Object.keys(studioPages).find(key=>studioPages[key]===id);
const formatInput=str=>String(str).replaceAll('π','pi').replaceAll('−','-').replace(/[·×]/g,'*').replace(/÷/g,'/').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3');
const constant=str=>compile(formatInput(str),[]).fn({});
const problemMessage=()=>modal('暂时无法带入','<p>请检查区间和边界函数。两法验算支持常数和以 x 为变量的初等函数。含参数 k 的公式请先代入具体数值。</p>');

export function fromSurface(m){
  const s={axis:m.axis,c:0,f:formatInput(m.f),g:formatInput(m.g)||'0',a:constant(m.a),b:constant(m.b),
    method:m.shell?'shell':'washer',n:16,t:m.slice,sweep:m.angle/360,showSurface:true,showElement:m.show,showSlices:false};
  const calc=computeRevolution(s);
  // The curve renderer moves shells in order of increasing radius.
  if(m.shell&&!calc.folded&&calc.sign<0)s.t=1-s.t;
  return s;
}
export function toSurface(s){
  if(s.c!==0){modal('这道题的旋转轴已平移','<p>曲面观察使用坐标轴。保留当前截距可继续在自定义实验中旋转、分割和验算。把旋转轴的截距改为 0 后即可带入曲面观察。</p>');return}
  const m=computeRevolution(s);
  return {version:1,id:'solid',name:'自定义旋转体',model:{axis:s.axis,a:String(s.a),b:String(s.b),f:s.f,g:s.g,
    shell:!m.perp,k:1,angle:Math.round(s.sweep*360),slice:!m.perp&&!m.folded&&m.sign<0?1-s.t:s.t,
    mesh:true,flat:false,show:s.showElement!==false}};
}
export function mountStudio(host,route,{record,onView,onTransfer,onReady}){
  const view=studioPages[route],frame=document.createElement('iframe');
  const isDark=()=>getPalette().name==='dark';
  const boot='window.initialView='+JSON.stringify(view)+';window.initialDark='+isDark()+';';
  let active=true;
  frame.className='studioFrame';frame.title={solid:'旋转曲面',graph:'函数绘图',mean:'微分中值定理',series:'泰勒逼近',double:'二重积分换序',space:'直线与平面'}[view];
  frame.srcdoc=widgets.replace('/* style overrides */',()=>overrides).replace('/* initial view */',()=>boot);
  const api=()=>frame.contentWindow?.labAPI;
  frame.onload=()=>{
    const win=frame.contentWindow;
    let tick=0;
    const expose=()=>{
      if(!active)return;
      const app=api();
      if(!app){
        if(++tick<130){requestAnimationFrame(expose);return}
        modal('加载失败','<p>实验组件未完成初始化，请重新打开此页。</p>');return
      }
      win.viewChange=id=>{const key=studioRoute(id);if(active&&key&&key!==route){api()?.save();onView(key)}};
      win.resetLab=()=>location.reload();
      win.transfer=m=>{try{onTransfer(fromSurface(m))}catch{problemMessage()}};
      app.theme(isDark());
      if(record)try{app.importRecord(record)}catch{modal('实验载入失败','<p>参数有误或格式不兼容，请检查原实验文件。</p>')}
      onReady?.()
    };
    expose()
  };
  host.replaceChildren(frame);
  const off=onThemeChange(()=>api()?.theme(isDark()));
  return {
    help(){api()?.help()},
    open(item){api()?.importRecord(item)},
    destroy(){
      active=false;off();api()?.save();frame.remove()
    }
  }
}
