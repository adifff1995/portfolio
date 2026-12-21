/* ═══════════════════════════════════════════════
   ANIMATIONS.JS — typed roles, scroll progress,
   active nav, back-to-top, reveal fallback
═══════════════════════════════════════════════ */

const PREFERS_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ────────────────────────────────────────
   1. TYPED TEXT EFFECT
──────────────────────────────────────── */
class TypedText {
  constructor(el, strings, opts = {}) {
    this.el = typeof el === 'string' ? document.querySelector(el) : el;
    if (!this.el) return;
    this.strings   = strings;
    this.speed     = opts.speed     || 80;
    this.deleteSpeed = opts.deleteSpeed || 45;
    this.pauseTime = opts.pauseTime || 1800;
    this.loop      = opts.loop !== false;
    this.si = 0; // string index
    this.ci = 0; // char index
    this.deleting  = false;
    this._timer    = null;
    this.tick();
  }

  tick() {
    const current = this.strings[this.si];
    if (!this.deleting) {
      this.el.textContent = current.slice(0, ++this.ci);
      if (this.ci === current.length) {
        this.deleting = true;
        this._timer = setTimeout(() => this.tick(), this.pauseTime);
        return;
      }
    } else {
      this.el.textContent = current.slice(0, --this.ci);
      if (this.ci === 0) {
        this.deleting = false;
        this.si = (this.si + 1) % this.strings.length;
      }
    }
    this._timer = setTimeout(() => this.tick(), this.deleting ? this.deleteSpeed : this.speed);
  }

  destroy() { clearTimeout(this._timer); }
}


/* ────────────────────────────────────────
   6. SCROLL PROGRESS BAR
──────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const total  = document.documentElement.scrollHeight - window.innerHeight;
    const pct    = total > 0 ? (window.scrollY / total) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ────────────────────────────────────────
   7. ACTIVE NAV HIGHLIGHT
──────────────────────────────────────── */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a[data-section]');
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => {
          l.classList.toggle('nav-active', l.dataset.section === entry.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ────────────────────────────────────────
   8. BACK TO TOP BUTTON
──────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ────────────────────────────────────────
   9. REVEAL ON SCROLL (fallback if AOS absent)
──────────────────────────────────────── */
function initReveal() {
  if (typeof AOS !== 'undefined') return; // AOS handles it
  const els = document.querySelectorAll('[data-aos]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'none';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    obs.observe(el);
  });
}

/* ────────────────────────────────────────
   BOOT — run after Vue mounts
──────────────────────────────────────── */
window.initAnimations = function() {
  initScrollProgress();
  initBackToTop();
  initActiveNav();
  initReveal();

  // Typed roles under the hero title
  const typedEl = document.getElementById('typed-roles');
  if (typedEl) {
    const roles = (window.portfolioRoles && window.portfolioRoles.length) ? window.portfolioRoles : ['Mobile Engineer'];
    if (PREFERS_REDUCED_MOTION) typedEl.textContent = roles[0];
    else new TypedText(typedEl, roles, { speed: 55, deleteSpeed: 30, pauseTime: 2000 });
  }
};
