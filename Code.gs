/**
 * chi-tieu-pwa — Google Apps Script Backend (Code.gs)
 *
 * Huong dan cai dat nhanh:
 * 1. Tao Google Sheet moi -> Tien ich mo rong -> Apps Script -> dan toan bo file nay vao Code.gs.
 * 2. Vao Project Settings (Cai dat du an) -> Script Properties (Thuoc tinh tap lenh):
 *    Them thuoc tinh: APP_PIN = <ma PIN bi mat cua ban>
 * 3. Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy URL ket thuc bang /exec va nhap vao man hinh cai dat tren ung dung PWA.
 */

var SHEET_SCHEMAS = {
  Transactions: [
    'id',
    'date',
    'type',
    'amount',
    'owner',
    'toOwner',
    'categoryId',
    'methodId',
    'channel',
    'installments',
    'monthlyRate',
    'firstBillMonth',
    'lastBillMonth',
    'monthlyPayment',
    'note',
    'billMonthRef',
    'createdAt'
  ],
  Categories: ['id', 'name', 'type', 'active', 'color'],
  Channels: [
    'id',
    'name',
    'kind',
    'owner',
    'creditLimit',
    'cutoffDay',
    'dueMonthOffset',
    'defaultRate1m',
    'defaultRateMulti'
  ],
  PaymentMethods: ['id', 'label', 'channelId', 'installments', 'rateMode', 'customRate'],
  Members: ['id', 'name', 'initBalance', 'active', 'color'],
  Jars: ['id', 'name', 'targetAmount', 'currentAmount', 'monthlyPlan', 'targetDate', 'owner', 'color', 'note', 'createdAt'],
  Loans: ['id', 'name', 'direction', 'counterparty', 'principal', 'termMonths', 'monthlyRate', 'startMonth', 'dueDay', 'paidCount', 'owner', 'note', 'createdAt'],
  FixedCosts: ['id', 'name', 'amount', 'dueDay', 'categoryId', 'owner', 'active', 'note'],
  Config: ['key', 'value']
};

var TEXT_COLUMNS = {
  Transactions: {
    id: true,
    date: true,
    type: true,
    owner: true,
    toOwner: true,
    categoryId: true,
    methodId: true,
    channel: true,
    firstBillMonth: true,
    lastBillMonth: true,
    note: true,
    billMonthRef: true,
    createdAt: true
  },
  Categories: { id: true, name: true, type: true, color: true },
  Channels: { id: true, name: true, kind: true, owner: true },
  PaymentMethods: { id: true, label: true, channelId: true, rateMode: true },
  Members: { id: true, name: true, color: true },
  Jars: { id: true, name: true, targetDate: true, owner: true, color: true, note: true, createdAt: true },
  Loans: { id: true, name: true, direction: true, counterparty: true, startMonth: true, owner: true, note: true, createdAt: true },
  FixedCosts: { id: true, name: true, categoryId: true, owner: true, note: true },
  Config: { key: true, value: true }
};

var ALLOWED_TX_TYPES = {
  income: true,
  expense: true,
  transfer: true,
  bill_pay: true
};

var ALLOWED_CHANNEL_KINDS = {
  cash: true,
  spaylater: true,
  credit_card: true
};

var ALLOWED_RATE_MODES = {
  default: true,
  zero: true,
  custom: true
};

var ALLOWED_CATEGORY_TYPES = {
  income: true,
  expense: true
};

function doGet() {
  return jsonResponse_(true, {
    service: 'chi-tieu-pwa',
    status: 'ready',
    version: '2.2.0'
  }, null);
}

