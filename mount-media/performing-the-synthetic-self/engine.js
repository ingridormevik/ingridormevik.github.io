
import { ParticleType } from '../shared/js/particle-type.js';

let BLUE = '127,200,255', WARM = '255,180,90', PALE = '214,226,240';
const MOODS = {
  synthetic:   { net: [127, 200, 255], warm: [255, 180, 90] },
  community:   { net: [150, 185, 255], warm: [255, 165, 120] },
  stigma:      { net: [120, 160, 220], warm: [255, 150, 80] },
  circulation: { net: [185, 170, 255], warm: [255, 185, 100] },
  intimacy:    { net: [225, 170, 230], warm: [255, 165, 140] },
  heritage:    { net: [150, 210, 175], warm: [232, 200, 130] },
  studio:      { net: [127, 200, 255], warm: [255, 150, 60] },
};
let net = [...MOODS.synthetic.net], warm = [...MOODS.synthetic.warm], mood = MOODS.synthetic;
const q = a => a.map(v => Math.min(255, Math.round(v / 8) * 8)).join(',');
function readMood() {
  const y = innerHeight / 2;
  for (const s of document.querySelectorAll('[data-mood]')) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) { mood = MOODS[s.dataset.mood] || mood; return; } }
}
addEventListener('scroll', () => requestAnimationFrame(readMood), { passive: true });
function stepMood(dt) {
  const k = reduced ? 1 : Math.min(1, dt * 1.2);
  for (let i = 0; i < 3; i++) { net[i] += (mood.net[i] - net[i]) * k; warm[i] += (mood.warm[i] - warm[i]) * k; }
  BLUE = q(net); WARM = q(warm); PALE = q(net.map(v => v * .45 + 140));
}
const c = document.getElementById('engine');
const ctx = c.getContext('2d');
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 0, H = 0, DPR = 1, last = 0, t = 0, pointer = null;
let seed = 2718;
const R = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

const sprites = new Map();
function glow(x, y, r, rgb, a) {
  if (r <= 0 || a <= 0) return;
  let s = sprites.get(rgb);
  if (!s) {
    s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.2, `rgba(${rgb},.38)`);
    gr.addColorStop(.6, `rgba(${rgb},.05)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); sprites.set(rgb, s);
  }
  ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
}

let nodes = [];
const candles = Array.from({ length: 7 }, () => ({ x: R(), y: .78 + R() * .2, k: R() }));
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 1.25);
  c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
  const n = Math.round(Math.min(150, W * H / 9000));
  nodes = Array.from({ length: n }, () => {
    let x = R(); x = x < .5 ? x * .62 : 1 - (1 - x) * .62;
    return { x: x * W, y: R() * H, vx: (R() - .5) * 8, vy: (R() - .5) * 8, z: R() };
  });
}

function frame(now, dt) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  stepMood(dt);
  const depth = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const blueA = .9 - depth * .5, warmA = .25 + depth * .6;

  ctx.globalCompositeOperation = 'lighter';
  for (const k of candles) {
    const flick = reduced ? 1 : .85 + .15 * Math.sin(t * (3 + k.k * 4) + k.k * 20) * Math.sin(t * 1.7 + k.k * 9);
    glow(k.x * W, k.y * H, 90 + k.k * 120, WARM, .07 * warmA * flick);
    glow(k.x * W, k.y * H, 6, WARM, .35 * warmA * flick);
  }

  for (const p of nodes) {
    if (!reduced) {
      if (pointer) {
        const dx = pointer.x - p.x, dy = pointer.y - p.y, d = Math.hypot(dx, dy);
        if (d < 260 && d > 1) { p.vx += dx / d * 14 * dt; p.vy += dy / d * 14 * dt; }
      }
      p.vx *= .985; p.vy *= .985;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
  }
  const maxD = 110, maxD2 = maxD * maxD;
  ctx.lineWidth = .5;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 > maxD2) continue;
      ctx.strokeStyle = `rgba(${BLUE},${(1 - d2 / maxD2) * .2 * blueA})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (const p of nodes) {
    ctx.fillStyle = `rgba(${PALE},${(.18 + p.z * .4) * blueA})`;
    ctx.fillRect(p.x - .7, p.y - .7, 1.4, 1.4);
    if (p.z > .93) glow(p.x, p.y, 7, BLUE, .4 * blueA);
  }
  ctx.globalCompositeOperation = 'source-over';
  type.draw(ctx, now, pointer, glow);
}

const type = new ParticleType({ rgb: BLUE, mode: 'assemble', duration: 2.8 });

function loop(now) {
  const dt = Math.min(.06, (now - last) / 1000);
  if (!document.hidden && now - last >= 33) { t += dt; frame(now, dt); last = now; }
  else if (document.hidden) last = now;
  requestAnimationFrame(loop);
}

addEventListener('resize', () => { resize(); if (reduced) frame(performance.now(), 0); });
addEventListener('pointermove', e => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
document.addEventListener('pointerleave', () => { pointer = null; });
addEventListener('pointerdown', e => {
  if (e.target.closest('a,button,video,iframe,figure')) return;
  for (const p of nodes) { const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy); if (d < 220 && d > 1) { p.vx += dx / d * 40; p.vy += dy / d * 40; } }
  if (reduced) frame(performance.now(), 0);
});
addEventListener('engine-still', e => { reduced = e.detail || matchMedia('(prefers-reduced-motion: reduce)').matches; type.reduced = reduced; if (reduced) document.querySelectorAll('[data-particles]').forEach(el => el.classList.add('formed')); });

resize();
if (reduced) { frame(performance.now(), 0); addEventListener('scroll', () => requestAnimationFrame(n => frame(n, 0)), { passive: true }); }
else requestAnimationFrame(loop);
