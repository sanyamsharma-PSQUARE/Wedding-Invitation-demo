# Prabhsimran & Aarzoo: Couture

The quieter, couture variation of the invitation. Everything is paper: a pearl wax seal,
a debossed envelope, a sculpted ivory poppy, letterpress names and cut-paper waves.
No religious symbols; ivory, champagne and warm taupe only.

**Signature moments**
- The pearl seal cracks, the flap lifts and the card glides out of the envelope.
- A soft light drifts across the paper poppy (it follows the cursor on desktop).
- The wording inks in word by word as you scroll, like a letterpress.
- **Press and hold the seal** to emboss the wedding date into the paper.
- The five celebrations sit in a stacked deck: scroll to deal, tap to turn a card over.
- At the close, guests can shower the couple with ivory petals.

## Running it

```bash
npm install
npm run dev
npm run build
```

## Deploying on Vercel

On vercel.com choose **Add New > Project**, import this repository and press **Deploy**.
`vercel.json` already holds the settings, and every push to `main` redeploys.

## Editing

Everything editable (dates, functions, venues, families, notes, RSVP endpoint) is in
`src/data/content.js`. Replies go to a Google Sheet once you follow `docs/RSVP-SETUP.md`.

Built with React 18, Vite and GSAP (`@gsap/react`, ScrollTrigger, SplitText, DrawSVG).
