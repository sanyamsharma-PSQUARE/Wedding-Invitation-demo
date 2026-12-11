import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

const LINES = ['Your blessing has been sent.', 'Another shower of petals for the couple.', 'They will feel this one too.'];

/* Paper waves at the close. Guests can shower the couple with ivory petals. */
export default function Finale() {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useGSAP(() => {
    gsap.fromTo('.fin .bg', { yPercent: 6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }, { scope: ref });
  const shower = () => {
    haptic(16);
    setN((x) => x + 1);
    const w = innerWidth;
    for (let k = 0; k < 5; k++) setTimeout(() => FX.burst(w * (0.15 + Math.random() * 0.7), innerHeight + 10, 9), k * 120);
    if (!RM) gsap.fromTo('.blow p', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' });
  };
  return (
    <footer className="fin" id="fin" ref={ref}>
      <div className="bg" />
      <div className="tx">
        <img className="ps" src="art/pseal.webp" alt="" data-r="" />
        <p className="w" data-r="">With love and gratitude,</p>
        <p className="nn" data-r=""><span>Prabhsimran</span><span className="amp">&amp;</span><span>Aarzoo</span></p>
        <p className="fy" data-r="">and the Singh &amp; Garg families</p>
        <div className="blow" data-r="">
          <button className="btn" onClick={shower}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3C6 6 6 11 10 15C14 11 14 6 10 3Z" /><path d="M10 15V18" /></svg>
            Shower them with petals
          </button>
          <p aria-live="polite">{n ? LINES[(n - 1) % LINES.length] : ''}</p>
        </div>
      </div>
      <button className="btn top" onClick={() => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })}>Back to the top</button>
    </footer>
  );
}
