import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';

const HEART = 'M12 21C5.5 16 1.5 12.4 1.5 7.8A5 5 0 0 1 12 5a5 5 0 0 1 10.5 2.8C22.5 12.4 18.5 16 12 21Z';

function Event({ f, open, onToggle }) {
  return (
    <li className={`ev2${open ? ' open' : ''}`}>
      <span className="node" aria-hidden="true" />
      <p className="when">{f.day}, {f.date} {f.month}</p>
      <h3 className="nm2">{f.name}</h3>
      <p className="tm3">{f.time}</p>
      <p className="meta">{f.venue}</p>
      <button className="more" aria-expanded={open} onClick={onToggle}>
        {open ? 'Close details' : 'View details'}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5L6 8.5L10 4.5" /></svg>
      </button>
      <div className="det" aria-hidden={!open}>
        <div className="in">
          <dl>
            <div><dt>Where</dt><dd>{f.venue}<span>{f.area}</span></dd></div>
            <div><dt>Attire</dt><dd>{f.dress}</dd></div>
          </dl>
          {f.schedule && (
            <ol className="sch2">{f.schedule.map(([t, e]) => <li key={t}><span>{t}</span><em>{e}</em></li>)}</ol>
          )}
          {f.note && <p className="nt">{f.note}</p>}
          <div className="acts2">
            <a className="btn fill sm" href={f.maps} target="_blank" rel="noopener">Directions</a>
            <a className="btn sm" href={f.calendarUrl} target="_blank" rel="noopener">Add to calendar</a>
          </div>
        </div>
      </div>
    </li>
  );
}

/* A single gold line fills as you scroll, a small heart travels with it,
   and each celebration lights up the moment the heart reaches it. */
export default function Timeline() {
  const ref = useRef(null);
  const [open, setOpen] = useState(-1);

  useGSAP(() => {
    const list = ref.current.querySelector('.tl2');
    if (RM) { gsap.set('.rfill', { scaleY: 1 }); ref.current.querySelectorAll('.ev2').forEach((e) => e.dataset.on = ''); return; }
    gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: 0.5 } })
      .fromTo('.rfill', { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
      .fromTo('.ptr', { top: '0%' }, { top: '100%', ease: 'none' }, 0);
    gsap.utils.toArray('.ev2').forEach((li) => {
      ScrollTrigger.create({
        trigger: li, start: 'top 62%', once: true,
        onEnter: () => { li.dataset.on = ''; haptic(6); },
      });
    });
  }, { scope: ref });

  const toggle = (i) => { setOpen((o) => (o === i ? -1 : i)); setTimeout(() => ScrollTrigger.refresh(), 520); };

  return (
    <section className="sec tls" id="functions" ref={ref}>
      <div className="hd"><span className="lab" data-r="">The celebrations</span><h2 data-split="">Five days of joy</h2><p data-r="">29 January to 1 February 2027</p></div>
      <div className="tl2">
        <span className="rail2" aria-hidden="true"><i className="rfill" /></span>
        <svg className="ptr" viewBox="0 0 24 22" aria-hidden="true"><path d={HEART} /></svg>
        <ol>{FUNCTIONS.map((f, i) => <Event key={f.id} f={f} open={open === i} onToggle={() => toggle(i)} />)}</ol>
      </div>
      <p className="note">Venues and timings are sample details for now.</p>
    </section>
  );
}
