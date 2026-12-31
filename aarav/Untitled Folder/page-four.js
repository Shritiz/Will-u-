(() => {
  const defaults = {
    year: 2027,
    messages: ['Always make time for you', 'Be there when you need me', 'Love you more'],
    buttonText: 'My toast to you',
    fonts: { heading: 'rounded', note: 'classic' },
  };
  const headingFonts = { rounded: 'ui-rounded, system-ui, sans-serif', modern: 'system-ui, sans-serif' };
  const noteFonts = { classic: 'Georgia, serif', literary: 'Palatino, "Book Antiqua", serif', traditional: '"Times New Roman", serif' };
  const timing = { anticipation: 100, recoil: 220, card: 440, textOut: 150, textIn: 280, transition: 490 };
  const byId = id => document.getElementById(id);
  const page = document.querySelector('.promise-page');
  const stage = byId('promise-stage');
  const popper = byId('party-popper');
  const paper = byId('promise-paper');
  const text = byId('promise-text');
  const cue = byId('promise-cue');
  const onward = byId('promise-continue');
  const toast = byId('toast-scene');
  const chapter = byId('promise-chapter');
  const back = byId('promise-back');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toastScene = createToastScene(toast, motion);
  const midnight = byId('midnight-scene');
  const memories = byId('memory-scene');
  const memoryScene = createMemoryScene(memories, motion);
  const confetti = createConfettiEmitter(byId('promise-confetti'), byId('popper-origin'));
  let config = defaults;
  let index = 0;
  let phase = 'ENTERING';

  function createConfettiEmitter(canvas, origin) {
    const ctx = canvas.getContext('2d');
    const colors = ['#fff5d2', '#ffe9a0', '#f6d36f', '#ffffff', '#ddb452'];
    const random = (low, high) => low + Math.random() * (high - low);
    let particles = [];
    let raf = 0;
    let ratio = 1;

    function resize() {
      ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function clear() {
      ctx?.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    function draw(now) {
      clear();
      particles = particles.filter(p => now < p.birth + p.life);
      for (const p of particles) {
        if (now < p.birth) continue;
        const age = now - p.birth;
        const time = age / 1000;
        const drift = (1 - Math.exp(-p.drag * time)) / p.drag;
        ctx.save();
        ctx.translate(p.x + p.vx * drift, p.y + p.vy * drift + .5 * p.gravity * time * time);
        ctx.rotate(p.angle + p.spin * time);
        ctx.globalAlpha = Math.min(1, (1 - age / p.life) * 1.75);
        ctx.fillStyle = ctx.strokeStyle = p.color;
        const s = p.size;
        if (p.kind === 0 || p.kind === 1) {
          ctx.shadowBlur = p.kind === 0 ? 8 : 3;
          ctx.shadowColor = p.color;
          ctx.beginPath(); ctx.arc(0, 0, s * .46, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 2) {
          ctx.fillRect(-s / 2, -s * .31, s, s * .62);
        } else if (p.kind === 3) {
          ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .43, 0); ctx.lineTo(0, s); ctx.lineTo(-s * .43, 0); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(-s, -s / 2); ctx.quadraticCurveTo(0, s, s, -.5 * s); ctx.lineWidth = 1.1; ctx.stroke();
        }
        ctx.restore();
      }
      raf = particles.length ? requestAnimationFrame(draw) : 0;
    }

    function burst() {
      if (!ctx || motion.matches) return;
      const bounds = canvas.getBoundingClientRect();
      const mouth = origin.getBoundingClientRect();
      const spread = Math.PI / 3;
      const speed = Math.min(465, Math.max(245, bounds.height * .49));
      const now = performance.now();
      for (let i = 0; i < 43; i++) {
        const angle = -Math.PI / 2 - .13 + random(-spread / 2, spread / 2);
        const velocity = speed * random(.52, 1.38);
        particles.push({
          x: mouth.left - bounds.left + random(-5, 5), y: mouth.top - bounds.top + random(-3, 3),
          vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity,
          birth: now + (i < 10 ? 0 : random(0, 155)), life: random(705, 1480),
          drag: random(1.05, 1.65), gravity: random(120, 245), spin: random(-8, 8), angle: random(0, Math.PI * 2),
          size: random(1.8, 5.1), color: colors[i % colors.length], kind: i % 9 === 0 ? 4 : i % 4,
        });
      }
      if (!raf) raf = requestAnimationFrame(draw);
    }

    function destroy() {
      observer.disconnect();
      cancelAnimationFrame(raf);
      particles = [];
      clear();
    }
    return { burst, destroy };
  }

  async function animate(el, keyframes, duration, options = {}) {
    if (motion.matches) return;
    try { await el.animate(keyframes, { duration, easing: 'ease-out', ...options }).finished; }
    catch { /* Navigation can cancel a pending animation. */ }
  }

  async function reveal() {
    if (phase !== 'READY') return;
    phase = 'POPPING';
    popper.setAttribute('aria-disabled', 'true');
    cue.textContent = '';
    const first = index === 0;
    await Promise.all([
      animate(popper, [{ translate: '0 0' }, { translate: '0 4px', rotate: '-2deg', scale: '.98' }], timing.anticipation),
      first ? undefined : animate(text, [{ opacity: 1 }, { opacity: 0 }], timing.textOut, { fill: 'forwards' }),
    ]);
    popper.classList.add('opened');
    confetti.burst();
    animate(popper, [{ translate: '0 5px', rotate: '-2deg' }, { translate: '0 -2px', rotate: '1deg', offset: .56 }, { translate: '0 0', rotate: '0deg' }], timing.recoil);
    animate(popper.querySelector('.popper-string'), [{ rotate: '0deg' }, { rotate: '25deg', offset: .27 }, { rotate: '-10deg', offset: .65 }, { rotate: '0deg' }], 360);
    phase = 'REVEALING';

    if (first) {
      paper.hidden = false;
      const lift = byId('popper-origin').getBoundingClientRect().top - paper.getBoundingClientRect().top;
      const rise = animate(paper, [
        { opacity: 0, translate: `0 ${Math.max(0, lift * .74)}px`, scale: '.7' },
        { opacity: 1, translate: '0 -4px', scale: '1.012', offset: .83 },
        { opacity: 1, translate: '0 0', scale: '1' },
      ], timing.card);
      await rise;
    } else {
      text.getAnimations().forEach(animation => animation.cancel());
      animate(paper, [{ translate: '0 0' }, { translate: '0 -4px', offset: .37 }, { translate: '0 0' }], 360);
    }
    text.textContent = config.messages[index];
    byId('promise-count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(config.messages.length).padStart(2, '0')}`;
    phase = 'DISPLAYING';
    await animate(text, [{ opacity: 0 }, { opacity: 1 }], timing.textIn);
    index++;
    if (index === config.messages.length) {
      phase = 'COMPLETED';
      popper.setAttribute('aria-label', 'All promises revealed');
      popper.tabIndex = -1;
      onward.hidden = false;
    } else {
      phase = 'READY';
      popper.setAttribute('aria-disabled', 'false');
      popper.setAttribute('aria-label', `Pop to reveal promise ${index + 1} of ${config.messages.length}`);
      cue.textContent = 'Pop for the next promise';
    }
  }

  async function route() {
    const destination = location.hash;
    if (phase === 'TRANSITIONING') return;
    if (destination === '#memories' && (phase === 'MIDNIGHT' || (phase === 'TOAST' && !byId('toast-continue').hidden))) {
      const previous = phase;
      phase = 'TRANSITIONING';
      if (previous === 'TOAST') await animate(toast, [{ opacity: 1 }, { opacity: 0 }], 330);
      if (location.hash !== '#memories') { phase = previous; route(); return; }
      toastScene.stop();
      toast.hidden = true;
      midnight.hidden = true;
      memories.hidden = false;
      chapter.textContent = '06 / The memories';
      back.textContent = 'Back to the toast';
      back.href = '#toast';
      phase = 'MEMORIES';
      memoryScene.start();
      byId('memory-title').focus({ preventScroll: true });
      return;
    }
    if (destination === '#midnight' && phase === 'MEMORIES' && memoryScene.isComplete()) {
      phase = 'TRANSITIONING';
      await animate(memories, [{ opacity: 1 }, { opacity: 0 }], 330);
      if (location.hash !== '#midnight') { phase = 'MEMORIES'; route(); return; }
      memoryScene.stop();
      memories.hidden = true;
      midnight.hidden = false;
      chapter.textContent = '07 / Midnight';
      back.textContent = 'Back to the memories';
      back.href = '#memories';
      phase = 'MIDNIGHT';
      byId('midnight-title').focus({ preventScroll: true });
      return;
    }
    if (destination === '#toast' && ['COMPLETED', 'MEMORIES', 'MIDNIGHT'].includes(phase)) {
      if (phase === 'COMPLETED') {
        phase = 'TRANSITIONING';
        stage.inert = true;
        await animate(stage, [{ opacity: 1 }, { opacity: 0 }], timing.transition);
        if (location.hash !== '#toast') {
          stage.inert = false;
          phase = 'COMPLETED';
          route();
          return;
        }
      }
      memoryScene.stop();
      memories.hidden = true;
      midnight.hidden = true;
      stage.hidden = true;
      toast.hidden = false;
      chapter.textContent = '05 / The toast';
      back.textContent = 'Back to the promises';
      back.href = '#promises';
      phase = 'TOAST';
      toastScene.start();
      return;
    }
    if (['#toast', '#memories', '#midnight'].includes(destination)) {
      const active = { TOAST: '#toast', MEMORIES: '#memories', MIDNIGHT: '#midnight' }[phase] || '#promises';
      if (destination !== active) history.replaceState(null, '', active);
      return;
    }
    if (['TOAST', 'MEMORIES', 'MIDNIGHT'].includes(phase)) {
      toastScene.stop();
      memoryScene.stop();
      memories.hidden = true;
      midnight.hidden = true;
      toast.hidden = true;
      stage.hidden = false;
      stage.inert = false;
      chapter.textContent = '04 / The promises';
      back.textContent = 'Back to the fireworks';
      back.href = 'page-three.html';
      phase = 'COMPLETED';
      onward.focus({ preventScroll: true });
    }
  }

  async function init() {
    startCelestialSky();
    window.addEventListener('pagehide', event => {
      if (!event.persisted) {
        toastScene.stop();
        memoryScene.stop();
        confetti.destroy();
      }
    });
    window.addEventListener('hashchange', route);
    popper.addEventListener('click', reveal);
    route();
    if (location.protocol !== 'file:') {
      try {
        const response = await fetch('./recipient.json', { cache: 'no-cache', signal: AbortSignal.timeout(3500) });
        if (response.ok) {
          const { name, promises } = await response.json();
          if (typeof name === 'string' && name.trim()) {
            byId('toast-recipient').textContent = name.trim();
            byId('toast-addressee').hidden = false;
          }
          if (promises && typeof promises === 'object') {
            const messages = Array.isArray(promises.messages) ? promises.messages.filter(value => typeof value === 'string' && value.trim()).map(value => value.trim()) : [];
            config = {
              year: /^\d{4}$/.test(String(promises.year)) ? promises.year : defaults.year,
              messages: messages.length ? messages : defaults.messages,
              buttonText: typeof promises.buttonText === 'string' && promises.buttonText.trim() ? promises.buttonText.trim() : defaults.buttonText,
              fonts: promises.fonts ?? defaults.fonts,
            };
          }
        }
      } catch { /* If offline or unconfigured, use the sample promises. */ }
    }
    byId('promise-year').textContent = config.year;
    byId('promise-button-text').textContent = config.buttonText;
    if (Object.hasOwn(headingFonts, config.fonts.heading)) page.style.setProperty('--promise-sans', headingFonts[config.fonts.heading]);
    if (Object.hasOwn(noteFonts, config.fonts.note)) page.style.setProperty('--promise-serif', noteFonts[config.fonts.note]);
    phase = 'READY';
    popper.setAttribute('aria-disabled', 'false');
  }
  init();
})();
