/* ═══════════════════════════════════════════════════════════════
   luisdantas.studio - Main JS
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initRevealAnimations();
  initHeaderScroll();
  initMobileMenu();
  initSmoothScroll();
});

/* ── Scroll-triggered reveals ────────────────────────────────── */
function initRevealAnimations() {
  const targets = document.querySelectorAll('.reveal:not(.reveal--load), .mask-wipe, .line-mask-parent');

  if (!targets.length) return;

  /* Manifesto: os 3 cards só entram depois que a frase terminou de aparecer
     (2,2 s depois de ela começar), para dar tempo de ler antes. */
  let cardsReadyAt = 0;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);

      if (el.classList.contains('manifesto__headline')) {
        cardsReadyAt = performance.now() + 2200;
      }

      const wait = el.closest('.manifesto__cards')
        ? Math.max(0, cardsReadyAt - performance.now())
        : 0;

      if (wait > 0) {
        setTimeout(() => el.classList.add('visible'), wait);
      } else {
        el.classList.add('visible');
      }
    });
  }, {
    /* threshold 0 + margem de 10% da altura da tela: o bloco só começa a
       animar depois de subir um pouco na tela, para a entrada ser vista */
    threshold: 0,
    rootMargin: '0px 0px -10% 0px'
  });

  targets.forEach((el) => observer.observe(el));
}

/* ── Header scroll effect ────────────────────────────────────── */
/* Sem listener de scroll: um marcador invisível a 60px do topo avisa
   quando sai da tela. Ler window.scrollY a cada evento forçava o
   navegador a recalcular estilo/layout durante a rolagem. */
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header || !('IntersectionObserver' in window)) return;

  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:60px;left:0;width:1px;height:1px;pointer-events:none;';
  document.body.prepend(sentinel);

  new IntersectionObserver((entries) => {
    /* numa rolagem rápida podem chegar vários registros juntos:
       o estado atual é sempre o último */
    const { isIntersecting } = entries[entries.length - 1];
    header.classList.toggle('scrolled', !isIntersecting);
  }).observe(sentinel);
}

/* ── Mobile menu toggle ──────────────────────────────────────── */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-btn');
  const nav = document.getElementById('nav');
  if (!menuBtn || !nav) return;

  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('open');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  nav.querySelectorAll('.header__link').forEach((link) => {
    link.addEventListener('click', () => {
      menuBtn.classList.remove('open');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ── Smooth scroll ───────────────────────────────────────────── */
function initSmoothScroll() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');

      if (targetId === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior });
        history.replaceState(null, '', window.location.pathname);
        return;
      }

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior });
        setTimeout(() => {
          history.replaceState(null, '', window.location.pathname);
        }, 800);
      }
    });
  });

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior });
        setTimeout(() => {
          history.replaceState(null, '', window.location.pathname);
        }, 800);
      }, 100);
    }
  }
}
