(() => {
  const $=s=>document.querySelector(s), viewer=$('#viewer'), image=viewer.querySelector('img'), stage=$('.stage');
  const buttons=Array.from(document.querySelectorAll('[data-open]'));
  const pages=Array.from(document.querySelectorAll('[data-chapter]'));
  const links=Array.from(document.querySelectorAll('.ticks a'));
  let n=0, start=null, origin, pending;
  function progress(){
    pending=false;
    const id=pages.filter(p=>p.getBoundingClientRect().top<innerHeight*.34).pop()?.dataset.chapter;
    links.forEach((a,i)=>{if(i+1===Number(id))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    $('.track').style.setProperty('--progress', Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight))));
  }
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(progress)}},{passive:true});
  addEventListener('resize',progress);addEventListener('pageshow',progress);
  function zoom(full){
    stage.classList.toggle('enlarged',full);
    $('.zoom').textContent=full?'Целиком':'Увеличить';
    $('.zoom').setAttribute('aria-pressed',String(full));stage.scrollTo(0,0);
  }
  function show(idx){
    n=(idx+buttons.length)%buttons.length;zoom(false);
    const label=buttons[n].getAttribute('aria-label').replace('Развернуть · ','');
    const sheet=buttons[n].closest('.sheet'),caption=$('#caption');
    caption.classList.toggle('visually-hidden',sheet.hasAttribute('data-chapter'));
    caption.textContent=image.alt=label;
    $('.folio').textContent=String(n+1).padStart(2,'0')+' / '+buttons.length;
    image.src=sheet.querySelector('.leaf').src;
  }
  function open(i){
    origin=buttons[i];show(i);viewer.showModal();$('[data-close]').focus({preventScroll:true})
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>open(i);

  });
  $('[data-next]').onclick=()=>show(n+1);$('[data-prev]').onclick=()=>show(n-1);
  $('[data-close]').onclick=()=>viewer.close();
  viewer.addEventListener('close',()=>{origin?.focus({preventScroll:true})});
  $('.zoom').onclick=()=>zoom(!stage.classList.contains('enlarged'));
  image.addEventListener('click',e=>{
    const rect=image.getBoundingClientRect(),nw=image.naturalWidth||1600,nh=image.naturalHeight||1443;
    const z=Math.min(rect.width/nw,rect.height/nh);
    const x=(e.clientX-rect.x-rect.width/2)/(nw*z)+.5,y=(e.clientY-rect.y-rect.height/2)/(nh*z)+.5;
    zoom(!stage.classList.contains('enlarged'));
    if(stage.classList.contains('enlarged'))stage.scrollTo(image.width*x-stage.clientWidth/2,image.height*y-stage.clientHeight/2)
  });
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();show(n+(e.key==='ArrowLeft'?-1:1))
    }
  });
  stage.addEventListener('touchstart',e=>{
    start=(!stage.classList.contains('enlarged')&&e.touches.length===1)?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy)){e.preventDefault();show(n+(dx<0?1:-1))}
    start=null;
  },{passive:false});
  const reader=$('.reader'), publication=$('.publication');
  const sheets=Array.from(document.querySelectorAll('.sheet'));
  reader.hidden=false;
  reader.addEventListener('click',()=>{
    const top=$('.locator').getBoundingClientRect().bottom+10;
    const anchor=sheets.find(s=>s.getBoundingClientRect().bottom>top)||sheets.at(-1);
    const before=anchor.getBoundingClientRect().top;
    const reading=publication.classList.toggle('reading');
    reader.setAttribute('aria-pressed',String(reading));
    const now=anchor.getBoundingClientRect();
    const target=Math.max(top-now.height+100,before);
    window.scrollBy({top:now.top-target,behavior:'instant'});
    progress();
  });

  const trigger=$('.profile-trigger'),profile=$('.profile-viewer'),portrait=profile.querySelector('img');
  trigger.disabled=false;trigger.onclick=()=>{portrait.src=portrait.dataset.src;profile.showModal()};
  profile.querySelector('button').onclick=()=>profile.close();
  profile.addEventListener('click',e=>{if(e.target===profile)profile.close()});
})();
