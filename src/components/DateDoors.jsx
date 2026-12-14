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

/* A carved ivory jharokha, its two doors left a crack ajar. Tap and they
   swing open onto the painted view; the date rises in beneath the sill. */
export default function DateDoors() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(timeLeft);
  useEffect(() => { const id = setInterval(() => setLeft(timeLeft()), 30000); return () => clearInterval(id); }, []);

  const { contextSafe } = useGSAP(() => {
    if (RM) return;
    // the doors settle a little ajar as the window comes into view
    gsap.fromTo('.leaf.l', { rotationY: 0 }, { rotationY: -6, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.win', start: 'top 70%', once: true } });
    gsap.fromTo('.leaf.r', { rotationY: 0 }, { rotationY: 5, duration: 1.6, delay: 0.08, ease: 'power2.inOut', scrollTrigger: { trigger: '.win', start: 'top 70%', once: true } });
  }, { scope: ref });

  const reveal = contextSafe(() => {
    if (open) return;
    setOpen(true);
    haptic(14);
    if (RM) {
      gsap.set('.leaf.l', { rotationY: -112 }); gsap.set('.leaf.r', { rotationY: 112 });
      gsap.set('.jhint', { autoAlpha: 0 }); gsap.set('.dblk', { autoAlpha: 1 });
      ScrollTrigger.refresh();
      return;
    }
    gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => ScrollTrigger.refresh() })
      .to('.jhint', { autoAlpha: 0, duration: 0.3 }, 0)
      .to('.ring', { rotation: 28, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
      .to('.leaf.l', { rotationY: -112, duration: 1.7, ease: 'power3.inOut' }, 0.3)
      .to('.leaf.r', { rotationY: 112, duration: 1.7, ease: 'power3.inOut' }, 0.36)
      .to('.win .shade', { autoAlpha: 0, duration: 1.4, ease: 'sine.inOut' }, 0.7)
      .fromTo('.win .view img', { scale: 1.16 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0.35)
      .add(() => { // bring the date into view if it would rise below the fold
        const r = ref.current.querySelector('.dblk').getBoundingClientRect();
        const over = r.top + Math.min(r.height, 300) - innerHeight * 0.92;
        if (over > 0) scrollTo({ top: scrollY + over, behavior: 'smooth' });
      }, 1.0)
      .set('.dblk', { autoAlpha: 1 }, 1.3)
      .from('.dblk .dd', { autoAlpha: 0, y: 8, duration: 0.8 }, 1.3)
      .from('.dblk .dnum span', { yPercent: 105, duration: 1.2, stagger: 0.09, ease: 'expo.out' }, 1.4)
      .from('.dblk .dmy', { autoAlpha: 0, y: 10, duration: 0.9 }, 1.75)
      .from('.dblk .rule', { scaleX: 0, duration: 1, ease: 'expo.out' }, 1.9)
      .from('.dblk .left, .dblk .rcp, .dblk .savedate', { autoAlpha: 0, y: 12, duration: 0.9, stagger: 0.12 }, 2.05);
  });

  return (
    <section className="sec jw" id="date" ref={ref}>
      <div className="hd"><h2 data-split="">Save the date</h2></div>
      <div className="win">
        <div className="view" aria-hidden="true">
          <img src="art/env.webp" alt="" loading="lazy" />
          <i className="shade" />
        </div>
        <button className="doors" onClick={reveal} disabled={open} aria-label="Open the doors to reveal the wedding date">
          <span className="leaf l"><i className="pn up" /><i className="pn lo" /><i className="ring" /><i className="edge" /></span>
          <span className="leaf r"><i className="pn up" /><i className="pn lo" /><i className="ring" /><i className="edge" /></span>
        </button>
      </div>
      <p className="jhint"><span className="lab">Tap the doors</span></p>
      <div className="dblk" aria-hidden={!open}>
        <>
          <p className="dd">Sunday</p>
          <p className="dnum" aria-label="31"><span>3</span><span>1</span></p>
          <p className="dmy">January 2027</p>
          <svg className="rule" aria-hidden="true"><use href="#rule" /></svg>
          <p className="left">{left}</p>
          <p className="rcp">And the celebrations continue with our reception on Monday, 1 February.</p>
          <SaveDate />
        </>
      </div>
    </section>
  );
}
