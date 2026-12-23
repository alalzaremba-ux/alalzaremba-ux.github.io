import {renderMenu} from './food.js?v=4';

const $ = s => document.querySelector(s);
const main = $('#case'), scene = $('#scene'), story = $('#story'), actions = $('#actions'), nav = $('nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-aspect-ratio: 6/5)');
const shows = [
  {title:'Starboy',slug:'starboy',date:'25.11.26',hour:'25 ноября　 /　 20:00',color:'#ff572d',
   copy:'Десять лет альбому The Weeknd. Слушаем его на виниле вместе с Егором Ежовым.'},
  {title:'Inferno',slug:'inferno',date:'08.07.26',hour:'8 июля　 /　 20:00',color:'#85c8f1',
   copy:'Артём из «Культуры» ставит Boards of Canada на красном виниле. В конце — бонус-трек.'},
  {title:'Nola Jazz Bar',slug:'nola',date:'13.11.26',hour:'13 ноября　 /　 Hidden',color:'#ffd561',
   copy:'В Hidden открывается Nola Jazz Bar. Джаз на виниле ставит Кирилл Сергеев.'}
];
const chapters = [
  null,
  ['Что сегодня','играет?','Меню со сменной афишей виниловых вечеров в Петербурге.','','Как устроено меню'],
  ['Афиша','в кармане','Для нового вечера достаточно сменить вкладыш. Дата видна над краем меню.','К обложке','Выбрать вечер'],
  ['Три вечера.','Одно меню.','','К карману','Выберите афишу'],
  ['Кухня','и бар','Слева — блюда, справа — напитки.','К афише','После 22:30'],
  ['Что заказать','после 22:30?','До 00:30 можно заказать блюда со звездой. В разделе RAW — устрицу и тартар.','К развороту','К обложке'],
  ['Окно','в букве «О»','Через вырез в букве «О» видна звезда на афише.','После 22:30','К обороту'],
  ['Афиша','на память','Афишу можно забрать. На обороте — три строки для названий любимых песен.','К обложке','К финалу'],
  ['Ещё одну','пластинку?','','К открытке','Сначала']
];
let step = 1, choice = 0, detail = false, mode = '', state = false, gesture;
let event = shows[0];
function resize(){
  const W = document.documentElement.clientWidth, H = window.innerHeight;
  const unit = small.matches ? Math.min(W/390, Math.max(Math.min(W/430,1.25), H/844),1.6) : Math.min(W/1920,H/1080);
  document.documentElement.style.fontSize = unit+'px';
  const h = H/unit;
  main.style.setProperty('--scale', small.matches?Math.min(1, (Math.max(728,h)-365)/479):1);
}
resize();
addEventListener('resize',resize);
const icons = {
  right:'M3 12h17m-7-7 7 7-7 7', upRight:'M5 19 19 5M6 5h13v13',
  left:'M21 12H4m7 7-7-7 7-7',up:'M12 21V3m-7 7 7-7 7 7',down:'M12 3v18m-7-7 7 7 7-7',
  spin:'M20.5 9A9 9 0 1 0 21 14M21 3v6h-6',slide:'M3 8h18l-5-5M21 16H3l5 5',
  flip:'M7 16c-8 0-6-9 5-9s13 9 5 9H9m4-4-4 4 4 4'
};
const icon = id => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Keep the original artwork available for large high-density screens.
const variants = {
  cover: [1152,1662,'(max-aspect-ratio: 6/5) 126vw, 59vw'],
  spread: [2250,3860,'(max-aspect-ratio: 6/5) 92vw, 59vw'],
  vinyl: [1440,2310,'(max-aspect-ratio: 6/5) 120vw, 64vw']
};
function source(file){
  const src='./art/'+file+'.webp';
  if(!variants[file])return {src};
  const [small,large,sizes]=variants[file];
  return {src,sizes,srcset:'./art/'+file+'-'+small+'.webp '+small+'w, '+src+' '+large+'w'};
}
function pic(file,cl=''){
  const {src,srcset,sizes}=source(file);
  const responsive=srcset?' sizes="'+sizes+'" srcset="'+srcset+'"':'';
  return '<img draggable="false" alt="" class="'+cl+'"'+responsive+' src="'+src+'">';
}
const btn = (cmd,label,cl='',aria='') => '<button type="button" data-act="'+cmd+'" class="'+cl+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+label+'</button>';
const dot = '<b class="dot"></b>';
const record = () => '<span class="record">'+pic('vinyl')+'<span class="label"><i>'+event.title+'</i><i>KH　/　0'+(choice+1)+'</i><i>А</i><i>33⅓</i>'+pic('star'+choice)+'</span></span>';
// The front already shows the date above the pocket. The back carries
// one date beside the city. All print coordinates are in 800 × 1800 units.
function dateLine(show, back=false){
  const paper = show.slug==='nola' ? '#ffcf50' : show.color;
  const footer = back
    ? '<g fill="#f7eed9"><rect x="565" y="24" width="218" height="66"/><rect x="550" y="1630" width="232" height="62"/></g>'+
      '<text x="760" y="1670" text-anchor="end">'+show.date+'</text>'
    : '<rect x="550" y="1712" width="232" height="62" fill="'+paper+'"/>';
  return '<svg class="issue-date" aria-hidden="true" viewBox="0 0 800 1800" preserveAspectRatio="none">'+footer+'</svg>';
}
function insert(cl,back=false){
  return '<span class="'+cl+'">'+pic(back?'card'+choice:event.slug)+dateLine(event,back)+'</span>';
}
// A common vector heading for the full menu and its left page.
const band = '<span class="menu-band" aria-hidden="true"><svg viewBox="-320 10 640 193" preserveAspectRatio="none" fill="none" stroke="#101d39">'+
  Array.from({length:8},(_,i)=>'<circle cy="483.8" r="'+(400.3-i*16.5)+'" stroke-width="'+(3.3+i*.34)+'"/>').join('')+
  '</svg></span>';
