import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, SplitText, RM, root } from './lib/gsap.js';
import { FX } from './lib/fx.js';
import { initTextures } from './lib/textures.js';
import sprites from './components/sprites.js';
import Preloader from './components/Preloader.jsx';
import Opening3D from './components/Opening3D.jsx';
import { WEDDING as W } from './data/content.js';
import Countdown from './components/Countdown.jsx';
import Rule from './components/Rule.jsx';
import Programme from './components/Programme.jsx';

initTextures();

/* The wedding invitation of Prabhsimran & Arzoo. It shares its paper, seal,
   lettering and way of moving with the reception card; the opening scene
   and the programme are its own. */

/* a paper kite for each child, its string running down to the name */
const Kite = ({ n }) => (
  <svg className="fly" viewBox="0 0 160 200" aria-hidden="true">
    <g className="kt"><g>
      <path d={n ? 'M88 62C94 112 66 150 80 196' : 'M70 44C62 104 96 146 80 196'} />
      <image href={`art/kite-${n ? 'ivory' : 'blush'}.webp`} x={n ? 42 : 26} y={n ? 24 : 4} width="86" height="110" />
    </g></g>
  </svg>
);

/* the couple's names, written once */
const Names = () => (
  <><span className="w">Prabhsimran</span><span className="amp"><i className="hair" aria-hidden="true" />&amp;<i className="hair" aria-hidden="true" /></span><span className="w">Arzoo</span></>
);

