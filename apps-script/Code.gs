/**
 * Aviation Collective HK - Some Paper Still Travels / 紙上重逢
 * Google Apps Script Web App backend (Google Sheets data store)
 *
 * Setup:
 * 1. Run setupSheets() once from the Apps Script editor to create all tabs and headers.
 * 2. In Project Settings > Script Properties, add:
 *      ADMIN_PASSCODE = <your strong unique passcode>
 * 3. Deploy > New deployment > Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. Copy the Web App URL (.../exec) into js/config.js (WEB_APP_URL).
 * 5. After ANY edit to this file, create a New deployment / New version.
 */

var SUBMISSIONS_TAB = 'Submissions';
var AUDIT_TAB = 'Admin Audit Log';
var HEALTH_TAB = 'Capsule Health Log';

var PUBLIC_CACHE_KEY = 'achk_public_dots_v2';
var PUBLIC_CACHE_TTL_SEC = 300; // 5 minutes
var RATE_LIMIT_MAX_PER_HOUR = 200;
var MAX_PUBLIC_DOTS = 500;
var CONTACT_EMAIL = 'enquiries.aviationcollective@gmail.com';

var SUBMISSIONS_HEADERS = [
  'Timestamp',
  'Display name',
  'Email',
  'Date of travel',
  'Month of travel (optional)',
  'Reason to travel',
  'What happened',
  'How it feels now',
  'Destination',
  'Destination lat',
  'Destination lon',
  'Theme',
  'Message to future self',
  'Consent to publish',
  'Consent to email in 5 years',
  'Consent to show name',
  'Return date',
  'Status',
  'Submission ID',
  'Sent at',
  'Featured',
  'Paired with ID',
  'Marketing Opt-In',
  'Origin'
];

var AUDIT_HEADERS = ['Date', 'Submission ID', 'Action', 'By'];
var HEALTH_HEADERS = ['Date checked', 'Due', 'Sent', 'Failed'];

