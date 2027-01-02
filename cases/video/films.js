(() => {
  'use strict';
  const profile=document.querySelector('.profile-trigger');
  const dialog=document.querySelector('.profile-viewer');
  const portrait=dialog.querySelector('img');
  profile.disabled=false;
  profile.addEventListener('click',()=>{
    if (!portrait.src) portrait.src=portrait.dataset.src;
    document.querySelectorAll('.player video').forEach(movie=>movie.pause());
    dialog.showModal();
    document.body.style.overflow='hidden';
  });
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    document.body.style.overflow='';
    profile.focus({preventScroll:true});
  });
  const button=document.querySelector('[data-share]');
  const label=button.querySelector('span'), original=label.textContent;
  let timeout;
  button.hidden=false;
  button.addEventListener('click',async()=>{
    const url=location.href.split(/[?#]/)[0];
    try {
      await navigator.clipboard.writeText(url);
      label.textContent='Ссылка скопирована';
      button.classList.add('copied');
      clearTimeout(timeout);
      timeout=setTimeout(()=>{label.textContent=original;button.classList.remove('copied');},2000);
    } catch {
      window.prompt('Скопируйте ссылку',url);
    }
  });
  const players=[...document.querySelectorAll('.player')];
  players.forEach(frame=>{
    const movie=frame.querySelector('video');
    const open=frame.querySelector('.start');
    const error=frame.querySelector('.retry');
    function native(yes) {
      movie.controls=yes;
      movie.tabIndex=yes?0:-1;
      open.hidden=yes;
    }
    function fail() {
      native(false);
      open.hidden=true;
      error.hidden=false;
    }
    const start=()=>{
      native(true);
      const promise=movie.play();
      if (promise) promise.catch(e=>{if(movie.error)fail();});
    };
    native(false);
    open.addEventListener('click',e=>{
      start();
      if(!e.detail) movie.focus({preventScroll:true});
    });
    movie.addEventListener('play',()=>{
      native(true);
      players.forEach(f=>{if(f!==frame)f.querySelector('video').pause();});
    });
    movie.addEventListener('error',fail);
    error.querySelector('button').addEventListener('click',()=>{
      error.hidden=true;
      movie.load();
      start();
    });
    if(movie.error) fail();
  });
  window.addEventListener('pagehide',()=>players.forEach(f=>f.querySelector('video').pause()));
})();