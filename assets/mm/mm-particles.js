// Mount Media particles (homepage, 10 Dec 2026 preview). The drifting gold and fjord-blue particles, their threads and the slow fog are
// the July 2026 homepage's own (script.js, d42f80a), unchanged in colour, count and motion. Added: they give way to the mouse or a finger
// and reach towards it with a few thin threads; everything stops while the tab is hidden; with reduced motion it is drawn once.
(function () {
  var canvas = document.getElementById('mm-particles');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d'), W, H, dpr, particles = [], fogLayers = [], raf = 0;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pointer = { x: -1e4, y: -1e4, on: 0 };
  function rand(a, b) { return a + Math.random() * (b - a); }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); init();
  }
  function init() {
    particles = []; fogLayers = [];
    var count = Math.max(20, Math.min(55, Math.floor(W / 28)));
    for (var i = 0; i < count; i++) particles.push({ x: rand(0, W), y: rand(0, H), vx: rand(-.12, .12), vy: rand(-.08, .08), r: rand(.4, 1.8), a: rand(.15, .55), hue: Math.random() < .35 ? 'gold' : 'blue', ox: 0, oy: 0 });
    var fogCount = Math.max(4, Math.min(9, Math.floor(W / 200)));
    for (var j = 0; j < fogCount; j++) fogLayers.push({ x: rand(0, W), y: rand(H * .1, H * .7), rx: rand(180, 420), ry: rand(80, 220), a: rand(.018, .042), vx: rand(-.06, .06), vy: rand(-.025, .025) });
  }
  function frame() {
    raf = 0; ctx.clearRect(0, 0, W, H);
    fogLayers.forEach(function (f) {
      if (!reduced) { f.x += f.vx; f.y += f.vy; if (f.x < -f.rx * 2) f.x = W + f.rx; if (f.x > W + f.rx * 2) f.x = -f.rx; if (f.y < -f.ry * 2) f.y = H + f.ry; if (f.y > H + f.ry * 2) f.y = -f.ry; }
      var m = Math.max(f.rx, f.ry), g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, m);
      g.addColorStop(0, 'rgba(196,151,42,' + f.a + ')'); g.addColorStop(.5, 'rgba(15,40,90,' + f.a * .6 + ')'); g.addColorStop(1, 'rgba(8,14,26,0)');
      ctx.save(); ctx.scale(f.rx / m, f.ry / m); ctx.beginPath(); ctx.arc(f.x * m / f.rx, f.y * m / f.ry, m, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    });
    pointer.on *= .96;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!reduced) {
        p.x += p.vx; p.y += p.vy; if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        var dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;   // give way softly, return slowly
        if (d2 < 140 * 140 && pointer.on > .05) { var d = Math.sqrt(d2) || 1, k = (1 - d / 140) * 1.4 * pointer.on; p.ox += dx / d * k; p.oy += dy / d * k; }
        p.ox *= .94; p.oy *= .94;
      }
      var px = p.x + p.ox, py = p.y + p.oy;
      for (var j = i + 1; j < particles.length; j++) {
        var q = particles[j], ex = px - q.x - q.ox, ey = py - q.y - q.oy, dd = Math.sqrt(ex * ex + ey * ey);
        if (dd < 160) { var al = (1 - dd / 160) * .07; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(q.x + q.ox, q.y + q.oy); ctx.strokeStyle = p.hue === 'gold' ? 'rgba(196,151,42,' + al + ')' : 'rgba(80,130,200,' + al + ')'; ctx.lineWidth = .5; ctx.stroke(); }
      }
      var fx = px - pointer.x, fy = py - pointer.y, fd = Math.sqrt(fx * fx + fy * fy);   // threads that reach towards the hand
      if (fd < 220 && pointer.on > .05) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(pointer.x, pointer.y); ctx.strokeStyle = 'rgba(220,175,80,' + (1 - fd / 220) * .16 * pointer.on + ')'; ctx.lineWidth = .5; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fillStyle = p.hue === 'gold' ? 'rgba(220,175,80,' + p.a + ')' : 'rgba(160,200,255,' + p.a + ')'; ctx.fill();
    }
    if (!reduced && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function setP(x, y) { pointer.x = x; pointer.y = y; pointer.on = 1; }
  addEventListener('pointermove', function (e) { setP(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) setP(t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) setP(t.clientX, t.clientY); }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !raf && !reduced) raf = requestAnimationFrame(frame); });
  addEventListener('resize', function () { resize(); if (reduced) frame(); });
  resize(); frame();
})();
