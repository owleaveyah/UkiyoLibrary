/**
 * Ukiyo Cuadro — Subtle Corner Thermal-Aura Canvas (#aura-canvas)
 * Mirrors the uploaded 4s reference loop in a subtle, viewport-fitted composition:
 * matte charcoal-grain void with alternating diagonal thermal-aura ovals
 * breathing smoothly in the top-left and bottom-right corners.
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

  function resize() {
    const scale = 0.65;
    width = Math.max(360, Math.floor(window.innerWidth * scale));
    height = Math.max(260, Math.floor(window.innerHeight * scale));
    canvas.width = width;
    canvas.height = height;
    drawFrame(performance.now());
  }

  /**
   * Draws a diagonally tilted thermal oval (pale-cream core -> peach/amber ->
   * coral-magenta -> soft violet halo -> transparent).
   * When intensity is low, the core fades first, leaving a faint violet rim
   * exactly like the 00:01 and 00:03 states in the reference clip.
   */
  function drawThermalOval(cx, cy, rx, ry, angle, intensity) {
    if (intensity <= 0.01) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(1, ry / rx);

    const coreBoost = Math.pow(intensity, 1.45);
    const rimBoost = Math.pow(intensity, 0.72);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0.0, `rgba(255, 245, 190, ${(0.56 * coreBoost).toFixed(3)})`);
    grad.addColorStop(0.24, `rgba(255, 184, 88, ${(0.50 * coreBoost).toFixed(3)})`);
    grad.addColorStop(0.46, `rgba(226, 88, 146, ${(0.42 * rimBoost).toFixed(3)})`);
    grad.addColorStop(0.70, `rgba(124, 52, 208, ${(0.36 * rimBoost).toFixed(3)})`);
    grad.addColorStop(0.88, `rgba(74, 26, 132, ${(0.18 * rimBoost).toFixed(3)})`);
    grad.addColorStop(1.0, "rgba(18, 17, 21, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(now) {
    const t = reduceMotionQuery.matches ? 800 : now;

    // Matte near-black charcoal backdrop
    ctx.fillStyle = "#121115";
    ctx.fillRect(0, 0, width, height);

    // Responsive sizing fitted to viewport so center stays calm & open
    const fitUnit = Math.min(width, height);
    const wideBoost = Math.min(1.35, Math.max(0.9, width / (height * 1.4)));

    // Gentle ~7.5s alternating breathing cycle matching the 00:00 -> 00:04 progression
    const cycle = (t * 0.00084);
    const tlWave = 0.5 + 0.5 * Math.sin(cycle);           // Top-left bright -> dims at 00:03
    const brWave = 0.5 + 0.5 * Math.sin(cycle - 2.15);    // Bottom-right dims at 00:01 -> peaks at 00:03

    const px = currentMouseX * 0.35;
    const py = currentMouseY * 0.35;

    ctx.globalCompositeOperation = "screen";

    // === TOP-LEFT CORNER: Twin overlapping diagonal thermal ovals ===
    const tlPrimaryIntensity = 0.22 + 0.78 * tlWave;
    const tlSecondaryIntensity = 0.14 + 0.72 * Math.max(0, Math.sin(cycle + 0.55) * 0.5 + 0.5);

    drawThermalOval(
      width * (0.065 + 0.015 * Math.sin(cycle * 0.7)) + px,
      height * (0.14 + 0.02 * Math.cos(cycle * 0.6)) + py,
      fitUnit * (0.28 + 0.07 * tlWave) * wideBoost,
      fitUnit * (0.056 + 0.018 * tlWave),
      -0.98 + 0.04 * Math.sin(cycle * 0.5),
      tlPrimaryIntensity
    );

    drawThermalOval(
      width * (-0.01 + 0.012 * Math.cos(cycle * 0.8)) + px,
      height * (0.21 + 0.018 * Math.sin(cycle * 0.5)) + py,
      fitUnit * (0.23 + 0.05 * tlSecondaryIntensity) * wideBoost,
      fitUnit * (0.046 + 0.012 * tlSecondaryIntensity),
      -1.03,
      tlSecondaryIntensity
    );

    // === BOTTOM-RIGHT CORNER: Single pulsing diagonal thermal oval (cropped at corner) ===
    const brIntensity = 0.24 + 0.76 * brWave;

    drawThermalOval(
      width * (0.91 - 0.018 * brWave) - px,
      height * (0.86 - 0.02 * brWave) - py,
      fitUnit * (0.24 + 0.11 * brWave) * wideBoost,
      fitUnit * (0.046 + 0.03 * brWave),
      -0.84 + 0.03 * Math.cos(cycle * 0.5),
      brIntensity
    );

    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    rafId = window.requestAnimationFrame(loop);

    if (reduceMotionQuery.matches) return;

    const minDelta = isThrottled ? 85 : 16;
    if (now - lastFrameTime < minDelta) return;
    lastFrameTime = now;

    // Dampened mouse parallax (kept internal to canvas so canvas always fits 100vw x 100vh)
    currentMouseX += (targetMouseX - currentMouseX) * 0.04;
    currentMouseY += (targetMouseY - currentMouseY) * 0.04;

    drawFrame(now);
  }

  window.addEventListener("pointermove", (e) => {
    if (reduceMotionQuery.matches || isThrottled) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    targetMouseX = -nx * 22;
    targetMouseY = -ny * 22;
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
