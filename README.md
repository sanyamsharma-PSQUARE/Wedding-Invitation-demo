# Prabhsimran & Aarzoo

A royal, minimal digital wedding invitation that joins two worlds: a vivid painted
Punjabi haveli on the outside, and quiet ivory paper on the inside.

**The experience**
- The whole screen is the envelope: a painted haveli and mustard fields on cotton paper,
  tied with ivory silk, with a pearl poppy wax seal pressed into the bow.
- Touch the seal: it cracks, the bow lifts away, the ribbons slide off, the flap opens
  and the envelope draws down.
- The card: the couple's names on cream paper inside a torn-paper collage of
  bougainvillea, clouds and the haveli.
- Letterpress wording that inks in as you scroll, above a sculpted paper poppy.
- A painted courtyard for the venue, then **press and hold the pearl seal** to emboss the date.
- An emerald countdown framed by a fine jharokha line, the five celebrations as a
  stacked deck (scroll to deal, tap to turn), an RSVP that ends in paper waves,
  and the haveli at night with sky lanterns.

No religious symbols. Royal palette: cream, champagne, emerald and the paintings' own colours.

## Running and deploying

```bash
npm install
npm run dev
npm run build
```

On vercel.com: **Add New > Project**, import this repository, **Deploy**. Every push to `main` redeploys.

## Editing

Dates, functions, venues, families and the RSVP endpoint live in `src/data/content.js`.
Replies go to a Google Sheet once you follow `docs/RSVP-SETUP.md`.
