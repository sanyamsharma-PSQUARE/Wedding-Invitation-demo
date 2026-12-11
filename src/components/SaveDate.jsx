import { FUNCTIONS } from '../data/content.js';

const W = FUNCTIONS.find((f) => f.id === 'wedding');

/* Opens Google Calendar with the wedding already filled in. */
export default function SaveDate({ className = '' }) {
  return (
    <div className={`savedate ${className}`}>
      <a className="btn fill" href={W.calendarUrl} target="_blank" rel="noopener">Save the date</a>
    </div>
  );
}
