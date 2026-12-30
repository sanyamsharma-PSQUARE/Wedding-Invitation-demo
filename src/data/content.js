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
//   id     picks the photograph (art/fn-<id>.webp) and the engraving (art/ev-<id>.webp)
//   more   a second line under the name, where there is one
export const FUNCTIONS = [
  { id: 'paath', name: 'Paath Da Bhog', day: 'Friday', date: '29 January', time: 'Morning',
    photo: 'A brass bowl with jasmine and white flowers in a sunlit marble hall', art: 'An engraved brass bowl of prasad with jasmine' },
  { id: 'sangeet', name: 'Cocktail & Sangeet', day: 'Friday', date: '29 January', time: 'Evening',
    photo: 'A dhol and champagne glasses in a palace courtyard lit with fairy lights', art: 'An engraved dholak with tassels' },
  { id: 'haldi', name: 'Haldi', more: 'followed by Mehendi', day: 'Saturday', date: '30 January', time: '3:00 PM',
    photo: 'A brass bowl of turmeric with marigolds and henna cones', art: 'An engraved bowl of turmeric with marigolds' },
  { id: 'sundowner', name: 'Sundowner Party', more: 'at our residence, on the terrace', day: 'Saturday', date: '30 January', time: 'Evening',
    photo: 'A terrace with cushions, lanterns and string lights at sunset', art: 'An engraved lantern with two glasses' },
  { id: 'anand', name: 'Anand Karaj', more: 'followed by lunch', day: 'Sunday', date: '31 January', time: '9:30 AM',
    photo: 'Ivory and blush silk stoles tied together, beside a jasmine garland', art: 'Two engraved wedding garlands' },
  { id: 'pheras', name: 'Hindu Wedding Pheras', day: 'Sunday', date: '31 January', time: '6:30 PM',
    photo: 'A floral mandap at dusk with the sacred fire and candles', art: 'An engraved havan kund with its fire' },
  { id: 'reception', name: 'Wedding Reception', day: 'Monday', date: '1 February', time: '8:00 PM',
    photo: 'A candlelit reception table with roses', art: 'An engraved crystal chandelier' },
];
