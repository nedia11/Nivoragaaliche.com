/* ══════════════════════════════════════════════════════
   NIVORA GAALICHE — Main JavaScript
   Three.js Serpent 3D Rotation + GSAP Luxury Animations
══════════════════════════════════════════════════════ */
'use strict';

/* ── UTILITIES ──────────────────────────────────────── */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

const state = {
  isLoaded: false,
  isMobile: window.innerWidth <= 900,
  mouseX: 0, mouseY: 0,
  curX: 0, curY: 0,
};

/* ══════════════════════════════════════════════════════
   PRELOADER  — particles → phoenix silhouette → logo
══════════════════════════════════════════════════════ */
class Preloader {
  constructor() {
    this.canvas = $('#pre-canvas');
    this.ctx    = this.canvas.getContext('2d');
    this.logoEl = $('#pre-logo');
    this.pts    = [];
    this.phase  = 0;
    this.tick   = 0;
    this.phoenixPts = this._buildPhoenix();
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    this.W = this.canvas.width  = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
    this.cx = this.W / 2;
    this.cy = this.H / 2;
  }

  _buildPhoenix() {
    const pts = [], cx = 0, cy = 0;
    // Wings
    for (let i = 0; i < 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      const r = 100 + Math.abs(Math.sin(t * 2)) * 60 + Math.cos(t * 4) * 20;
      pts.push({ tx: Math.cos(t) * r * 1.7, ty: Math.sin(t) * r * .65 - 28 });
    }
    // Tail
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      pts.push({ tx: (t - .5) * 56, ty: 55 + t * 90 });
    }
    return pts;
  }

  _spawnParticles() {
    this.pts = this.phoenixPts.map(p => {
      const a = rand(0, Math.PI * 2), d = rand(180, 520);
      return {
        x: this.cx + Math.cos(a) * d,
        y: this.cy + Math.sin(a) * d,
        tx: this.cx + p.tx,
        ty: this.cy + p.ty,
        prog: 0,
        spd: rand(.016, .034),
        size: rand(1.4, 3.2),
        alpha: rand(.35, .85),
      };
    });
  }

  _update() {
    this.tick++;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, this.W, this.H);

    if (this.phase === 0 && this.tick > 8) {
      this._spawnParticles();
      this.phase = 1;
    }

    let done = true;
    this.pts.forEach(p => {
      if (p.prog < 1) { p.prog = Math.min(p.prog + p.spd, 1); done = false; }
      const e = 1 - Math.pow(1 - p.prog, 4);
      const x = lerp(p.x, p.tx, e);
      const y = lerp(p.y, p.ty, e);

      const g = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2.5);
      g.addColorStop(0, `rgba(226,196,106,${p.alpha})`);
      g.addColorStop(.6, `rgba(201,168,76,${p.alpha * .45})`);
      g.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });

    if (this.phase === 1 && done) { this.phase = 2; setTimeout(() => this._revealLogo(), 400); }
  }

  _revealLogo() {
    this.logoEl.style.opacity = '1';
    const img = $('#pre-logo-img');
    gsap.fromTo(img,
      { scale: .55, opacity: 0, filter: 'drop-shadow(0 0 0px rgba(201,168,76,0))' },
      { scale: 1, opacity: 1,
        filter: 'drop-shadow(0 0 50px rgba(201,168,76,.85))',
        duration: 1.4, ease: 'power4.out' }
    );
    gsap.fromTo('#pre-brand',
      { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, delay: .4, ease: 'power3.out' }
    );
    gsap.fromTo('#pre-sub',
      { opacity: 0 }, { opacity: .6, duration: .8, delay: .8, ease: 'power3.out' }
    );
    setTimeout(() => this._fadeOut(), 2600);
  }

  _fadeOut() {
    gsap.to('#preloader', {
      opacity: 0, duration: 1.2, delay: .1, ease: 'power2.inOut',
      onComplete: () => {
        const el = $('#preloader');
        if (el) el.style.display = 'none';
        state.isLoaded = true;
        startApp();
      }
    });
  }

  run() {
    const loop = () => {
      this._update();
      if (this.phase < 3) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // Safety timeout
    setTimeout(() => {
      if (!state.isLoaded) {
        const el = $('#preloader');
        if (el) el.style.display = 'none';
        state.isLoaded = true;
        startApp();
      }
    }, 9000);
  }
}

