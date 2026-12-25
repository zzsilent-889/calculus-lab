import {h} from './ui.js';
import {$,modal,icon} from '../volume/common.js';
import {computeRevolution} from './revolution.js';
import {studioRoute} from './studio.js';

const stores=['calculus-lab.v1.experiments','calculus-lab.v2.volumes'];
const read=k=>{try{const list=JSON.parse(localStorage.getItem(k));if(Array.isArray(list))return list}catch{}return []};
const title={custom:'自定义旋转体',example:'例题演示',solid:'曲面观察',graph:'函数绘图',series:'泰勒级数',double:'二重积分',space:'空间几何',mean:'中值定理'};
const range=(v,l,r)=>Number.isFinite(v)&&v>=l&&v<=r;
const int=(v,l,r)=>Number.isInteger(v)&&range(v,l,r);
function validated(r){
 if(!r||!r.model||!Object.hasOwn(title,r.id))throw Error();
 const meta={id:r.id,version:r.version,name:String(r.name||title[r.id]).slice(0,48),time:Number(r.time)||Date.now()};
 const p=r.model;
 if(r.version===1&&studioRoute(r.id))return {...meta,model:p}; // Editor also validates every field before loading.
 if(r.version!==2||!int(p.n,1,120))throw Error();
 if(r.id==='example'&&int(p.g,0,3)&&int(p.a,0,3)&&typeof p.shell==='boolean'&&range(p.pos,0,1)&&range(p.deg,0,360)&&range(p.yaw,-1e7,1e7)&&range(p.el,-1.19,1.39)){
  const {g,a,shell,pos,deg,yaw,el,n}=p;
  return {...meta,model:{g,a,shell,pos,deg,yaw,el,n,whole:!!p.whole}};
 }
 if(r.id==='custom'&&['x','y'].includes(p.axis)&&['shell','washer'].includes(p.method)&&range(p.t,0,1)&&range(p.sweep,0,1)&&[p.f,p.g].every(x=>typeof x==='string'&&x.length<=500)){
  const {f,g,a,b,axis,c,method,n,t,sweep}=p;
  const model={f,g,a,b,axis,c,method,n,t,sweep,showElement:!!p.showElement,showSurface:!!p.showSurface,showSlices:!!p.showSlices};
  computeRevolution(model);
  return {...meta,model};
 }
 throw Error()
}
function download(record){
 const link=h('a',{download:(String(record.name||'实验').replace(/[\\/:*?"<>|]/g,'_')||'实验')+'.json'});
 const href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
 link.href=href;link.click();setTimeout(()=>URL.revokeObjectURL(href),4000)
}
export function notebook(open){
 const issue=()=>modal('无法打开实验','<p>请检查实验文件的版本和参数。可导入本实验室导出的 JSON 文件，单个文件不超过 50 KB。</p>');
 function restore(r){
   try{const record=validated(r);$('modal').close();open(record)}catch{issue()}
 }
 function list(){
  modal(icon('folder')+'我的实验','<div class="stored"></div><p class="storageNote">数据保留在此浏览器。换设备或在本地版与在线版之间切换时，可以导出并导入 JSON 文件。</p><div class="storeActions"><button class="volBtn" id="loadFile">导入实验文件</button><input id="openFile" type="file" accept=".json,application/json" hidden></div>');
  const entries=stores.flatMap(k=>read(k).map((r,i)=>({r,i,k}))).filter(({r})=>r&&Object.hasOwn(title,r.id)).sort((a,b)=>b.r.time-a.r.time);
  const host=document.querySelector('.stored');
  if(!entries.length)host.append(h('p',{},'这里还没有实验。在例题演示、自定义实验或曲面观察中点「保存实验」，就可以随时再打开。'));
  for(const {r,k,i} of entries){
    const date=new Date(r.time);
    const launch=h('button',{class:'storedLaunch'},h('strong',{},r.name||'实验'),h('small',{},title[r.id]+' · '+date.toLocaleString('zh-CN',{hour12:false})));
    launch.onclick=()=>restore(r);
    const exp=h('button',{class:'textBtn',title:'导出 JSON'},'导出');exp.onclick=()=>download(r);
    const del=h('button',{class:'textBtn remove'},'删除');
    del.onclick=()=>{
     if(!del.dataset.confirm){del.dataset.confirm='1';del.textContent='确认删除';setTimeout(()=>{del.textContent='删除';del.dataset.confirm=''},3500);return}
     const all=read(k);
     if(JSON.stringify(all[i])!==JSON.stringify(r)){list();return}
     try{all.splice(i,1);localStorage.setItem(k,JSON.stringify(all));list()}catch{del.textContent='无法删除'}
    };
    host.append(h('div',{class:'storedItem'},launch,exp,del))
  }
  $('loadFile').onclick=()=>$('openFile').click();
  $('openFile').onchange=async()=>{
    const file=$('openFile').files[0];if(!file)return;
    try{if(file.size>50000)throw Error();restore(JSON.parse(await file.text()))}catch{issue()}
  }
 }
 function save(id,params,suggest){
  const model={...params};
  modal(icon('save')+'保存实验','<form class="savedForm"><label>实验名称<input id="saveName" maxlength="48" required autocomplete="off"></label><p class="storageNote">函数、旋转轴、解法与微元位置将保存在此浏览器中。也可以导出文件，方便跨设备复习。</p><div class="storeActions"><button type="button" class="volBtn" id="exportOne">导出 JSON</button><button class="volBtn primary" type="submit">保存</button></div></form>');
  const field=$('saveName');field.value=suggest.slice(0,48);field.focus();field.select();
  const build=()=>validated({id,model,version:2,name:field.value.trim()||suggest,time:Date.now()});
  $('exportOne').onclick=()=>{try{download(build())}catch{issue()}};
  field.form.onsubmit=e=>{
    e.preventDefault();
    try{
      const record=build();
      localStorage.setItem(stores[1],JSON.stringify([record,...read(stores[1])]));
      list()
    }catch{document.querySelector('.savedForm p').textContent='保存失败，请检查参数或浏览器存储权限，也可直接导出文件。'}
  }
 }
 return {list,save}
}
