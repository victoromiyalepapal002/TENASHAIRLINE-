/* 3D flowing hair strands drawn on a canvas. Reused on every page:
   <canvas class="silk" data-shape="lock | ribbon | halo"></canvas>            */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const COLORS = ["236,214,170", "196,154,98", "232,190,178", "150,190,190"];

  function point(shape, u, s, t) {
    // u: which strand (0..1), s: position along it (0..1). Returns [x, y, z] in about -1..1
    const a = u * Math.PI * 2;
    if (shape === "ribbon") {
      const x = s * 3.2 - 1.6;
      return [x, Math.sin(s * 5 + t + u * 1.6) * .32 + (u - .5) * .55, Math.cos(s * 4 + t * .7 + u * 3) * .5];
    }
    if (shape === "halo") {
      const th = s * 4.4 + a + t * .25, r = .85 + .16 * Math.sin(s * 7 + a * 3 + t);
      return [Math.cos(th) * r, Math.sin(s * 3 + a + t) * .28 + (s - .5) * .35, Math.sin(th) * r];
    }
    // lock: a falling, twisting wave of hair
    const r = .22 + .62 * Math.sin(s * Math.PI * .85) + .05 * Math.sin(u * 37);
    const th = a + s * 2.3 + Math.sin(s * 5 - t) * .35;
    return [Math.cos(th) * r + Math.sin(s * 7 - t * 1.4) * .13, s * 2.2 - 1.1, Math.sin(th) * r];
  }

  function start(canvas) {
    const ctx = canvas.getContext("2d");
    const shape = canvas.dataset.shape || "lock";
    let w = 0, h = 0, visible = true, raf = 0, px = 0, py = 0, tx = 0, ty = 0;

    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw(performance.now());
    }
    function draw(ms) {
      const t = still.matches ? 1.2 : ms / 1400;
      px += (tx - px) * .05; py += (ty - py) * .05;
      const yaw = t * .22 + px * .7, tilt = py * .35;
      const spin = shape === "ribbon" ? Math.sin(t * .2) * .3 + px * .4 : yaw;
      const cy = Math.cos(spin), sy = Math.sin(spin), cx = Math.cos(tilt), sx = Math.sin(tilt);
      const band = shape === "halo" && h < 300; // short page header: spread the ring wide
      const scale = shape === "ribbon" ? w / 3 : band ? w * .42 : Math.min(w, h) * .4;
      const tall = shape === "ribbon" || band ? h * .6 : scale;
      const strands = w < 500 ? 54 : 84, steps = 34;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 0; i < strands; i++) {
        const u = i / strands, col = COLORS[i % 11 === 0 ? 2 : i % 7 === 0 ? 3 : i % 2];
        let prev = null;
        for (let k = 0; k <= steps; k++) {
          const s = k / steps;
          const [x, y, z] = point(shape, u, s, t);
          const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
          const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
          const p = 3.2 / (3.2 + z2);
          const cur = [w / 2 + x1 * scale * p, h / 2 + y2 * Math.min(scale, tall) * p];
          if (prev) {
            const depth = Math.max(0, Math.min(1, (1.1 - z2) / 2.2));
            const fade = Math.sin(Math.PI * (k - .5) / steps);
            ctx.strokeStyle = `rgba(${col},${(.06 + depth * .42) * fade * (shape === "ribbon" || band ? .55 : 1)})`;
            ctx.lineWidth = (.4 + depth * 1.3) * p;
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
          }
          prev = cur;
        }
      }
    }
    function loop(ms) { draw(ms); raf = requestAnimationFrame(loop); }
    function run() {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden && !still.matches) raf = requestAnimationFrame(loop);
      else draw(performance.now());
    }
    const stage = canvas.parentElement;
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      stage.style.setProperty("--tx", tx.toFixed(3)); stage.style.setProperty("--ty", ty.toFixed(3));
    });
    stage.addEventListener("pointerleave", () => {
      tx = ty = 0; stage.style.setProperty("--tx", 0); stage.style.setProperty("--ty", 0);
    });
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(canvas);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    size(); run();
  }
  document.querySelectorAll("canvas.silk").forEach(start);
})();

// 3D tilt on product and team photos
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  const frame = e => e.target.closest(".grid .arch, .team .arch");
  addEventListener("pointermove", e => {
    const a = frame(e); if (!a) return;
    const r = a.getBoundingClientRect();
    a.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 12}deg)`;
  });
  addEventListener("pointerout", e => {
    const a = frame(e); if (a && !a.contains(e.relatedTarget)) a.style.transform = "";
  });
}
