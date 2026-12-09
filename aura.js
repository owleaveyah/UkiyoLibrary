/**
 * Ukiyo Cuadro — Diagonal Thermal-Aura Streaks Canvas (#aura-canvas)
 * Recreates layered diagonal golden-cream -> coral -> violet lens-flare streaks
 * drifting over a matte charcoal-grain void at 60fps, with dampened mouse
 * parallax and automatic throttling when the reader modal is open.
 */
(function () {
  const canvas = document.getElementById("aura-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let rafId = null;
  let isThrottled = false;
  let lastFrameTime = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;

  // Elongated diagonal thermal streaks matching the reference light-flare composition
  const streaks = [
    // Upper-left twin diagonal flare
    {
      x: 0.14, y: 0.20, rx: 0.40, ry: 0.066, angle: -0.96,
      driftX: 0.065, driftY: 0.075, speed: 0.00024, phase: 0.0, alpha: 1.0
    },
    {
      x: 0.04, y: 0.28, rx: 0.30, ry: 0.054, angle: -1.02,
      driftX: 0.055, driftY: 0.065, speed: 0.00029, phase: 1.4, alpha: 0.92
    },
    // Lower-right twin diagonal flare
    {
      x: 0.85, y: 0.80, rx: 0.42, ry: 0.068, angle: -0.88,
      driftX: 0.065, driftY: 0.065, speed: 0.00022, phase: 2.6, alpha: 1.0
    },
    {
      x: 0.92, y: 0.72, rx: 0.28, ry: 0.054, angle: -0.94,
      driftX: 0.05, driftY: 0.06, speed: 0.00027, phase: 3.9, alpha: 0.88
    },
    // Subtle secondary diagonal flares sweeping slowly along opposite edges
    {
      x: 0.82, y: 0.16, rx: 0.26, ry: 0.046, angle: -0.82,
      driftX: 0.055, driftY: 0.05, speed: 0.00019, phase: 5.1, alpha: 0.52
    },
    {
      x: 0.16, y: 0.84, rx: 0.26, ry: 0.046, angle: -0.92,
      driftX: 0.055, driftY: 0.05, speed: 0.00021, phase: 0.8, alpha: 0.48
    }
  ];

  function resize() {
    const scale = 0.65;
    width = Math.max(420, Math.floor(window.innerWidth * scale));
    height = Math.max(300, Math.floor(window.innerHeight * scale));
    canvas.width = width;
    canvas.height = height;
    drawFrame(performance.now());
  }

  function drawStreak(cx, cy, rx, ry, angle, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(1, ry / rx);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0.0, `rgba(255, 245, 185, ${(0.96 * alpha).toFixed(3)})`);
    grad.addColorStop(0.26, `rgba(255, 182, 72, ${(0.92 * alpha).toFixed(3)})`);
    grad.addColorStop(0.48, `rgba(232, 92, 138, ${(0.76 * alpha).toFixed(3)})`);
    grad.addColorStop(0.72, `rgba(126, 58, 224, ${(0.56 * alpha).toFixed(3)})`);
    grad.addColorStop(0.88, `rgba(74, 28, 138, ${(0.24 * alpha).toFixed(3)})`);
    grad.addColorStop(1.0, "rgba(18, 17, 21, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(now) {
    const t = reduceMotionQuery.matches ? 1800 : now;
    const baseSpan = Math.max(width, height);

    // Matte charcoal-void backdrop matching the reference texture
    ctx.fillStyle = "#121115";
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "screen";

    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      const cx = (s.x + Math.sin(t * s.speed + s.phase) * s.driftX) * width;
      const cy = (s.y + Math.cos(t * (s.speed * 1.13) + s.phase * 1.2) * s.driftY) * height;
      const pulse = 0.92 + Math.sin(t * (s.speed * 1.6) + s.phase) * 0.08;
      const rx = s.rx * baseSpan * pulse;
      const ry = s.ry * baseSpan * (0.94 + Math.cos(t * (s.speed * 1.4) + s.phase) * 0.06);
      const angle = s.angle + Math.sin(t * (s.speed * 0.8) + s.phase) * 0.07;

      drawStreak(cx, cy, rx, ry, angle, s.alpha);
    }

    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    rafId = window.requestAnimationFrame(loop);

    if (reduceMotionQuery.matches) return;

    const minDelta = isThrottled ? 85 : 16;
    if (now - lastFrameTime < minDelta) return;
    lastFrameTime = now;

    // Dampened mouse parallax (0.04 damping)
    currentMouseX += (targetMouseX - currentMouseX) * 0.04;
    currentMouseY += (targetMouseY - currentMouseY) * 0.04;
    canvas.style.transform = `translate3d(${currentMouseX.toFixed(2)}px, ${currentMouseY.toFixed(2)}px, 0)`;

    drawFrame(now);
  }

  window.addEventListener("pointermove", (e) => {
    if (reduceMotionQuery.matches || isThrottled) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    targetMouseX = -nx * 24;
    targetMouseY = -ny * 24;
  }, { passive: true });

  window.addEventListener("resize", resize);
  reduceMotionQuery.addEventListener("change", () => drawFrame(performance.now()));

  window.UkiyoAura = {
    setThrottled(flag) {
      isThrottled = Boolean(flag);
    }
  };

  resize();
  if (!reduceMotionQuery.matches) {
    rafId = window.requestAnimationFrame(loop);
  }
})();
