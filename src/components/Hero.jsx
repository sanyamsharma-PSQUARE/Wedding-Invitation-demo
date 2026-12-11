import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM, isTouch } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

const ARCH = 'M2 100V30C2 14 22 8 34 5C42 3 48 1.5 50 0C52 1.5 58 3 66 5C78 8 98 14 98 30V100';

/* The sculpted paper poppy, the couple's names in letterpress capitals
   and a champagne arch drawn around them. A soft light drifts across the
   paper (or follows the cursor on desktop) so the relief feels real. */
export default function Hero({ play }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (!play || RM) return;
    const split = SplitText.create('.hnames .nmw', { type: 'chars' });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('#heroImg', { scale: 1.12, filter: 'blur(10px) brightness(1.08)', autoAlpha: 0 }, { scale: 1, filter: 'blur(0px) brightness(1)', autoAlpha: 1, duration: 3, ease: 'power2.out' }, 0)
      .from('.hero .arch path', { drawSVG: '50% 50%', duration: 2.2, ease: 'power2.inOut' }, 0.3)
      .from('.hero .lab', { autoAlpha: 0, letterSpacing: '0.8em', duration: 1.6 }, 0.8)
      .from(split.chars, { autoAlpha: 0, y: 10, filter: 'blur(6px)', duration: 1.2, stagger: { each: 0.04, from: 'center' } }, 1.1)
      .from('.hnames .amp', { autoAlpha: 0, scale: 0.7, duration: 1.2 }, 1.7)
      .from('.hero .rule', { scaleX: 0, autoAlpha: 0, duration: 1.2 }, 2.1)
      .from('.hdate,.hplace', { autoAlpha: 0, y: 8, duration: 1, stagger: 0.12 }, 2.3)
      .from('.cue', { scaleY: 0, duration: 1 }, 2.8)
      .add(() => FX.motes(true), 1.5);
    gsap.to('.cue', { opacity: 0.25, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 4 });

    // Light across the paper: follows the cursor on desktop, drifts on its own on phones.
    const light = ref.current.querySelector('.light');
    if (isTouch) {
      gsap.fromTo(light, { '--lx': '20%', '--ly': '35%' }, { '--lx': '78%', '--ly': '58%', duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    } else {
      const lx = gsap.quickTo(light, '--lx', { duration: 1.2, ease: 'power3.out' });
      const ly = gsap.quickTo(light, '--ly', { duration: 1.2, ease: 'power3.out' });
      const px = gsap.quickTo('#heroImg', 'x', { duration: 1.4, ease: 'power3.out' });
      const el = ref.current;
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
        lx(`${u * 100}%`); ly(`${v * 100}%`); px((u - 0.5) * -14);
      };
      el.addEventListener('pointermove', move);
    }
    // The poppy settles slower than the page as you scroll away: depth.
    gsap.to('#heroImg', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .txt', { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } });
  }, { scope: ref, dependencies: [play] });

  return (
    <section className="hero" id="hero" ref={ref} aria-label="Invitation">
      <div className="art"><img id="heroImg" src="art/poppy.webp" alt="A sculpted ivory paper poppy" fetchPriority="high" /></div>
      <div className="light" />
      <svg className="arch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={ARCH} strokeWidth="1" /></svg>
      <div className="txt">
        <span className="lab">Together with their families</span>
        <h1 className="hnames">
          <span className="nmw">Prabhsimran</span>
          <span className="amp">&amp;</span>
          <span className="nmw">Aarzoo</span>
        </h1>
        <svg className="rule" aria-hidden="true"><use href="#rule" /></svg>
        <div className="hdate">31 JANUARY &amp; 1 FEBRUARY 2027</div>
        <div className="hplace">Chandigarh</div>
      </div>
      <i className="cue" />
    </section>
  );
}
