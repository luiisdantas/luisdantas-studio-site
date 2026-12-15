/* ═══════════════════════════════════════════════════════════════
   luisdantas.studio - Main JS
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initRevealAnimations();
  initHeaderScroll();
  initMobileMenu();
  initSmoothScroll();
  initCursor();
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

/* ── Cursor (ponto) ──────────────────────────────────────────── */
/* Só com mouse/trackpad. Anda 1:1 com o mouse (transform direto, sem
   easing) e só trabalha quando o mouse se move: sem loop contínuo.
   A seta nativa só some quando html.has-cursor entra (1º movimento);
   se o JS falhar, o site continua com a seta normal. */
function initCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"></span><span class="cursor__label">Ver case</span>';
  document.body.appendChild(cursor);

  const CARD = '.case-card, .case-item';
  const LINK = 'a, button, [role="button"], label, summary';
  const NATIVE = 'input, textarea, select, iframe';
  /* fundos terracota e ocre (no hover dos botões também): ponto escuro */
  const DARK = '.btn--primary, .btn--whatsapp, .dark-section .btn--secondary, .header__link--cta, .filter-btn.active, .sobre__placeholder, .case-image__placeholder--accent';

  let x = 0;
  let y = 0;
  let queued = false;
  let current = null;

  const render = () => {
    queued = false;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const update = (target) => {
    if (target === current) return;
    current = target;
    const el = target instanceof Element ? target : null;
    const native = !!(el && el.closest(NATIVE));
    const card = !native && !!(el && el.closest(CARD));
    const link = !native && !card && !!(el && el.closest(LINK));
    /* .dk = seções do case Bernardelli, onde o botão é verde */
    const dark = !!(el && el.closest(DARK) && !el.closest('.dk'));
    cursor.classList.toggle('is-hidden', native);
    cursor.classList.toggle('is-card', card);
    cursor.classList.toggle('is-link', link);
    cursor.classList.toggle('is-dark', dark);
  };

  document.addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!root.classList.contains('has-cursor')) {
      render();
      update(e.target);
      root.classList.add('has-cursor');
      return;
    }
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  }, { passive: true });

  document.addEventListener('mouseover', (e) => update(e.target), { passive: true });

  /* saiu da janela: some até o mouse voltar */
  document.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget) {
      current = null;
      cursor.classList.add('is-hidden');
    }
  }, { passive: true });
}
