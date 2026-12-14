import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, SplitText, RM, root } from './lib/gsap.js';
import { FX } from './lib/fx.js';
import { initTextures } from './lib/textures.js';
import sprites from "./components/sprites.js";
import Preloader from './components/Preloader.jsx';
import Opening3D from './components/Opening3D.jsx';
import Hero from './components/Hero.jsx';
import Invitation from './components/Invitation.jsx';
import Courtyard from './components/Courtyard.jsx';
import ScratchDate from './components/ScratchDate.jsx';
import Countdown from './components/Countdown.jsx';
import Timeline from './components/Timeline.jsx';
import Rsvp from './components/Rsvp.jsx';
import Finale from './components/Finale.jsx';
import Toast from './components/Toast.jsx';

initTextures();

/* Phases: splash -> sealed envelope -> invitation. The invitation is
   rendered from the start (so the painting and fonts load behind the splash)
   and unlocked for scrolling once the envelope has been opened. */
export default function App() {
  const app = useRef(null);
  const [phase, setPhase] = useState('loading'); // loading | envelope | open
  const [stageGone, setStageGone] = useState(false);
  const [preGone, setPreGone] = useState(false);

  useEffect(() => { FX.init(); }, []);
  useEffect(() => { root.classList.toggle('lock', phase !== 'open'); }, [phase]);

  // Quiet reveals shared by every section.
  useGSAP(() => {
    if (RM) { gsap.set('[data-r]', { autoAlpha: 1 }); return; }
    gsap.utils.toArray('[data-r]').forEach((el) => {
      if (el.closest('#hero')) return;
      gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    document.fonts.ready.then(() => {
      gsap.utils.toArray('[data-split]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines', autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { autoAlpha: 0, y: 12, filter: 'blur(5px)', duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
        });
      });
      ScrollTrigger.refresh();
    });
  }, { scope: app });

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: sprites }} />
      {!preGone && <Preloader onDone={() => { setPhase('envelope'); setTimeout(() => setPreGone(true), 1200); }} />}
      {!stageGone && <Opening3D active={phase !== 'loading'} onOpen={() => { scrollTo(0, 0); setPhase('open'); }} onGone={() => setStageGone(true)} />}
      <canvas id="fx" aria-hidden="true" />
      <main id="app" ref={app}>
        <Hero play={phase === 'open'} />
        <Invitation />
        <Courtyard />
        <ScratchDate />
        <Countdown />
        <Timeline />
        <Rsvp />
        <Finale />
      </main>
      <Toast />
    </>
  );
}
