/* PAIGAAM personalization data. The creator-facing editor updates this object in localStorage. */
(function () {
  const DEFAULTS = {
    recipientName: 'Beautiful Soul',
    senderName: 'Someone who loves you',
    recipientPhoto: 'F_image.jpeg',
    senderSignature: 'With all my love',
    passcode: '4421',
    birthdayDate: '2027-02-19',
    countdownTime: '00:00',
    birthdayMessage: 'Here is to you — today, and every day after.',
    letter: {
      greeting: 'Dear beautiful soul,',
      body: 'You make ordinary moments feel like little celebrations. Thank you for being exactly who you are, for the warmth you bring into every room, and for all the memories still waiting to be made.',
      closing: 'I hope this birthday brings you every bit of joy you give to others.',
      signature: 'With love, always'
    },
    song: {
      title: 'Our little song',
      caption: 'Press play whenever you need a little more sunshine.',
      audioData: ''
    },
    stickyNotes: [
      'The way you make everyone feel seen',
      'Your wonderfully curious heart',
      'The laughter we always find',
      'Your courage to keep growing',
      'The small kindnesses you never notice',
      'Simply, the magic of you'
    ],
    reasons: [
      'You make the ordinary feel special.',
      'You bring calm, warmth, and joy with you.',
      'You are always growing into someone even more wonderful.',
      'Your laugh is one of my favorite sounds.',
      'The world is better because you are in it.'
    ],
    theme: {
      primary: '#bd5f98',
      secondary: '#a9d8c5',
      background: '#fbf7f0',
      backgroundAlt: '#eee6f5',
      accent: '#e8a0b8'
    }
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return clone(base);
    const result = clone(base);
    Object.keys(saved).forEach((key) => {
      if (saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])) {
        result[key] = merge(result[key] || {}, saved[key]);
      } else if (saved[key] !== undefined) {
        result[key] = saved[key];
      }
    });
    return result;
  }

  function read() {
    try {
      return merge(DEFAULTS, JSON.parse(localStorage.getItem('paigaam-config') || 'null'));
    } catch (_) {
      return clone(DEFAULTS);
    }
  }

  function save(config) {
    const clean = merge(DEFAULTS, config);
    try { localStorage.setItem('paigaam-config', JSON.stringify(clean)); } catch (_) { /* private browsing can block storage */ }
    return clean;
  }

  window.PAIGAAM_DEFAULTS = DEFAULTS;
  window.PaigaamConfig = { read, save, clone, merge };
}());
