// @ts-check

let confettiStarted = false;

export function startConfetti() {
  if (confettiStarted) return;
  const canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('confetti'));
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  confettiStarted = true;
  let w = 0;
  let h = 0;

  function resize() {
    if (!canvas) return;
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Dorado, carmesí y un toque acero sutil
  const colors = ['#c89b54', '#e5c17b', '#f2d99b', '#8b1318', '#b82026', '#cfd4dc'];
  const shapes = /** @type {const} */ (['circle', 'ribbon', 'poly', 'poly']);
  const count = window.innerWidth < 768 ? 34 : 58;

  function createPiece(randomY = false) {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -16 - Math.random() * 40,
      size: Math.random() * 4.5 + 3.5,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      vy: Math.random() * 0.55 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      swayAmp: Math.random() * 0.55 + 0.2,
      swaySpeed: Math.random() * 0.025 + 0.012,
      swayPhase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.045,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: Math.random() * 0.045 + 0.018,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.45 + 0.4
    };
  }

  const pieces = Array.from({ length: count }, () => createPiece(true));

  /** @param {ReturnType<typeof createPiece>} p */
  function drawPiece(p) {
    if (!ctx) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(1, Math.max(0.18, Math.abs(Math.cos(p.tilt))));
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;

    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'ribbon') {
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-p.size, -p.size * 0.3);
      ctx.quadraticCurveTo(0, p.size * 0.6, p.size, -p.size * 0.2);
      ctx.stroke();
    } else {
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, -s * 0.4);
      ctx.lineTo(s * 0.6, -s * 0.5);
      ctx.lineTo(s * 0.8, s * 0.45);
      ctx.lineTo(-s * 0.5, s * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      p.swayPhase += p.swaySpeed;
      p.tilt += p.tiltSpeed;
      p.angle += p.spin;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;

      if (p.y > h + 18) {
        pieces[i] = createPiece(false);
        continue;
      }
      if (p.x < -18) p.x = w + 18;
      if (p.x > w + 18) p.x = -18;

      drawPiece(p);
    }
    requestAnimationFrame(loop);
  }

  loop();
}