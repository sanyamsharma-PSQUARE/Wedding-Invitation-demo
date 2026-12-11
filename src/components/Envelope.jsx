import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

/* A debossed poppy on the flap, drawn three times (highlight, shadow, body)
   so it reads as pressed into the paper. */
const POPPY = [
  'M100 70C86 70 74 58 76 44C78 32 90 28 100 34C110 28 122 32 124 44C126 58 114 70 100 70Z',
  'M100 34C96 42 96 54 100 62C104 54 104 42 100 34Z',
  'M76 46C64 44 56 52 60 62C64 70 76 72 86 68',
  'M124 46C136 44 144 52 140 62C136 70 124 72 114 68',
  'M100 70C100 88 96 104 90 118',
  'M96 96C84 90 72 92 66 102C78 104 88 102 96 96Z',
  'M93 108C102 100 114 100 120 106C112 112 102 112 93 108Z',
];
function Emboss() {
  return (
    <svg className="emb" viewBox="40 20 120 110" aria-hidden="true">
      {['lo', 'hi', 'mid'].map((k) => <g key={k} className={k}>{POPPY.map((d) => <path key={d} d={d} />)}</g>)}
    </svg>
  );
}

export default function Envelope({ active, onOpen, onGone }) {
  const ref = useRef(null);
  const opened = useRef(false);

  const { contextSafe } = useGSAP(() => {
    if (!active || RM) return;
    const envl = ref.current.querySelector('#envl');
    gsap.timeline()
      .from(envl, { y: 46, autoAlpha: 0, scale: 0.96, duration: 1.3, ease: 'power3.out' })
      .from('.sTop,.sHint', { autoAlpha: 0, y: 10, duration: 1, stagger: 0.12, ease: 'power2.out' }, '-=.8')
      .add(() => gsap.fromTo('#seal .pulse', { scale: 0.92, autoAlpha: 0.8 }, { scale: 1.3, autoAlpha: 0, duration: 2, repeat: -1, ease: 'power2.out' }));
    gsap.set(envl, { transformPerspective: 1100 });
    const tx = gsap.quickTo(envl, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    const ty = gsap.quickTo(envl, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => {
      if (opened.current || e.pointerType !== 'mouse') return;
      tx((e.clientX / innerWidth - 0.5) * 9); ty(-(e.clientY / innerHeight - 0.5) * 7);
    };
    const el = ref.current;
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, { scope: ref, dependencies: [active] });

  const open = contextSafe((fast) => {
    if (opened.current) return;
    opened.current = true;
    const stage = ref.current;
    gsap.killTweensOf('#seal .pulse');
    if (RM || fast) {
      onOpen();
      gsap.to(stage, { autoAlpha: 0, duration: 0.6, onComplete: () => { onGone(); ScrollTrigger.refresh(); } });
      return;
    }
    const card = stage.querySelector('#ecard'), flap = stage.querySelector('#flap');
    gsap.to('#envl', { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('#seal', { scale: 1.06, duration: 0.2, ease: 'power2.out' })
      .to('.sHint,.sTop,.sSkip', { autoAlpha: 0, duration: 0.4 }, 0)
      .set('#seal', { autoAlpha: 0 })
      .set('.half', { visibility: 'visible' })
      .add(() => {
        haptic(14);
        const r = stage.querySelector('#seal').getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, 10);
      })
      .to('.half.a', { x: -20, y: 58, rotation: -26, autoAlpha: 0, duration: 1.05, ease: 'power2.in' }, 'crack')
      .to('.half.b', { x: 20, y: 64, rotation: 22, autoAlpha: 0, duration: 1.05, ease: 'power2.in' }, 'crack')
      .to('#fshadow', { autoAlpha: 0, duration: 0.35 }, 'crack')
      .to(flap, { rotationX: 166, duration: 1.45, ease: 'power2.inOut' }, 'crack+=.1')
      .to('.flap .dim', { opacity: 1, duration: 0.7, ease: 'power1.in' }, 'crack+=.1')
      .set(flap, { zIndex: 0 }, 'crack+=.8')
      .to(card, { yPercent: -58, duration: 1.5, ease: 'power2.inOut' }, 'crack+=1.2')
      .add('lift')
      .add(() => {
        const r = card.getBoundingClientRect(), cx = innerWidth / 2, cy = innerHeight / 2;
        gsap.set(card, { zIndex: 9 });
        gsap.timeline()
          .to('.shell,.eshadow', { y: '+=105vh', duration: 1.4, ease: 'power2.in' }, 0)
          .to('.shell,.eshadow', { autoAlpha: 0, duration: 0.3 }, 1.15)
          .to(card, { x: `+=${cx - (r.left + r.width / 2)}`, y: `+=${cy - (r.top + r.height / 2)}`, duration: 1.7, ease: 'expo.inOut' }, 0.1)
          .to(card, { scale: 1.05, duration: 1.6, ease: 'sine.inOut' }, 1.5)
          .to(stage, { backgroundColor: '#F7F2EA', duration: 1.2, ease: 'sine.inOut' }, 1.3)
          .to(card, { autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, ease: 'sine.inOut' }, 2.0)
          .add(onOpen, 2.2)
          .to(stage, { autoAlpha: 0, duration: 0.9, ease: 'sine.inOut', onComplete: () => { onGone(); ScrollTrigger.refresh(); } }, 2.4);
      }, 'lift+=.2');
  });

  const sealImg = <img src="art/pseal.webp" alt="" draggable="false" />;
  return (
    <div id="stage" ref={ref} aria-label="Sealed invitation">
      <button className="sSkip" onClick={() => open(true)}>Skip</button>
      <div className="sTop"><span className="lab">An invitation</span><div className="t">for you and your family</div></div>
      <div className="envl" id="envl">
        <div className="eshadow" />
        <div className="eback shell" />
        <div className="ecard" id="ecard" onClick={() => open()}>
          <div className="cw" id="cw">
            <span className="lab">Together with their families</span>
            <div className="n">Prabhsimran<i>&amp;</i>Aarzoo</div>
            <div className="d">31 . 01 . 2027</div>
            <img src="art/waves.webp" alt="" style={{ height: '42%', objectFit: 'cover', objectPosition: '50% 100%' }} />
          </div>
        </div>
        <div className="pw l shell"><i /></div>
        <div className="pw r shell"><i /></div>
        <div className="pw b shell"><i /></div>
        <div className="fshadow shell" id="fshadow" />
        <div className="flap shell" id="flap">
          <div className="f ff"><Emboss /><b className="dim" /></div>
          <div className="f fb"><i /></div>
        </div>
        <div className="half a">{sealImg}</div>
        <div className="half b">{sealImg}</div>
        <button id="seal" onClick={() => open()} aria-label="Break the seal and open the invitation">
          <span className="pulse" />{sealImg}<i className="sheen" />
        </button>
      </div>
      <div className="sHint"><span className="lab">Touch the seal to open</span></div>
    </div>
  );
}
