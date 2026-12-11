import { NOTES } from '../data/content.js';

export default function Notes() {
  return (
    <section className="sec notes">
      <div className="hd"><span className="lab" data-r="">Good to know</span><h2 data-split="">A few gentle notes</h2></div>
      <ul className="nl">
        {NOTES.map(([t, d]) => <li key={t} data-r=""><b>{t}</b><span>{d}</span></li>)}
      </ul>
    </section>
  );
}
