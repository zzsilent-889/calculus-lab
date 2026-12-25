const $=id=>document.getElementById(id), qs=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const shapes={
folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18"/>',
save:'<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M8 21v-7h8v7"/>',
graph:'<path d="M4 3v17h17M3 12h18M4 12Q8 0 12 12t9 0"/>',
slope:'<path d="M3 18 21 6M4 6q5 15 16 9"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
mean:'<path d="M3 18 21 8M3 9 18 1M4 17Q9 0 20 9"/><circle cx="11" cy="5" r="1.5" fill="currentColor"/>',
double:'<path d="M13 3c-6-2-5 7-6.5 14-.45 2-.9 4-4 4M21.5 3c-6-2-5 7-6.5 14-.45 2-.9 4-4 4"/>',
series:'<path d="M18.5 6V3.5h-13l7.5 8.4-7.5 8.6h13V18"/>',
tune:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
open:'<path d="M3 5h18M3 12h18M3 19h18"/>',
moon:'<path d="M20.7 14a9 9 0 1 1-10.6-10.6A8 8 0 0 0 20.7 14Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01"/>',

cube:'<path d="M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.4 4.6l9.1 5"/>',
book:'<path d="M12 6c-3-2.5-6-2.5-10-2v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-.5-7-.5-10 2Zm0 0v14"/>',
pencil:'<path d="m14 6 4 4M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1 1-5Zm9 5h8"/>',
sigma:'<path d="M18.5 6V3.5h-13l7.5 8.4-7.5 8.6h13V18"/>',
curve:'<path d="M4 3v17h17M4 7c5 0 11 1 14 13" />',
axis:'<path d="M12 2v20M16 7c3 .7 5 2.2 5 4 0 2.5-4 4.5-9 4.5S3 13.5 3 11c0-1.8 1.9-3.3 5-4M5 6l3 1-1 3"/>',
chev:'<path d="m6 9 6 6 6-6"/>',
shell:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5"/><path stroke-dasharray="2 2.4" d="M4 19a8 3 0 0 1 16 0"/>',
disc:'<ellipse cx="12" cy="8" rx="9.5" ry="4"/><path d="M2.5 8v6a9.5 4 0 0 0 19 0V8M2.5 11a9.5 4 0 0 0 19 0"/>',
reset:'<path d="M3 10a9 9 0 1 1 1.7 7M3 4v6h6"/>',
max:'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
min:'<path d="M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5"/>',
hand:'<path d="M6.5 13V6a1.6 1.6 0 0 1 3.2 0v5.5-8a1.6 1.6 0 0 1 3.2 0v8-6.6a1.6 1.6 0 0 1 3.2 0V12 7.4a1.6 1.6 0 0 1 3.2 0V15c0 5-3.2 7-7 7-3 0-5-1.2-6.5-4L2 12.6a1.7 1.7 0 0 1 2.6-2.1L6.5 13Z"/>',
layers:'<path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
stack:'<path d="M2 21h20M4 21V11h5v10m0-10V5h5v16m0-13h5v13M3 7c6-7 13-6 18-1"/>',
bulb:'<path d="M9 17c0-3-4-3.5-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9ZM10 21h4"/>',
play:'<path fill="currentColor" stroke="none" d="M6 4.4a1.3 1.3 0 0 1 2-1.1l12 7.5a1.4 1.4 0 0 1 0 2.4L8 20.7a1.3 1.3 0 0 1-2-1.1Z"/>',
pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
calc:'<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M8 6.7h8M8 11h.1m3.9 0h.1m3.9 0h.1M8 14.5h.1m3.9 0h.1m3.9 0V18M8 18h.1m3.9 0h.1"/>',
compare:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16M5.5 12h3m7 0h3"/>',
x:'<path d="m6 6 12 12M18 6 6 18"/>',
check:'<path d="m4 12 5 5L20 6"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
star:'<path d="m12 2 3.1 6.2L22 9.3l-5 4.9L18.2 21 12 17.7 5.8 21 7 14.2 2 9.3l6.9-1.1L12 2Z"/>'
}
const icon=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">'+shapes[n]+'</svg>';
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const M=(s,display=false)=>katex.renderToString(s,{displayMode:display,throwOnError:true,strict:'ignore',trust:false});
const math=s=>s.replace(/\$([^$]+?)\$/g,(_,f)=>M(f));
const D=s=>'<div class="equation">'+M(s,true)+'</div>';
const fmt=(n,d=2)=>Number(n).toFixed(d);
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
function rangeFill(el){el.style.setProperty('--pct',100*(el.value-el.min)/(el.max-el.min)+'%')}
function fitMath(root=document){
 for(const el of root.querySelectorAll('.equation')){
  if(!el.clientWidth)continue;
  el.style.fontSize='';
  const n=el.querySelector('.katex-display>.katex>.katex-html');if(!n)continue;
  const ratio=(el.clientWidth-4)/n.getBoundingClientRect().width;
  if(ratio<1)el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*ratio)+'px'
 }
}
function modal(title,content,style=''){
 const el=$('modal');el.className=style;$('modalTitle').innerHTML=title;$('modalBody').innerHTML=content;
 if(!el.open)el.showModal();
 $('modalBody').scrollTop=0;fitMath(el);
}
$('modal').addEventListener('click',e=>{
 if(e.target===$('modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}
})
$('close').onclick=()=>$('modal').close()


export {$,qs,all,icon,M,D,math,fmt,clamp,rangeFill,fitMath,modal};
