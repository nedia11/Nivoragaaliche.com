/* ══════════════════════════════════════════════════════
   NIVORA GAALICHE — Main JavaScript
   GSAP + Three.js Serpent 3D + Luxury Animations
   Ultra-Premium Haute Couture Experience
══════════════════════════════════════════════════════ */
'use strict';

/* ── UTILITIES ──────────────────────────────────────── */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const lerp  = (a, b, t) => a + (b - a) * t;
const rand  = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const map   = (v, a1, b1, a2, b2) => a2 + (b2 - a2) * ((v - a1) / (b1 - a1));

const state = {
  loaded:  false,
  mobile:  window.innerWidth <= 900,
  mouseX:  0, mouseY:  0,
  curX:    0, curY:    0,
};

/* ══════════════════════════════════════════════════════
   PRELOADER  — black screen → golden particles →
                phoenix shape → logo fade-in
══════════════════════════════════════════════════════ */
class Preloader {
  constructor() {
    this.canvas  = $('#pre-canvas');
    this.ctx     = this.canvas.getContext('2d');
    this.logoEl  = $('#pre-logo');
    this.bar     = $('#pre-bar');
    this.pts     = [];
    this.phase   = 0;  // 0=init, 1=particles moving, 2=logo, 3=done
    this.tick    = 0;
    this.phoenixPts = this._buildPhoenix();
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    this.W  = this.canvas.width  = window.innerWidth;
    this.H  = this.canvas.height = window.innerHeight;
    this.cx = this.W / 2;
    this.cy = this.H / 2;
  }

  /* Build phoenix silhouette target points */
  _buildPhoenix() {
    const pts = [];
    // Body / wings — elliptical base with feather-like distortion
    for (let i = 0; i < 220; i++) {
      const t  = (i / 220) * Math.PI * 2;
      const r  = 90 + Math.abs(Math.sin(t * 2)) * 65 + Math.cos(t * 3.5) * 18;
      const wx = Math.cos(t) * r * 1.75;
      const wy = Math.sin(t) * r * 0.6 - 22;
      pts.push({ tx: wx, ty: wy });
    }
    // Tail feathers
    for (let i = 0; i < 70; i++) {
      const t  = i / 70;
      const jx = (Math.random() - 0.5) * 44;
      pts.push({ tx: jx, ty: 52 + t * 105 + jx * 0.3 });
    }
    // Head / crown
    for (let i = 0; i < 30; i++) {
      const t  = (i / 30) * Math.PI;
      pts.push({ tx: Math.cos(t) * 18, ty: -95 + Math.sin(t) * 14 });
    }
    return pts;
  }

  _spawnParticles() {
    this.pts = this.phoenixPts.map(p => {
      const angle = rand(0, Math.PI * 2);
      const dist  = rand(200, 600);
      return {
        x:     this.cx + Math.cos(angle) * dist,
        y:     this.cy + Math.sin(angle) * dist,
        tx:    this.cx + p.tx,
        ty:    this.cy + p.ty,
        prog:  0,
        spd:   rand(0.014, 0.032),
        size:  rand(1.3, 3.4),
        alpha: rand(0.3, 0.85),
        hue:   rand(-10, 10),
      };
    });
  }

  _update() {
    this.tick++;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#040404';
    ctx.fillRect(0, 0, this.W, this.H);

    // Progress bar
    if (this.bar) {
      const pct = this.phase === 0
        ? Math.min(this.tick / 10 * 15, 15)
        : this.phase === 1
          ? 15 + (this._avgProg() * 75)
          : 100;
      this.bar.style.width = pct + '%';
    }

    // Spawn particles
    if (this.phase === 0 && this.tick > 8) {
      this._spawnParticles();
      this.phase = 1;
    }

    // Animate particles
    let allDone = true;
    this.pts.forEach(p => {
      if (p.prog < 1) { p.prog = Math.min(p.prog + p.spd, 1); allDone = false; }
      const ease = 1 - Math.pow(1 - p.prog, 4); // smooth quartic
      const px = lerp(p.x, p.tx, ease);
      const py = lerp(p.y, p.ty, ease);

      // Trailing glow
      const g = ctx.createRadialGradient(px, py, 0, px, py, p.size * 2.8);
      g.addColorStop(0, `rgba(226,198,110,${p.alpha})`);
      g.addColorStop(0.5, `rgba(201,168,76,${p.alpha * 0.4})`);
      g.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });

    // Phoenix assembled — reveal logo
    if (this.phase === 1 && allDone) {
      this.phase = 2;
      setTimeout(() => this._showLogo(), 350);
    }
  }

