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
