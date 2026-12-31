(() => {
  const defaults = {
    mode: 'manual',
    wishes: ['beautiful beginning', 'keep shining', 'dreamy days ahead'],
  };
  const names = ['Lavender star rocket', 'Pink celebration rocket', 'Purple and gold spiral rocket'];
  const angles = [-32, 0, 30];
  const state = { idle: 'IDLE', ignition: 'IGNITING', flight: 'ASCENDING', burst: 'EXPLODING', done: 'COMPLETED' };
  const bouquet = document.getElementById('bouquet');
  const wish = document.getElementById('firework-wish');
  const help = document.getElementById('firework-help');
  const onward = document.getElementById('firework-continue');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('firework-sparks');
  const ctx = canvas.getContext('2d');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const range = (low, high) => low + Math.random() * (high - low);
  const sparkColors = ['255, 249, 228', '255, 221, 151', '255, 240, 189', '248, 249, 255'];
  const star = (x, y, r) => `<path d="M${x} ${y-r}q${r*.16} ${r*.84} ${r} ${r}q${-r*.84} ${r*.16} ${-r} ${r}q${-r*.16} ${-r*.84} ${-r} ${-r}q${r*.84} ${-r*.16} ${r} ${-r}Z"/>`;
  let config = defaults;
  let next = 0;
  let busy = true;

  function rocketArt(i) {
    const id = `rocket-${i}`;
    const [dark, light, base] = [['#523985','#d6bcf6','#906cd1'],['#9c305b','#ffacbe','#ed6384'],['#514193','#c1aef2','#876cce']][i];
    const stars = i === 0
      ? [[39,68,8],[50,91,5],[28,105,6],[45,128,9],[30,145,3],[52,143,3],[33,81,2],[48,109,2]]
      : [[39,73,12],[48,108,7],[33,126,10],[49,140,4]];
    const pattern = i === 2
      ? `<g clip-path="url(#${id}-clip)" fill="url(#${id}-stripe)">${Array.from({length: 5}, (_, n) => `<path d="M20 ${52+n*25}Q40 ${48+n*25} 63 ${34+n*25}v10Q40 ${59+n*25} 20 ${62+n*25}Z"/>`).join('')}</g>`
      : `<g fill="#fff0bf" opacity=".94">${stars.map(([x,y,r]) => star(x,y,r)).join('')}<circle cx="52" cy="69" r="1.4"/><circle cx="28" cy="92" r="1.2"/><circle cx="43" cy="146" r="1.25"/></g>`;
    return `<svg viewBox="0 0 80 260" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-paper"><stop stop-color="${dark}"/><stop offset=".31" stop-color="${light}"/><stop offset=".52" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
        <linearGradient id="${id}-cap" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".62" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
        <linearGradient id="${id}-foil" x2="0" y2="1"><stop stop-color="#e1a34b"/><stop offset=".26" stop-color="#fff1a8"/><stop offset=".62" stop-color="#eac36e"/><stop offset="1" stop-color="#a86632"/></linearGradient>
        <linearGradient id="${id}-stripe"><stop stop-color="#b0813b"/><stop offset=".34" stop-color="#fff0a0"/><stop offset="1" stop-color="#c49239"/></linearGradient>
        <clipPath id="${id}-clip"><rect x="22" y="43" width="36" height="115" rx="4"/></clipPath>
      </defs>
      <path d="M40 151V258" stroke="#bf955b" stroke-width="3.2" stroke-linecap="round"/><path d="M39.6 153V257" stroke="#ffedbb" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="22" y="43" width="36" height="115" rx="4" fill="url(#${id}-paper)"/>
      ${pattern}
      <path d="M40 13 58 44Q40 48 22 44Z" fill="url(#${id}-cap)"/>
      <path d="M40 13 46 45l12-1Z" fill="${dark}" opacity=".28"/>
      <rect x="20" y="43" width="40" height="9" rx="2.7" fill="url(#${id}-foil)"/>
      <rect x="20" y="151" width="40" height="8" rx="2.5" fill="url(#${id}-foil)"/>
    </svg>`;
  }

  const rockets = names.map((name, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bouquet-rocket';
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-disabled', 'true');
    button.tabIndex = -1;
    button.style.setProperty('--angle', `${angles[i]}deg`);
    button.style.setProperty('--rocket-scale', i === 1 ? '1' : i === 0 ? '.98' : '.95');
    button.innerHTML = rocketArt(i);
    bouquet.append(button);
    const rocket = { button, state: state.idle, i };
    button.addEventListener('click', () => {
      if (config.mode === 'manual') launch(rocket);
    });
    return rocket;
  });

  const bow = document.createElement('span');
  bow.className = 'bouquet-bow';
  bow.setAttribute('aria-hidden', 'true');
  bow.innerHTML = `<svg viewBox="0 0 124 79" aria-hidden="true"><defs>
    <linearGradient id="bow-gold" x2=".26" y2="1"><stop stop-color="#fff0ae"/><stop offset=".4" stop-color="#f6cc73"/><stop offset=".73" stop-color="#bd7937"/><stop offset="1" stop-color="#f4bd66"/></linearGradient>
    <linearGradient id="bow-fold" x2="0" y2="1"><stop stop-color="#8f512b"/><stop offset="1" stop-color="#e3a84f"/></linearGradient></defs>
    <path fill="url(#bow-gold)" d="M57 32Q51 55 23 71l17-3 3 10q20-23 23-44h-9m9 0q5 19 29 36l-7-1-4 9Q64 59 59 35Z"/>
    <path fill="url(#bow-gold)" d="M59 25C42 6 12 2 9 19 3 46 34 54 58 35l7-6m-3-4C78 5 110 3 115 18c9 24-20 34-52 18l-4-8"/>
    <path fill="url(#bow-fold)" d="M56 31C39 18 21 14 19 23c-2 10 16 15 37 8m10 0c17-14 35-20 38-10s-16 17-38 10"/>
    <path stroke="#fff0af" stroke-opacity=".7" fill="none" d="M16 16q12-10 33 7m26-1q23-12 33-7M52 48q-7 12-16 17"/>
    <rect x="54" y="23" width="16" height="18" rx="5" fill="url(#bow-gold)"/></svg>`;
  bouquet.append(bow);

  const particles = [];
  let frameId = 0;
  let pixelRatio;
  function resize() {
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * pixelRatio);
    canvas.height = Math.round(canvas.clientHeight * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  function addSpark(x, y, vx, vy, life, size, drag = 1.4, gravity = 12) {
    particles.push({ x, y, vx, vy, life, size, drag, gravity, birth: performance.now(), color: sparkColors[Math.floor(range(0, sparkColors.length))], phase: range(0, 6.3) });
    if (!frameId) frameId = requestAnimationFrame(drawSparks);
  }
  function drawSparks(now) {
    ctx.clearRect(0, 0, canvas.width / pixelRatio, canvas.height / pixelRatio);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = Math.max(0, now - p.birth);
      if (age >= p.life) { particles.splice(i, 1); continue; }
      const t = age / 1000;
      const distance = (1 - Math.exp(-p.drag * t)) / p.drag;
      const x = p.x + p.vx * distance;
      const y = p.y + p.vy * distance + .5 * p.gravity * t * t;
      const alpha = Math.pow(1 - age / p.life, .75) * (.77 + .23 * Math.sin(t * 18 + p.phase));
      ctx.fillStyle = `rgba(${p.color},${alpha * .13})`;
      ctx.beginPath(); ctx.arc(x, y, p.size * 2.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${p.color},${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    frameId = particles.length ? requestAnimationFrame(drawSparks) : 0;
  }

  function trajectory(rocket) {
    const stage = canvas.getBoundingClientRect();
    const anchor = bouquet.getBoundingClientRect();
    const a = { x: anchor.x - stage.x, y: anchor.y - stage.y };
    const theta = angles[rocket.i] * Math.PI / 180;
    const length = rocket.button.offsetHeight * 247 / 260 * (rocket.i === 1 ? 1 : rocket.i === 0 ? .98 : .95);
    const tip = { x: a.x + Math.sin(theta) * length, y: a.y - Math.cos(theta) * length };
    const end = { x: stage.width * [.20, .50, .80][rocket.i], y: Math.max(66, stage.height * [.135, .12, .135][rocket.i]) };
    return { a, tip, end, theta, length };
  }

  function explode({ x, y }) {
    const size = Math.max(29, Math.min(61, canvas.clientWidth * .11, canvas.clientHeight * .10));
    const count = reduced.matches ? 17 : 77;
    addSpark(x, y, 0, 0, 190, reduced.matches ? 3 : 7);
    for (let i = 0; i < count; i++) {
      const angle = i / count * 2 * Math.PI + range(-.085, .085);
      const speed = size * range(.78, 2.2);
      addSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
        range(reduced.matches ? 200 : 570, reduced.matches ? 370 : 1450), range(.6, 1.65), 1.65, 14);
    }
  }

  function fly(rocket) {
    if (reduced.matches) return sleep(120).then(() => trajectory(rocket).end);
    return new Promise(resolve => {
      let started;
      let last = -50;
      function frame(now) {
        started ??= now;
        const elapsed = now - started;
        const t = Math.min(1, elapsed / 500);
        const travel = t * t * (.76 + .24 * t);
        const { a, tip, end, theta, length } = trajectory(rocket);
        const dx = end.x - tip.x, dy = end.y - tip.y;
        // Match the initial tangent to the rocket's angle, then steer toward the burst.
        const handle = Math.hypot(dx, dy) * .65;
        const hx = Math.sin(theta) * handle, hy = -Math.cos(theta) * handle;
        const x = tip.x + hx * 2 * travel * (1 - travel) + dx * travel * travel;
        const y = tip.y + hy * 2 * travel * (1 - travel) + dy * travel * travel;
        const angle = Math.atan2(hx * (1 - 2 * travel) + dx * travel, -(hy * (1 - 2 * travel) + dy * travel));
        const scale = 1 - .74 * travel;
        const anchorX = x - Math.sin(angle) * length * scale;
        const anchorY = y + Math.cos(angle) * length * scale;
        rocket.button.style.transform = `translate(${anchorX - a.x}px, ${anchorY - a.y}px) rotate(${angle}rad) scale(calc(var(--rocket-scale) * ${scale}))`;
        if (elapsed - last > 13) {
          const baseX = x - Math.sin(angle) * length * scale * .59;
          const baseY = y + Math.cos(angle) * length * scale * .59;
          for (let i = 0; i < 4; i++) addSpark(baseX + range(-2, 2), baseY, range(-11, 11) - Math.sin(angle) * 18, range(10, 40), range(150, 440), range(.5, 1.3));
          last = elapsed;
        }
        if (t < 1) requestAnimationFrame(frame);
        else resolve(end);
      }
      requestAnimationFrame(frame);
    });
  }

  function unlock() {
    busy = false;
    if (config.mode === 'automatic') {
      setTimeout(() => launch(rockets[next]), next ? 500 : 1150);
      return;
    }
    const button = rockets[next].button;
    button.setAttribute('aria-disabled', 'false');
    button.tabIndex = 0;
    help.textContent = `Light the ${['lavender', 'pink', 'striped'][next]} rocket`;
  }

  async function launch(rocket) {
    if (busy || !rocket || rocket.i !== next || rocket.state !== state.idle) return;
    busy = true;
    const { button } = rocket;
    const restoreKeyboardFocus = button.matches(':focus-visible');
    button.setAttribute('aria-disabled', 'true');
    button.tabIndex = -1;
    help.textContent = '';
    wish.classList.add('wish-fading');
    rocket.state = state.ignition;
    button.classList.add('igniting');
    const { a, tip } = trajectory(rocket);
    for (let i = 0; i < (reduced.matches ? 4 : 14); i++) {
      addSpark(tip.x + (a.x - tip.x) * .59, tip.y + (a.y - tip.y) * .59, range(-23, 23), range(-18, 24), range(180, 525), range(.6, 1.45));
    }
    await sleep(reduced.matches ? 100 : 285);
    button.classList.remove('igniting');
    rocket.state = state.flight;
    if (next === rockets.length - 1) bow.classList.add('bow-away');
    const end = await fly(rocket);
    rocket.state = state.burst;
    button.hidden = true;
    explode(end);
    await sleep(reduced.matches ? 70 : 175);
    wish.textContent = config.wishes[next];
    wish.classList.remove('wish-fading');
    wish.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: reduced.matches ? 0 : 320, easing: 'ease-out' });
    rocket.state = state.done;
    next++;
    await sleep(next === rockets.length ? 600 : 1250);
    if (next === rockets.length) {
      onward.hidden = false;
      if (restoreKeyboardFocus) onward.focus();
    } else {
      unlock();
      if (restoreKeyboardFocus && config.mode === 'manual') rockets[next].button.focus();
    }
  }

  async function init() {
    startCelestialSky();
    if (location.protocol !== 'file:') {
      try {
        const response = await fetch('./recipient.json', { cache: 'no-cache' });
        if (response.ok) {
          const { fireworks } = await response.json();
          if (fireworks) config = {
            mode: fireworks.mode === 'automatic' ? 'automatic' : defaults.mode,
            wishes: defaults.wishes.map((fallback, i) => typeof fireworks.wishes?.[i] === 'string' && fireworks.wishes[i].trim() ? fireworks.wishes[i].trim() : fallback),
          };
        }
      } catch {
        // Direct previews and unavailable configuration still get the default wishes.
      }
    }
    if (config.mode === 'automatic') help.textContent = '';
    unlock();
  }
  init();
})();
