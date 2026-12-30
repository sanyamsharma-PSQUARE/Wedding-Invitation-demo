import { useEffect, useRef, useState } from 'react';
import { WEDDING as W } from '../data/content.js';
import { createPetals } from '../lib/petals.js';
import Rule from './Rule.jsx';

// W.at carries its own +05:30 offset, so the countdown is exact in any time zone
function parts() {
  const ms = Date.parse(W.at) - Date.now();
  if (ms <= 0) return null;
  const t = Math.floor(ms / 1000);
  return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}
const two = (n) => String(n).padStart(2, '0');
const one = (n, w) => (n === 1 ? w : `${w}s`);

/* The wait, as a scene of its own: the days stand inside a fine gold arch and
   a rose petal is let go with every second. */
export default function Countdown() {
  const [left, setLeft] = useState(parts);
  const cv = useRef(null), petals = useRef(null);
  useEffect(() => {
    const p = createPetals(cv.current); petals.current = p;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? p.play() : p.pause()), { threshold: 0.05 });
    io.observe(cv.current);
    const id = setInterval(() => { setLeft(parts()); p.drop(); }, 1000);
    return () => { clearInterval(id); io.disconnect(); p.destroy(); };
  }, []);

  return (
    <section className="sec wait" id="countdown" aria-labelledby="wait-h">
      <canvas className="petals" ref={cv} aria-hidden="true" />
      <div className="hd" data-seq=""><h2 className="title" id="wait-h" data-rv="capitals">{left ? 'The countdown' : 'Thank you'}</h2><Rule rv="rule" /><p className="txt" data-rv="lines">{left ? 'Until we say our vows' : 'for celebrating with us'}</p></div>
      {left && (
        <div className="arch" role="timer" aria-label={`${left.d} ${one(left.d, 'day')}, ${left.h} ${one(left.h, 'hour')} and ${left.m} ${one(left.m, 'minute')} to the wedding`}>
          <svg viewBox="0 0 340 430" fill="none" aria-hidden="true">
            <path className="ln" d="M170 6C166 32 150 48 126 58C86 74 52 98 46 142C24 150 8 168 8 196V424M170 6C174 32 190 48 214 58C254 74 288 98 294 142C316 150 332 168 332 196V424" />
            <path className="ln in" d="M170 24C164 44 150 58 130 67C92 83 61 105 55 149C32 156 17 172 17 198V424M170 24C176 44 190 58 210 67C248 83 279 105 285 149C308 156 323 172 323 198V424" />
          </svg>
          <div className="fig" aria-hidden="true">
            <p className="days"><b key={left.d}>{left.d}</b></p>
            <p className="cap">{one(left.d, 'day')}</p>
            <Rule />
            <div className="cd">
              {[['h', 'hour'], ['m', 'minute'], ['s', 'second']].map(([k, w]) => (
                <span key={k}><b key={left[k]} className="tick">{two(left[k])}</b><small>{one(left[k], w)}</small></span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
