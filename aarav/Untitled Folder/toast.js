function createToastScene(section, motion) {
  const svg = section.querySelector('#toast-glasses');
  const left = svg.querySelector('#flute-left');
  const right = svg.querySelector('#flute-right');
  const sparks = svg.querySelector('#toast-sparks');
  const title = section.querySelector('#toast-title');
  const onward = section.querySelector('#toast-continue');
  const ns = 'http://www.w3.org/2000/svg';
  const center = 175;
  const footY = 278;
  const height = 214;
  const rx = 24;
  const ry = 4.6;
  let frame = 0;
  let startTime;
  let flashed = false;
  let particles = [];
  let flare;

  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - (1 - t) ** 3;
  const smooth = t => t * t * (3 - 2 * t);
  const range = (a, b) => lerp(a, b, Math.random());
  const radians = deg => deg * Math.PI / 180;

  // Align each inward rim extremity. The pivot is at the foot, and the
  // narrower lower portions of the flutes stay clear of each other.
  function pose(leftAngle, rightAngle, gap, y = footY) {
    function rim(angle, side) {
      const a = radians(angle);
      const c = Math.cos(a), s = Math.sin(a);
      const radius = Math.hypot(rx * c, ry * s);
      return { x: height * s + side * radius, y: -height * c + side * (rx ** 2 - ry ** 2) * c * s / radius };
    }
    const l = rim(leftAngle, 1), r = rim(rightAngle, -1);
    left.setAttribute('transform', `translate(${center - gap / 2 - l.x} ${y}) rotate(${leftAngle})`);
    right.setAttribute('transform', `translate(${center + gap / 2 - r.x} ${y}) rotate(${rightAngle})`);
    return { x: center, y: y + (l.y + r.y) / 2 };
  }

  function createShape(tag, values) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(values)) node.setAttribute(key, value);
    sparks.append(node);
    return node;
  }

  function flash(point) {
    flashed = true;
    flare = createShape('circle', { cx: point.x, cy: point.y, r: 21, fill: 'url(#clink-flare)' });
    for (let i = 0; i < 21; i++) {
      const angle = range(-Math.PI * .98, -Math.PI * .02);
      const speed = range(17, 92), size = range(.55, 1.65);
      const color = ['#fffbed', '#ffe2a0', '#f9c970'][i % 3];
      const node = i % 5 === 0
        ? createShape('path', { d: 'M0-4Q.6-.6 3 0Q.6.6 0 4Q-.6.6-3 0Q-.6-.6 0-4Z', fill: color })
        : createShape('circle', { r: size, fill: color });
      particles.push({ node, ...point, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: range(.31, .83), spin: range(-80, 80) });
    }
  }

  function drawSparks(age) {
    if (flare) {
      if (age >= .22) { flare.remove(); flare = null; }
      else flare.setAttribute('opacity', (1 - age / .22) ** 2);
    }
    particles = particles.filter(p => {
      if (age >= p.life) { p.node.remove(); return false; }
      const distance = (1 - Math.exp(-2.3 * age)) / 2.3;
      p.node.setAttribute('transform', `translate(${p.x + p.vx * distance} ${p.y + p.vy * distance + 28 * age ** 2}) rotate(${p.spin * age})`);
      p.node.setAttribute('opacity', (1 - age / p.life) ** 1.25);
      return true;
    });
  }

  function reveal() {
    section.classList.add('toast-revealed');
    if (section.contains(document.activeElement) || document.activeElement === document.body) {
      title.focus({ preventScroll: true });
    }
  }

  function tick(now) {
    frame = 0;
    startTime ??= now;
    const t = now - startTime;
    let point;
    if (t < 500) {
      const u = easeOut(t / 500);
      point = pose(lerp(-5, 1, u), lerp(-11, -5, u), lerp(83, 46, u), lerp(286, footY, u));
      svg.style.opacity = u;
    } else if (t < 800) {
      const u = smooth((t - 500) / 300);
      point = pose(lerp(1, 11.5, u), lerp(-5, -11.5, u), lerp(46, .8, u));
      svg.style.opacity = 1;
    } else {
      if (!flashed) flash(pose(11.5, -11.5, .8));
      const u = Math.min(1, (t - 800) / 600);
      const rebound = u === 1 ? 1 : 1 - Math.exp(-5.4 * u) * Math.cos(u * 5);
      pose(lerp(11.5, 1, rebound), lerp(-11.5, -5, rebound), lerp(.8, 46, rebound));
      svg.style.opacity = 1;
      drawSparks((t - 800) / 1000);
    }
    if (t >= 1400 && !section.classList.contains('toast-revealed')) {
      section.classList.add('toast-settled');
      reveal();
    }
    if (t >= 2200) onward.hidden = false;
    else frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    startTime = undefined;
    flashed = false;
    sparks.replaceChildren();
    particles = [];
    flare = null;
  }

  function start() {
    stop();
    section.classList.remove('toast-revealed', 'toast-settled');
    onward.hidden = true;
    pose(1, -5, 46);
    if (motion.matches) {
      svg.style.opacity = 1;
      reveal();
      onward.hidden = false;
    } else {
      svg.style.opacity = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  return { start, stop };
}
