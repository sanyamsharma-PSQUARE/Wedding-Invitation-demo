import { root } from './gsap.js';

/* Paper grain and champagne foil, generated once so they cost no requests. */
export function initTextures() {
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const x = c.getContext('2d');
  const img = x.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random();
    const fibre = Math.random() < 0.012;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v < 0.5 ? 90 : 255;
    img.data[i + 3] = fibre ? 26 : v * 12;
  }
  x.putImageData(img, 0, 0);
  x.strokeStyle = 'rgba(120,95,55,.05)';
  for (let k = 0; k < 14; k++) {
    x.beginPath();
    const sx = Math.random() * 180, sy = Math.random() * 180;
    x.moveTo(sx, sy);
    x.quadraticCurveTo(sx + Math.random() * 30 - 15, sy + Math.random() * 30 - 15, sx + Math.random() * 40 - 20, sy + Math.random() * 40 - 20);
    x.stroke();
  }
  root.style.setProperty('--grain', `url(${c.toDataURL('image/png')})`);

  const stripe = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><path d="M-2 12L12 -2" stroke="rgba(255,250,235,.28)" stroke-width="1"/></svg>`;
  root.style.setProperty('--foil',
    `url("data:image/svg+xml,${encodeURIComponent(stripe)}"),linear-gradient(160deg,#E9DCC0 0%,#CDB689 28%,#F2E7CE 46%,#BFA373 66%,#E4D3AE 84%,#C8AF80 100%)`);
}
