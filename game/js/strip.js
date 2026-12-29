// 年代条放不下时：两头出箭头（点一下翻一屏），滚轮横着翻。陆战、海战配兵页共用
export function strip(S){
 for(const [d,t] of [[-1,'往前翻'],[1,'往后翻']]){const a=document.createElement('span');a.className='ar '+(d<0?'al':'ar2');a.title=t;a.setAttribute('aria-hidden','true');a.innerHTML=`<svg class="i" viewBox="0 0 24 24"><path d="${d<0?'M15.7 4.6 8.4 12l7.3 7.4-1.7 1.6L5 12l9-9z':'M8.3 4.6 15.6 12l-7.3 7.4 1.7 1.6L19 12l-9-9z'}"/></svg>`;a.onclick=e=>{e.stopPropagation();S.scrollBy({left:d*S.clientWidth*.7,behavior:'smooth'})};d<0?S.prepend(a):S.append(a)}
 const f=()=>{S.classList.toggle('ml',S.scrollLeft>4);S.classList.toggle('mr',S.scrollLeft<S.scrollWidth-S.clientWidth-4)};
 S.addEventListener('scroll',f);addEventListener('resize',f);
 S.addEventListener('wheel',e=>{if(S.scrollWidth>S.clientWidth&&!e.deltaX){S.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});return f}