/**
 * Run once to initialise the spreadsheet tabs and headers.
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var subSheet = ss.getSheetByName(SUBMISSIONS_TAB);
  if (!subSheet) {
    subSheet = ss.insertSheet(SUBMISSIONS_TAB);
  }
  if (subSheet.getLastRow() === 0) {
    subSheet.appendRow(SUBMISSIONS_HEADERS);
    subSheet.setFrozenRows(1);
  } else if (subSheet.getLastColumn() < SUBMISSIONS_HEADERS.length) {
    for (var colIdx = subSheet.getLastColumn(); colIdx < SUBMISSIONS_HEADERS.length; colIdx++) {
      subSheet.getRange(1, colIdx + 1).setValue(SUBMISSIONS_HEADERS[colIdx]);
    }
  }

  var auditSheet = ss.getSheetByName(AUDIT_TAB);
  if (!auditSheet) {
    auditSheet = ss.insertSheet(AUDIT_TAB);
  }
  if (auditSheet.getLastRow() === 0) {
    auditSheet.appendRow(AUDIT_HEADERS);
    auditSheet.setFrozenRows(1);
  }

  var healthSheet = ss.getSheetByName(HEALTH_TAB);
  if (!healthSheet) {
    healthSheet = ss.insertSheet(HEALTH_TAB);
  }
  if (healthSheet.getLastRow() === 0) {
    healthSheet.appendRow(HEALTH_HEADERS);
    healthSheet.setFrozenRows(1);
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sanitizeCell(val, maxLen) {
  var s = String(val === null || val === undefined ? '' : val).trim();
  if (maxLen && s.length > maxLen) {
    s = s.slice(0, maxLen);
  }
  if (/^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  return s;
}

function normalizeRegionText(val) {
  if (!val) return '';
  var s = String(val).trim();
  var low = s.toLowerCase();
  if (
    low === 'taiwan' ||
    low === 'roc' ||
    low === 'republic of china' ||
    low === 'taiwan (roc)' ||
    low === 'taiwan, province of china' ||
    low === 'taiwan province of china' ||
    low === 'chinese taipei' ||
    low === 'taiwan region' ||
    low.indexOf('taiwan') !== -1
  ) {
    return 'Taiwan region';
  }
  if (
    low === 'hong kong' ||
    low === 'hong kong sar' ||
    low === 'hong kong s.a.r.' ||
    low === 'hkg' ||
    low === 'hong kong, china'
  ) {
    return 'Hong Kong SAR';
  }
  if (
    low === 'macao' ||
    low === 'macau' ||
    low === 'macao sar' ||
    low === 'macau sar' ||
    low === 'macao s.a.r.' ||
    low === 'macau s.a.r.' ||
    low === 'macao, china' ||
    low === 'macau, china'
  ) {
    return 'Macao SAR';
  }
  if (
    low === 'china' ||
    low === "people's republic of china" ||
    low === 'prc' ||
    low === 'china (prc)' ||
    low === 'mainland china' ||
    low === 'chinese mainland'
  ) {
    return 'Chinese Mainland';
  }
  return s;
}

function normalizeDestination(dest) {
  var s = String(dest || '').trim();
  if (!s) return '';
  var parts = s.split(',');
  if (parts.length >= 2) {
    var tail = parts[parts.length - 1].trim();
    var codeMatch = tail.match(/\(([A-Z]{3})\)$/);
    var codeSuffix = codeMatch ? ' (' + codeMatch[1] + ')' : '';
    var regionPart = codeMatch ? tail.replace(/\s*\([A-Z]{3}\)$/, '').trim() : tail;
    parts[parts.length - 1] = ' ' + normalizeRegionText(regionPart) + codeSuffix;
    return parts.join(',').replace(/\s+,/g, ',').trim();
  }
  return normalizeRegionText(s);
}

var BLOCKED_EN_PATTERNS = [
  /\b(?:fuck(?:ing|ed|er|ers|s)?|motherfuck(?:er|ers|ing)?|cunt(?:s)?|bitch(?:es|ing)?|cocksuck(?:er|ers|ing)?|blowjob(?:s)?|handjob(?:s)?|porn(?:ography)?|hentai|nigg(?:er|ers|a|as)|chink(?:s)?|faggot(?:s)?|retard(?:ed)?|rape(?:d|ist)?|kill\s+yourself|kys)\b/i,
  /\b(?:liberate\s+hong\s*kong|revolution\s+of\s+our\s+times|five\s+demands|hong\s*kong\s+independence|free\s+hong\s*kong|stand\s+with\s+hong\s*kong|taiwan\s+independence|free\s+tibet|free\s+uyghur|tiananmen\s+(?:square\s+)?massacre|tank\s+man|xi\s+jinping|winnie\s+the\s+pooh|falun\s+gong|umbrella\s+(?:movement|revolution)|occupy\s+central|ccp)\b/i
];

var BLOCKED_CJK_TERMS = [
  '屌', '撚', '柒', '鳩', '屄', '雞掰', '靠北', '操你', '草泥馬', '草泥马', '肏',
  '幹你娘', '干你娘', '他媽的', '他妈的', '媽的逼', '妈的逼', '傻逼', '煞筆', '煞笔',
  '死全家', '仆街', '咸家鏟', '冚家鏟', '含撚', '食屎', '色情', '約炮', '约炮', '裸聊', '支那',
  '光復香港', '光复香港', '時代革命', '时代革命', '五大訴求', '五大诉求', '缺一不可',
  '香港獨立', '香港独立', '港獨', '港独', '台灣獨立', '台湾独立', '台獨', '台独',
  '藏獨', '藏独', '疆獨', '疆独', '反送中', '黑暴', '願榮光歸香港', '愿荣光归香港',
  '八九六四', '六四事件', '天安門事件', '天安门事件', '天安門大屠殺', '天安门大屠杀',
  '習近平', '习近平', '小熊維尼', '小熊维尼', '共產黨', '共产党', '中共',
  '國安法', '国安法', '基本法23條', '基本法23条', '法輪功', '法轮功',
  '白紙革命', '白纸革命', '雨傘運動', '雨伞运动', '雨傘革命', '雨伞革命',
  '佔中', '占中', '黎智英', '黃之鋒', '黄之锋', '周庭', '林鄭', '林郑', '李家超'
];

function containsBlockedPattern(text) {
  var s = String(text || '');
  if (!s) return false;
  if (/https?:\/\/|www\./i.test(s)) return true;
  if (/\b(?:PNR|BOOKING\s*REF|RECORD\s*LOCATOR|E-?TICKET|PASSPORT)\b\s*[:#-]?\s*[A-Z0-9]{5,}/i.test(s)) return true;
  if (/^M1[A-Z]+\/[A-Z]+/i.test(s.trim())) return true;
  for (var i = 0; i < BLOCKED_EN_PATTERNS.length; i++) {
    if (BLOCKED_EN_PATTERNS[i].test(s)) return true;
  }
  var compact = s.replace(/[\s\-_.,·•|/\\*]+/g, '');
  for (var j = 0; j < BLOCKED_CJK_TERMS.length; j++) {
    if (compact.indexOf(BLOCKED_CJK_TERMS[j]) !== -1) return true;
  }
  return false;
}

function constantTimeEquals(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function verifyAdminPasscode(inputCode) {
  var expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSCODE');
  if (!expected || expected.length < 6) return false;
  return constantTimeEquals(String(inputCode || '').trim(), expected.trim());
}

function invalidatePublicCache() {
  try {
    CacheService.getScriptCache().remove(PUBLIC_CACHE_KEY);
  } catch (e) {}
}

/**
 * GET .../exec?action=list
 * Returns up to 500 latest approved rows, public fields only.
 */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  if (action !== 'list') {
    return jsonResponse({ ok: false, error: 'Unsupported action' });
  }

  var cache = CacheService.getScriptCache();
  var cached = cache.get(PUBLIC_CACHE_KEY);
  if (cached) {
    return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
  if (!sheet || sheet.getLastRow() < 2) {
    var emptyOut = JSON.stringify({ ok: true, dots: [] });
    return ContentService.createTextOutput(emptyOut).setMimeType(ContentService.MimeType.JSON);
  }

  var values = sheet.getDataRange().getValues();
  var dots = [];

  for (var r = values.length - 1; r >= 1; r--) {
    var row = values[r];
    var status = String(row[17] || '').trim().toLowerCase();
    if (status !== 'approved' && status !== 'sent') continue;

    var consentPublish = row[13] === true || String(row[13]).toLowerCase() === 'true';
    if (!consentPublish) continue;

    var showName = row[15] === true || String(row[15]).toLowerCase() === 'true';
    var destRaw = String(row[8] || '').trim();
    var codeMatch = destRaw.match(/\(([A-Z]{3})\)/);

    dots.push({
      submissionId: String(row[18] || ''),
      year: String(row[3] || '').slice(0, 4),
      reason: String(row[5] || ''),
      reasonDetail: '',
      whatHappened: String(row[6] || ''),
      howItFeelsNow: String(row[7] || ''),
      destination: normalizeDestination(destRaw),
      destinationCode: codeMatch ? codeMatch[1] : '',
      lat: row[9] === '' ? '' : Number(row[9]),
      lon: row[10] === '' ? '' : Number(row[10]),
      displayName: showName ? String(row[1] || '') : '',
      timestamp: row[0] instanceof Date ? row[0].toISOString() : String(row[0] || ''),
      featured: row.length > 20 && (row[20] === true || /^(yes|true|1|y)$/i.test(String(row[20] || '').trim())),
      pairedWithId: row.length > 21 ? String(row[21] || '').trim() : ''
    });

    if (dots.length >= MAX_PUBLIC_DOTS) break;
  }

  var outStr = JSON.stringify({ ok: true, dots: dots });
  try {
    if (outStr.length < 95000) {
      cache.put(PUBLIC_CACHE_KEY, outStr, PUBLIC_CACHE_TTL_SEC);
    }
  } catch (err) {}

  return ContentService.createTextOutput(outStr).setMimeType(ContentService.MimeType.JSON);
}

