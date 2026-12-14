import * as THREE from 'three';

/* Procedural materials for the opening: cotton paper with real fibres
   (colour + height -> normal map), woven linen, satin ribbon.
   Everything is drawn on canvases so nothing extra has to download. */

const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  return c;
}

// A tileable square of paper fibres, once for colour and once for height.
let FIB;
function fibres() {
  if (FIB) return FIB;
  const S = 512, col = canvas(S, S), hgt = canvas(S, S);
  const a = col.getContext('2d'), b = hgt.getContext('2d');
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * S, y = rnd() * S, ang = rnd() * Math.PI * 2, len = 5 + rnd() * 20;
    const cx = x + Math.cos(ang) * len * 0.5 + (rnd() - 0.5) * 6, cy = y + Math.sin(ang) * len * 0.5 + (rnd() - 0.5) * 6;
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    const lw = 0.5 + rnd() * 0.8, light = rnd() < 0.62;
    for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
      a.beginPath(); a.moveTo(x + ox, y + oy); a.quadraticCurveTo(cx + ox, cy + oy, ex + ox, ey + oy);
      a.lineWidth = lw; a.strokeStyle = light ? 'rgba(255,253,248,.55)' : 'rgba(150,122,84,.13)'; a.stroke();
      b.beginPath(); b.moveTo(x + ox, y + oy); b.quadraticCurveTo(cx + ox, cy + oy, ex + ox, ey + oy);
      b.lineWidth = lw * 1.4; b.strokeStyle = 'rgba(255,255,255,.22)'; b.stroke();
    }
  }
  for (let i = 0; i < 9000; i++) { // fine tooth
    const x = rnd() * S, y = rnd() * S, v = rnd() < 0.5 ? 255 : 0;
    b.fillStyle = `rgba(${v},${v},${v},.06)`; b.fillRect(x, y, 1.4, 1.4);
  }
  FIB = { col, hgt };
  return FIB;
}

function tile(ctx, img, w, h, scale) {
  const p = ctx.createPattern(img, 'repeat');
  if (p.setTransform) p.setTransform(new DOMMatrix().scale(scale));
  ctx.fillStyle = p; ctx.fillRect(0, 0, w, h);
}

// Height (grey) -> tangent-space normal map.
function normalFrom(hc, strength) {
  const w = hc.width, h = hc.height;
  const src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const out = canvas(w, h), octx = out.getContext('2d'), od = octx.createImageData(w, h), d = od.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) / 255 * strength, dy = (H(x, y + 1) - H(x, y - 1)) / 255 * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  octx.putImageData(od, 0, 0);
  return out;
}

const tex = (c, srgb, aniso) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso || 4;
  return t;
};

/* Paper sheet of world size (wu x hu). `draw` adds emboss and foil:
   draw({ alb, hgt, foil, px }) where px converts world units to pixels and
   the canvas origin is the sheet's top-left corner. */
export function paperSheet(wu, hu, res, base, draw) {
  const W = res, Hp = Math.round(res * hu / wu), px = W / wu;
  const alb = canvas(W, Hp), hgt = canvas(W, Hp), foil = canvas(W, Hp);
  const A = alb.getContext('2d'), Hc = hgt.getContext('2d'), F = foil.getContext('2d');
  const f = fibres();
  A.fillStyle = base; A.fillRect(0, 0, W, Hp);
  for (let i = 0; i < 46; i++) { // soft mottling of handmade sheet
    const x = rnd() * W, y = rnd() * Hp, r = 40 + rnd() * 180, g = A.createRadialGradient(x, y, 0, x, y, r);
    const c = rnd() < 0.5 ? '255,252,246' : '170,145,105';
    g.addColorStop(0, `rgba(${c},${rnd() < 0.5 ? 0.05 : 0.035})`); g.addColorStop(1, `rgba(${c},0)`);
    A.fillStyle = g; A.fillRect(0, 0, W, Hp);
  }
  tile(A, f.col, W, Hp, 0.7);
  Hc.fillStyle = 'rgb(128,128,128)'; Hc.fillRect(0, 0, W, Hp);
  tile(Hc, f.hgt, W, Hp, 0.7);
  F.fillStyle = '#000'; F.fillRect(0, 0, W, Hp);
  if (draw) draw({ alb: A, hgt: Hc, foil: F, px, w: W, h: Hp });
  return { map: tex(alb, true, 8), normalMap: tex(normalFrom(hgt, 2.2), false, 8), foilMap: tex(foil, false, 8) };
}

// Soft raised line (blind emboss): light ridge with a blurred falloff.
export function ridge(ctx, path, width, amt = 0.5) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.shadowColor = `rgba(255,255,255,${amt})`; ctx.shadowBlur = width * 2.4;
  ctx.strokeStyle = `rgba(255,255,255,${amt})`; ctx.lineWidth = width;
  path(ctx); ctx.stroke();
  ctx.restore();
}

export function linen() {
  const S = 512, c = canvas(S, S), x = c.getContext('2d'), h = canvas(S, S), y = h.getContext('2d');
  x.fillStyle = '#D9CFBF'; x.fillRect(0, 0, S, S);
  y.fillStyle = 'rgb(128,128,128)'; y.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 2) {
    const v = rnd(), w = rnd();
    x.fillStyle = `rgba(${v < 0.5 ? '255,250,240' : '120,100,72'},${0.02 + rnd() * 0.035})`; x.fillRect(0, i, S, 1);
    x.fillStyle = `rgba(${w < 0.5 ? '255,250,240' : '120,100,72'},${0.02 + rnd() * 0.03})`; x.fillRect(i, 0, 1, S);
    y.fillStyle = `rgba(255,255,255,${0.1 + rnd() * 0.15})`; y.fillRect(0, i, S, 1);
    y.fillStyle = `rgba(0,0,0,${0.08 + rnd() * 0.12})`; y.fillRect(i + 1, 0, 1, S);
  }
  for (let i = 0; i < 90; i++) { // a few slubs
    const px = rnd() * S, py = rnd() * S, l = 6 + rnd() * 18;
    x.fillStyle = 'rgba(250,244,232,.1)'; x.fillRect(px, py, l, 1);
    y.fillStyle = 'rgba(255,255,255,.14)'; y.fillRect(px, py, l, 1);
  }
  const map = tex(c, true, 8), nrm = tex(normalFrom(h, 1.0), false, 8);
  [map, nrm].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); });
  return { map, normalMap: nrm };
}

export function satin() {
  const c = canvas(256, 64), x = c.getContext('2d');
  x.fillStyle = '#F4EBD8'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 64; i++) { // lengthwise threads
    x.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '160,140,110'},${0.04 + rnd() * 0.08})`; x.fillRect(0, i, 256, 1);
  }
  x.fillStyle = 'rgba(150,128,96,.22)'; x.fillRect(0, 0, 256, 3); x.fillRect(0, 61, 256, 3); // selvedge
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 4, 256, 1); x.fillRect(0, 59, 256, 1);
  const t = tex(c, true, 8); t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function contactShadow() {
  const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(60,40,20,.5)'); g.addColorStop(0.55, 'rgba(60,40,20,.2)'); g.addColorStop(1, 'rgba(60,40,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = tex(c, true); return t;
}

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export function drawCover(ctx, img, x, y, w, h, fx = 0.5, fy = 0.5) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  ctx.drawImage(img, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
}
