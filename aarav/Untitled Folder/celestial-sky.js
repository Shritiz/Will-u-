function seededRandom(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function startCelestialSky() {
  const sky = document.getElementById('sky');
  const flights = document.getElementById('flights');
  const ctx = sky.getContext('2d');
  function drawStars() {
    const { clientWidth: w, clientHeight: h } = sky;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    sky.width = Math.round(w * ratio);
    sky.height = Math.round(h * ratio);
    ctx.scale(ratio, ratio);
    const rand = seededRandom(587);
    const count = Math.min(1250, Math.round(340 + w * .48));
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = i % 3 ? rand() * h : (.74 - .47 * x / w + (rand() + rand() - 1) * .52) * h;
      const r = .24 + Math.pow(rand(), 3) * .92;
      ctx.fillStyle = `rgba(213,224,255,${.18 + rand() * .59})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawStars();
  new ResizeObserver(drawStars).observe(sky);

  const rand = seededRandom(1297);
  for (let i = 0; i < 56; i++) {
    const particle = document.createElement('span');
    particle.className = `sky-particle${i < 12 ? ' sky-sparkle' : ''}${i > 31 ? ' golden-dust' : ''}`;
    const x = i > 31 ? 38 + rand() * 24 : 4 + rand() * 92;
    const y = i > 31 ? 33 + rand() * 38 : 6 + rand() * 85;
    particle.style.cssText = `left:${x}%;top:${y}%;--size:${i < 12 ? 4 + rand() * 8 : 1 + rand() * 2}px;--time:${5 + rand() * 14}s;--delay:${-rand() * 12}s;`;
    flights.append(particle);
  }
}