  _avgProg() {
    if (!this.pts.length) return 0;
    return this.pts.reduce((a, p) => a + p.prog, 0) / this.pts.length;
  }

  _showLogo() {
    this.logoEl.style.opacity = '1';
    const img = $('#pre-logo-img');

    gsap.fromTo(img,
      { scale: 0.5, opacity: 0, filter: 'drop-shadow(0 0 0px rgba(201,168,76,0))' },
      {
        scale: 1, opacity: 1,
        filter: 'drop-shadow(0 0 60px rgba(201,168,76,.9))',
        duration: 1.5, ease: 'power4.out',
      }
    );
    gsap.fromTo('#pre-brand',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1.1, delay: 0.5, ease: 'power3.out' }
    );
    gsap.fromTo('#pre-tagline',
      { opacity: 0 },
      { opacity: 0.5, duration: 0.9, delay: 0.9, ease: 'power3.out' }
    );

    setTimeout(() => this._fadeOut(), 2800);
  }

  _fadeOut() {
    gsap.to('#preloader', {
      opacity: 0, duration: 1.4, ease: 'power2.inOut',
      onComplete: () => {
        const el = $('#preloader');
        if (el) { el.style.pointerEvents = 'none'; el.style.display = 'none'; }
        state.loaded = true;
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

    // Safety
    setTimeout(() => {
      if (!state.loaded) {
        const el = $('#preloader');
        if (el) el.style.display = 'none';
        state.loaded = true;
        startApp();
      }
    }, 10000);
  }
}

/* ══════════════════════════════════════════════════════
   CUSTOM CURSOR — gold ring following mouse
══════════════════════════════════════════════════════ */
function initCursor() {
  if (state.mobile) return;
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
    const t = e.target.closest(
      'a, button, .dress-card, .featured-dress-wrap, ' +
      '.fabric-tile, .pack-card, .story-emblem img, .soc-btn, .footer-logo'
    );
    document.body.classList.toggle('c-hover', !!t);
  });

  (function rafLoop() {
    state.curX = lerp(state.curX, state.mouseX, 0.1);
    state.curY = lerp(state.curY, state.mouseY, 0.1);
    ring.style.left = state.curX + 'px';
    ring.style.top  = state.curY + 'px';
    requestAnimationFrame(rafLoop);
  })();
}

