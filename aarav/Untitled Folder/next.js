const page = document.getElementById('lantern-page');
const releaseScreen = document.getElementById('release-screen');
const model = document.getElementById('lantern-model');
const letter = document.getElementById('lantern-letter');

function paperTexture() {
  // Unwrap the cylinder onto one continuous sheet. The heart and its flecks
  // go on the same sheet as the fibers, so they bend with the paper.
  const texture = document.createElement('canvas');
  texture.width = 1024;
  texture.height = 512;
  const ctx = texture.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [at, color] of [[0, '#c57c51'], [.22, '#e59a64'], [.57, '#ffbd79'], [.83, '#ffe2a3'], [1, '#fff2bf']]) {
    gradient.addColorStop(at, color);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  const rand = seededRandom(226);
  for (let i = 0; i < 150; i++) {
    const x = rand() * 1024, y = rand() * 512, r = 18 + 70 * rand();
    const stain = ctx.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, i % 2 ? '#a8523510' : '#fff4c411');
    stain.addColorStop(1, '#ffffff00');
    ctx.fillStyle = stain;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 6800; i++) {
    const x = rand() * 1024, y = rand() * 512;
    ctx.strokeStyle = i % 2 ? '#81381422' : '#fff6dd45';
    ctx.lineWidth = .35 + rand() * .45;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 1.5, y + 2, x + rand() * 3 - 1.5, y + 1 + rand() * 9);
    ctx.stroke();
  }
  for (let x = 0; x < 1024; x += 128) {
    ctx.fillStyle = '#9e552322';
    ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = '#fff4d033';
    ctx.fillRect(x + 2, 0, 1, 512);
  }
  ctx.save();
  ctx.translate(-52, 18);
  const ink = ctx.createLinearGradient(470, 142, 550, 244);
  ink.addColorStop(0, '#d05b40');
  ink.addColorStop(1, '#ac3d3c');
  ctx.globalAlpha = .86;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(517, 177);
  ctx.bezierCurveTo(534, 138, 568, 149, 568, 175);
  ctx.bezierCurveTo(568, 199, 541, 220, 514, 242);
  ctx.bezierCurveTo(495, 218, 465, 193, 468, 171);
  ctx.bezierCurveTo(472, 143, 504, 144, 517, 177);
  ctx.fill();
  const highlight = ctx.createRadialGradient(487, 166, 0, 487, 166, 11);
  highlight.addColorStop(0, '#ffb785d9');
  highlight.addColorStop(1, '#ffb78500');
  ctx.fillStyle = highlight;
  ctx.fillRect(476, 155, 22, 22);
  ctx.fillStyle = '#b94a41';
  for (const [x, y, s] of [[450, 187, 5], [463, 142, 3], [586, 163, 6], [580, 201, 3], [453, 222, 2.5]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s * .65, y);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s * .65, y);
    ctx.fill();
  }
  ctx.restore();
  return `url('${texture.toDataURL()}')`;
}

const LANTERN_QUALITY = {
  high: {
    sides: 40,
    rings: [
      [-.72, .39],
      [-.695, .433],
      [-.63, .471],
      [-.50, .493],
      [-.24, .501],
      [.03, .500],
      [.30, .485],
      [.49, .452],
      [.63, .40],
    ]
  },

  medium: {
    sides: 24,
    rings: [
      [-.72, .39],
      [-.63, .471],
      [-.50, .493],
      [-.24, .501],
      [.30, .485],
      [.49, .452],
      [.63, .40],
    ]
  },

  low: {
    sides: 16,
    rings: [
      [-.72, .39],
      [-.63, .471],
      [-.24, .501],
      [.30, .485],
      [.49, .452],
      [.63, .40],
    ]
  },

  ultraLow: {
    sides: 12,
    rings: [
      [-.72, .39],
      [-.50, .493],
      [-.24, .501],
      [.30, .485],
      [.63, .40],
    ]
  }
};

