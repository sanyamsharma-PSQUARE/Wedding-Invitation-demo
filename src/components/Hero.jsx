import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

/* The card drawn from the envelope (first screen): names on cream cotton paper inside a
   torn-paper collage of painted bougainvillea, clouds and the haveli. */
export default function Hero({ play }) {
  const ref = useRef(null);
  useGSAP(() => {
    // The card that rose out of the envelope already shows this screen,
    // exactly, so nothing here animates in a second time.
    if (play && !RM) FX.motes(true);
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
      </div>
    </section>
  );
}
