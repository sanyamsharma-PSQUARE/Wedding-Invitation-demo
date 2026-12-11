import { $, RM } from './gsap.js';

/* One fixed 2D canvas for tumbling rose petals (bursts on key moments)
   and slow gold motes that only appear over the hero and the night finale. */
function createFX() {
  const c = $('#fx');
  const x = c.getContext('2d');
  let W, H, dpr, parts = [], run = false, raf, motes = false;
  const hz = $('#hero'), fz = $('#fin');
  const colors = [['#FFFDF8', '#EDE3D1'], ['#FBF6EC', '#E6D6B8'], ['#FFFFFF', '#EFE6D6'], ['#F7EEDC', '#D9C49A']];

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function petal(px, py) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4, sp = 4 + Math.random() * 6;
    return { k: 'p', x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08,
      f: Math.random() * 6, vf: 0.04 + Math.random() * 0.06, s: 7 + Math.random() * 7, c: colors[(Math.random() * colors.length) | 0], life: 1 };
  }
  function zone() {
    if (!motes) return null;
    const a = hz.getBoundingClientRect(), b = fz.getBoundingClientRect();
    if (b.top < H * 0.9) return [Math.max(0, b.top), H];
    if (a.bottom > H * 0.3) return [0, Math.min(H, a.bottom)];
    return null;
  }
  function mote(z) {
    return { k: 'm', x: Math.random() * W, y: z[0] + (z[1] - z[0]) * (0.3 + Math.random() * 0.7), vy: -(0.15 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 0.15, s: 0.6 + Math.random() * 1.8, ph: Math.random() * 6, life: 1 };
  }
  function drawPetal(p) {
    const fl = Math.cos(p.f);
    x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.max(0.15, Math.abs(fl)));
    x.globalAlpha = Math.min(1, p.life * 1.5);
    const g = x.createRadialGradient(0, p.s * 0.4, 0, 0, 0, p.s * 1.1);
    g.addColorStop(0, fl > 0 ? p.c[0] : p.c[1]); g.addColorStop(1, fl > 0 ? p.c[1] : p.c[0]);
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -p.s);
    x.bezierCurveTo(p.s * 0.95, -p.s * 0.7, p.s * 0.75, p.s * 0.8, 0, p.s);
    x.bezierCurveTo(-p.s * 0.75, p.s * 0.8, -p.s * 0.95, -p.s * 0.7, 0, -p.s); x.fill();
    x.globalAlpha *= 0.35; x.strokeStyle = '#C8B48C'; x.lineWidth = 0.5;
    x.beginPath(); x.moveTo(0, -p.s * 0.7); x.quadraticCurveTo(p.s * 0.1, 0, 0, p.s * 0.8); x.stroke();
    x.restore();
  }
  function drawMote(m) {
    m.ph += 0.03;
    x.globalAlpha = (0.35 + 0.35 * Math.sin(m.ph)) * m.life;
    const g = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.s * 4);
    g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    x.fillStyle = g; x.beginPath(); x.arc(m.x, m.y, m.s * 4, 0, 7); x.fill();
  }
  function step() {
    x.clearRect(0, 0, W, H);
    const z = zone();
    if (z && parts.filter((p) => p.k === 'm').length < (W < 600 ? 18 : 28) && Math.random() < 0.3) parts.push(mote(z));
    parts = parts.filter((p) => {
      if (p.k === 'p') {
        p.vy += 0.14; p.vx *= 0.982; p.vy *= 0.982; p.vy = Math.min(p.vy, 2.4);
        p.x += p.vx + Math.sin(p.f) * 0.6; p.y += p.vy; p.r += p.vr; p.f += p.vf;
        if (p.vy > 1) p.life -= 0.004;
        drawPetal(p); return p.life > 0 && p.y < H + 40;
      }
      p.x += p.vx; p.y += p.vy; if (!z) p.life -= 0.03;
      drawMote(p); return p.life > 0 && p.y > -20;
    });
    x.globalAlpha = 1;
    if ((parts.length || motes) && !document.hidden) raf = requestAnimationFrame(step); else run = false;
  }
  function go() { if (!run) { run = true; raf = requestAnimationFrame(step); } }
  addEventListener('resize', size); size();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (parts.length || motes)) go(); });
  return {
    burst(px, py, n) { if (RM) return; for (let k = 0; k < n; k++) parts.push(petal(px, py)); go(); },
    motes(on) { if (RM) return; motes = on; if (on) go(); },
  };
}

/* Created once the canvas, hero and finale exist in the DOM. */
let impl = null;
export const FX = {
  init() { if (!impl && $('#fx')) impl = createFX(); },
  burst(x, y, n) { impl && impl.burst(x, y, n); },
  motes(on) { impl && impl.motes(on); },
};