function buildLantern(quality = 'low') {
  const { sides, rings } = LANTERN_QUALITY[quality];
  const totalHeight = 1.35;
  const halfAngle = Math.PI / sides;
  const pieces = document.createDocumentFragment();
  model.style.setProperty('--paper-image', paperTexture());

  for (let band = 1; band < rings.length; band++) {
    const [topY, topR] = rings[band - 1];
    const [bottomY, bottomR] = rings[band];
    const height = bottomY - topY;
    for (let side = 0; side < sides; side++) {
      const angle = 2 * Math.PI * ((side + .5) / sides - .5);
      const wobble = .003 * Math.sin(3 * angle + .5) + .002 * Math.cos(7 * angle);
      const top = topR + wobble;
      const bottom = bottomR + wobble;
      const maxR = Math.max(top, bottom);
      const depth = (bottom - top) * Math.cos(halfAngle);
      const panel = document.createElement('span');
      panel.className = 'lantern-panel';
      const values = {
        'panel-width': 2 * maxR * Math.sin(halfAngle) * 1.045,
        'panel-height': Math.hypot(height, depth) + .002,
        'panel-y': (topY + bottomY) / 2,
        'panel-z': (top + bottom) / 2 * Math.cos(halfAngle),
        around: `${angle}rad`, slope: `${Math.atan2(depth, height)}rad`,
        'top-inset': `${(1 - top / maxR) * 50}%`,
        'bottom-inset': `${(1 - bottom / maxR) * 50}%`,
        'light-wrap': .18 * (1 - Math.cos(angle + .69)) / 2,
        'texture-u': `${side / (sides - 1) * 100}%`,
        'texture-v': `${(topY + .72) / (totalHeight - height) * 100}%`,
        'texture-height': `${totalHeight / height * 100}%`,
      };
      for (const [key, value] of Object.entries(values)) panel.style.setProperty(`--${key}`, value);
      pieces.append(panel);
    }
  }

  for (const part of ['crown', 'rim', 'wire-across', 'wire-along', 'wick', 'flame-front', 'flame-side']) {
    const piece = document.createElement('span');
    piece.className = `lantern-part ${part}`;
    pieces.append(piece);
  }
  model.append(pieces);
}

function addBackgroundLanterns() {
  const flights = document.getElementById('flights');
  const rand = seededRandom(988);
  const lanternIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 62"><defs><linearGradient id="p" x2="0" y2="1"><stop stop-color="#c97851"/><stop offset=".53" stop-color="#ffc679"/><stop offset="1" stop-color="#ffdf99"/></linearGradient></defs><path fill="url(#p)" d="M4 13C5 2 35 1 39 12c4 13 1 31-5 40-5 7-20 8-25 1C3 45 1 25 4 13Z"/><path d="M13 6c-4 10-3 33 2 49M31 6c4 10 3 33-2 49" fill="none" stroke="#ad6946" stroke-opacity=".38"/><ellipse cx="22" cy="53" rx="12" ry="4" fill="#b8754b"/><ellipse cx="22" cy="52.5" rx="9" ry="2.6" fill="#ffdd9a"/></svg>`;
  const iconUrl = `url("data:image/svg+xml,${encodeURIComponent(lanternIcon)}")`;
  const layers = [
    { name: 'far', count: 26, size: 3, spread: 7, time: 63, alpha: .28 },
    { name: 'mid', count: 18, size: 9, spread: 18, time: 47, alpha: .54 },
    { name: 'near', count: 9, size: 25, spread: 25, time: 34, alpha: .75 },
  ];
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const light = document.createElement('span');
      const x = layer.name === 'near' ? (i % 2 ? 73 + rand() * 27 : rand() * 27) : rand() * 100;
      const time = layer.time + rand() * 29;
      light.className = `depth-lantern depth-${layer.name}`;
      light.style.cssText = `--x:${x}%;--size:${layer.size + rand() * layer.spread}px;--time:${time}s;--delay:${-rand() * time}s;--tilt:${rand() * 26 - 13}deg;--drift:${(rand() - .5) * (layer.name === 'near' ? 21 : 11)}vw;--alpha:${layer.alpha + rand() * .14};`;
      light.style.backgroundImage = iconUrl;
      flights.append(light);
    }
  }

}

async function releaseLantern() {
  releaseScreen.disabled = true;
  page.classList.add('lantern-released');
  const flight = releaseScreen.querySelector('.lantern-flight');
  await Promise.allSettled(flight.getAnimations().map(animation => animation.finished));
  releaseScreen.hidden = true;
  letter.hidden = false;
  letter.querySelector('h1').focus({ preventScroll: true });
}

buildLantern();
releaseScreen.addEventListener('click', releaseLantern, { once: true });
letter.hidden = true;
releaseScreen.hidden = false;
startCelestialSky();
addBackgroundLanterns();