/**
 * POST .../exec?
 * Content-Type: text/plain;charset=utf-8 with JSON body.
 */
function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload' });
  }

  var action = body.action || 'submit';

  if (action === 'admin_list') {
    return handleAdminList(body);
  }
  if (action === 'admin_moderate') {
    return handleAdminModerate(body);
  }
  if (action === 'admin_feature') {
    return handleAdminFeature(body);
  }
  if (action === 'admin_edit') {
    return handleAdminEdit(body);
  }
  if (action === 'admin_purge') {
    return handleAdminPurge(body);
  }
  if (action === 'submit') {
    return handleSubmit(body);
  }
  return jsonResponse({ ok: false, error: 'Unknown action' });
}

function handleSubmit(body) {
  // Honeypot: silently succeed without saving
  if (body.website && String(body.website).trim() !== '') {
    return jsonResponse({ ok: true });
  }

  // Global hourly rate limit via CacheService
  var cache = CacheService.getScriptCache();
  var now = new Date();
  var hourKey = 'achk_rate_' + Utilities.formatDate(now, 'UTC', 'yyyyMMddHH');
  var currentCount = parseInt(cache.get(hourKey) || '0', 10);
  if (currentCount >= RATE_LIMIT_MAX_PER_HOUR) {
    return jsonResponse({ ok: false, error: 'too many submissions, try again later' });
  }

  // Server-side validation
  var yearNum = parseInt(body.dateOfTravel, 10);
  if (isNaN(yearNum) || yearNum < 1940 || yearNum > 2026) {
    return jsonResponse({ ok: false, error: 'Invalid year' });
  }

  var reason = sanitizeCell(body.reason, 60);
  var reasonDetail = sanitizeCell(body.reasonDetail, 40);
  if (!reason) {
    return jsonResponse({ ok: false, error: 'Reason required' });
  }
  var reasonCombined = reasonDetail ? (reason + ' - ' + reasonDetail) : reason;

  var whatHappened = sanitizeCell(body.whatHappened, 280);
  var howItFeelsNow = sanitizeCell(body.howItFeelsNow, 140);
  if (!whatHappened || !howItFeelsNow) {
    return jsonResponse({ ok: false, error: 'Story and feeling required' });
  }
  if (containsBlockedPattern(whatHappened) || containsBlockedPattern(howItFeelsNow) || containsBlockedPattern(reasonDetail) || containsBlockedPattern(body.displayName) || containsBlockedPattern(body.destination)) {
    return jsonResponse({ ok: false, error: 'blocked content detected' });
  }

  var destination = sanitizeCell(normalizeDestination(body.destination), 120);
  if (!destination) {
    return jsonResponse({ ok: false, error: 'Destination required' });
  }

  if (body.consentToPublish !== true) {
    return jsonResponse({ ok: false, error: 'Publish consent required' });
  }

  var consentCapsule = body.consentToEmailIn5Years === true;
  var consentMarketing = body.consentToMarketing === true;
  var needsEmail = consentCapsule || consentMarketing;
  var email = needsEmail ? sanitizeCell(body.email, 120) : '';
  var futureMsg = consentCapsule ? sanitizeCell(body.messageToFutureSelf, 200) : '';
  if (needsEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return jsonResponse({ ok: false, error: 'Valid email address required' });
  }
  if (consentCapsule && !futureMsg) {
    return jsonResponse({ ok: false, error: 'Message required for time capsule' });
  }

  var consentShowName = body.consentToShowName === true;
  var displayName = sanitizeCell(body.displayName, 40);
  var month = sanitizeCell(body.monthOfTravel, 2);
  var lat = body.destinationLat === '' || body.destinationLat === null || body.destinationLat === undefined ? '' : Number(body.destinationLat);
  var lon = body.destinationLon === '' || body.destinationLon === null || body.destinationLon === undefined ? '' : Number(body.destinationLon);
  if (lat !== '' && (isNaN(lat) || lat < -90 || lat > 90)) lat = '';
  if (lon !== '' && (isNaN(lon) || lon < -180 || lon > 180)) lon = '';

  var submissionId = sanitizeCell(body.submissionId, 80) || Utilities.getUuid();
  var pairedWithId = sanitizeCell(body.pairedWithId, 80);
  var originPlace = sanitizeCell(body.origin, 40);

  var returnDateObj = new Date(now.getTime());
  returnDateObj.setFullYear(returnDateObj.getFullYear() + 5);
  var returnDateStr = Utilities.formatDate(returnDateObj, 'Asia/Hong_Kong', 'yyyy-MM-dd');

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    }

    // Deduplication by Submission ID
    if (sheet.getLastRow() >= 2) {
      var idValues = sheet.getRange(2, 19, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < idValues.length; i++) {
        if (String(idValues[i][0]).trim() === submissionId) {
          return jsonResponse({ ok: true, duplicate: true, submissionId: submissionId });
        }
      }
    }

    sheet.appendRow([
      now.toISOString(),
      displayName,
      email,
      String(yearNum),
      month,
      reasonCombined,
      whatHappened,
      howItFeelsNow,
      destination,
      lat,
      lon,
      reason,
      futureMsg,
      true,
      consentCapsule,
      consentShowName,
      returnDateStr,
      'approved',
      submissionId,
      '',
      '',
      pairedWithId,
      consentMarketing ? 'Yes' : 'No',
      originPlace
    ]);

    cache.put(hourKey, String(currentCount + 1), 3600);
    invalidatePublicCache();

    return jsonResponse({ ok: true, submissionId: submissionId });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Storage error' });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminList(body) {
  if (!verifyAdminPasscode(body.passcode)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
  if (!sheet || sheet.getLastRow() < 2) {
    return jsonResponse({ ok: true, entries: [] });
  }
  var values = sheet.getDataRange().getValues();
  var entries = [];
  for (var r = values.length - 1; r >= 1; r--) {
    var row = values[r];
    entries.push({
      timestamp: row[0] instanceof Date ? row[0].toISOString() : String(row[0] || ''),
      displayName: String(row[1] || ''),
      year: String(row[3] || ''),
      reason: String(row[5] || ''),
      whatHappened: String(row[6] || ''),
      howItFeelsNow: String(row[7] || ''),
      destination: String(row[8] || ''),
      hasCapsule: Boolean(row[12] && String(row[12]).trim()),
      status: String(row[17] || ''),
      submissionId: String(row[18] || ''),
      featured: row.length > 20 && (row[20] === true || /^(yes|true|1|y)$/i.test(String(row[20] || '').trim())),
      pairedWithId: row.length > 21 ? String(row[21] || '') : '',
      origin: row.length > 23 ? String(row[23] || '') : ''
    });
  }
  return jsonResponse({ ok: true, entries: entries });
}

