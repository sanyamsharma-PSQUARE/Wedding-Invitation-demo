import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM, wait } from '../lib/gsap.js';

/* The pearl seal settles onto the paper while a champagne ring draws around it. */
export default function Preloader({ onDone }) {
  const ref = useRef(null);
  useGSAP(() => {
    const img = new Image(); img.src = "art/frame.webp";
    const imgReady = new Promise((r) => { if (img.complete) r(); else { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); } });
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const bar = ref.current.querySelector('.bar i');
    const prog = { v: 0 };
    if (!RM) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.ps svg circle', { drawSVG: '50% 50%', duration: 1.6, ease: 'power2.inOut' }, 0)
        .from('.ps img', { scale: 1.25, autoAlpha: 0, filter: 'blur(8px)', duration: 1.3 }, 0.3)
        .from('.nm', { autoAlpha: 0, letterSpacing: '0.7em', duration: 1.6 }, 0.9)
        .from('.bar', { autoAlpha: 0, duration: 0.8 }, 1.4);
      gsap.to(prog, { v: 0.85, duration: 2.2, ease: 'power1.out', onUpdate: () => { bar.style.transform = `scaleX(${prog.v})`; } });
    }
    Promise.all([Promise.race([Promise.all([imgReady, fonts, new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = "art/env.webp"; }), new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = "art/wax.webp"; })]), wait(6000)]), wait(RM ? 200 : 2700)]).then(() => {
      bar.style.transform = 'scaleX(1)';
      if (RM) { onDone(); return; }
      gsap.to(ref.current, { autoAlpha: 0, duration: 0.9, delay: 0.25, ease: 'power2.inOut', onStart: onDone });
    });
  }, { scope: ref });

  return (
    <div id="pre" ref={ref} role="status" aria-label="Loading invitation">
      <div className="in">
        <div className="ps"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="78" transform="rotate(-90 80 80)" /></svg><img src="art/wax-sm.webp" alt="" /></div>
        <div className="nm">Prabhsimran<i>&amp;</i>Aarzoo</div>
        <div className="bar"><i /></div>
      </div>
    </div>
  );
}
