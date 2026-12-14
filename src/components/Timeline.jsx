import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { Leaf, Sun, MusicNotesSimple, HandHeart, Sparkle } from '@phosphor-icons/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';

const ICON = { mehendi: Leaf, haldi: Sun, sangeet: MusicNotesSimple, wedding: HandHeart, reception: Sparkle };

/* One type system for every celebration:
   date   Jost 10.5 caps, champagne
   name   Cormorant 300, 30px, upright
   detail Cormorant 400, 16.5px, muted
   action Jost 10.5 caps
   Rows alternate around a central gold line: medallion on one side,
   words on the other, both leaning in toward the line. */
function Row({ f, i, open, onToggle }) {
  const Icon = ICON[f.id] || Sparkle;
  const side = i % 2 ? 'r' : 'l'; // l: words on the right of the line
  return (
    <li className={`ev3 ${side}${open ? ' open' : ''}`}>
      <div className="md" aria-hidden="true"><span><Icon size={26} weight="thin" /></span></div>
      <span className="nd" aria-hidden="true" />
      <div className="tx">
        <p className="dt3"><abbr title={`${f.day} ${f.date} ${f.month}`}>{f.day.slice(0, 3)} {f.date} {f.mo}</abbr></p>
        <h3 className="nm3">{f.name}</h3>
        <p className="mt3">{f.time}<br />{f.venue}</p>
        <button className="mo3" aria-expanded={open} onClick={onToggle}>{open ? 'Close' : 'Details'}</button>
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
            <div className="acts3">
              <a className="btn fill sm" href={f.maps} target="_blank" rel="noopener">Directions</a>
              <a className="btn sm" href={f.calendarUrl} target="_blank" rel="noopener">Add to calendar</a>
            </div>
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
    const rows = gsap.utils.toArray('.ev3');
    if (RM) { gsap.set('.rfill3', { scaleY: 1 }); rows.forEach((r) => { r.dataset.on = ''; }); return; }
    gsap.fromTo('.rfill3', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl3', start: 'top 65%', end: 'bottom 65%', scrub: 0.6 } });
    rows.forEach((r) => {
      const fromX = r.classList.contains('l') ? 18 : -18;
      gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 78%', once: true, onEnter: () => { r.dataset.on = ''; haptic(5); } } })
        .from(r.querySelector('.md span'), { scale: 0.86, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0)
        .from(r.querySelectorAll('.tx > *'), { x: fromX, autoAlpha: 0, duration: 1, stagger: 0.07, ease: 'expo.out' }, 0.08);
    });
  }, { scope: ref });

  const toggle = (i) => { setOpen((o) => (o === i ? -1 : i)); setTimeout(() => ScrollTrigger.refresh(), 560); };

  return (
    <section className="sec tls" id="functions" ref={ref}>
      <div className="hd"><h2 data-split="">Five days of joy</h2><p data-r="">29 January to 1 February 2027</p></div>
      <div className="tl3">
        <span className="rail3" aria-hidden="true"><i className="rfill3" /></span>
        <ol>{FUNCTIONS.map((f, i) => <Row key={f.id} f={f} i={i} open={open === i} onToggle={() => toggle(i)} />)}</ol>
      </div>
      <p className="note">Venues and timings are sample details for now.</p>
    </section>
  );
}
