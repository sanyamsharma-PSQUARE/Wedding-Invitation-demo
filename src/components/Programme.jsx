import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM, haptic } from '../lib/gsap.js';
import { FUNCTIONS } from '../data/content.js';
import Rule from './Rule.jsx';

const lower = (t) => t.replace(/ (AM|PM)/, (m) => m.toLowerCase());

/* The programme at a glance. A gold line runs down the middle; each function
   has an engraved illustration on one side and its time and name on the other. */
export default function Programme() {
  const ref = useRef(null);

  useGSAP(() => {
    const rows = gsap.utils.toArray('.pg');
    // the line runs exactly from the first dot to the last, whatever the text heights
    const prog = ref.current.querySelector('.prog'), rail = ref.current.querySelector('.rail3');
    const fit = () => {
      const dots = prog.querySelectorAll('.pg .nd');
      const p = prog.getBoundingClientRect(), a = dots[0].getBoundingClientRect(), b = dots[dots.length - 1].getBoundingClientRect();
      rail.style.top = `${a.top + a.height / 2 - p.top}px`;
      rail.style.bottom = `${p.bottom - (b.top + b.height / 2)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(prog);
    document.fonts && document.fonts.ready.then(fit);
    if (RM) { rows.forEach((r) => { r.dataset.on = ''; }); return () => ro.disconnect(); }
    gsap.fromTo('.rfill3', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.prog', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 } });
    rows.forEach((r) => {
      const left = r.classList.contains('l');
      gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 78%', once: true, onEnter: () => { r.dataset.on = ''; haptic(5); } } })
        // the engraving draws in, as if inked from the side nearest the line
        .fromTo(r.querySelector('.art img'), { clipPath: left ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', autoAlpha: 0.3 }, { clipPath: 'inset(0 0% 0 0%)', autoAlpha: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
        .from(r.querySelector('.pd'), { autoAlpha: 0, y: 8, duration: 0.8, ease: 'power3.out' }, 0.1)
        // the time is written in, left to right
        .fromTo(r.querySelector('.pt span'), { clipPath: 'inset(-20% 100% -30% -10%)' }, { clipPath: 'inset(-20% -10% -30% -10%)', duration: 1, ease: 'power2.inOut' }, 0.2)
        .from(r.querySelectorAll('.po,.pn3,.pm'), { autoAlpha: 0, y: 8, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.55);
    });
    return () => ro.disconnect();
  }, { scope: ref });

  return (
    <section className="sec tls" id="programme" aria-labelledby="prog-h" ref={ref}>
      <div className="hd" data-seq=""><h2 className="title" id="prog-h" data-rv="capitals">The programme</h2><Rule rv="rule" /><p className="txt" data-rv="lines">29 January to 1 February 2027</p></div>
      <div className="prog">
        <span className="rail3" aria-hidden="true"><i className="rfill3" /></span>
        <ol>
          {FUNCTIONS.map((f, i) => (
            <li className={`pg ${i % 2 ? 'r' : 'l'}`} key={f.id}>
              <figure className="art"><img src={`art/ev-${f.id}.webp`} alt={f.art} loading="lazy" /></figure>
              <span className="nd" aria-hidden="true" />
              <div className="tx">
                <p className="pd">{f.day}, {f.date}</p>
                <p className="pt"><span>{lower(f.time)}</span></p>
                {f.onwards && <p className="po">onwards</p>}
                <h3 className="pn3">{f.name}</h3>
                {f.more && <p className="pm">{f.more}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
