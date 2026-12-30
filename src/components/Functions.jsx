import { useEffect, useRef, useState } from 'react';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { FUNCTIONS } from '../data/content.js';
import { RM } from '../lib/gsap.js';
import Rule from './Rule.jsx';

const PAUSE = 4200; // how long each card is held before the next one glides in

/* The functions as photo cards. They glide on by themselves, once through and
   back to the first; the moment a guest swipes, taps or tabs, it is theirs. */
export default function Functions() {
  const rail = useRef(null), taken = useRef(RM);
  const [at, setAt] = useState(0);
  // first and last card that can stand in the middle (on a wide screen three
  // cards share the row, so it opens on the second)
  const [[lo, hi], setEnds] = useState([0, FUNCTIONS.length - 1]);

  const go = (i) => {
    const el = rail.current, c = el.children[Math.max(0, Math.min(FUNCTIONS.length - 1, i))];
    el.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2, behavior: RM ? 'auto' : 'smooth' });
  };
  const take = () => { taken.current = true; };

  useEffect(() => {
    const el = rail.current, cards = [...el.children], shots = cards.map((c) => c.querySelector('img'));
    let raf = 0, timer = 0, cur = 0, first = 0, end = cards.length - 1;
    const nearest = (mid) => cards.reduce((b, c, i) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[b].offsetLeft + cards[b].offsetWidth / 2 - mid) ? i : b), 0);
    const measure = () => {
      first = nearest(el.clientWidth / 2); end = nearest(el.scrollWidth - el.clientWidth / 2);
      setEnds([first, end]); paint();
    };
    // the card in the middle stands forward; its photograph drifts a little as it passes
    const paint = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bd = Infinity;
      cards.forEach((c, i) => {
        const d = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, a = Math.min(1, Math.abs(d));
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
        if (RM) return;
        c.style.transform = `scale(${1 - a * 0.07})`;
        shots[i].style.transform = `translateX(${Math.max(-1.6, Math.min(1.6, d)) * -4}%) scale(1.14)`;
      });
      cur = best; setAt(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(measure); ro.observe(el);

    let on = false, looped = false;
    const step = () => {
      clearTimeout(timer);
      if (!on || taken.current) return;
      timer = setTimeout(() => {
        if (taken.current) return;
        if (cur < end) go(cur + 1); else { go(first); looped = true; }
        if (!looped) step();
      }, PAUSE);
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !looped) step(); else clearTimeout(timer); }, { threshold: 0.6 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); el.removeEventListener('scroll', onScroll); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <section className="sec fns" id="functions" aria-labelledby="fns-h">
      <div className="hd" data-seq=""><h2 className="title" id="fns-h" data-rv="capitals">The functions</h2><Rule rv="rule" /><p className="txt" data-rv="lines">29 January onwards</p></div>
      <ul className="fnr" ref={rail} tabIndex={0} aria-label="The functions, a row you can scroll sideways" onPointerDown={take} onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) take(); }} onKeyDown={take}>
        {FUNCTIONS.map((f, i) => (
          <li className="fnc" key={f.id} aria-current={i === at ? 'true' : undefined} onClick={() => { if (i !== at) go(i); }}>
            <div className="fnp"><img src={`art/fn-${f.pic || f.id}.webp`} alt={f.photo} width="720" height="795" loading="lazy" draggable="false" /></div>
            <div className="fnt">
              <p className="cap">{f.day}, {f.date}</p>
              <h3 className="sub">{f.name}</h3>
              <p className="when">{f.time}{f.onwards && ' onwards'}</p>
              {f.more && <p className="txt">{f.more}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="fnav">
        <button type="button" aria-label="Previous function" disabled={at <= lo} onClick={() => { take(); go(at - 1); }}><CaretLeftIcon weight="light" /></button>
        <div className="dots" aria-hidden="true">{FUNCTIONS.map((f, i) => (i < lo || i > hi ? null : <i key={f.id} className={i === at ? 'on' : undefined} />))}</div>
        <button type="button" aria-label="Next function" disabled={at >= hi} onClick={() => { take(); go(at + 1); }}><CaretRightIcon weight="light" /></button>
      </div>
    </section>
  );
}
