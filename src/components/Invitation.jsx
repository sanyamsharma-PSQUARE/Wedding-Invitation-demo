import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';
import { FAMILIES } from '../data/content.js';

export default function Invitation() {
  const ref = useRef(null);
  useGSAP(() => {
    if (RM) return;
    document.fonts.ready.then(() => {
      const split = SplitText.create(ref.current.querySelectorAll('[data-fill]'), { type: 'words' });
      // ink the words in as the text itself crosses the screen: fully written
      // by the time its last line is in view, before the flower appears
      gsap.fromTo(split.words, { opacity: 0.12 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: ref.current.querySelector('.wrap'), start: 'top 82%', end: 'bottom 92%', scrub: 0.5 } });
    });
    gsap.from('.inm', { autoAlpha: 0, yPercent: 40, duration: 1.4, stagger: 0.2, ease: 'expo.out', scrollTrigger: { trigger: '.inm', start: 'top 85%', once: true } });
  }, { scope: ref });
  return (
    <section className="pw2" ref={ref}>
      <div className="wrap">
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
