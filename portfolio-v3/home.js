(() => {
  'use strict';
  const rows = Array.from(document.querySelectorAll('.az-row'));
  const panels = Array.from(document.querySelectorAll('.az-card'));
  const desktop = matchMedia('(min-width:701px)');
  const compact = matchMedia('(min-width:1051px) and (max-height:826px)');
  const main = document.querySelector('.az');
  const map = new Map(rows.map((el,i) => [el.dataset.key, i]));
  let selected = 0, frame = 0, freezePointer = true;
  function loadPanel() {
    if (!desktop.matches) return;
    const panel = panels[selected];
    for (const image of panel.querySelectorAll('[data-src]')) {
      if (image.hasAttribute('src') || (compact.matches && image.hasAttribute('data-extra'))) continue;
      if (image.dataset.set) image.srcset=image.dataset.set;
      image.src=image.dataset.src;
    }
  }
  function select(i) {
    if (i == null || !rows[i]) return;
    selected = i;
    rows.forEach((row,j) => {
      if (i === j) row.setAttribute('aria-current','true');
      else row.removeAttribute('aria-current');
      panels[j].hidden = j !== i;
    });
    loadPanel();
  }
  function viaAddress() {
    const url = new URL(location.href);
    return map.get(url.searchParams.get('folder') || url.hash.replace(/^#(?:folder|preview)-/, ''));
  }
  function restore(back) {
    freezePointer = true;
    const requested = viaAddress();
    let state = back && history.state?.portfolioV3;
    const returning = requested != null && location.hash === '#folder-'+rows[requested].dataset.key;
    if (!state && requested != null && (document.referrer.startsWith(location.origin+'/cases/') || (!document.referrer && returning))) {
      try {
        const prev = JSON.parse(sessionStorage.getItem('az-last-folder'));
        if (prev && prev.key === rows[requested].dataset.key && Number.isFinite(prev.y) && prev.y>=0) state = prev;
      } catch {}
    }
    const saved = state && map.has(state.key);
    const idx = saved ? map.get(state.key) : requested ?? 0;
    select(idx);
    if (!saved && requested == null) {freezePointer=false;return;}
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (saved) window.scrollTo({top:state.y,behavior:'instant'});
      const row=rows[idx], rect=row.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > innerHeight) row.scrollIntoView({block:'nearest',behavior:'instant'});
      row.focus({preventScroll:true});
    });
  }
  function remember(event,i) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const portfolioV3 = {key:rows[i].dataset.key, y:Math.round(scrollY)};
    try { sessionStorage.setItem('az-last-folder',JSON.stringify(portfolioV3)); } catch {}
    const url = new URL(location.href);
    if (viaAddress() != null) {
      url.searchParams.set('folder',portfolioV3.key);
      url.hash = 'folder-'+portfolioV3.key;
    }
    history.replaceState({...history.state,portfolioV3},'',url);
  }
  rows.forEach((row,i) => {
    row.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||!desktop.matches) return;
      if(freezePointer && !(e.movementX||e.movementY)) return;
      freezePointer=false;
      if(selected!==i) select(i);
    });
    row.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='touch' && !freezePointer && desktop.matches) select(i);
    });
    row.addEventListener('focus',()=>select(i));
    row.addEventListener('click',e=>remember(e,i));
    row.addEventListener('keydown',e=>{
      const to={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:rows.length-1}[e.key];
      if (to==null || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      rows[Math.max(0, Math.min(to,rows.length-1))].focus();
    });
    panels[i].querySelector('a').addEventListener('click',e=>remember(e,i));
  });
  // The thumbnail, heading and full project link remain available during a failed request.
  function retryImage(img) {
    if (!img?.isConnected || !navigator.onLine) return;
    const src = img.getAttribute('src'), set = img.getAttribute('srcset');
    if (!src && !set) return;
    if (set) img.removeAttribute('srcset');
    img.removeAttribute('src');
    if (set) img.setAttribute('srcset',set);
    if (src) img.setAttribute('src',src);
  }
  function reportImage(img,failed) {
    if (!img.matches('.az-art img, .az-row img, .profile-viewer img')) return;
    if (failed) img.dataset.error='true';
    else delete img.dataset.error;
    const parent=img.closest('.az-card, .profile-viewer-surface');
    if(!parent) return;
    let msg=parent.querySelector('.az-recovery');
    if(!parent.querySelector('img[data-error]')) {
      if(msg?.contains(document.activeElement)) parent.querySelector('.az-link,.profile-viewer-close')?.focus({preventScroll:true});
      msg?.remove();
      return;
    }
    if(msg)return;
    msg=document.createElement('div');
    msg.className='az-recovery';
    const note=document.createElement('span'),retry=document.createElement('button');
    note.setAttribute('role','status');
    const reason=()=>navigator.onLine?(parent.matches('.az-card')?'Превью не загрузилось':'Фото не загрузилось'):'Нет связи';
    note.textContent=reason();
    retry.type='button';retry.textContent='Повторить';
    retry.addEventListener('click',()=>{
      note.textContent=reason();
      for(const image of parent.querySelectorAll('img[data-error]'))retryImage(image);
    });
    msg.append(note,retry);parent.append(msg);
  }
  document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)reportImage(e.target,true)},true);
  document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement && e.target.dataset.error)reportImage(e.target,false)},true);
  for(const img of document.images)if(img.currentSrc && img.complete && !img.naturalWidth)reportImage(img,true);
  window.addEventListener('online',()=>{
    for(const img of document.querySelectorAll('img[data-error]'))retryImage(img);
  });
  desktop.addEventListener('change',loadPanel);
  compact.addEventListener('change',loadPanel);
  window.addEventListener('hashchange',()=>restore(false));
  window.addEventListener('pageshow',e=>restore(e.persisted || performance.getEntriesByType('navigation')[0]?.type==='back_forward'));
  restore(performance.getEntriesByType('navigation')[0]?.type==='back_forward');
  const open = document.querySelector('.profile-trigger');
  const dialog = document.querySelector('.profile-viewer');
  const image = dialog.querySelector('img');
  const close=dialog.querySelector('.profile-viewer-close');
  open.disabled=false;
  open.addEventListener('click',()=>{
    if(!image.hasAttribute('src'))image.src=image.dataset.src;
    else if(image.dataset.error)retryImage(image);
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
