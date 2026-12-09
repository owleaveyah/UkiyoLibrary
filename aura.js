/**
 * Ukiyo Cuadro — Liquid Thermal-Aura Mesh Canvas (#aura-canvas)
 * Smooth 60fps organic ribbon waves & radial aura blooms,
 * dampened mouse-parallax, and automatic throttling when modal is open
 * or prefers-reduced-motion is enabled.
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

  const blobs = [
    { x: 0.22, y: 0.28, r: 0.42, color: "rgba(107, 33, 168, 0.78)", speed: 0.00032, phase: 0.0 },
    { x: 0.76, y: 0.26, r: 0.36, color: "rgba(157, 78, 221, 0.55)", speed: 0.00027, phase: 1.7 },
    { x: 0.52, y: 0.54, r: 0.34, color: "rgba(225, 29, 72, 0.58)", speed: 0.00038, phase: 3.1 },
    { x: 0.32, y: 0.76, r: 0.29, color: "rgba(255, 158, 0, 0.48)", speed: 0.00042, phase: 4.5 },
    { x: 0.68, y: 0.72, r: 0.22, color: "rgba(255, 243, 176, 0.26)", speed: 0.00035, phase: 2.3 }
  ];

  function resize() {
    const scale = 0.5; // Low-res buffer + CSS blur(48px) gives silky performance
    width = Math.max(320, Math.floor(window.innerWidth * scale));
    height = Math.max(240, Math.floor(window.innerHeight * scale));
    canvas.width = width;
    canvas.height = height;
    drawFrame(performance.now());
  }

  function drawFrame(now) {
    const t = reduceMotionQuery.matches ? 1200 : now;

    ctx.fillStyle = "#07040D";
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "screen";

    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      const waveX = Math.sin(t * b.speed + b.phase) * 0.14;
      const waveY = Math.cos(t * (b.speed * 1.15) + b.phase * 1.3) * 0.12;
      const cx = (b.x + waveX) * width;
      const cy = (b.y + waveY) * height;
      const radius = b.r * Math.max(width, height);

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.04, cx, cy, radius);
      grad.addColorStop(0, b.color);
      grad.addColorStop(0.55, b.color.replace(/[\d.]+\)$/, "0.18)"));
      grad.addColorStop(1, "rgba(7, 4, 13, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle diagonal cosmic ribbon sweep
    const ribbonOffset = Math.sin(t * 0.00022) * height * 0.16;
    const ribbonGrad = ctx.createLinearGradient(0, height * 0.25 + ribbonOffset, width, height * 0.75 - ribbonOffset);
    ribbonGrad.addColorStop(0, "rgba(107, 33, 168, 0)");
    ribbonGrad.addColorStop(0.35, "rgba(225, 29, 72, 0.24)");
    ribbonGrad.addColorStop(0.65, "rgba(255, 158, 0, 0.22)");
    ribbonGrad.addColorStop(1, "rgba(7, 4, 13, 0)");

    ctx.fillStyle = ribbonGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    rafId = window.requestAnimationFrame(loop);

    if (reduceMotionQuery.matches) return;

    // Throttle to ~12fps when modal is open to prioritize flipbook smoothness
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
    targetMouseX = -nx * 26;
    targetMouseY = -ny * 26;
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
