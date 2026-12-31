/* Abertura em vídeo dos cases.
   Toca uma vez e para no logo; o botão pausa, retoma e repete.
   Com movimento reduzido (ou se o navegador bloquear o autoplay),
   mostra direto o quadro final. */
(function () {
  const video = document.querySelector('.case-hero__video');
  const btn = document.querySelector('.case-hero__video-btn');
  if (!video || !btn) return;

  const LABELS = {
    playing: 'Pausar animação',
    paused: 'Tocar animação',
    ended: 'Rever animação'
  };

  const sync = () => {
    const state = video.ended ? 'ended' : video.paused ? 'paused' : 'playing';
    btn.dataset.state = state;
    btn.setAttribute('aria-label', LABELS[state]);
  };

  const showFinalFrame = () => {
    video.autoplay = false;
    video.pause();
    video.poster = video.dataset.finalFrame;
    video.load();
    sync();
  };

  ['play', 'pause', 'ended'].forEach((type) => video.addEventListener(type, sync));

  btn.addEventListener('click', () => {
    if (video.paused) video.play().catch(sync);
    else video.pause();
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showFinalFrame();
  } else {
    video.play().catch((error) => {
      if (error.name === 'NotAllowedError') showFinalFrame();
    });
  }

  btn.hidden = false;
  sync();
})();
