import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';
import SaveDate from './SaveDate.jsx';

const HEART = 'M22 40C11 32 3 25 3 16C3 9 8 4 14 4C18 4 21 7 22 10C23 7 26 4 30 4C36 4 41 9 41 16C41 25 33 32 22 40Z';
const first = new Date(2027, 0, 1).getDay();
const HOLD = 1.1; // seconds

/* Press and hold the pearl seal: a champagne ring fills, the seal presses
   into the paper and lifts away, leaving the date debossed beneath it.
   Letting go early springs the ring back. */
export default function PressDate() {
  const ref = useRef(null);
  const [done, setDone] = useState(false);
  const api = useRef({});

  useGSAP(() => {
    const el = ref.current;
    const ring = el.querySelector('.stamp .fill');
    const stamp = el.querySelector('.stamp');
    gsap.set(ring, { drawSVG: 0 });
    let hold = null, finished = false, buzz = 0;

    const reveal = () => {
      if (finished) return;
      finished = true;
      haptic(28);
      const r = stamp.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 30);
      setDone(true);
      if (RM) { gsap.set(stamp, { autoAlpha: 0 }); gsap.set('.after', { autoAlpha: 1 }); return; }
      gsap.timeline()
        .to(stamp, { scale: 0.88, duration: 0.14, ease: 'power2.in' })
        .to(stamp, { scale: 1.08, y: -40, autoAlpha: 0, filter: 'blur(4px)', duration: 0.9, ease: 'power3.out' })
        .fromTo('.plate .dt', { scale: 0.96, filter: 'blur(3px)' }, { scale: 1, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out' }, 0.12)
        .to('.phint,.alt', { autoAlpha: 0, duration: 0.4 }, 0)
        .to('.after', { autoAlpha: 1, duration: 1 }, 0.6)
        .from('.after > *', { y: 20, duration: 1, stagger: 0.15, ease: 'power3.out' }, 0.6)
        .fromTo('.cal .m path', { drawSVG: 0, fillOpacity: 0 }, { drawSVG: '100%', duration: 1.3, ease: 'power2.inOut' }, 1.3)
        .to('.cal .m path', { fillOpacity: 1, duration: 0.6 }, 2.4)
        .fromTo('.cal .m svg', { scale: 1 }, { scale: 1.12, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.6)
        .add(() => ScrollTrigger.refresh());
    };

    const down = (e) => {
      if (finished) return;
      e.preventDefault();
      stamp.setPointerCapture && e.pointerId !== undefined && stamp.setPointerCapture(e.pointerId);
      hold && hold.kill();
      gsap.to(stamp, { scale: 0.95, duration: 0.25, ease: 'power2.out' });
      hold = gsap.to(ring, {
        drawSVG: '100%', duration: HOLD, ease: 'none',
        onUpdate() { const t = performance.now(); if (t - buzz > 110) { haptic(5); buzz = t; } },
        onComplete: reveal,
      });
    };
    const up = () => {
      if (finished || !hold) return;
      hold.kill();
      gsap.to(ring, { drawSVG: 0, duration: 0.35, ease: 'power3.out' });
      gsap.to(stamp, { scale: 1, duration: 0.5, ease: 'elastic.out(1,.5)' });
    };
    stamp.addEventListener('pointerdown', down);
    stamp.addEventListener('pointerup', up);
    stamp.addEventListener('pointercancel', up);
    stamp.addEventListener('pointerleave', up);
    stamp.addEventListener('contextmenu', (e) => e.preventDefault());
    stamp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
    api.current.reveal = reveal;

    if (!RM) gsap.to(stamp, { y: -4, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    return () => {
      stamp.removeEventListener('pointerdown', down);
      stamp.removeEventListener('pointerup', up);
      stamp.removeEventListener('pointercancel', up);
      stamp.removeEventListener('pointerleave', up);
    };
  }, { scope: ref });

  const days = [];
  for (let k = 0; k < first; k++) days.push(<span key={`b${k}`} />);
  for (let d = 1; d <= 31; d++) {
    days.push(d === 31
      ? <span key={d} className="m">31<svg viewBox="0 0 44 44" aria-hidden="true"><path d={HEART} /></svg></span>
      : <span key={d}>{d}</span>);
  }

  return (
    <section className="sec press" id="date" ref={ref}>
      <div className="hd"><span className="lab" data-r="">The wedding day</span><h2 data-split="">Save the date</h2><p data-r="">Press and hold the seal to reveal it</p></div>
      <div className={`plate${done ? ' done' : ''}`} data-r="">
        <div className="dt" aria-hidden={!done}><span className="dw">Sunday</span><span className="dn">31</span><span className="dm">January 2027</span></div>
        <button className="stamp" aria-label="Press and hold to reveal the wedding date">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle className="tr" cx="50" cy="50" r="48" /><circle className="fill" cx="50" cy="50" r="48" /></svg>
          <img src="art/pseal.webp" alt="" draggable="false" />
        </button>
      </div>
      <p className="phint" data-r=""><span className="lab">Hold for a moment</span></p>
      <button className="alt" onClick={() => api.current.reveal && api.current.reveal()}>Reveal without pressing</button>
      <div className="after">
        <p>And the celebrations continue with our reception on Monday, 1 February.</p>
        <div className="cal"><span className="lab">January 2027</span><div className="g">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((l, i) => <b key={i}>{l}</b>)}{days}</div></div>
        <SaveDate />
      </div>
    </section>
  );
}
