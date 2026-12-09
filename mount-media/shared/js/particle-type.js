
export class ParticleType {
  constructor({ rgb = '217,189,132', mode = 'roots', maxPoints = 1300, duration = 3.2 } = {}) {
    this.rgb = rgb;
    this.mode = mode;            // 'roots': rise from below along curved filaments; 'assemble': converge from a scattered field
    this.maxPoints = maxPoints;
    this.duration = duration;
    this.items = [];
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.seed = 9137;
    const els = [...document.querySelectorAll('[data-particles]')];
    for (const el of els) this.prepare(el);
    if (this.reduced) { els.forEach(el => el.classList.add('formed')); return; }
    this.io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) this.start(e.target);
    }, { rootMargin: '0px 0px -22% 0px' });
    els.forEach(el => this.io.observe(el));
    addEventListener('resize', () => { for (const it of this.items) it.points = null; });
  }

  rand() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; }

  prepare(el) {
    const ink = el.querySelector('.ink') || el;
    if (!ink.dataset.split) {
      const words = ink.textContent.trim().split(/\s+/);
      ink.textContent = '';
      words.forEach((w, i) => {
        const s = document.createElement('span');
        s.textContent = w;
        ink.append(s);
        if (i < words.length - 1) ink.append(' ');
      });
      ink.dataset.split = '1';
    }
  }

  start(el) {
    if (el.dataset.particlesStarted) return;
    el.dataset.particlesStarted = '1';
    this.io.unobserve(el);
    this.items.push({ el, born: performance.now() / 1000, points: null, done: false });
    setTimeout(() => el.classList.add('formed'), this.duration * 650);
  }

  sample(it) {
    const el = it.el, ink = el.querySelector('.ink') || el;
    const box = el.getBoundingClientRect();
    const cs = getComputedStyle(ink);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = Math.ceil(box.width), h = Math.ceil(box.height);
    if (!w || !h) return [];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'middle';
    for (const s of ink.querySelectorAll('span')) {
      for (const r of s.getClientRects()) g.fillText(s.textContent, r.left - box.left, r.top - box.top + r.height * 0.54);
    }
    const data = g.getImageData(0, 0, w, h).data;
    let step = 2, pts = [];
    for (;;) {
      pts = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
        const a = data[(y * w + x) * 4 + 3];
        if (a > 90) pts.push(x, y);
      }
      if (pts.length / 2 <= this.maxPoints || step > 6) break;
      step++;
    }
    const out = [];
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1];
      let sx, sy;
      if (this.mode === 'roots') { sx = x * 0.35 + w * 0.1 * this.rand(); sy = h + 120 + this.rand() * 220; }
      else { sx = (this.rand() * 1.6 - 0.3) * w; sy = (this.rand() * 3 - 1) * h; }
      out.push({ x, y, sx, sy, k: this.rand(), d: this.mode === 'roots' ? this.rand() * 0.9 + (h - y) / h * 0.3 : (x / w) * 0.9 + this.rand() * 0.25, vx: 0, vy: 0, ox: 0, oy: 0 });
    }
    return out;
  }

  get active() { return this.items.some(it => !it.done); }

  draw(ctx, now, pointer, glow) {
    if (this.reduced) return;
    const t = now / 1000;
    ctx.globalCompositeOperation = 'lighter';
    for (const it of this.items) {
      if (it.done) continue;
      const age = t - it.born;
      const box = it.el.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) { if (age > this.duration + 2.5) it.done = true; continue; }
      if (!it.points) it.points = this.sample(it);
      const fade = Math.max(0, 1 - Math.max(0, age - this.duration - 0.6) / 2.2);
      if (fade <= 0) { it.done = true; it.points = null; continue; }
      for (const p of it.points) {
        let v = Math.max(0, Math.min(1, (age - p.d * 0.9) / (this.duration * 0.55)));
        if (v <= 0) continue;
        const u = v * v * (3 - 2 * v);
        let x, y;
        if (this.mode === 'roots') {
          const bend = Math.sin(u * Math.PI) * (18 + p.k * 26) * Math.sin(p.k * 40 + u * 6);
          x = p.sx + (p.x - p.sx) * u + bend; y = p.sy + (p.y - p.sy) * u;
        } else {
          x = p.sx + (p.x - p.sx) * u; y = p.sy + (p.y - p.sy) * u;
          if (u < 1) y += Math.sin(t * 9 + p.k * 50) * (1 - u) * 3;
        }
        if (pointer && u > 0.6) {
          const dx = box.left + x + p.ox - pointer.x, dy = box.top + y + p.oy - pointer.y, d2 = dx * dx + dy * dy;
          if (d2 < 4900 && d2 > 0.01) { const f = (4900 - d2) / 4900 * 1.6 / Math.sqrt(d2); p.vx += dx * f; p.vy += dy * f; }
        }
        p.vx *= 0.86; p.vy *= 0.86; p.ox = (p.ox + p.vx) * 0.93; p.oy = (p.oy + p.vy) * 0.93;
        const a = (0.25 + 0.55 * u) * fade;
        ctx.fillStyle = `rgba(${this.rgb},${a})`;
        ctx.fillRect(box.left + x + p.ox, box.top + y + p.oy, 1.3, 1.3);
        if (glow && u < 0.98 && p.k < 0.04) glow(box.left + x, box.top + y, 5, this.rgb, 0.35 * fade);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

export function touchType(canvas, { text, rgb = '217,189,132', font = '500 64px "Cormorant Garamond", serif', step = 3 } = {}) {
  const ctx = canvas.getContext('2d');
  const reducedQ = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, DPR = 1, pts = [], ptr = null, running = false, visible = false, last = 0;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; DPR = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const g = off.getContext('2d', { willReadFrequently: true });
    let size = parseFloat(font.match(/(\d+)px/)[1]);
    g.font = font; while (g.measureText(text).width > W * 0.92 && size > 18) { size -= 2; g.font = font.replace(/\d+px/, size + 'px'); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2);
    const d = g.getImageData(0, 0, W, H).data; pts = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 100)
      pts.push({ hx: x, hy: y, x: x + (Math.random() - .5) * W * .6, y: H + Math.random() * H, vx: 0, vy: 0, k: Math.random() });
  }
  function draw(now) {
    const reduced = reducedQ.matches || document.body.classList.contains('still');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      if (reduced) { p.x = p.hx; p.y = p.hy; }
      else {
        p.vx += (p.hx - p.x) * .018; p.vy += (p.hy - p.y) * .018;
        if (ptr) { const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 3600 && d2 > .01) { const f = (3600 - d2) / 3600 * 2.4 / Math.sqrt(d2); p.vx += dx * f; p.vy += dy * f; } }
        p.vx *= .88; p.vy *= .88; p.x += p.vx; p.y += p.vy + Math.sin(now * .001 + p.k * 30) * .05;
      }
      ctx.fillStyle = `rgba(${rgb},${.55 + p.k * .4})`; ctx.fillRect(p.x, p.y, 1.4, 1.4);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function loop(now) { if (!visible) { running = false; return; } if (now - last >= 33) { draw(now); last = now; } requestAnimationFrame(loop); }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !running) { running = true; requestAnimationFrame(loop); } }).observe(canvas);
  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointermove', e => { ptr = pos(e); });
  canvas.addEventListener('pointerleave', () => { ptr = null; });
  canvas.addEventListener('pointerdown', e => { const q = pos(e); for (const p of pts) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 160) { p.vx += dx / d * 14; p.vy += dy / d * 14; } } });
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout); layout();
}