/* ══════════════════════════════════════════════════════
   AMBIENT MOUSE LIGHT — subtle warm glow follows cursor
══════════════════════════════════════════════════════ */
function initMouseLight() {
  if (state.mobile) return;
  const glow = document.createElement('div');
  glow.id = 'mouse-glow';
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 0;
    border-radius: 50%; mix-blend-mode: screen;
    width: 440px; height: 440px;
    background: radial-gradient(circle, rgba(201,168,76,.028) 0%, transparent 72%);
    transform: translate(-50%, -50%);
    top: -999px; left: -999px;
    transition: left .65s cubic-bezier(.16,1,.3,1), top .65s cubic-bezier(.16,1,.3,1);
    will-change: left, top;
  `;
  document.body.appendChild(glow);
  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}

/* ══════════════════════════════════════════════════════
   PARTICLE CANVAS  — floating gold motes
══════════════════════════════════════════════════════ */
class ParticleCanvas {
  constructor(id, count = 65) {
    this.canvas = $(`#${id}`);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.pts = [];
    this._resize();
    window.addEventListener('resize', () => this._resize());
    for (let i = 0; i < count; i++) this._add(true);
    this._loop();
  }
  _resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.H = this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
  }
  _add(init = false) {
    this.pts.push({
      x:       rand(0, this.W),
      y:       init ? rand(0, this.H) : this.H + 4,
      vx:      rand(-0.14, 0.14),
      vy:      rand(-0.45, -0.1),
      size:    rand(0.9, 2.8),
      alpha:   rand(0.06, 0.38),
      life:    init ? rand(0, 1) : 0,
      maxLife: rand(0.45, 1),
    });
  }
  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    this.pts = this.pts.filter((p, i) => {
      p.life += 0.0028;
      if (p.life > p.maxLife) { this._add(); return false; }
      p.x += p.vx; p.y += p.vy;
      const t = p.life / p.maxLife;
      const a = t < 0.15 ? t / 0.15 : t > 0.72 ? (1 - t) / 0.28 : 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${p.alpha * a})`;
      ctx.fill();
      return true;
    });
    requestAnimationFrame(() => this._loop());
  }
}

/* ══════════════════════════════════════════════════════
   FOOTER PHOENIX  — particles assemble on scroll
══════════════════════════════════════════════════════ */
class FooterPhoenix {
  constructor() {
    this.canvas = $('#footer-canvas');
    if (!this.canvas) return;
    this.ctx       = this.canvas.getContext('2d');
    this.assembled = false;
    this.pts       = this._buildPts();
    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._loop();
    this._watch();
  }
  _resize() {
    this.W = this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.H = this.canvas.height = 300;
  }
  _buildPts() {
    const pts = [];
    for (let i = 0; i < 160; i++) {
      const t  = (i / 160) * Math.PI * 2;
      const r  = 0.12 + 0.07 * Math.abs(Math.sin(t * 2));
      pts.push({
        x:     rand(0, 1), y: rand(0, 1),
        tx:    0.5 + Math.cos(t) * r * 2.2,
        ty:    0.5 + Math.sin(t) * r * 0.72,
        prog:  0, spd: rand(0.007, 0.022),
        size:  rand(1.4, 3.2), alpha: rand(0.08, 0.38),
        ox: 0, oy: 0,
      });
    }
    return pts;
  }
  _watch() {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !this.assembled) {
        this.assembled = true;
        this.pts.forEach(p => {
          p.ox = p.x; p.oy = p.y;
          gsap.to(p, {
            prog: 1,
            duration: rand(1.5, 2.8),
            delay: rand(0, 1.2),
            ease: 'power4.out',
          });
        });
      }
    }, { threshold: 0.2 });
    const f = $('#footer');
    if (f) obs.observe(f);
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
        p.x = (p.x + 0.0004 + 1) % 1;
        p.y = (p.y - 0.0008 + 1) % 1;
        x = p.x * this.W; y = p.y * this.H;
      }
      const g = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2.5);
      g.addColorStop(0, `rgba(201,168,76,${p.alpha})`);
      g.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
    });
    requestAnimationFrame(() => this._loop());
  }
}

/* ══════════════════════════════════════════════════════
   THREE.JS DRESS VIEWER
   Serpent / fluid 3D rotation with warm cinematic light
══════════════════════════════════════════════════════ */
class DressViewer {
  constructor() {
    this.overlay  = $('#viewer-overlay');
    this.canvas   = $('#viewer-canvas');
    this.nameEl   = $('#viewer-name');
    this.active   = false;
    this.renderer = null;
    this.scene    = null;
    this.camera   = null;
    this.mesh     = null;
    this.animId   = null;

    this.drag = { on: false, lx: 0, ly: 0 };
    this.rot  = { x: 0, y: 0 };
    this.vel  = { x: 0, y: 0 };
    this.serpentT = 0;
    this.zoomT    = 0;
    this.zoomC    = 0;

    this._initThree();
    this._bindEvents();
  }

  _initThree() {
    if (typeof THREE === 'undefined') return;

    this.renderer = new THREE.WebGLRenderer({
      canvas:    this.canvas,
      alpha:     true,
      antialias: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene  = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    this.camera.position.z = 2.4;

    // ── Lighting — cinematic warm setup ──────────────
    // Soft ambient
    this.scene.add(new THREE.AmbientLight(0xfff4e0, 0.55));

    // Key light — warm gold top-right
    const key = new THREE.DirectionalLight(0xffe8b0, 1.5);
    key.position.set(3, 4, 3);
    this.scene.add(key);

    // Fill light — cool shadow side
    const fill = new THREE.DirectionalLight(0xd0e8ff, 0.3);
    fill.position.set(-3, -1, 2);
    this.scene.add(fill);

    // Back rim — gold
    this.rimLight = new THREE.PointLight(0xc9a84c, 1.4, 10);
    this.rimLight.position.set(0, 0, -3);
    this.scene.add(this.rimLight);

    // Animated spot for fabric sheen
    this.sheenLight = new THREE.SpotLight(0xffeac0, 0.9, 12, Math.PI / 6, 0.4);
    this.sheenLight.position.set(2, 3, 2);
    this.scene.add(this.sheenLight);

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

  open(src, name) {
    this.active = true;
    this.overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    this.nameEl.textContent = name;
    this._loadImage(src, name);
    this._startLoop();
  }

  close() {
    this.active = false;
    this.overlay.classList.remove('open');
    document.body.style.overflow = '';
    this._stopLoop();
    if (this._fbEl) { this._fbEl.remove(); this._fbEl = null; }
    this.canvas.style.display = '';
  }

  _loadImage(src, name) {
    if (!this.renderer) { this._cssMode(src, name); return; }

    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.map?.dispose();
    }

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(src,
      tex => {
        tex.minFilter = tex.magFilter = THREE.LinearFilter;

        const iw = tex.image.width  || 600;
        const ih = tex.image.height || 900;
        const ar = iw / ih;
        const h  = 2.2, w = h * ar;

        // Subdivided plane for 3D vertex wave
        const geo = new THREE.PlaneGeometry(w, h, 48, 48);

        const mat = new THREE.MeshStandardMaterial({
          map:             tex,
          side:            THREE.DoubleSide,
          roughness:       0.52,
          metalness:       0.14,
          envMapIntensity: 0.9,
        });

        this.mesh = new THREE.Mesh(geo, mat);
        this.scene.add(this.mesh);
        this.rot  = { x: 0, y: 0 };
        this.vel  = { x: 0, y: 0 };
        this.serpentT = 0;
        this.zoomT = 0; this.zoomC = 0;
      },
      undefined,
      () => this._cssMode(src, name)
    );
  }

  /* CSS-only fallback if Three.js texture loading fails */
  _cssMode(src, name) {
    this.canvas.style.display = 'none';
    const fb = document.createElement('div');
    fb.style.cssText = `
      position:absolute; inset:0;
      display:flex; align-items:center; justify-content:center;
    `;
    const img = document.createElement('img');
    img.src = src; img.alt = name;
    img.style.cssText = `
      max-height:78vh; max-width:72vw; object-fit:contain;
      animation: serpentCSS 10s ease-in-out infinite;
      filter: drop-shadow(0 0 40px rgba(201,168,76,.3));
    `;
    if (!document.getElementById('serpentStyle')) {
      const st = document.createElement('style');
      st.id = 'serpentStyle';
      st.textContent = `
        @keyframes serpentCSS {
          0%   { transform: perspective(1400px) rotateY(0deg)   rotateX(0deg)  rotateZ(0deg); }
          10%  { transform: perspective(1400px) rotateY(14deg)  rotateX(3deg)  rotateZ(1deg); }
          22%  { transform: perspective(1400px) rotateY(22deg)  rotateX(-2deg) rotateZ(-1deg); }
          33%  { transform: perspective(1400px) rotateY(12deg)  rotateX(4deg)  rotateZ(0.5deg); }
          45%  { transform: perspective(1400px) rotateY(-6deg)  rotateX(2deg)  rotateZ(-0.5deg); }
          57%  { transform: perspective(1400px) rotateY(-18deg) rotateX(-3deg) rotateZ(1deg); }
          68%  { transform: perspective(1400px) rotateY(-22deg) rotateX(2deg)  rotateZ(-1deg); }
          80%  { transform: perspective(1400px) rotateY(-12deg) rotateX(-2deg) rotateZ(0.5deg); }
          90%  { transform: perspective(1400px) rotateY(-4deg)  rotateX(1deg)  rotateZ(-0.5deg); }
          100% { transform: perspective(1400px) rotateY(0deg)   rotateX(0deg)  rotateZ(0deg); }
        }
      `;
      document.head.appendChild(st);
    }
    fb.appendChild(img);
    this.overlay.appendChild(fb);
    this._fbEl = fb;
  }

  _bindEvents() {
    $('#viewer-close').addEventListener('click', () => this.close());
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.active) this.close();
    });

    // Drag
    const onStart = (x, y) => { this.drag.on = true; this.drag.lx = x; this.drag.ly = y; };
    const onMove  = (x, y) => {
      if (!this.drag.on) return;
      this.vel.y += (x - this.drag.lx) * 0.006;
      this.vel.x += (y - this.drag.ly) * 0.004;
      this.drag.lx = x; this.drag.ly = y;
    };
    const onEnd   = () => { this.drag.on = false; };

    this.canvas.addEventListener('mousedown',  e => onStart(e.clientX, e.clientY));
    window.addEventListener     ('mousemove',  e => onMove(e.clientX, e.clientY));
    window.addEventListener     ('mouseup',    onEnd);
    this.canvas.addEventListener('touchstart', e => onStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    window.addEventListener     ('touchmove',  e => { if (this.active) onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener     ('touchend',   onEnd);

    // Zoom
    this.canvas.addEventListener('wheel', e => {
      this.zoomT = clamp(this.zoomT - e.deltaY * 0.0008, -0.85, 0.85);
    }, { passive: true });

    // Double-click resets
    this.canvas.addEventListener('dblclick', () => {
      this.rot  = { x: 0, y: 0 };
      this.vel  = { x: 0, y: 0 };
      this.zoomT = 0;
    });

    // Order button
    const ob = $('#viewer-order-btn');
    if (ob) ob.addEventListener('click', () => {
      this.close();
      setTimeout(() => $('#order')?.scrollIntoView({ behavior: 'smooth' }), 450);
    });
  }

  _startLoop() {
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
    if (!this.renderer || !this.mesh) return;
    this.serpentT += 0.007;
    const t = this.serpentT;

    /* ── SERPENT MOTION  ─────────────────────────────
       Multi-frequency sinusoidal oscillation creates
       the fluid, hypnotic, non-repeating luxury motion.
       Each axis oscillates at different irrational-ratio
       frequencies so the pattern never fully repeats.
    ─────────────────────────────────────────────────── */
    const autoY = Math.sin(t * 0.65)          * 0.20
                + Math.sin(t * 1.27 + 1.15)   * 0.09
                + Math.sin(t * 0.38 + 2.04)   * 0.05;

    const autoX = Math.sin(t * 0.48 + 0.82)   * 0.07
                + Math.cos(t * 0.87 + 1.5)    * 0.04
                + Math.sin(t * 1.55 + 3.1)    * 0.02;

    // Floating / breathing position
    const floatY = Math.sin(t * 0.33)          * 0.05;
    const floatX = Math.cos(t * 0.27 + 0.45)   * 0.025;

    // Subtle twist — Z rotation
    const autoZ  = Math.sin(t * 0.22 + 1.3)    * 0.025;

    // Velocity damping
    this.vel.x *= 0.94;
    this.vel.y *= 0.94;
    this.rot.x += this.vel.x;
    this.rot.y += this.vel.y;
    this.rot.x  = clamp(this.rot.x, -0.5, 0.5);

    this.mesh.rotation.y = autoY + this.rot.y;
    this.mesh.rotation.x = autoX + this.rot.x;
    this.mesh.rotation.z = autoZ;

    // Zoom
    this.zoomC = lerp(this.zoomC, this.zoomT, 0.055);
    this.camera.position.z = 2.4 - this.zoomC;

    // Floating
    this.mesh.position.y = floatY;
    this.mesh.position.x = floatX;

    // Breathing scale
    const breathe = 1 + Math.sin(t * 0.38) * 0.013;
    this.mesh.scale.set(breathe, breathe, 1);

    // Animate rim / sheen lights for fabric shimmer
    this.rimLight.intensity    = 1.2 + Math.sin(t * 1.6)  * 0.45;
    this.rimLight.position.x   = Math.sin(t * 0.55) * 3;
    this.rimLight.position.y   = Math.cos(t * 0.42) * 2;
    this.sheenLight.intensity   = 0.7 + Math.sin(t * 2.1 + 1.2) * 0.3;
    this.sheenLight.position.x  = Math.cos(t * 0.7) * 3;
    this.sheenLight.position.y  = Math.sin(t * 0.5) * 2.5;

    this.renderer.render(this.scene, this.camera);
  }
}

/* ── Global viewer ─────────────────────────────────── */
let viewer;

/* ══════════════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════════════ */
function initNavbar() {
  const header  = $('#site-header');
  const burger  = $('#burger');
  const mobMenu = $('#mob-menu');
  const mobClose= $('#mob-close');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  const openMenu = () => {
    mobMenu.classList.add('open');
    burger.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    mobMenu.classList.remove('open');
    burger.classList.remove('open');
    document.body.style.overflow = '';
  };

  burger?.addEventListener  ('click', openMenu);
  mobClose?.addEventListener('click', closeMenu);
  $$('.mob-link').forEach(l => l.addEventListener('click', closeMenu));

  const nl = $('#nav-logo-link');
  if (nl) nl.addEventListener('click', e => {
    e.preventDefault(); closeMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Active nav on scroll
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link[data-section]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === en.target.id));
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => io.observe(s));
}

/* ══════════════════════════════════════════════════════
   LOGO ANIMATION — fade-in with gold glow on load
══════════════════════════════════════════════════════ */
function animateLogo() {
  const logo = $('#nav-logo-img');
  if (!logo) return;

  gsap.fromTo(logo,
    { opacity: 0, scale: 0.8, filter: 'drop-shadow(0 0 0px rgba(201,168,76,0))' },
    {
      opacity: 1, scale: 1,
      filter: 'drop-shadow(0 0 14px rgba(201,168,76,.45))',
      duration: 1.8, ease: 'power3.out',
    }
  );

  // Breathing glow loop
  gsap.to(logo, {
    filter: 'drop-shadow(0 0 24px rgba(201,168,76,.65))',
    duration: 2.6, delay: 1.8,
    ease: 'sine.inOut',
    yoyo: true, repeat: -1,
  });
}

/* ══════════════════════════════════════════════════════
   HERO ENTRANCE — staggered reveals
══════════════════════════════════════════════════════ */
function animateHero() {
  const tl = gsap.timeline({ delay: 0.2 });

  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' })
    .fromTo('.hl',
      { opacity: 0, y: 60, rotateX: -50, scale: 0.85 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1,
        duration: 1.6, ease: 'power4.out', stagger: 0.038 },
      '-=0.6'
    )
    .to('.hero-rule', { opacity: 1, duration: 0.9, ease: 'power3.out' }, '-=0.5')
    .to('.hero-tagline', { opacity: 1, duration: 1.1, ease: 'power3.out' }, '-=0.6')
    .to('.hero-cta',
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4'
    )
    .to('#scroll-indicator',
      { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.2'
    );
}

/* ══════════════════════════════════════════════════════
   HERO LETTER HOVER — cursor-responsive floating
══════════════════════════════════════════════════════ */
function initHeroLetters() {
  $$('.hl').forEach(l => {
    l.addEventListener('mousemove', e => {
      const r  = l.getBoundingClientRect();
      const dx = (e.clientX - r.left  - r.width  / 2) / r.width;
      const dy = (e.clientY - r.top   - r.height / 2) / r.height;
      gsap.to(l, {
        x: dx * 12, y: dy * 10 - 8,
        rotateZ: dx * 5,
        color: '#e0c46e',
        textShadow: '0 0 40px rgba(201,168,76,.55)',
        duration: 0.4, ease: 'power2.out',
      });
    });
    l.addEventListener('mouseleave', () => {
      gsap.to(l, {
        x: 0, y: 0, rotateZ: 0,
        color: '#f5f0e8',
        textShadow: 'none',
        duration: 1.1, ease: 'elastic.out(1, 0.45)',
      });
    });
  });
}

/* ══════════════════════════════════════════════════════
   COLLECTION CARDS — 3D tilt + gold frame + viewer
══════════════════════════════════════════════════════ */
function initCards() {
  $$('.dress-card').forEach(card => {
    // 3D tilt on desktop
    if (!state.mobile) {
      card.addEventListener('mousemove', e => {
        const r  = card.getBoundingClientRect();
        const x  = (e.clientX - r.left - r.width  / 2) / r.width;
        const y  = (e.clientY - r.top  - r.height / 2) / r.height;
        gsap.to(card, {
          rotateY: x * 10, rotateX: -y * 8, scale: 1.024,
          transformPerspective: 1200,
          z: 20,
          duration: 0.5, ease: 'power2.out',
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateY: 0, rotateX: 0, scale: 1, z: 0,
          duration: 1.0, ease: 'elastic.out(1, 0.55)',
        });
      });
    }

    // Click → open 3D viewer
    card.addEventListener('click', () => {
      const { img, name } = card.dataset;
      viewer.open(img, name);
      updateFeatured(card.dataset);
    });
  });
}

/* ══════════════════════════════════════════════════════
   FEATURED SECTION
══════════════════════════════════════════════════════ */
function initFeatured() {
  const wrap = $('#feat-dress-wrap');
  const btn3d = $('#feat-3d-btn');
  const open = () => {
    const img  = $('#feat-img');
    const name = $('#feat-name');
    if (img && name) viewer.open(img.src, name.textContent);
  };
  wrap?.addEventListener('click', open);
  btn3d?.addEventListener('click', open);
}

function updateFeatured(data) {
  const map = [
    ['#feat-img',     'src', data.img],
    ['#feat-name',    null,  data.name],
    ['#feat-desc',    null,  data.desc],
    ['#feat-fabric',  null,  data.fabric],
    ['#feat-edition', null,  data.edition],
  ];
  map.forEach(([sel, attr, val]) => {
    const el = $(sel);
    if (!el || !val) return;
    if (attr) el[attr] = val; else el.textContent = val;
  });
}

/* ══════════════════════════════════════════════════════
   GSAP SCROLL ANIMATIONS — ScrollTrigger
══════════════════════════════════════════════════════ */
function initScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  /* ── Section headers ── */
  $$('.sec-eye, .sec-title, .sec-sub').forEach(el => {
    gsap.fromTo(el,
      { y: 35, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.15, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }
    );
  });

  /* ── Collection cards stagger ── */
  gsap.fromTo('.dress-card',
    { y: 55, opacity: 0, scale: 0.95 },
    {
      y: 0, opacity: 1, scale: 1, duration: 1.05, ease: 'power3.out',
      stagger: { amount: 0.9, from: 'start' },
      scrollTrigger: { trigger: '#coll-grid', start: 'top 84%', once: true }
    }
  );

  /* ── Featured stage ── */
  gsap.fromTo('.featured-stage > *',
    { y: 50, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: 0.2,
      scrollTrigger: { trigger: '.featured-stage', start: 'top 82%', once: true }
    }
  );

  /* ── Story ── */
  gsap.fromTo(['.story-title', '.story-p', '.story-quote'],
    { y: 30, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
      stagger: 0.14,
      scrollTrigger: { trigger: '.story-right', start: 'top 85%', once: true }
    }
  );

  /* ── Atelier ── */
  gsap.fromTo('.atelier-item',
    { y: 50, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1.05, ease: 'power3.out', stagger: 0.14,
      scrollTrigger: { trigger: '.atelier-grid', start: 'top 84%', once: true }
    }
  );

  /* ── Packaging ── */
  gsap.fromTo('.pack-card',
    { scale: 0.9, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 1.05, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: '.pack-grid', start: 'top 84%', once: true }
    }
  );

  /* ── Hero parallax (desktop only) ── */
  if (!state.mobile) {
    gsap.to('.hero-bg-img', {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero', start: 'top top',
        end: 'bottom top', scrub: 1,
      }
    });
  }

  /* ── Contact details ── */
  gsap.fromTo('.c-item',
    { x: -30, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.15,
      scrollTrigger: { trigger: '.contact-grid', start: 'top 84%', once: true }
    }
  );

  /* ── Footer logo ── */
  gsap.fromTo('.footer-logo-wrap',
    { scale: 0.7, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 1.5, ease: 'elastic.out(1, 0.65)',
      scrollTrigger: { trigger: '#footer', start: 'top 92%', once: true }
    }
  );

  /* ── Reveal elements ── */
  $$('.reveal').forEach((el, i) => {
    const delay = el.classList.contains('delay-1') ? 0.15
                : el.classList.contains('delay-2') ? 0.30
                : el.classList.contains('delay-3') ? 0.45 : 0;
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', delay,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }
    );
  });
}

/* ══════════════════════════════════════════════════════
   FORMS — email via FormSubmit.co
══════════════════════════════════════════════════════ */
function initForms() {
  /* ── Private Order ── */
  const oForm = $('#order-form');
  if (oForm) {
    oForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('#o-submit');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending…';
      const fd = new FormData(oForm);

      try {
        await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method:  'POST',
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
      } catch (_) { /* silent fail — still show success */ }

      oForm.style.display = 'none';
      const ok = $('#order-success');
      ok.style.display = 'block';
      gsap.fromTo(ok,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }
      );
      _showSuccessParticles('#ok-canvas');
    });
  }

  /* ── Contact ── */
  const cForm = $('#contact-form');
  if (cForm) {
    cForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = cForm.querySelector('.btn-gold');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending…';
      const fd = new FormData(cForm);

      try {
        await fetch('https://formsubmit.co/ajax/nivoragaaliche@gmail.com', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name:     fd.get('name'),
            email:    fd.get('email'),
            message:  fd.get('message'),
            _subject: 'Nivora Gaaliche — Contact',
          }),
        });
      } catch (_) {}

      cForm.reset();
      const ok = $('#c-ok');
      ok.style.display = 'block';
      gsap.fromTo(ok, { opacity: 0 }, { opacity: 1, duration: 0.9 });
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Send Message';
    });
  }
}

function _showSuccessParticles(id) {
  const c = $(id); if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const pts = Array.from({ length: 90 }, () => {
    const a = rand(0, Math.PI * 2), r = rand(15, 80);
    return {
      x: W/2, y: H/2,
      tx: W/2 + Math.cos(a) * r,
      ty: H/2 + Math.sin(a) * r * 0.65,
      prog: 0, spd: rand(0.018, 0.038),
      size: rand(1.4, 3.2), alpha: rand(0.35, 0.9),
    };
  });

  const t0 = performance.now();
  const draw = now => {
    const dt = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.prog = Math.min(dt / 1.6, 1);
      const e  = 1 - Math.pow(1 - p.prog, 3);
      const x  = lerp(p.x, p.tx, e);
      const y  = lerp(p.y, p.ty, e);
      const a  = p.prog < 0.5 ? p.prog * 2 : (1 - p.prog) * 2;
      ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${p.alpha * a})`;
      ctx.fill();
    });
    if (dt < 3.5) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ══════════════════════════════════════════════════════
   SMOOTH SCROLL — all anchor links