/* ══════════════════════════════════════════════════════
   CUSTOM CURSOR
══════════════════════════════════════════════════════ */
function initCursor() {
  if (state.isMobile) return;
  const ring = $('#cursor-ring');
  const dot  = $('#cursor-dot');
  if (!ring) return;

  document.addEventListener('mousemove', e => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
    dot.style.left = e.clientX + 'px';
    dot.style.top  = e.clientY + 'px';
  });

  document.addEventListener('mouseover', e => {
    const el = e.target.closest('a,button,.dress-card,.feat-img,.fabric-tile,.pack-card,.story-emblem,.soc-btn');
    document.body.classList.toggle('c-hover', !!el);
  });

  function loop() {
    state.curX = lerp(state.curX, state.mouseX, .11);
    state.curY = lerp(state.curY, state.mouseY, .11);
    ring.style.left = state.curX + 'px';
    ring.style.top  = state.curY + 'px';
    requestAnimationFrame(loop);
  }
  loop();
}

/* ══════════════════════════════════════════════════════
   HERO PARTICLE CANVAS
══════════════════════════════════════════════════════ */
class ParticleCanvas {
  constructor(id, count = 70, color = 'rgba(201,168,76,') {
    this.canvas = $(`#${id}`);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.color = color;
    this.pts = [];
    this._resize();
    window.addEventListener('resize', () => this._resize());
    for (let i = 0; i < count; i++) this._add();
    this._loop();
  }
  _resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.H = this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
  }
  _add() {
    this.pts.push({
      x: rand(0, this.W), y: rand(0, this.H),
      vx: rand(-.12, .12), vy: rand(-.4, -.08),
      size: rand(.8, 2.6), alpha: rand(.08, .4),
      life: rand(0, 1), maxLife: rand(.5, 1),
    });
  }
  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    this.pts.forEach((p, i) => {
      p.life += .003;
      if (p.life > p.maxLife) {
        this.pts.splice(i, 1); this._add(); return;
      }
      p.x += p.vx; p.y += p.vy;
      const t = p.life / p.maxLife;
      const a = t < .15 ? t/.15 : t > .75 ? (1-t)/.25 : 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `${this.color}${p.alpha * a})`;
      ctx.fill();
    });
    requestAnimationFrame(() => this._loop());
  }
}

/* ══════════════════════════════════════════════════════
   FOOTER PHOENIX — particles assemble on scroll
══════════════════════════════════════════════════════ */
class FooterPhoenix {
  constructor() {
    this.canvas = $('#footer-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.assembled = false;
    this.pts = this._buildPts();
    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._loop();
    this._observe();
  }
  _resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.H = this.canvas.height = 280;
  }
  _buildPts() {
    const pts = [];
    for (let i = 0; i < 140; i++) {
      const t = (i / 140) * Math.PI * 2;
      const r = .13 + .07 * Math.abs(Math.sin(t * 2));
      pts.push({
        x: rand(0,1), y: rand(0,1),
        tx: .5 + Math.cos(t) * r * 1.9,
        ty: .5 + Math.sin(t) * r * .7,
        prog: 0, spd: rand(.008, .022),
        size: rand(1.5, 3), alpha: rand(.1, .4),
      });
    }
    return pts;
  }
  _observe() {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !this.assembled) {
        this.assembled = true;
        this.pts.forEach(p => {
          p.ox = p.x; p.oy = p.y;
          gsap.to(p, { prog: 1, duration: rand(1.4, 2.6), delay: rand(0,1.1), ease: 'power4.out' });
        });
      }
    }, { threshold: .2 });
    const f = $('#footer'); if (f) obs.observe(f);
  }
  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    this.pts.forEach(p => {
      let x, y;
      if (this.assembled && p.prog > 0) {
        x = lerp(p.ox, p.tx, p.prog) * this.W;
        y = lerp(p.oy, p.ty, p.prog) * this.H;
      } else {
        p.x = (p.x + .0003 + 1) % 1;
        p.y = (p.y - .001 + 1) % 1;
        x = p.x * this.W; y = p.y * this.H;
      }
      const g = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2);
      g.addColorStop(0, `rgba(201,168,76,${p.alpha})`);
      g.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
    });
    requestAnimationFrame(() => this._loop());
  }
}

