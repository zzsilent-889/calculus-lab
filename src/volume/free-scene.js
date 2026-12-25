import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Lab3D,revolveGeometry,lineObject,tubeObject,disposeGroup} from '../core/lab3d.js';
import {getPalette,onThemeChange} from '../core/theme.js';
import {niceStep} from '../core/plot2d.js';
import {fmt} from '../core/math.js';
import {h} from '../core/ui.js';

const circle=2*Math.PI;
const face=(color,opacity)=>new THREE.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:THREE.DoubleSide});

// Consecutive index ranges correspond to angular sectors. A sweep only changes
// drawRange; it never rebuilds meshes or repeats numerical integration.
function sweepMesh(group,profiles,axis,color,opacity,order,segments) {
  const parts=profiles.map(path=>revolveGeometry(path,{axis,segments,closed:true})).filter(g=>g.index.count>0);
  if(!parts.length)return null;
  const geo=parts.length===1?parts[0]:mergeGeometries(parts);
  if(parts.length>1)parts.forEach(p=>p.dispose());
  const src=geo.index.array,idx=new src.constructor(src.length);
  let k=0;
  for(let j=0;j<segments;j++)for(let i=j*6;i<src.length;i+=6*segments){
    for(let b=0;b<6;b++)idx[k++]=src[i+b];
  }
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  const material=order===4?face(color,opacity):new THREE.MeshPhongMaterial({
    transparent:true, opacity, color, emissive:color, emissiveIntensity:order===6?.29:.18, shininess:24,
    side:THREE.DoubleSide, depthWrite:false, specular:0x343434
  });
  const obj=new THREE.Mesh(geo,material);obj.renderOrder=order;
  group.add(obj);
  return progress=>geo.setDrawRange(0,Math.round(segments*progress)*(src.length/segments));
}
function profile(m,v,d,cs){
  const out=[];
  for(const c of cs){
    const left=Math.max(m.v0,Math.min(m.v1-d,v-d/2));
    const right=Math.min(m.v1,left+d);
    if(m.perp){
      out.push([[left,c.r*m.sign],[right,c.r*m.sign],[right,c.R*m.sign],[left,c.R*m.sign]]);
    }else{
      const x0=m.folded?left:left-m.c,x1=m.folded?right:right-m.c;
      out.push([[c.iv.lo,x0],[c.iv.hi,x0],[c.iv.hi,x1],[c.iv.lo,x1]]);
    }
  }
  return out;
}

