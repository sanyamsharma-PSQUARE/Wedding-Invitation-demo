// Everything a non-developer may want to change lives in this one file.

export const WEDDING = {
  at: '2027-01-31T09:30:00+05:30', // countdown target, India time: the Anand Karaj
  hashtag: '#PrabhKiArzoo',

  // names exactly as on the reception card
  hosts: ['S. Dalip Singh', 'Late Sdn. Narinder Kaur'],
  groomOf: ['S. Rajinder Mohan Singh', '& Sdn. Prabhjot Kaur'],
  brideOf: ['Late Mr. Dinesh Garg', '& Mrs. Kajal Garg'],
  specialInvitation: ['Gundeep Singh', '& Ambreen Kaur', 'Bani Amrit Kaur'],
  familyFlowers: ['Ganeev', 'Tarvar'],
};

// The functions, in order. Used by both the photo cards and the programme.
//   id       picks the engraving (art/ev-<id>.webp) and the photograph (art/fn-<id>.webp)
//   pic      a different photograph name, where there is one
//   more     a second line under the name, where there is one
//   onwards  true adds "onwards" to the time
export const FUNCTIONS = [
  { id: 'paath', name: 'Paath Da Bhog', day: 'Friday', date: '29 January', time: '8:30 AM',
    photo: 'A brass bowl with jasmine and white flowers in a sunlit marble hall', art: 'An engraved brass bowl of prasad with jasmine' },
  { id: 'sangeet', name: 'Cocktail & Sangeet', day: 'Friday', date: '29 January', time: '8:00 PM', onwards: true,
    photo: 'A dhol and champagne glasses in a palace courtyard lit with fairy lights', art: 'An engraved dholak with tassels' },
  { id: 'haldi', pic: 'turmeric', name: 'Haldi', day: 'Saturday', date: '30 January', time: '2:00 PM',
    photo: 'A brass bowl of turmeric with marigolds', art: 'An engraved bowl of turmeric with marigolds' },
  { id: 'mehendi', name: 'Mehendi', more: 'followed by a sundowner party on the terrace at our residence', day: 'Saturday', date: '30 January', time: '5:00 PM',
    photo: 'Henna cones on a brass tray, on a lantern-lit terrace at sunset', art: 'An engraved hand with henna holding a henna cone' },
  { id: 'anand', name: 'Anand Karaj', more: 'followed by lunch at 2:00 PM', day: 'Sunday', date: '31 January', time: '9:30 AM',
    photo: 'Ivory and blush silk stoles tied together, beside a jasmine garland', art: 'Two engraved wedding garlands' },
  { id: 'pheras', name: 'Hindu Wedding Pheras', day: 'Sunday', date: '31 January', time: '6:30 PM',
    photo: 'A floral mandap at dusk with the sacred fire and candles', art: 'An engraved havan kund with its fire' },
  { id: 'reception', name: 'Wedding Reception', day: 'Monday', date: '1 February', time: '7:00 PM', onwards: true,
    photo: 'A candlelit reception table with roses', art: 'An engraved crystal chandelier' },
];