/* ══════════════════════════════════════════════════════
   THREE.JS DRESS VIEWER
   Serpent / fluid 3D rotation — smooth hypnotic motion
══════════════════════════════════════════════════════ */
class DressViewer {
  constructor() {
    this.overlay  = $('#viewer-overlay');
    this.canvas   = $('#viewer-canvas');
    this.nameEl   = $('#viewer-name');
    this.orderBtn = $('#viewer-order-btn');
    this.active   = false;
    this.imgSrc   = '';
    this.renderer = null;
    this.scene    = null;
    this.camera   = null;
    this.plane    = null;
    this.animId   = null;

    // Drag state
    this.drag = { active: false, lastX: 0, lastY: 0 };
    this.rot  = { x: 0, y: 0 };
    this.vel  = { x: 0, y: 0 };
    // Serpent / breathing motion
    this.serpentTime = 0;
    // Zoom
    this.targetZ  = 0;
    this.currentZ = 0;

    this._initThree();
    this._bindEvents();
  }

  _initThree() {
    if (typeof THREE === 'undefined') return;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true, antialias: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene  = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.z = 2.2;

    // Lighting — warm cinematic
    const ambient = new THREE.AmbientLight(0xfff5e0, 0.6);
    this.scene.add(ambient);

    const spot1 = new THREE.DirectionalLight(0xffeab0, 1.4);
    spot1.position.set(2, 3, 2);
    this.scene.add(spot1);

    const spot2 = new THREE.DirectionalLight(0xc9a84c, 0.5);
    spot2.position.set(-2, -1, 1);
    this.scene.add(spot2);

    // Gold rim light
    const rim = new THREE.PointLight(0xc9a84c, 1.2, 8);
    rim.position.set(0, 0, -2);
    this.scene.add(rim);
    this.rimLight = rim;

    // Plane will be created when image loads
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    if (!this.renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }

  _loadDress(imgSrc, name) {
    if (!this.renderer) {
      this._fallback(imgSrc, name); return;
    }
    this.imgSrc = imgSrc;
    this.nameEl.textContent = name;

    // Remove old plane
    if (this.plane) { this.scene.remove(this.plane); this.plane.geometry.dispose(); }

    const loader = new THREE.TextureLoader();
    loader.crossOrigin = 'anonymous';
    loader.load(imgSrc, tex => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;

      // Aspect-correct plane
      const aspect = tex.image.width / tex.image.height;
      const h = 2.2, w = h * aspect;

      const geo = new THREE.PlaneGeometry(w, h, 32, 32);

      // Custom shader for fabric sheen
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        side: THREE.DoubleSide,
        roughness: 0.55,
        metalness: 0.12,
        envMapIntensity: 1.0,
      });

      this.plane = new THREE.Mesh(geo, mat);
      this.scene.add(this.plane);

      // Reset rotation
      this.rot = { x: 0, y: 0 };
      this.vel = { x: 0, y: 0 };
      this.serpentTime = 0;
      this.targetZ = 0; this.currentZ = 0;

    }, undefined, () => this._fallback(imgSrc, name));
  }

  _fallback(imgSrc, name) {
    // If Three.js fails, show a beautiful CSS overlay
    console.warn('Three.js not available — using CSS fallback');
    this.canvas.style.display = 'none';
    const fb = document.createElement('div');
    fb.style.cssText = `
      position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
    `;
    const img = document.createElement('img');
    img.src = imgSrc; img.alt = name;
    img.style.cssText = `
      max-height:80vh; max-width:80vw; object-fit:contain;
      animation: cssRotate3d 8s ease-in-out infinite;
      filter: drop-shadow(0 0 30px rgba(201,168,76,.25));
    `;
    if (!document.getElementById('css3d-style')) {
      const st = document.createElement('style');
      st.id = 'css3d-style';
      st.textContent = `
        @keyframes cssRotate3d {
          0%   { transform: perspective(1200px) rotateY(0deg)   rotateX(0deg); }
          12%  { transform: perspective(1200px) rotateY(15deg)  rotateX(3deg); }
          25%  { transform: perspective(1200px) rotateY(20deg)  rotateX(-3deg); }
          37%  { transform: perspective(1200px) rotateY(10deg)  rotateX(4deg); }
          50%  { transform: perspective(1200px) rotateY(-10deg) rotateX(2deg); }
          62%  { transform: perspective(1200px) rotateY(-20deg) rotateX(-3deg); }
          75%  { transform: perspective(1200px) rotateY(-15deg) rotateX(3deg); }
          87%  { transform: perspective(1200px) rotateY(-5deg)  rotateX(-2deg); }
          100% { transform: perspective(1200px) rotateY(0deg)   rotateX(0deg); }
        }
      `;
      document.head.appendChild(st);
    }
    fb.appendChild(img);
    this.overlay.querySelector('#viewer-canvas').parentNode.appendChild(fb);
    this._fbEl = fb;
  }

  _bindEvents() {
    const ov = this.overlay;

    // Close
    $('#viewer-close').addEventListener('click', () => this.close());
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && this.active) this.close(); });

    // Drag rotate
    this.canvas.addEventListener('mousedown', e => {
      this.drag.active = true;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
    });
    window.addEventListener('mousemove', e => {
      if (!this.drag.active) return;
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.vel.y += dx * 0.006;
      this.vel.x += dy * 0.004;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { this.drag.active = false; });

    // Touch drag
    this.canvas.addEventListener('touchstart', e => {
      this.drag.active = true;
      this.drag.lastX = e.touches[0].clientX;
      this.drag.lastY = e.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (!this.drag.active) return;
      const dx = e.touches[0].clientX - this.drag.lastX;
      const dy = e.touches[0].clientY - this.drag.lastY;
      this.vel.y += dx * 0.005;
      this.vel.x += dy * 0.003;
      this.drag.lastX = e.touches[0].clientX;
      this.drag.lastY = e.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchend', () => { this.drag.active = false; });

    // Scroll zoom
    this.canvas.addEventListener('wheel', e => {
      this.targetZ = clamp(this.targetZ - e.deltaY * 0.001, -0.8, 0.8);
    }, { passive: true });

    // Order button
    if (this.orderBtn) {
      this.orderBtn.addEventListener('click', () => {
        this.close();
        setTimeout(() => $('#order')?.scrollIntoView({ behavior: 'smooth' }), 400);
      });
    }
  }

  open(imgSrc, name) {
    this.active = true;
    this.overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    this._loadDress(imgSrc, name);
    this._startLoop();
  }

  close() {
    this.active = false;
    this.overlay.classList.remove('open');
    document.body.style.overflow = '';
    this._stopLoop();
    if (this._fbEl) { this._fbEl.remove(); this._fbEl = null; this.canvas.style.display = ''; }
  }

  _startLoop() {
    if (this.animId) cancelAnimationFrame(this.animId);
    const tick = () => {
      if (!this.active) return;
      this._render();
      this.animId = requestAnimationFrame(tick);
    };
    this.animId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this.animId) { cancelAnimationFrame(this.animId); this.animId = null; }
  }

  _render() {
    if (!this.renderer || !this.plane) return;

    this.serpentTime += 0.008;
    const t = this.serpentTime;

    // SERPENT motion — sinusoidal multi-frequency oscillation
    // Creates fluid, hypnotic, non-repeating luxury motion
    const autoY = Math.sin(t * 0.7) * 0.18
                + Math.sin(t * 1.3 + 1.2) * 0.08
                + Math.sin(t * 0.4 + 2.1) * 0.05;

    const autoX = Math.sin(t * 0.5 + 0.8) * 0.06
                + Math.cos(t * 0.9 + 1.5) * 0.04;

    // Breathing / floating
    const floatY = Math.sin(t * 0.35) * 0.04;
    const floatX = Math.cos(t * 0.28 + 0.5) * 0.02;

    // Apply drag velocity + dampen
    this.vel.x  *= 0.93;
    this.vel.y  *= 0.93;
    this.rot.x  += this.vel.x;
    this.rot.y  += this.vel.y;

    // Clamp manual rotation
    this.rot.x = clamp(this.rot.x, -0.55, 0.55);

    // Final rotation = serpent auto + manual drag
    this.plane.rotation.y = autoY + this.rot.y;
    this.plane.rotation.x = autoX + this.rot.x;

    // Floating position
    this.currentZ = lerp(this.currentZ, this.targetZ, 0.06);
    this.plane.position.y  = floatY;
    this.plane.position.x  = floatX;
    this.camera.position.z = 2.2 - this.currentZ;

    // Rim light pulse for fabric sheen
    this.rimLight.intensity = 1.0 + Math.sin(t * 1.8) * 0.35;
    this.rimLight.position.x = Math.sin(t * 0.6) * 2.5;
    this.rimLight.position.y = Math.cos(t * 0.4) * 1.5;

    // Subtle scale breath
    const breathe = 1 + Math.sin(t * 0.4) * 0.012;
    this.plane.scale.set(breathe, breathe, 1);

    this.renderer.render(this.scene, this.camera);
  }
}

