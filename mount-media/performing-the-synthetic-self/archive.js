
const reducedQ = matchMedia('(prefers-reduced-motion: reduce)');

function sampleInto(img, canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return null;
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
  const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(w / iw, h / ih);
  const sw = w / s, sh = h / s, sx = (iw - sw) / 2, sy = (ih - sh) / 2;
  const cols = 110, rows = Math.round(cols * h / w);
  const off = document.createElement('canvas'); off.width = cols; off.height = rows;
  const g = off.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const d = g.getImageData(0, 0, cols, rows).data, pts = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
    if (l > .12) pts.push({ x: (x + .5) / cols * w, y: (y + .5) / rows * h, l, k: Math.random() });
  }
  return { pts, w, h, DPR };
}

export function initArchive() {
  document.querySelectorAll('figure.record').forEach(fig => {
    const img = fig.querySelector('img');
    if (!img) return;
    const holder = img.parentElement;
    holder.style.position = 'relative';
    const c = document.createElement('canvas');
    c.className = 'synthetic-layer'; c.setAttribute('aria-hidden', 'true');
    holder.append(c);
    const ctx = c.getContext('2d');
    let data = null, mix = 0, target = 0, raf = 0, t0 = performance.now();
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-pressed', 'false');
    const label = fig.querySelector('figcaption')?.textContent?.trim() || 'Archive record';
    fig.setAttribute('aria-label', label + '. Press to show the synthetic layer.');

    const draw = now => {
      const reduced = reducedQ.matches || document.body.classList.contains('still');
      mix += (target - mix) * (reduced ? 1 : .08);
      if (!data) data = sampleInto(img, c);
      if (!data) return;
      const { pts, w, h, DPR } = data, t = (now - t0) / 1000;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = `rgba(5,7,11,${mix * .82})`; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of pts) {
        const drift = reduced ? 0 : (1 - mix) * 18 * (p.k - .5);
        const a = mix * (.25 + p.l * .75);
        if (a < .02) continue;
        ctx.fillStyle = `rgba(${p.l > .7 ? '214,236,255' : '127,200,255'},${a})`;
        const r = .6 + p.l * 1.6;
        ctx.fillRect(p.x + drift + (reduced ? 0 : Math.sin(t * 2 + p.k * 40) * .4 * mix), p.y - drift, r, r);
      }
      if (!reduced && mix > .02 && mix < .98) {
        const y = h * (1 - mix);
        ctx.fillStyle = 'rgba(143,208,255,.5)'; ctx.fillRect(0, y, w, 1);
      }
      ctx.globalCompositeOperation = 'source-over';
      c.style.opacity = mix > .005 ? 1 : 0;
      if (Math.abs(target - mix) > .002 || (target > 0 && !reduced)) raf = requestAnimationFrame(draw);
      else raf = 0;
    };
    const set = on => {
      target = on ? 1 : 0;
      fig.setAttribute('aria-pressed', String(on));
      fig.classList.toggle('crossed', on);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    fig.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(true); });
    fig.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') set(false); });
    fig.addEventListener('click', e => { if (e.target.closest('a')) return; set(target === 0); });
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(target === 0); } });
    addEventListener('resize', () => { data = null; });
    new IntersectionObserver(es => { if (!es[0].isIntersecting && target) set(false); }).observe(fig);
  });
}
