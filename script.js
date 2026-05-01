/* ── Floating hearts ─────────────────────────────────────── */
const HEART_EMOJIS = ['❤️', '💕', '💖', '💗', '💓', '🌸', '✨'];

function spawnHeart() {
  const bg = document.getElementById('heartsBg');
  const el = document.createElement('span');
  el.className = 'heart';
  el.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.fontSize = (Math.random() * 1.2 + 0.7) + 'rem';
  const dur = Math.random() * 8 + 7;
  el.style.animationDuration = dur + 's';
  el.style.animationDelay = Math.random() * 4 + 's';
  bg.appendChild(el);
  setTimeout(() => el.remove(), (dur + 4) * 1000);
}

// Spawn hearts periodically
setInterval(spawnHeart, 700);
for (let i = 0; i < 8; i++) spawnHeart(); // initial batch

/* ── Confetti ────────────────────────────────────────────── */
const CONFETTI_COLORS = [
  '#ff6b9d', '#c084fc', '#fbbf24', '#34d399',
  '#60a5fa', '#f87171', '#a78bfa', '#fb923c'
];

function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  const count = 140;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';

    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const size  = Math.random() * 10 + 6;
    const left  = Math.random() * 100;
    const delay = Math.random() * 0.8;
    const dur   = Math.random() * 2.5 + 2;
    const shape = Math.random() > 0.5 ? '50%' : '2px';

    piece.style.cssText = `
      background: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: ${shape};
      left: ${left}vw;
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(piece);
  }

  // Clean up after animation
  setTimeout(() => container.innerHTML = '', 4500);
}

/* ── Button click → reveal ───────────────────────────────── */
document.getElementById('mainBtn').addEventListener('click', () => {
  const landing = document.getElementById('landing');
  const content = document.getElementById('content');

  // Trigger confetti immediately
  launchConfetti();

  // Fade out landing
  landing.classList.add('fade-out');

  // Show content
  content.classList.remove('hidden');
  requestAnimationFrame(() => {
    content.classList.add('visible');
  });

  // Remove landing from layout after transition
  setTimeout(() => {
    landing.style.display = 'none';
    // Start scroll reveal after content is visible
    initReveal();
  }, 900);
});

/* ── Scroll-reveal ───────────────────────────────────────── */
function initReveal() {
  const targets = document.querySelectorAll(
    '.message-card, .photo-card, .wish-card, .section-title, .hero-inner, .footer'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings inside a grid
          const delay = getSiblingIndex(entry.target) * 80;
          setTimeout(() => entry.target.classList.add('in-view'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach(el => observer.observe(el));
}

function getSiblingIndex(el) {
  let i = 0;
  let sib = el.previousElementSibling;
  while (sib) { i++; sib = sib.previousElementSibling; }
  return i;
}
