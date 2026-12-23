import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';

/* The celebrations as a printed programme. A gold line runs down the
   middle; each celebration has an engraved illustration on one side and
   its details on the other, leaning in toward the line.
   Type, in order of importance:
     time   Pinyon Script, gold, the line's hero
     name   Cormorant 600 small caps
     date / venue / links   Cormorant italic, muted */
const ALT = {
  mehendi: 'A hand with henna holding a henna cone',
  haldi: 'A bowl of turmeric paste with marigolds',
  sangeet: 'A dholak drum with tassels',
  wedding: 'Two wedding garlands of roses and jasmine',
  reception: 'A crystal chandelier',
};
const lower = (t) => t.replace(' onwards', '').replace(/ (AM|PM)/, (m) => m.toLowerCase());

function Row({ f, i, open, onToggle }) {
  const side = i % 2 ? 'r' : 'l'; // l: art left, words right
  return (
    <li className={`pg ${side}${open ? ' open' : ''}`}>
      <figure className="art"><img src={`art/ev-${f.id}.webp`} alt={ALT[f.id] || ''} loading="lazy" /></figure>
      <span className="nd" aria-hidden="true" />
      <div className="tx">
        <p className="pd">{f.day}, {f.date} {f.month}</p>
        <p className="pt"><span>{lower(f.time)}</span></p>
        <h3 className="pn3">{f.name}</h3>
        <p className="pv">{f.venue}</p>
        <p className="pl">
          <a href={f.maps} target="_blank" rel="noopener">Directions</a>
          <button aria-expanded={open} onClick={onToggle}>{open ? 'Close' : 'Details'}</button>
        </p>
      </div>
      <div className="dx" aria-hidden={!open}>
        <div className="in">
          <div className="dcard">
            <dl>
              <div><dt>Where</dt><dd>{f.venue}, {f.area}</dd></div>
              <div><dt>Dress</dt><dd>{f.dress}</dd></div>
            </dl>
            {f.schedule && <ol className="sch3">{f.schedule.map(([t, e]) => <li key={t}><span>{t}</span><span>{e}</span></li>)}</ol>}
            {f.note && <p className="nt3">{f.note}</p>}
            <div className="acts3"><a className="btn sm" href={f.calendarUrl} target="_blank" rel="noopener">Add to calendar</a></div>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Timeline() {
  const ref = useRef(null);
  const [open, setOpen] = useState(-1);

  useGSAP(() => {
    const rows = gsap.utils.toArray('.pg');
    // the line runs exactly from the first dot to the last, whatever the text
    // heights, so it never hangs past the final celebration
    const prog = ref.current.querySelector('.prog'), rail = ref.current.querySelector('.rail3');
    const fit = () => {
      const dots = prog.querySelectorAll('.pg .nd');
      if (!dots.length) return;
      const p = prog.getBoundingClientRect(), a = dots[0].getBoundingClientRect(), b = dots[dots.length - 1].getBoundingClientRect();
      rail.style.top = `${a.top + a.height / 2 - p.top}px`;
      rail.style.bottom = `${p.bottom - (b.top + b.height / 2)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(prog);
    document.fonts && document.fonts.ready.then(fit);
    if (RM) { gsap.set('.rfill3', { scaleY: 1 }); rows.forEach((r) => { r.dataset.on = ''; }); return; }
    gsap.fromTo('.rfill3', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.prog', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 } });
    rows.forEach((r) => {
      const left = r.classList.contains('l');
      gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 74%', once: true, onEnter: () => { r.dataset.on = ''; haptic(5); } } })
        // the engraving draws in, as if inked from the side nearest the line
        .fromTo(r.querySelector('.art img'), { clipPath: left ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', autoAlpha: 0.3 }, { clipPath: 'inset(0 0% 0 0%)', autoAlpha: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .from(r.querySelector('.pd'), { autoAlpha: 0, y: 8, duration: 0.8, ease: 'power3.out' }, 0.15)
        // the time is written in, left to right
        .fromTo(r.querySelector('.pt span'), { clipPath: 'inset(-20% 100% -30% 0)' }, { clipPath: 'inset(-20% 0% -30% 0)', duration: 1.1, ease: 'power2.inOut' }, 0.3)
        .from(r.querySelectorAll('.pn3,.pv,.pl'), { autoAlpha: 0, y: 8, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.75);
    });
    return () => ro.disconnect();
  }, { scope: ref });

  const toggle = (i) => { setOpen((o) => (o === i ? -1 : i)); setTimeout(() => ScrollTrigger.refresh(), 560); };

  return (
    <section className="sec tls" id="functions" ref={ref}>
      <div className="hd"><h2 data-split="">The celebrations</h2><p data-r="">29 January to 1 February 2027</p></div>
      <div className="prog">
        <span className="rail3" aria-hidden="true"><i className="rfill3" /></span>
        <ol>{FUNCTIONS.map((f, i) => <Row key={f.id} f={f} i={i} open={open === i} onToggle={() => toggle(i)} />)}</ol>
      </div>
      <p className="note">Venues and timings are sample details for now.</p>
    </section>
  );
}
