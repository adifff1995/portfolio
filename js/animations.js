/* ═══════════════════════════════════════════════
   ANIMATIONS.JS — WebGL Particles, Typed Text,
   Magnetic Buttons, 3D Tilt, Counter, Marquee
═══════════════════════════════════════════════ */

/* ────────────────────────────────────────
   0. DEVICE / MOTION PREFERENCES
   Custom cursor + particles only for a real mouse
   and when the visitor has not asked for less motion.
──────────────────────────────────────── */
const PREFERS_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const HAS_FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const FANCY_EFFECTS = HAS_FINE_POINTER && !PREFERS_REDUCED_MOTION;
// The class turns on `cursor: none` + the cursor dot/ring in CSS
if (FANCY_EFFECTS) document.documentElement.classList.add('has-custom-cursor');

/* ────────────────────────────────────────
   1. PARTICLE CANVAS (constellation mesh)
──────────────────────────────────────── */
class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 130 };
    this.count = 55;
    this.accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#b5652a';
    this.resize();
    this.init();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.particles = [];
    for (let i = 0; i < this.count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => { this.resize(); this.init(); });
    window.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', () => {
      this.mouse.x = null; this.mouse.y = null;
    });
  }

  drawParticle(p) {
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    this.ctx.fillStyle = `rgba(181,101,42,${p.opacity})`;
    this.ctx.fill();
  }

  drawConnections() {
    const maxDist = 140;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i], b = this.particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.12;
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(181,101,42,${alpha})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.stroke();
        }
      }
    }
  }

  update() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      // Bounce off edges
      if (p.x < 0 || p.x > this.canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
      // Mouse repulsion
      if (this.mouse.x !== null) {
        const dx = p.x - this.mouse.x, dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.mouse.radius) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p.x += (dx / dist) * force * 1.5;
          p.y += (dy / dist) * force * 1.5;
        }
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawConnections();
    for (const p of this.particles) this.drawParticle(p);
    this.update();
    requestAnimationFrame(() => this.animate());
  }
}

/* ────────────────────────────────────────
   2. TYPED TEXT EFFECT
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
   3. MAGNETIC BUTTON
──────────────────────────────────────── */
function initMagneticButtons(selector = '.btn-glow, .btn-outline') {
  document.querySelectorAll(selector).forEach(btn => {
    let rect, animId;

    btn.addEventListener('mouseenter', () => {
      rect = btn.getBoundingClientRect();
    });

    btn.addEventListener('mousemove', e => {
      if (!rect) return;
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.28;
      const dy = (e.clientY - cy) * 0.28;
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(() => {
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    });

    btn.addEventListener('mouseleave', () => {
      cancelAnimationFrame(animId);
      btn.style.transform = '';
      rect = null;
    });
  });
}

/* ────────────────────────────────────────
   4. 3D TILT CARDS
──────────────────────────────────────── */
function initTiltCards(selector = '.service-card, .work-card, .link-card, .testi-card') {
  document.querySelectorAll(selector).forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const cx = r.width  / 2;
      const cy = r.height / 2;
      const rotX = ((y - cy) / cy) * -6;
      const rotY = ((x - cx) / cx) *  6;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ────────────────────────────────────────
   5. ANIMATED NUMBER COUNTER
──────────────────────────────────────── */
function animateCounter(el, target, duration = 1600, suffix = '') {
  const start = performance.now();
  const isDecimal = String(target).includes('.');
  const num = parseFloat(target);

  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
    const current = eased * num;
    el.textContent = (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(update);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = '1';
        const target  = entry.target.dataset.count;
        const suffix  = entry.target.dataset.suffix || '';
        animateCounter(entry.target, target, 1800, suffix);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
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
   10. SMOOTH CURSOR INTERPOLATION
──────────────────────────────────────── */
function initSmoothCursor() {
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0;   // mouse position
  let rx = 0, ry = 0;   // ring position (lagged)

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  const lerp = (a, b, t) => a + (b - a) * t;

  function animateCursor() {
    rx = lerp(rx, mx, 0.12);
    ry = lerp(ry, my, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}

/* ────────────────────────────────────────
   BOOT — run after Vue mounts
──────────────────────────────────────── */
window.initAnimations = function() {
  initScrollProgress();
  initBackToTop();
  initCounters();
  initActiveNav();
  initReveal();

  if (FANCY_EFFECTS) {
    initSmoothCursor();
    initMagneticButtons();
    initTiltCards();
    new ParticleSystem('particle-canvas');   // particle canvas
  } else {
    const canvas = document.getElementById('particle-canvas');
    if (canvas) canvas.remove();
  }

  // Typed text (hero tagline / roles)
  const typedEl = document.getElementById('typed-roles');
  if (typedEl) {
    const roles = (window.portfolioRoles && window.portfolioRoles.length) ? window.portfolioRoles : [
      'Full-Stack Developer',
      'UI/UX Designer',
      'Creative Technologist',
      'Problem Solver',
      'Open for Freelance',
    ];
    new TypedText(typedEl, roles, { speed: 75, deleteSpeed: 40, pauseTime: 2000 });
  }
};
