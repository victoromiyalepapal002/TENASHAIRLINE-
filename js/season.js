/*
  SEASON'S GREETINGS (temporary): Christmas and New Year.
  Adds a greeting bar, twinkling lights under the header and soft falling snow.
  It switches itself on and off by date, so nothing needs removing afterwards.

  To change when it shows, edit START and END below (year-month-day).
  To preview any time, add ?season=xmas, ?season=both or ?season=newyear to a page address.
  To remove it for good, delete this file and the one <script ... season.js> line in each page.
*/
(function () {
  const START = "2026-12-01", END = "2027-01-06"; // shown from START to END, both days included

  const pad = n => String(n).padStart(2, "0");
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const forced = new URLSearchParams(location.search).get("season");

  let phase = null;
  if (["xmas", "both", "newyear"].includes(forced)) phase = forced;
  else if (forced !== "off" && today >= START && today <= END)
    phase = today <= "2026-12-25" ? "xmas" : today <= "2026-12-31" ? "both" : "newyear";
  if (!phase) return;

  const brand = (window.BRAND && window.BRAND.name) || "Tena's Hairline";
  const words = {
    xmas:    ["Merry Christmas", `Wishing you joy, love and beautiful hair this Christmas. With love, ${brand}.`],
    both:    ["Merry Christmas & a Happy New Year", `Thank you for being part of our year. Here's to a beautiful 2027. ${brand}.`],
    newyear: ["Happy New Year 2027", `New year, new look. Thank you for being part of our story. ${brand}.`]
  }[phase];

  const css = `
.season-bar { position: relative; display: flex; align-items: center; justify-content: center; gap: 12px; padding: 9px 44px; text-align: center; color: #f6e7c4; background: linear-gradient(180deg, #7a1626, #5a0f1c); border-bottom: 1px solid #c49a62; font: 500 .86rem/1.35 var(--body, system-ui, sans-serif); }
.season-bar strong { font: 500 1.02rem/1.2 var(--display, Georgia, serif); letter-spacing: .03em; color: #ecd6aa; margin-right: 8px; }
.season-bar .star { color: #c49a62; font-size: .8rem; flex: none; }
.season-bar button { position: absolute; right: 8px; top: 50%; translate: 0 -50%; width: 32px; height: 32px; border: 0; border-radius: 50%; background: none; color: #ecd6aa; font: 400 1.4rem/1 system-ui, sans-serif; cursor: pointer; }
.season-bar button:hover { background: rgb(255 255 255 / .12); }
@media (max-width: 560px) { .season-bar { padding: 8px 38px 8px 14px; font-size: .78rem; } .season-bar .star { display: none; } .season-bar strong { display: block; margin: 0 0 1px; } }

.season-on .bar::before, .season-on .bar::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 10px; pointer-events: none; background-repeat: repeat-x; background-size: 72px 10px; }
.season-on .bar::before { background-image:
  radial-gradient(circle at 12px 5px, #f1d79a 0 2.4px, rgb(241 215 154 / .35) 3px, transparent 5.5px),
  radial-gradient(circle at 48px 5px, #c8364d 0 2.4px, rgb(200 54 77 / .35) 3px, transparent 5.5px);
  animation: season-twinkle 2.6s ease-in-out infinite; }
.season-on .bar::after { background-image:
  radial-gradient(circle at 30px 5px, #3f9a68 0 2.4px, rgb(63 154 104 / .35) 3px, transparent 5.5px),
  radial-gradient(circle at 66px 5px, #fff 0 2px, rgb(255 255 255 / .4) 2.6px, transparent 5px);
  animation: season-twinkle 2.6s ease-in-out -1.3s infinite; }
@keyframes season-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }

.season-snow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; }
@media (prefers-reduced-motion: reduce) { .season-on .bar::before, .season-on .bar::after { animation: none; } }
`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  document.body.classList.add("season-on");

  // greeting bar (can be closed; stays closed for the visit)
  let closed = false;
  try { closed = sessionStorage.getItem("season-closed") === "1"; } catch (e) {}
  if (!closed) {
    const bar = document.createElement("div");
    bar.className = "season-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Season's greetings");
    const star = () => { const s = document.createElement("span"); s.className = "star"; s.setAttribute("aria-hidden", "true"); s.textContent = "✦"; return s; };
    const text = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = words[0];
    text.append(strong, words[1]);
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Close greeting");
    close.textContent = "×";
    close.addEventListener("click", () => {
      bar.remove();
      try { sessionStorage.setItem("season-closed", "1"); } catch (e) {}
    });
    bar.append(star(), text, star(), close);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // gentle snow, skipped for people who prefer less motion
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "season-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, flakes = [], raf = 0;

  const fit = () => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const want = Math.round(Math.min(70, Math.max(24, w / 18)));
    while (flakes.length < want) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.6, v: .35 + Math.random() * .9, s: Math.random() * 6.28, a: .55 + Math.random() * .45 });
    flakes.length = want;
  };
  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = .7;
    for (const f of flakes) {
      f.y += f.v; f.s += .012; f.x += Math.sin(f.s) * .4;
      if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(196,154,98,.55)"; // a fine gold edge so flakes show on light pages too
      ctx.stroke();
    }
    raf = requestAnimationFrame(frame);
  };
  fit();
  window.addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  });
  raf = requestAnimationFrame(frame);
})();