══════════════════════════════════════════════════════ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id  = a.getAttribute('href');
      const tgt = document.querySelector(id);
      if (tgt && id !== '#') {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-h')) || 92;
        const top = tgt.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    });
  });
}

/* ══════════════════════════════════════════════════════
   RESIZE HANDLER
══════════════════════════════════════════════════════ */
function initResize() {
  window.addEventListener('resize', () => {
    state.mobile = window.innerWidth <= 900;
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════
   MAIN APP — starts after preloader finishes
══════════════════════════════════════════════════════ */
function startApp() {
  gsap.registerPlugin(ScrollTrigger);

  animateLogo();
  animateHero();
  initHeroLetters();
  initNavbar();
  initCursor();
  initMouseLight();
  initCards();
  initFeatured();
  initScrollAnimations();
  initForms();
  initSmoothScroll();
  initResize();

  // Particle + phoenix canvases
  new ParticleCanvas('hero-particles',  65);
  new ParticleCanvas('story-canvas',    45);
  new ParticleCanvas('order-canvas',    38);
  new FooterPhoenix();

  // 3D Viewer
  viewer = new DressViewer();
}

/* ══════════════════════════════════════════════════════
   BOOT — DOMContentLoaded
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Start cursor immediately (before preloader)
  if (!state.mobile) initCursor();

  // GSAP check
  if (typeof gsap === 'undefined') {
    const pre = $('#preloader');
    if (pre) pre.style.display = 'none';
    state.loaded = true;
    setTimeout(startApp, 50);
    return;
  }

  // Launch preloader
  new Preloader().run();
});
