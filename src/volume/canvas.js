import {clamp} from './common.js';
const tau=Math.PI*2, cos=Math.cos, sin=Math.sin;
let dark='#38515c', teal='#038f7b', fire='#ed7b1a', brown='#ad4b05';
function usePalette(night){
 dark=night?'#c1d8dd':'#38515c';teal=night?'#34d9bd':'#038f7b';brown=night?'#ffdba6':'#ad4b05'
}
const serif='Cambria Math, Cambria, Georgia, serif', ui='"Segoe UI","Microsoft YaHei UI",sans-serif';
function ctxFor(canvas,dpr){
 const box=canvas.getBoundingClientRect(),w=box.width,h=box.height;
 if(!w||!h)return null;
 const scale=dpr||Math.min(2.3,Math.max(1.6,window.devicePixelRatio||1));
 const W=Math.round(w*scale),H=Math.round(h*scale);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
 c.lineCap='round';c.lineJoin='round';return {c,w,h,scale}
}
function path(c,points,fill,stroke,width=1,dash=[]){
 if(!points.length)return;
 c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.setLineDash(dash);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();c.setLineDash([])}
}
function dot(c,pt,r,fill,stroke,width=1){c.beginPath();c.arc(pt[0],pt[1],r,0,tau);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function tip(c,from,to,col,size=7){
 const theta=Math.atan2(to[1]-from[1],to[0]-from[0]);
 c.save();c.translate(to[0],to[1]);c.rotate(theta);path(c,[[0,0],[-size,-size*.44],[-size*.8,0],[-size,size*.44]],col);c.restore()
}
function arrow(c,a,b,col=dark,w=1.45,sz=7,dash=[]){path(c,[a,b],null,col,w,dash);tip(c,a,b,col,sz)}
function label(c,text,x,y,f=15,color=dark,align='center',font=ui,weight='400',halo=false){
 c.save();c.font=weight+' '+f+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
 if(halo){c.lineWidth=4;c.strokeStyle=dark==='#38515c'?'#ffffffef':'#0c2124de';c.strokeText(text,x,y)}c.fillText(text,x,y);c.restore()
}
function series(n,F){const v=[];for(let i=0;i<=n;i++)v.push(F(i/n));return v}
function rotArc(c,x,y,r,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);
 const line=series(55,u=>[r*cos(2.1+u*5.2),r*.34*sin(2.1+u*5.2)]);
 path(c,line,null,teal,1.75);tip(c,line[52],line[55],teal,7.4);c.restore()
}
function drawPlane(c,w,h,p,u,opt={}){
 const mini=opt.mini||false,n=opt.n||0,K=p.k/p.b,V=p.vertical,X=p.dx;
 const l=V?Math.min(K,0):0,t=V?1:Math.max(K,1);
 const fs=mini?13:clamp(w/18,13,16);
 const L=Math.max(fs*1.7,w*.113),R=Math.max(fs*1.7,w*.108),U=Math.max(fs*2,30),B=Math.max(fs*1.65,25);
 let s=Math.min((w-L-R)/(1.14-l),(h-U-B)/(t+.14));if(s<1)return;
 const ox=(w-(1.14+l)*s)/2,oy=(h+(t+.14)*s)/2+3;
 const pt=(x,y)=>[ox+s*x,oy-s*y];
 const curve=(x,i=1)=>pt(x,(i?p.reg.x.fb(x*p.b):p.reg.x.fa(x*p.b))/p.b);
 const grid=dark==='#38515c'?'#dfeaea':'#29414b';
 for(let i=0;i<=Math.round((1-l)*4);i++){const x=l+i/4;if(x!==0)path(c,[pt(x,0),pt(x,t+.06)],null,grid,.8)}
 for(let i=1;i<=Math.round(t*4);i++){const y=i/4;path(c,[pt(l,y),pt(1.06,y)],null,grid,.8)}
 const area=series(100,x=>curve(x)).concat(series(100,x=>curve(1-x,0)));
 const fill=c.createLinearGradient(ox,oy-s,ox+s,oy);fill.addColorStop(0,'#64d9bd88');fill.addColorStop(1,'#66d0be45');
 path(c,area,fill);
 const getStrip=(f,d)=>{const U=p.values(f*p.b),lo=U.lo/p.b,hi=U.hi/p.b;
 const a=X?pt(f,lo):pt(lo,f),b=X?pt(f,hi):pt(hi,f),side=(P,sg)=>[P[0]+(X?sg*d:0),P[1]+(X?0:sg*d)];
 return {a,b,poly:[side(a,-1),side(b,-1),side(b,1),side(a,1)]}};
 if(n)for(let i=0;i<n;i++)path(c,getStrip((i+.5)/n,s/(2*n)).poly,'#ffa23980','#e9811ddf',Math.min(1.15,s/n*.35));
 path(c,series(100,x=>curve(x)),null,teal,mini?2:2.6);
 if(p.g===2)path(c,series(90,x=>curve(x,0)),null,teal,2.2);
 if(p.g===1)path(c,[pt(1,0),pt(1,1)],null,teal,2);
 const ax=pt(1.155,0),ay=pt(0,t+.155);
 arrow(c,pt(l-.08,0),ax,dark,1.35,7,V||K?[ ]:[5,4]);arrow(c,pt(0,-.085),ay,dark,1.35,7,!V||K?[]:[5,4]);
 if(K!==0){const a=V?pt(K,-.05):pt(-.06,K),b=V?pt(K,t+.12):pt(1.11,K);path(c,[a,b],null,dark,1.6,[5,4]);
 label(c,p.axText,V?b[0]+6:b[0]-22,V?b[1]-17:b[1]-15,fs-1,dark,V?'left':'right',serif,'italic 500',true)}
 label(c,'x',ax[0]+fs*.65,ax[1]+1,fs+3,dark,'center',serif,'italic 500');label(c,'y',ay[0],ay[1]-fs*.8,fs+3,dark,'center',serif,'italic 500');
 label(c,'O',ox-11,oy+13,fs-1,dark,'center',serif,'italic');
 const tick=(x,y,sx,sy,txt)=>{const P=pt(x,y);path(c,[P,[P[0]+sx,P[1]+sy]],null,dark,1.3);label(c,txt,P[0]+sx*3.75,P[1]+sy*3.7,fs-1,dark,'center',serif)};
 tick(1,0,0,4,p.b);tick(0,1,-4,0,p.b);
 if(!mini&&s>145){tick(.5,0,0,4,p.b/2);tick(0,.5,-4,0,p.b/2)}
 if(!mini){
  const title=p.reg.graph;
  let fsize=Math.min(fs+2,s*.155);
  if(p.g===3)fsize=Math.min(fsize,s*.122);
  const lp=pt(p.g===0?.77:p.g===3?.71:.52,p.g===0?1.005:p.g===3?1.04:.87);
  if(s<116&&(p.g===0||p.g===3)){lp[1]-=Math.max(8,23-s*.075);lp[0]=Math.min(lp[0],w-(p.g===0?30:42))}
  const ltxt='y = '+title[0];
  label(c,ltxt,lp[0],lp[1],Math.max(12,fsize),teal,'center',serif,'italic 600',true);
  if(p.g===2){const a=pt(1.025,.44);a[0]=Math.min(a[0],w-23);label(c,'y = x²',a[0],a[1],Math.max(12,fsize),teal,'center',serif,'italic 600',true)}
  if(p.g===1){const a=pt(1.02,.42);label(c,'x = 2',a[0],a[1],fs-1,teal,'center',serif,'italic 500',true)}
 }
 if(!n){
  const {a,b,poly}=getStrip(u,Math.max(3.5,s*.024));
  const dotP=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const A=V?pt(K,X?(p.values(u*p.b).lo/p.b+p.values(u*p.b).hi/p.b)/2:u):pt(X?u:(p.values(u*p.b).lo/p.b+p.values(u*p.b).hi/p.b)/2,K);
  if(K!==0){
   const B=p.shell?dotP:(K>0?b:a);
   path(c,[A,B],null,'#b86523',1.35,[4,3]);
  }
  path(c,poly,'#ffab3bea','#e97712',1.35);
  if(!mini&&opt.handle!==false){c.save();c.shadowColor='#8b450842';c.shadowBlur=5;c.shadowOffsetY=2;
  dot(c,dotP,7.1,'#fb8e27','#fff',2.6);c.restore()}
 }
 if(!mini){
  const arc=V?pt(K,1.077):pt(1.065,K);
  rotArc(c,arc[0],arc[1],Math.min(13,Math.max(7,s*.07)),V?0:-Math.PI/2)
 }
 return {ox,oy,s}
}


