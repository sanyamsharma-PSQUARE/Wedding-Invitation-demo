import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';

/* The whole screen is the envelope: a painted haveli printed on cotton paper,
   tied with ivory silk and a pearl wax seal pressed into the knot. Tap: the seal cracks, it lifts away, the ribbon
   slides off, the flap opens toward you and the envelope draws down. */
export default function Envelope({ active, onOpen, onGone }) {
  const ref = useRef(null);
  const opened = useRef(false);

  const { contextSafe } = useGSAP(() => {
    if (!active || RM) return;
    gsap.timeline()
      .from('.pe .body', { scale: 1.08, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.rib.v', { scaleY: 0, transformOrigin: '50% 0%', duration: 1.1, ease: 'power3.inOut' }, 0.2)
      .from('.rib.h', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, ease: 'power3.inOut' }, 0.4)
      .from('.bow', { autoAlpha: 0, scale: 0.8, y: -20, duration: 1.2, ease: 'back.out(1.6)' }, 1)
      .from('.pe .hint', { autoAlpha: 0, y: 10, duration: 0.8 }, 1.6);
    gsap.to('.bow', { rotation: 1.5, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.2, transformOrigin: '50% 30%' });
  }, { scope: ref, dependencies: [active] });

  const open = contextSafe((fast) => {
    if (opened.current) return;
    opened.current = true;
    const stage = ref.current;
    if (RM || fast) {
      onOpen();
      gsap.to(stage, { autoAlpha: 0, duration: 0.6, onComplete: () => { onGone(); ScrollTrigger.refresh(); } });
      return;
    }
    haptic(12);
    gsap.killTweensOf('.bow');
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('.pe .hint,.pe .sSkip', { autoAlpha: 0, duration: 0.3 }, 0)
      .to('.bow', { scale: 1.04, duration: 0.2, ease: 'power2.out' }, 0)
      .add(() => {
        const r = stage.querySelector('.knot').getBoundingClientRect();
        stage.querySelectorAll('.kh').forEach((h) => Object.assign(h.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, visibility: 'visible' }));
        stage.querySelector('.knot').style.visibility = 'hidden';
      }, 0.2)
      .to('.kh.a', { x: -24, y: 70, rotation: -26, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 0.22)
      .to('.kh.b', { x: 24, y: 76, rotation: 22, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 0.22)
      .to('.bow', { y: '-60vh', rotation: -14, autoAlpha: 0, duration: 1.1, ease: 'power3.in' }, 0.25)
      .to('.rib.h', { xPercent: 105, duration: 1.1 }, 0.5)
      .to('.rib.v', { yPercent: 105, duration: 1.1 }, 0.6)
      .to('.flapw', { rotationX: 172, duration: 1.4, ease: 'power2.inOut' }, 1.2)
      .set('.flapw', { zIndex: 1 }, 1.9)
      .add(onOpen, 2.4)
      .to(stage, { yPercent: 100, duration: 1.5, ease: 'power3.inOut' }, 2.5)
      .add(() => { onGone(); ScrollTrigger.refresh(); });
  });

  return (
    <div id="stage" className="pe" ref={ref} aria-label="Sealed invitation">
      <div className="body" />
      <div className="pocket" />
      <div className="flapw"><div className="f ff"><i /></div><div className="f fb" /></div>
      <i className="rib v" /><i className="rib h" />
      <button className="bow" onClick={() => open()} aria-label="Break the seal and open the invitation">
        <img src="art/bow.webp" alt="" draggable="false" />
        <span className="knot"><img src="art/pseal.webp" alt="" draggable="false" /><i className="sheen" /></span>
      </button>
      <span className="kh a"><img src="art/pseal.webp" alt="" /></span><span className="kh b"><img src="art/pseal.webp" alt="" /></span>
      <button className="sSkip" onClick={() => open(true)}>Skip</button>
      <div className="hint">Touch the seal to open</div>
    </div>
  );
}
