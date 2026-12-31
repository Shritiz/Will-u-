function createMemoryScene(section, motion) {
  const byId = id => document.getElementById(id);
  const field = byId('memory-field');
  const gallery = byId('memory-gallery');
  const lantern = byId('memory-lantern');
  const heart = byId('memory-heart');
  const cue = byId('memory-cue');
  const onward = byId('memory-continue');
  const sparks = byId('memory-sparks');
  const defaults = { glow: 180, enter: 620, spotlight: 1800, settle: 610, restore: 310, finish: 480, interval: 950 };
  const timing = { ...defaults };
  const items = [];
  let queue = [], cursor = 0, next, options = {}, setup, session, busy = false, complete = false, autoTimer = 0, resizeFrame = 0, compact = false, spotlight;

  function seed(key) {
    let n = 2166136261;
    for (const letter of key) n = Math.imul(n ^ letter.codePointAt(0), 16777619);
    return seededRandom(n >>> 0);
  }
  let manifestMissing = false;
  function manifest() {
    const entries = () => typeof memoryMedia !== 'undefined' ? memoryMedia
      : typeof memoryPhotos !== 'undefined' ? memoryPhotos : null;
    if (entries()) return Promise.resolve(entries());
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = 'memories-manifest.js';
      script.onload = () => { const data = entries(); manifestMissing = !data; resolve(data ?? []); };
      script.onerror = () => { script.remove(); manifestMissing = true; resolve([]); };
      document.head.append(script);
    });
  }
  async function configure() {
    const [photos, settings] = await Promise.all([
      manifest(),
      location.protocol === 'file:' ? {} : fetch('recipient.json', { cache: 'no-cache', signal: AbortSignal.timeout(3500) })
        .then(response => response.ok ? response.json() : {}).catch(() => ({})),
    ]);
    options = settings.memories && typeof settings.memories === 'object' ? settings.memories : {};
    for (const [key, value] of Object.entries(defaults)) {
      const ms = options.timing?.[key];
      timing[key] = Number.isFinite(ms) ? Math.min(12000, Math.max(0, ms)) : value;
    }
    const order = new Map((Array.isArray(options.order) ? options.order : []).map((key, i) => [key, i]));
    const excluded = new Set(Array.isArray(options.exclude) ? options.exclude : []);
    queue = photos.filter(photo => !excluded.has(photo.key))
      .sort((a, b) => (order.get(a.key) ?? Infinity) - (order.get(b.key) ?? Infinity));
  }
  function releaseVideo(video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  function decodeVideo(src) {
    const video = document.createElement('video');
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    return new Promise(resolve => {
      const timeout = setTimeout(failed, 4500);
      function finish(result) {
        clearTimeout(timeout);
        video.removeEventListener('loadeddata', loaded);
        video.removeEventListener('error', failed);
        if (!result) releaseVideo(video);
        resolve(result);
      }
      function loaded() { finish(video.videoWidth && video.videoHeight ? video : null); }
      function failed() { finish(null); }
      video.addEventListener('loadeddata', loaded);
      video.addEventListener('error', failed);
      video.src = src;
    });
  }
  function freezeVideo(item) {
    const video = item.video;
    if (!video) return;
    video.pause();
    const still = document.createElement('canvas');
    const scale = Math.min(1, 480 / Math.max(item.w, item.h));
    still.width = Math.max(1, Math.round(item.w * scale));
    still.height = Math.max(1, Math.round(item.h * scale));
    still.setAttribute('role', 'img');
    still.setAttribute('aria-label', `${item.label} (video still)`);
    try { still.getContext('2d').drawImage(video, 0, 0, still.width, still.height); }
    catch { /* Keep the paper frame if the clip can no longer supply a frame. */ }
    video.replaceWith(still);
    item.still = still;
    item.video = undefined;
    releaseVideo(video);
  }
  async function loadNext() {
    while (cursor < queue.length) {
      const photo = queue[cursor++];
      const isVideo = photo.kind === 'video' || /\.mp4$/i.test(photo.key);
      let media;
      if (isVideo) {
        media = await decodeVideo(photo.src);
        if (!media) continue;
      } else {
        media = new Image();
        media.decoding = 'async';
        media.src = photo.src;
        try { await media.decode(); } catch { continue; }
        if (!media.naturalWidth || !media.naturalHeight) continue;
      }
      const caption = typeof options.captions?.[photo.key] === 'string' ? options.captions[photo.key].trim() : '';
      const labelText = caption || `Memory ${items.length + 1}`;
      if (isVideo) media.setAttribute('aria-label', `${labelText} (video)`);
      else media.alt = labelText;
      const card = document.createElement('figure');
      card.className = 'memory-print';
      card.tabIndex = -1;
      const mat = document.createElement('div');
      mat.className = 'memory-mat';
      mat.append(media);
      if (caption) {
        const label = document.createElement('figcaption');
        label.textContent = caption;
        label.setAttribute('aria-hidden', 'true');
        mat.append(label);
      }
      card.append(mat);
      const random = seed(photo.key);
      const number = (value, min, max, fallback) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
      const drift = options.drift?.[photo.key];
      const angle = number(drift?.rotation, -10, 10, (random() < .5 ? -1 : 1) * (2.5 + random() * 6));
      card.style.setProperty('--tilt', `${angle}deg`);
      const dx = number(drift?.x, -5, 5, random() * 6 - 3);
      const dy = number(drift?.y, -6, 6, -2 - random() * 3);
      card.style.setProperty('--drift-x', `${dx}px`);
      card.style.setProperty('--drift-y', `${dy}px`);
      card.style.setProperty('--drift-time', `${number(drift?.duration, 3, 30, 6 + random() * 5)}s`);
      card.style.setProperty('--drift-delay', `${-number(drift?.phase, 0, 30, random() * 10)}s`);
      return { card, video: isVideo ? media : undefined, label: labelText, angle, dx, dy, key: photo.key,
        w: isVideo ? media.videoWidth : media.naturalWidth, h: isVideo ? media.videoHeight : media.naturalHeight };
    }
    return null;
  }

  function dimensions(item, maxW, maxH, margin) {
    const base = Math.round(margin * 2.8);
    const scale = Math.max(.001, Math.min((maxW - margin * 2) / item.w, (maxH - margin - base) / item.h, 1.15));
    return { w: item.w * scale + margin * 2, h: item.h * scale + margin + base, margin, base };
  }
  function setSize(item, size) {
    const { card } = item;
    card.style.width = `${size.w}px`;
    card.style.height = `${size.h}px`;
    card.style.setProperty('--mat-edge', `${size.margin}px`);
    card.style.setProperty('--mat-base', `${size.base}px`);
  }
  function setSpotlight(item) {
    const { width, height } = field.getBoundingClientRect();
    setSize(item, dimensions(item, Math.min(width - 24, 610), Math.min(height - 20, innerHeight * .66), 11));
    item.card.style.left = `${width / 2}px`;
    item.card.style.top = `${height / 2}px`;
  }

  function arrange() {
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    if (spotlight) setSpotlight(spotlight);
    let placement;
    // Remeasure from a seed and test rotated bounds, including the idle drift.
    const minimum = Number.isFinite(options.minimumCardSize) ? Math.max(106, Math.min(230, options.minimumCardSize)) : 126;
    const maximum = Math.max(minimum, Math.min(264, w * .255, h * .42));
    const intersects = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
    if (w >= 570 && items.length <= 18) {
      const exclusion = { x: w / 2, y: h * .49, w: Math.min(200, w * .29), h: Math.min(253, h * .76) };
      for (let cap = maximum; ; cap = Math.max(minimum, cap - 20)) {
        const placed = [];
        for (const item of items) {
          const size = dimensions(item, cap, cap * 1.16, 7);
          const a = Math.abs(item.angle * Math.PI / 180);
          const rotatedW = size.w * Math.cos(a) + size.h * Math.sin(a) + 24 + Math.abs(item.dx) * 2;
          const rotatedH = size.h * Math.cos(a) + size.w * Math.sin(a) + 24 + Math.abs(item.dy) * 2;
          const rand = seed(item.key);
          const bias = placed.reduce((result, card) => result + (card.x < w / 2 ? -1 : 1), 0);
          let best;
          const pad = 8;
          if (rotatedW + 2 * pad > w || rotatedH + 2 * pad > h) break;
          for (let i = 0; i < 240; i++) {
            const p = { x: pad + rotatedW / 2 + rand() * (w - rotatedW - pad * 2), y: pad + rotatedH / 2 + rand() * (h - rotatedH - pad * 2), w: rotatedW, h: rotatedH, size };
            if (intersects(p, exclusion) || placed.some(other => intersects(p, other))) continue;
            const distance = Math.min(1, ...placed.map(other => Math.hypot((p.x - other.x) / w, (p.y - other.y) / h)));
            const score = distance * .65 - Math.sign(p.x - w / 2) * bias * .16 - Math.abs(p.y / h - .5) * .22 - Math.abs(Math.abs(p.x / w - .5) - .28) * .55 + rand() * .16;
            if (!best || score > best.score) best = { ...p, score };
          }
          if (!best) break;
          placed.push(best);
        }
        if (placed.length === items.length) { placement = placed; break; }
        if (cap === minimum) break;
      }
    }
    compact = !placement;
    field.classList.toggle('memory-compact', compact);
    items.forEach((item, i) => {
      const pos = placement?.[i];
      const available = Math.min(h * .42, 215);
      setSize(item, pos?.size ?? dimensions(item, Math.min(200, w * .57), available, 6));
      item.card.style.left = pos ? `${pos.x}px` : '';
      item.card.style.top = pos ? `${pos.y}px` : '';
    });
  }

  function alive(signal) { return !signal.aborted; }
  function delay(ms, signal) {
    if (signal.aborted || !ms) return Promise.resolve();
    return new Promise(resolve => {
      const timer = setTimeout(done, ms);
      function done() { clearTimeout(timer); signal.removeEventListener('abort', done); resolve(); }
      signal.addEventListener('abort', done, { once: true });
    });
  }
  function animate(node, frames, duration, signal, easing = 'ease-out') {
    if (motion.matches || !duration || signal.aborted) return Promise.resolve();
    const animation = node.animate(frames, { duration, easing });
    const cancel = () => animation.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    return animation.finished.catch(() => {}).finally(() => signal.removeEventListener('abort', cancel));
  }
  function emit(signal) {
    if (motion.matches) return;
    const rect = field.getBoundingClientRect(), origin = heart.getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const spark = document.createElement('i');
      spark.style.left = `${origin.left + origin.width / 2 - rect.left}px`;
      spark.style.top = `${origin.top + origin.height / 2 - rect.top}px`;
      sparks.append(spark);
      const x = (Math.random() - .5) * 130, y = -20 - Math.random() * 95;
      animate(spark, [{ opacity: .95, transform: 'scale(.65)' }, { opacity: 0, transform: `translate(${x}px,${y}px) scale(.23)` }], 380 + Math.random() * 380, signal).then(() => spark.remove());
    }
  }
  function ready() {
    busy = false;
    heart.setAttribute('aria-disabled', 'false');
    cue.textContent = options.mode === 'automatic' ? 'The memories will appear one by one.' : 'Touch the heart to reveal a memory';
    if (options.mode === 'automatic') autoTimer = setTimeout(reveal, timing.interval);
  }
  function finish() {
    complete = true;
    busy = false;
    lantern.hidden = true;
    onward.hidden = false;
    cue.textContent = items.length ? `${items.length} ${items.length === 1 ? 'memory' : 'memories'} revealed`
      : manifestMissing ? 'The media list is missing. Generate the memory manifest, then refresh.'
        : 'No photos or videos could be loaded.';
  }

  async function reveal() {
    if (busy || complete || !next || !session) return;
    busy = true;
    clearTimeout(autoTimer);
    const { signal } = session;
    const item = next;
    heart.setAttribute('aria-disabled', 'true');
    cue.textContent = '';
    lantern.classList.add('memory-glowing');
    emit(signal);
    await delay(motion.matches ? 0 : timing.glow, signal);
    if (!alive(signal)) return;
    lantern.classList.add('memory-away');
    field.classList.add('memory-spotlighting');
    spotlight = item;
    item.card.classList.add('memory-spotlight');
    field.append(item.card);
    setSpotlight(item);
    // Muted inline playback works after the glow delay, including in automatic mode.
    item.video?.play().catch(() => {});
    await animate(item.card, [{ opacity: 0, transform: 'translateY(12px) scale(.28) rotate(-8deg)' }, { opacity: 1, transform: 'none' }], timing.enter, signal, 'cubic-bezier(.17,.74,.25,1)');
    if (!alive(signal)) return;
    await delay(timing.spotlight, signal);
    if (!alive(signal)) return;
    freezeVideo(item);
    const from = item.card.getBoundingClientRect();
    spotlight = undefined;
    item.card.classList.remove('memory-spotlight');
    item.card.classList.add('memory-placed');
    items.push(item);
    gallery.append(item.card);
    item.card.tabIndex = 0;
    item.card.classList.add('memory-settling');
    next = undefined;
    arrange();
    if (compact) gallery.scrollLeft = Math.max(0, item.card.offsetLeft + item.card.offsetWidth / 2 - gallery.clientWidth / 2);
    const to = item.card.getBoundingClientRect();
    if (!motion.matches && timing.settle) {
      // Animate above the gallery so the scroll strip does not clip the moving print.
      const fieldRect = field.getBoundingClientRect();
      const overlay = item.card.cloneNode(true);
      overlay.className = 'memory-print memory-settle-overlay';
      overlay.tabIndex = -1;
      overlay.setAttribute('aria-hidden', 'true');
      if (item.still) overlay.querySelector('canvas').getContext('2d')?.drawImage(item.still, 0, 0);
      overlay.style.left = `${to.left + to.width / 2 - fieldRect.left}px`;
      overlay.style.top = `${to.top + to.height / 2 - fieldRect.top}px`;
      field.append(overlay);
      item.card.style.visibility = 'hidden';
      await animate(overlay, [
        { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / item.card.offsetWidth})` },
        { transform: `rotate(${item.angle}deg)` },
      ], timing.settle, signal, 'cubic-bezier(.22,.68,.21,1)');
      overlay.remove();
      item.card.style.visibility = '';
    }
    item.card.classList.remove('memory-settling');
    if (!alive(signal)) return;
    field.classList.remove('memory-spotlighting');
    await prepareIfNeeded();
    if (!alive(signal)) return;
    if (!next) {
      lantern.hidden = true;
      await delay(motion.matches ? 0 : timing.finish, signal);
      if (alive(signal)) {
        const fromHeart = document.activeElement === heart || document.activeElement === document.body;
        finish();
        if (fromHeart && options.mode !== 'automatic') onward.focus({ preventScroll: true });
      }
    } else {
      lantern.classList.remove('memory-away', 'memory-glowing');
      await delay(motion.matches ? 0 : timing.restore, signal);
      if (alive(signal)) ready();
    }
  }

  let preparing;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(arrange);
  });
  heart.addEventListener('click', reveal);
  gallery.addEventListener('keydown', event => {
    if (!compact || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    gallery.scrollBy({ left: gallery.clientWidth * (event.key === 'ArrowRight' ? .62 : -.62), behavior: motion.matches ? 'instant' : 'smooth' });
  });
  gallery.tabIndex = 0;
  async function prepare() {
    // Share the same pending decode if the viewer leaves and comes back mid-load.
    preparing ??= loadNext().then(item => { next = item; }).finally(() => { preparing = undefined; });
    await preparing;
  }
  async function start() {
    session = new AbortController();
    const { signal } = session;
    observer.observe(field);
    arrange();
    if (complete) return;
    lantern.hidden = false;
    cue.textContent = 'Getting the memories ready…';
    setup ??= configure();
    await setup;
    if (!alive(signal)) return;
    await prepareIfNeeded();
    if (!alive(signal)) return;
    if (next) ready(); else finish();
  }
  async function prepareIfNeeded() { if (next === undefined) await prepare(); }
  function stop() {
    session?.abort();
    session = undefined;
    clearTimeout(autoTimer);
    cancelAnimationFrame(resizeFrame);
    observer.disconnect();
    sparks.replaceChildren();
    if (spotlight) {
      if (spotlight.video) {
        spotlight.video.pause();
        if (spotlight.video.readyState >= 2) spotlight.video.currentTime = 0;
      }
      spotlight.card.remove();
      spotlight = undefined;
    }
    field.classList.remove('memory-spotlighting');
    lantern.classList.remove('memory-away', 'memory-glowing');
    heart.setAttribute('aria-disabled', 'true');
  }
  return { start, stop, isComplete: () => complete };
}
