
document.documentElement.classList.add('js');
if (new URLSearchParams(location.search).has('review')) document.body.classList.add('review');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealIO = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

document.querySelectorAll('.film[data-src]').forEach(fig => {
  const btn = fig.querySelector('button.play');
  const load = () => {
    const v = document.createElement('video');
    v.src = fig.dataset.src; v.controls = true; v.playsInline = true; v.preload = 'auto';
    if (fig.dataset.poster) v.poster = fig.dataset.poster;
    v.setAttribute('aria-label', fig.dataset.label || 'Film');
    (fig.dataset.tracks || '').split(',').filter(Boolean).forEach((spec, i) => {
      const [src, lang, label] = spec.split('|');
      const tr = document.createElement('track');
      Object.assign(tr, { kind: 'subtitles', src, srclang: lang, label, default: i === 0 });
      v.append(tr);
    });
    fig.querySelector('img')?.replaceWith(v);
    btn?.remove();
    v.play().catch(() => {});
    v.focus();
  };
  btn?.addEventListener('click', load);
});

const loopIO = new IntersectionObserver(es => {
  for (const e of es) {
    const v = e.target;
    if (e.isIntersecting && !reduced) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }
}, { threshold: 0.25 });
document.querySelectorAll('video.loop[data-src]').forEach(v => loopIO.observe(v));

const soundBtn = document.querySelector('[data-sound-toggle]');
if (soundBtn) {
  const layers = (document.body.dataset.sound || '').split(',').filter(Boolean);
  let ac = null, gains = [], panner = null, on = false;
  const depth = () => Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const mix = () => {
    if (!ac) return;
    const d = depth(), n = gains.length;
    gains.forEach((g, i) => {
      const centre = n === 1 ? 0 : i / (n - 1);
      const level = Math.max(0, 1 - Math.abs(d - centre) * 1.6) * 0.22;
      g.gain.setTargetAtTime(on ? level : 0, ac.currentTime, 0.6);
    });
  };
  const init = async () => {
    ac = new AudioContext();
    panner = ac.createStereoPanner();
    panner.connect(ac.destination);
    for (const url of layers) {
      const g = ac.createGain(); g.gain.value = 0; g.connect(panner); gains.push(g);
      fetch(url).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => {
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(g); s.start();
      }).catch(() => {});
    }
    addEventListener('scroll', mix, { passive: true });
    addEventListener('pointermove', e => { panner.pan.setTargetAtTime((e.clientX / innerWidth - 0.5) * 0.5, ac.currentTime, 0.3); });
  };
  soundBtn.addEventListener('click', async () => {
    on = !on;
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.textContent = on ? soundBtn.dataset.on : soundBtn.dataset.off;
    if (on && !ac) await init();
    if (ac?.state === 'suspended') await ac.resume();
    mix();
  });
}

const motionBtn = document.querySelector('[data-motion-toggle]');
if (motionBtn) {
  motionBtn.addEventListener('click', () => {
    const still = document.body.classList.toggle('still');
    motionBtn.setAttribute('aria-pressed', String(still));
    motionBtn.textContent = still ? motionBtn.dataset.on : motionBtn.dataset.off;
    dispatchEvent(new CustomEvent('engine-still', { detail: still }));
  });
}

document.querySelectorAll('figure.evolution').forEach(fig => {
  const imgs = [...fig.querySelectorAll('.evo-stage img')];
  const range = fig.querySelector('input[type=range]');
  const label = fig.querySelector('.evo-label');
  const show = i => {
    imgs.forEach((im, k) => { if (k === i) { im.loading = 'eager'; im.hidden = false; } else im.hidden = true; });
    const im = imgs[i];
    label.innerHTML = `<time>${im.dataset.date}</time> ${im.dataset.text}`;
    range.setAttribute('aria-valuetext', `${im.dataset.date}: ${im.dataset.text}`);
    if (imgs[i + 1]) imgs[i + 1].loading = 'eager'; // the next version is ready before it is needed
  };
  range.addEventListener('input', () => show(+range.value - 1));
});

document.querySelectorAll('figure.perspectives').forEach(fig => {
  const stage = fig.querySelector('.persp-stage'), line = fig.querySelector('.persp-line');
  const btns = [...fig.querySelectorAll('.persp-choices button')];
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    stage.dataset.view = i; line.textContent = b.dataset.line;
  }));
});

document.querySelectorAll('.stillness').forEach(box => {
  const lines = [...box.querySelectorAll('.still-line')];
  let visible = false, since = performance.now(), timer = null;
  const reset = () => { since = performance.now(); lines.forEach(l => l.classList.remove('shown')); };
  const tick = () => {
    const s = (performance.now() - since) / 1000;
    lines.forEach(l => l.classList.toggle('shown', s >= +l.dataset.after));
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; reset(); clearInterval(timer);
    if (visible) timer = setInterval(tick, 500);
  }, { threshold: 0.6 }).observe(box);
  ['scroll', 'pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev =>
    addEventListener(ev, () => { if (visible) reset(); }, { passive: true }));
});
