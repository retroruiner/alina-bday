/* ── Twemoji — рендерит эмодзи как SVG (флаги работают на Windows) ── */
twemoji.parse(document.body, { folder: 'svg', ext: '.svg' });

/* ── Canvas sparkle trail ────────────────────────────────────────
   Рисуем искры на canvas вместо создания DOM-нод — в 10-20 раз
   быстрее, никакого мусора в дереве, не вызывает reflow/repaint.
──────────────────────────────────────────────────────────────── */
const sparkleCanvas = document.createElement('canvas');
sparkleCanvas.style.cssText =
  'position:fixed;inset:0;pointer-events:none;z-index:9997;';
document.body.appendChild(sparkleCanvas);
const ctx = sparkleCanvas.getContext('2d');

function resizeCanvas() {
  sparkleCanvas.width  = window.innerWidth;
  sparkleCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const SPARKLE_CHARS = ['✦', '✧', '⋆', '·', '✸', '✺', '⁺'];
const sparkles = [];       // живой пул частиц
let mouseX = -200, mouseY = -200;
let lastSparkleMs = 0;

// Добавляем частицу только когда прошло >70мс
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  const now = Date.now();
  if (now - lastSparkleMs > 100) {
    sparkles.push({
      x:    e.clientX,
      y:    e.clientY,
      char: SPARKLE_CHARS[Math.floor(Math.random() * SPARKLE_CHARS.length)],
      life: 1.0,
      size: Math.random() * 11 + 7,
      vx:   (Math.random() - 0.5) * 1.2,
      vy:  -(Math.random() * 1.6 + 0.5),
      hue:  Math.random() * 60 + 285,
    });
    lastSparkleMs = now;
  }
});

/* ── Cursor dot (transform вместо left/top) ─────────────────── */
const cursorDot = document.getElementById('cursorDot');
// Убираем transition из CSS — перемещаем через transform каждый кадр

/* ── Основной RAF-цикл ──────────────────────────────────────── */
function rafLoop() {
  // 1. Курсор — всегда
  cursorDot.style.transform =
    `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

  // 2. Искры — только если есть активные частицы
  if (sparkles.length > 0) {
    ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.life -= 0.042;
      p.x    += p.vx;
      p.y    += p.vy;
      if (p.life <= 0) { sparkles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = `hsl(${p.hue}, 100%, 78%)`;
      ctx.font        = `${p.size}px serif`;
      ctx.textAlign   = 'center';
      ctx.fillText(p.char, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(rafLoop);
}
requestAnimationFrame(rafLoop);

/* ── Floating hearts ────────────────────────────────────────── */
const HEARTS   = ['❤️', '💕', '💖', '💗', '🌸', '✨', '🌷', '💝'];
const heartsBg = document.getElementById('heartsBg');
const MAX_HEARTS = 12; // лимит, чтобы не плодить бесконечно

function spawnHeart() {
  if (heartsBg.children.length >= MAX_HEARTS) return;
  const el = document.createElement('span');
  el.className  = 'heart';
  el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
  el.style.left        = Math.random() * 100 + 'vw';
  el.style.fontSize    = (Math.random() * 1.0 + 0.6) + 'rem';
  const dur = Math.random() * 9 + 8;
  el.style.animationDuration = dur + 's';
  el.style.animationDelay    = Math.random() * 2 + 's';
  heartsBg.appendChild(el);
  setTimeout(() => el.remove(), (dur + 3) * 1000);
}
setInterval(spawnHeart, 1200);
for (let i = 0; i < 6; i++) spawnHeart();

/* ── Confetti ───────────────────────────────────────────────── */
const CONFETTI_COLORS = [
  '#ff6b9d','#a78bfa','#f59e0b','#34d399',
  '#60a5fa','#fb7185','#c084fc','#fdba74',
];
const confettiContainer = document.getElementById('confettiContainer');

function launchConfetti() {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 130; i++) {
    const piece  = document.createElement('div');
    const size   = Math.random() * 9 + 5;
    const color  = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      width:${size}px;height:${size}px;
      background:${color};
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      left:${Math.random() * 100}vw;
      animation-duration:${Math.random() * 2.5 + 2}s;
      animation-delay:${Math.random() * 0.7}s;
    `;
    frag.appendChild(piece);
  }
  confettiContainer.appendChild(frag);
  setTimeout(() => (confettiContainer.innerHTML = ''), 4500);
}

/* ── Button click → reveal ──────────────────────────────────── */
document.getElementById('mainBtn').addEventListener('click', () => {
  const landing = document.getElementById('landing');
  const content = document.getElementById('content');

  launchConfetti();
  landing.classList.add('fade-out');
  content.classList.remove('hidden');
  requestAnimationFrame(() => content.classList.add('visible'));

  setTimeout(() => {
    landing.style.display = 'none';
    animateHeroLines();
    typewriterSub();
    initReveal();
    initTilt();
  }, 900);
});

/* ── Hero lines slide-up ────────────────────────────────────── */
function animateHeroLines() {
  document.querySelectorAll('.hero-line').forEach((line, i) => {
    line.style.transition =
      `opacity .7s cubic-bezier(.22,1,.36,1) ${0.1 + i * 0.22}s,
       transform .7s cubic-bezier(.22,1,.36,1) ${0.1 + i * 0.22}s`;
    line.getBoundingClientRect(); // force reflow
    line.style.opacity   = '1';
    line.style.transform = 'translateY(0)';
  });
}

/* ── Typewriter subtitle ────────────────────────────────────── */
function typewriterSub() {
  const el   = document.getElementById('heroSub');
  const text = 'сегодня твой особенный день ✨';
  let i = 0;
  function tick() {
    if (i <= text.length) {
      el.textContent = text.slice(0, i++);
      setTimeout(tick, i === 1 ? 1300 : 65);
    }
  }
  tick();
}

/* ── Scroll reveal ──────────────────────────────────────────── */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const delay = siblingIndex(entry.target) * 90;
      setTimeout(() => entry.target.classList.add('in-view'), delay);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function siblingIndex(el) {
  let i = 0, s = el.previousElementSibling;
  while (s) { i++; s = s.previousElementSibling; }
  return i;
}

/* ── 3D card tilt ───────────────────────────────────────────── */
function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r  = card.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      card.style.transform =
        `perspective(800px) rotateX(${dy * -9}deg) rotateY(${dx * 9}deg) scale(1.025)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
