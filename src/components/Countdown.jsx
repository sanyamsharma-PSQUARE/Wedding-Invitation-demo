import { useEffect, useRef, useState } from 'react';
import { gsap, RM } from '../lib/gsap.js';
import { SITE } from '../data/content.js';

const T = Date.parse(SITE.weddingAt);
const pad = (n) => String(n).padStart(2, '0');
function parts() {
  const s = Math.max(0, Math.floor((T - Date.now()) / 1000));
  return { s, d: String(Math.floor(s / 86400)), h: pad(Math.floor((s % 86400) / 3600)), m: pad(Math.floor((s % 3600) / 60)), sec: pad(s % 60) };
}

/* Each digit group rolls in when it changes. */
function Unit({ value, label }) {
  const ref = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!RM && ref.current) gsap.fromTo(ref.current, { yPercent: -70, autoAlpha: 0, filter: 'blur(3px)' }, { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' });
  }, [value]);
  return <div><span className="v"><span ref={ref}>{value}</span></span><span className="lb">{label}</span></div>;
}

export default function Countdown() {
  const [p, setP] = useState(parts);
  useEffect(() => { const id = setInterval(() => setP(parts()), 1000); return () => clearInterval(id); }, []);
  return (
    <section className="sec cnt">
      <svg className="jh" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 100V24C2 14 20 10 32 6C42 3 48 2 50 0C52 2 58 3 68 6C80 10 98 14 98 24V100" /><path d="M5 100V25C5 16 22 12 33 8.5C42 5.6 48 4.4 50 3C52 4.4 58 5.6 67 8.5C78 12 95 16 95 25V100" /></svg>
      <div className="hd"><span className="lab" data-r="">Counting down</span><h2 data-split="">Until we say our vows</h2></div>
      {p.s === 0
        ? <p className="today">Today is the day</p>
        : <div className="cd" data-r="">
            <Unit value={p.d} label="days" /><Unit value={p.h} label="hours" /><Unit value={p.m} label="minutes" /><Unit value={p.sec} label="seconds" />
          </div>}
      <svg className="rule" data-r=""><use href="#rule" /></svg>
    </section>
  );
}
