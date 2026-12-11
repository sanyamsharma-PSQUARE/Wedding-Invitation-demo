import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';
import { FAMILIES } from '../data/content.js';

/* Letterpress wording. Scrolling inks each word in, as if being pressed. */
export default function Invitation() {
  const ref = useRef(null);
  useGSAP(() => {
    if (RM) return;
    document.fonts.ready.then(() => {
      const split = SplitText.create(ref.current.querySelectorAll('[data-fill]'), { type: 'words' });
      gsap.fromTo(split.words, { opacity: 0.12 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.icard', start: 'top 72%', end: 'bottom 78%', scrub: 0.6 } });
    });
    gsap.from('.icard .mono', { autoAlpha: 0, scale: 0.9, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.icard', start: 'top 82%', once: true } });
    gsap.from('.inm', { autoAlpha: 0, letterSpacing: '0.5em', duration: 1.6, ease: 'power3.out', stagger: 0.2, scrollTrigger: { trigger: '.inm', start: 'top 85%', once: true } });
  }, { scope: ref });
  return (
    <section className="inv" id="inv" ref={ref}>
      <div className="icard">
        <svg className="mono" viewBox="0 0 200 260" aria-hidden="true"><use href="#mono" /></svg>
        <p className="grace" data-fill="">With joy in our hearts and the blessings of our elders</p>
        <svg className="rule" aria-hidden="true"><use href="#rule" /></svg>
        <p className="par" data-fill=""><b>{FAMILIES.groom[0]}</b><b>&amp; {FAMILIES.groom[1]}</b></p>
        <p className="req" data-fill="">request the honour of your presence at the wedding of their son</p>
        <p className="inm">Prabhsimran</p>
        <p className="with">with</p>
        <p className="inm" style={{ marginTop: 0 }}>Aarzoo</p>
        <p className="req" data-fill="">daughter of</p>
        <p className="par" data-fill="" style={{ marginTop: 6 }}><b>{FAMILIES.bride[0]}</b><b>&amp; {FAMILIES.bride[1]}</b></p>
        <p className="note">Family names are placeholders for now.</p>
      </div>
    </section>
  );
}