const cover = (withInsert=true) => '<span class="book">'+pic('navy-810','sheet')+(withInsert?insert('insert paper'):'')+pic('cover','front')+'</span>';
const flyer = (e,i) => btn('show'+i, pic('base'+i)+
  (i===0 ? '<span class="swirl">'+pic('art')+'</span>' :
   i===1 ? '<span class="stripes">'+pic('disc')+'</span>' :
   [0,1,2].map(n=>pic('nola'+n,'word w'+n)).join('')) +
   pic('star'+i,'symbol')+dateLine(e),'flyer paper f'+i,e.title+' — открыть афишу');
const gutter = t => '<div class="size">'+t+'</div>';
function contents(){
  switch(step){
    case 1:return btn('toggle',cover(),'focusable','Изменить масштаб обложки');
    case 2:return btn('toggle',cover(),'focusable','Вытянуть или вставить афишу');
    case 3:return shows.map(flyer).join('');
    case 4:return '<div class="spread">'+pic('spread')+band+btn('kitchen','','','Открыть меню блюд')+btn('bar','','','Открыть карту напитков')+'</div>'+gutter('420 × 297 мм');
    case 5:return '<div class="late-bg">'+record()+insert('small-poster paper')+'</div><div class="excerpt">'+pic('spread','kitchen-sheet')+band+btn('late','','','Показать все 19 блюд')+'</div>';
    case 6:return btn('toggle',cover(),'focusable','Раздвинуть или собрать обложку')+gutter('210 × 297 мм　　 /　　 Ø 23,1 мм');
    case 7:return cover(false)+btn('toggle','<span class="flip">'+insert('face')+insert('reverse',true)+'</span>','souvenir','Перевернуть афишу');
    case 8:return btn('spin',record(),'turntable','Крутить винил')+btn('card',insert('postcard',true),'last-card paper','Рассмотреть открытку');
  }
}
function art(){
  scene.innerHTML='<div class="tray">'+contents()+'</div>';
}
function words(){
  const [title,sub,copy,back,next] = chapters[step];
  const eyebrow = step===1 ? 'Фриланс　 /　 2026' :
    step===2 ? 'Вкладыш　 /　 96 × 216 мм' :
    step===5 ? dot+'Пятница и суббота <span>19 из 52 блюд</span>' :
    step===3 ? (detail ? dot+event.hour : '') : dot+event.title+'　 /　 '+event.date;
  const heading = detail ? event.title : title+'<em>'+sub+'</em>';
  const paragraph = detail?event.copy:copy;
  story.innerHTML='<div class="eyebrow">'+eyebrow+'</div><h1>'+heading+'</h1>'+
    (paragraph?'<p>'+paragraph.replace(/(^|\s)([вкиусао]|на|со|по|за|до|из|это|для|над|под) /gi,'$1$2 ')+'</p>':'');
  if(step===3&&!detail) story.innerHTML+='<div class="schedule">'+shows.map((e,i)=>
     btn('show'+i,'<span style="--accent:'+e.color+'">'+dot+e.date.slice(0,5)+'</span>'+e.title+icon('upRight'))).join('')+'</div>';
  const backText = detail ? 'Все афиши' : back;
  nav.innerHTML=(backText?btn('back',icon('left')+backText):'')+
    '<span>0'+step+' / 08</span>'+(step===3&&!detail ? '<strong>'+next+'</strong>' : btn('next',(detail?'К меню':next)+icon('right')));
  controls();
}
function controls(){
  const tab = (cmd,t,active)=>btn(cmd,t,active?'active':'');
  switch(step){
    case 1:actions.innerHTML=tab('off','Деталь',!state)+tab('on','Вся обложка',state);break;
    case 2:actions.innerHTML=btn('off',icon('up')+'Вытянуть',state?'':'done')+btn('on',icon('down')+'Вставить',state?'done':'');break;
    case 3:actions.innerHTML=detail?btn('replay',icon('spin')+'Ещё раз'):'';break;
    case 4:actions.innerHTML=tab('spread','Разворот',!mode)+tab('kitchen','Кухня',mode==='kitchen')+tab('bar','Бар',mode==='bar');break;
    case 5:actions.innerHTML=mode ? btn('spread',icon('down')+'Свернуть')+btn('all','Все 52 блюда'+icon('upRight')) : btn('late','<b class="spark">✦</b>Показать все 19 блюд'+icon('up'));break;
    case 6:actions.innerHTML=btn('toggle',icon('slide')+(state?'Собрать обложку':'Сдвинуть обложку'));break;
    case 7:actions.innerHTML=btn('toggle',icon('flip')+(state?'Вернуть афишу':'Перевернуть афишу'));break;
    case 8:actions.innerHTML=btn('spin',icon('spin')+'Крутить винил')+btn('choose','Другой вечер'+icon('upRight'));break;
  }
}
function animate(el, frames, duration, delay=0){
  if(!reduced.matches) return el.animate(frames,{duration,delay,easing:'cubic-bezier(.25,.08,.24,1)',fill:'backwards'});
}
function enter(n,open=false,flipped=false){
  if(n<1||n>8)return;
  step=n; state=flipped;mode='';detail=step===3&&open;
  main.dataset.step=step;
  main.className=state?'on':'';
  main.style.setProperty('--accent',event.color);
  main.dataset.event=choice;
  $('.reader')?.remove();
  art();words();
  if(step>1)warmNext();
  if(detail) selectPoster(choice,true);
  if(n>1||!reduced.matches){
    animate(scene,[{opacity:0},{opacity:1}],410);
    animate(story,[{opacity:0,translate:'0 10rem'},{opacity:1,translate:'0 0'}],375);
  }
  if(window.scrollY)window.scrollTo(0,0);
}
function toggle(to){
  state=to;
  main.classList.toggle('on',state);
  controls();
}
function playPoster(){
  if(reduced.matches)return;
  const item=$('.flyer.current');
  if(!item||item.getAnimations({subtree:true}).some(a=>a.id==='print'))return;
  function move(el, transforms,duration,delay=0){
    const a=el.animate(transforms.map((transform,j)=>({transform,offset:[0,.24,.52,.77,1][j],easing:'cubic-bezier(.33,0,.55,1)'})),{duration,delay});a.id='print';
  }
  if(choice===0)move(item.querySelector('.swirl img'),['none','scale(1.254) rotate(-8.5deg)','scale(1.445) rotate(-15.7deg)','scale(1.17) rotate(-5.65deg)','none'],1620);
  else if(choice===1){
    // Move along the printed lines so the disc stays aligned with the poster.
    const a=item.querySelector('.stripes img').animate([
      {transform:'translateX(0)',easing:'ease-in-out'},
      {transform:'translateX(6%)',offset:.44,easing:'ease-in-out'},
      {transform:'translateX(-1.3%)',offset:.82,easing:'ease-in-out'},
      {transform:'translateX(0)'}
    ],{duration:1440,delay:150});
    a.id='print';
  }else item.querySelectorAll('.word').forEach((w,i)=>move(w,['none','translateX('+(i===1?4:-4.8)+'%)','translateX('+(i===1?-1.6:1.8)+'%)','translateX(-.45%)','none'],1220,i*110));
}
function selectPoster(i,instant=false){
  if(detail&&!instant){if(i===choice)playPoster();return}
  detail=true;choice=i;event=shows[i];
  warmNext();
  main.dataset.event=i;main.style.setProperty('--accent',event.color);
  const selected=$('.f'+i);
  document.querySelectorAll('.flyer').forEach((el,j)=>{
    el.classList.toggle('current',j===i);
    el.inert=j!==i;
    el.style.setProperty('--away',j<i?'-1':'1');
    el.setAttribute('aria-label',shows[j].title+' — повторить анимацию');
  });
  main.classList.add('detail');
  words();
  animate(story,[{opacity:0,translate:'0 16rem'},{opacity:1,translate:'0 0'}],440,instant?0:230);
  if(!instant)playPoster();
}
function gallery(){
  detail=false;
  main.classList.remove('detail');
  document.querySelectorAll('.flyer').forEach((el,i)=>{
    el.inert=false;el.setAttribute('aria-label',shows[i].title+' — открыть афишу');
    el.classList.remove('current');
  });
  words();animate(story,[{opacity:0},{opacity:1}],400,160);
}
function menu(which){
  if(mode===which)return;
  mode=which;
  const old=$('.reader');
  main.classList.toggle('reading',!!mode);
  $('.tray').inert=!!mode;
  if(!mode){
    if(old){old.inert=true;old.classList.add('leaving');setTimeout(()=>old.remove(),350)}
  }else{
    old?.remove();
    scene.insertAdjacentHTML('afterend','<section class="reader"><div class="reader-head"><span>'+ (mode==='late'?'19 блюд со звездой':dot+event.title+'　/　'+event.date)+'</span>Листайте вниз '+icon('down')+'</div><div class="scroll" role="region" aria-label="Страница меню" tabindex="0">'+renderMenu(mode)+'</div></section>');
    animate($('.reader'),[{opacity:0,transform:which==='late'?'translateY(12%) rotate(-4deg)':'translateY(3%)'},{opacity:1,translate:'0 0'}],460);
  }
  controls();
}
function run(cmd){
  if(!cmd)return;
  if(cmd.startsWith('show')) return selectPoster(+cmd.slice(-1));
  switch(cmd){
    case 'next':if(step===3&&!detail)return; if(step===8){choice=0;event=shows[0];} return enter(step%8+1);
    case 'back':if(detail)return gallery();return enter(step-1,step===4,step===8);
    case 'choose':return enter(3);
    case 'replay':return playPoster();
    case 'card':return enter(7,false,true);
    case 'off':case 'on':case 'toggle':return toggle(cmd==='toggle'?!state:cmd==='on');
    case 'bar':case 'kitchen':case 'late':return menu(cmd);
    case 'spread':return menu('');
    case 'all':enter(4);return menu('kitchen');
    case 'spin':{
      const vinyl=$('.record');
      if(!vinyl.getAnimations().length)animate(vinyl,[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],2100);
      break;
    }
  }
}
main.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(gesture?.consumed&&e.detail){gesture=null;return}
  const fromKeyboard=!e.detail;
  const cmd=button.dataset.act;
  run(cmd);
  if(fromKeyboard){
    let to=mode?$('.scroll'):detail?$('.current'):button.isConnected?button:$('.schedule button')||$('#actions button')||nav.querySelector('button');
    to?.focus({preventScroll:true});
  }
});
main.addEventListener('pointerdown',e=>{
  gesture=null;
  if(!e.isPrimary||e.button!==0||![2,5,6].includes(step)||mode||!e.target.closest('.focusable,.excerpt'))return;
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId,step};
  e.target.setPointerCapture(e.pointerId);
});
main.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId||gesture.step!==step)return;
  const d=step===6?e.clientX-gesture.x:e.clientY-gesture.y;
  if(Math.abs(d)<20)return;
  gesture.consumed=true;
  if(step===5){if(d<0)menu('late')}
  else toggle(d>0);
});
main.addEventListener('pointercancel',()=>gesture=null);
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='Escape'){
    if(mode){
      const trigger=mode;
      menu('');
      $('#actions [data-act="'+trigger+'"]')?.focus({preventScroll:true});
    }else if(detail){gallery();$('.schedule [data-act="show'+choice+'"]')?.focus({preventScroll:true})}
    else if(state){toggle(false);$('#actions button')?.focus({preventScroll:true})}
    else location.href='/cases/print/';
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const before=step,wasDetail=detail;
    run(e.key==='ArrowLeft'?'back':'next');
    if(step!==before||wasDetail!==detail){
      e.preventDefault();
      const target=$('.schedule button')||nav.querySelector('[data-act=next]');
      target?.focus({preventScroll:true});
    }
  }
});
// Load in reading order. Do not compete with the first scene or
// download a full menu and a record for visitors who only see the cover.
const warmed=new Map();
function warm(...files){
  for(const file of files){
    if(warmed.has(file))continue;
    const img=new Image();
    img.fetchPriority='low';
    const {src,srcset,sizes}=source(file);
    if(srcset){img.sizes=sizes;img.srcset=srcset}
    img.src=src;
    warmed.set(file,img);
  }
}
function warmNext(){
  if(step===2)warm('base0','base1','base2','art','disc','star0','star1','star2','nola0','nola1','nola2');
  if(step===2||step===3)warm('spread');
  if((step===3&&detail)||step===4)warm(event.slug,'vinyl');
  if(step===5||step===6)warm('card'+choice);
}
enter(1);
document.querySelector('#cover-backup')?.remove();
window.addEventListener('load',warmNext,{once:true});
