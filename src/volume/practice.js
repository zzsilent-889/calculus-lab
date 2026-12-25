import {$,qs,all,icon,M,D,math,fmt,clamp,rangeFill,fitMath,modal} from './common.js';
import {makeProblem,regions,sliceSum,quantity,squared,toCustom} from './examples.js';
import {drawPlane,drawSolid,ctxFor,usePalette,cos,sin,path,arrow,dot,label,series,serif,ui,dark,teal,brown,fire,tau} from './canvas.js';
import {Q,levels} from './exercises.js';
import {launchExample} from './teaching.js';
const progressKey='integral-lab-volume-v1';
let progress=Array(Q.length).fill(0),lastIndex=0,localOK=true;
try{
 const saved=JSON.parse(localStorage.getItem(progressKey)||'null');
 if(saved&&Array.isArray(saved.v)&&saved.v.length===Q.length&&saved.v.every(q=>[-1,0,1].includes(q)))progress=saved.v;
 if(Number.isInteger(saved?.i)&&Q[saved.i])lastIndex=saved.i
}catch(e){localOK=false}
let qi=lastIndex,done=false,picks=[],numText='',review=false,feedback=null,showTip=false;
function remember(){
 document.dispatchEvent(new Event('volume-progress'));
 try{localStorage.setItem(progressKey,JSON.stringify({v:progress,i:qi}))}catch(e){localOK=false}
}
const solved=()=>progress.filter(q=>q===1).length,missed=()=>progress.filter(q=>q===-1).length;
function jumpQuiz(i){
 qi=i;done=false;picks=[];numText='';feedback=null;showTip=false;remember();renderQuiz();
 const near=qs('.quizGrid').getBoundingClientRect().top;
 if(near<0||innerWidth<730)qs('.quizGrid').scrollIntoView({block:'start'})
}
function quizArt(){
 const q=Q[qi],el=$('quizFig');if(!el||!q.plot)return;
 const v=ctxFor(el);if(v)drawPlane(v.c,v.w,v.h,makeProblem(...q.plot),.61,{handle:false})
}
function quizMenu(){
 const items=levels.map((n,j)=>'<div class="unit"><h3>'+n+'<small>'+progress.slice(j*4,j*4+4).filter(i=>i===1).length+' / 4</small></h3><div class="dots">'+[0,1,2,3].map(k=>{
  const i=j*4+k,c=progress[i];return '<button data-q="'+i+'" aria-label="第 '+(i+1)+' 题，'+['待订正','未完成','已答对'][c+1]+'" class="'+(i===qi?'here ':'')+(c===1?'ok':c<0?'oops':'')+'">'+(i+1)+'</button>'
 }).join('')+'</div></div>').join('');
 return '<aside class="card quizMap"><div class="blockHead"><h2>'+icon('target')+'练习进度</h2><b>'+solved()+' / '+Q.length+'</b></div><progress value="'+solved()+'" max="'+Q.length+'" aria-label="累计答对题数"></progress>'+items+
 '<div class="mapKey"><span>已答对</span><span>待订正</span></div><button id="retrySet" class="volBtn" '+(!missed()&&!review?'disabled':'')+'>'+icon(review?'book':'reset')+(review?'退出错题练习':'重练错题（'+missed()+'）')+'</button><p class="localNote">'+(localOK?'进度保存在当前浏览器':'浏览器仅在本次打开时记录进度')+'</p></aside>'
}
function answerFraction(raw){
 const s=String(raw).trim().replace(/\s+/g,'').replaceAll('／','/').replaceAll('⁄','/').replaceAll('÷','/').replaceAll('。','.').replace(/[０-９]/g,q=>String(+q.charCodeAt(0)-65248)).replace('−','-');
 if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/(?:\d+(?:\.\d*)?|\.\d+))?$/.test(s))return null;
 const [n,d='1']=s.split('/'),v=Number(n)/Number(d);
 return Number.isFinite(v)?v:null
}
function builderEq(q){
 const term=i=>q.build[i][1][picks[i]]||'\\square';
 const f=term(1),g=term(2),bounds=term(3).slice(1,-1).split(',');
 const [low,high]=bounds.length===2?bounds:['?','?'];
 return D('V='+(q.plot[2]?'2\\pi':'\\pi')+'\\!\\int_{'+low+'}^{'+high+'}'+(q.plot[2]?quantity(f)+'\\cdot '+quantity(g):'\\big['+squared(f)+'-'+squared(g)+'\\big]')+'\\,\\mathrm d'+term(0))
}
function quizInputs(q){
 const frozen=done?' disabled':'';
 const tone=(i,j)=>picks[i]!==j?'':done?' correct':feedback?.wrong?.includes(i)?' error':' selected';
 if(q.choices)return '<div class="options">'+q.choices.map((op,j)=>'<button class="option'+tone(0,j)+'" data-choice="0,'+j+'" aria-pressed="'+(picks[0]===j)+'"'+frozen+'><b>'+String.fromCharCode(65+j)+'</b><span>'+math(op)+'</span></button>').join('')+'</div>';
 if(q.numeric)return '<div class="numberBox"><label for="factor">填写 '+M('\\pi')+' 前面的系数，可输入整数、分数或小数</label><div class="numberLine">'+M('V=')+'<input id="factor" autocomplete="off" maxlength="32" placeholder="如 3/4" aria-label="体积中圆周率前的系数"'+frozen+'>'+M('\\pi')+'</div></div>';
 return '<div class="build">'+q.build.map(([label,ops],i)=>'<div class="buildRow"><span>'+label+'</span><div>'+ops.map((f,j)=>'<button data-choice="'+i+','+j+'" aria-pressed="'+(picks[i]===j)+'" class="tile'+tone(i,j)+'"'+frozen+'>'+M(f)+'</button>').join('')+'</div></div>').join('')+'</div><div class="built">'+builderEq(q)+'</div>'
}
function responseHTML(q){
 if(!feedback)return '';
 if(feedback.status==='empty')return '<div class="volHint warn">'+feedback.message+'</div>';
 if(feedback.status==='wrong')return '<div class="volHint warn"><strong>'+feedback.message+'</strong><p>'+math(q.hint)+'</p></div>';
 const ok=feedback.status==='correct';
 const integral=q.build?'V='+makeProblem(...q.plot).formula:q.eq;
 return '<div class="volHint feedback"><h3>'+icon(ok?'check':'book')+(ok?'答对了':'解题思路')+'</h3><p>'+math(q.why)+'</p>'+(integral?D(integral):'')+
 (q.plot?'<button class="textBtn" id="quizDemo">'+icon('cube')+'用实验验证</button>':'')+'</div>'
}
function renderQuiz(){
 const q=Q[qi],k=Math.floor(qi/4);
 $('drill').innerHTML='<div class="intro"><div><h1>巩固练习</h1><p>先独立作答，再对照解析。答错的题会留在待订正列表里。</p></div><button class="volBtn" data-nav="guide">'+icon('book')+'回顾解题方法</button></div>'+
 '<div class="quizGrid"><article class="card taskCard">'+
 '<div class="blockHead"><span class="kicker">'+(review?'错题重练':levels[k])+'</span><span>第 '+(qi+1)+' / '+Q.length+' 题</span></div>'+
 '<div class="questionTop"><div><h2>'+q.name+'</h2><p>'+math(q.ask)+'</p></div>'+(q.plot?'<canvas id="quizFig" role="img" aria-label="本题平面区域、旋转轴与细条"></canvas>':'')+'</div>'+
 '<div id="inputs">'+quizInputs(q)+'</div>'+
 '<div id="response" aria-live="polite">'+responseHTML(q)+'</div>'+
 (!done&&!feedback&&showTip?'<div class="volHint">'+math(q.hint)+'</div>':'')+
 '<div class="act"><div class="taskHints">'+(!done?'<button class="textBtn" id="showTip">'+icon('bulb')+(showTip?'收起提示':'看提示')+'</button>'+((feedback?.status==='wrong'||showTip)?'<button class="textBtn" id="readAns">看解析</button>':''):'<span class="smallnote">已记录本题结果</span>')+'</div>'+
 '<div class="taskActions">'+(qi>0&&!review?'<button class="volBtn" id="prevQ">上一题</button>':'')+(done?'<button class="volBtn primary" id="nextQ">'+(solved()===Q.length?'查看结果':review&&!missed()?'结束订正':!review&&qi===Q.length-1?'查看进度':'下一题')+'</button>':'<button class="volBtn primary" id="checkQ">检查答案</button>')+'</div></div>'+
 '</article>'+quizMenu()+'</div>';
 if(q.numeric){
  $('factor').value=numText;$('factor').oninput=e=>{numText=e.target.value;$('response').innerHTML=''};
  $('factor').onkeydown=e=>{if(e.key==='Enter'&&!done)checkAnswer()}
 }
 all('[data-choice]').forEach(btn=>btn.onclick=()=>{
  if(done)return;const [i,j]=btn.dataset.choice.split(',').map(Number);
  picks[i]=j;feedback=null;
  const loc=window.scrollY;renderQuiz();window.scrollTo(0,loc);
  qs('[data-choice="'+i+','+j+'"]').focus({preventScroll:true})
 });
 all('[data-q]').forEach(btn=>btn.onclick=()=>{review=false;jumpQuiz(+btn.dataset.q)});
 if($('checkQ'))$('checkQ').onclick=checkAnswer;
 if($('prevQ'))$('prevQ').onclick=()=>jumpQuiz(qi-1);
 if($('nextQ'))$('nextQ').onclick=()=>{
  if(solved()===Q.length||(!review&&qi===Q.length-1))return summary();
  if(review){if(missed())jumpQuiz(progress.indexOf(-1));else{review=false;summary()}}
  else jumpQuiz(qi+1)
 };
 if($('showTip'))$('showTip').onclick=()=>{showTip=!showTip;feedback=null;renderQuiz();showResponse()};
 if($('readAns'))$('readAns').onclick=()=>{feedback={status:'read'};progress[qi]=-1;remember();renderQuiz();showResponse()};
 if($('quizDemo'))$('quizDemo').onclick=()=>launchExample(...q.plot);
 $('retrySet').onclick=()=>{review=!review;jumpQuiz(review?progress.indexOf(-1):qi)};
 fitMath($('drill'));quizArt()
}
function showResponse(){
 const el=qs('.taskCard .act');
 if(el.getBoundingClientRect().bottom>innerHeight-10)el.scrollIntoView({block:'end',behavior:'instant'})
}
function checkAnswer(){
 const q=Q[qi];let empty=false,wrong=[];
 if(q.numeric){
  const value=answerFraction(numText);empty=value===null;
  if(!empty&&Math.abs(value-q.numeric[0]/q.numeric[1])>.00005)wrong.push(0)
 }else if(q.choices){
  empty=picks[0]===undefined;if(picks[0]!==q.correct)wrong.push(0)
 }else{
  q.build.forEach(([_,opts,j],i)=>{if(picks[i]===undefined)empty=true;if(picks[i]!==j)wrong.push(i)})
 }
 if(empty)feedback={status:'empty',message:q.numeric?'只填写 π 前面的数，例如 3/4。分母不能为 0。':'请先完成所有选项。'};
 else if(wrong.length){
  progress[qi]=-1;feedback={status:'wrong',wrong,message:q.build?'再检查'+wrong.map(i=>q.build[i][0]).join('、')+'。':q.numeric?'结果还差一点，请检查积分上下限和系数。':'再看一下旋转轴和细条的位置。'}
 }else{done=true;progress[qi]=1;feedback={status:'correct'}}
 remember();renderQuiz();showResponse()
}
function summary(){
 modal(icon('target')+'练习结果','<div class="endInfo"><strong>'+solved()+' / '+Q.length+'</strong><p>'+(solved()===Q.length?'全部答对了。试着不看公式，口述两种方法为什么能算出相同的体积。':'还有 '+missed()+' 题待订正，'+progress.filter(i=>!i).length+' 题未完成。')+'</p></div>'+
 levels.map((s,i)=>'<div class="levelScore"><span>'+s+'</span><b>'+progress.slice(i*4,i*4+4).filter(x=>x===1).length+' / 4</b></div>').join('')+
 '<div class="footBtns"><button class="volBtn" data-nav="lab">回到实验</button><button class="volBtn primary" id="resumeQuiz">'+(missed()?'订正错题':solved()<Q.length?'继续练习':'从首题复习')+'</button></div>');
 $('resumeQuiz').onclick=()=>{$('modal').close();review=missed()>0;jumpQuiz(review?progress.indexOf(-1):solved()===Q.length?0:progress.indexOf(0))}
}


export {quizArt,renderQuiz,solved,missed};