export function makeScene(ctx,moveStrip){
  const plot=h('canvas',{class:'freePlane',tabindex:'0',role:'slider','aria-label':'移动平面图的细条','aria-valuemin':'0','aria-valuemax':'100'});
  ctx.viewport.append(plot);
  let lab=null;
  const available=document.createElement('canvas').getContext('webgl2');
  if(available){
    available.getExtension('WEBGL_lose_context')?.loseContext();
    lab=new Lab3D(ctx.canvasHost,{camera:[3,2,5]});
    lab.camera.up.set(0,1,0);lab.controls.update();
  }else{
    ctx.viewport.classList.add('noGL');
    ctx.viewport.append(h('div',{class:'noGLText'},'未检测到 WebGL 2，已保留平面图和数值计算。'));
  }
  const root=new THREE.Group(),body=new THREE.Group(),slices=new THREE.Group(),micro=new THREE.Group();
  root.add(body,slices,micro);lab?.dynGroup.add(root);
  let last=null,prevN=null,prevT=null,lastOptions=null,needsTheme=false;
  let endFace,bodyMesh,sliceMesh,elementMesh,rims=[],lines=[],labelObj,screenMap;
  function reset(){
    if(!lab?.axesCfg)return;
    const {x,y,z}=lab.axesCfg;
    const center=[x,y,z].map(([a,b])=>(a+b)/2);
    const size=[x,y,z].map(([a,b])=>b-a);
    const dist=Math.max(...size)*1.88*Math.max(1,1/lab.camera.aspect);
    const dir=new THREE.Vector3(.55,.42,.92).normalize();
    const cam=center.map((c,i)=>c+dist*dir.getComponent(i));
    lab.camera.far=Math.max(600,dist*12);lab.camera.near=Math.max(.00001,dist*.0004);
    lab.controls.minDistance=dist*.04;lab.controls.maxDistance=dist*12;
    lab.camera.updateProjectionMatrix();
    lab.resetView(cam,center);
  }
  function initBody(m,p){
    disposeGroup(body);lines=[];
    const {axis,c,bb,M}=m,X=axis==='x';
    const span=Math.max(2*M,X?bb.xmax-bb.xmin:bb.ymax-bb.ymin),pad=.1*span;
    const x=X?[bb.xmin-pad,bb.xmax+pad]:[c-M-pad,c+M+pad];
    const y=X?[c-M-pad,c+M+pad]:[bb.ymin-pad,bb.ymax+pad];
    const z=[-M-pad,M+pad];
    lab.setAxes({x,y,z,tick:niceStep(span,5),gridZ:z[0],labels:true});
    root.position.set(X?0:c,X?c:0,0);
    root.scale.set(1,1,-1);
    const local=(a,r)=>X?[a,r,0]:[r,a,0];
    const map=([x,y])=>X?[x,y-c]:[y,x-c];
    const bd=m.region.boundary;
    const contour=bd.filter((q,i)=>i%5===0||i===bd.length-1||i===bd.length/2||i===bd.length/2-1).map(map);
    const loop=contour.map(q=>local(...q));
    const shape=loop.map(([a,b])=>new THREE.Vector2(a,b));
    const idx=THREE.ShapeUtils.triangulateShape(shape,[]).flat();
    const cut=()=>{
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(loop.flat(),3));geom.setIndex(idx);
      const obj=new THREE.Mesh(geom,face(p.region,.20));obj.renderOrder=2;
      obj.add(lineObject(loop,{color:p.region,closed:true,opacity:.95}));
      return obj;
    };
    const line=X?x:y;
    body.add(tubeObject([local(line[0],0),local(line[1],0)],span*.003,p.axis,{opacity:.85}));
    endFace=cut();body.add(cut(),endFace);
    bodyMesh=sweepMesh(body,[contour],axis,p.surface,.32,3,144);
    for(let i=0;i<contour.length;i+=8){
      const [a,r]=contour[i];if(Math.abs(r)<span*.00001)continue;
      const path=Array.from({length:121},(_,j)=>{
        const q=local(a,r*Math.cos(j*circle/120));q[2]=r*Math.sin(j*circle/120);return q;
      });
      const ring=lineObject(path,{color:p.region,opacity:.46});ring.material.depthWrite=false;ring.renderOrder=4;
      lines.push(ring);body.add(ring)
    }
    prevT=null;prevN=null;
  }
  function update(m,s,force=false){
    lastOptions=s;
    const fresh=m!==last;
    last=m;
    if(!m){if(lab){root.visible=false;if(labelObj)labelObj.el.style.opacity='0';lab.invalidate()}plot.hidden=true;return}
    plot.hidden=false;
    const p=getPalette();
    if(fresh||prevT!==s.t||needsTheme||!lab)paintPlane();
    if(!lab)return;
    root.visible=true;
    if(fresh||needsTheme){
      initBody(m,p);
      if(fresh||force)reset();
      needsTheme=false;
    }
    if(prevN!==s.n){
      disposeGroup(slices);prevN=s.n;prevT=null;
      sliceMesh=null
    }
    if(!sliceMesh&&s.showSlices){
      sliceMesh=sweepMesh(slices,m.slices.flatMap(sl=>profile(m,sl.v,m.dv,sl.cs)),m.axis,p.surfaceAlt,.18,4,64)
    }
    if(prevT!==s.t){
      disposeGroup(micro);prevT=s.t;
      const e=m.element;
      const profiles=profile(m,e.v,e.thickness,e.cs);
      elementMesh=sweepMesh(micro,profiles,m.axis,p.element,.78,6,120);
      rims=[];
      for(const path of profiles){
        const point=([a,r],angle)=>m.axis==='x'?[a,r*Math.cos(angle),r*Math.sin(angle)]:[r*Math.cos(angle),a,r*Math.sin(angle)];
        const stroke=(pts,opacity)=>{
          const l=lineObject(pts,{color:p.name==='dark'?0xffc575:0xce6208,opacity});
          l.renderOrder=8; l.material.depthWrite=false;micro.add(l);return l;
        };
        for(const pt of path){
          if(Math.abs(pt[1])<1e-8)continue;
          rims.push(stroke(Array.from({length:121},(_,i)=>point(pt,circle*i/120)),.62));
        }
        stroke([...path,path[0]].map(t=>point(t,0)),.9);
      }
      if(labelObj)lab.labels.remove(labelObj);
      labelObj=null;
      if(e.cs.length){
        const q=e.cs[0],rad=m.perp?q.R*m.sign:q.rho*(m.folded?1:m.sign);
        const length=m.perp?e.v:(q.iv.lo+q.iv.hi)/2;
        const text=e.cs.length>1?e.cs.length+' 段微元':m.perp?'R = '+fmt(q.R,3)+(q.r>1e-9?'　r = '+fmt(q.r,3):''):'ρ = '+fmt(q.rho,3)+'　h = '+fmt(q.h,3);
        labelObj=lab.labels.add(m.axis==='x'?[length,rad+m.c,0]:[rad+m.c,length,0],text,'tag accent');
      }
    }
    const progress=s.sweep;
    body.visible=s.showSurface;slices.visible=s.showSlices;micro.visible=s.showElement;
    if(labelObj)labelObj.el.style.opacity=s.showElement?'1':'0';
    bodyMesh?.(progress);sliceMesh?.(progress);elementMesh?.(progress);
    for(const line of [...lines,...rims])line.geometry.setDrawRange(0,Math.round(120*progress)+1);
    endFace.visible=progress<.999&&progress>.001;
    endFace.rotation.set(m.axis==='x'?circle*progress:0,m.axis==='y'?-circle*progress:0,0);
    lab.invalidate();
  }
  function paintPlane(){
    const m=last;if(!m)return;
    const {width:w,height:h}=plot.getBoundingClientRect();if(!w||!h)return;
    const p=getPalette(),dpr=Math.min(2,Math.max(1.5,window.devicePixelRatio));
    plot.width=w*dpr;plot.height=h*dpr;
    const ctx=plot.getContext('2d');ctx.scale(dpr,dpr);
    const {bb,axis,c}=m;
    const X=axis==='x';
    const x0=X?bb.xmin:Math.min(bb.xmin,c),x1=X?bb.xmax:Math.max(bb.xmax,c);
    const y0=X?Math.min(bb.ymin,c):bb.ymin,y1=X?Math.max(bb.ymax,c):bb.ymax;
    const x=z=>21+(w-42)*(z-x0)/(x1-x0),y=z=>h-28-(h-55)*(z-y0)/(y1-y0);
    const line=(a,b,color,lineWidth=1)=>{
      ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
    };
    for(let j=0;j<=4;j++){
      const dx=x(x0+(x1-x0)*j/4),dy=y(y0+(y1-y0)*j/4);
      line([dx,19],[dx,h-20],p.gridStrong);line([11,dy],[w-10,dy],p.gridStrong)
    }
    ctx.beginPath();
    m.region.boundary.forEach(([a,b],i)=>i?ctx.lineTo(x(a),y(b)):ctx.moveTo(x(a),y(b)));
    ctx.closePath();ctx.fillStyle=p.region+'35';ctx.strokeStyle=p.region;ctx.lineWidth=1.8;ctx.fill();ctx.stroke();
    ctx.setLineDash([4,3]);
    if(X)line([9,y(c)],[w-9,y(c)],p.axis,1.6);else line([x(c),h-16],[x(c),14],p.axis,1.6);
    ctx.setLineDash([]);
    ctx.fillStyle=p.text2;ctx.font='italic 13px Cambria,serif';
    ctx.fillText((X?'y':'x')+' = '+fmt(c,3),X?w-70:Math.max(6,Math.min(w-70,x(c)+6)),X?y(c)-7:15);
    for(const iv of m.element.strips){
      const at=z=>m.dir==='x'?[x(iv.z),y(z)]:[x(z),y(iv.z)];
      line(at(iv.lo),at(iv.hi),p.element,5);
      ctx.beginPath();ctx.arc(...at((iv.lo+iv.hi)/2),5,0,circle);ctx.fillStyle=p.element;ctx.fill();ctx.strokeStyle=p.panel;ctx.lineWidth=1.75;ctx.stroke()
    }
    ctx.fillStyle=p.text2;ctx.font='12px '+getComputedStyle(document.body).fontFamily;
    if(w>153){
      ctx.font='11px Segoe UI,sans-serif';ctx.textAlign='center';
      ctx.fillText(fmt(x0,3),x(x0),h-11,35);ctx.fillText(fmt(x1,3),x(x1),h-11,35);
      ctx.textAlign='right';
      ctx.fillText(fmt(y1,3),x(x0)-5,y(y1)+4,17);ctx.fillText(fmt(y0,3),x(x0)-5,y(y0)-4,17);
    }
    ctx.font='12px Segoe UI,sans-serif';ctx.textAlign='center';ctx.fillText((m.folded?'ρ':m.dir)+' = '+fmt(m.element.v,4),w/2,h-7);
    plot.setAttribute('aria-valuenow',Math.round(lastOptions.t*100));
    plot.style.cursor=m.dir==='x'?'ew-resize':'ns-resize';
    screenMap=(px,py)=>{
      const v=m.dir==='x'?x0+(px-21)/(w-42)*(x1-x0):y0+(h-28-py)/(h-55)*(y1-y0);
      return ((m.folded?Math.abs(v-c):v)-m.v0)/(m.v1-m.v0)
    }
  }
  const drag=e=>{if(plot.hasPointerCapture(e.pointerId)&&screenMap){const r=plot.getBoundingClientRect();moveStrip(screenMap(e.clientX-r.left,e.clientY-r.top))}};
  plot.onpointerdown=e=>{if(e.button===0){plot.setPointerCapture(e.pointerId);drag(e)}};
  plot.onpointermove=drag;
  plot.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();moveStrip(lastOptions.t+(['ArrowRight','ArrowUp'].includes(e.key)?.02:-.02))}};
  const ro=new ResizeObserver(paintPlane);ro.observe(plot);
  const off=onThemeChange(()=>{needsTheme=true;if(last)update(last,lastOptions)});
  function zoom(f){if(!lab)return;const t=lab.controls.target;lab.camera.position.sub(t).multiplyScalar(f).add(t);lab.controls.update();lab.invalidate()}
  return {update,reset,zoom,dispose(){off();ro.disconnect();lab?.dispose();plot.remove()}};
}
