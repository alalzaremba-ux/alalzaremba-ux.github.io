import {specimen} from './specimen.js';

const $=s=>document.querySelector(s);
const root=$('#case'), atlas=$('#atlas'), board=$('#specimen');
const guide=board.querySelector('.guide');
specimen(board);
board.append(guide);
const pages=[null,$('#intro'),atlas,atlas,$('#sides'),$('#types'),$('#light'),$('#edge'),$('#hand')];
const words=['','Русло','Здесь Ока впадает в Волгу','С карты на бумагу','Две стороны','Шрифт и сетка','Слепое тиснение','Салатовый срез','Визитка в руке'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 1/1)');
function fit(){
 root.style.setProperty('--fit',Math.min(innerWidth/1920,innerHeight/1080));
 const touch=matchMedia('(pointer:coarse)').matches || portrait.matches;
 $('.hint').textContent=touch?'Меняйте свет движением пальца':'Меняйте свет движением курсора';
 if(portrait.matches){
   const style=getComputedStyle($('.sheet .face'));
   const ratio=parseFloat(style.width)/1344/(parseFloat(getComputedStyle($('.map')).width)/1920)*1.2/.745;
   if(Number.isFinite(ratio)) atlas.style.setProperty('--zoom-ratio',ratio);
 }else atlas.style.removeProperty('--zoom-ratio');
}
window.addEventListener('resize',fit);
fit();
let current=1;
function showMapSide(card,animate){
 if(!animate)atlas.classList.add('jump');
 atlas.classList.toggle('to-card',card);
 atlas.querySelector('.map-only').inert=card;
 atlas.querySelector('.card-only').inert=!card;
 const spot=atlas.querySelector('.spot');
 spot.dataset.to=card?2:3;
 spot.setAttribute('aria-label',card?'Сравнить с картой':'Перенести точку на визитку');
 if(!animate){void atlas.offsetWidth;atlas.classList.remove('jump')}
}
// Hidden slides stay lazy. Prepare the next slide once the current one is ready.
// The map and the card are two states of the same section.
const backgrounds={
 atlas:['next-blue.svg','back-blue.svg'],
 sides:['back-light.svg','drawing.webp'],
 light:['tick.svg']
};
const prepared=new Map();
function prepare(section,priority){
 if(!section)return;
 for(const file of backgrounds[section.id]||[]){
   if(prepared.has(file))continue;
   const asset=new Image();
   asset.fetchPriority=priority;
   asset.src='./art/'+file;
   prepared.set(file,asset);
 }
 for(const img of section.querySelectorAll('img[loading]')){
   img.fetchPriority=priority;
   img.loading='eager';
 }
}
function warmNext(){
 const next=pages[current+1];
 if(next!==pages[current])prepare(next,'low');
}
function navigate(number,init=false){
 if(number<1||number>8||(!init&&number===current))return;
 const from=pages[current],to=pages[number],reveal=to===from&&to===atlas;
 prepare(to,'high');
 for(const node of new Set(pages.slice(1))){
   node.getAnimations().forEach(anim=>anim.cancel());
   node.classList.toggle('live',node===to||node===from);
   node.inert=node!==to;
   node.style.zIndex=node===to?'2':'1';
 }
 if(to===atlas)showMapSide(number===3,reveal);
 if(!init&&to!==from&&!reduced.matches){
   const reverse=number<current&&current!==8;
   const duration=current===8&&number===1?820:current===3&&number===1?620:Math.min(current,number)===1||current===2||current===3?760:reverse?680:700;
   const anim=to.animate([{transform:'translateX('+(reverse?-100:100)+'%)'},{transform:'translateX(0)'}],{duration,easing:'cubic-bezier(.46,.01,.19,1)'});
   anim.onfinish=()=>{if(from.inert)from.classList.remove('live')};
 }else if(to!==from)from.classList.remove('live');
 current=number;
 if(number!==1||document.readyState==='complete')warmNext();
 const status=words[number]+', экран '+number+' из 8';
 $('#announce').textContent=status;
 document.title=number===1?'Русло — Визитка студии картографии':'Русло — '+words[number]+' · Визитка студии картографии';
 if(!init)history.replaceState(null,'',location.pathname+location.search+(number>1?'#'+number:''));
 
}
function fromHash(){const step=Number(location.hash.slice(1));navigate(Number.isInteger(step)&&step>=1&&step<=8?step:1,true)}
window.addEventListener('hashchange',fromHash);
window.addEventListener('load',warmNext,{once:true});
fromHash();

function flip(){
 $('#sides').classList.add('turned');
 const f=$('.plane').getAttribute('aria-pressed')!=='true';
 document.querySelectorAll('[data-flip]').forEach(n=>n.setAttribute('aria-pressed',String(f)));
 $('#announce').textContent=f?'Лицевая сторона, карта':'Оборот, контакты';
}
function toggleGrid(){
 const hidden=board.classList.toggle('clean');
 $('.grid').setAttribute('aria-pressed',String(!hidden));
 $('.grid span').textContent=hidden?'Показать сетку':'Скрыть сетку';
}
function changeLight(index){
 if($('.paper').dataset.light===String(index))return;
 $('.paper').dataset.light=index;
 $('.sun').style.left=(index+.5)/3*100+'%';
 document.querySelectorAll('.dial button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
const zone=$('.light-area');
function track(e){
 const b=zone.getBoundingClientRect();
 changeLight(Math.max(0,Math.min(2,Math.floor(3*(e.clientX-b.x)/b.width))));
}
zone.addEventListener('pointermove',track);
zone.addEventListener('pointerdown',track);
zone.addEventListener('pointerenter',track);
let start=null,ignoreClickUntil=0;
root.addEventListener('pointerdown',e=>{
 start=null;
 if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('.light-area,.dial'))return;
 start={x:e.clientX,y:e.clientY};
});
root.addEventListener('pointercancel',()=>start=null);
root.addEventListener('pointerup',e=>{
 if(!start)return;
 const x=e.clientX-start.x,y=e.clientY-start.y;
 start=null;
 if(Math.abs(x)>52&&Math.abs(x)>Math.abs(y)*1.5){
   ignoreClickUntil=performance.now()+280;
   navigate(current+(x>0?-1:1));
 }
});
root.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(!el||el.closest('[inert]')||ignoreClickUntil>performance.now())return;
 if(el.dataset.to){
   navigate(Number(el.dataset.to));
   if(e.detail===0)focusNext();
 }
 else if(el.hasAttribute('data-flip'))flip();
 else if(el.matches('.grid'))toggleGrid();
 else if(el.hasAttribute('data-pos'))changeLight(+el.dataset.pos);
});
function focusNext(){
 const focusable=Array.from(pages[current].querySelectorAll('.forward')).find(el=>!el.closest('[inert]'));
 focusable?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const key=e.key;
 if(key==='Escape')return $('.exit').click();
 if(key===' '&&e.target.closest('button,a'))return;
 if(!['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' '].includes(key))return;
 e.preventDefault();
 const prev=current;
 if(key==='Home')navigate(1);
 else if(key==='End')navigate(8);
 else if(key===' '&&current===4)flip();
 else if(key===' '&&current===5)toggleGrid();
 else if(key===' '&&current===6)changeLight((Number($('.paper').dataset.light)+1)%3);
 else navigate(current+(['ArrowLeft','PageUp'].includes(key)?-1:1));
 if(prev!==current)focusNext();
});

