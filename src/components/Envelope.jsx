import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';

/* A real envelope resting on linen: painted haveli printed on cotton paper,
   tied with one continuous ivory silk ribbon, with a bow and pearl wax seal
   on the knot. Touch the seal: the bow and seal are lifted off, the ribbon
   is pulled away, the flap swings open on its hinge, the card slides out
   and becomes the page. Nothing fades or breaks; everything moves. */
export default function Envelope({ active, onOpen, onGone }) {
  const ref = useRef(null);
  const opened = useRef(false);

  const { contextSafe } = useGSAP(() => {
    if (!active || RM) return;
    gsap.timeline()
      .fromTo('.e3', { y: 36, scale: 0.97, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 1.4, ease: 'power3.out' })
      .fromTo('.e3-top,.e3-hint', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power2.out' }, 0.7);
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
    const card = stage.querySelector('.e3-card');
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('.e3-top,.e3-hint,.e3-skip', { autoAlpha: 0, duration: 0.3 }, 0)
      // bow and seal are lifted as one object: toward the camera first
      // (larger, shadow widening and softening), then drawn up and away
      .to('.e3-knot', { scale: 1.12, y: -14, rotation: -3, filter: 'drop-shadow(0px 28px 22px rgba(50,30,10,0.26))', duration: 0.55, ease: 'power2.out' }, 0.05)
      .to('.e3-knot', { x: '40vw', y: '-100vh', rotation: 16, duration: 1, ease: 'power2.in' }, 0.55)
      // the ribbon is pulled out from under the envelope, fully off screen
      .to('.e3-rib.v', { y: '115vh', duration: 1.05, ease: 'power3.in' }, 0.75)
      .to('.e3-rib.h', { x: '115vw', duration: 1.05, ease: 'power3.in' }, 0.85)
      // the envelope tips slightly toward the guest while the flap swings open
      .to('.e3', { rotationX: 7, y: -6, duration: 1.4, ease: 'sine.inOut' }, 1.2)
      .to('.e3-flap', { rotationX: 178, duration: 1.35, ease: 'power2.inOut' }, 1.6)
      .to('.e3-fshadow', { scaleY: 0.2, opacity: 0, transformOrigin: '50% 0%', duration: 0.7, ease: 'power1.in' }, 1.6)
      .to('.e3-flap .shade', { opacity: 1, duration: 0.7, ease: 'power1.in' }, 1.6)
      .set('.e3-flap', { zIndex: 0 }, 2.28)
      // the card slides up out of the pocket
      .to(card, { yPercent: -62, duration: 1.4, ease: 'power2.inOut' }, 2.5)
      .to('.e3', { rotationX: 0, y: 0, duration: 1.2, ease: 'sine.inOut' }, 2.6)
      .add(() => {
        const r = card.getBoundingClientRect();
        const s = Math.max(innerWidth / r.width, innerHeight / r.height);
        gsap.set(card, { zIndex: 9 });
        gsap.timeline()
          .to('.e3-pocket,.e3-back,.e3-flap,.e3-shadow,.e3-fshadow', { y: '+=100vh', duration: 1.2, ease: 'power2.in' }, 0)
          // the card's own lettering steps aside as it grows, so only the page's names remain
          .to(card.querySelector('.e3-cardtx'), { autoAlpha: 0, filter: 'blur(6px)', duration: 0.7, ease: 'sine.inOut' }, 0.15)
          .to(card, { x: `+=${innerWidth / 2 - (r.left + r.width / 2)}`, y: `+=${innerHeight / 2 - (r.top + r.height / 2)}`, scale: s, borderRadius: 0, duration: 1.6, ease: 'expo.inOut' }, 0.1)
          .to(stage, { backgroundColor: '#F6F0E6', duration: 1, ease: 'sine.inOut' }, 0.6)
          .add(onOpen, 1.5)
          .to(stage, { autoAlpha: 0, duration: 0.8, ease: 'sine.inOut', onComplete: () => { onGone(); ScrollTrigger.refresh(); } }, 1.65);
      }, 3.85);
  });

  return (
    <div id="stage" className="e3-stage" ref={ref} aria-label="Sealed invitation">
      <div className="e3-top"><span className="lab">An invitation</span><p>for you and your family</p></div>
      <div className="e3">
        <div className="e3-shadow" />
        <div className="e3-back" />
        <div className="e3-card">
          <div className="e3-cardart" />
          <div className="e3-cardtx">
            <span className="lab">Together with their families</span>
            <p className="n">Prabhsimran<span>&amp;</span>Aarzoo</p>
          </div>
        </div>
        <div className="e3-pocket"><i className="l" /><i className="r" /><i className="b" /></div>
        <div className="e3-fshadow" />
        <div className="e3-flap"><div className="f fr"><i /><b className="shade" /></div><div className="f bk" /></div>
        <i className="e3-rib h" /><i className="e3-rib v" />
        <div className="e3-knot">
          <img className="e3-bow" src="art/bow.webp" alt="" draggable="false" />
          <button className="e3-seal" onClick={() => open()} aria-label="Open the invitation">
            <img src="art/seal-poppy-sm.webp" alt="" draggable="false" /><i className="sheen" />
          </button>
        </div>
      </div>
      <button className="e3-skip" onClick={() => open(true)}>Skip</button>
      <div className="e3-hint"><span className="lab">Touch the seal to open</span></div>
    </div>
  );
}
