(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const folder = document.querySelector('.open-folder');
  function showTab(index, focus) {
    tabs.forEach((button, j) => {
      const active = j === index;
      button.setAttribute('aria-selected',String(active));
      button.tabIndex = active ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    });
    document.querySelector('.paper-registration span:last-child').textContent = 'РАЗДЕЛ 0'+(index+1);
    if(focus) tabs[index].focus({preventScroll:true});
    if(folder.getBoundingClientRect().top<0) folder.scrollIntoView({block:'start'});
  }
  tabs.forEach((button,j) => {
    button.addEventListener('click', () => showTab(j,false));
    button.addEventListener('keydown', e => {
      const next = {Home:0, End:tabs.length-1, ArrowRight:(j+1)%tabs.length, ArrowLeft:(j+tabs.length-1)%tabs.length}[e.key];
      if(next==null) return;
      e.preventDefault(); showTab(next,true);
    });
  });
  document.querySelectorAll('.overview-materials').forEach(button=>button.addEventListener('click',()=>showTab(1,true)));
  const picker = document.querySelector('.case-picker');
  const toggle = picker.querySelector('button');
  const menu = picker.querySelector('nav');
  function expand(on) {menu.hidden = !on; toggle.setAttribute('aria-expanded', String(on));}
  toggle.addEventListener('click',()=>expand(menu.hidden));
  document.addEventListener('click',e=>{ if(!picker.contains(e.target)) expand(false); });
  picker.addEventListener('focusout',e=>{if(!picker.contains(e.relatedTarget))expand(false)});
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!menu.hidden){expand(false);toggle.focus();} });
  const open = document.querySelector('.profile-trigger');
  const dialog = document.querySelector('.profile-viewer');
  const image = dialog.querySelector('img');
  const close=dialog.querySelector('.profile-viewer-close');
  open.disabled=false;
  open.addEventListener('click',()=>{
    if(!image.hasAttribute('src'))image.src=image.dataset.src;
    
    dialog.showModal();
    document.body.style.overflow='hidden';
    close.focus({preventScroll:true});
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{
    document.body.style.overflow='';
    open.focus({preventScroll:true});
  });
})();
