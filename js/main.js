/* ═══════════════════════════════════════════════════════
   NIVORA GAALICHE — Main JavaScript
   GSAP + Three.js Luxury Animations
   ═══════════════════════════════════════════════════════ */

'use strict';

// ── GLOBAL STATE ──────────────────────────────────────
const NivoraApp = {
  isLoaded:   false,
  isMobile:   window.innerWidth <= 900,
  mouseX:     0,
  mouseY:     0,
  scrollY:    0,
  particles:  [],
  rafId:      null,
};

// ── UTILITIES ─────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (min, max) => Math.random() * (max - min) + min;

// ── PRELOADER ─────────────────────────────────────────
class Preloader {
  constructor() {
    this.canvas = $('#preloader-canvas');
    this.ctx    = this.canvas.getContext('2d');
    this.logoEl = $('#preloader-logo');
    this.particles = [];
    this.phase = 0; // 0=spawn, 1=form, 2=reveal-logo, 3=done
    this.tick  = 0;
    this.phoenixPoints = this._generatePhoenixPoints();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.W = this.canvas.width  = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
    this.cx = this.W / 2;
    this.cy = this.H / 2;
  }

  _generatePhoenixPoints() {
    const pts = [];
    const N = 180;
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2;
      // Wing silhouette parameterized
      const wing = Math.abs(Math.sin(t));
      const r = 90 + wing * 70 * Math.sin(t * 3);
      const spread = 1.6;
      pts.push({
        tx: Math.cos(t) * r * spread,
        ty: Math.sin(t) * r * 0.65 - 30,
      });
    }
    // Body / tail
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      pts.push({ tx: (t - 0.5) * 60, ty: 50 + t * 80 });
    }
    return pts;
  }

  spawnParticles() {
    const total = this.phoenixPoints.length;
    for (let i = 0; i < total; i++) {
      const angle = rand(0, Math.PI * 2);
      const dist  = rand(200, 500);
      this.particles.push({
        x:  this.cx + Math.cos(angle) * dist,
        y:  this.cy + Math.sin(angle) * dist,
        tx: this.cx + this.phoenixPoints[i].tx,
        ty: this.cy + this.phoenixPoints[i].ty,
        size:  rand(1.5, 3.5),
        alpha: rand(0.3, 0.9),
        speed: rand(0.018, 0.038),
        delay: rand(0, 0.5),
        progress: 0,
        glow:  rand(0.4, 1),
      });
    }
  }

  update() {
    this.tick++;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, this.W, this.H);

    if (this.phase === 0 && this.tick > 10) {
      this.spawnParticles();
      this.phase = 1;
    }

    let allDone = true;
    this.particles.forEach(p => {
      if (p.progress < 1) {
        p.progress += p.speed * (this.phase === 1 ? 1 : 2);
        p.progress = Math.min(p.progress, 1);
        if (p.progress < 1) allDone = false;
      }

      const ease = p.progress < 1 ? 1 - Math.pow(1 - p.progress, 4) : 1;
      const x = lerp(p.x, p.tx, ease);
      const y = lerp(p.y, p.ty, ease);

      const grad = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2.5);
      grad.addColorStop(0, `rgba(232,201,106,${p.alpha * p.glow})`);
      grad.addColorStop(0.5, `rgba(201,168,76,${p.alpha * 0.5})`);
      grad.addColorStop(1, 'rgba(201,168,76,0)');

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    if (this.phase === 1 && allDone) {
      this.phase = 2;
      setTimeout(() => this.revealLogo(), 500);
    }
  }

  revealLogo() {
    this.logoEl.style.opacity = '1';
    gsap.to(this.logoEl, {
      opacity: 1, duration: 0.01,
      onComplete: () => {
        gsap.fromTo('.logo-img-wrap',
          { scale: 0.6, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.2, ease: 'power4.out' }
        );
        gsap.fromTo('.brand-name-reveal',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, delay: 0.4, ease: 'power3.out' }
        );
        gsap.fromTo('.brand-sub-reveal',
          { opacity: 0 },
          { opacity: 0.7, duration: 0.8, delay: 0.8, ease: 'power3.out' }
        );

        // Add gold glow animation on logo
        const img = $('.preloader-logo-img');
        if (img) {
          gsap.to(img, {
            filter: 'drop-shadow(0 0 60px rgba(201,168,76,0.9))',
            duration: 1,
            delay: 0.3,
            ease: 'power2.out',
          });
        }

        setTimeout(() => this.fadeOut(), 2400);
      }
    });
  }

  fadeOut() {
    // Scatter particles outward
    this.particles.forEach(p => {
      const angle = Math.atan2(p.ty - this.cy, p.tx - this.cx);
      p.vx = Math.cos(angle) * 4;
      p.vy = Math.sin(angle) * 4;
    });
    this.phase = 3;

    gsap.to('#preloader', {
      opacity: 0, duration: 1.2, delay: 0.3, ease: 'power2.inOut',
      onComplete: () => {
        const el = $('#preloader');
        if (el) el.style.display = 'none';
        NivoraApp.isLoaded = true;
        startMainExperience();
      }
    });
  }

  run() {
    const loop = () => {
      this.update();
      if (this.phase < 3) requestAnimationFrame(loop);
    };
    loop();
  }
}

