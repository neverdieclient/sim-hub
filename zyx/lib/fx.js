/* ZYX · ambient theme effects.
 * Winter snow that settles on the composer and screen edge, autumn leaves,
 * spring/sakura petals, summer fireflies, Tokyo neon rain, Nord aurora.
 */
(() => {
  "use strict";
  const canvas = document.createElement("canvas");
  canvas.id = "fx";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  let W = 0, H = 0, dpr = 1, raf = 0;
  let palette = "night";
  let parts = [];
  let bins = new Float32Array(120);
  let binW = 0;
  let last = performance.now();
  let acc = 0;
  const binsBottom = new Float32Array(120);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    binW = W / bins.length;
    seed();
  }

  const CFG = {
  };

  function make(kind) {
    const base = { x: rnd(-40, W + 40), y: rnd(-H, H), vx: 0, vy: 0, r: 2, a: 1, rot: rnd(0, 6.28), vr: 0, hue: 0 };
    if (kind === "snow") return Object.assign(base, { r: rnd(1.1, 3.4), vy: rnd(22, 62), vx: rnd(-14, 14), a: rnd(0.35, 0.95), sway: rnd(0.4, 1.4), ph: rnd(0, 6.28) });
    if (kind === "leaf") return Object.assign(base, { r: rnd(3, 6.5), vy: rnd(16, 38), vx: rnd(-16, 6), vr: rnd(-1.4, 1.4), a: rnd(0.5, 0.9), hue: pick([18, 24, 32, 8, 42]), sway: rnd(0.6, 1.6), ph: rnd(0, 6.28) });
    if (kind === "petal") return Object.assign(base, { r: rnd(2.4, 5), vy: rnd(14, 34), vx: rnd(-12, 10), vr: rnd(-1.6, 1.6), a: rnd(0.5, 0.9), hue: palette === "sakura" ? pick([330, 340, 320]) : pick([330, 300, 285]), sway: rnd(0.8, 1.8), ph: rnd(0, 6.28) });
    if (kind === "rain") return Object.assign(base, { r: rnd(8, 22), vy: rnd(240, 420), vx: rnd(-30, -8), a: rnd(0.12, 0.4), hue: pick([200, 215, 260, 285]) });
    if (kind === "fly") return Object.assign(base, { r: rnd(1, 2.2), vy: rnd(-6, 6), vx: rnd(-10, 10), a: rnd(0.2, 0.8), ph: rnd(0, 6.28) });
    if (kind === "bokeh") return Object.assign(base, { r: rnd(6, 20), vy: rnd(-4, 6), vx: rnd(-6, 6), a: rnd(0.03, 0.1), ph: rnd(0, 6.28) });
    return Object.assign(base, { r: rnd(0.5, 1.6), vy: rnd(-4, 4), vx: rnd(-4, 4), a: rnd(0.1, 0.5), ph: rnd(0, 6.28) });
  }

  function seed() {
    const c = CFG[palette];
    parts = c && c.count ? Array.from({ length: c.count }, () => make(c.kind)) : [];
    bins.fill(0);
    binsBottom.fill(0);
  }

  function composerRect() {
    const el = document.querySelector(".composer");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 100 ? r : null;
  }

  function drawPile(arr, y, width, maxH, tint) {
    const has = arr.some((v) => v > 0.2);
    if (!has) return;
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    for (let i = 0; i < arr.length; i++) {
      const x = i * binW;
      const h = Math.min(maxH, arr[i]);
      ctx.lineTo(x, y - h);
      ctx.lineTo(x + binW, y - h);
    }
    ctx.lineTo(width, y + 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y - maxH, 0, y + 2);
    g.addColorStop(0, tint[0]);
    g.addColorStop(1, tint[1]);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, W, H);
    if (!parts.length && palette !== "nord") return;

    const cfg = CFG[palette] || { kind: "dust", count: 0 };
    const comp = composerRect();

    if (cfg.kind === "aurora") {
      for (let k = 0; k < 3; k++) {
        const y = H * 0.12 + k * 46;
        const g = ctx.createLinearGradient(0, y - 90, W, y + 90);
        g.addColorStop(0, "rgba(90,200,255,0)");
        g.addColorStop(0.35, k % 2 ? "rgba(120,255,220,.10)" : "rgba(120,180,255,.12)");
        g.addColorStop(0.65, "rgba(160,120,255,.09)");
        g.addColorStop(1, "rgba(90,200,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-20, y);
        for (let x = 0; x <= W + 20; x += 40) {
          ctx.lineTo(x, y + Math.sin((x / 260) + t / (2400 + k * 700) + k) * 40);
        }
        ctx.lineTo(W + 20, H * 0.5);
        ctx.lineTo(-20, H * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    for (const p of parts) {
      p.ph += dt * 1.4;
      if (cfg.kind === "snow") { p.x += (p.vx + Math.sin(p.ph) * 14 * p.sway) * dt; p.y += p.vy * dt; }
      else if (cfg.kind === "leaf") { p.x += (p.vx + Math.sin(p.ph) * 18 * p.sway) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      else if (cfg.kind === "petal") { p.x += (p.vx + Math.sin(p.ph) * 22 * p.sway) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      else if (cfg.kind === "rain") { p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (cfg.kind === "fly") { p.x += (p.vx + Math.sin(p.ph) * 8) * dt; p.y += (p.vy + Math.cos(p.ph * 0.7) * 6) * dt; }
      else { p.x += p.vx * dt; p.y += p.vy * dt; }

      // settle on the composer (winter) or on the bottom edge
      if (cfg.kind === "snow" && comp && p.y > comp.top && p.x > comp.left && p.x < comp.right && p.y < comp.top + 40) {
        const i = Math.max(0, Math.min(bins.length - 1, Math.floor((p.x - comp.left) / Math.max(1, comp.width / bins.length))));
        bins[i] = Math.min(14, bins[i] + rnd(0.12, 0.3));
        Object.assign(p, make("snow"), { y: rnd(-60, -10), x: rnd(comp.left, comp.right) });
      }
      if (p.y > H - 2) {
        if (cfg.kind === "snow") {
          const i = Math.max(0, Math.min(binsBottom.length - 1, Math.floor(p.x / binW)));
          binsBottom[i] = Math.min(46, binsBottom[i] + rnd(0.18, 0.4));
        }
        Object.assign(p, make(cfg.kind), { y: rnd(-H * 0.5, -10), x: rnd(-20, W + 20) });
      }
      if (p.x < -60) p.x = W + 40;
      if (p.x > W + 60) p.x = -40;

      ctx.save();
      if (cfg.kind === "snow") {
        ctx.globalAlpha = p.a;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else if (cfg.kind === "leaf" || cfg.kind === "petal") {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = cfg.kind === "leaf" ? `hsl(${p.hue} 72% 55%)` : `hsl(${p.hue} 78% 78%)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.7, p.r, 0, 0, 6.283);
        ctx.fill();
      } else if (cfg.kind === "rain") {
        ctx.globalAlpha = p.a;
        ctx.strokeStyle = `hsl(${p.hue} 90% 72%)`;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 1.5, p.y + p.r); ctx.stroke();
      } else if (cfg.kind === "fly") {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7);
        g.addColorStop(0, "rgba(255,238,150,.9)");
        g.addColorStop(1, "rgba(255,220,120,0)");
        ctx.globalAlpha = p.a * 0.7 * (0.6 + 0.4 * Math.sin(p.ph));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 7, 0, 6.283); ctx.fill();
      } else if (cfg.kind === "bokeh") {
        ctx.globalAlpha = p.a;
        ctx.fillStyle = "#e8d9ff";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        ctx.globalAlpha = p.a;
        ctx.fillStyle = "#c9d4ff";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }

    if (cfg.kind === "snow") {
      if (comp) drawPile(bins, comp.top, comp.width, 14, ["rgba(255,255,255,.95)", "rgba(255,255,255,.55)"]);
      drawPile(binsBottom, H, W, 46, ["rgba(255,255,255,.92)", "rgba(255,255,255,.5)"]);
    }
  }

  function setPalette(p) {
    palette = p && CFG[p] ? p : "night";
    seed();
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) last = performance.now();
  });
  resize();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  window.ZYXFX = { set: setPalette, get palette() { return palette; } };
})();