/* ── Global viewer instance ─────────────────────────── */
let viewer;

/* ══════════════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════════════ */
function initNavbar() {
  const header = $('#site-header');
  const burger = $('#burger');
  const mobMenu = $('#mob-menu');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  if (burger) {
    burger.addEventListener('click', () => mobMenu.classList.toggle('open'));
  }
  $$('.mob-link').forEach(l => l.addEventListener('click', () => mobMenu.classList.remove('open')));

  // Nav logo click → scroll to top
  const nl = $('#nav-logo-link');
  if (nl) nl.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ══════════════════════════════════════════════════════
   LOGO ANIMATION — fade in with golden glow
══════════════════════════════════════════════════════ */
function animateLogo() {
  const logo = $('#nav-logo-img');
  if (!logo) return;

  // Trigger after short delay (post preloader)
  gsap.fromTo(logo,
    { opacity: 0, scale: .85, filter: 'drop-shadow(0 0 0px rgba(201,168,76,0))' },
    {
      opacity: 1, scale: 1,
      filter: 'drop-shadow(0 0 12px rgba(201,168,76,.4))',
      duration: 1.6, ease: 'power3.out',
      onComplete: () => logo.classList.add('loaded'),
    }
  );

  // Breathing glow loop
  gsap.to(logo, {
    filter: 'drop-shadow(0 0 20px rgba(201,168,76,.6))',
    duration: 2.4,
    delay: 1.6,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });
}

/* ══════════════════════════════════════════════════════
   HERO ENTRANCE
══════════════════════════════════════════════════════ */
function animateHero() {
  const tl = gsap.timeline({ delay: .25 });
  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' })
    .fromTo('.hl',
      { opacity: 0, y: 56, rotateX: -40 },
      { opacity: 1, y: 0, rotateX: 0, duration: 1.5, ease: 'power4.out', stagger: .042 },
      '-=.6'
    )
    .to('.hero-tagline', { opacity: 1, duration: 1, ease: 'power3.out' }, '-=.5')
    .to('.hero-rule',    { opacity: 1, duration: .8, ease: 'power3.out' }, '-=.4')
    .fromTo('.hero-content .btn-gold',
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: .9, ease: 'power3.out' }, '-=.3'
    );
}