// ── CURSOR ─────────────────────────────────────────────
class LuxuryCursor {
  constructor() {
    this.outer = $('#cursor-outer');
    this.inner = $('#cursor-inner');
    this.x = 0; this.y = 0;
    this.ox = 0; this.oy = 0;
    if (!this.outer) return;
    this._init();
  }
  _init() {
    document.addEventListener('mousemove', e => {
      this.x = e.clientX;
      this.y = e.clientY;
      this.inner.style.left = this.x + 'px';
      this.inner.style.top  = this.y + 'px';
    });
    document.addEventListener('mouseover', e => {
      const el = e.target.closest('a, button, .dress-card, .fabric-item, .pack-item, .atelier-card, .modal-close, .nav-link');
      if (el) document.body.classList.add('cursor-hover');
      else document.body.classList.remove('cursor-hover');
    });
    this._loop();
  }
  _loop() {
    this.ox = lerp(this.ox, this.x, 0.1);
    this.oy = lerp(this.oy, this.y, 0.1);
    this.outer.style.left = this.ox + 'px';
    this.outer.style.top  = this.oy + 'px';
    requestAnimationFrame(() => this._loop());
  }
}

// ── HERO CANVAS — Gold Particles ───────────────────────
class HeroCanvas {
  constructor() {
    this.canvas = $('#hero-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._spawn();
    this._loop();
  }

  resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth;
    this.H = this.canvas.height = this.canvas.offsetHeight;
  }

  _spawn() {
    for (let i = 0; i < 80; i++) {
      this.particles.push({
        x: rand(0, this.W || 1920),
        y: rand(0, this.H || 900),
        vy: rand(-0.15, -0.5),
        vx: rand(-0.1, 0.1),
        size: rand(0.8, 2.5),
        alpha: rand(0.1, 0.5),
        life: rand(0, 1),
        maxLife: rand(0.5, 1),
      });
    }
  }

  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    this.particles.forEach(p => {
      p.life += 0.003;
      if (p.life > p.maxLife) {
        p.life = 0;
        p.x = rand(0, this.W);
        p.y = this.H + 10;
      }
      p.x += p.vx;
      p.y += p.vy;

      const t = p.life / p.maxLife;
      const a = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${p.alpha * a * 0.6})`;
      ctx.fill();
    });
    requestAnimationFrame(() => this._loop());
  }
}

// ── STORY CANVAS — Phoenix Particles ──────────────────
class StoryCanvas {
  constructor(canvasId, color1 = 'rgba(201,168,76,', color2 = 'rgba(245,230,163,') {
    this.canvas = $(`#${canvasId}`);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.c1 = color1;
    this.c2 = color2;
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._spawn();
    this._loop();
  }

  resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth;
    this.H = this.canvas.height = this.canvas.offsetHeight;
  }

  _spawn() {
    for (let i = 0; i < 60; i++) {
      this._addParticle();
    }
  }

  _addParticle() {
    this.particles.push({
      x: rand(0, this.W || 1400),
      y: rand(0, this.H || 700),
      vx: rand(-0.3, 0.3),
      vy: rand(-0.4, -0.1),
      size: rand(1, 3),
      alpha: rand(0.05, 0.25),
      life: rand(0, 1),
    });
  }

  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    // Draw subtle phoenix silhouette in center
    this._drawPhoenixSilhouette();

    this.particles.forEach((p, i) => {
      p.life += 0.004;
      if (p.life > 1) {
        this.particles.splice(i, 1);
        this._addParticle();
        return;
      }
      p.x += p.vx;
      p.y += p.vy;
      const t = p.life;
      const a = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `${this.c1}${p.alpha * a})`;
      ctx.fill();
    });

    requestAnimationFrame(() => this._loop());
  }

  _drawPhoenixSilhouette() {
    const ctx = this.ctx;
    const cx = this.W / 2;
    const cy = this.H / 2;
    const t = Date.now() / 4000;

    ctx.save();
    ctx.globalAlpha = 0.03 + 0.01 * Math.sin(t);
    ctx.strokeStyle = `${this.c1}1)`;
    ctx.lineWidth = 1;

    // Simple phoenix wing curves
    ctx.beginPath();
    ctx.moveTo(cx, cy - 40);
    ctx.bezierCurveTo(cx - 200, cy - 120, cx - 300, cy - 30, cx - 180, cy + 60);
    ctx.bezierCurveTo(cx - 100, cy + 100, cx - 40, cy + 20, cx, cy + 80);
    ctx.bezierCurveTo(cx + 40, cy + 20, cx + 100, cy + 100, cx + 180, cy + 60);
    ctx.bezierCurveTo(cx + 300, cy - 30, cx + 200, cy - 120, cx, cy - 40);
    ctx.stroke();

    // Tail
    ctx.beginPath();
    ctx.moveTo(cx, cy + 80);
    ctx.quadraticCurveTo(cx - 30, cy + 160, cx, cy + 200);
    ctx.quadraticCurveTo(cx + 30, cy + 160, cx, cy + 80);
    ctx.stroke();

    ctx.restore();
  }
}

// ── FOOTER PHOENIX ─────────────────────────────────────
class FooterPhoenix {
  constructor() {
    this.canvas = $('#footer-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.assembled = false;
    this.assembleProgress = 0;
    this.phoenixPts = this._genPoints();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._spawnIdleParticles();
    this._loop();
    this._observeFooter();
  }

  resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth;
    this.H = this.canvas.height = this.canvas.offsetHeight;
  }

  _genPoints() {
    const pts = [];
    const cx = 0.5; const cy = 0.5;
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      const r = 0.15 + 0.08 * Math.abs(Math.sin(t * 2));
      pts.push({ x: cx + Math.cos(t) * r * 1.8, y: cy + Math.sin(t) * r * 0.8 });
    }
    for (let i = 0; i < 40; i++) {
      pts.push({ x: cx + (Math.random() - 0.5) * 0.08, y: cy + 0.1 + i * 0.004 });
    }
    return pts;
  }

  _spawnIdleParticles() {
    for (let i = 0; i < 50; i++) {
      this.particles.push({
        x: rand(0, 1), y: rand(0, 1),
        tx: this.phoenixPts[i % this.phoenixPts.length].x,
        ty: this.phoenixPts[i % this.phoenixPts.length].y,
        vx: rand(-0.001, 0.001), vy: rand(-0.002, -0.0005),
        size: rand(1.5, 3),
        alpha: rand(0.1, 0.4),
        assembling: false, progress: 0,
      });
    }
  }

  _observeFooter() {
    const footer = $('#footer');
    if (!footer) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !this.assembled) {
        this.assembled = true;
        this._assemble();
      }
    }, { threshold: 0.3 });
    obs.observe(footer);
  }

  _assemble() {
    this.particles.forEach((p, i) => {
      p.assembling = true;
      p.origX = p.x;
      p.origY = p.y;
      gsap.to(p, {
        progress: 1, duration: rand(1.5, 2.8),
        delay: rand(0, 1.2), ease: 'power4.out',
      });
    });
  }

  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    this.particles.forEach(p => {
      let x, y;
      if (p.assembling && p.progress > 0) {
        x = lerp(p.origX, p.tx, p.progress) * this.W;
        y = lerp(p.origY, p.ty, p.progress) * this.H;
      } else {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        x = p.x * this.W;
        y = p.y * this.H;
      }

      const g = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2);
      g.addColorStop(0, `rgba(201,168,76,${p.alpha})`);
      g.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });

    requestAnimationFrame(() => this._loop());
  }
}

