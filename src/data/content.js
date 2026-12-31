// Everything a non-developer may want to change lives in this one file.

export const WEDDING = {
  at: '2027-01-31T09:30:00+05:30', // countdown target, India time: the Anand Karaj

  // names exactly as on the reception card
  hosts: ['S. Dalip Singh', 'Late Sdn. Narinder Kaur'],
  groomOf: ['S. Rajinder Mohan Singh', '& Sdn. Prabhjot Kaur'],
  brideOf: ['Late Mr. Dinesh Garg', '& Mrs. Kajal Garg'],
  specialInvitation: ['Gundeep Singh', '& Ambreen Kaur', 'Bani Amrit Kaur'],
  littleOnes: ['Tarvar', 'Ganeev'],
  rsvp: 'IEE Lifts Pvt. Ltd.',
};

// The functions, in order. Shown in the programme.
//   id       picks the engraving (art/ev-<id>.webp)
//   more     a second line under the name, where there is one
//   onwards  true adds "onwards" to the time
export const FUNCTIONS = [
  { id: 'granth', name: 'Paath Da Bhog', day: 'Friday', date: '29 January', time: '8:30 AM',
    art: 'An engraving of the holy book resting on its cushions under a canopy' },
  { id: 'sangeet', name: 'Cocktail & Sangeet', day: 'Friday', date: '29 January', time: '8:00 PM', onwards: true,
    art: 'An engraved dholak with tassels' },
  { id: 'haldi', name: 'Haldi', more: 'followed by Mehendi', day: 'Saturday', date: '30 January', time: '2:00 PM',
    art: 'An engraved bowl of turmeric with marigolds' },
  { id: 'sundowner', name: 'Sundowner Party', more: 'on the terrace at our residence', day: 'Saturday', date: '30 January', time: '5:00 PM',
    art: 'An engraved lantern with two glasses' },
  { id: 'anand', name: 'Anand Karaj', more: 'followed by lunch at 2:00 PM', day: 'Sunday', date: '31 January', time: '9:30 AM',
    art: 'Two engraved wedding garlands' },
  { id: 'aisle2', name: 'Wedding Reception', day: 'Monday', date: '1 February', time: '7:00 PM', onwards: true,
    art: 'The newly married couple from behind, walking down the aisle hand in hand, he in an embroidered beige sherwani, she in a pink lehenga with a long veil' },
];