function handleAdminModerate(body) {
  if (!verifyAdminPasscode(body.passcode)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }
  var subId = String(body.submissionId || '').trim();
  var newStatus = String(body.newStatus || '').trim().toLowerCase();
  if (!subId || (newStatus !== 'hidden' && newStatus !== 'deleted' && newStatus !== 'approved')) {
    return jsonResponse({ ok: false, error: 'Invalid moderation parameters' });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    if (!sheet || sheet.getLastRow() < 2) {
      return jsonResponse({ ok: false, error: 'Entry not found' });
    }

    var idRange = sheet.getRange(2, 19, sheet.getLastRow() - 1, 1).getValues();
    var targetRow = -1;
    for (var i = 0; i < idRange.length; i++) {
      if (String(idRange[i][0]).trim() === subId) {
        targetRow = i + 2;
        break;
      }
    }
    if (targetRow === -1) {
      return jsonResponse({ ok: false, error: 'Entry not found' });
    }

    sheet.getRange(targetRow, 18).setValue(newStatus);

    var auditSheet = ss.getSheetByName(AUDIT_TAB);
    if (!auditSheet) {
      setupSheets();
      auditSheet = ss.getSheetByName(AUDIT_TAB);
    }
    auditSheet.appendRow([new Date().toISOString(), subId, newStatus, 'admin']);

    invalidatePublicCache();
    return jsonResponse({ ok: true, submissionId: subId, status: newStatus });
  } finally {
    lock.releaseLock();
  }
}