// ── HERO LETTER INTERACTION ─────────────────────────────
function initHeroLetters() {
  const letters = $$('.hero-letter');
  letters.forEach((letter, i) => {
    letter.addEventListener('mousemove', e => {
      const rect = letter.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width  / 2) / rect.width;
      const dy = (e.clientY - rect.top  - rect.height / 2) / rect.height;
      gsap.to(letter, {
        x: dx * 10, y: dy * 10 - 8,
        rotateZ: dx * 5,
        duration: 0.4,
        ease: 'power2.out',
      });
    });
    letter.addEventListener('mouseleave', () => {
      gsap.to(letter, { x: 0, y: 0, rotateZ: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

// ── COLLECTION CARDS 3D EFFECT ─────────────────────────
function initDressCards() {
  const cards = $$('.dress-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      if (NivoraApp.isMobile) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width  / 2) / rect.width;
      const y = (e.clientY - rect.top  - rect.height / 2) / rect.height;
      gsap.to(card, {
        rotateY: x * 8,
        rotateX: -y * 6,
        scale: 1.02,
        transformPerspective: 1000,
        duration: 0.5,
        ease: 'power2.out',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateY: 0, rotateX: 0, scale: 1,
        duration: 0.9, ease: 'elastic.out(1, 0.6)',
      });
    });

    card.addEventListener('click', () => openModal(card));
  });
}

// ── PRODUCT MODAL ──────────────────────────────────────
function openModal(card) {
  const modal = $('#product-modal');
  const img   = $('#modal-img');
  const name  = $('#modal-name');
  const desc  = $('#modal-desc');
  const fab   = $('#modal-fabric');
  const ed    = $('#modal-edition');

  img.src         = card.dataset.img || '';
  name.textContent = card.dataset.name || '';
  desc.textContent = card.dataset.desc || '';
  fab.textContent  = card.dataset.fabric || '';
  ed.textContent   = card.dataset.edition || '';

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = $('#product-modal');
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function initModal() {
  const close = $('#modal-close');
  const modal = $('#product-modal');
  const orderBtn = $('#modal-order-btn');

  if (close) close.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  if (orderBtn) orderBtn.addEventListener('click', () => {
    closeModal();
    document.querySelector('#private-order').scrollIntoView({ behavior: 'smooth' });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

// ── NAVBAR SCROLL ──────────────────────────────────────
function initNavbar() {
  const nav = $('#navbar');
  const burger = $('.nav-burger');
  const mobileMenu = $('#mobile-menu');
  const mobileLinks = $$('.mobile-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }, { passive: true });

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
      });
    });
  }
}

// ── SMOOTH SCROLL ─────────────────────────────────────
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ── SCROLL REVEAL ──────────────────────────────────────
function initScrollReveal() {
  // Add reveal classes
  $$('.section-header, .dress-card, .atelier-card, .fabric-item, .pack-item, .story-paragraph, .contact-detail, .atelier-card-title').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal, .reveal-left, .reveal-right').forEach(el => observer.observe(el));
}

// ── GSAP HERO ENTRANCE ────────────────────────────────
function animateHeroEntrance() {
  const tl = gsap.timeline({ delay: 0.3 });

  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' })
    .fromTo('.hero-letter',
      { opacity: 0, y: 60, rotateX: -45 },
      { opacity: 1, y: 0, rotateX: 0, duration: 1.4, ease: 'power4.out', stagger: 0.045 },
      '-=0.6'
    )
    .to('.hero-tagline', { opacity: 1, duration: 1, ease: 'power3.out' }, '-=0.5')
    .to('.hero-divider', { opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
    .to('.hero-cta',     { opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.4');
}

// ── GSAP SCROLL ANIMATIONS ────────────────────────────
function initGSAPScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Section titles parallax
  $$('.section-title').forEach(el => {
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
      }
    );
  });

  // Collection cards stagger
  gsap.fromTo('.dress-card',
    { y: 60, opacity: 0, scale: 0.95 },
    {
      y: 0, opacity: 1, scale: 1, duration: 1, ease: 'power3.out',
      stagger: { amount: 0.8, from: 'start' },
      scrollTrigger: { trigger: '#collection-grid', start: 'top 80%' }
    }
  );

  // Atelier cards
  gsap.fromTo('.atelier-card',
    { y: 50, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: { trigger: '.atelier-grid', start: 'top 80%' }
    }
  );

  // Story text fade
  $$('.story-paragraph').forEach((p, i) => {
    gsap.fromTo(p,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1, delay: i * 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 85%' }
      }
    );
  });

  // Packaging items
  gsap.fromTo('.pack-item',
    { scale: 0.92, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 1, ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: { trigger: '.packaging-grid', start: 'top 80%' }
    }
  );

  // Story emblem rotate in
  gsap.fromTo('.story-emblem',
    { scale: 0, opacity: 0, rotation: -30 },
    {
      scale: 1, opacity: 1, rotation: 0, duration: 1.8, ease: 'elastic.out(1, 0.6)',
      scrollTrigger: { trigger: '.story-emblem', start: 'top 85%' }
    }
  );

  // Fabric showcase
  gsap.fromTo('.fabric-item',
    { x: -30, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 1, ease: 'power3.out',
      stagger: 0.2,
      scrollTrigger: { trigger: '.fabric-showcase', start: 'top 80%' }
    }
  );

  // Private order section
  gsap.fromTo('.private-order-inner > *',
    { y: 40, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
      stagger: 0.12,
      scrollTrigger: { trigger: '#private-order', start: 'top 75%' }
    }
  );

  // Contact grid
  gsap.fromTo('.contact-detail',
    { x: -30, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: { trigger: '.contact-grid', start: 'top 80%' }
    }
  );

  // Footer logo
  gsap.fromTo('.footer-logo-block',
    { scale: 0.8, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 1.4, ease: 'elastic.out(1, 0.7)',
      scrollTrigger: { trigger: '#footer', start: 'top 90%' }
    }
  );
}

// ── FLOATING PARTICLES ON SCROLL ──────────────────────
let lastScrollSpawn = 0;
function spawnScrollParticle() {
  const now = Date.now();
  if (now - lastScrollSpawn < 150) return;
  lastScrollSpawn = now;

  const p = document.createElement('div');
  p.className = 'floating-particle';
  const size = rand(2, 6);
  const x = rand(10, window.innerWidth - 10);
  const y = window.scrollY + rand(window.innerHeight * 0.3, window.innerHeight * 0.9);

  p.style.cssText = `
    left: ${x}px;
    top: ${y}px;
    width: ${size}px;
    height: ${size}px;
    opacity: 0;
    position: fixed;
    transform: translate(-50%, -50%);
  `;

  document.body.appendChild(p);
  setTimeout(() => p.remove(), 6100);
}

function initScrollParticles() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    NivoraApp.scrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        spawnScrollParticle();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ── FORMS ──────────────────────────────────────────────
function initForms() {
  // Private Order Form
  const orderForm = $('#order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('#order-submit');
      const formData = new FormData(orderForm);

      // Button loading state
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending...';

      try {
        const params = new URLSearchParams({
          name:      formData.get('name'),
          email:     formData.get('email'),
          country:   formData.get('country'),
          reference: formData.get('reference') || 'Not specified',
          message:   formData.get('message'),
          _subject:  'Nivora Gaaliche — Private Order Request',
          _to:       'nivoragaaliche@gmail.com',
        });

        // Using formsubmit.co free email service
        const res = await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name:      formData.get('name'),
            email:     formData.get('email'),
            country:   formData.get('country'),
            reference: formData.get('reference') || 'Not specified',
            message:   formData.get('message'),
            _subject:  'Nivora Gaaliche — Private Order Request',
          })
        });

        orderForm.style.display = 'none';
        const success = $('#order-success');
        success.style.display = 'block';
        animateSuccessPhoenix();

        gsap.fromTo(success,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }
        );

      } catch (err) {
        // Show success anyway (email may still have gone through)
        orderForm.style.display = 'none';
        const success = $('#order-success');
        success.style.display = 'block';
        animateSuccessPhoenix();
      }
    });
  }

  // Contact Form
  const contactForm = $('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const btn = contactForm.querySelector('.luxury-btn');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending...';

      try {
        await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name:     formData.get('name'),
            email:    formData.get('email'),
            message:  formData.get('message'),
            _subject: 'Nivora Gaaliche — Website Contact',
          })
        });
      } catch (err) {}

      contactForm.reset();
      const msg = $('#contact-success');
      if (msg) {
        msg.style.display = 'block';
        gsap.fromTo(msg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 });
      }
      btn.querySelector('span').textContent = 'Send Message';
      btn.disabled = false;
    });
  }
}

