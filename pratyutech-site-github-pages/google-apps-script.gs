/**
 * PratyuTech Contact Form -> Google Sheets Web App
 *
 * Setup:
 * 1. Open your "PratyuTech Contact Submissions" Google Sheet.
 * 2. Go to Extensions -> Apps Script.
 * 3. Replace any existing code in Code.gs with this file and click Save.
 * 4. Click Deploy -> New deployment -> Type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize permissions, and copy the Web App URL.
 * 6. Paste that URL into GOOGLE_SHEET_URL in js/main.js.
 */

var SHEET_NAME = "Submissions";

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];

    var data = (e && e.parameter) ? e.parameter : {};
    if ((!data || Object.keys(data).length === 0) && e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {}
    }

    sheet.appendRow([
      new Date(),
      data.fullName || "",
      data.email || "",
      data.company || "",
      data.role || "",
      data.revenue || "",
      data.linkedin || "",
      data.message || "",
      "New"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ready", service: "PratyuTech Contact Form" }))
    .setMimeType(ContentService.MimeType.JSON);
}