/* ══════════════════════════════════════════════════════
   HERO LETTER HOVER
══════════════════════════════════════════════════════ */
function initHeroLetters() {
  $$('.hl').forEach(l => {
    l.addEventListener('mousemove', e => {
      const r = l.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width/2) / r.width;
      const dy = (e.clientY - r.top  - r.height/2) / r.height;
      gsap.to(l, { x: dx*10, y: dy*10-7, rotateZ: dx*4, duration: .4, ease: 'power2.out' });
    });
    l.addEventListener('mouseleave', () => {
      gsap.to(l, { x:0, y:0, rotateZ:0, duration:.9, ease:'elastic.out(1,.5)' });
    });
  });
}

/* ══════════════════════════════════════════════════════
   COLLECTION CARDS — 3D tilt + click viewer
══════════════════════════════════════════════════════ */
function initCards() {
  $$('.dress-card').forEach(card => {
    // 3D tilt on hover
    if (!state.isMobile) {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width/2)  / r.width;
        const y = (e.clientY - r.top  - r.height/2) / r.height;
        gsap.to(card, {
          rotateY: x*9, rotateX: -y*7, scale: 1.02,
          transformPerspective: 1100,
          duration: .5, ease: 'power2.out',
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateY:0, rotateX:0, scale:1, duration:.9, ease:'elastic.out(1,.6)' });
      });
    }

    // Click → open 3D viewer
    card.addEventListener('click', () => {
      viewer.open(card.dataset.img, card.dataset.name);
      // Update featured info
      setFeatured(card.dataset);
    });
  });
}

