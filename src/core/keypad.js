/** An inline, touch-friendly formula editor shared by the Three.js and 2D control panels. */
export function addKeypad(field){
 const input=field.input,root=field.root;
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='padToggle';toggle.title='数学键盘';
 toggle.setAttribute('aria-label',field.o.label+' 数学键盘');
 toggle.setAttribute('aria-expanded','false');
 toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8"/></svg>';
 const box=document.createElement('div');box.className='padField';input.before(box);box.append(input,toggle);
 const board=document.createElement('div');board.hidden=true;board.className='miniPad';box.after(board);
 const keys=[...field.vars,'π','e','√','□²','^','(',')','sin','cos','ln','exp','abs','7','8','9','÷','4','5','6','×','1','2','3','−','0','.','+','⌫','完成'];
 const map={'π':'pi','√':'sqrt()','□²':'^2','÷':'/','×':'*','−':'-'};
 for(const key of keys){
  const k=document.createElement('button');k.type='button';k.textContent=key;
  k.onpointerdown=e=>e.preventDefault();
  k.onclick=()=>{
    if(key==='完成'){toggle.click();return}
    const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;
    let value=map[key]??(key.length>1?key+'()':key);
    if(key==='⌫'){
      input.setRangeText('',start===end?Math.max(0,start-1):start,end,'end')
    }else{
      const wrap=value.endsWith('()');
      if(wrap&&start<end)value=value.slice(0,-1)+input.value.slice(start,end)+')';
      input.setRangeText(value,start,end,'end');
      if(wrap&&start===end)input.setSelectionRange(start+value.length-1,start+value.length-1);
    }
    input.focus({preventScroll:true});input.dispatchEvent(new Event('input',{bubbles:true}))
  };
  board.append(k)
 }
 toggle.onclick=()=>{
   const opening=board.hidden;
   if(opening)for(const t of document.querySelectorAll('.padToggle[aria-expanded=true]'))if(t!==toggle)t.click();
   board.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));
   input.inputMode=opening?'none':'text';
   if(opening){
     input.focus({preventScroll:true});
     board.scrollIntoView({block:'nearest',inline:'nearest'})
   }else{input.blur();toggle.focus({preventScroll:true})}
 };
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!board.hidden){e.stopPropagation();toggle.click()}})
}