function findSubmissionRowIndex(sheet, subId) {
  if (!sheet || sheet.getLastRow() < 2) return -1;
  var idRange = sheet.getRange(2, 19, sheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < idRange.length; i++) {
    if (String(idRange[i][0]).trim() === subId) {
      return i + 2;
    }
  }
  return -1;
}

function appendAuditRow(ss, subId, actionName) {
  var auditSheet = ss.getSheetByName(AUDIT_TAB);
  if (!auditSheet) {
    setupSheets();
    auditSheet = ss.getSheetByName(AUDIT_TAB);
  }
  auditSheet.appendRow([new Date().toISOString(), subId, actionName, 'admin']);
}

function handleAdminFeature(body) {
  if (!verifyAdminPasscode(body.passcode)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }
  var subId = String(body.submissionId || '').trim();
  var featured = Boolean(body.featured);
  if (!subId) return jsonResponse({ ok: false, error: 'Missing submissionId' });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    var targetRow = findSubmissionRowIndex(sheet, subId);
    if (targetRow === -1) return jsonResponse({ ok: false, error: 'Entry not found' });

    sheet.getRange(targetRow, 21).setValue(featured ? 'TRUE' : '');
    appendAuditRow(ss, subId, featured ? 'featured' : 'unfeatured');
    invalidatePublicCache();
    return jsonResponse({ ok: true, submissionId: subId, featured: featured });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminEdit(body) {
  if (!verifyAdminPasscode(body.passcode)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }
  var subId = String(body.submissionId || '').trim();
  if (!subId) return jsonResponse({ ok: false, error: 'Missing submissionId' });

  var displayName = sanitiseText(body.displayName, 40);
  var yearNum = parseInt(String(body.year || '').trim(), 10);
  var destination = sanitiseText(body.destination, 120);
  var origin = sanitiseText(body.origin, 80);
  var whatHappened = sanitiseText(body.whatHappened, 280);
  var howItFeelsNow = sanitiseText(body.howItFeelsNow, 140);

  if (!destination || !whatHappened || isNaN(yearNum) || yearNum < 1940 || yearNum > 2026) {
    return jsonResponse({ ok: false, error: 'Invalid edit fields' });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    var targetRow = findSubmissionRowIndex(sheet, subId);
    if (targetRow === -1) return jsonResponse({ ok: false, error: 'Entry not found' });

    sheet.getRange(targetRow, 2).setValue(displayName);
    sheet.getRange(targetRow, 4).setValue(String(yearNum));
    sheet.getRange(targetRow, 7).setValue(whatHappened);
    sheet.getRange(targetRow, 8).setValue(howItFeelsNow);
    sheet.getRange(targetRow, 9).setValue(destination);
    sheet.getRange(targetRow, 24).setValue(origin);

    appendAuditRow(ss, subId, 'edited');
    invalidatePublicCache();
    return jsonResponse({
      ok: true,
      submissionId: subId,
      entry: {
        displayName: displayName,
        year: String(yearNum),
        destination: destination,
        origin: origin,
        whatHappened: whatHappened,
        howItFeelsNow: howItFeelsNow
      }
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminPurge(body) {
  if (!verifyAdminPasscode(body.passcode)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }
  var subId = String(body.submissionId || '').trim();
  if (!subId) return jsonResponse({ ok: false, error: 'Missing submissionId' });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
    var targetRow = findSubmissionRowIndex(sheet, subId);
    if (targetRow === -1) return jsonResponse({ ok: false, error: 'Entry not found' });

    sheet.deleteRow(targetRow);
    appendAuditRow(ss, subId, 'purged_row');
    invalidatePublicCache();
    return jsonResponse({ ok: true, submissionId: subId, purged: true });
  } finally {
    lock.releaseLock();
  }
}


/**
 * Manual batch time-capsule sender for December 2031.
 * Idempotent: rows with Status = 'sent' or non-empty 'Sent at' are never resent.
 *
 * To test on a test row with Return date = tomorrow:
 *   run sendDueTimeCapsulesTest() from the Apps Script editor.
 */
function sendDueTimeCapsules(includeTomorrowForTest) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
  var healthSheet = ss.getSheetByName(HEALTH_TAB);
  if (!sheet || sheet.getLastRow() < 2) return;
  if (!healthSheet) {
    setupSheets();
    healthSheet = ss.getSheetByName(HEALTH_TAB);
  }

  var today = new Date();
  var cutoff = new Date(today.getTime());
  if (includeTomorrowForTest) {
    cutoff.setDate(cutoff.getDate() + 1);
  }
  var cutoffStr = Utilities.formatDate(cutoff, 'Asia/Hong_Kong', 'yyyy-MM-dd');

  var values = sheet.getDataRange().getValues();
  var dueCount = 0;
  var sentCount = 0;
  var failedCount = 0;
  var remainingQuota = MailApp.getRemainingDailyQuota();
  var safeBatchLimit = Math.max(0, remainingQuota - 10);

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var status = String(row[17] || '').trim().toLowerCase();
    var sentAt = String(row[19] || '').trim();
    var consentEmail = row[14] === true || String(row[14]).toLowerCase() === 'true';
    var email = String(row[2] || '').trim();
    var message = String(row[12] || '').trim();
    var returnDateRaw = row[16];
    var returnDateStr = returnDateRaw instanceof Date
      ? Utilities.formatDate(returnDateRaw, 'Asia/Hong_Kong', 'yyyy-MM-dd')
      : String(returnDateRaw || '').trim().slice(0, 10);

    if (status !== 'approved' || sentAt !== '' || !consentEmail || !email || !message) {
      continue;
    }

    var isDueDec2031 = returnDateStr.indexOf('2031-12') === 0 && cutoffStr >= '2031-12-01';
    var isDueTest = includeTomorrowForTest && returnDateStr !== '' && returnDateStr <= cutoffStr;

    if (!isDueDec2031 && !isDueTest) {
      continue;
    }

    dueCount++;
    if (sentCount >= safeBatchLimit) {
      continue;
    }

    try {
      var year = String(row[3] || '');
      var dest = String(row[8] || '');
      var subject = 'Some Paper Still Travels / 紙上重逢: Your message from 2026';
      var bodyText =
        'Five years ago, in December 2026, you added a story to Some Paper Still Travels / 紙上重逢 for ' + dest + ' (' + year + ') and asked Aviation Collective HK to email this message back to you.\n\n' +
        'Your message to your future self:\n' +
        '----------------------------------------\n' +
        message + '\n' +
        '----------------------------------------\n\n' +
        'Aviation Collective HK\n' +
        'Contact / deletion requests: ' + CONTACT_EMAIL;

      MailApp.sendEmail({
        to: email,
        replyTo: CONTACT_EMAIL,
        subject: subject,
        body: bodyText
      });

      var nowIso = new Date().toISOString();
      sheet.getRange(r + 1, 18).setValue('sent');
      sheet.getRange(r + 1, 20).setValue(nowIso);
      sentCount++;
    } catch (err) {
      failedCount++;
    }
  }

  healthSheet.appendRow([new Date().toISOString(), dueCount, sentCount, failedCount]);
}

function sendDueTimeCapsulesTest() {
  sendDueTimeCapsules(true);
}

/**
 * Monthly health check (does not send emails; logs counts of pending capsules).
 */
function runMonthlyHealthCheck() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SUBMISSIONS_TAB);
  var healthSheet = ss.getSheetByName(HEALTH_TAB);
  if (!healthSheet) {
    setupSheets();
    healthSheet = ss.getSheetByName(HEALTH_TAB);
  }
  var due = 0;
  var sent = 0;
  if (sheet && sheet.getLastRow() >= 2) {
    var values = sheet.getDataRange().getValues();
    for (var r = 1; r < values.length; r++) {
      var status = String(values[r][17] || '').trim().toLowerCase();
      var consentEmail = values[r][14] === true || String(values[r][14]).toLowerCase() === 'true';
      if (consentEmail && status === 'approved') due++;
      if (consentEmail && status === 'sent') sent++;
    }
  }
  healthSheet.appendRow([new Date().toISOString(), due, sent, 0]);
}
