# Prabhsimran & Arzoo: the wedding card

The digital wedding invitation, 29 January to 1 February 2027. It shares its
theme (golden light, ivory marble, roses, Cinzel and Cormorant) with the
reception card in the Reception-Invitation repository.

**In order:** the sealed envelope, the opening scene, the hosts' invitation, the
couple, the functions (photo cards that glide by themselves until touched), the
countdown with falling petals, the programme, the family, and the close.

## Running and deploying

```bash
npm install
npm run dev
npm run build
```

Every push to `main` updates the live site on Vercel. `/reception` sends guests
to the reception card.

## Editing

Names, functions, dates and times all live in `src/data/content.js`.
