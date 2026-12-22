import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM } from '../lib/gsap.js';

export default function Finale({ line = 'and the Singh & Garg families', after = null }) {
  const ref = useRef(null);
  useGSAP(() => {
    gsap.fromTo('.pf .bg', { yPercent: -4 }, { yPercent: 2, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    if (!RM) gsap.from('.pf .tx > *', { autoAlpha: 0, y: 18, duration: 1.4, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 60%', once: true } });
  }, { scope: ref });
  return (
    <footer className="pf" id="fin" ref={ref}>
      <div className="bg" />
      <div className="tx">
        <span className="lab">With love and gratitude</span>
        <p className="nm">Prabhsimran<span className="amp">&amp;</span>Aarzoo</p>
        <p className="fy">{line}</p>
        {after && <p className="ft">{after}</p>}
      </div>
      <button className="btn top" onClick={() => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })}>Back to the top</button>
    </footer>
  );
}
