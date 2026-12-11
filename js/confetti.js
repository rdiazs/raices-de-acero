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

/**
 * Lanza una ráfaga corta de confeti desde el punto pulsado
 * @param {number} [originX]
 * @param {number} [originY]
 */
export function burstConfetti(originX = window.innerWidth / 2, originY = window.innerHeight - 40) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('confetti-burst'));
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'confetti-burst';
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '999'
    });
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#c89b54', '#f2d99b', '#8b1318', '#d62828', '#e2e4e8'];
  const pieces = Array.from({ length: 22 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.3; // abanico hacia arriba
    const speed = Math.random() * 5.5 + 3.5;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 4 + 3.5,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      isCircle: Math.random() < 0.35,
      life: 1
    };
  });

  function frame() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22; // gravedad
      p.vx *= 0.98;
      p.rot += p.spin;
      p.life -= 0.028;

      if (p.life <= 0) continue;
      alive = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.isCircle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      }
      ctx.restore();
    }

    if (alive) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(frame);
}