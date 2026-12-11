# Sending RSVPs to a Google Sheet

Takes about five minutes and costs nothing.

1. Create a new Google Sheet (for example "Prabhsimran & Aarzoo RSVPs").
2. In the sheet, open **Extensions > Apps Script**.
3. Delete the starter code and paste everything from `docs/rsvp-apps-script.gs`. Save.
4. Click **Deploy > New deployment**, choose type **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, approve the permissions, and copy the **Web app URL**.
6. Paste that URL into `src/config.js` as `rsvpEndpoint`, commit, and push. The site redeploys on its own.

Every reply now appears as a new row: time, name, phone, attending, celebrations, guests, meal and blessing.

If you later change the script, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