/* ══════════════════════════════════════════════════════
   FEATURED DRESS — click to open viewer
══════════════════════════════════════════════════════ */
function initFeatured() {
  const wrap = $('#feat-dress-wrap');
  const btn3d = $('#feat-3d-btn');

  const openViewer = () => {
    const img   = $('#feat-img');
    const name  = $('#feat-name');
    if (img && name) viewer.open(img.src, name.textContent);
  };

  if (wrap) wrap.addEventListener('click', openViewer);
  if (btn3d) btn3d.addEventListener('click', openViewer);
}

function setFeatured(data) {
  const img = $('#feat-img');
  const name = $('#feat-name');
  const desc = $('#feat-desc');
  const fabric = $('#feat-fabric');
  const edition = $('#feat-edition');
  if (img)     img.src          = data.img || '';
  if (name)    name.textContent  = data.name || '';
  if (desc)    desc.textContent  = data.desc || '';
  if (fabric)  fabric.textContent = data.fabric || '';
  if (edition) edition.textContent = data.edition || '';
}

/* ══════════════════════════════════════════════════════
   GSAP SCROLL ANIMATIONS
══════════════════════════════════════════════════════ */
function initScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Section titles
  $$('.sec-title, .sec-eye, .sec-sub').forEach(el => {
    gsap.fromTo(el,
      { y: 32, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none none' }
      }
    );
  });

  // Collection cards stagger
  gsap.fromTo('.dress-card',
    { y: 50, opacity: 0, scale: .96 },
    { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'power3.out',
      stagger: { amount: .8, from: 'start' },
      scrollTrigger: { trigger: '#coll-grid', start: 'top 82%' }
    }
  );

  // Featured
  gsap.fromTo('.featured-stage > *',
    { y: 44, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: .18,
      scrollTrigger: { trigger: '.featured-stage', start: 'top 80%' }
    }
  );

  // Story
  $$('.story-p, .story-quote').forEach((el, i) => {
    gsap.fromTo(el,
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, delay: i*.12, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 87%' }
      }
    );
  });
  gsap.fromTo('.story-emblem',
    { scale: .6, opacity: 0, rotation: -20 },
    { scale: 1, opacity: 1, rotation: 0, duration: 2, ease: 'elastic.out(1,.7)',
      scrollTrigger: { trigger: '.story-emblem', start: 'top 85%' }
    }
  );
  gsap.fromTo('.story-board img',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: '.story-board', start: 'top 85%' }
    }
  );

  // Atelier
  gsap.fromTo('.atelier-item',
    { y: 44, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: .14,
      scrollTrigger: { trigger: '.atelier-grid', start: 'top 82%' }
    }
  );

  // Fabric
  gsap.fromTo('.fabric-tile',
    { x: -28, opacity: 0 },
    { x: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: .16,
      scrollTrigger: { trigger: '.fabric-row', start: 'top 82%' }
    }
  );

  // Packaging
  gsap.fromTo('.pack-card',
    { scale: .92, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1, ease: 'power3.out', stagger: .1,
      scrollTrigger: { trigger: '.pack-grid', start: 'top 82%' }
    }
  );

  // Hero parallax on scroll
  if (!state.isMobile) {
    gsap.to('.hero-bg-img', {
      yPercent: 22,
      ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }

  // Contact
  gsap.fromTo('.c-detail',
    { x: -28, opacity: 0 },
    { x: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .14,
      scrollTrigger: { trigger: '.contact-grid', start: 'top 82%' }
    }
  );

  // Footer logo
  gsap.fromTo('.footer-logo-wrap',
    { scale: .75, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.4, ease: 'elastic.out(1,.7)',
      scrollTrigger: { trigger: '#footer', start: 'top 90%' }
    }
  );
}

/* ══════════════════════════════════════════════════════
   FORMS
══════════════════════════════════════════════════════ */
function initForms() {
  // Private Order
  const oForm = $('#order-form');
  if (oForm) {
    oForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('#o-submit');
      btn.querySelector('span').textContent = 'Sending…';
      btn.disabled = true;
      const fd = new FormData(oForm);
      try {
        await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name:      fd.get('name'),
            email:     fd.get('email'),
            country:   fd.get('country'),
            reference: fd.get('reference') || 'Not specified',
            message:   fd.get('message'),
            _subject:  'Nivora Gaaliche — Private Order Request',
          }),
        });
      } catch (_) {}
      oForm.style.display = 'none';
      const ok = $('#order-ok');
      ok.style.display = 'block';
      gsap.fromTo(ok, { opacity:0, y:20 }, { opacity:1, y:0, duration:1.1, ease:'power3.out' });
      _successParticles('#ok-canvas');
    });
  }

  // Contact
  const cForm = $('#contact-form');
  if (cForm) {
    cForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = cForm.querySelector('.btn-gold');
      btn.querySelector('span').textContent = 'Sending…';
      btn.disabled = true;
      const fd = new FormData(cForm);
      try {
        await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name:    fd.get('name'),
            email:   fd.get('email'),
            message: fd.get('message'),
            _subject: 'Nivora Gaaliche — Contact',
          }),
        });
      } catch (_) {}
      cForm.reset();
      const ok = $('#c-ok');
      ok.style.display = 'block';
      gsap.fromTo(ok, { opacity:0 }, { opacity:1, duration:.8 });
      btn.querySelector('span').textContent = 'Send Message';
      btn.disabled = false;
    });
  }
}

