import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { SITE } from '../data/content.js';
import SaveDate from './SaveDate.jsx';

const T = Date.parse(SITE.weddingAt);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function timeLeft() {
  const m = Math.floor((T - Date.now()) / 60000);
  if (m <= 0) return m > -24 * 60 ? 'Today is the day' : 'Thank you for celebrating with us';
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
  if (d > 0) return `${plural(d, 'day')} and ${plural(h, 'hour')} to go`;
  return `${plural(h, 'hour')} and ${plural(mi, 'minute')} to go`;
}

/* The date card from the invitation suite, under a sheet of vellum tissue
   held by a gold brad. The date shows faintly through the tissue; when the
   card comes into view (or is tapped) the tissue lifts away. */
export default function DateCard() {
  const ref = useRef(null);
  const done = useRef(false);
  const [left, setLeft] = useState(timeLeft);
  useEffect(() => { const id = setInterval(() => setLeft(timeLeft()), 30000); return () => clearInterval(id); }, []);

  const { contextSafe } = useGSAP(() => {
    if (RM) { gsap.set('.vel', { autoAlpha: 0 }); done.current = true; return; }
    ScrollTrigger.create({ trigger: '.dcrd', start: 'center 62%', once: true, onEnter: () => lift() });
  }, { scope: ref });

  const lift = contextSafe(() => {
    if (done.current) return;
    done.current = true;
    haptic(8);
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('.vel', { rotationX: -58, y: -46, duration: 1.5 }, 0)
      .to('.vel', { autoAlpha: 0, duration: 0.7, ease: 'power1.in' }, 0.85)
      .fromTo('.dcrd .vig img', { scale: 1.08 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0.2)
      .from('.dcrd .dnum span', { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 0.55)
      .from('.dcrd .dd, .dcrd .dmy, .dcrd .left', { autoAlpha: 0, y: 8, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.7);
  });

  return (
    <section className="sec dsec" id="date" ref={ref}>
      <div className="hd"><h2 data-split="">Save the date</h2></div>
      <div className="dstage">
        <div className="dcrd">
          <div className="vig"><img src="art/env.webp" alt="Painted haveli and gardens" loading="lazy" /></div>
          <p className="dd">Sunday</p>
          <p className="dnum" aria-label="31"><span>3</span><span>1</span></p>
          <p className="dmy">January 2027</p>
          <svg className="rule" aria-hidden="true"><use href="#rule" /></svg>
          <p className="left">{left}</p>
        </div>
        <button className="vel" onClick={lift} aria-label="Lift the tissue to see the date">
          <span className="brad" aria-hidden="true" />
          <span className="vmono" aria-hidden="true">P<i>&amp;</i>A</span>
        </button>
      </div>
      <p className="rcp" data-r="">The celebrations continue with our reception on Monday, 1 February.</p>
      <SaveDate />
    </section>
  );
}