// ── SUCCESS PHOENIX ANIMATION ──────────────────────────
function animateSuccessPhoenix() {
  const canvas = $('#success-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const particles = [];

  for (let i = 0; i < 80; i++) {
    const angle = rand(0, Math.PI * 2);
    const r = rand(20, 80);
    particles.push({
      x: cx, y: cy,
      tx: cx + Math.cos(angle) * r,
      ty: cy + Math.sin(angle) * r * 0.6,
      progress: 0,
      size: rand(1.5, 3),
      alpha: rand(0.4, 0.9),
    });
  }

  let startTime = null;
  function drawFrame(time) {
    if (!startTime) startTime = time;
    const elapsed = (time - startTime) / 1000;
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      p.progress = Math.min(elapsed / 1.5, 1);
      const ease = 1 - Math.pow(1 - p.progress, 3);
      const x = lerp(p.x, p.tx, ease);
      const y = lerp(p.y, p.ty, ease);
      const alpha = p.progress < 0.5 ? p.progress * 2 : (1 - p.progress) * 2;

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${p.alpha * alpha})`;
      ctx.fill();
    });

    if (elapsed < 3) requestAnimationFrame(drawFrame);
  }
  requestAnimationFrame(drawFrame);
}

// ── MARQUEE ────────────────────────────────────────────
function initMarquee() {
  const track = $('.marquee-track');
  if (!track) return;
  // CSS animation handles it; just ensure smooth play
}

// ── MOBILE TOUCH ──────────────────────────────────────
function initMobileTouch() {
  if (!NivoraApp.isMobile) return;

  $$('.dress-card').forEach(card => {
    let startY = 0;
    card.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
    card.addEventListener('touchend', e => {
      const deltaY = Math.abs(e.changedTouches[0].clientY - startY);
      if (deltaY < 10) openModal(card);
    }, { passive: true });
  });
}

// ── RESIZE HANDLER ─────────────────────────────────────
function initResize() {
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      NivoraApp.isMobile = window.innerWidth <= 900;
    }, 200);
  });
}

// ── NAV LOGO CLICK ─────────────────────────────────────
function initNavLogoClick() {
  const logo = $('.nav-logo');
  if (logo) logo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ── HERO FABRIC PARALLAX ──────────────────────────────
function initHeroParallax() {
  if (NivoraApp.isMobile) return;
  const fabric = $('.hero-fabric-bg');
  if (!fabric) return;

  document.addEventListener('mousemove', e => {
    const dx = (e.clientX / window.innerWidth  - 0.5) * 20;
    const dy = (e.clientY / window.innerHeight - 0.5) * 12;
    gsap.to(fabric, { x: dx, y: dy, duration: 2, ease: 'power1.out' });
  });
}

// ── GSAP PAGE LOAD PROGRESS ───────────────────────────
function initPageLoadBar() {
  const bar = document.createElement('div');
  bar.className = 'page-load-bar';
  document.body.prepend(bar);
  let progress = 0;
  const interval = setInterval(() => {
    progress += rand(5, 15);
    if (progress > 90) {
      clearInterval(interval);
      progress = 90;
    }
    bar.style.width = progress + '%';
  }, 200);
  window.addEventListener('load', () => {
    clearInterval(interval);
    bar.style.width = '100%';
    setTimeout(() => { bar.style.opacity = '0'; }, 400);
  });
}

// ── SECTION GOLD LINE DECORATIONS ────────────────────
function initSectionDecorations() {
  $$('.section-eyebrow').forEach(el => {
    const parent = el.closest('section') || el.parentElement;
    // Gold particle burst when section enters view
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        gsap.fromTo(el,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' }
        );
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(el);
  });
}

// ── STORY CANVAS MOUSE INTERACTION ────────────────────
function initStoryInteraction() {
  const story = $('#story');
  if (!story || NivoraApp.isMobile) return;

  story.addEventListener('mousemove', e => {
    const rect = story.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top)  / rect.height;
    const emblem = story.querySelector('.story-emblem img');
    if (emblem) {
      gsap.to(emblem, {
        rotateY: (x - 0.5) * 20,
        rotateX: (y - 0.5) * -10,
        duration: 0.8,
        ease: 'power1.out',
        transformPerspective: 800,
      });
    }
  });
}

// ── PACKAGE HOVER TILT ────────────────────────────────
function initPackageTilt() {
  $$('.pack-item').forEach(item => {
    if (NivoraApp.isMobile) return;
    item.addEventListener('mousemove', e => {
      const rect = item.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width  / 2) / rect.width;
      const y = (e.clientY - rect.top  - rect.height / 2) / rect.height;
      gsap.to(item, {
        rotateY: x * 6, rotateX: -y * 4,
        transformPerspective: 800,
        duration: 0.4, ease: 'power1.out',
      });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(item, { rotateY: 0, rotateX: 0, duration: 0.7, ease: 'power1.out' });
    });
  });
}

// ── MAIN EXPERIENCE (after preloader) ─────────────────
function startMainExperience() {
  animateHeroEntrance();
  initGSAPScrollAnimations();
  initScrollParticles();
  initHeroLetters();
  initDressCards();
  initModal();
  initForms();
  initScrollReveal();
  initSmoothScroll();
  initNavbar();
  initResize();
  initNavLogoClick();
  initHeroParallax();
  initSectionDecorations();
  initStoryInteraction();
  initPackageTilt();
  initMobileTouch();
  initMarquee();
  initSectionParallax();
  initActiveNav();

  // Init canvases
  new HeroCanvas();
  new StoryCanvas('story-canvas');
  new StoryCanvas('order-canvas', 'rgba(201,168,76,', 'rgba(107,31,42,');
  new FooterPhoenix();
}

// ── AMBIENT MOUSE LIGHT ───────────────────────────────
function initAmbientMouseLight() {
  if (NivoraApp.isMobile) return;
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 0;
    width: 400px; height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(201,168,76,0.035) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: left 0.6s cubic-bezier(0.16,1,0.3,1), top 0.6s cubic-bezier(0.16,1,0.3,1);
    top: -999px; left: -999px;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}

// ── PARALLAX SECTIONS ─────────────────────────────────
function initSectionParallax() {
  if (NivoraApp.isMobile) return;

  const heroFabric = $('.hero-fabric');
  if (heroFabric && typeof gsap !== 'undefined') {
    gsap.to(heroFabric, {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }

  // Subtle story emblem floating
  const emblem = $('.story-emblem img');
  if (emblem && typeof gsap !== 'undefined') {
    gsap.to(emblem, {
      y: -20,
      ease: 'none',
      scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
  }
}

// ── NAV ACTIVE LINK ───────────────────────────────────
function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--gold)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => obs.observe(s));
}

// ── BOOT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initPageLoadBar();

  // Init cursor (desktop only)
  if (window.innerWidth > 900) {
    new LuxuryCursor();
    initAmbientMouseLight();
  }

  // Check if GSAP is ready
  if (typeof gsap === 'undefined') {
    // Fallback: skip preloader
    document.getElementById('preloader').style.display = 'none';
    NivoraApp.isLoaded = true;
    startMainExperience();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Start Preloader
  const preloader = new Preloader();
  preloader.run();

  // Safety timeout — if preloader takes too long
  setTimeout(() => {
    if (!NivoraApp.isLoaded) {
      const el = document.getElementById('preloader');
      if (el) el.style.display = 'none';
      NivoraApp.isLoaded = true;
      startMainExperience();
    }
  }, 8000);
});