function _successParticles(canvasId) {
  const c = $(canvasId); if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const pts = Array.from({length:80}, () => {
    const a = rand(0, Math.PI*2), r = rand(15, 75);
    return { x: W/2, y: H/2, tx: W/2+Math.cos(a)*r, ty: H/2+Math.sin(a)*r*.7,
             prog:0, spd:rand(.02,.04), size:rand(1.5,3), alpha:rand(.4,.9) };
  });
  const t0 = performance.now();
  const draw = t => {
    const e = (t - t0) / 1000;
    ctx.clearRect(0,0,W,H);
    pts.forEach(p => {
      p.prog = Math.min(e/1.5, 1);
      const ease = 1-Math.pow(1-p.prog,3);
      const x = lerp(p.x, p.tx, ease), y = lerp(p.y, p.ty, ease);
      const a = p.prog<.5 ? p.prog*2 : (1-p.prog)*2;
      ctx.beginPath(); ctx.arc(x,y,p.size,0,Math.PI*2);
      ctx.fillStyle=`rgba(201,168,76,${p.alpha*a})`; ctx.fill();
    });
    if (e < 3) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ══════════════════════════════════════════════════════
   SMOOTH SCROLL
══════════════════════════════════════════════════════ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
}

/* ══════════════════════════════════════════════════════
   AMBIENT MOUSE LIGHT
══════════════════════════════════════════════════════ */
function initMouseLight() {
  if (state.isMobile) return;
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed; pointer-events:none; z-index:0; border-radius:50%;
    width:360px; height:360px;
    background:radial-gradient(circle, rgba(201,168,76,.032) 0%, transparent 70%);
    transform:translate(-50%,-50%);
    transition: left .7s cubic-bezier(.16,1,.3,1), top .7s cubic-bezier(.16,1,.3,1);
    top:-999px; left:-999px;
  `;
  document.body.appendChild(glow);
  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}

/* ══════════════════════════════════════════════════════
   RESIZE
══════════════════════════════════════════════════════ */
function initResize() {
  window.addEventListener('resize', () => {
    state.isMobile = window.innerWidth <= 900;
  });
}

/* ══════════════════════════════════════════════════════
   MAIN APP START (after preloader)
══════════════════════════════════════════════════════ */
function startApp() {
  gsap.registerPlugin(ScrollTrigger);

  animateLogo();
  animateHero();
  initHeroLetters();
  initScrollAnimations();
  initCards();
  initFeatured();
  initForms();
  initSmoothScroll();
  initNavbar();
  initCursor();
  initMouseLight();
  initResize();

  // Particle canvases
  new ParticleCanvas('hero-particles', 70);
  new ParticleCanvas('story-canvas', 50);
  new ParticleCanvas('order-canvas', 40, 'rgba(201,168,76,');
  new FooterPhoenix();

  // Init viewer
  viewer = new DressViewer();
}

/* ══════════════════════════════════════════════════════
   BOOT
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Start cursor tracking immediately
  if (!state.isMobile) initCursor();

  if (typeof gsap === 'undefined') {
    // GSAP not loaded — skip preloader
    const pre = $('#preloader');
    if (pre) pre.style.display = 'none';
    state.isLoaded = true;
    setTimeout(startApp, 100);
    return;
  }

  // Run preloader
  new Preloader().run();
});
