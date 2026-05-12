const SHEET_NAME = "Leads";

const HEADERS = [
  "id",
  "created_at",
  "company_name",
  "contact_name",
  "phone",
  "email",
  "region",
  "store_count",
  "message",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "source_url",
  "user_agent",
  "status",
];

function doPost(e) {
  const sheet = getSheet();
  const body = JSON.parse((e.postData && e.postData.contents) || "{}");

  ensureHeaders(sheet);
  sheet.appendRow(HEADERS.map((header) => body[header] || ""));

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
}
