import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import Envelope from './Envelope.jsx';

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

/* The opening in 3D (three.js, loaded on demand). Falls back to the CSS
   envelope when WebGL is unavailable, the scene fails to start, or the
   guest prefers reduced motion. */
export default function Opening3D({ active, onOpen, onGone }) {
  const [fallback, setFallback] = useState(() => RM || !webglOK());
  const host = useRef(null);
  const stage = useRef(null);
  const api = useRef(null);
  const wantOpen = useRef(false);
  const opened = useRef(false);
  const debug = typeof location !== 'undefined' && /[?&]debug3d/.test(location.search);

  useEffect(() => {
    if (fallback) return;
    let dead = false, made = null;
    const start = () => import('../three/opening.js').then((m) => {
      if (dead) return;
      made = m.createOpening(host.current, {
        onOpen: () => { scrollTo(0, 0); onOpen(); },
        onGone: (o) => gsap.to(stage.current, { autoAlpha: 0, duration: 0.18, ease: 'none', onComplete: () => { o.dispose(); onGone(); ScrollTrigger.refresh(); } }),
        debug,
      });
      api.current = made;
      if (debug) window.__op = made;
      if (wantOpen.current) made.open();
    }).catch((e) => { console.warn('3D opening unavailable', e); if (!dead) setFallback(true); });
    // the envelope's foil line is drawn in the card's italic, so load it first
    Promise.all([document.fonts.ready, document.fonts.load('italic 500 48px "Cormorant Garamond"').catch(() => null), document.fonts.load('600 48px Cinzel').catch(() => null), document.fonts.load('500 48px Cinzel').catch(() => null)]).then(start);
    // a rotation or resize before opening rebuilds the scene for the new shape
    let t;
    const onResize = () => {
      if (opened.current) return;
      clearTimeout(t);
      t = setTimeout(() => { if (opened.current || dead) return; made && made.dispose(); made = null; api.current = null; start(); }, 300);
    };
    addEventListener('resize', onResize);
    return () => { dead = true; clearTimeout(t); removeEventListener('resize', onResize); made && made.dispose(); };
  }, [fallback]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!active || fallback) return;
    api.current && api.current.arrive && api.current.arrive();
    gsap.fromTo(stage.current.querySelectorAll('.o3-top,.o3-hint'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12, delay: 0.6, ease: 'power2.out' });
  }, [active, fallback]);

  if (fallback) return <Envelope active={active} onOpen={onOpen} onGone={onGone} />;

  const open = () => {
    if (opened.current) return;
    opened.current = true;
    haptic(12);
    gsap.to(stage.current.querySelectorAll('.o3-top,.o3-hint,.o3-skip'), { autoAlpha: 0, duration: 0.35, ease: 'sine.out' });
    if (api.current) api.current.open(); else wantOpen.current = true;
  };
  const skip = () => {
    opened.current = true;
    scrollTo(0, 0); onOpen();
    gsap.to(stage.current, { autoAlpha: 0, duration: 0.5, onComplete: () => { api.current && api.current.dispose(); onGone(); ScrollTrigger.refresh(); } });
  };

  return (
    <div className="o3" ref={stage} aria-label="Sealed invitation">
      <div className="o3-gl" ref={host} />
      <button className="o3-tap" onClick={open} aria-label="Break the seal and open the invitation" />
      <div className="o3-top"><span className="lab">An invitation</span></div>
      <button className="o3-skip" onClick={skip}>Skip</button>
      <div className="o3-hint"><span className="lab">Touch the seal to open</span></div>
    </div>
  );
}