function Film({ play }) {
  const ref = useRef(null);

  useGSAP(() => {
    if (RM) return;
    // date and venue stay inside the card (and off the picture of it) until it is opened
    if (!play) { gsap.set('#hero [data-pop]', { autoAlpha: 0 }); return; }
    const el = ref.current;
    const q = (sel) => gsap.utils.toArray(sel, el);
    // ---- Hero. The card that left the envelope is a picture of this hero, so
    // the lettering must not move at the hand-off. Only light comes alive.
    gsap.timeline({ delay: 0.3 })
      .to('.ph .grn', { opacity: 1, duration: 2.4, ease: 'sine.inOut' }, 0)
      .to('.ph .glow', { opacity: 0.8, duration: 2.6, ease: 'sine.inOut' }, 0);
    // As the card lands, its movement carries straight on into the date and the venue
    // popping out of it: no pause. (The flat envelope is still fading over the page then.)
    gsap.timeline({ delay: document.getElementById('stage') ? 0.4 : 0 })
      .set('#hero [data-pop]', { autoAlpha: 0 }, 0)
      .fromTo('#hero [data-pop]', { scale: 0.55, y: 18 }, { scale: 1, y: 0, duration: 0.75, ease: 'back.out(1.9)', stagger: 0.1, clearProps: 'transform' }, 0)
      .to('#hero [data-pop]', { autoAlpha: 1, duration: 0.16, ease: 'none', stagger: 0.1 }, 0);
    // Leaving it, the palace comes a little closer and the words drift up into the haze.
    const leave = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.ph .frm', { scale: 1.07, ease: 'none', scrollTrigger: leave });
    gsap.to('.ph .tx', { yPercent: -14, ease: 'none', scrollTrigger: leave });
    gsap.to('.ph .fade', { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '60% top', scrub: true } });

    // ---- One reveal language for the whole card:
    //   capitals are struck letter by letter from the centre outwards,
    //   the gold rule is drawn from its diamond outwards,
    //   sentences rise line by line from behind their own baseline.
    const capitals = (tl, n, at) => {
      // note where each letter sits (kerning included) and hold it there while split,
      // so nothing shifts when the plain line is put back
      const at0 = [], r = document.createRange(), w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) for (let i = 0; i < t.length; i++) {
        if (!t.data[i].trim()) continue;
        r.setStart(t, i); r.setEnd(t, i + 1); at0.push(r.getBoundingClientRect().left);
      }
      const sp = SplitText.create(n, { type: 'words,chars', wordsClass: 'sw', charsClass: 'sc' });
      const at1 = sp.chars.map((c) => c.getBoundingClientRect().left);
      if (at0.length === at1.length) sp.chars.forEach((c, i) => { c.style.position = 'relative'; c.style.left = `${at0[i] - at1[i]}px`; });
      // a heading on two lines opens each line from its own centre
      const rows = new Map();
      sp.chars.forEach((c) => { const y = Math.round(c.getBoundingClientRect().top); rows.set(y, [...(rows.get(y) || []), c]); });
      const all = [...rows.values()], longest = all.reduce((m, r2) => (r2.length > m.length ? r2 : m), []);
      all.forEach((row) => tl.from(row, { opacity: 0, yPercent: 45, duration: 0.9, ease: 'expo.out', stagger: { each: 0.028, from: 'center' }, onComplete: row === longest ? () => sp.revert() : undefined }, at));
    };
    const rule = (tl, n, at) => tl.from(n, { scaleX: 0, opacity: 0, duration: 1.1, ease: 'expo.out' }, at);
    const lines = (tl, n, at) => {
      const sp = SplitText.create(n, { type: 'lines', mask: 'lines' });
      tl.from(sp.lines, { yPercent: 105, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, onComplete: () => sp.revert() }, at);
    };
    const rise = (tl, n, at) => tl.from(n, { y: 16, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' }, at);
    //   the things a guest acts on (calendar, venue, directions) pop out of the page.
    const pop = (tl, n, at) => tl.set(n, { transition: 'none' }, 0).from(n, { scale: 0.35, y: 22, duration: 1, ease: 'back.out(2.3)', clearProps: 'transform,transition' }, at + 0.1).from(n, { opacity: 0, duration: 0.22, ease: 'none', clearProps: 'opacity' }, at + 0.12);
    const kinds = { capitals, rule, lines, rise, pop };
    const sequence = (tl, nodes, at = 0, step = 0.16) => nodes.forEach((n, i) => kinds[n.dataset.rv](tl, n, at + i * step));

    q('[data-seq]').forEach((box) => sequence(
      gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 84%', once: true } }),
      gsap.utils.toArray('[data-rv]', box),
    ));

    // ---- Countdown: the gold arch is drawn up from its feet to its point, then
    // the days rise inside it and the hours, minutes and seconds follow.
    if (el.querySelector('.arch')) {
      gsap.timeline({ scrollTrigger: { trigger: '.arch', start: 'top 78%', once: true } })
        .from('.arch .ln', { drawSVG: '100% 100%', duration: 2, ease: 'power2.inOut', stagger: 0.18 }, 0)
        .from('.arch .days', { opacity: 0, y: 34, duration: 1.3, ease: 'expo.out' }, 0.8)
        .from('.arch .fig > .cap', { opacity: 0, y: 10, duration: 0.9, ease: 'power3.out' }, 1.0)
        .from('.arch .rule', { scaleX: 0, opacity: 0, duration: 1.1, ease: 'expo.out' }, 1.1)
        .from('.arch .cd > span', { opacity: 0, y: 16, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 1.25);
    }

    // ---- Invitation card: laid on the page, its flowers settling as if just hung.
    gsap.timeline({ scrollTrigger: { trigger: '.letter', start: 'top 86%', once: true } })
      .from('.letter', { y: 48, opacity: 0, duration: 1.3, ease: 'expo.out', clearProps: 'transform,opacity' }, 0)
      .from('.garland', { yPercent: -14, opacity: 0, duration: 1.6, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.15);
    // ---- The couple: the two peacocks come towards each other out of the haze.
    gsap.timeline({ defaults: { duration: 2.2, ease: 'power3.out' }, scrollTrigger: { trigger: '.birds', start: 'top 82%', once: true } })
      .from('.birds', { opacity: 0, duration: 1.4, ease: 'sine.out' }, 0)
      .from('.birds .pl', { xPercent: -3.5 }, 0)
      .from('.birds .pr', { xPercent: 3.5 }, 0);
    // ---- The little ones: their kites climb on the string, then sway while in view.
    q('.fly .kt').forEach((k, n) => {
      gsap.from(k, { scale: 0.3, opacity: 0, svgOrigin: '80 196', duration: 1.8, delay: n * 0.2, ease: 'power3.out', scrollTrigger: { trigger: '.kids', start: 'top 82%', once: true } });
      const sway = gsap.fromTo(k.firstElementChild, { rotation: n ? 5 : -5 }, { rotation: n ? -4 : 4, svgOrigin: '80 196', duration: 3.4 + n * 0.7, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });
      ScrollTrigger.create({ trigger: '.kids', start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? sway.play() : sway.pause()) });
    });

    // ---- Close: the garden settles and the candles come up under the names.
    gsap.timeline({ scrollTrigger: { trigger: '.pf', start: 'top 65%', once: true } })
      .from('.pf .bg', { scale: 1.08, duration: 2.6, ease: 'power3.out' }, 0)
      .to('.pf .glow', { opacity: 0.85, duration: 2.4, ease: 'sine.inOut' }, 0.6);

    // candlelight breathes only while it is on screen
    q('.glow').forEach((g) => {
      const t = gsap.to(g, { scale: 1.06, transformOrigin: '50% 86%', duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });
      ScrollTrigger.create({ trigger: g.parentElement, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? t.play() : t.pause()) });
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, { scope: ref, dependencies: [play] });

  return (
    <div className="film" ref={ref}>
      <section className="ph" id="hero" aria-label="Wedding invitation">
        <div className="frm" role="img" aria-label="A flower-covered mandap at the end of a candlelit marble aisle, seen between ivory drapes" />
        <i className="glow" aria-hidden="true" />
        <i className="grn" aria-hidden="true" />
        <i className="fade" aria-hidden="true" />
        <div className="tx">
          <p className="cap">Together with their families</p>
          <Rule />
          <h1 className="nm"><Names /></h1>
          <Rule />
          <p className="txt">invite you to celebrate their wedding</p>
          <div data-pop=""><p className="sub">29 January 2027</p><p className="cap">onwards</p></div>
        </div>
      </section>

      {/* The hosts' invitation, on a card of its own under hanging flowers. Its
          last line leads straight into the couple below. */}
      <section className="sec inv" aria-labelledby="inv-h">
        <div className="letter">
          <img className="garland" src="art/garland-hung.webp" alt="" width="1479" height="710" />
          <div className="words" data-seq="">
            <p className="sub" data-rv="capitals">{W.hosts[0]}</p>
            <p className="and" data-rv="rise">&amp;</p>
            <p className="sub" data-rv="capitals">{W.hosts[1]}</p>
            <p className="txt ask" data-rv="lines">invite you to</p>
            <h2 className="title" id="inv-h" data-rv="capitals"><span>The Wedding</span> <span>Celebrations</span></h2>
            <Rule rv="rule" />
            <p className="txt" data-rv="lines">of their beloved grandson</p>
          </div>
        </div>
      </section>

      <section className="duo" aria-label="The couple">
        {/* one picture in two soft-edged halves, so the pair can drift in towards each other */}
        <figure className="birds" role="img" aria-label="Two white peacocks among roses, facing each other"><i className="pl" /><i className="pr" /></figure>
        <div className="one">
          <div data-seq="">
            <p className="nm" data-rv="capitals"><span className="w">Prabhsimran</span></p>
            <p className="txt" data-rv="lines"><span>son of</span><span>{W.groomOf[0]}</span><span>{W.groomOf[1]}</span></p>
          </div>
        </div>
        <p className="nm joint" data-seq="" aria-hidden="true"><span className="amp" data-rv="rise"><i className="hair" />&amp;<i className="hair" /></span></p>
        <div className="one">
          <div data-seq="">
            <p className="nm" data-rv="capitals"><span className="w">Arzoo</span></p>
            <p className="txt" data-rv="lines"><span>daughter of</span><span>{W.brideOf[0]}</span><span>{W.brideOf[1]}</span></p>
          </div>
        </div>
      </section>

      <section className="sec say" data-seq="">
        <h2 className="title" data-rv="capitals">A Celebration of Togetherness</h2>
        <Rule rv="rule" />
        <p className="stm" data-rv="lines">Join us for four days of love and celebration as we mark the beginning of our beautiful journey together.</p>
      </section>

      <Countdown />

      <Programme />

      <section className="sec kin">
        <div data-seq="">
          <h2 className="title" data-rv="capitals"><span>Special</span> <span>Invitation</span></h2>
          <Rule rv="rule" />
          <p className="txt" data-rv="lines">with love from</p>
          <p className="sub couple" data-rv="capitals"><span>{W.specialInvitation[0]}</span> <span>{W.specialInvitation[1]}</span></p>
          <p className="sub" data-rv="capitals">{W.specialInvitation[2]}</p>
        </div>
        <div className="young" data-seq="">
          <p className="txt" data-rv="lines">and the little ones of the family</p>
          <div className="kids">
            {W.littleOnes.map((name, n) => (
              <div key={name}><Kite n={n} /><p className="sub" data-rv="capitals">{name}</p></div>
            ))}
          </div>
          <p className="txt" data-rv="lines">who can&rsquo;t wait to celebrate with you</p>
        </div>
      </section>

      <footer className="pf" id="fin">
        <i className="glow" aria-hidden="true" />
        <div className="tx" data-seq="">
          <p className="cap" data-rv="capitals">With love</p>
          <p className="nm" data-rv="rise"><Names /></p>
          <Rule rv="rule" />
          <p className="txt" data-rv="lines">We look forward to celebrating with you.</p>
        </div>
        <div className="gar" aria-hidden="true"><div className="bg" /></div>
      </footer>
    </div>
  );
}

export default function App() {
  const app = useRef(null);
  const [phase, setPhase] = useState('loading');
  const [stageGone, setStageGone] = useState(false);
  const [preGone, setPreGone] = useState(false);

  useEffect(() => { FX.init(); }, []);
  useEffect(() => { root.classList.toggle('lock', phase !== 'open'); }, [phase]);
  // once the envelope is on screen its own pictures are in: fetch the rest of the
  // card's quietly, so no photograph is still missing when a guest scrolls to it
  useEffect(() => {
    if (phase === 'loading') return;
    document.querySelectorAll('#app img[loading="lazy"]').forEach((i) => { i.fetchPriority = 'low'; i.loading = 'eager'; });
    const wide = matchMedia('(min-width:900px),(min-aspect-ratio:1/1)').matches;
    new Image().src = `art/rx-close${wide ? '-wide' : ''}.webp`;
  }, [phase]);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: sprites }} />
      {!preGone && <Preloader onDone={() => { setPhase('envelope'); setTimeout(() => setPreGone(true), 1200); }} />}
      {!stageGone && <Opening3D active={phase !== 'loading'} onOpen={() => { scrollTo(0, 0); setPhase('open'); }} onGone={() => setStageGone(true)} />}
      <canvas id="fx" aria-hidden="true" />
      <main id="app" ref={app}>
        <Film play={phase === 'open'} />
      </main>
    </>
  );
}
