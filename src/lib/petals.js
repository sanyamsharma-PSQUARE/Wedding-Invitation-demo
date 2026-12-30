import { RM } from './gsap.js';

/* Rose petals for the countdown. Each sprite row is one curved petal rendered
   through a full turn, so a falling petal really tumbles. One is let go with
   every second that passes; it sways down, lands, rests a while and fades. */
const CELL = 128, ROWS = 4, TURN = 24, REST = 16;
const rnd = (a, b) => a + Math.random() * (b - a);

export function createPetals(canvas) {
  const x = canvas.getContext('2d');
  const img = new Image();
  let W = 0, H = 0, raf = 0, last = 0, on = false, ready = false, drift = 2, air = [], floor = [];
  let soft = null; // the same petals out of focus, for the few nearest the eye

  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1), r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w !== W) floor = floor.map((p) => ({ ...p, x: (p.x / (W || w)) * w }));
    floor.forEach((p) => { p.y += h - (H || h); });
    W = w; H = h; canvas.width = W * d; canvas.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    if (!on) draw();
  };
  const make = (y = -40) => {
    const near = Math.random() < 0.14;
    const s = (near ? rnd(46, 60) : rnd(20, 36)) * (W > 900 ? 1.3 : 1);
    // most fall down the two sides, so the words stay clear
    const side = Math.random() < 0.72, at = side ? (Math.random() < 0.5 ? rnd(0.02, 0.24) : rnd(0.76, 0.98)) : rnd(0.24, 0.76);
    return { near, s, row: (Math.random() * ROWS) | 0, f: rnd(0, TURN), vf: rnd(5, 10) * (Math.random() < 0.5 ? -1 : 1),
      x: near ? (Math.random() < 0.5 ? rnd(-0.02, 0.12) : rnd(0.88, 1.02)) * W : at * W, y,
      a: rnd(0, 6.28), va: rnd(-0.5, 0.5), v: (near ? 74 : 34) + s * 0.55, sw: rnd(14, 34), ph: rnd(0, 6.28), w: rnd(0.9, 1.5),
      land: H - rnd(14, 78), t: 0 };
  };
  const rest = (p) => ({ ...p, y: p.land, life: 0, f: Math.round(p.f) });
  const blit = (p, alpha, px, py, sq = 1) => {
    const src = p.near && soft ? soft : img, k = src === soft ? 0.25 : 1;
    const f = ((Math.floor(p.f) % TURN) + TURN) % TURN;
    x.save(); x.globalAlpha = alpha; x.translate(px, py); if (sq !== 1) x.scale(1, sq); x.rotate(p.a);
    x.drawImage(src, f * CELL * k, p.row * CELL * k, CELL * k, CELL * k, -p.s / 2, -p.s / 2, p.s, p.s); x.restore();
  };
  function draw() {
    if (!ready || !W) return;
    x.clearRect(0, 0, W, H);
    floor.forEach((p) => {
      const al = Math.min(1, p.life < REST ? 1 : 1 - (p.life - REST) / 3);
      x.save(); x.globalAlpha = 0.16 * al; x.translate(p.x, p.y + p.s * 0.16); x.scale(1, 0.32);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, p.s * 0.5); g.addColorStop(0, '#7A4A34'); g.addColorStop(1, 'rgba(122,74,52,0)');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, p.s * 0.5, 0, 7); x.fill(); x.restore();
      blit(p, al, p.x, p.y, 0.62);
    });
    air.forEach((p) => {
      const al = Math.min(1, Math.max(0, (p.y + 10) / 90)) * (p.near ? 0.7 * Math.min(1, Math.max(0, (H - 10 - p.y) / 90)) : 1);
      const px = p.x + Math.sin(p.ph + p.t * p.w) * p.sw;
      // a petal passing behind the lettering turns faint, then comes back
      const off = Math.abs(px - W / 2) - Math.min(W * 0.28, 170), under = p.y - H * 0.8;
      const clear = Math.min(1, Math.max(0.3, 0.3 + Math.max(off, under) / 60));
      blit(p, al * clear, px, p.y);
    });
  }
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    drift -= dt; if (drift < 0) { drift = rnd(1.4, 2.6) * Math.min(1, 900 / W); if (air.length < 26) air.push(make()); }
    air = air.filter((p) => {
      p.t += dt;
      const c = Math.cos(p.ph + p.t * p.w);               // slowest at the ends of each sway, like a leaf
      p.y += p.v * (0.72 + 0.5 * Math.abs(c)) * dt; p.f += p.vf * dt * (0.6 + 0.6 * Math.abs(c)); p.a += p.va * dt;
      if (p.near) return p.y < H + 60;
      if (p.y < p.land) return true;
      p.x += Math.sin(p.ph + p.t * p.w) * p.sw; floor.push(rest(p)); return false;
    });
    floor.forEach((p) => { p.life += dt; }); floor = floor.filter((p) => p.life < REST + 3);
    if (floor.length > 34) floor[0].life = Math.max(floor[0].life, REST);
    draw();
  };

  img.onload = () => {
    soft = document.createElement('canvas'); soft.width = img.width / 4; soft.height = img.height / 4;
    const sx = soft.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(img, 0, 0, soft.width, soft.height);
    ready = true; size();
    // a few have already fallen before the guest arrives
    for (let i = 0; i < Math.round(Math.min(26, 13 + W / 110)); i++) {
      const p = make(); if (p.near) continue;
      if (i % 3) p.x = W / 2 + (rnd(-1, 1) + rnd(-1, 1)) * Math.min(W * 0.34, 330); // gathered at the foot of the arch
      floor.push({ ...rest(p), life: RM ? 0 : rnd(0, REST * 0.7) });
    }
    draw();
  };
  img.src = 'art/petals.webp';
  const ro = new ResizeObserver(size); ro.observe(canvas);
  return {
    drop() { if (on && ready && air.length < 30) air.push(make()); },
    play() { if (on || RM) return; on = true; last = performance.now(); raf = requestAnimationFrame(tick); },
    pause() { on = false; cancelAnimationFrame(raf); },
    destroy() { on = false; cancelAnimationFrame(raf); ro.disconnect(); },
  };
}
