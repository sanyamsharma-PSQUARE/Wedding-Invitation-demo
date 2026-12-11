import { FUNCTIONS } from '../data/content.js';

const W = FUNCTIONS.find((f) => f.id === 'wedding');
const R = FUNCTIONS.find((f) => f.id === 'reception');

// One calendar file with both days, for Apple Calendar, Outlook and most phones.
function ics() {
  const ev = (f) => [
    'BEGIN:VEVENT',
    `UID:${f.id}-prabhsimran-aarzoo@invite`,
    `DTSTAMP:${f.calendar[0]}`,
    `DTSTART:${f.calendar[0]}`,
    `DTEND:${f.calendar[1]}`,
    `SUMMARY:Prabhsimran & Aarzoo: ${f.name}`,
    `LOCATION:${f.venue}\\, ${f.area.replace(/,/g, '\\,')}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${f.name} tomorrow`, 'END:VALARM',
    'END:VEVENT',
  ].join('\r\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Prabhsimran and Aarzoo//Invitation//EN', ev(W), ev(R), 'END:VCALENDAR'].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

export default function SaveDate({ className = '' }) {
  return (
    <div className={`savedate ${className}`}>
      <a className="btn fill" href={ics()} download="Prabhsimran-and-Aarzoo.ics">Save the date</a>
      <a className="sdg" href={W.calendarUrl} target="_blank" rel="noopener">or add to Google Calendar</a>
    </div>
  );
}
