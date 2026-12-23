import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM } from '../lib/gsap.js';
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

/* The date card from the invitation suite: the painted view in an arch,
   the wedding date set large, the reception beneath it. Nothing is hidden;
   as the card arrives the painting unveils and the numerals rise. */
export default function DateCard() {
  const ref = useRef(null);
  const [left, setLeft] = useState(timeLeft);
  useEffect(() => { const id = setInterval(() => setLeft(timeLeft()), 30000); return () => clearInterval(id); }, []);

  useGSAP(() => {
    if (RM) return;
    gsap.timeline({ scrollTrigger: { trigger: '.dcrd', start: 'top 72%', once: true } })
      // the clip is removed once revealed, so it never cuts the arch's frame
      .fromTo('.dcrd .vig', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
      .fromTo('.dcrd .vig img', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
      .from('.dcrd .dd', { autoAlpha: 0, y: 8, duration: 0.8, ease: 'power3.out' }, 0.6)
      .from('.dcrd .dnum span', { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 0.7)
      .from('.dcrd .dmy, .dcrd > .dw', { autoAlpha: 0, y: 8, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.95)
      .from('.dcrd .rule', { scaleX: 0, duration: 1, ease: 'expo.out' }, 1.15)
      .from('.dcrd .rc > *', { autoAlpha: 0, y: 8, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 1.3);
  }, { scope: ref });

  return (
    <section className="sec dsec" id="date" ref={ref}>
      <div className="hd"><h2 data-split="">Save the date</h2><p data-r="">Please keep both days free for us</p></div>
      <div className="dstage">
        <div className="dcrd">
          <div className="vig"><img src="art/env.webp" alt="Painted haveli and gardens" loading="lazy" /></div>
          <p className="dd">Sunday</p>
          <p className="dnum" aria-label="31"><span>3</span><span>1</span></p>
          <p className="dmy">January 2027</p>
          <p className="dw">The wedding</p>
          <svg className="rule" aria-hidden="true"><use href="#rule" /></svg>
          <div className="rc"><p className="rcd">Monday, 1 February</p><p className="dw">The reception</p><p className="rct">8 PM at AKM Resorts, Zirakpur</p></div>
        </div>
      </div>
      <p className="left" data-r="">{left}</p>
      <SaveDate />
    </section>
  );
}
