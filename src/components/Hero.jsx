import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';
import SaveDate from './SaveDate.jsx';

/* The card drawn from the envelope: names on cream cotton paper inside a
   torn-paper collage of painted bougainvillea, clouds and the haveli. */
export default function Hero({ play }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (!play || RM) return;
    const split = SplitText.create('.ph .nm .w', { type: 'chars' });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.ph .frm', { scale: 1.1 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)
      .from('.ph .lab', { autoAlpha: 0, duration: 1.2 }, 0.6)
      .from(split.chars, { autoAlpha: 0, y: 14, filter: 'blur(6px)', duration: 1.2, stagger: 0.05 }, 0.8)
      .from('.ph .amp', { autoAlpha: 0, duration: 1 }, 1.4)
      .from('.ph .rule', { scaleX: 0, autoAlpha: 0, duration: 1.1 }, 1.8)
      .from('.ph .dt,.ph .pl,.ph .savedate', { autoAlpha: 0, y: 8, duration: 1, stagger: 0.12 }, 2)
      .add(() => FX.motes(true), 1.2);
    gsap.to('.ph .frm', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } });
  }, { scope: ref, dependencies: [play] });
  return (
    <section className="ph" id="hero" ref={ref} aria-label="Invitation">
      <div className="frm" role="img" aria-label="Painted bougainvillea and haveli" />
      <div className="tx">
        <span className="lab">Together with their families</span>
        <h1 className="nm"><span className="w">Prabhsimran</span><span className="amp">&amp;</span><span className="w">Aarzoo</span></h1>
        <svg className="rule" viewBox="0 0 200 20" aria-hidden="true"><use href="#rule" /></svg>
        <div className="dt">31 . 01 . 2027</div>
        <div className="pl">Chandigarh</div>
        <SaveDate className="hsd" />
      </div>
    </section>
  );
}
