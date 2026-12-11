/**
 * RSVP receiver for the invitation.
 * Paste this into Extensions > Apps Script of a Google Sheet, then deploy it
 * as a web app (see RSVP-SETUP.md). Each reply becomes one row.
 */
const SHEET_NAME = 'RSVPs';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Received', 'Name', 'Phone', 'Attending', 'Celebrations', 'Guests', 'Meal', 'Blessing']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([
      new Date(),
      String(d.name || '').slice(0, 120),
      String(d.phone || '').slice(0, 40),
      d.att === 'yes' ? 'Yes' : 'No',
      (d.ev || []).join(', '),
      Number(d.guests || 0),
      String(d.meal || ''),
      String(d.msg || '').slice(0, 1000),
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
