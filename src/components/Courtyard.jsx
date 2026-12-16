import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';

const W = FUNCTIONS.find((f) => f.id === 'wedding');

export default function Courtyard() {
  const ref = useRef(null);
  useGSAP(() => {
    if (RM) return;
    gsap.fromTo('.court figure img', { yPercent: 6, scale: 1.06 }, { yPercent: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.court figure', { clipPath: 'inset(12% 8% 12% 8%)', autoAlpha: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.court figure', start: 'top 85%', once: true } });
  }, { scope: ref });
  return (
    <section className="court" ref={ref}>
      <div className="hd"><h2 data-split="">The venue</h2><p data-r="">Where we will say our vows</p></div>
      <figure><img src="art/court.webp" alt="Painting of a haveli courtyard with a fountain" loading="lazy" /></figure>
      <h3 data-r="">{W.venue}</h3>
      <p className="ven" data-r="">{W.area}</p>
      <a className="btn" href={W.maps} target="_blank" rel="noopener" data-r="">Directions</a>
    </section>
  );
}
