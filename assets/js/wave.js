(function () {
  "use strict";
  // Decorative wave. Without JS or with reduced motion, the static SVG background stays.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var FRAME = 1000 / 30;
  var root = document.documentElement;
  var button = document.getElementById("motionToggle");
  var paused = localStorage.getItem("motion") === "paused";
  var time = 0, last = 0, raf = 0;

  var waves = Array.prototype.map.call(document.querySelectorAll("canvas[data-wave]"), function (canvas) {
    canvas.parentElement.classList.add("has-wave");
    return { canvas: canvas, ctx: canvas.getContext("2d"), visible: false, w: 0, h: 0, x: 0.7, targetX: 0.7, pull: 0, targetPull: 0 };
  });

  function lineY(wave, u, f) {
    var t = time * 0.00035;
    var spread = 0.08 + 0.36 * Math.abs(Math.sin(Math.PI * (u * 1.15 + 0.12) + Math.sin(t * 0.7) * 0.35));
    return (0.68 - 0.34 * u * u + 0.06 * Math.sin(u * 5.2 + 0.6 - t * 2) +
      (f - 0.5) * spread * Math.cos(u * 3.1 + f * 1.4 + t) -
      wave.pull * (0.08 + 0.16 * f) * Math.exp(-Math.pow((u - wave.x) / 0.11, 2))) * wave.h;
  }

  function draw(wave) {
    var ctx = wave.ctx, w = wave.w, h = wave.h, lines = w < 768 ? 22 : 38, i, x, f;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = wave.gradient;
    for (i = 0; i < lines; i++) {
      f = i / (lines - 1);
      ctx.globalAlpha = 0.25 + 0.55 * Math.sin(Math.PI * f);
      ctx.beginPath();
      for (x = 0; x <= w + 16; x += 16) ctx.lineTo(x, lineY(wave, x / w, f));
      ctx.stroke();
    }
    ctx.fillStyle = "#22d3ee";
    for (i = 0; i < 16; i++) {
      f = 0.45 + ((i * 0.0344 + time * 0.000012) % 0.55);
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 0.001 + i * 2);
      ctx.beginPath();
      ctx.arc(f * w, lineY(wave, f, ((i * 5) % 8) / 7), 1.3 + (i % 3) * 0.6, 0, 6.3);
      ctx.fill();
    }
  }

  function resize(wave) {
    var ratio = Math.min(devicePixelRatio || 1, 1.5);
    wave.w = wave.canvas.clientWidth;
    wave.h = wave.canvas.clientHeight;
    wave.canvas.width = wave.w * ratio;
    wave.canvas.height = wave.h * ratio;
    wave.ctx.scale(ratio, ratio);
    wave.gradient = wave.ctx.createLinearGradient(0, 0, wave.w, 0);
    wave.gradient.addColorStop(0.12, "rgba(0, 163, 224, 0)");
    wave.gradient.addColorStop(0.5, "rgba(3, 105, 161, 0.55)");
    wave.gradient.addColorStop(0.8, "#00a3e0");
    wave.gradient.addColorStop(1, "#22d3ee");
    draw(wave);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < FRAME) return;
    time += Math.min(now - last, 100);
    last = now;
    waves.forEach(function (wave) {
      if (!wave.visible) return;
      wave.x += (wave.targetX - wave.x) * 0.08;
      wave.pull += (wave.targetPull - wave.pull) * 0.06;
      draw(wave);
    });
  }

  function update() {
    cancelAnimationFrame(raf);
    root.classList.toggle("motion-paused", paused);
    button.setAttribute("aria-pressed", paused);
    if (!paused && waves.some(function (wave) { return wave.visible; })) raf = requestAnimationFrame(frame);
  }

  button.hidden = false;
  button.addEventListener("click", function () {
    paused = !paused;
    localStorage.setItem("motion", paused ? "paused" : "running");
    update();
  });

  waves.forEach(function (wave) {
    var section = wave.canvas.parentElement;
    section.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      wave.targetX = e.clientX / wave.w;
      wave.targetPull = 1;
    });
    section.addEventListener("pointerleave", function () { wave.targetPull = 0; });
    new ResizeObserver(function () { resize(wave); }).observe(wave.canvas);
    new IntersectionObserver(function (entries) {
      wave.visible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(wave.canvas);
  });
  update();
})();
