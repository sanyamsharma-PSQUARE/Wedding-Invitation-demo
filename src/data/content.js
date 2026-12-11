// Everything a non-developer may want to change lives in this one file.
// Venues, timings and family names are sample details for now.

export const SITE = {
  weddingAt: '2027-01-31T11:00:00+05:30', // countdown target, India time
  hashtag: '#PrabhKiAarzoo',
  rsvpBy: '10 January 2027',
  rsvpEndpoint: '', // Google Apps Script web-app URL, see docs/RSVP-SETUP.md
  rsvpStorageKey: 'pa-couture-rsvp-v1',
};

export const FAMILIES = {
  groom: ['Sardarni Harpreet Kaur', 'Sardar Gurmeet Singh'],
  bride: ['Smt. Neelam Garg', 'Shri Rakesh Garg'],
};

const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const cal = (title, a, b, place) =>
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Prabhsimran & Aarzoo: ${title}`)}&dates=${a}/${b}&location=${encodeURIComponent(place)}`;

export const FUNCTIONS = [
  { id: 'mehendi', name: 'Mehendi', day: 'Friday', date: 29, month: 'January', mo: 'Jan', time: '4:00 PM onwards',
    venue: 'Garg Residence', area: 'Sector 8, Chandigarh', dress: 'Soft greens and florals',
    note: 'An afternoon of henna, music and chaat.', calendar: ['20270129T103000Z', '20270129T163000Z'] },
  { id: 'haldi', name: 'Haldi', day: 'Saturday', date: 30, month: 'January', mo: 'Jan', time: '10:00 AM',
    venue: 'Singh Residence', area: 'Sector 21, Chandigarh', dress: 'Yellows and whites',
    note: 'Wear something you do not mind getting a little golden.', calendar: ['20270130T043000Z', '20270130T073000Z'] },
  { id: 'sangeet', name: 'Sangeet', day: 'Saturday', date: 30, month: 'January', mo: 'Jan', time: '7:30 PM',
    venue: 'The Royal Pavilion', area: 'Sector 17, Chandigarh', dress: 'Festive and bright',
    note: 'An evening of song and dance from both families.', calendar: ['20270130T140000Z', '20270130T183000Z'] },
  { id: 'wedding', name: 'Wedding', day: 'Sunday', date: 31, month: 'January', mo: 'Jan', time: '9:30 AM',
    venue: 'Sheesh Mahal Gardens', area: 'Sector 9, Chandigarh', dress: 'Pastel traditional',
    schedule: [['9:30 AM', 'Baraat and Milni'], ['11:00 AM', 'Ceremony'], ['1:30 PM', 'Lunch'], ['4:00 PM', 'Doli']],
    calendar: ['20270131T040000Z', '20270131T113000Z'] },
  { id: 'reception', name: 'Reception', day: 'Monday', date: 1, month: 'February', mo: 'Feb', time: '7:30 PM',
    venue: 'The Orchid Ballroom', area: 'Sector 35, Chandigarh', dress: 'Black tie, Indian or Western',
    schedule: [['7:30 PM', 'Welcome drinks'], ['8:30 PM', 'The couple arrives'], ['9:00 PM', 'Dinner and dancing']],
    calendar: ['20270201T140000Z', '20270201T183000Z'] },
].map((f) => ({ ...f, maps: maps(`${f.venue} ${f.area}`), calendarUrl: cal(f.name, f.calendar[0], f.calendar[1], `${f.venue}, ${f.area}`) }));

export const NOTES = [
  ['Arrival', 'Valet parking is available at every venue.'],
  ['Little ones', 'Children are warmly welcome at all celebrations.'],
  ['Gifts', 'Your presence is the only gift we ask for.'],
  ['Photographs', `Share yours with ${'#PrabhKiAarzoo'}.`],
];
