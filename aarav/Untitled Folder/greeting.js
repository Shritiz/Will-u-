async function showRecipient() {
  const recipient = document.getElementById('recipient');
  // Direct-file previews cannot fetch adjacent JSON. Keep the neutral greeting.
  if (location.protocol === 'file:') return;
  try {
    const response = await fetch('./recipient.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { name } = await response.json();
    if (typeof name === 'string' && name.trim()) {
      recipient.textContent = name.trim();
    }
  } catch (error) {
    // Keep the neutral “To you” greeting if the configuration is unavailable.
    console.warn('Could not load recipient.json:', error);
  }
}

function typeGreeting() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const message = document.getElementById('message');
  const typed = document.getElementById('typed');
  const characters = Array.from(message.textContent);
  message.classList.add('sr');
  typed.hidden = false;
  typed.classList.add('typing');

  let start;
  function frame(now) {
    start ??= now;
    const count = motion.matches ? characters.length : Math.floor((now - start) / 32) + 1;
    typed.textContent = characters.slice(0, count).join('');
    if (count < characters.length) requestAnimationFrame(frame);
    else typed.classList.remove('typing');
  }
  requestAnimationFrame(frame);
}

showRecipient();
startNightSky();
typeGreeting();
