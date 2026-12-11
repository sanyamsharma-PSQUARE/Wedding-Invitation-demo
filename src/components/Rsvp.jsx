import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';
import { FUNCTIONS, SITE } from '../data/content.js';

function load() {
  try { return JSON.parse(localStorage.getItem(SITE.rsvpStorageKey) || 'null'); } catch (e) { return null; }
}

/* Replies are kept on the guest's device (so the thank-you persists) and
   posted to a Google Sheet when SITE.rsvpEndpoint is set. */
export default function Rsvp() {
  const ref = useRef(null);
  const saved = useRef(load());
  const [name, setName] = useState(saved.current?.name || '');
  const [phone, setPhone] = useState(saved.current?.phone || '');
  const [att, setAtt] = useState(saved.current?.att || '');
  const [events, setEvents] = useState(saved.current?.ev || FUNCTIONS.map((f) => f.name));
  const [guests, setGuests] = useState(saved.current?.guests || 1);
  const [meal, setMeal] = useState(saved.current?.meal || 'Vegetarian');
  const [msg, setMsg] = useState(saved.current?.msg || '');
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(false);
  const [done, setDone] = useState(saved.current);
  const justSent = useRef(false);

  const { contextSafe } = useGSAP(() => {}, { scope: ref });
  useEffect(() => { ScrollTrigger.refresh(); }, [att, done]);

  const stamp = contextSafe(() => {
    if (RM) return;
    gsap.from('.thx', { autoAlpha: 0, y: 20, duration: 0.7, ease: 'power3.out' });
    gsap.fromTo('#stamp', { scale: 2.4, autoAlpha: 0, rotation: -24 }, {
      scale: 1, autoAlpha: 1, rotation: 0, duration: 0.55, ease: 'power4.in', delay: 0.25,
      onComplete: () => {
        haptic(24);
        gsap.fromTo('.thx', { x: -3 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,.3)' });
        const r = ref.current.querySelector('#stamp').getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, 30);
      },
    });
  });
  useEffect(() => { if (done && justSent.current) { justSent.current = false; stamp(); } }, [done, stamp]);

  const toggleEvent = (n) => setEvents((ev) => (ev.includes(n) ? ev.filter((x) => x !== n) : [...ev, n]));

  async function submit(e) {
    e.preventDefault();
    const err = {};
    if (!name.trim()) err.name = true;
    if (!att) err.att = true;
    if (att === 'yes' && !events.length) err.ev = true;
    setErrors(err);
    if (Object.keys(err).length) { haptic(30); const f = ref.current.querySelector('.bad input'); f && f.focus(); return; }
    const d = { name: name.trim(), phone: phone.trim(), att, ev: att === 'yes' ? events : [], guests: att === 'yes' ? guests : 0,
      meal: att === 'yes' ? meal : '', msg: msg.trim(), at: new Date().toISOString() };
    setSending(true);
    let ok = true;
    if (SITE.rsvpEndpoint) {
      try { await fetch(SITE.rsvpEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }); }
      catch (x) { ok = false; }
    }
    setSending(false);
    if (!ok) { setSendErr(true); return; }
    setSendErr(false);
    try { localStorage.setItem(SITE.rsvpStorageKey, JSON.stringify(d)); } catch (x) { /* private mode */ }
    justSent.current = true;
    setDone(d);
  }

  const first = done?.name?.split(' ')[0];
  return (
    <section className={`sec rsvp${done ? ' done' : ''}`} id="rsvp" ref={ref}>
      <div className="hd"><span className="lab" data-r="">Kindly respond</span><h2 data-split="">Will you join us?</h2><p data-r="">Please reply by {SITE.rsvpBy}</p></div>
      {!done && (
        <form className="form" noValidate onSubmit={submit}>
          <p className="fh">Kindly reply</p>
          <p className="fsub">We would love to know if you can make it</p>
          
          <div className={`fl${errors.name ? ' bad' : ''}`}>
            <label htmlFor="nm">Your name</label>
            <input type="text" id="nm" autoComplete="name" placeholder="e.g. Simran Kaur" value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: false })); }} />
            <div className="err">Please tell us your name.</div>
          </div>
          <div className="fl">
            <label htmlFor="ph">Phone number <span className="opt">optional</span></label>
            <input type="tel" id="ph" autoComplete="tel" inputMode="tel" placeholder="+91 98xxx xxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <fieldset className={`fl${errors.att ? ' bad' : ''}`}>
            <legend>Will you be there?</legend>
            <div className="chips">
              {[['yes', 'Joyfully, yes'], ['no', 'Sadly, no']].map(([v, l]) => (
                <label className="chip" key={v}><input type="radio" name="att" value={v} checked={att === v} onChange={() => { setAtt(v); setErrors((x) => ({ ...x, att: false })); }} /><span>{l}</span></label>
              ))}
            </div>
            <div className="err">Please choose one.</div>
          </fieldset>
          {att === 'yes' && (
            <div className="yes">
              <fieldset className={`fl${errors.ev ? ' bad' : ''}`}>
                <legend>Which celebrations?</legend>
                <div className="chips">
                  {FUNCTIONS.map((f) => (
                    <label className="chip" key={f.id}><input type="checkbox" checked={events.includes(f.name)} onChange={() => { toggleEvent(f.name); setErrors((x) => ({ ...x, ev: false })); }} /><span>{f.name}, {f.date} {f.month}</span></label>
                  ))}
                </div>
                <div className="err">Pick at least one.</div>
              </fieldset>
              <div className="fl">
                <label id="gl">Guests, including you</label>
                <div className="step" role="group" aria-labelledby="gl">
                  <button type="button" aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))}>&minus;</button>
                  <output aria-live="polite">{guests}</output>
                  <button type="button" aria-label="More guests" onClick={() => setGuests((g) => Math.min(8, g + 1))}>+</button>
                </div>
              </div>
              <fieldset className="fl">
                <legend>Meal preference</legend>
                <div className="chips">
                  {['Vegetarian', 'Non-vegetarian', 'Jain'].map((m) => (
                    <label className="chip" key={m}><input type="radio" name="meal" checked={meal === m} onChange={() => setMeal(m)} /><span>{m}</span></label>
                  ))}
                </div>
              </fieldset>
            </div>
          )}
          <div className="fl">
            <label htmlFor="msg">A blessing for the couple <span className="opt">optional</span></label>
            <textarea id="msg" placeholder="Write a few words for Prabhsimran and Aarzoo" value={msg} onChange={(e) => setMsg(e.target.value)} />
          </div>
          <button className="btn fill send" type="submit" disabled={sending}>{sending ? 'Sending your reply' : 'Send my reply'}</button>
          {sendErr && <p className="err" style={{ display: 'block', textAlign: 'center' }}>We could not send your reply. Check your connection and tap send again.</p>}
          <p className="fine">{SITE.rsvpEndpoint ? 'Your reply goes straight to Prabhsimran and Aarzoo.' : 'Replies are saved on this device for now.'}</p>
        </form>
      )}
      {done && (
        <div className="thx" aria-live="polite">
          <img className="s" id="stamp" src="art/pseal.webp" alt="" />
          <h3>{done.att === 'yes' ? `Thank you, ${first}!` : `We'll miss you, ${first}`}</h3>
          <p>{done.att === 'yes'
            ? `We can't wait to celebrate with you. ${done.guests} ${done.guests > 1 ? 'guests' : 'guest'} for ${done.ev.length === FUNCTIONS.length ? 'every celebration' : `the ${done.ev.join(', ').toLowerCase()}`}.`
            : 'Thank you for letting us know. Your blessings mean the world to us.'}</p>
          <button className="btn" onClick={() => setDone(null)}>Change my reply</button>
        </div>
      )}
    </section>
  );
}