// Orthographic lathe. Each generating path uses (axial coordinate, distance to the axis).
// Shaded triangles get a software depth buffer so the model also works without WebGL.
let rasterCanvas=document.createElement('canvas'),depthBuffer=new Float32Array(0);
function surface(c,W,H,res,P,profiles,theta,colMode,nq){
 if(theta<.001)return;
 const w=Math.ceil(W*res),h=Math.ceil(H*res);
 if(rasterCanvas.width!==w||rasterCanvas.height!==h){rasterCanvas.width=w;rasterCanvas.height=h}
 const rc=rasterCanvas.getContext('2d'),image=rc.createImageData(w,h),rgba=image.data;
 if(depthBuffer.length<w*h)depthBuffer=new Float32Array(w*h);
 const depth=depthBuffer;depth.fill(-1e5,0,w*h);
 const shell=colMode==='amber',stack=colMode==='steps';
 function triangle(a,b,c){
  const x0=a[0],y0=a[1],ux=b[0]-x0,uy=b[1]-y0,vx=c[0]-x0,vy=c[1]-y0,area=ux*vy-uy*vx;
  if(Math.abs(area)<1e-6)return;
  const x1=Math.max(0,Math.ceil(Math.min(x0,b[0],c[0]))),y1=Math.max(0,Math.ceil(Math.min(y0,b[1],c[1]))),x2=Math.min(w-1,Math.floor(Math.max(x0,b[0],c[0]))),y2=Math.min(h-1,Math.floor(Math.max(y0,b[1],c[1])));
  const ix=vy/area,iy=-vx/area,jx=-uy/area,jy=ux/area;
  for(let y=y1;y<=y2;y++){
   let i=(x1-x0)*ix+(y-y0)*iy,j=(x1-x0)*jx+(y-y0)*jy;
   for(let x=x1;x<=x2;x++,i+=ix,j+=jx){
    if(i<-.00001||j<-.00001||i+j>1.00001)continue;
    const k=1-i-j,z=a[2]*k+b[2]*i+c[2]*j,idx=y*w+x,off=idx*4;
    if(z<=depth[idx])continue;depth[idx]=z;
    const t=a[3]*k+b[3]*i+c[3]*j,e=a[4]*k+b[4]*i+c[4]*j;
    if(shell){
     rgba[off]=239+t*30;rgba[off+1]=96+t*103;rgba[off+2]=9+t*t*104;rgba[off+3]=195+e*53;
    }else{
     rgba[off]=5+170*t*t;rgba[off+1]=144+99*t;rgba[off+2]=134+94*t;
     rgba[off+3]=stack?210:Math.min(220,95+e*97-40*t);
    }
   }
  }
 }
 const m=Math.max(3,Math.ceil(nq*theta/tau));
 for(const line of profiles){
  if(line.every(pt=>pt[1]<1e-6))continue;
  let old=null;
  for(let j=0;j<=m;j++){
   const q=theta*j/m,A=P(1,0,0),C=P(0,0,0),B=P(0,1,q);
   const pts=line.map(([a,r],i)=>{
    const [a0,r0]=line[Math.max(0,i-1)],[a1,r1]=line[Math.min(line.length-1,i+1)];
    let na=r1-r0,nr=a0-a1;
    const nm=Math.hypot(na,nr)||1;na/=nm;nr/=nm;
    const nx=((A[0]-C[0])*na+(B[0]-C[0])*nr)/P.s,ny=((A[1]-C[1])*na+(B[1]-C[1])*nr)/P.s,nz=(A[2]-C[2])*na+(B[2]-C[2])*nr;
    const l=nz<0?-1:1,edge=Math.pow(1-Math.min(1,Math.abs(nz)),2);
    const shine=Math.pow(Math.max(0,l*(-.32*nx-.38*ny+.867*nz)),13);
    const val=clamp(.27+.46*l*(-.5*nx-.75*ny+.43*nz)+.34*shine-.08*edge,0,1);
    const pt=P(a,r,q);return [pt[0]*res-.5,pt[1]*res-.5,pt[2],val,edge]
   });
   if(old)for(let i=1;i<line.length;i++){triangle(old[i-1],old[i],pts[i]);triangle(old[i-1],pts[i],pts[i-1])}old=pts;
  }
 }
 rc.putImageData(image,0,0);c.drawImage(rasterCanvas,0,0,w/res,h/res)
}
function profilesOf(p){
 const K=p.k/p.b,V=p.vertical,local=(x,y)=>V?[y,Math.abs(x-K)]:[x,Math.abs(y-K)];
 const curve=(u,high)=>{
  const x=p.g===3?sin(u*Math.PI/2):u;
  return local(x,(high?p.reg.x.fb(x*p.b):p.reg.x.fa(x*p.b))/p.b)
 };
 const lines=[series(48,u=>curve(u,true)),series(p.g===2?36:1,u=>curve(1-u,false))];
 if(p.g===1)lines.splice(1,0,[curve(1,true),curve(1,false)]);
 if(p.g===0||p.g===3)lines.push([curve(0,false),curve(0,true)]);
 return lines
}
function boxMeridian(p,f,thick){
 const {A,B,lo,hi}=p.values(f*p.b),b=p.b;
 let r0=p.shell?Math.max(0,A/b-thick/2):B/b,r1=p.shell?A/b+thick/2:A/b;
 if(p.shell){r0=Math.max(r0,Math.min(Math.abs(p.k/b),Math.abs(1-p.k/b)));r1=Math.min(r1,Math.max(Math.abs(p.k/b),Math.abs(1-p.k/b)))}
 const a0=p.shell?lo/b:Math.max(0,f-thick/2),a1=p.shell?hi/b:Math.min(1,f+thick/2);
 return [[a0,r0],[a0,r1],[a1,r1],[a1,r0]]
}
function boxPaths(box){return box.map((pt,i)=>[pt,box[(i+1)%4]])}
function drawSolid(c,W,H,p,u,deg,yaw,el,opt={}){
 const V=p.vertical,K=p.k/p.b,sg=K>0?-1:1,rad=Math.max(Math.abs(K),Math.abs(1-K)),theta=deg*tau/360;
 const n=opt.n||0,mini=opt.mini||false,whole=opt.whole!==false,base=profilesOf(p);
 const ca=cos(yaw),sa=sin(yaw),ce=cos(el),se=sin(el);
 let s=1,ox=0,oy=0;
 const XYZ=(x,y,z)=>[ox+s*(x*ca-z*sa),oy+s*((x*sa+z*ca)*se-y*ce),(x*sa+z*ca)*ce+y*se];
 const P=(a,r=0,q=0)=>V?XYZ(r*cos(q),a,-r*sin(q)):XYZ(a,sg*r*cos(q),-r*sin(q));
 const extent=[];
 for(const pts of base)for(let i=0;i<pts.length;i+=Math.max(1,Math.floor(pts.length/9)))extent.push(...series(32,t=>P(pts[i][0],pts[i][1],t*tau)));
 const end=1+Math.max(.22*rad,.2),R=1.17*rad;
 extent.push(P(end),P(-.12*rad));
 if(!mini)extent.push(XYZ(V?R:end,V?end:R,0),XYZ(0,0,R));
 const xs=extent.map(a=>a[0]),ys=extent.map(a=>a[1]);
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const margin=mini?12:clamp(W*.044,14,28);
 s=Math.min((W-2*margin)/(r-l),(H-margin*2.2)/(b-t));
 if(s<3)return;
 ox=(W-s*(l+r))/2;oy=(H-s*(t+b))/2+3;P.s=s;
 const ring=(a,r,ang=theta,beg=0)=>series(Math.max(8,Math.ceil(ang*18)),v=>P(a,r,beg+ang*v));
 const arcface=(poly,q)=>poly.map(pt=>P(pt[0],pt[1],q));
 const drawCut=(list,q,fill,line,w)=>path(c,arcface(list.flat(),q),fill,line,w);
 const foot=V?0:-rad;
 const shadow=XYZ(V?0:.46,foot,0);
 if(whole&&deg>0){
  c.save();c.translate(shadow[0],shadow[1]);c.scale(s*rad*1.17,s*rad*(V?.12+Math.abs(se):.23+Math.abs(se)*.7));
  const g=c.createRadialGradient(0,0,.12,0,0,1);g.addColorStop(0,'#216e6034');g.addColorStop(.74,'#15786616');g.addColorStop(1,'#298a6d00');
  c.globalAlpha=Math.min(deg/210,1);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 if(!mini){
  c.save();if(dark!=='#38515c')c.globalAlpha=.41;
  const gg=c.createRadialGradient(shadow[0],shadow[1],s*rad*.36,shadow[0],shadow[1],s*rad*1.46);
  gg.addColorStop(0,'#b2cbcbb0');gg.addColorStop(.68,'#b2cbcb81');gg.addColorStop(1,'#c8dfdc00');
  for(let i=-9;i<=9;i++){
   const v=i*rad/5,x=V?0:.5;
   path(c,[XYZ(x+v,foot,-2*rad),XYZ(x+v,foot,2*rad)],null,gg,.75);
   path(c,[XYZ(x-2*rad,foot,v),XYZ(x+2*rad,foot,v)],null,gg,.75);
  }
 }
 if(!mini)c.restore();
 const O=P(0),endX=XYZ(V?R:end,0,0),endY=XYZ(0,V?end:R,0),endZ=XYZ(0,0,R);
 function axes(upper){
  const aa=[[endX,'x',!V],[endY,'y',V],[endZ,'z',false]];
  for(const [B,text,axis] of aa){
   if(mini&&!axis)continue;
   const dx=B[0]-O[0],dy=B[1]-O[1],len=Math.hypot(dx,dy);
   if(len<8)continue;
   const color=axis&&dark==='#38515c'?'#263e48':dark;
   if(!upper){
    const A=[O[0]-dx*(axis?.12:.92),O[1]-dy*(axis?.12:.92)];
    path(c,[A,B],null,axis?color:'#82969d',axis?1.45:1.05,axis?[5,5]:[3,5]);
   }else if(!mini){
    const start=axis?O:[O[0]+dx*.8,O[1]+dy*.8];
    arrow(c,start,B,color,axis?1.45:1.17,7.6,axis?[5,5]:[]);
    const tag=axis&&K?p.axText:text;
    label(c,tag,clamp(B[0]+dx/len*13,tag.length>1?32:9,W-(tag.length>1?32:9)),clamp(B[1]+dy/len*14,11,H-10),tag.length>1?15:18,color,'center',serif,'italic 500',true);
   }
  }
 }
 axes(false);
 const res=opt.fast?1.05:mini?1.5:Math.min(2,Math.max(1.6,window.devicePixelRatio||1));
 const slit=deg<359.9&&deg>0;
 if(n){
  let allParts=[];
  for(let i=0;i<n;i++){
   const box=boxMeridian(p,(i+.5)/n,1/n);allParts.push(...boxPaths(box))
  }
  surface(c,W,H,res,P,allParts,theta,'steps',n>40?55:88);
  for(let i=0;i<n;i++){
   const box=boxMeridian(p,(i+.5)/n,1/n);
   const color=n>35?'#02695833':'#0876629d';
   const points=p.shell?[box[2],box[1]]:[box[1],box[2]];
   for(const pt of points)path(c,ring(pt[0],pt[1]),null,color,n>32?.5:.9);
   if(slit)for(const q of [0,theta])path(c,arcface(box,q),'#9be2d2b0','#128d7d',n>35?.4:1);
  }
  return
 }
 if(whole){
  if(slit)drawCut(base,theta,'#88dcca91','#078e7e',1.25);
  surface(c,W,H,res,P,base,theta,'body',opt.fast?62:118);
  for(const line of base){
   if(line.every(a=>a[1]<1e-6))continue;
   const isCap=line.length===2,number=isCap?4:12;
   const longCount=Math.ceil(32*deg/360);
   for(let j=0;j<longCount;j++){
    const q=j*tau/32,poly=arcface(line,q);
    const front=P(.5,rad,q)[2]>P(.5)[2];
    path(c,poly,null,front?'#008a7885':'#179f8b59',isCap?.65:.86);
   }
   for(let j=1;j<number;j++){
    const f=(line.length-1)*j/number,i=Math.floor(f),t=f-i;
    const a=line[i][0]*(1-t)+line[i+1][0]*t,r=line[i][1]*(1-t)+line[i+1][1]*t;
    path(c,ring(a,r),null,isCap?'#119c8645':'#0c9b8782',.83)
   }
   const [a,r]=line[0];if(r>0)path(c,ring(a,r),null,'#008978cb',1.45)
  }
  if(slit||deg===0)drawCut(base,0,'#70dac461','#008e79',1.75);
  if(slit)drawCut(base,theta,'#5adabe24','#068b7a',1.5)
 }
 const box=boxMeridian(p,u,.045),paths=boxPaths(box);
 const {A,B,lo,hi}=p.values(u*p.b);
 const show=p.shell?A*B>.00001:A>B+.000001;
 if(show){
  if(slit)path(c,arcface(box,theta),'#ffbb59','#d97010',1.2);
  surface(c,W,H,res,P,paths,theta,'amber',opt.fast?72:128);
  for(const [i,[a,r]] of box.entries()){
   if(r<.001)continue;
   const bright=(p.shell?i>1:i===2||i===3);
   path(c,ring(a,r),null,bright?'#ffde86':'#e1760e',bright?2.4:1.35);
   if(bright)path(c,ring(a,r),null,'#d96a08',1.05)
  }
  if(p.shell&&deg){
   for(let j=1;j<12;j++){
    const q=j*theta/12;path(c,arcface([box[1],box[2]],q),null,'#c75f0929',.9)
   }
  }
  if(slit||deg===0)for(const q of [0,theta])path(c,arcface(box,q),'#ffc04c','#d15e00',1.45)
 }
 axes(true);
 if(!mini){
  const p1=P(end-.105*rad);
  if(Math.hypot(p1[0]-O[0],p1[1]-O[1])>40)rotArc(c,p1[0],p1[1],clamp(s*rad*.093,11,18),V?0:Math.atan2(endX[1]-O[1],endX[0]-O[0])-Math.PI/2);
  dot(c,O,2.8,dark);
  const placed=[];
  const mark=(point1,point2,txt,flip=1)=>{
   const dx=point2[0]-point1[0],dy=point2[1]-point1[1],L=Math.hypot(dx,dy);
   if(L<32)return;
   const nx=-dy/L*flip,ny=dx/L*flip;
   const interval=[point1,point2];
   path(c,interval,null,'#fff8e7d0',3.8);path(c,interval,null,'#9d4b0c',1.55,[4,3]);
   for(const e of interval)dot(c,e,2.8,'#ad5209','#fff2d3',.9);
   let x,y;
   for(const off of [14,-14,23,-23]){
    x=(point1[0]+point2[0])/2+nx*off;y=(point1[1]+point2[1])/2+ny*off;
    if(x>9&&x<W-9&&y>9&&y<H-9&&!placed.some(([u,v])=>Math.hypot(x-u,y-v)<23))break
   }
   placed.push([x,y]);
   label(c,txt,x,y,W<300?16:19,brown,'center',serif,'italic 600',true)
  }
  if(show&&p.shell){
   const e=P(lo/p.b,A/p.b),d=P(hi/p.b,A/p.b);
   mark(P(lo/p.b),e,'r',V?1:-1);mark(e,d,'h',1)
  }else if(show){
   mark(P(u),P(u,A/p.b,0),'R',1);
   if(!p.disc&&deg>25)mark(P(u),P(u,B/p.b,theta),'r',-1)
  }
 }
}


export {drawPlane,drawSolid,ctxFor,usePalette,cos,sin,path,arrow,dot,label,series,serif,ui,dark,teal,brown,fire,tau};
