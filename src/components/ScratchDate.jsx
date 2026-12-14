import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';
import SaveDate from './SaveDate.jsx';

/* Champagne gold leaf over the date. Scratch it away with a finger;
   once enough is cleared the rest dissolves and the date settles in. */
export default function ScratchDate() {
  const ref = useRef(null);
  const [done, setDone] = useState(false);
  const api = useRef({});

  useGSAP(() => {
    const el = ref.current;
    const plate = el.querySelector('.plate');
    const foil = el.querySelector('.foil');
    const ctx = foil.getContext('2d', { willReadFrequently: true });
    let finished = false, last = null, moves = 0, buzz = 0, touched = false;

    function paint() {
      const r = plate.getBoundingClientRect();
      if (!r.width || finished) return;
      const d = Math.min(2, devicePixelRatio || 1);
      foil.width = Math.round(r.width * d); foil.height = Math.round(r.height * d);
      const w = foil.width, h = foil.height;
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      [[0, '#D8C39A'], [0.25, '#F1E5C8'], [0.45, '#C8AE7E'], [0.62, '#F4EAD2'], [0.82, '#BFA170'], [1, '#E2D0A9']].forEach(([o, c]) => g.addColorStop(o, c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // fine brushed grain
      for (let y = 0; y < h; y += d * 1.5) { ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,252,240' : '110,82,40'},${Math.random() * 0.09})`; ctx.fillRect(0, y, w, d * 0.7); }
      for (let k = 0; k < 1400; k++) { ctx.fillStyle = `rgba(${Math.random() < 0.6 ? '255,253,244' : '100,72,32'},${Math.random() * 0.25})`; ctx.fillRect(Math.random() * w, Math.random() * h, d, d); }
      // inner hairline, like a foil-stamped border
      ctx.strokeStyle = 'rgba(255,250,236,.7)'; ctx.lineWidth = d;
      ctx.strokeRect(14 * d, 14 * d, w - 28 * d, h - 28 * d);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(90,66,32,.78)';
      ctx.font = `italic 400 ${30 * d}px "Cormorant Garamond"`;
      ctx.fillText('Scratch to reveal', w / 2, h * 0.52);
      ctx.font = `400 ${10 * d}px Jost`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${3 * d}px`;
      ctx.fillStyle = 'rgba(90,66,32,.6)';
      ctx.fillText('OUR WEDDING DAY', w / 2, h * 0.52 + 34 * d);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    const pos = (e) => { const r = foil.getBoundingClientRect(), d = foil.width / r.width; return [(e.clientX - r.left) * d, (e.clientY - r.top) * d, d]; };
    function scratch(e) {
      if (finished) return;
      const [x, y, d] = pos(e);
      ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineWidth = 44 * d;
      ctx.beginPath(); ctx.moveTo(...(last || [x, y])); ctx.lineTo(x, y); ctx.stroke(); last = [x, y];
      if (Math.random() < 0.15) FX.burst(e.clientX, e.clientY, 1);
      const now = performance.now(); if (now - buzz > 90) { haptic(4); buzz = now; }
      if (++moves % 8 === 0) check();
    }
    function check() {
      const { data } = ctx.getImageData(0, 0, foil.width, foil.height);
      let c = 0, n = 0;
      for (let k = 3; k < data.length; k += 96) { n++; if (data[k] < 30) c++; }
      if (c / n > 0.45) reveal();
    }
    function reveal() {
      if (finished) return;
      finished = true; haptic(22);
      const r = plate.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 30);
      setDone(true);
      if (RM) { foil.style.display = 'none'; gsap.set('.after', { autoAlpha: 1 }); return; }
      gsap.timeline()
        .to(foil, { autoAlpha: 0, filter: 'blur(6px)', duration: 0.8, ease: 'power2.out' })
        .to('.hint2,.alt', { autoAlpha: 0, duration: 0.3 }, 0)
        .fromTo('.plate .dt', { scale: 0.96 }, { scale: 1, duration: 1.2, ease: 'power3.out' }, 0.1)
        .to('.after', { autoAlpha: 1, duration: 0.9 }, 0.6)
        .from('.after > *', { y: 16, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 0.6)
        .add(() => ScrollTrigger.refresh());
    }
    const down = (e) => {
      foil.setPointerCapture(e.pointerId); last = null;
      if (!touched) { touched = true; gsap.to('.hint2', { autoAlpha: 0.4, duration: 0.3 }); }
      scratch(e);
    };
    const move = (e) => { if (foil.hasPointerCapture(e.pointerId)) scratch(e); };
    const up = () => { last = null; if (!finished) check(); };
    foil.addEventListener('pointerdown', down);
    foil.addEventListener('pointermove', move);
    foil.addEventListener('pointerup', up);
    foil.addEventListener('pointercancel', up);
    api.current.reveal = reveal;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(paint);
    const ro = new ResizeObserver(paint);
    ro.observe(plate);
    return () => {
      ro.disconnect();
      foil.removeEventListener('pointerdown', down); foil.removeEventListener('pointermove', move);
      foil.removeEventListener('pointerup', up); foil.removeEventListener('pointercancel', up);
    };
  }, { scope: ref });

  return (
    <section className="sec press" id="date" ref={ref}>
      <div className="hd"><span className="lab" data-r="">The wedding day</span><h2 data-split="">Save the date</h2></div>
      <div className={`plate${done ? ' done' : ''}`} data-r="">
        <div className="dt" aria-hidden={!done}><span className="dw">Sunday</span><span className="dn">31</span><span className="dm">January 2027</span></div>
        <canvas className="foil" aria-label="Gold leaf. Scratch with your finger to reveal the wedding date." />
      </div>
      <p className="hint2" data-r=""><span className="lab">Use your finger to scratch</span></p>
      <button className="alt" onClick={() => api.current.reveal && api.current.reveal()}>Reveal without scratching</button>
      <div className="after">
        <p>And the celebrations continue with our reception on Monday, 1 February.</p>
        <SaveDate />
      </div>
    </section>
  );
}
