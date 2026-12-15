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

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    /* threshold 0: elementos com clip-path (mask-wipe) reportam
       intersectionRatio 0 mesmo na viewport - threshold > 0 nunca dispara */
    threshold: 0,
    rootMargin: '0px 0px -32px 0px'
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

  new IntersectionObserver(([entry]) => {
    header.classList.toggle('scrolled', !entry.isIntersecting);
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