/**
 * Custom menu right inside Google Sheets so new users can set APP_PIN
 * in 1 click without digging into Project Settings -> Script Properties.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Chi tiêu Pupi')
      .addItem('1. Đặt / Đổi mã PIN bảo mật', 'menuSetPin')
      .addItem('2. Khởi tạo sẵn 6 tab dữ liệu', 'menuInitSheets')
      .addSeparator()
      .addItem('3. Hướng dẫn lấy link /exec', 'menuShowDeployGuide')
      .addToUi();
  } catch (e) {
    // Ignore when triggered outside UI context
  }
}

function menuSetPin() {
  var ui = SpreadsheetApp.getUi();
  var res = ui.prompt(
    'Đặt mã PIN cho Chi tiêu Pupi',
    'Nhập mã PIN bí mật (từ 4 ký tự/số trở lên, không dấu cách):',
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() !== ui.Button.OK) return;

  var pin = String(res.getResponseText() || '').trim();
  if (pin.length < 4 || pin.length > 32) {
    ui.alert('Mã PIN không hợp lệ', 'Mã PIN phải có từ 4 đến 32 ký tự.', ui.ButtonSet.OK);
    return;
  }

  PropertiesService.getScriptProperties().setProperty('APP_PIN', pin);
  ensureSheets_();
  ui.alert(
    'Đã lưu mã PIN thành công!',
    'Bước cuối cùng (15 giây):\n' +
      '1. Chọn Tiện ích mở rộng (Extensions) → Apps Script\n' +
      '2. Bấm Triển khai (Deploy) → Tùy chọn triển khai mới → Chọn loại ⚙️: Ứng dụng web\n' +
      '3. Thực thi dưới dạng: Tôi | Người có quyền truy cập: Bất kỳ ai → Triển khai\n' +
      '4. Copy URL đuôi /exec dán vào app Chi tiêu Pupi cùng mã PIN vừa đặt!',
    ui.ButtonSet.OK
  );
}

function menuInitSheets() {
  ensureSheets_();
  SpreadsheetApp.getUi().alert('Đã kiểm tra và khởi tạo đầy đủ 6 tab cho Chi tiêu Pupi!');
}

function menuShowDeployGuide() {
  SpreadsheetApp.getUi().alert(
    'Hướng dẫn lấy link /exec (15 giây)',
    '1. Nếu chưa đặt PIN, bấm menu "Chi tiêu Pupi → 1. Đặt / Đổi mã PIN bảo mật".\n' +
      '2. Chọn Tiện ích mở rộng (Extensions) → Apps Script.\n' +
      '3. Bấm Triển khai (Deploy) → Tùy chọn triển khai mới → biểu tượng ⚙️ → Ứng dụng web.\n' +
      '4. Đặt Thực thi: Tôi, Người có quyền truy cập: Bất kỳ ai → Triển khai.\n' +
      '5. Copy URL đuôi /exec và nhập cùng mã PIN vào app Chi tiêu Pupi.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_(false, null, 'Thieu noi dung yeu cau.');
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_(false, null, 'Du lieu JSON khong hop le.');
    }

    var action = body && body.action ? String(body.action) : '';
    var payload = body && body.payload ? body.payload : {};
    var expectedPin = PropertiesService.getScriptProperties().getProperty('APP_PIN');

    if (!expectedPin || !String(expectedPin).trim()) {
      // Allow secure ONE-TIME first-run PIN setup right from the PWA front page
      // ONLY when APP_PIN has never been configured yet.
      if (action === 'setupPin') {
        var initPin = String((payload && payload.pin) || (body && body.pin) || '').trim();
        if (initPin.length < 4 || initPin.length > 32) {
          return jsonResponse_(false, null, 'Ma PIN khoi tao phai tu 4 den 32 ky tu.');
        }
        return withLock_(function () {
          var recheck = PropertiesService.getScriptProperties().getProperty('APP_PIN');
          if (recheck && String(recheck).trim()) {
            return jsonResponse_(false, null, 'So nay da co ma PIN tu truoc.');
          }
          PropertiesService.getScriptProperties().setProperty('APP_PIN', initPin);
          ensureSheets_();
          return handleBootstrap_();
        });
      }
      return jsonResponse_(
        false,
        { code: 'PIN_NOT_SET' },
        'PIN_NOT_SET: So moi chua dat ma PIN. Hay nhap ma PIN ban muon dat ngay tai trang dau app.'
      );
    }

    // Brute-force protection: lock for 15 minutes after 5 consecutive wrong PIN attempts
    var cache = CacheService.getScriptCache();
    var lockUntilStr = cache.get('PIN_LOCK_UNTIL');
    if (lockUntilStr && Number(lockUntilStr) > Date.now()) {
      var remainMin = Math.max(1, Math.ceil((Number(lockUntilStr) - Date.now()) / 60000));
      return jsonResponse_(
        false,
        null,
        'Nhap sai ma PIN qua nhieu lan. Vui long thu lai sau ' + remainMin + ' phut.'
      );
    }

    var providedPin = body && body.pin != null ? String(body.pin).trim() : '';
    if (!constantTimeEquals_(providedPin, String(expectedPin).trim())) {
      var failCount = (Number(cache.get('PIN_FAIL_COUNT')) || 0) + 1;
      if (failCount >= 5) {
        var lockUntil = Date.now() + 15 * 60 * 1000;
        cache.put('PIN_LOCK_UNTIL', String(lockUntil), 900);
        cache.remove('PIN_FAIL_COUNT');
        return jsonResponse_(
          false,
          null,
          'Nhap sai ma PIN 5 lan lien tiep. Tam khoa trong 15 phut de bao mat.'
        );
      }
      cache.put('PIN_FAIL_COUNT', String(failCount), 900);
      return jsonResponse_(false, null, 'Ma PIN khong dung (' + failCount + '/5).');
    }

    // Valid PIN: clear any previous failure counter
    cache.remove('PIN_FAIL_COUNT');
    cache.remove('PIN_LOCK_UNTIL');

    switch (action) {
      case 'bootstrap':
        return handleBootstrap_();
      case 'changePin':
        return withLock_(function () {
          return handleChangePin_(payload);
        });
      case 'addTransaction':
        return withLock_(function () {
          return handleAddTransaction_(payload);
        });
      case 'updateTransaction':
        return withLock_(function () {
          return handleUpdateTransaction_(payload);
        });
      case 'deleteTransaction':
        return withLock_(function () {
          return handleDeleteTransaction_(payload);
        });
      case 'saveCategory':
        return withLock_(function () {
          return handleSaveCategory_(payload);
        });
      case 'deleteCategory':
        return withLock_(function () {
          return handleDeleteCategory_(payload);
        });
      case 'saveChannel':
        return withLock_(function () {
          return handleSaveChannel_(payload);
        });
      case 'deleteChannel':
        return withLock_(function () {
          return handleDeleteChannel_(payload);
        });
      case 'savePaymentMethod':
        return withLock_(function () {
          return handleSavePaymentMethod_(payload);
        });
      case 'deletePaymentMethod':
        return withLock_(function () {
          return handleDeletePaymentMethod_(payload);
        });
      case 'saveMember':
        return withLock_(function () {
          return handleSaveMember_(payload);
        });
      case 'deleteMember':
        return withLock_(function () {
          return handleDeleteMember_(payload);
        });
      case 'saveConfig':
        return withLock_(function () {
          return handleSaveConfig_(payload);
        });
      case 'saveJar':
        return withLock_(function () {
          return handleSaveJar_(payload);
        });
      case 'deleteJar':
        return withLock_(function () {
          return handleDeleteJar_(payload);
        });
      case 'saveLoan':
        return withLock_(function () {
          return handleSaveLoan_(payload);
        });
      case 'deleteLoan':
        return withLock_(function () {
          return handleDeleteLoan_(payload);
        });
      case 'saveFixedCost':
        return withLock_(function () {
          return handleSaveFixedCost_(payload);
        });
      case 'deleteFixedCost':
        return withLock_(function () {
          return handleDeleteFixedCost_(payload);
        });
      default:
        return jsonResponse_(false, null, 'Action khong duoc ho tro: ' + action);
    }
  } catch (err) {
    return jsonResponse_(false, null, err && err.message ? err.message : String(err));
  }
}

function jsonResponse_(ok, data, error) {
  var output = ContentService.createTextOutput(
    JSON.stringify({
      ok: Boolean(ok),
      data: data === undefined ? null : data,
      error: error || null
    })
  );
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function constantTimeEquals_(a, b) {
  var strA = String(a || '');
  var strB = String(b || '');
  var len = Math.max(strA.length, strB.length);
  var diff = strA.length ^ strB.length;
  for (var i = 0; i < len; i++) {
    var codeA = i < strA.length ? strA.charCodeAt(i) : 0;
    var codeB = i < strB.length ? strB.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function getSpreadsheet_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  // Standalone Apps Script (e.g., created directly at script.google.com on phone or desktop):
  // Automatically create and bind a private Google Sheet on the user's Google Drive!
  var props = PropertiesService.getScriptProperties();
  var savedId = props.getProperty('SPREADSHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // Recreate cleanly if deleted/trashed
    }
  }
  var ss = SpreadsheetApp.create('Chi tiêu Pupi — Data cá nhân');
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function needsSchemaInit_(ss) {
  var names = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < names.length; i++) {
    var sheet = ss.getSheetByName(names[i]);
    if (!sheet || sheet.getLastRow() === 0) {
      return true;
    }
  }
  return false;
}

function ensureSheets_() {
  var ss = getSpreadsheet_();
  var nowStr = formatNowIso_();

  ensureSheetWithHeaders_(ss, 'Transactions', SHEET_SCHEMAS.Transactions, []);
  ensureSheetWithHeaders_(ss, 'Categories', SHEET_SCHEMAS.Categories, []);

  ensureSheetWithHeaders_(ss, 'Channels', SHEET_SCHEMAS.Channels, [
    ['ch_cash', 'Tiền mặt / CK', 'cash', 'shared', 0, 0, 0, 0, 0],
    ['ch_spay', 'SPayLater', 'spaylater', 'shared', 10000000, 24, 1, 0, 0.0295],
    ['ch_card', 'Thẻ tín dụng', 'credit_card', 'shared', 30000000, 20, 1, 0, 0]
  ]);

  ensureSheetWithHeaders_(ss, 'PaymentMethods', SHEET_SCHEMAS.PaymentMethods, [
    ['pm_cash', 'TM / CK', 'ch_cash', 1, 'zero', 0],
    ['pm_spay_1m', 'SPay 1T', 'ch_spay', 1, 'default', 0],
    ['pm_card_1m', 'Thẻ 1T', 'ch_card', 1, 'default', 0]
  ]);

  ensureSheetWithHeaders_(ss, 'Members', SHEET_SCHEMAS.Members, []);
  ensureSheetWithHeaders_(ss, 'Jars', SHEET_SCHEMAS.Jars, []);
  ensureSheetWithHeaders_(ss, 'Loans', SHEET_SCHEMAS.Loans, []);
  ensureSheetWithHeaders_(ss, 'FixedCosts', SHEET_SCHEMAS.FixedCosts, []);

  ensureSheetWithHeaders_(ss, 'Config', SHEET_SCHEMAS.Config, [
    ['initBalanceHusband', '0'],
    ['initBalanceWife', '0'],
    ['displayCurrency', 'VND'],
    ['fixedMonthlyIncome', '0'],
    ['fixedMonthlyExpense', '0'],
    ['budgetWarnPct', '80'],
    ['updatedAt', nowStr]
  ]);

  return ss;
}

function ensureSheetWithHeaders_(ss, sheetName, headers, seedRows) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    if (seedRows && seedRows.length > 0) {
      writeRowsSafe_(sheet, sheetName, 2, headers, seedRows);
    }
  } else {
    // Ensure header columns match schema if sheet exists with missing trailing headers
    var existingCols = sheet.getLastColumn();
    if (existingCols < headers.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }

  return sheet;
}

function writeRowsSafe_(sheet, sheetName, startRow, headers, rows) {
  if (!rows || rows.length === 0) return;
  var range = sheet.getRange(startRow, 1, rows.length, headers.length);
  var textCols = TEXT_COLUMNS[sheetName] || {};
  for (var c = 0; c < headers.length; c++) {
    if (textCols[headers[c]]) {
      sheet.getRange(startRow, c + 1, rows.length, 1).setNumberFormat('@');
    }
  }
  range.setValues(rows);
}

function readSheetObjects_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
  var numRows = sheet.getLastRow() - 1;
  var values = sheet.getRange(2, 1, numRows, headers.length).getValues();
  var result = [];

  for (var r = 0; r < values.length; r++) {
    var row = values[r];
    if (isEmptyRow_(row)) continue;

    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c];
      obj[key] = normalizeReadValue_(sheetName, key, row[c], tz);
    }
    result.push(obj);
  }

  return result;
}

function isEmptyRow_(row) {
  for (var i = 0; i < row.length; i++) {
    if (row[i] !== '' && row[i] !== null && row[i] !== undefined) {
      return false;
    }
  }
  return true;
}

function normalizeReadValue_(sheetName, key, val, tz) {
  if (val instanceof Date) {
    if (key === 'firstBillMonth' || key === 'lastBillMonth' || key === 'billMonthRef') {
      return Utilities.formatDate(val, tz, 'yyyy-MM');
    }
    if (key === 'createdAt') {
      return Utilities.formatDate(val, tz, "yyyy-MM-dd'T'HH:mm:ss");
    }
    return Utilities.formatDate(val, tz, 'yyyy-MM-dd');
  }

  if (sheetName === 'Transactions') {
    if (key === 'amount' || key === 'installments' || key === 'monthlyPayment') {
      return Number(val) || 0;
    }
    if (key === 'monthlyRate') {
      return Number(val) || 0;
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'Categories') {
    if (key === 'active') {
      if (typeof val === 'boolean') return val;
      return String(val).toLowerCase() !== 'false' && String(val) !== '0';
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'Channels') {
    if (
      key === 'creditLimit' ||
      key === 'cutoffDay' ||
      key === 'dueMonthOffset' ||
      key === 'defaultRate1m' ||
      key === 'defaultRateMulti'
    ) {
      return Number(val) || 0;
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'PaymentMethods') {
    if (key === 'installments' || key === 'customRate') {
      return Number(val) || 0;
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'Members') {
    if (key === 'initBalance') {
      return Math.round(Number(val) || 0);
    }
    if (key === 'active') {
      if (typeof val === 'boolean') return val;
      return String(val).toLowerCase() !== 'false' && String(val) !== '0';
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'Jars') {
    if (key === 'targetAmount' || key === 'currentAmount' || key === 'monthlyPlan') {
      return Math.round(Number(val) || 0);
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'Loans') {
    if (key === 'principal' || key === 'termMonths' || key === 'dueDay' || key === 'paidCount') {
      return Math.round(Number(val) || 0);
    }
    if (key === 'monthlyRate') {
      return Number(val) || 0;
    }
    return val == null ? '' : String(val);
  }

  if (sheetName === 'FixedCosts') {
    if (key === 'amount' || key === 'dueDay') {
      return Math.round(Number(val) || 0);
    }
    if (key === 'active') {
      if (typeof val === 'boolean') return val;
      return String(val).toLowerCase() !== 'false' && String(val) !== '0';
    }
    return val == null ? '' : String(val);
  }

  return val == null ? '' : String(val);
}

function readConfigMap_(ss) {
  var rows = readSheetObjects_(ss, 'Config');
  var cfg = {
    initBalanceHusband: 0,
    initBalanceWife: 0,
    displayCurrency: 'VND',
    fixedMonthlyIncome: 0,
    fixedMonthlyExpense: 0,
    budgetWarnPct: 80,
    members: [],
    updatedAt: ''
  };
  for (var i = 0; i < rows.length; i++) {
    var k = rows[i].key;
    var v = rows[i].value;
    if (
      k === 'initBalanceHusband' ||
      k === 'initBalanceWife' ||
      k === 'fixedMonthlyIncome' ||
      k === 'fixedMonthlyExpense'
    ) {
      cfg[k] = Math.round(Number(v) || 0);
    } else if (k === 'budgetWarnPct') {
      var pct = Math.round(Number(v) || 80);
      cfg.budgetWarnPct = Math.min(100, Math.max(10, pct));
    } else if (k === 'displayCurrency') {
      cfg[k] = String(v || 'VND');
    } else if (k === 'members') {
      try {
        var parsed = JSON.parse(String(v || '[]'));
        if (Array.isArray(parsed)) {
          cfg.members = sanitizeMembers_(parsed);
        }
      } catch (e) {
        cfg.members = [];
      }
    } else if (k === 'updatedAt') {
      cfg[k] = String(v || '');
    }
  }
  return cfg;
}

function sanitizeMembers_(list) {
  var out = [];
  var seen = {};
  for (var i = 0; i < list.length; i++) {
    var item = list[i] || {};
    var name = String(item.name || '').trim().slice(0, 60);
    if (!name) continue;
    var id = String(item.id || '').trim().slice(0, 60);
    if (!id) id = generateId_('mem');
    if (seen[id]) continue;
    seen[id] = true;
    out.push({
      id: id,
      name: name,
      initBalance: Math.round(Number(item.initBalance) || 0)
    });
  }
  return out;
}

function handleChangePin_(payload) {
  var newPin = String((payload && payload.newPin) || '').trim();
  if (newPin.length < 4 || newPin.length > 32) {
    throw new Error('Ma PIN moi phai tu 4 den 32 ky tu.');
  }
  PropertiesService.getScriptProperties().setProperty('APP_PIN', newPin);
  return jsonResponse_(true, { changed: true }, null);
}

function handleBootstrap_() {
  var ss = getSpreadsheet_();
  if (needsSchemaInit_(ss)) {
    return withLock_(function () {
      var lockedSs = ensureSheets_();
      return buildBootstrapResponse_(lockedSs);
    });
  }
  return buildBootstrapResponse_(ss);
}

function buildBootstrapResponse_(ss) {
  return jsonResponse_(
    true,
    {
      transactions: readSheetObjects_(ss, 'Transactions'),
      categories: readSheetObjects_(ss, 'Categories'),
      channels: readSheetObjects_(ss, 'Channels'),
      paymentMethods: readSheetObjects_(ss, 'PaymentMethods'),
      members: readSheetObjects_(ss, 'Members'),
      jars: readSheetObjects_(ss, 'Jars'),
      loans: readSheetObjects_(ss, 'Loans'),
      fixedCosts: readSheetObjects_(ss, 'FixedCosts'),
      config: readConfigMap_(ss),
      serverTime: formatNowIso_()
    },
    null
  );
}

function validateYMD_(str, fieldName) {
  var s = String(str || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    throw new Error(fieldName + ' phai co dinh dang YYYY-MM-DD.');
  }
  return s;
}

function validateYMOptional_(str, fieldName) {
  var s = String(str || '').trim();
  if (!s) return '';
  if (!/^\d{4}-\d{2}$/.test(s)) {
    throw new Error(fieldName + ' phai co dinh dang YYYY-MM.');
  }
  return s;
}

function addMonthsYM_(ymStr, offset) {
  var parts = ymStr.split('-');
  var y = Number(parts[0]);
  var m = Number(parts[1]) - 1;
  var total = y * 12 + m + Number(offset || 0);
  var ny = Math.floor(total / 12);
  var nm = (total % 12 + 12) % 12 + 1;
  return ny + '-' + (nm < 10 ? '0' + nm : String(nm));
}

function calcBillingSchedule_(dateStr, amount, installments, monthlyRate, channelObj) {
  if (!channelObj || channelObj.kind === 'cash') {
    return {
      installments: 1,
      monthlyRate: 0,
      firstBillMonth: '',
      lastBillMonth: '',
      monthlyPayment: 0
    };
  }

  var parts = dateStr.split('-');
  var y = Number(parts[0]);
  var m = Number(parts[1]);
  var d = Number(parts[2]);
  var baseYM = y + '-' + (m < 10 ? '0' + m : String(m));

  var cutoff = Number(channelObj.cutoffDay) || 1;
  var offset = Number(channelObj.dueMonthOffset) || 0;
  var firstBillMonth = addMonthsYM_(baseYM, d <= cutoff ? offset : offset + 1);

  var inst = Math.max(1, Math.round(Number(installments) || 1));
  var rate = Math.max(0, Number(monthlyRate) || 0);
  var lastBillMonth = addMonthsYM_(firstBillMonth, inst - 1);
  var monthlyPayment = Math.round(amount / inst + amount * rate);

  return {
    installments: inst,
    monthlyRate: rate,
    firstBillMonth: firstBillMonth,
    lastBillMonth: lastBillMonth,
    monthlyPayment: monthlyPayment
  };
}

function buildTransactionRecord_(ss, payload, existingRecord) {
  var type = String(payload.type || '').trim();
  if (!ALLOWED_TX_TYPES[type]) {
    throw new Error('Loai giao dich khong hop le.');
  }

  var date = validateYMD_(payload.date, 'Ngay');
  var amount = Math.round(Number(payload.amount));
  if (!isFinite(amount) || amount <= 0) {
    throw new Error('So tien phai lon hon 0.');
  }

  var owner = String(payload.owner || '').trim().slice(0, 60);
  if (!owner) {
    throw new Error('Vui long chon nguoi thuc hien.');
  }

  var toOwner = '';
  if (type === 'transfer') {
    toOwner = String(payload.toOwner || '').trim().slice(0, 60);
    if (!toOwner || toOwner === owner) {
      throw new Error('Nguoi nhan chuyen tien khong hop le.');
    }
  }

  var channels = readSheetObjects_(ss, 'Channels');
  var channelMap = {};
  var defaultCashChannel = null;
  for (var i = 0; i < channels.length; i++) {
    channelMap[channels[i].id] = channels[i];
    if (!defaultCashChannel && channels[i].kind === 'cash') {
      defaultCashChannel = channels[i];
    }
  }

  var channelId = String(payload.channel || '').trim();
  if ((type === 'income' || type === 'transfer') && !channelId && defaultCashChannel) {
    channelId = defaultCashChannel.id;
  }

  var channelObj = channelMap[channelId] || null;
  if (type === 'expense' && !channelObj) {
    throw new Error('Kenh thanh toan khong ton tai.');
  }
  if (type === 'bill_pay') {
    if (!channelObj || channelObj.kind === 'cash') {
      throw new Error('Kenh tra no phai la the tin dung hoac SPayLater.');
    }
  }

  var categoryId = type === 'income' || type === 'expense' ? String(payload.categoryId || '').trim() : '';
  if (categoryId) {
    var categories = readSheetObjects_(ss, 'Categories');
    for (var ci = 0; ci < categories.length; ci++) {
      if (categories[ci].id === categoryId && categories[ci].type !== type) {
        throw new Error('Danh muc khong khop loai giao dich (Thu/Chi).');
      }
    }
  }
  var methodId = type === 'expense' ? String(payload.methodId || '').trim() : '';
  var note = String(payload.note || '').trim().slice(0, 300);
  var billMonthRef = type === 'bill_pay' ? validateYMOptional_(payload.billMonthRef, 'Ky sao ke') : '';
  if (type === 'bill_pay' && !billMonthRef) {
    throw new Error('Vui long chon ky sao ke (YYYY-MM) khi tra no.');
  }

  var schedule = {
    installments: 1,
    monthlyRate: 0,
    firstBillMonth: '',
    lastBillMonth: '',
    monthlyPayment: 0
  };

  if (type === 'expense' && channelObj && channelObj.kind !== 'cash') {
    var inst = Math.max(1, Math.round(Number(payload.installments) || 1));
    var rate = Math.max(0, Number(payload.monthlyRate) || 0);
    schedule = calcBillingSchedule_(date, amount, inst, rate, channelObj);
  }

  return {
    id: existingRecord ? existingRecord.id : generateId_('tx'),
    date: date,
    type: type,
    amount: amount,
    owner: owner,
    toOwner: toOwner,
    categoryId: categoryId,
    methodId: methodId,
    channel: channelId,
    installments: schedule.installments,
    monthlyRate: schedule.monthlyRate,
    firstBillMonth: schedule.firstBillMonth,
    lastBillMonth: schedule.lastBillMonth,
    monthlyPayment: schedule.monthlyPayment,
    note: note,
    billMonthRef: billMonthRef,
    createdAt: existingRecord ? existingRecord.createdAt : formatNowIso_()
  };
}

function objectToRow_(sheetName, obj) {
  var headers = SHEET_SCHEMAS[sheetName];
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var v = obj[headers[i]];
    row.push(v === undefined || v === null ? '' : v);
  }
  return row;
}

function findRowIndexById_(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  var target = String(id || '');
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === target) {
      return i + 2;
    }
  }
  return -1;
}

function handleAddTransaction_(payload) {
  var ss = ensureSheets_();
  var record = buildTransactionRecord_(ss, payload, null);
  var sheet = ss.getSheetByName('Transactions');
  var nextRow = sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'Transactions', nextRow, SHEET_SCHEMAS.Transactions, [
    objectToRow_('Transactions', record)
  ]);
  return jsonResponse_(true, { transaction: record }, null);
}

function handleUpdateTransaction_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id giao dich.');

  var sheet = ss.getSheetByName('Transactions');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) throw new Error('Khong tim thay giao dich can sua.');

  var existingRows = readSheetObjects_(ss, 'Transactions');
  var existing = null;
  for (var i = 0; i < existingRows.length; i++) {
    if (existingRows[i].id === id) {
      existing = existingRows[i];
      break;
    }
  }

  var record = buildTransactionRecord_(ss, payload, existing || { id: id, createdAt: formatNowIso_() });
  writeRowsSafe_(sheet, 'Transactions', rowIndex, SHEET_SCHEMAS.Transactions, [
    objectToRow_('Transactions', record)
  ]);
  return jsonResponse_(true, { transaction: record }, null);
}

function handleDeleteTransaction_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id giao dich.');

  var sheet = ss.getSheetByName('Transactions');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) throw new Error('Khong tim thay giao dich can xoa.');

  sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveCategory_(payload) {
  var ss = ensureSheets_();
  var name = String(payload.name || '').trim().slice(0, 80);
  var type = String(payload.type || '').trim();
  if (!name) throw new Error('Ten danh muc khong duoc de trong.');
  if (!ALLOWED_CATEGORY_TYPES[type]) throw new Error('Loai danh muc phai la income hoac expense.');

  var active = payload.active === undefined ? true : Boolean(payload.active);
  var rawColor = String(payload.color || '').trim();
  var color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor.toLowerCase() : '';
  var sheet = ss.getSheetByName('Categories');
  var id = String(payload.id || '').trim();
  var rowIndex = id ? findRowIndexById_(sheet, id) : -1;

  var record = {
    id: rowIndex !== -1 ? id : generateId_('cat'),
    name: name,
    type: type,
    active: active,
    color: color
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'Categories', targetRow, SHEET_SCHEMAS.Categories, [
    objectToRow_('Categories', record)
  ]);
  return jsonResponse_(true, { category: record }, null);
}

function handleDeleteCategory_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id danh muc.');

  var sheet = ss.getSheetByName('Categories');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) throw new Error('Khong tim thay danh muc.');

  sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveChannel_(payload) {
  var ss = ensureSheets_();
  var name = String(payload.name || '').trim().slice(0, 80);
  var kind = String(payload.kind || '').trim();
  if (!name) throw new Error('Ten kenh khong duoc de trong.');
  if (!ALLOWED_CHANNEL_KINDS[kind]) {
    throw new Error('Loai kenh phai la cash, spaylater hoac credit_card.');
  }

  var owner = String(payload.owner || 'shared').trim().slice(0, 60) || 'shared';

  var isCash = kind === 'cash';
  var creditLimit = isCash ? 0 : Math.max(0, Math.round(Number(payload.creditLimit) || 0));
  var cutoffDay = isCash ? 0 : Math.min(31, Math.max(1, Math.round(Number(payload.cutoffDay) || 1)));
  var dueMonthOffset = isCash ? 0 : Math.min(3, Math.max(0, Math.round(Number(payload.dueMonthOffset) || 0)));
  var defaultRate1m = isCash ? 0 : Math.max(0, Number(payload.defaultRate1m) || 0);
  var defaultRateMulti = isCash ? 0 : Math.max(0, Number(payload.defaultRateMulti) || 0);

  var sheet = ss.getSheetByName('Channels');
  var id = String(payload.id || '').trim();
  var rowIndex = id ? findRowIndexById_(sheet, id) : -1;

  var record = {
    id: rowIndex !== -1 ? id : generateId_('ch'),
    name: name,
    kind: kind,
    owner: owner,
    creditLimit: creditLimit,
    cutoffDay: cutoffDay,
    dueMonthOffset: dueMonthOffset,
    defaultRate1m: defaultRate1m,
    defaultRateMulti: defaultRateMulti
  };

  var isNew = rowIndex === -1;
  var targetRow = isNew ? sheet.getLastRow() + 1 : rowIndex;
  writeRowsSafe_(sheet, 'Channels', targetRow, SHEET_SCHEMAS.Channels, [
    objectToRow_('Channels', record)
  ]);

  // Auto-create a default 1-tap shortcut in PaymentMethods when adding a new channel
  var createdMethod = null;
  if (isNew) {
    var pmSheet = ss.getSheetByName('PaymentMethods');
    createdMethod = {
      id: generateId_('pm'),
      label: record.name.slice(0, 60),
      channelId: record.id,
      installments: 1,
      rateMode: isCash ? 'zero' : 'default',
      customRate: 0
    };
    writeRowsSafe_(pmSheet, 'PaymentMethods', pmSheet.getLastRow() + 1, SHEET_SCHEMAS.PaymentMethods, [
      objectToRow_('PaymentMethods', createdMethod)
    ]);
  }

  return jsonResponse_(true, { channel: record, createdMethod: createdMethod }, null);
}

function handleDeleteChannel_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id kenh.');

  var channels = readSheetObjects_(ss, 'Channels');
  var target = null;
  var cashCount = 0;
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].kind === 'cash') cashCount++;
    if (channels[i].id === id) target = channels[i];
  }
  if (!target) throw new Error('Khong tim thay kenh.');
  if (target.kind === 'cash' && cashCount <= 1) {
    throw new Error('Phai giu lai it nhat 1 kenh tien mat / chuyen khoan.');
  }

  var sheet = ss.getSheetByName('Channels');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex !== -1) {
    sheet.deleteRow(rowIndex);
  }

  // Also clean up any PaymentMethods linked to this deleted channel
  var pmSheet = ss.getSheetByName('PaymentMethods');
  var allMethods = readSheetObjects_(ss, 'PaymentMethods');
  var deletedMethodIds = [];
  for (var j = allMethods.length - 1; j >= 0; j--) {
    if (allMethods[j].channelId === id) {
      var pmRow = findRowIndexById_(pmSheet, allMethods[j].id);
      if (pmRow !== -1) {
        pmSheet.deleteRow(pmRow);
        deletedMethodIds.push(allMethods[j].id);
      }
    }
  }

  return jsonResponse_(true, { id: id, deletedMethodIds: deletedMethodIds }, null);
}

function handleSavePaymentMethod_(payload) {
  var ss = ensureSheets_();
  var label = String(payload.label || '').trim().slice(0, 60);
  var channelId = String(payload.channelId || '').trim();
  var rateMode = String(payload.rateMode || 'default').trim();

  if (!label) throw new Error('Ten phuong thuc khong duoc de trong.');
  if (!channelId) throw new Error('Vui long chon kenh cho phuong thuc.');
  if (!ALLOWED_RATE_MODES[rateMode]) {
    throw new Error('rateMode phai la default, zero hoac custom.');
  }

  var channels = readSheetObjects_(ss, 'Channels');
  var channelObj = null;
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === channelId) {
      channelObj = channels[i];
      break;
    }
  }
  if (!channelObj) throw new Error('Kenh duoc chon khong ton tai.');

  var isCash = channelObj.kind === 'cash';
  var installments = isCash ? 1 : Math.max(1, Math.min(60, Math.round(Number(payload.installments) || 1)));
  var finalRateMode = isCash ? 'zero' : rateMode;
  var customRate = finalRateMode === 'custom' ? Math.max(0, Number(payload.customRate) || 0) : 0;

  var sheet = ss.getSheetByName('PaymentMethods');
  var id = String(payload.id || '').trim();
  var rowIndex = id ? findRowIndexById_(sheet, id) : -1;

  var record = {
    id: rowIndex !== -1 ? id : generateId_('pm'),
    label: label,
    channelId: channelId,
    installments: installments,
    rateMode: finalRateMode,
    customRate: customRate
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'PaymentMethods', targetRow, SHEET_SCHEMAS.PaymentMethods, [
    objectToRow_('PaymentMethods', record)
  ]);
  return jsonResponse_(true, { paymentMethod: record }, null);
}

function handleDeletePaymentMethod_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id phuong thuc.');

  var sheet = ss.getSheetByName('PaymentMethods');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) throw new Error('Khong tim thay phuong thuc.');

  sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveMember_(payload) {
  var ss = ensureSheets_();
  var name = String(payload.name || '').trim().slice(0, 60);
  if (!name) throw new Error('Ten thanh vien khong duoc de trong.');

  var initBalance = Math.round(Number(payload.initBalance) || 0);
  var active = payload.active === undefined ? true : Boolean(payload.active);
  var rawColor = String(payload.color || '').trim();
  var color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor.toLowerCase() : '';
  var sheet = ss.getSheetByName('Members');
  var id = String(payload.id || '').trim();
  var rowIndex = id ? findRowIndexById_(sheet, id) : -1;

  var record = {
    id: rowIndex !== -1 ? id : generateId_('mem'),
    name: name,
    initBalance: initBalance,
    active: active,
    color: color
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'Members', targetRow, SHEET_SCHEMAS.Members, [
    objectToRow_('Members', record)
  ]);
  return jsonResponse_(true, { member: record }, null);
}

function handleDeleteMember_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id thanh vien.');

  var sheet = ss.getSheetByName('Members');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) throw new Error('Khong tim thay thanh vien.');

  sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveConfig_(payload) {
  var ss = ensureSheets_();
  var sheet = ss.getSheetByName('Config');
  var nowStr = formatNowIso_();
  var current = readConfigMap_(ss);

  var members = Array.isArray(payload.members) ? sanitizeMembers_(payload.members) : current.members;
  var initBal0 =
    payload.initBalanceHusband !== undefined
      ? Math.round(Number(payload.initBalanceHusband) || 0)
      : members[0]
        ? members[0].initBalance
        : 0;
  var initBal1 =
    payload.initBalanceWife !== undefined
      ? Math.round(Number(payload.initBalanceWife) || 0)
      : members[1]
        ? members[1].initBalance
        : 0;

  var fixedMonthlyIncome =
    payload.fixedMonthlyIncome !== undefined
      ? Math.max(0, Math.round(Number(payload.fixedMonthlyIncome) || 0))
      : current.fixedMonthlyIncome || 0;
  var fixedMonthlyExpense =
    payload.fixedMonthlyExpense !== undefined
      ? Math.max(0, Math.round(Number(payload.fixedMonthlyExpense) || 0))
      : current.fixedMonthlyExpense || 0;
  var budgetWarnPct =
    payload.budgetWarnPct !== undefined
      ? Math.min(100, Math.max(10, Math.round(Number(payload.budgetWarnPct) || 80)))
      : current.budgetWarnPct || 80;

  var cfg = {
    initBalanceHusband: initBal0,
    initBalanceWife: initBal1,
    displayCurrency: String(payload.displayCurrency || current.displayCurrency || 'VND').trim() || 'VND',
    fixedMonthlyIncome: fixedMonthlyIncome,
    fixedMonthlyExpense: fixedMonthlyExpense,
    budgetWarnPct: budgetWarnPct,
    members: members,
    updatedAt: nowStr
  };

  var rows = [
    ['initBalanceHusband', String(cfg.initBalanceHusband)],
    ['initBalanceWife', String(cfg.initBalanceWife)],
    ['displayCurrency', cfg.displayCurrency],
    ['fixedMonthlyIncome', String(cfg.fixedMonthlyIncome)],
    ['fixedMonthlyExpense', String(cfg.fixedMonthlyExpense)],
    ['budgetWarnPct', String(cfg.budgetWarnPct)],
    ['updatedAt', cfg.updatedAt]
  ];

  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 2).clearContent();
  }
  writeRowsSafe_(sheet, 'Config', 2, SHEET_SCHEMAS.Config, rows);

  return jsonResponse_(true, { config: cfg }, null);
}

function handleSaveJar_(payload) {
  var ss = ensureSheets_();
  var sheet = ss.getSheetByName('Jars');
  var name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Ten hu tiet kiem khong duoc de trong.');

  var id = payload.id ? String(payload.id).trim() : generateId_('jar');
  var rowIndex = findRowIndexById_(sheet, id);
  var nowStr = formatNowIso_();
  var colorVal = String(payload.color || '#0f766e').trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(colorVal)) colorVal = '#0f766e';

  var record = {
    id: id,
    name: name,
    targetAmount: Math.max(0, Math.round(Number(payload.targetAmount) || 0)),
    currentAmount: Math.max(0, Math.round(Number(payload.currentAmount) || 0)),
    monthlyPlan: Math.max(0, Math.round(Number(payload.monthlyPlan) || 0)),
    targetDate: String(payload.targetDate || '').trim().slice(0, 16),
    owner: String(payload.owner || 'shared').trim().slice(0, 80),
    color: colorVal.toLowerCase(),
    note: String(payload.note || '').trim().slice(0, 300),
    createdAt: String(payload.createdAt || nowStr).slice(0, 32)
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'Jars', targetRow, SHEET_SCHEMAS.Jars, [objectToRow_('Jars', record)]);
  return jsonResponse_(true, { jar: record }, null);
}

function handleDeleteJar_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id hu tiet kiem.');
  var sheet = ss.getSheetByName('Jars');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex !== -1) sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveLoan_(payload) {
  var ss = ensureSheets_();
  var sheet = ss.getSheetByName('Loans');
  var name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Ten khoan no khong duoc de trong.');

  var id = payload.id ? String(payload.id).trim() : generateId_('loan');
  var rowIndex = findRowIndexById_(sheet, id);
  var nowStr = formatNowIso_();
  var termMonths = Math.max(1, Math.min(120, Math.round(Number(payload.termMonths) || 1)));

  var record = {
    id: id,
    name: name,
    direction: payload.direction === 'lend' ? 'lend' : 'borrow',
    counterparty: String(payload.counterparty || '').trim().slice(0, 80),
    principal: Math.max(0, Math.round(Number(payload.principal) || 0)),
    termMonths: termMonths,
    monthlyRate: Math.max(0, Math.min(1, Number(payload.monthlyRate) || 0)),
    startMonth: String(payload.startMonth || nowStr.slice(0, 7)).trim().slice(0, 16),
    dueDay: Math.max(1, Math.min(31, Math.round(Number(payload.dueDay) || 15))),
    paidCount: Math.max(0, Math.min(termMonths, Math.round(Number(payload.paidCount) || 0))),
    owner: String(payload.owner || 'shared').trim().slice(0, 80),
    note: String(payload.note || '').trim().slice(0, 300),
    createdAt: String(payload.createdAt || nowStr).slice(0, 32)
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'Loans', targetRow, SHEET_SCHEMAS.Loans, [objectToRow_('Loans', record)]);
  return jsonResponse_(true, { loan: record }, null);
}

function handleDeleteLoan_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id khoan no.');
  var sheet = ss.getSheetByName('Loans');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex !== -1) sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function handleSaveFixedCost_(payload) {
  var ss = ensureSheets_();
  var sheet = ss.getSheetByName('FixedCosts');
  var name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Ten chi phi co dinh khong duoc de trong.');

  var id = payload.id ? String(payload.id).trim() : generateId_('fc');
  var rowIndex = findRowIndexById_(sheet, id);

  var record = {
    id: id,
    name: name,
    amount: Math.max(0, Math.round(Number(payload.amount) || 0)),
    dueDay: Math.max(1, Math.min(31, Math.round(Number(payload.dueDay) || 1))),
    categoryId: String(payload.categoryId || '').trim().slice(0, 80),
    owner: String(payload.owner || 'shared').trim().slice(0, 80),
    active: payload.active === undefined ? true : Boolean(payload.active),
    note: String(payload.note || '').trim().slice(0, 300)
  };

  var targetRow = rowIndex !== -1 ? rowIndex : sheet.getLastRow() + 1;
  writeRowsSafe_(sheet, 'FixedCosts', targetRow, SHEET_SCHEMAS.FixedCosts, [objectToRow_('FixedCosts', record)]);
  return jsonResponse_(true, { fixedCost: record }, null);
}

function handleDeleteFixedCost_(payload) {
  var ss = ensureSheets_();
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Thieu id chi phi co dinh.');
  var sheet = ss.getSheetByName('FixedCosts');
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex !== -1) sheet.deleteRow(rowIndex);
  return jsonResponse_(true, { id: id }, null);
}

function generateId_(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function formatNowIso_() {
  var tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
  return Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm:ss");
}
