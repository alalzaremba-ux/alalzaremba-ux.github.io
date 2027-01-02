(() => {
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover:none) and (pointer:coarse)');
  const folder = document.querySelector('[data-project="video"]');
  const cards = Array.from(document.querySelectorAll('[data-tease]'));
  let active, timer;
  function stop(card = active) {
    if (!card || active !== card) return;
    clearTimeout(timer);
    active = undefined;
    const clip = card.querySelector('video');
    clip.pause();
    card.classList.remove('is-live');
    if (clip.readyState) clip.currentTime = 0;
  }
  function show(card,once = false) {
    if (!card || active === card || document.hidden || noMotion.matches || navigator.connection?.saveData) return;
    stop();
    active = card;
    const clip = card.querySelector('video');
    timer = setTimeout(() => {
      if (active !== card) return;
      if (!clip.src) clip.src = clip.dataset.clip;
      clip.loop = !once;
      clip.muted = true;
      clip.play().catch(() => stop(card));
    }, once ? 360 : 130);
  }
  cards.forEach(card => {
    const clip = card.querySelector('video');
    clip.addEventListener('playing', () => {
      if (card === active) card.classList.add('is-live');
      else clip.pause();
    });
    clip.addEventListener('ended', () => stop(card));
    clip.addEventListener('error', () => stop(card));
    if (folder) return;
    card.addEventListener('pointerenter', event => {if (event.pointerType !== 'touch') show(card);});
    card.addEventListener('pointerleave', event => {if (event.pointerType !== 'touch') stop(card);});
    card.addEventListener('focus', () => {if (card.matches(':focus-visible')) show(card,true);});
    card.addEventListener('blur', () => stop(card));
  });
  if (folder) {
    const refresh = () => {
      if (folder.hidden || !folder.offsetWidth) stop();
      else show(cards[0],true);
    };
    new MutationObserver(refresh).observe(folder,{attributeFilter:['hidden']});
    refresh();
  } else if ('IntersectionObserver' in window && touch.matches) {
    // Only one small, silent preview per project. Never preload the masters.
    const seen = new WeakSet();
    const live = new Map();
    const watch = new IntersectionObserver(entries => {
      for (const e of entries) live.set(e.target,e.intersectionRatio);
      if (active && live.get(active)<0.45) stop();
      if (active) return;
      const nearest = cards.filter(c => !seen.has(c) && live.get(c)>=0.66)
        .sort((a,b)=>Math.abs(a.getBoundingClientRect().top + a.offsetHeight/2 - innerHeight/2)-Math.abs(b.getBoundingClientRect().top + b.offsetHeight/2 - innerHeight/2))[0];
      if (nearest) {seen.add(nearest);show(nearest,true);}
    }, {threshold:[0,0.45,0.66,0.9]});
    cards.forEach(c=>watch.observe(c));
  }
  document.addEventListener('visibilitychange', () => {if (document.hidden) stop();});
  window.addEventListener('pagehide', () => stop());
  noMotion.addEventListener('change', () => stop());
  document.addEventListener('keydown', e=>{if (e.key==='Escape') stop();});
})();