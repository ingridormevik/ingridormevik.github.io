
export async function initGeo(canvas, listEl) {
  const data = await fetch('data/audience_geography.json').then(r => r.json());
  const ds = data.datasets[0], O = data.origin;
  const ctx = canvas.getContext('2d');
  const reducedQ = matchMedia('(prefers-reduced-motion: reduce)');
  const ext = { lon0: -12, lon1: 72, lat0: 44, lat1: 70 };
  let W = 0, H = 0, DPR = 1, active = null, visible = false, running = false, t0 = performance.now();
  const P = (lat, lon) => [(lon - ext.lon0) / (ext.lon1 - ext.lon0) * W, (ext.lat1 - lat) / (ext.lat1 - ext.lat0) * H];

  listEl.innerHTML = ds.countries.map(c => `<li>${c.name}: ${c.share}%</li>`).join('') +
    `<li>Not itemised in the capture: ${ds.unitemised}%</li>`;

  const motes = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), k: Math.random() }));
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; DPR = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  }
  function draw(now) {
    const reduced = reducedQ.matches || document.body.classList.contains('still');
    const t = reduced ? 0 : (now - t0) / 1000;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(143,208,255,.07)'; ctx.lineWidth = 1;
    for (let lon = -10; lon <= 70; lon += 10) { const [x] = P(0, lon); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let lat = 45; lat <= 70; lat += 5) { const [, y] = P(lat, 0); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const x = (m.x + Math.sin(t * .05 + m.k * 9) * .01) * W, y = (m.y + Math.cos(t * .04 + m.k * 7) * .01) * H;
      ctx.fillStyle = `rgba(199,179,255,${.05 + m.k * .1})`; ctx.fillRect(x, y, 1.2, 1.2);
    }
    const [ox, oy] = P(O.lat, O.lon);
    for (const c of ds.countries) {
      const [x, y] = P(c.lat, c.lon), w = .6 + c.share * .32, on = active === c;
      const mx = (ox + x) / 2, my = Math.min(oy, y) - 40 - Math.abs(x - ox) * .12;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx, my, x, y);
      ctx.strokeStyle = `rgba(${on ? '255,180,90' : '143,208,255'},${on ? .8 : .45})`; ctx.lineWidth = w; ctx.stroke();
      if (!reduced) for (let i = 0; i < 3; i++) {
        const u = (t * .18 + i / 3 + c.share * .01) % 1, a = 1 - u;
        const px = (1 - u) * (1 - u) * ox + 2 * (1 - u) * u * mx + u * u * x, py = (1 - u) * (1 - u) * oy + 2 * (1 - u) * u * my + u * u * y;
        ctx.fillStyle = `rgba(214,236,255,${.6 * a})`; ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 6.283); ctx.fill();
      }
      const r = 4 + Math.sqrt(c.share) * 3.2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      g.addColorStop(0, `rgba(${on ? '255,180,90' : '143,208,255'},.9)`); g.addColorStop(1, 'rgba(143,208,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 6.283); ctx.fill();
      ctx.font = `${on ? 500 : 400} 13px ui-monospace, Consolas, monospace`; ctx.fillStyle = on ? '#ffb45a' : '#c9d8ea';
      ctx.fillText(`${c.name}  ${c.share}%`, x + r + 8, y + 4);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffb45a'; ctx.beginPath(); ctx.arc(ox, oy, 3, 0, 6.283); ctx.fill();
    ctx.font = '12px ui-monospace, Consolas, monospace'; ctx.fillStyle = '#93a3b8'; ctx.fillText('Bergen', ox - 52, oy + 4);
    ctx.fillText(`not itemised ${ds.unitemised}%`, 12, H - 14);
  }
  function loop(now) { if (!visible) { running = false; return; } draw(now); requestAnimationFrame(loop); }
  function pick(e) {
    const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    active = ds.countries.find(c => { const [x, y] = P(c.lat, c.lon); return Math.hypot(mx - x, my - y) < 28; }) || null;
    if (reducedQ.matches) draw(performance.now());
  }
  canvas.addEventListener('pointermove', pick);
  canvas.addEventListener('pointerdown', pick);
  canvas.addEventListener('pointerleave', () => { active = null; });
  addEventListener('resize', () => { resize(); draw(performance.now()); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !running) { running = true; requestAnimationFrame(loop); } }).observe(canvas);
  resize(); draw(performance.now());
}
