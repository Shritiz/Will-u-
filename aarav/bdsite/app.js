(function () {
  const config = window.PaigaamConfig.read();
  const stageNames = ['Unlock', 'Surprise', 'Envelope', 'Letter', 'Our Song', 'Love Notes', 'Celebration'];
  let stage = 0;
  let entered = '';
  let opened = false;
  let audio;
  let audioUrl;
  let countdownTimer;

  const root = document.querySelector('#app');
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
  const active = (number) => stage === number ? 'is-active' : '';
  const button = (label, className = '') => `<button class="ui-button ${className}" type="button" data-action="${label.toLowerCase().replace(/\s/g, '-')}">${label}</button>`;

  function renderShell(content, eyebrow = stageNames[stage]) {
    root.innerHTML = `<div class="ambient ambient--one"></div><div class="ambient ambient--two"></div>
      <header class="site-header"><a class="brand" href="#" data-action="replay">PAIGAAM <span>✿</span></a><div class="progress" aria-label="Journey progress">${stageNames.map((name, i) => `<span class="progress__dot ${active(i)}" title="${name}"></span>`).join('')}</div><a class="customize-link" href="creator.html">Customize</a></header>
      <main class="stage" aria-live="polite"><p class="stage-eyebrow">${esc(eyebrow)}</p>${content}</main>
      <footer class="site-footer">Made with love <span>♡</span></footer>`;
    root.style.setProperty('--primary', config.theme.primary);
    root.style.setProperty('--secondary', config.theme.secondary);
    root.style.setProperty('--page-bg', config.theme.background);
    root.style.setProperty('--page-bg-alt', config.theme.backgroundAlt);
    root.style.setProperty('--accent', config.theme.accent);
    bindActions();
  }

  function renderUnlock() {
    renderShell(`<section class="unlock-grid"><div class="unlock-copy"><h1>Unlock<br><em>the surprise.</em></h1><p class="script-line">A little something, made just for you</p><div class="photo-frame"><img src="${esc(config.recipientPhoto)}" alt="${esc(config.recipientName)}"></div></div><div class="passcode-card"><span class="card-flower">✿</span><h2>For ${esc(config.recipientName)}</h2><p>Enter your four little numbers</p><div class="pin-display" aria-live="polite">${[0,1,2,3].map((i) => `<span>${entered[i] ? '●' : '·'}</span>`).join('')}</div><p class="pin-status" id="pin-status">A secret is waiting.</p><div class="keypad">${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}<button type="button" data-key="clear">CLEAR</button><button type="button" data-key="0">0</button><button type="button" data-key="back">⌫</button></div><button class="enter-button" type="button" data-action="enter">ENTER</button></div></section>`);
    document.querySelectorAll('[data-key]').forEach((key) => key.addEventListener('click', () => {
      if (key.dataset.key === 'clear') entered = ''; else if (key.dataset.key === 'back') entered = entered.slice(0, -1); else if (entered.length < 4) entered += key.dataset.key;
      renderUnlock();
    }));
  }

  function renderSurprise() { renderShell(`<section class="prompt-card"><div class="bunny" aria-hidden="true">🐰</div><div class="paper-card"><h1>I have a little<br><em>surprise for you.</em></h1><p>Wanna see it?</p><div class="choice-row">${button('YES', 'ui-button--primary')}${button('NO')}</div></div></section>`, 'A tiny question'); }

  function renderEnvelope() { renderShell(`<section class="envelope-stage"><div class="envelope-copy"><h1>A note,<br><em>just for you.</em></h1><p>${opened ? 'A little message, from the heart.' : 'Click the envelope to open it.'}</p></div><div class="envelope-area"><button class="envelope-button ${opened ? 'is-open' : ''}" type="button" data-action="open-envelope" aria-label="Open letter"><span class="env"><i class="env-back"></i><i class="env-paper"><span class="hidden-letter">${esc(config.letter.greeting)}</span></i><i class="env-front"></i><i class="env-flap"></i><i class="env-ribbon env-ribbon-left"></i><i class="env-ribbon env-ribbon-right"></i><i class="env-seal seal-left"></i><i class="env-seal seal-right"></i></span></button><p>sealed with a little love</p></div>${opened ? button('OPEN LETTER', 'ui-button--primary next-action') : ''}</section>`, 'Sealed envelope'); }

  function renderLetter() { renderShell(`<section class="letter-card"><div class="tape"></div><p class="letter-greeting">${esc(config.letter.greeting)}</p><div class="typed-letter"><p>${esc(config.letter.body)}</p><p>${esc(config.letter.closing)}</p></div><p class="letter-closing">${esc(config.letter.signature || config.senderSignature)} <span>♡</span></p><div class="letter-controls">${button('READ AGAIN')}${button('NEXT', 'ui-button--primary')}</div></section>`, 'A personal letter'); }

  function renderSong() { renderShell(`<section class="song-card"><div class="turntable"><div class="record"><span>♥</span></div><div class="tonearm"></div></div><div class="song-info"><p class="script-line">Our song</p><h1>${esc(config.song.title)}</h1><p>${esc(config.song.caption)}</p><div class="song-controls"><button type="button" class="play-button" data-action="play">▶</button><input type="range" min="0" max="100" value="0" aria-label="Song progress" data-audio-progress></div><audio data-audio ${config.song.audioData ? `src="${esc(config.song.audioData)}"` : ''}></audio><small>${config.song.audioData ? 'Ready to play' : 'Add a song in Customize'}</small></div><div class="song-next">${button('NEXT', 'ui-button--primary')}</div></section>`, 'Our song'); }

  function renderLoveNotes() { renderShell(`<section class="love-layout"><div><h1>Things I love<br><em>about you ♡</em></h1><div class="sticky-grid">${config.stickyNotes.map((note, i) => `<article class="sticky sticky--${i + 1}"><span>✦</span>${esc(note)}</article>`).join('')}</div></div><div class="reasons-card"><h2>Reasons you're special</h2>${config.reasons.map((reason) => `<p>♡ <span>${esc(reason)}</span></p>`).join('')}<div>${button('ONE LAST THING', 'ui-button--primary')}</div></div></section>`, 'The little things'); }

  function renderCelebration() { renderShell(`<section class="celebration"><h1>Happy Birthday,<br><em>${esc(config.recipientName)}!</em></h1><p>${esc(config.birthdayMessage)}</p><div class="celebration-countdown"><div><strong data-countdown-days>00</strong><span>DAYS</span></div><div><strong data-countdown-hours>00</strong><span>HRS</span></div><div><strong data-countdown-minutes>00</strong><span>MIN</span></div><div><strong data-countdown-seconds>00</strong><span>SEC</span></div></div><div class="cake" data-cake>${[1,2,3,4,5].map((n) => `<button type="button" class="candle candle--${n}" data-candle aria-label="Blow out candle ${n}"><i></i></button>`).join('')}<div class="cake-tier cake-tier--top">♡</div><div class="cake-tier cake-tier--bottom">✿</div></div><p class="wish-text" data-wish>Make a wish, then tap the candles.</p><div class="celebration-actions" data-success hidden>${button('REPLAY SURPRISE', 'ui-button--primary')}${button('SEND A THANK-YOU')}</div></section>`, 'Your celebration'); startCountdown(); }

  function render() { if (stage === 0) renderUnlock(); else if (stage === 1) renderSurprise(); else if (stage === 2) renderEnvelope(); else if (stage === 3) renderLetter(); else if (stage === 4) renderSong(); else if (stage === 5) renderLoveNotes(); else renderCelebration(); }

  function setStage(next) { stage = next; entered = ''; opened = false; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function bindActions() {
    root.querySelectorAll('[data-action]').forEach((control) => control.addEventListener('click', () => {
      const action = control.dataset.action;
      if (action === 'replay') setStage(0);
      else if (action === 'enter') { const status = document.querySelector('#pin-status'); if (entered === String(config.passcode)) setStage(1); else { status.textContent = 'Not quite — try again.'; status.classList.add('is-error'); } }
      else if (action === 'yes') setStage(2); else if (action === 'no') { document.querySelector('.paper-card').classList.add('shake'); }
      else if (action === 'open-envelope') { opened = true; renderEnvelope(); }
      else if (action === 'open-letter') setStage(3); else if (action === 'read-again') { document.querySelector('.typed-letter').classList.remove('typing'); void document.querySelector('.typed-letter').offsetWidth; document.querySelector('.typed-letter').classList.add('typing'); }
      else if (action === 'next') setStage(stage + 1); else if (action === 'one-last-thing') setStage(6); else if (action === 'play') toggleAudio(control); else if (action === 'thank-you') { control.textContent = 'THANK YOU ♡'; control.disabled = true; }
    }));
    root.querySelectorAll('[data-candle]').forEach((candle) => candle.addEventListener('click', () => { candle.classList.add('is-out'); if (!root.querySelector('[data-candle]:not(.is-out)')) { document.querySelector('[data-wish]').textContent = 'Your wish is on its way! Happy birthday ♡'; document.querySelector('[data-success]').hidden = false; confetti(); } }));
  }

  function toggleAudio(control) { const player = document.querySelector('[data-audio]'); if (!player || !player.src) { control.textContent = 'ADD A SONG'; return; } if (player.paused) { player.play(); control.textContent = '❚❚'; } else { player.pause(); control.textContent = '▶'; } }
  function startCountdown() { clearInterval(countdownTimer); const [hours, minutes] = String(config.countdownTime || '00:00').split(':').map(Number); const target = new Date(`${config.birthdayDate}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00+05:30`); const tick = () => { const diff = Math.max(0, target - Date.now()); const sec = Math.floor(diff / 1000); [['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]].forEach(([unit, size]) => { const node = document.querySelector(`[data-countdown-${unit}]`); if (node) node.textContent = String(unit === 'days' ? Math.floor(sec / size) : Math.floor(sec / size) % (unit === 'hours' ? 24 : 60)).padStart(2, '0'); }); }; tick(); countdownTimer = setInterval(tick, 1000); }
  function confetti() { for (let i = 0; i < 42; i += 1) { const piece = document.createElement('i'); piece.className = 'confetti'; piece.style.setProperty('--x', `${Math.random() * 100}vw`); piece.style.setProperty('--r', `${Math.random() * 360}deg`); piece.style.setProperty('--d', `${1 + Math.random() * 1.8}s`); document.body.appendChild(piece); setTimeout(() => piece.remove(), 3000); } }
  render();
}());
