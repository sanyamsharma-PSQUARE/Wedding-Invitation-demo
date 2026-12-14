import { loadImage, drawCover } from './paper.js';

/* Paint the first screen of the page (the hero, as it is laid out right now
   in the DOM) into a canvas, so the card that comes out of the envelope is
   pixel-for-pixel the page it turns into. Text is drawn glyph by glyph at
   the positions the browser chose, so kerning, spacing and wrapping match. */
export async function heroCanvas(vw, vh, dpr) {
  const hero = document.getElementById('hero');
  if (!hero) throw new Error('no hero');
  const c = document.createElement('canvas');
  c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingQuality = 'high';

  const hs = getComputedStyle(hero);
  ctx.fillStyle = hs.backgroundColor || '#F6F0E6';
  ctx.fillRect(0, 0, vw, vh);

  const frm = hero.querySelector('.frm');
  if (frm) {
    const r = frm.getBoundingClientRect();
    const img = await loadImage('art/frame.webp');
    drawCover(ctx, img, r.left, r.top, r.width, r.height);
  }

  const tx = hero.querySelector('.tx');
  await document.fonts.ready;
  const fonts = new Set();
  tx.querySelectorAll('*').forEach((el) => { const s = getComputedStyle(el); fonts.add(`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`); });
  await Promise.all([...fonts].map((f) => document.fonts.load(f).catch(() => null)));

  const walker = document.createTreeWalker(tx, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (el.closest('svg')) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    ctx.fillStyle = s.color;
    ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText('Hgy');
    const asc = m.fontBoundingBoxAscent || parseFloat(s.fontSize) * 0.9, desc = m.fontBoundingBoxDescent || parseFloat(s.fontSize) * 0.25;
    const upper = s.textTransform === 'uppercase';
    const t = n.textContent;
    for (let i = 0; i < t.length; i++) {
      const ch = upper ? t[i].toUpperCase() : t[i];
      if (!ch.trim()) continue;
      range.setStart(n, i); range.setEnd(n, i + 1);
      const r = range.getClientRects()[0];
      if (!r || !r.width) continue;
      ctx.fillText(ch, r.left, r.top + r.height * asc / (asc + desc));
    }
  }

  // ornamental rule (an <svg><use href="#rule"></svg>)
  const rule = tx.querySelector('svg.rule');
  const sym = document.getElementById('rule');
  if (rule && sym) {
    const r = rule.getBoundingClientRect(), col = getComputedStyle(rule).color;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sym.getAttribute('viewBox')}" width="${r.width}" height="${r.height}" style="color:${col}">${sym.innerHTML.replace(/currentColor/g, col)}</svg>`;
    const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    ctx.drawImage(img, r.left, r.top, r.width, r.height);
  }
  return c;
}
