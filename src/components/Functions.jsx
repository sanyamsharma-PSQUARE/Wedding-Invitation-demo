import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';

const n = FUNCTIONS.length;

function FlipIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8a6 6 0 0 1 11-2.5M16 12a6 6 0 0 1-11 2.5" /><path d="M15.5 2.5v3h-3M4.5 17.5v-3h3" /></svg>
  );
}

function Card({ f, index, isTop, onFlip }) {
  const stop = (e) => e.stopPropagation();
  return (
    <article
      className="fcard"
      data-i={index}
      onClick={() => isTop && onFlip(index)}
      onKeyDown={(e) => { if (isTop && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onFlip(index); } }}
      tabIndex={isTop ? 0 : -1}
      role="button"
      aria-label={`${f.name}, ${f.day} ${f.date} ${f.month}. Show details`}
    >
      <div className="flip">
        <div className="face front">
          <span className="lab">{f.day}</span>
          <p className="fnum">{f.date}</p>
          <p className="fmo">{f.month}</p>
          <h3 className="fname">{f.name}</h3>
          <p className="ftime">{f.time}</p>
          <span className="fhint">Tap for details <FlipIcon /></span>
        </div>
        <div className="face back" aria-hidden={!isTop}>
          <h3 className="bname">{f.name}</h3>
          <dl className="facts">
            <div><dt>When</dt><dd>{f.day}, {f.date} {f.month}<br />{f.time}</dd></div>
            <div><dt>Where</dt><dd>{f.venue}<br /><span>{f.area}</span></dd></div>
            <div><dt>Attire</dt><dd><span>{f.dress}</span></dd></div>
          </dl>
          {f.schedule && (
            <ol className="bsch">
              {f.schedule.map(([t, e]) => <li key={t}><span className="tm">{t}</span><span>{e}</span></li>)}
            </ol>
          )}
          {f.note && <p className="bnote">{f.note}</p>}
          <div className="bacts">
            <a className="btn fill sm" href={f.maps} target="_blank" rel="noopener" onClick={stop}>Directions</a>
            <a className="btn sm" href={f.calendarUrl} target="_blank" rel="noopener" onClick={stop}>Add to calendar</a>
          </div>
          <span className="fhint">Tap to turn back <FlipIcon /></span>
        </div>
      </div>
    </article>
  );
}

/* A pinned deck of function cards. Scrolling deals through them by date
   while the gold rail under the date tabs fills; tapping the top card flips
   it over to show the details. */
export default function Functions() {
  const ref = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(-1);

  useGSAP(() => {
    const cards = gsap.utils.toArray('.fcard');
    if (RM) { ref.current.classList.add('static'); return; }
    // Each step k deals card k-1 away and moves the rest up one place.
    // Positions are written as functions of the step so scrubbing backwards
    // restores the exact stack.
    const place = (j, k) => { const d = j - k; return { y: d * 14, scale: 1 - d * 0.05, autoAlpha: d < 3 ? 1 : 0, rotation: 0, x: 0, yPercent: 0 }; };
    cards.forEach((c, j) => gsap.set(c, { zIndex: n - j, ...place(j, 0) }));
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 } });
    for (let k = 1; k < n; k++) {
      tl.fromTo(cards[k - 1], place(k - 1, k - 1), { yPercent: -125, x: k % 2 ? -50 : 50, rotation: k % 2 ? -10 : 10, autoAlpha: 0, y: 0, scale: 1, immediateRender: false }, k - 1);
      for (let j = k; j < n; j++) tl.fromTo(cards[j], place(j, k - 1), { ...place(j, k), immediateRender: false }, k - 1);
    }
    tl.fromTo('.rail i', { scaleX: 1 / n }, { scaleX: 1, ease: 'none', duration: n - 1 }, 0);
    trigger.current = ScrollTrigger.create({
      trigger: '.fns-pin',
      start: 'top top',
      end: () => `+=${innerHeight * 0.8 * (n - 1)}`,
      pin: true,
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
      snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
      // The page's gentle fold-snapping would fight the deck, so it pauses here.
      onToggle: (self) => document.documentElement.classList.toggle('in-deck', self.isActive),
      onUpdate: (self) => {
        const i = Math.round(self.progress * (n - 1));
        setActive((a) => (a === i ? a : i));
      },
    });
    gsap.from('.fhd > *,.tabs', { autoAlpha: 0, y: 14, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 75%', once: true } });
  }, { scope: ref });

  // Flip the chosen card; anything else turns face up again.
  useEffect(() => {
    gsap.utils.toArray('.fcard .flip', ref.current).forEach((el, i) => {
      gsap.to(el, { rotationY: i === flipped ? 180 : 0, duration: RM ? 0 : 0.85, ease: 'power3.inOut' });
    });
  }, [flipped]);
  useEffect(() => { setFlipped((f) => (f === active ? f : -1)); }, [active]);

  const flip = (i) => { haptic(10); setFlipped((f) => (f === i ? -1 : i)); };
  const goTo = (i) => {
    const st = trigger.current;
    if (!st) { ref.current.querySelectorAll('.fcard')[i].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    scrollTo({ top: st.start + ((st.end - st.start) * i) / (n - 1) + 2, behavior: 'smooth' });
  };

  return (
    <section className="fns" id="functions" ref={ref}>
      <div className="fns-pin">
        <header className="fhd">
          <span className="lab">The celebrations</span>
          <h2>Five celebrations</h2>
        </header>
        <nav className="tabs" aria-label="Functions by date">
          {FUNCTIONS.map((f, i) => (
            <button key={f.id} className={i === active ? 'on' : ''} aria-current={i === active} onClick={() => goTo(i)}>
              <span className="td">{f.date}</span><span className="tmo">{f.mo}</span><span className="tn">{f.name}</span>
            </button>
          ))}
          <span className="rail" aria-hidden="true"><i /></span>
        </nav>
        <div className="deck">
          {FUNCTIONS.map((f, i) => <Card key={f.id} f={f} index={i} isTop={RM || i === active} onFlip={flip} />)}
        </div>
        <p className="fnote">Venues and timings are sample details for now.</p>
      </div>
    </section>
  );
}
